import 'dotenv/config';
import path from 'node:path';
import express, { type Request as ExpressRequest, type Response as ExpressResponse, type NextFunction } from 'express';
import { createServer as createViteServer } from 'vite';
import {
  onRequestPost as createRazorpayOrderPost,
  onRequestOptions as createRazorpayOrderOptions
} from './functions/api/create-razorpay-order.ts';
import {
  onRequestPost as createPaymentLinkPost,
  onRequestOptions as createPaymentLinkOptions,
  type PagesFunctionContext
} from './functions/api/create-payment-link.ts';

function bridgeCloudflareFunction(
  onPost: (context: PagesFunctionContext) => Promise<Response>,
  onOptions: () => Promise<Response>
) {
  return async (req: ExpressRequest, res: ExpressResponse) => {
    try {
      if (req.method === 'OPTIONS') {
        const cfResponse = await onOptions();
        cfResponse.headers.forEach((value, key) => res.setHeader(key, value));
        res.status(cfResponse.status).end();
        return;
      }

      if (req.method !== 'POST') {
        res.setHeader('Allow', 'POST, OPTIONS');
        res.status(405).json({ error: 'Method Not Allowed. Use POST.' });
        return;
      }

      const protocol = req.protocol || 'http';
      const host = req.get('host') || '127.0.0.1:3000';
      const requestUrl = `${protocol}://${host}${req.originalUrl}`;

      const webRequest = new Request(requestUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(req.body ?? {})
      });

      const cfResponse = await onPost({
        request: webRequest,
        env: process.env as Record<string, string | undefined>
      });

      cfResponse.headers.forEach((value, key) => res.setHeader(key, value));
      const bodyText = await cfResponse.text();
      res.status(cfResponse.status).send(bodyText);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Internal server error.';
      res.status(500).json({ error: message });
    }
  };
}

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;

  app.use(express.json());
  app.use((err: unknown, _req: ExpressRequest, res: ExpressResponse, next: NextFunction) => {
    if (err instanceof SyntaxError) {
      res.status(400).json({ error: 'Invalid JSON request body.' });
      return;
    }
    next(err);
  });

  app.all(
    '/api/create-razorpay-order',
    bridgeCloudflareFunction(createRazorpayOrderPost, createRazorpayOrderOptions)
  );

  app.all(
    '/api/create-payment-link',
    bridgeCloudflareFunction(createPaymentLinkPost, createPaymentLinkOptions)
  );

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

startServer();

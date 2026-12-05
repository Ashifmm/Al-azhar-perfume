import 'dotenv/config';
import path from 'node:path';
import express, {
  type Request as ExpressRequest,
  type Response as ExpressResponse,
  type NextFunction
} from 'express';
import { createServer as createViteServer } from 'vite';
import worker from './src/worker.ts';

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

  app.all('/api/*', async (req: ExpressRequest, res: ExpressResponse) => {
    try {
      const protocol = req.protocol || 'http';
      const host = req.get('host') || '127.0.0.1:3000';
      const requestUrl = `${protocol}://${host}${req.originalUrl}`;

      const forwardHeaders: Record<string, string> = {
        'Content-Type': 'application/json'
      };
      if (typeof req.headers.origin === 'string') {
        forwardHeaders['Origin'] = req.headers.origin;
      }
      if (typeof req.headers.authorization === 'string') {
        forwardHeaders['Authorization'] = req.headers.authorization;
      }
      if (typeof req.headers.accept === 'string') {
        forwardHeaders['Accept'] = req.headers.accept;
      }

      const init: RequestInit = {
        method: req.method,
        headers: forwardHeaders
      };

      if (req.method !== 'GET' && req.method !== 'HEAD' && req.method !== 'OPTIONS') {
        init.body = JSON.stringify(req.body ?? {});
      }

      const webRequest = new Request(requestUrl, init);
      const workerResponse = await worker.fetch(
        webRequest,
        process.env as Record<string, unknown>
      );

      workerResponse.headers.forEach((value, key) => res.setHeader(key, value));
      const bodyText = await workerResponse.text();
      res.status(workerResponse.status).send(bodyText);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Internal server error.';
      res.status(500).json({ error: message });
    }
  });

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

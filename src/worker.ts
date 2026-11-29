interface AssetsBinding {
  fetch: (request: Request | string) => Promise<Response>;
}

export interface WorkerEnv {
  ASSETS?: AssetsBinding;
  RAZORPAY_KEY_ID?: string;
  RAZORPAY_KEY_SECRET?: string;
  [key: string]: unknown;
}

export interface WorkerExecutionContext {
  waitUntil(promise: Promise<unknown>): void;
  passThroughOnException(): void;
}

interface PaymentLinkRequestBody {
  amount?: unknown;
  customerName?: unknown;
  customerEmail?: unknown;
  customerPhone?: unknown;
  orderNumber?: unknown;
  callbackUrl?: unknown;
}

interface OrderRequestBody {
  amount?: unknown;
  receipt?: unknown;
}

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Accept'
};

function jsonResponse(
  body: Record<string, unknown>,
  status = 200,
  extraHeaders: Record<string, string> = {}
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...CORS_HEADERS,
      'Content-Type': 'application/json',
      ...extraHeaders
    }
  });
}

function sanitizeEnvValue(value: unknown): string {
  return String(value ?? '')
    .trim()
    .replace(/^["']+|["']+$/g, '')
    .trim();
}

function resolveRazorpayCredentials(env: WorkerEnv):
  | { ok: true; authHeader: string }
  | { ok: false; response: Response } {
  const keyId = sanitizeEnvValue(env?.RAZORPAY_KEY_ID);
  const keySecret = sanitizeEnvValue(env?.RAZORPAY_KEY_SECRET);

  if (!keyId || !keySecret) {
    return {
      ok: false,
      response: jsonResponse(
        {
          error:
            'Razorpay server credentials are missing. Configure RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in Cloudflare Worker Variables and Secrets.'
        },
        500
      )
    };
  }

  if (!/^rzp_(live|test)_[A-Za-z0-9]+$/.test(keyId)) {
    return {
      ok: false,
      response: jsonResponse(
        {
          error: 'Invalid RAZORPAY_KEY_ID format. Expected rzp_live_... or rzp_test_...'
        },
        500
      )
    };
  }

  if (/\s/.test(keySecret)) {
    return {
      ok: false,
      response: jsonResponse(
        {
          error: 'Invalid RAZORPAY_KEY_SECRET format (must not contain whitespace).'
        },
        500
      )
    };
  }

  return {
    ok: true,
    authHeader: `Basic ${btoa(`${keyId}:${keySecret}`)}`
  };
}

async function handleCreatePaymentLink(request: Request, env: WorkerEnv): Promise<Response> {
  let rawBody: PaymentLinkRequestBody = {};
  try {
    rawBody = (await request.json()) as PaymentLinkRequestBody;
  } catch {
    return jsonResponse({ error: 'Invalid JSON request body.' }, 400);
  }

  const rawAmount = Number(rawBody?.amount);
  if (!Number.isFinite(rawAmount) || rawAmount <= 0) {
    return jsonResponse(
      { error: 'Invalid order amount. Amount must be greater than zero.' },
      400
    );
  }

  const amountInPaise = Math.max(100, Math.round(rawAmount * 100));
  const cleanPhone = String(rawBody?.customerPhone || '')
    .replace(/\D/g, '')
    .slice(-10);

  if (cleanPhone.length !== 10) {
    return jsonResponse(
      { error: 'A valid 10-digit customer mobile number is required.' },
      400
    );
  }

  const cleanName =
    String(rawBody?.customerName || '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 80) || 'Customer';

  const rawEmail = String(rawBody?.customerEmail || '').trim();
  const cleanEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail)
    ? rawEmail
    : 'order@alazharperfume.com';

  const cleanOrderNumber =
    String(rawBody?.orderNumber || '')
      .replace(/[^a-zA-Z0-9_-]/g, '')
      .slice(0, 40) || `AZ-${Date.now()}`;

  const rawCallbackUrl = String(rawBody?.callbackUrl || '').trim();
  let validCallbackUrl = '';
  if (rawCallbackUrl) {
    try {
      const parsedUrl = new URL(rawCallbackUrl);
      if (parsedUrl.protocol !== 'https:' && parsedUrl.protocol !== 'http:') {
        return jsonResponse({ error: 'Invalid callbackUrl protocol.' }, 400);
      }
      validCallbackUrl = parsedUrl.toString();
    } catch {
      return jsonResponse({ error: 'A valid callbackUrl is required.' }, 400);
    }
  } else {
    const reqOrigin = new URL(request.url).origin;
    validCallbackUrl = `${reqOrigin}/checkout`;
  }

  const creds = resolveRazorpayCredentials(env);
  if (!creds.ok) {
    return creds.response;
  }

  try {
    const rzpResponse = await fetch('https://api.razorpay.com/v1/payment_links', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: creds.authHeader
      },
      body: JSON.stringify({
        amount: amountInPaise,
        currency: 'INR',
        accept_partial: false,
        description: `Order #${cleanOrderNumber} - AL AZHAR PERFUMES`,
        customer: {
          name: cleanName,
          email: cleanEmail,
          contact: `+91${cleanPhone}`
        },
        notify: {
          sms: false,
          email: false
        },
        reminder_enable: false,
        callback_url: validCallbackUrl,
        callback_method: 'get'
      })
    });

    const data = (await rzpResponse.json().catch(() => ({}))) as {
      id?: string;
      short_url?: string;
      error?: { description?: string; reason?: string; code?: string };
      message?: string;
    };

    if (!rzpResponse.ok || !data?.short_url) {
      const errorMessage =
        data?.error?.description ||
        data?.error?.reason ||
        data?.message ||
        `Razorpay Payment Links API rejected the request (HTTP ${rzpResponse.status}).`;

      return jsonResponse(
        { error: errorMessage },
        rzpResponse.status >= 400 ? rzpResponse.status : 502
      );
    }

    return jsonResponse(
      {
        id: data.id || '',
        paymentLinkId: data.id || '',
        short_url: data.short_url,
        url: data.short_url,
        payment_link: data.short_url,
        paymentUrl: data.short_url
      },
      200
    );
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Unable to reach Razorpay Payment Links API.';
    return jsonResponse({ error: message }, 502);
  }
}

async function handleCreateRazorpayOrder(request: Request, env: WorkerEnv): Promise<Response> {
  let parsedBody: OrderRequestBody = {};
  try {
    parsedBody = (await request.json()) as OrderRequestBody;
  } catch {
    return jsonResponse({ error: 'Invalid JSON request body.' }, 400);
  }

  const rawAmount = Number(parsedBody?.amount);
  if (!Number.isFinite(rawAmount) || rawAmount <= 0) {
    return jsonResponse(
      { error: 'Invalid order amount. Amount must be greater than zero.' },
      400
    );
  }

  const amountInPaise = Math.max(100, Math.round(rawAmount * 100));
  const safeReceipt =
    String(parsedBody?.receipt || '')
      .replace(/[^a-zA-Z0-9_-]/g, '')
      .slice(0, 40) || `rcpt_${Date.now()}`;

  const creds = resolveRazorpayCredentials(env);
  if (!creds.ok) {
    return creds.response;
  }

  try {
    const rzpResponse = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: creds.authHeader
      },
      body: JSON.stringify({
        amount: amountInPaise,
        currency: 'INR',
        receipt: safeReceipt
      })
    });

    const data = (await rzpResponse.json().catch(() => ({}))) as {
      id?: string;
      amount?: number;
      currency?: string;
      error?: { description?: string; reason?: string; code?: string };
      message?: string;
    };

    if (!rzpResponse.ok || !data?.id) {
      const errorMessage =
        data?.error?.description ||
        data?.error?.reason ||
        data?.message ||
        `Razorpay Orders API rejected the request (HTTP ${rzpResponse.status}).`;

      return jsonResponse(
        { error: errorMessage },
        rzpResponse.status >= 400 ? rzpResponse.status : 502
      );
    }

    return jsonResponse(
      {
        orderId: data.id,
        amount: data.amount ?? amountInPaise,
        currency: data.currency || 'INR'
      },
      200
    );
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Unable to reach Razorpay Orders API.';
    return jsonResponse({ error: message }, 502);
  }
}

export default {
  async fetch(
    request: Request,
    env: WorkerEnv,
    _ctx?: WorkerExecutionContext
  ): Promise<Response> {
    try {
      const url = new URL(request.url);
      const pathname = url.pathname.replace(/\/+$/, '') || '/';

      if (pathname.startsWith('/assets/')) {
        if (!env?.ASSETS) {
          return new Response('Static assets binding not configured.', { status: 500 });
        }
        const assetResponse = await env.ASSETS.fetch(request);
        const contentType = (assetResponse.headers.get('content-type') || '').toLowerCase();
        // Prevent single-page-application fallback from returning index.html for missing JS/CSS chunks
        if (assetResponse.status === 200 && contentType.includes('text/html')) {
          return new Response('Asset not found', {
            status: 404,
            headers: {
              'Content-Type': 'text/plain; charset=utf-8',
              'Cache-Control': 'no-store'
            }
          });
        }
        const headers = new Headers(assetResponse.headers);
        if (assetResponse.ok && !headers.has('Cache-Control')) {
          headers.set('Cache-Control', 'public, max-age=31536000, immutable');
        }
        return new Response(assetResponse.body, {
          status: assetResponse.status,
          statusText: assetResponse.statusText,
          headers
        });
      }

      if (!pathname.startsWith('/api/')) {
        if (env?.ASSETS) {
          return await env.ASSETS.fetch(request);
        }
        return new Response('Not Found', { status: 404 });
      }

      if (
        pathname === '/api/create-payment-link' ||
        pathname === '/api/create-razorpay-link'
      ) {
        if (request.method === 'OPTIONS') {
          return new Response(null, { status: 204, headers: CORS_HEADERS });
        }
        if (request.method !== 'POST') {
          return jsonResponse(
            {
              error: `Method ${request.method} is not supported on ${pathname}. Send a POST request with JSON body.`
            },
            405,
            { Allow: 'POST, OPTIONS' }
          );
        }
        return await handleCreatePaymentLink(request, env || {});
      }

      if (pathname === '/api/create-razorpay-order') {
        if (request.method === 'OPTIONS') {
          return new Response(null, { status: 204, headers: CORS_HEADERS });
        }
        if (request.method !== 'POST') {
          return jsonResponse(
            {
              error: `Method ${request.method} is not supported on ${pathname}. Send a POST request with JSON body.`
            },
            405,
            { Allow: 'POST, OPTIONS' }
          );
        }
        return await handleCreateRazorpayOrder(request, env || {});
      }

      return jsonResponse(
        {
          error: `Unknown API route "${pathname}". Supported POST routes: /api/create-payment-link, /api/create-razorpay-order.`
        },
        404
      );
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unexpected Worker error.';
      return jsonResponse({ error: message }, 500);
    }
  }
};

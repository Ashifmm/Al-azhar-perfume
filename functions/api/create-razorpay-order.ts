export interface PagesEnv {
  RAZORPAY_KEY_ID?: string;
  RAZORPAY_KEY_SECRET?: string;
  VITE_RAZORPAY_KEY_ID?: string;
  [key: string]: string | undefined;
}

export interface PagesFunctionContext {
  request: Request;
  env: PagesEnv;
}

interface OrderRequestBody {
  amount?: unknown;
  receipt?: unknown;
}

const JSON_HEADERS = {
  'Content-Type': 'application/json'
};

function sanitizeEnvValue(value: unknown): string {
  return String(value ?? '')
    .trim()
    .replace(/^["']+|["']+$/g, '')
    .trim();
}

export async function onRequestOptions(): Promise<Response> {
  return new Response(null, {
    status: 204,
    headers: {
      Allow: 'POST, OPTIONS'
    }
  });
}

export async function onRequestPost(context: PagesFunctionContext): Promise<Response> {
  let parsedBody: OrderRequestBody = {};
  try {
    parsedBody = (await context.request.json()) as OrderRequestBody;
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON request body.' }), {
      status: 400,
      headers: JSON_HEADERS
    });
  }

  const rawAmount = Number(parsedBody?.amount);
  if (!Number.isFinite(rawAmount) || rawAmount <= 0) {
    return new Response(
      JSON.stringify({ error: 'Invalid order amount. Amount must be greater than zero.' }),
      { status: 400, headers: JSON_HEADERS }
    );
  }

  const amountInPaise = Math.max(100, Math.round(rawAmount * 100));
  const safeReceipt =
    String(parsedBody?.receipt || '')
      .replace(/[^a-zA-Z0-9_-]/g, '')
      .slice(0, 40) || `rcpt_${Date.now()}`;

  const env = context.env || {};
  const keyId =
    sanitizeEnvValue(env.RAZORPAY_KEY_ID) ||
    sanitizeEnvValue(env.VITE_RAZORPAY_KEY_ID) ||
    'rzp_live_U5haQIpKC8ydBP';
  const keySecret = sanitizeEnvValue(env.RAZORPAY_KEY_SECRET);

  if (!keyId || !keySecret) {
    return new Response(
      JSON.stringify({
        error:
          'Razorpay server credentials are not configured. Please set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in Cloudflare Pages Environment Variables.'
      }),
      { status: 500, headers: JSON_HEADERS }
    );
  }

  if (!/^rzp_(live|test)_[A-Za-z0-9]+$/.test(keyId)) {
    return new Response(
      JSON.stringify({
        error: 'Invalid RAZORPAY_KEY_ID format. Expected rzp_live_... or rzp_test_...'
      }),
      { status: 500, headers: JSON_HEADERS }
    );
  }

  if (/\s/.test(keySecret)) {
    return new Response(
      JSON.stringify({
        error: 'Invalid RAZORPAY_KEY_SECRET format (must not contain whitespace).'
      }),
      { status: 500, headers: JSON_HEADERS }
    );
  }

  const authHeader = `Basic ${btoa(`${keyId}:${keySecret}`)}`;

  try {
    const rzpResponse = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: authHeader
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

      return new Response(JSON.stringify({ error: errorMessage }), {
        status: rzpResponse.status >= 400 ? rzpResponse.status : 502,
        headers: JSON_HEADERS
      });
    }

    return new Response(
      JSON.stringify({
        orderId: data.id,
        amount: data.amount ?? amountInPaise,
        currency: data.currency || 'INR'
      }),
      { status: 200, headers: JSON_HEADERS }
    );
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Unable to reach Razorpay Orders API.';
    return new Response(JSON.stringify({ error: message }), {
      status: 502,
      headers: JSON_HEADERS
    });
  }
}

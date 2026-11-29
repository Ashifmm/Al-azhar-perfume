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

interface PaymentLinkRequestBody {
  amount?: unknown;
  customerName?: unknown;
  customerEmail?: unknown;
  customerPhone?: unknown;
  orderNumber?: unknown;
  callbackUrl?: unknown;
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
  let rawBody: PaymentLinkRequestBody = {};
  try {
    rawBody = (await context.request.json()) as PaymentLinkRequestBody;
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON request body.' }), {
      status: 400,
      headers: JSON_HEADERS
    });
  }

  const rawAmount = Number(rawBody?.amount);
  if (!Number.isFinite(rawAmount) || rawAmount <= 0) {
    return new Response(
      JSON.stringify({ error: 'Invalid order amount. Amount must be greater than zero.' }),
      { status: 400, headers: JSON_HEADERS }
    );
  }

  const amountInPaise = Math.max(100, Math.round(rawAmount * 100));
  const cleanPhone = String(rawBody?.customerPhone || '')
    .replace(/\D/g, '')
    .slice(-10);

  if (cleanPhone.length !== 10) {
    return new Response(
      JSON.stringify({ error: 'A valid 10-digit customer mobile number is required.' }),
      { status: 400, headers: JSON_HEADERS }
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
  try {
    const parsedUrl = new URL(rawCallbackUrl);
    if (parsedUrl.protocol !== 'https:' && parsedUrl.protocol !== 'http:') {
      return new Response(JSON.stringify({ error: 'Invalid callbackUrl protocol.' }), {
        status: 400,
        headers: JSON_HEADERS
      });
    }
    validCallbackUrl = parsedUrl.toString();
  } catch {
    return new Response(JSON.stringify({ error: 'A valid callbackUrl is required.' }), {
      status: 400,
      headers: JSON_HEADERS
    });
  }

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
    const rzpResponse = await fetch('https://api.razorpay.com/v1/payment_links', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: authHeader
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

      return new Response(JSON.stringify({ error: errorMessage }), {
        status: rzpResponse.status >= 400 ? rzpResponse.status : 502,
        headers: JSON_HEADERS
      });
    }

    return new Response(
      JSON.stringify({
        paymentUrl: data.short_url,
        paymentLinkId: data.id || ''
      }),
      { status: 200, headers: JSON_HEADERS }
    );
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Unable to reach Razorpay Payment Links API.';
    return new Response(JSON.stringify({ error: message }), {
      status: 502,
      headers: JSON_HEADERS
    });
  }
}

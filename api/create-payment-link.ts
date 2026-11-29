interface ApiRequest {
  method?: string;
  body?: unknown;
}

interface ApiResponse {
  status: (code: number) => ApiResponse;
  json: (body: unknown) => void;
  setHeader: (name: string, value: string) => void;
  end: (body?: string) => void;
}

interface PaymentLinkRequestBody {
  amount?: unknown;
  customerName?: unknown;
  customerEmail?: unknown;
  customerPhone?: unknown;
  orderNumber?: unknown;
  callbackUrl?: unknown;
}

interface PaymentLinkResult {
  status: number;
  body: Record<string, unknown>;
}

async function createRazorpayPaymentLink(
  rawBody: PaymentLinkRequestBody,
  envOverrides?: Record<string, string | undefined>
): Promise<PaymentLinkResult> {
  const rawAmount = Number(rawBody.amount);
  if (!Number.isFinite(rawAmount) || rawAmount <= 0) {
    return {
      status: 400,
      body: { error: 'Invalid order amount. Amount must be greater than zero.' }
    };
  }

  const amountInPaise = Math.max(100, Math.round(rawAmount * 100));
  const cleanPhone = String(rawBody.customerPhone || '')
    .replace(/\D/g, '')
    .slice(-10);

  if (cleanPhone.length !== 10) {
    return {
      status: 400,
      body: { error: 'A valid 10-digit customer mobile number is required.' }
    };
  }

  const cleanName =
    String(rawBody.customerName || '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 80) || 'Customer';

  const rawEmail = String(rawBody.customerEmail || '').trim();
  const cleanEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail)
    ? rawEmail
    : 'order@alazharperfume.com';

  const cleanOrderNumber =
    String(rawBody.orderNumber || '')
      .replace(/[^a-zA-Z0-9_-]/g, '')
      .slice(0, 40) || `AZ-${Date.now()}`;

  const rawCallbackUrl = String(rawBody.callbackUrl || '').trim();
  let validCallbackUrl = '';
  try {
    const parsedUrl = new URL(rawCallbackUrl);
    if (parsedUrl.protocol !== 'https:' && parsedUrl.protocol !== 'http:') {
      return {
        status: 400,
        body: { error: 'Invalid callbackUrl protocol.' }
      };
    }
    validCallbackUrl = parsedUrl.toString();
  } catch {
    return {
      status: 400,
      body: { error: 'A valid callbackUrl is required.' }
    };
  }

  const envObj =
    envOverrides || (typeof process !== 'undefined' && process.env ? process.env : {});

  const keyId = String(envObj.RAZORPAY_KEY_ID || 'rzp_live_U5haQIpKC8ydBP')
    .trim()
    .replace(/^["']+|["']+$/g, '')
    .trim();
  const keySecret = String(envObj.RAZORPAY_KEY_SECRET || '')
    .trim()
    .replace(/^["']+|["']+$/g, '')
    .trim();

  if (!keyId || !keySecret) {
    return {
      status: 500,
      body: {
        error:
          'Razorpay server credentials are not configured. Please set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in your server environment variables.'
      }
    };
  }

  if (!/^rzp_(live|test)_[A-Za-z0-9]+$/.test(keyId)) {
    return {
      status: 500,
      body: {
        error: 'Invalid RAZORPAY_KEY_ID format. Expected rzp_live_... or rzp_test_...'
      }
    };
  }

  if (/\s/.test(keySecret)) {
    return {
      status: 500,
      body: {
        error: 'Invalid RAZORPAY_KEY_SECRET format (must not contain whitespace).'
      }
    };
  }

  const credentials = `${keyId}:${keySecret}`;
  const encodedAuth =
    typeof Buffer !== 'undefined'
      ? Buffer.from(credentials, 'utf8').toString('base64')
      : btoa(credentials);
  const authHeader = `Basic ${encodedAuth}`;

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

      return {
        status: rzpResponse.status >= 400 ? rzpResponse.status : 502,
        body: { error: errorMessage }
      };
    }

    return {
      status: 200,
      body: {
        paymentUrl: data.short_url,
        paymentLinkId: data.id || ''
      }
    };
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Unable to reach Razorpay Payment Links API.';
    return {
      status: 502,
      body: { error: message }
    };
  }
}

// Vercel Node.js Serverless Function & Express handler
export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (req.method === 'OPTIONS') {
    res.setHeader('Allow', 'POST, OPTIONS');
    res.status(204).end();
    return;
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST, OPTIONS');
    res.status(405).json({ error: 'Method Not Allowed. Use POST.' });
    return;
  }

  let parsedBody: PaymentLinkRequestBody = {};
  try {
    if (typeof req.body === 'string') {
      parsedBody = req.body.trim() ? JSON.parse(req.body) : {};
    } else if (req.body && typeof req.body === 'object') {
      parsedBody = req.body as PaymentLinkRequestBody;
    }
  } catch {
    res.status(400).json({ error: 'Invalid JSON request body.' });
    return;
  }

  const result = await createRazorpayPaymentLink(parsedBody);
  res.status(result.status).json(result.body);
}

// Cloudflare Pages Functions compatible handler
export async function onRequestPost(context: {
  request: Request;
  env?: Record<string, string | undefined>;
}): Promise<Response> {
  let parsedBody: PaymentLinkRequestBody = {};
  try {
    parsedBody = (await context.request.json()) as PaymentLinkRequestBody;
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON request body.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  const result = await createRazorpayPaymentLink(parsedBody, context.env);
  return new Response(JSON.stringify(result.body), {
    status: result.status,
    headers: { 'Content-Type': 'application/json' }
  });
}

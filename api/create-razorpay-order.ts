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

  let parsedBody: Record<string, unknown> = {};
  try {
    if (typeof req.body === 'string') {
      parsedBody = req.body.trim() ? JSON.parse(req.body) : {};
    } else if (req.body && typeof req.body === 'object') {
      parsedBody = req.body as Record<string, unknown>;
    }
  } catch {
    res.status(400).json({ error: 'Invalid JSON request body.' });
    return;
  }

  const rawAmount = Number(parsedBody.amount);
  if (!Number.isFinite(rawAmount) || rawAmount <= 0) {
    res.status(400).json({ error: 'Invalid order amount. Amount must be greater than zero.' });
    return;
  }

  const amountInPaise = Math.max(100, Math.round(rawAmount * 100));
  const safeReceipt =
    String(parsedBody.receipt || '')
      .replace(/[^a-zA-Z0-9_-]/g, '')
      .slice(0, 40) || `rcpt_${Date.now()}`;

  const keyId = (process.env.RAZORPAY_KEY_ID || 'rzp_live_U5haQIpKC8ydBP')
    .replace(/\s+/g, '')
    .trim();
  const keySecret = (process.env.RAZORPAY_KEY_SECRET || '').replace(/\s+/g, '').trim();

  if (!keyId || !keySecret) {
    res.status(500).json({
      error:
        'Razorpay server credentials are not configured. Please set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in your server environment variables.'
    });
    return;
  }

  const authHeader = `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString('base64')}`;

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

      res.status(rzpResponse.status >= 400 ? rzpResponse.status : 502).json({
        error: errorMessage
      });
      return;
    }

    res.status(200).json({
      orderId: data.id,
      amount: data.amount ?? amountInPaise,
      currency: data.currency || 'INR'
    });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Unable to reach Razorpay Orders API.';
    res.status(502).json({ error: message });
  }
}

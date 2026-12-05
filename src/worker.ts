interface AssetsBinding {
  fetch: (request: Request | string) => Promise<Response>;
}

export interface WorkerEnv {
  ASSETS?: AssetsBinding;
  RAZORPAY_KEY_ID?: string;
  VITE_RAZORPAY_KEY_ID?: string;
  RAZORPAY_KEY_SECRET?: string;
  ALLOWED_ORIGIN?: string;
  SUPABASE_URL?: string;
  VITE_SUPABASE_URL?: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;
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
  orderId?: unknown;
  callbackUrl?: unknown;
}

interface OrderRequestBody {
  amount?: unknown;
  receipt?: unknown;
}

interface FallbackOrderItemPayload {
  id?: unknown;
  productId?: unknown;
  variantId?: unknown;
  productTitle?: unknown;
  sizeMl?: unknown;
  price?: unknown;
  quantity?: unknown;
  sku?: unknown;
  imageUrl?: unknown;
}

interface FallbackOrderPayload {
  id?: unknown;
  userId?: unknown;
  orderNumber?: unknown;
  customerName?: unknown;
  email?: unknown;
  customerEmail?: unknown;
  phone?: unknown;
  customerPhone?: unknown;
  shippingAddress?: unknown;
  city?: unknown;
  state?: unknown;
  pincode?: unknown;
  orderItems?: FallbackOrderItemPayload[];
  items?: FallbackOrderItemPayload[];
  subtotal?: unknown;
  discountAmount?: unknown;
  couponCode?: unknown;
  shippingFee?: unknown;
  totalAmount?: unknown;
}

interface VerifyPaymentRequestBody {
  paymentId?: unknown;
  razorpay_payment_id?: unknown;
  paymentLinkId?: unknown;
  razorpay_payment_link_id?: unknown;
  paymentLinkReferenceId?: unknown;
  razorpay_payment_link_reference_id?: unknown;
  paymentLinkStatus?: unknown;
  razorpay_payment_link_status?: unknown;
  razorpayOrderId?: unknown;
  razorpay_order_id?: unknown;
  signature?: unknown;
  razorpay_signature?: unknown;
  orderId?: unknown;
  expectedAmount?: unknown;
  orderPayload?: FallbackOrderPayload;
}

function sanitizeEnvValue(value: unknown): string {
  return String(value ?? '')
    .trim()
    .replace(/^["']+|["']+$/g, '')
    .trim();
}

function parseAllowedOrigins(requestUrl: URL, env: WorkerEnv): Set<string> {
  const allowed = new Set<string>([requestUrl.origin]);
  const rawAllowed = sanitizeEnvValue(env?.ALLOWED_ORIGIN);
  if (rawAllowed) {
    for (const entry of rawAllowed.split(',')) {
      const trimmed = entry.trim().replace(/\/+$/, '');
      if (trimmed) {
        try {
          allowed.add(new URL(trimmed).origin);
        } catch {
          // Ignore malformed ALLOWED_ORIGIN entries
        }
      }
    }
  }
  return allowed;
}

function isOriginAllowed(request: Request, env: WorkerEnv): {
  allowed: boolean;
  corsOrigin: string | null;
} {
  const requestOrigin = request.headers.get('Origin');
  if (!requestOrigin) {
    return { allowed: true, corsOrigin: null };
  }

  let parsedReqOrigin: URL;
  try {
    parsedReqOrigin = new URL(requestOrigin);
  } catch {
    return { allowed: false, corsOrigin: null };
  }

  const requestUrl = new URL(request.url);
  const allowedOrigins = parseAllowedOrigins(requestUrl, env);
  if (allowedOrigins.has(parsedReqOrigin.origin)) {
    return { allowed: true, corsOrigin: parsedReqOrigin.origin };
  }

  // Allow localhost origins only when the worker itself is running locally in dev
  const isLocalServer =
    requestUrl.hostname === 'localhost' || requestUrl.hostname === '127.0.0.1';
  const isLocalOrigin =
    parsedReqOrigin.hostname === 'localhost' || parsedReqOrigin.hostname === '127.0.0.1';
  if (isLocalServer && isLocalOrigin) {
    return { allowed: true, corsOrigin: parsedReqOrigin.origin };
  }

  return { allowed: false, corsOrigin: null };
}

function buildCorsHeaders(corsOrigin: string | null): Record<string, string> {
  const headers: Record<string, string> = {
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Accept, Authorization',
    Vary: 'Origin'
  };
  if (corsOrigin) {
    headers['Access-Control-Allow-Origin'] = corsOrigin;
  }
  return headers;
}

function jsonResponse(
  body: Record<string, unknown>,
  status = 200,
  corsOrigin: string | null = null,
  extraHeaders: Record<string, string> = {}
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...buildCorsHeaders(corsOrigin),
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
      ...extraHeaders
    }
  });
}

function resolveRazorpayCredentials(
  env: WorkerEnv,
  corsOrigin: string | null
):
  | {
      ok: true;
      keyId: string;
      keySecret: string;
      keyIdSource: 'RAZORPAY_KEY_ID' | 'VITE_RAZORPAY_KEY_ID';
      authHeader: string;
    }
  | { ok: false; response: Response } {
  const rawServerKeyId = sanitizeEnvValue(env?.RAZORPAY_KEY_ID).trim();
  const rawViteKeyId = sanitizeEnvValue(env?.VITE_RAZORPAY_KEY_ID).trim();
  const keyId = (rawServerKeyId || rawViteKeyId).trim();
  const keyIdSource: 'RAZORPAY_KEY_ID' | 'VITE_RAZORPAY_KEY_ID' = rawServerKeyId
    ? 'RAZORPAY_KEY_ID'
    : 'VITE_RAZORPAY_KEY_ID';
  const keySecret = sanitizeEnvValue(env?.RAZORPAY_KEY_SECRET).trim();

  if (!keyId || !keySecret) {
    const missingParts: string[] = [];
    if (!keyId) missingParts.push('RAZORPAY_KEY_ID (or VITE_RAZORPAY_KEY_ID)');
    if (!keySecret) missingParts.push('RAZORPAY_KEY_SECRET');
    return {
      ok: false,
      response: jsonResponse(
        {
          error: `Razorpay server credentials are missing (${missingParts.join(' and ')}). Configure them in Cloudflare Worker Variables and Secrets.`
        },
        500,
        corsOrigin
      )
    };
  }

  if (!/^rzp_(live|test)_[A-Za-z0-9]+$/.test(keyId)) {
    return {
      ok: false,
      response: jsonResponse(
        {
          error: `Invalid ${keyIdSource} format ("${keyId.slice(0, 12)}..."). Expected rzp_live_... or rzp_test_...`
        },
        500,
        corsOrigin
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
        500,
        corsOrigin
      )
    };
  }

  return {
    ok: true,
    keyId,
    keySecret,
    keyIdSource,
    authHeader: `Basic ${btoa(`${keyId}:${keySecret}`)}`
  };
}

interface RazorpayApiErrorData {
  error?: {
    description?: string;
    reason?: string;
    code?: string;
    source?: string;
    step?: string;
  };
  message?: string;
}

function buildRazorpayErrorPayload(
  data: RazorpayApiErrorData,
  httpStatus: number,
  creds: { keyId: string; keyIdSource: 'RAZORPAY_KEY_ID' | 'VITE_RAZORPAY_KEY_ID' },
  apiName: string,
  extraFields: Record<string, unknown> = {}
): Record<string, unknown> {
  const exactDescription =
    data?.error?.description ||
    data?.error?.reason ||
    data?.message ||
    `Razorpay ${apiName} rejected the request (HTTP ${httpStatus}).`;

  const isAuthFailure =
    httpStatus === 401 ||
    /authentication failed|unauthorized|invalid api key/i.test(exactDescription);

  const errorMessage = isAuthFailure
    ? `Razorpay ${exactDescription} (HTTP ${httpStatus}). Active ${creds.keyIdSource} (${creds.keyId}) did not authenticate with RAZORPAY_KEY_SECRET — please update ${creds.keyIdSource} or RAZORPAY_KEY_SECRET in Cloudflare Worker Variables & Secrets.`
    : exactDescription;

  return {
    ...extraFields,
    error: errorMessage,
    razorpay_error: exactDescription,
    razorpay_code: data?.error?.code,
    razorpay_reason: data?.error?.reason,
    key_id_source: creds.keyIdSource,
    active_key_id: creds.keyId,
    http_status: httpStatus
  };
}

function timingSafeEqualHex(a: string, b: string): boolean {
  const normA = a.trim().toLowerCase();
  const normB = b.trim().toLowerCase();
  if (!normA || normA.length !== normB.length) {
    return false;
  }
  let mismatch = 0;
  for (let i = 0; i < normA.length; i++) {
    mismatch |= normA.charCodeAt(i) ^ normB.charCodeAt(i);
  }
  return mismatch === 0;
}

async function computeHmacSha256Hex(secret: string, payload: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sigBuffer = await crypto.subtle.sign('HMAC', key, encoder.encode(payload));
  const bytes = new Uint8Array(sigBuffer);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs = 6000
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      ...init,
      signal: controller.signal
    });
  } finally {
    clearTimeout(timer);
  }
}

interface VerifiedSupabaseUser {
  id: string;
  email: string;
  app_metadata?: { role?: string };
  user_metadata?: { account_type?: string };
}

async function resolveVerifiedSupabaseUser(
  request: Request,
  env: WorkerEnv
): Promise<VerifiedSupabaseUser | null> {
  const authHeader = request.headers.get('Authorization') || '';
  const tokenMatch = authHeader.match(/^Bearer\s+(.+)$/i);
  const accessToken = tokenMatch ? tokenMatch[1].trim() : '';
  if (!accessToken) return null;

  const supabaseUrl = sanitizeEnvValue(env?.SUPABASE_URL || env?.VITE_SUPABASE_URL).replace(
    /\/+$/,
    ''
  );
  const apiKey = sanitizeEnvValue(
    env?.SUPABASE_SERVICE_ROLE_KEY || env?.VITE_SUPABASE_ANON_KEY
  );
  if (!supabaseUrl || !apiKey) return null;

  try {
    const userRes = await fetchWithTimeout(
      `${supabaseUrl}/auth/v1/user`,
      {
        method: 'GET',
        headers: {
          apikey: apiKey,
          Authorization: `Bearer ${accessToken}`
        }
      },
      3500
    );
    if (!userRes.ok) return null;
    const data = (await userRes.json().catch(() => null)) as VerifiedSupabaseUser | null;
    if (!data?.id) return null;
    return {
      id: String(data.id),
      email: String(data.email || '').trim().toLowerCase(),
      app_metadata: data.app_metadata,
      user_metadata: data.user_metadata
    };
  } catch {
    return null;
  }
}

function sanitizeFallbackOrderItems(rawItems: unknown): Array<Record<string, unknown>> {
  if (!Array.isArray(rawItems)) return [];
  return rawItems.slice(0, 50).map((item: any) => {
    const rawImg = typeof item?.imageUrl === 'string' ? item.imageUrl.trim() : '';
    const safeImg =
      rawImg && (rawImg.startsWith('https://') || rawImg.startsWith('http://'))
        ? rawImg.slice(0, 500)
        : undefined;
    return {
      productId: String(item?.productId || '').slice(0, 80),
      variantId: String(item?.variantId || '').slice(0, 80),
      productTitle: String(item?.productTitle || 'Luxury Perfume').slice(0, 140),
      sizeMl: Math.max(1, Math.round(Number(item?.sizeMl || 50) || 50)),
      price: Math.max(0, Number(item?.price || 0) || 0),
      quantity: Math.max(1, Math.round(Number(item?.quantity || 1) || 1)),
      sku: String(item?.sku || '').slice(0, 64),
      ...(safeImg ? { imageUrl: safeImg } : {})
    };
  });
}

async function syncVerifiedOrderToSupabase(
  env: WorkerEnv,
  orderId: string,
  paymentId: string,
  fallbackOrderPayload?: FallbackOrderPayload,
  verifiedUser?: VerifiedSupabaseUser | null,
  paidAmountPaise?: number
): Promise<{ attempted: boolean; duplicatePayment?: boolean; synced?: boolean; error?: string }> {
  const supabaseUrl = sanitizeEnvValue(env?.SUPABASE_URL || env?.VITE_SUPABASE_URL).replace(
    /\/+$/,
    ''
  );
  const serviceRoleKey = sanitizeEnvValue(env?.SUPABASE_SERVICE_ROLE_KEY);
  if (!supabaseUrl || !serviceRoleKey || !orderId || !paymentId) {
    return { attempted: false, synced: false };
  }

  try {
    // Idempotency / replay check: ensure this Razorpay payment_id isn't attached to a different order
    const dupCheckRes = await fetchWithTimeout(
      `${supabaseUrl}/rest/v1/orders?payment_id=eq.${encodeURIComponent(paymentId)}&select=id`,
      {
        headers: {
          apikey: serviceRoleKey,
          Authorization: `Bearer ${serviceRoleKey}`
        }
      },
      3500
    );
    if (dupCheckRes.ok) {
      const existingRows = (await dupCheckRes.json().catch(() => [])) as Array<{ id?: string }>;
      const conflicting = existingRows.find((r) => r?.id && r.id !== orderId);
      if (conflicting) {
        return {
          attempted: true,
          duplicatePayment: true,
          synced: false,
          error: 'This Razorpay payment ID has already been used for another order.'
        };
      }
    }

    const updateRes = await fetchWithTimeout(
      `${supabaseUrl}/rest/v1/orders?id=eq.${encodeURIComponent(orderId)}`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          apikey: serviceRoleKey,
          Authorization: `Bearer ${serviceRoleKey}`,
          Prefer: 'return=representation'
        },
        body: JSON.stringify({
          payment_status: 'Paid',
          status: 'Confirmed',
          payment_id: paymentId
        })
      },
      4500
    );

    if (!updateRes.ok) {
      return {
        attempted: true,
        synced: false,
        error: `Supabase order sync returned HTTP ${updateRes.status}`
      };
    }

    const patchedRows = (await updateRes.json().catch(() => [])) as Array<{ id?: string }>;
    if (Array.isArray(patchedRows) && patchedRows.length > 0) {
      return { attempted: true, synced: true };
    }

    // Row was missing (e.g., transient pre-insert drop before Razorpay redirect) — create confirmed row cleanly
    if (fallbackOrderPayload) {
      const rawUserId = verifiedUser?.id || String(fallbackOrderPayload.userId || '').trim();
      const validUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        rawUserId
      )
        ? rawUserId
        : undefined;
      const normalizedEmail = String(
        fallbackOrderPayload.email ||
          fallbackOrderPayload.customerEmail ||
          verifiedUser?.email ||
          ''
      )
        .trim()
        .toLowerCase();
      const rawPhone = String(
        fallbackOrderPayload.phone || fallbackOrderPayload.customerPhone || ''
      )
        .replace(/\D/g, '')
        .slice(-10);
      const fallbackTotal =
        Number(fallbackOrderPayload.totalAmount) > 0
          ? Number(fallbackOrderPayload.totalAmount)
          : paidAmountPaise && paidAmountPaise > 0
          ? Math.round(paidAmountPaise / 100)
          : 0;

      const insertPayload: Record<string, unknown> = {
        id: orderId,
        ...(validUuid ? { user_id: validUuid } : {}),
        order_number:
          String(fallbackOrderPayload.orderNumber || '').slice(0, 40) ||
          `AZ-${orderId.replace(/[^a-zA-Z0-9]/g, '').slice(0, 6).toUpperCase()}`,
        customer_name: String(fallbackOrderPayload.customerName || 'Valued Patron').slice(0, 100),
        customer_email: normalizedEmail,
        customer_phone: rawPhone,
        shipping_address: String(fallbackOrderPayload.shippingAddress || '').slice(0, 300),
        city: String(fallbackOrderPayload.city || '').slice(0, 80),
        state: String(fallbackOrderPayload.state || '').slice(0, 80),
        pincode: String(fallbackOrderPayload.pincode || '').replace(/\D/g, '').slice(0, 6),
        items: sanitizeFallbackOrderItems(
          fallbackOrderPayload.orderItems || fallbackOrderPayload.items
        ),
        subtotal: Math.max(0, Number(fallbackOrderPayload.subtotal || fallbackTotal) || 0),
        discount_amount: Math.max(0, Number(fallbackOrderPayload.discountAmount || 0) || 0),
        coupon_code: fallbackOrderPayload.couponCode
          ? String(fallbackOrderPayload.couponCode).slice(0, 40)
          : null,
        shipping_fee: Math.max(0, Number(fallbackOrderPayload.shippingFee || 0) || 0),
        total_amount: fallbackTotal,
        payment_method: 'Razorpay',
        payment_status: 'Paid',
        payment_id: paymentId,
        status: 'Confirmed'
      };

      const insertRes = await fetchWithTimeout(
        `${supabaseUrl}/rest/v1/orders?on_conflict=id`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            apikey: serviceRoleKey,
            Authorization: `Bearer ${serviceRoleKey}`,
            Prefer: 'resolution=merge-duplicates,return=representation'
          },
          body: JSON.stringify(insertPayload)
        },
        4500
      );

      if (insertRes.ok) {
        return { attempted: true, synced: true };
      }
      return {
        attempted: true,
        synced: false,
        error: `Supabase order insert returned HTTP ${insertRes.status}`
      };
    }

    return { attempted: true, synced: false, error: 'Order record was not found to update.' };
  } catch (err: unknown) {
    return {
      attempted: true,
      synced: false,
      error: err instanceof Error ? err.message : 'Unable to update order in Supabase'
    };
  }
}

async function handleCreatePaymentLink(
  request: Request,
  env: WorkerEnv,
  corsOrigin: string | null
): Promise<Response> {
  let rawBody: PaymentLinkRequestBody = {};
  try {
    rawBody = (await request.json()) as PaymentLinkRequestBody;
  } catch {
    return jsonResponse({ error: 'Invalid JSON request body.' }, 400, corsOrigin);
  }

  const rawAmount = Number(rawBody?.amount);
  if (!Number.isFinite(rawAmount) || rawAmount <= 0) {
    return jsonResponse(
      { error: 'Invalid order amount. Amount must be greater than zero.' },
      400,
      corsOrigin
    );
  }

  const amountInPaise = Math.max(100, Math.round(rawAmount * 100));
  const cleanPhone = String(rawBody?.customerPhone || '')
    .replace(/\D/g, '')
    .slice(-10);

  if (cleanPhone.length !== 10) {
    return jsonResponse(
      { error: 'A valid 10-digit customer mobile number is required.' },
      400,
      corsOrigin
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

  const cleanOrderId = String(rawBody?.orderId || '')
    .replace(/[^a-zA-Z0-9_-]/g, '')
    .slice(0, 64);

  const reqOrigin = new URL(request.url).origin;
  const rawCallbackUrl = String(rawBody?.callbackUrl || '').trim();
  let validCallbackUrl = '';
  if (rawCallbackUrl) {
    try {
      const parsedUrl = new URL(rawCallbackUrl);
      if (parsedUrl.protocol !== 'https:' && parsedUrl.protocol !== 'http:') {
        return jsonResponse({ error: 'Invalid callbackUrl protocol.' }, 400, corsOrigin);
      }
      if (parsedUrl.origin !== reqOrigin) {
        return jsonResponse(
          { error: 'callbackUrl must match the storefront origin.' },
          400,
          corsOrigin
        );
      }
      validCallbackUrl = parsedUrl.toString();
    } catch {
      return jsonResponse({ error: 'A valid callbackUrl is required.' }, 400, corsOrigin);
    }
  } else {
    validCallbackUrl = `${reqOrigin}/checkout`;
  }

  const creds = resolveRazorpayCredentials(env, corsOrigin);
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
        reference_id: cleanOrderNumber,
        description: `Order #${cleanOrderNumber} - AL AZHAR PERFUMES`,
        customer: {
          name: cleanName,
          email: cleanEmail,
          contact: `+91${cleanPhone}`
        },
        notes: {
          order_number: cleanOrderNumber,
          ...(cleanOrderId ? { order_id: cleanOrderId } : {})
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
      return jsonResponse(
        buildRazorpayErrorPayload(data, rzpResponse.status, creds, 'Payment Links API'),
        rzpResponse.status >= 400 ? rzpResponse.status : 502,
        corsOrigin
      );
    }

    return jsonResponse(
      {
        id: data.id || '',
        paymentLinkId: data.id || '',
        short_url: data.short_url,
        url: data.short_url,
        payment_link: data.short_url,
        paymentUrl: data.short_url,
        amount: amountInPaise,
        currency: 'INR',
        key_id: creds.keyId
      },
      200,
      corsOrigin
    );
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Unable to reach Razorpay Payment Links API.';
    return jsonResponse({ error: message }, 502, corsOrigin);
  }
}

async function handleCreateRazorpayOrder(
  request: Request,
  env: WorkerEnv,
  corsOrigin: string | null
): Promise<Response> {
  let parsedBody: OrderRequestBody = {};
  try {
    parsedBody = (await request.json()) as OrderRequestBody;
  } catch {
    return jsonResponse({ error: 'Invalid JSON request body.' }, 400, corsOrigin);
  }

  const rawAmount = Number(parsedBody?.amount);
  if (!Number.isFinite(rawAmount) || rawAmount <= 0) {
    return jsonResponse(
      { error: 'Invalid order amount. Amount must be greater than zero.' },
      400,
      corsOrigin
    );
  }

  const amountInPaise = Math.max(100, Math.round(rawAmount * 100));
  const safeReceipt =
    String(parsedBody?.receipt || '')
      .replace(/[^a-zA-Z0-9_-]/g, '')
      .slice(0, 40) || `rcpt_${Date.now()}`;

  const creds = resolveRazorpayCredentials(env, corsOrigin);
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
      return jsonResponse(
        buildRazorpayErrorPayload(data, rzpResponse.status, creds, 'Orders API'),
        rzpResponse.status >= 400 ? rzpResponse.status : 502,
        corsOrigin
      );
    }

    return jsonResponse(
      {
        order_id: data.id,
        orderId: data.id,
        amount: data.amount ?? amountInPaise,
        currency: data.currency || 'INR',
        key_id: creds.keyId
      },
      200,
      corsOrigin
    );
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Unable to reach Razorpay Orders API.';
    return jsonResponse({ error: message }, 502, corsOrigin);
  }
}

async function handleVerifyPayment(
  request: Request,
  env: WorkerEnv,
  corsOrigin: string | null
): Promise<Response> {
  let rawBody: VerifyPaymentRequestBody = {};
  try {
    rawBody = (await request.json()) as VerifyPaymentRequestBody;
  } catch {
    return jsonResponse({ verified: false, error: 'Invalid JSON request body.' }, 400, corsOrigin);
  }

  const paymentId = sanitizeEnvValue(rawBody.paymentId || rawBody.razorpay_payment_id);
  const paymentLinkId = sanitizeEnvValue(
    rawBody.paymentLinkId || rawBody.razorpay_payment_link_id
  );
  const paymentLinkReferenceId = sanitizeEnvValue(
    rawBody.paymentLinkReferenceId || rawBody.razorpay_payment_link_reference_id
  );
  const paymentLinkStatus = sanitizeEnvValue(
    rawBody.paymentLinkStatus || rawBody.razorpay_payment_link_status
  ).toLowerCase();
  const razorpayOrderId = sanitizeEnvValue(
    rawBody.razorpayOrderId || rawBody.razorpay_order_id
  );
  const signature = sanitizeEnvValue(rawBody.signature || rawBody.razorpay_signature);
  const orderId = sanitizeEnvValue(rawBody.orderId).replace(/[^a-zA-Z0-9_-]/g, '');
  const expectedAmountInr = Number(rawBody.expectedAmount);

  if (!paymentId && !paymentLinkId) {
    return jsonResponse(
      {
        verified: false,
        error: 'Missing Razorpay payment ID or payment link ID for server verification.'
      },
      400,
      corsOrigin
    );
  }

  if (paymentId && !/^pay_[A-Za-z0-9]+$/.test(paymentId)) {
    return jsonResponse(
      { verified: false, error: 'Invalid Razorpay payment ID format.' },
      400,
      corsOrigin
    );
  }

  if (paymentLinkId && !/^plink_[A-Za-z0-9]+$/.test(paymentLinkId)) {
    return jsonResponse(
      { verified: false, error: 'Invalid Razorpay payment link ID format.' },
      400,
      corsOrigin
    );
  }

  const creds = resolveRazorpayCredentials(env, corsOrigin);
  if (!creds.ok) {
    return creds.response;
  }

  // 1. Verify HMAC-SHA256 signature if provided (mandatory when signature is supplied)
  if (signature) {
    let signedPayload = '';
    if (paymentLinkId && paymentLinkReferenceId && paymentLinkStatus && paymentId) {
      signedPayload = `${paymentLinkId}|${paymentLinkReferenceId}|${paymentLinkStatus}|${paymentId}`;
    } else if (razorpayOrderId && paymentId) {
      signedPayload = `${razorpayOrderId}|${paymentId}`;
    }

    if (!signedPayload) {
      return jsonResponse(
        {
          verified: false,
          error: 'Incomplete Razorpay signature payload.'
        },
        400,
        corsOrigin
      );
    }

    const expectedSig = await computeHmacSha256Hex(creds.keySecret, signedPayload);
    if (!timingSafeEqualHex(signature, expectedSig)) {
      return jsonResponse(
        {
          verified: false,
          error: 'Razorpay payment signature verification failed.'
        },
        400,
        corsOrigin
      );
    }
  }

  // 2. Authoritative live verification with Razorpay REST API
  try {
    let verifiedPaymentId = paymentId;
    let verifiedStatus = '';
    let paidAmountPaise = 0;
    let verifiedCurrency = 'INR';

    if (paymentLinkId) {
      const plinkRes = await fetchWithTimeout(
        `https://api.razorpay.com/v1/payment_links/${encodeURIComponent(paymentLinkId)}`,
        {
          method: 'GET',
          headers: { Authorization: creds.authHeader }
        },
        6000
      );

      const plinkData = (await plinkRes.json().catch(() => ({}))) as {
        id?: string;
        status?: string;
        amount?: number;
        amount_paid?: number;
        currency?: string;
        payments?: Array<{ payment_id?: string; status?: string; amount?: number }>;
        error?: { description?: string };
      };

      if (!plinkRes.ok) {
        return jsonResponse(
          buildRazorpayErrorPayload(plinkData, plinkRes.status, creds, 'Payment Links Verification', {
            verified: false
          }),
          plinkRes.status >= 400 ? plinkRes.status : 502,
          corsOrigin
        );
      }

      verifiedStatus = String(plinkData.status || '').toLowerCase();
      paidAmountPaise = Number(plinkData.amount_paid ?? plinkData.amount ?? 0);
      verifiedCurrency = String(plinkData.currency || 'INR');

      if (!verifiedPaymentId && Array.isArray(plinkData.payments)) {
        const captured = plinkData.payments.find((p) => p?.payment_id);
        if (captured?.payment_id) {
          verifiedPaymentId = captured.payment_id;
        }
      }

      if (verifiedStatus !== 'paid') {
        return jsonResponse(
          {
            verified: false,
            status: verifiedStatus,
            error: `Payment link status is "${verifiedStatus || 'unpaid'}" — payment is not completed.`
          },
          402,
          corsOrigin
        );
      }
    }

    if (verifiedPaymentId && (!paymentLinkId || verifiedStatus !== 'paid' || paidAmountPaise <= 0)) {
      const payRes = await fetchWithTimeout(
        `https://api.razorpay.com/v1/payments/${encodeURIComponent(verifiedPaymentId)}`,
        {
          method: 'GET',
          headers: { Authorization: creds.authHeader }
        },
        6000
      );

      const payData = (await payRes.json().catch(() => ({}))) as {
        id?: string;
        status?: string;
        amount?: number;
        currency?: string;
        captured?: boolean;
        error?: { description?: string };
      };

      if (!payRes.ok) {
        return jsonResponse(
          buildRazorpayErrorPayload(payData, payRes.status, creds, 'Payments Verification', {
            verified: false
          }),
          payRes.status >= 400 ? payRes.status : 502,
          corsOrigin
        );
      }

      const payStatus = String(payData.status || '').toLowerCase();
      const isPaidOrCaptured =
        payStatus === 'captured' || payStatus === 'authorized' || payData.captured === true;

      if (!isPaidOrCaptured) {
        return jsonResponse(
          {
            verified: false,
            status: payStatus,
            error: `Razorpay payment status is "${payStatus || 'pending'}" and not confirmed.`
          },
          402,
          corsOrigin
        );
      }

      verifiedStatus = payStatus;
      paidAmountPaise = Number(payData.amount ?? paidAmountPaise);
      verifiedCurrency = String(payData.currency || verifiedCurrency || 'INR');
    }

    if (!verifiedPaymentId) {
      return jsonResponse(
        {
          verified: false,
          error: 'Razorpay did not return a confirmed payment ID.'
        },
        402,
        corsOrigin
      );
    }

    if (
      Number.isFinite(expectedAmountInr) &&
      expectedAmountInr > 0 &&
      paidAmountPaise > 0
    ) {
      const expectedPaise = Math.round(expectedAmountInr * 100);
      if (Math.abs(paidAmountPaise - expectedPaise) > 100) {
        return jsonResponse(
          {
            verified: false,
            error: 'Verified payment amount does not match the order total.'
          },
          400,
          corsOrigin
        );
      }
    }

    const verifiedUser = await resolveVerifiedSupabaseUser(request, env);
    const dbSync = await syncVerifiedOrderToSupabase(
      env,
      orderId,
      verifiedPaymentId,
      rawBody.orderPayload,
      verifiedUser,
      paidAmountPaise
    );
    if (dbSync.duplicatePayment) {
      return jsonResponse(
        {
          verified: false,
          error: dbSync.error || 'Duplicate payment ID rejected.'
        },
        409,
        corsOrigin
      );
    }

    return jsonResponse(
      {
        verified: true,
        paymentId: verifiedPaymentId,
        paymentLinkId: paymentLinkId || undefined,
        orderId: orderId || undefined,
        amount: paidAmountPaise,
        currency: verifiedCurrency,
        status: verifiedStatus || 'paid',
        serverSynced: Boolean(dbSync.attempted && dbSync.synced)
      },
      200,
      corsOrigin
    );
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Unable to reach Razorpay verification API.';
    return jsonResponse({ verified: false, error: message }, 502, corsOrigin);
  }
}

function isVerifiedAdminForWorker(user: VerifiedSupabaseUser, env: WorkerEnv): boolean {
  if (!user?.id || !user.email) return false;
  if (user.app_metadata?.role === 'admin') return true;
  const allowlistRaw = sanitizeEnvValue(env?.ADMIN_EMAILS || env?.VITE_ADMIN_EMAILS);
  if (allowlistRaw) {
    const allowedEmails = allowlistRaw
      .split(',')
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean);
    return allowedEmails.includes(user.email.trim().toLowerCase());
  }
  return user.user_metadata?.account_type !== 'customer';
}

async function handleAdminDeleteOrder(
  request: Request,
  env: WorkerEnv,
  corsOrigin: string | null
): Promise<Response> {
  const verifiedUser = await resolveVerifiedSupabaseUser(request, env);
  if (!verifiedUser || !isVerifiedAdminForWorker(verifiedUser, env)) {
    return jsonResponse(
      { ok: false, error: 'Unauthorized: Valid administrator session is required.' },
      403,
      corsOrigin
    );
  }

  let body: { orderId?: unknown; orderNumber?: unknown } = {};
  try {
    body = (await request.json()) as { orderId?: unknown; orderNumber?: unknown };
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid JSON request body.' }, 400, corsOrigin);
  }

  const cleanOrderId = sanitizeEnvValue(body.orderId).replace(/[^a-zA-Z0-9_-]/g, '');
  if (!cleanOrderId) {
    return jsonResponse({ ok: false, error: 'Missing orderId.' }, 400, corsOrigin);
  }

  const supabaseUrl = sanitizeEnvValue(env?.SUPABASE_URL || env?.VITE_SUPABASE_URL).replace(
    /\/+$/,
    ''
  );
  const serviceRoleKey = sanitizeEnvValue(env?.SUPABASE_SERVICE_ROLE_KEY);
  if (!supabaseUrl || !serviceRoleKey) {
    return jsonResponse(
      {
        ok: false,
        error:
          'Server delete requires SUPABASE_SERVICE_ROLE_KEY or admin role permissions (app_metadata.role = "admin") on Supabase orders.'
      },
      501,
      corsOrigin
    );
  }

  try {
    const delRes = await fetchWithTimeout(
      `${supabaseUrl}/rest/v1/orders?id=eq.${encodeURIComponent(cleanOrderId)}`,
      {
        method: 'DELETE',
        headers: {
          apikey: serviceRoleKey,
          Authorization: `Bearer ${serviceRoleKey}`,
          Prefer: 'return=representation'
        }
      },
      5000
    );

    if (!delRes.ok) {
      const errText = await delRes.text().catch(() => '');
      return jsonResponse(
        {
          ok: false,
          error: `Supabase order deletion failed (HTTP ${delRes.status})${errText ? `: ${errText.slice(0, 120)}` : ''}`
        },
        delRes.status,
        corsOrigin
      );
    }

    const deletedRows = (await delRes.json().catch(() => [])) as Array<{ id?: string }>;
    return jsonResponse(
      {
        ok: true,
        deletedCount: Array.isArray(deletedRows) ? deletedRows.length : 0,
        orderId: cleanOrderId
      },
      200,
      corsOrigin
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unable to delete order from Supabase.';
    return jsonResponse({ ok: false, error: message }, 502, corsOrigin);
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

      if (!pathname.startsWith('/api/')) {
        if (env?.ASSETS) {
          return await env.ASSETS.fetch(request);
        }
        return new Response('Not Found', { status: 404 });
      }

      const originCheck = isOriginAllowed(request, env || {});
      if (!originCheck.allowed) {
        return jsonResponse(
          { error: 'Cross-origin request blocked by CORS policy.' },
          403,
          null
        );
      }
      const corsOrigin = originCheck.corsOrigin;

      if (
        pathname === '/api/create-payment-link' ||
        pathname === '/api/create-razorpay-link'
      ) {
        if (request.method === 'OPTIONS') {
          return new Response(null, { status: 204, headers: buildCorsHeaders(corsOrigin) });
        }
        if (request.method !== 'POST') {
          return jsonResponse(
            {
              error: `Method ${request.method} is not supported on ${pathname}. Send a POST request with JSON body.`
            },
            405,
            corsOrigin,
            { Allow: 'POST, OPTIONS' }
          );
        }
        return await handleCreatePaymentLink(request, env || {}, corsOrigin);
      }

      if (pathname === '/api/create-razorpay-order' || pathname === '/api/create-order') {
        if (request.method === 'OPTIONS') {
          return new Response(null, { status: 204, headers: buildCorsHeaders(corsOrigin) });
        }
        if (request.method !== 'POST') {
          return jsonResponse(
            {
              error: `Method ${request.method} is not supported on ${pathname}. Send a POST request with JSON body.`
            },
            405,
            corsOrigin,
            { Allow: 'POST, OPTIONS' }
          );
        }
        return await handleCreateRazorpayOrder(request, env || {}, corsOrigin);
      }

      if (
        pathname === '/api/verify-payment' ||
        pathname === '/api/verify-razorpay-payment'
      ) {
        if (request.method === 'OPTIONS') {
          return new Response(null, { status: 204, headers: buildCorsHeaders(corsOrigin) });
        }
        if (request.method !== 'POST') {
          return jsonResponse(
            {
              error: `Method ${request.method} is not supported on ${pathname}. Send a POST request with JSON body.`
            },
            405,
            corsOrigin,
            { Allow: 'POST, OPTIONS' }
          );
        }
        return await handleVerifyPayment(request, env || {}, corsOrigin);
      }

      if (pathname === '/api/admin/delete-order') {
        if (request.method === 'OPTIONS') {
          return new Response(null, { status: 204, headers: buildCorsHeaders(corsOrigin) });
        }
        if (request.method !== 'POST') {
          return jsonResponse(
            {
              error: `Method ${request.method} is not supported on ${pathname}. Send a POST request with JSON body.`
            },
            405,
            corsOrigin,
            { Allow: 'POST, OPTIONS' }
          );
        }
        return await handleAdminDeleteOrder(request, env || {}, corsOrigin);
      }

      return jsonResponse(
        {
          error: `Unknown API route "${pathname}". Supported POST routes: /api/create-payment-link, /api/create-razorpay-order, /api/verify-payment.`
        },
        404,
        corsOrigin
      );
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unexpected Worker error.';
      return jsonResponse({ error: message }, 500, null);
    }
  }
};

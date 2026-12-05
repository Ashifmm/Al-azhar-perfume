import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import {
  Perfume,
  BottleSize,
  CartItem,
  ConfirmedOrder,
  ShippingAddress,
  CouponRecord,
  StoreSettings,
  OrderStatus,
  PaymentStatus,
  PaymentMethodType,
  PaymentSettings,
  ShippingPaymentSettings,
  SizeVariant,
  MainCategory,
  SubCategory,
  ATTAR_SUBCATEGORIES,
  GenderCategory,
  CustomerProfile,
  HomepageFeatureBadge,
  HomepageCategoryItem,
  HeroSpotlightConfig,
  ProductReview
} from '../types/perfume';
import {
  DEFAULT_COUPONS,
  DEFAULT_STORE_SETTINGS,
  DEFAULT_PAYMENT_SETTINGS,
  DEFAULT_SHIPPING_PAYMENT_SETTINGS,
  DEFAULT_HOMEPAGE_CATEGORIES,
  DEFAULT_HERO_SPOTLIGHT,
  EMPTY_HERO_SPOTLIGHT,
  resolvePerfumeImageUrl,
  isDefaultPlaceholderImageUrl,
  extractProductImagesStoragePath,
  appendImageCacheBuster,
  getCustomUploadedImages,
  normalizeStoreWhatsAppNumber
} from '../data/storeDefaults';
import {
  supabase,
  isSupabaseConfigured,
  SUPABASE_CONFIG_ERROR
} from '../lib/supabase';
import type { InitDatabaseResult } from '../lib/initDb';

interface StoreContextType {
  perfumes: Perfume[];
  allPerfumesAdmin: Perfume[];
  isLoadingData: boolean;
  isHeroReady: boolean;
  isCategoriesReady: boolean;
  supabaseConnected: boolean;
  cloudSyncError: string | null;
  dbHealth: InitDatabaseResult | null;
  storeSettings: StoreSettings;
  paymentSettings: PaymentSettings;
  shippingPaymentSettings: ShippingPaymentSettings;
  coupons: CouponRecord[];
  orders: ConfirmedOrder[];
  cart: CartItem[];
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  isSearchOpen: boolean;
  setIsSearchOpen: (open: boolean) => void;
  addToCart: (perfume: Perfume, size: BottleSize, quantity?: number, openDrawer?: boolean) => void;
  removeFromCart: (perfumeId: string, size: BottleSize) => void;
  updateQuantity: (perfumeId: string, size: BottleSize, quantity: number) => void;
  clearCart: () => void;
  couponCode: string | null;
  couponError: string | null;
  applyCoupon: (code: string) => Promise<boolean>;
  removeCoupon: () => void;
  subtotal: number;
  discountAmount: number;
  shippingFee: number;
  totalAmount: number;
  calculateOrderPricing: (paymentMethod: PaymentMethodType) => {
    subtotal: number;
    couponDiscount: number;
    prepaidDiscount: number;
    totalDiscount: number;
    shippingFee: number;
    totalAmount: number;
  };
  totalItems: number;
  lastOrder: ConfirmedOrder | null;
  placeOrder: (
    address: ShippingAddress,
    paymentMethod: PaymentMethodType,
    paymentMeta?: {
      razorpayPaymentId?: string;
      paymentStatus?: PaymentStatus;
      orderStatus?: OrderStatus;
      skipClearCart?: boolean;
      existingOrderId?: string;
      existingOrderNumber?: string;
    }
  ) => Promise<ConfirmedOrder>;
  confirmRazorpayOrderPayment: (
    orderId: string,
    razorpayPaymentId: string,
    options?: { serverSynced?: boolean }
  ) => Promise<ConfirmedOrder | null>;
  fetchPaidOrderIfReady: (orderId: string) => Promise<ConfirmedOrder | null>;
  formatINR: (amount: number) => string;
  getFormattedWhatsAppNumber: () => string;
  buildWhatsAppProductUrl: (perfume: Perfume, size: BottleSize, quantity?: number) => string;
  buildWhatsAppCartUrl: () => string;
  buildWhatsAppOrderConfirmUrl: (order: ConfirmedOrder) => string;
  // Admin CRUD & Auto-Init operations
  refreshStoreData: (options?: { silent?: boolean; force?: boolean }) => Promise<void>;
  runDatabaseInitialization: (forceSeed?: boolean) => Promise<InitDatabaseResult>;
  savePerfumeAdmin: (
    perfumeData: Partial<Perfume> & { title?: string }
  ) => Promise<{ ok: boolean; cloudSynced?: boolean; dbError?: string; message: string }>;
  deletePerfumeAdmin: (
    perfumeId: string
  ) => Promise<{ ok: boolean; dbError?: string; message: string }>;
  togglePerfumeFlagAdmin: (
    perfumeId: string,
    field: 'isFeatured' | 'isBestseller' | 'showOnHomepage' | 'status' | 'isPublished',
    value: boolean | 'active' | 'draft'
  ) => Promise<{ ok: boolean; dbError?: string }>;
  updateHomepageCurationAdmin: (
    perfumeId: string,
    updates: {
      showOnHomepage?: boolean;
      homepageOrder?: number;
      homepageBadge?: HomepageFeatureBadge;
    }
  ) => Promise<{ ok: boolean; dbError?: string }>;
  setAllHomepageVisibilityAdmin: (
    show: boolean,
    categoryFilter?: 'ALL' | 'Perfume' | 'Attar'
  ) => Promise<{ ok: boolean; dbError?: string }>;
  homepageCategories: HomepageCategoryItem[];
  saveHomepageCategoryAdmin: (
    cat: Omit<HomepageCategoryItem, 'id'> & { id?: string }
  ) => Promise<{ ok: boolean; dbError?: string; message: string }>;
  deleteHomepageCategoryAdmin: (
    catId: string
  ) => Promise<{ ok: boolean; dbError?: string; message: string }>;
  heroSpotlight: HeroSpotlightConfig;
  saveHeroSpotlightAdmin: (
    config: HeroSpotlightConfig
  ) => Promise<{ ok: boolean; dbError?: string; message: string }>;
  updateOrderStatusAdmin: (
    orderId: string,
    newStatus: OrderStatus
  ) => Promise<{ ok: boolean; dbError?: string; message: string }>;
  deleteOrderAdmin: (
    orderId: string
  ) => Promise<{ ok: boolean; dbError?: string; message: string }>;
  saveCouponAdmin: (
    coupon: Omit<CouponRecord, 'id'> & { id?: string }
  ) => Promise<{ ok: boolean; dbError?: string; message: string }>;
  toggleCouponAdmin: (
    couponId: string,
    isActive: boolean
  ) => Promise<{ ok: boolean; dbError?: string; message: string }>;
  deleteCouponAdmin: (
    couponId: string
  ) => Promise<{ ok: boolean; dbError?: string; message: string }>;
  saveStoreSettingsAdmin: (
    settings: StoreSettings
  ) => Promise<{ ok: boolean; dbError?: string; message: string }>;
  savePaymentSettingsAdmin: (
    settings: PaymentSettings
  ) => Promise<{ ok: boolean; dbError?: string; message: string }>;
  saveShippingPaymentSettingsAdmin: (
    settings: ShippingPaymentSettings
  ) => Promise<{ ok: boolean; dbError?: string; message: string }>;
  seedInitialCatalogToSupabase: () => Promise<{ ok: boolean; message: string }>;
  // Customer Auth & Admin Customer Controls
  currentCustomer: CustomerProfile | null;
  customers: CustomerProfile[];
  loginCustomer: (
    identifier: string,
    password: string
  ) => Promise<{ ok: boolean; message: string }>;
  registerCustomer: (
    fullName: string,
    email: string,
    phone: string,
    password: string
  ) => Promise<{ ok: boolean; dbError?: string; message: string }>;
  requestPasswordReset: (
    email: string
  ) => Promise<{ ok: boolean; email?: string; message: string }>;
  updateCustomerPassword: (
    newPassword: string
  ) => Promise<{ ok: boolean; message: string }>;
  saveCustomerAddress: (
    addr: Partial<ShippingAddress>
  ) => Promise<{ ok: boolean; message: string }>;
  logoutCustomer: () => Promise<void>;
  deleteCustomerAdmin: (
    customerId: string,
    email?: string
  ) => Promise<{ ok: boolean; dbError?: string; message: string }>;
  // Customer Reviews & Admin Review Moderation
  reviews: ProductReview[];
  getReviewsForProduct: (productId: string, productSlug: string) => ProductReview[];
  addProductReview: (reviewInput: {
    productId: string;
    productSlug: string;
    productName: string;
    reviewerName: string;
    rating: number;
    title: string;
    comment: string;
    sizePurchased?: string;
    verifiedBuyer?: boolean;
  }) => Promise<{ ok: boolean; dbError?: string; message: string }>;
  deleteProductReviewAdmin: (
    reviewId: string
  ) => Promise<{ ok: boolean; dbError?: string; message: string }>;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

const CART_STORAGE_KEY = 'al_azhar_royal_cart_v4';
const ACTIVE_CUSTOMER_KEY = 'al_azhar_active_customer_v4';
const SWR_STORE_CACHE_KEY = 'al_azhar_swr_store_v3';
const LEGACY_SWR_CACHE_KEYS = ['al_azhar_swr_store_v1', 'al_azhar_swr_store_v2'];
const DELETED_ORDER_IDS_KEY = 'al_azhar_deleted_order_ids_v1';
const PENDING_ORDER_STORAGE_PREFIX = 'al_azhar_pending_order_';
const USER_ORDERS_CACHE_PREFIX = 'al_azhar_user_orders_v1_';

function readDeletedOrderIds(): Set<string> {
  const result = new Set<string>();
  const parseIntoSet = (raw: string | null) => {
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        for (const id of parsed) {
          const clean = String(id || '').trim();
          if (clean) result.add(clean);
        }
      }
    } catch {
      // ignore malformed deleted IDs list
    }
  };
  try {
    parseIntoSet(localStorage.getItem(DELETED_ORDER_IDS_KEY));
  } catch {
    // ignore
  }
  try {
    parseIntoSet(sessionStorage.getItem(DELETED_ORDER_IDS_KEY));
  } catch {
    // ignore
  }
  return result;
}

function addDeletedOrderIds(ids: Array<string | undefined | null>): Set<string> {
  const next = readDeletedOrderIds();
  for (const id of ids) {
    const clean = String(id || '').trim();
    if (clean) next.add(clean);
  }
  const serialized = JSON.stringify(Array.from(next).slice(-500));
  try {
    localStorage.setItem(DELETED_ORDER_IDS_KEY, serialized);
  } catch {
    // ignore
  }
  try {
    sessionStorage.setItem(DELETED_ORDER_IDS_KEY, serialized);
  } catch {
    // ignore
  }
  return next;
}

function clearPendingOrderById(orderId: string): void {
  const cleanId = String(orderId || '').trim();
  if (!cleanId) return;
  try {
    sessionStorage.removeItem(`${PENDING_ORDER_STORAGE_PREFIX}${cleanId}`);
  } catch {
    // ignore
  }
  try {
    localStorage.removeItem(`${PENDING_ORDER_STORAGE_PREFIX}${cleanId}`);
  } catch {
    // ignore
  }
}

function clearAllUserOrderCaches(): void {
  const purgePrefixFromStorage = (storage: Storage) => {
    try {
      const keysToDelete: string[] = [];
      for (let i = 0; i < storage.length; i++) {
        const key = storage.key(i);
        if (
          key &&
          (key.startsWith(PENDING_ORDER_STORAGE_PREFIX) ||
            key.startsWith(USER_ORDERS_CACHE_PREFIX))
        ) {
          keysToDelete.push(key);
        }
      }
      for (const k of keysToDelete) {
        storage.removeItem(k);
      }
    } catch {
      // ignore storage access errors
    }
  };
  purgePrefixFromStorage(sessionStorage);
  purgePrefixFromStorage(localStorage);
}

function isAuthorizedAdminSessionUser(user: any): boolean {
  if (!user || !user.email) return false;
  if (user.app_metadata?.role === 'admin') return true;
  const allowlistRaw = String(import.meta.env?.VITE_ADMIN_EMAILS ?? '').trim();
  if (allowlistRaw) {
    const allowedEmails = allowlistRaw
      .split(',')
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean);
    return allowedEmails.includes(String(user.email).trim().toLowerCase());
  }
  return user.user_metadata?.account_type !== 'customer';
}

function mapOrderRowToConfirmedUnified(
  orderRow: any,
  overrides?: {
    paymentMethod?: PaymentMethodType;
    paymentStatus?: PaymentStatus;
    orderStatus?: OrderStatus;
    paymentId?: string;
  }
): ConfirmedOrder {
  const rawItems = Array.isArray(orderRow?.items) ? orderRow.items : [];
  const mappedItems = rawItems.map((item: any) => {
    const rawItemImg =
      typeof (item?.imageUrl || item?.image_url || item?.image) === 'string'
        ? String(item.imageUrl || item.image_url || item.image).trim()
        : '';
    const cleanItemImg =
      rawItemImg && !isDataImageUri(rawItemImg) && !isDefaultPlaceholderImageUrl(rawItemImg)
        ? rawItemImg
        : '';
    return {
      id: item?.id,
      productId: item?.productId || item?.product_id || '',
      variantId: item?.variantId || item?.variant_id || '',
      productTitle: item?.productTitle || item?.product_title || 'Luxury Perfume',
      sizeMl: Number(item?.sizeMl || item?.size_ml || 50),
      price: Number(item?.price || 0),
      quantity: Number(item?.quantity || 1),
      sku: item?.sku || '',
      imageUrl: cleanItemImg || undefined
    };
  });

  const cleanPaymentId =
    overrides?.paymentId ||
    (orderRow?.payment_id ? String(orderRow.payment_id).trim() || undefined : undefined);
  const rawMethod = String(orderRow?.payment_method || '').toLowerCase();
  const resolvedMethod: PaymentMethodType =
    overrides?.paymentMethod ||
    (rawMethod === 'razorpay' || rawMethod.includes('razorpay') ? 'Razorpay' : 'COD');
  const resolvedPaymentStatus: PaymentStatus =
    overrides?.paymentStatus ||
    (String(orderRow?.payment_status || '').toLowerCase() === 'paid' ? 'Paid' : 'Pending');
  const resolvedOrderStatus = (overrides?.orderStatus ||
    orderRow?.status ||
    orderRow?.order_status ||
    'Confirmed') as OrderStatus;

  return {
    id: String(orderRow?.id || ''),
    userId: orderRow?.user_id ? String(orderRow.user_id) : undefined,
    orderNumber:
      orderRow?.order_number ||
      `AZ-${String(orderRow?.id || '').replace(/[^a-zA-Z0-9]/g, '').slice(0, 6).toUpperCase()}`,
    createdAt: new Date(orderRow?.created_at || Date.now()).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }),
    customerName: String(orderRow?.customer_name || 'Patron'),
    email: String(orderRow?.customer_email || orderRow?.email || '')
      .trim()
      .toLowerCase(),
    phone: String(orderRow?.customer_phone || orderRow?.phone || ''),
    shippingAddress: String(orderRow?.shipping_address || ''),
    city: String(orderRow?.city || ''),
    state: String(orderRow?.state || ''),
    pincode: String(orderRow?.pincode || ''),
    items: [],
    orderItems: mappedItems,
    subtotal: Number(
      orderRow?.subtotal ??
        Number(orderRow?.total_amount || 0) + Number(orderRow?.discount_amount || 0)
    ),
    discountAmount: Number(orderRow?.discount_amount || 0),
    couponCode: orderRow?.coupon_code || null,
    shippingFee: Number(orderRow?.shipping_fee || 0),
    totalAmount: Number(orderRow?.total_amount || 0),
    paymentMethod: resolvedMethod,
    paymentStatus: resolvedPaymentStatus,
    paymentId: cleanPaymentId,
    orderStatus: resolvedOrderStatus
  };
}

function mergeOrdersWithoutDuplicates(
  primaryOrders: ConfirmedOrder[],
  secondaryOrders: ConfirmedOrder[],
  deletedIds: Set<string>
): ConfirmedOrder[] {
  const result: ConfirmedOrder[] = [];
  const seenIds = new Set<string>();
  const seenPaymentIds = new Set<string>();

  const appendIfUnique = (order: ConfirmedOrder) => {
    const id = String(order?.id || '').trim();
    const orderNum = String(order?.orderNumber || '').trim();
    const payId = String(order?.paymentId || '').trim();
    if (!id) return;
    if (deletedIds.has(id) || (orderNum && deletedIds.has(orderNum))) return;
    if (seenIds.has(id)) return;
    if (payId && seenPaymentIds.has(payId)) return;
    seenIds.add(id);
    if (payId) seenPaymentIds.add(payId);
    result.push(order);
  };

  for (const order of primaryOrders) appendIfUnique(order);
  for (const order of secondaryOrders) appendIfUnique(order);
  return result;
}

interface SwrStoreSnapshot {
  ts: number;
  perfumes: Perfume[];
  homepageCategories: HomepageCategoryItem[];
  storeSettings: StoreSettings;
  paymentSettings: PaymentSettings;
  shippingPaymentSettings?: ShippingPaymentSettings;
  heroSpotlight: HeroSpotlightConfig;
  coupons: CouponRecord[];
  reviews: ProductReview[];
}

export function normalizeShippingPaymentSettings(row: any): ShippingPaymentSettings {
  if (!row || typeof row !== 'object') {
    return { ...DEFAULT_SHIPPING_PAYMENT_SETTINGS };
  }
  const rawType = String(row.online_discount_type || '').toLowerCase();
  const normalizedType = rawType === 'flat' || rawType === 'fixed' ? 'flat' : 'percentage';
  return {
    id: 1,
    online_shipping_enabled:
      row.online_shipping_enabled !== undefined
        ? Boolean(row.online_shipping_enabled)
        : DEFAULT_SHIPPING_PAYMENT_SETTINGS.online_shipping_enabled,
    online_shipping_charge: Math.max(
      0,
      Number(row.online_shipping_charge ?? DEFAULT_SHIPPING_PAYMENT_SETTINGS.online_shipping_charge) || 0
    ),
    online_free_shipping_above: Math.max(
      0,
      Number(row.online_free_shipping_above ?? DEFAULT_SHIPPING_PAYMENT_SETTINGS.online_free_shipping_above) || 0
    ),
    online_discount_enabled:
      row.online_discount_enabled !== undefined
        ? Boolean(row.online_discount_enabled)
        : DEFAULT_SHIPPING_PAYMENT_SETTINGS.online_discount_enabled,
    online_discount_type: normalizedType,
    online_discount_value: Math.max(
      0,
      Number(row.online_discount_value ?? DEFAULT_SHIPPING_PAYMENT_SETTINGS.online_discount_value) || 0
    ),
    cod_enabled:
      row.cod_enabled !== undefined
        ? Boolean(row.cod_enabled)
        : DEFAULT_SHIPPING_PAYMENT_SETTINGS.cod_enabled,
    cod_shipping_enabled:
      row.cod_shipping_enabled !== undefined
        ? Boolean(row.cod_shipping_enabled)
        : DEFAULT_SHIPPING_PAYMENT_SETTINGS.cod_shipping_enabled,
    cod_shipping_charge: Math.max(
      0,
      Number(row.cod_shipping_charge ?? DEFAULT_SHIPPING_PAYMENT_SETTINGS.cod_shipping_charge) || 0
    ),
    cod_free_shipping_above: Math.max(
      0,
      Number(row.cod_free_shipping_above ?? DEFAULT_SHIPPING_PAYMENT_SETTINGS.cod_free_shipping_above) || 0
    )
  };
}

function isDataImageUri(rawUrl?: string | null): boolean {
  return typeof rawUrl === 'string' && rawUrl.trim().toLowerCase().startsWith('data:image/');
}

function isCacheablePublicImageUrl(rawUrl?: string | null): boolean {
  if (!rawUrl || typeof rawUrl !== 'string') return false;
  const trimmed = rawUrl.trim();
  if (!trimmed || isDataImageUri(trimmed) || isDefaultPlaceholderImageUrl(trimmed)) {
    return false;
  }
  return trimmed.startsWith('https://') || trimmed.startsWith('http://');
}

function sanitizeCachedPerfumes(perfumes: Perfume[]): Perfume[] {
  return perfumes.map((p) => {
    const cleanImages = Array.isArray(p.images)
      ? p.images.filter((u) => isCacheablePublicImageUrl(u)).map((u) => u.trim())
      : [];
    const cleanImgUrl = isCacheablePublicImageUrl(p.image_url)
      ? p.image_url!.trim()
      : cleanImages[0] || '';
    const merged = cleanImages.length > 0 ? cleanImages : cleanImgUrl ? [cleanImgUrl] : [];
    return {
      ...p,
      images: merged,
      image_url: merged[0] || ''
    };
  });
}

function sanitizeCachedCategories(categories?: HomepageCategoryItem[]): HomepageCategoryItem[] {
  if (!Array.isArray(categories)) return [];
  return categories.map((cat) => ({
    ...cat,
    imageUrl: isCacheablePublicImageUrl(cat.imageUrl) ? cat.imageUrl.trim() : ''
  }));
}

function sanitizeCachedHeroSpotlight(hero?: Partial<HeroSpotlightConfig> | null): HeroSpotlightConfig {
  if (!hero || typeof hero !== 'object' || !hero.headlineTitle || !hero.headlineTitle.trim()) {
    return { ...EMPTY_HERO_SPOTLIGHT };
  }
  const merged = { ...DEFAULT_HERO_SPOTLIGHT, ...hero };
  return {
    ...merged,
    customImageUrl: isCacheablePublicImageUrl(merged.customImageUrl)
      ? merged.customImageUrl.trim()
      : ''
  };
}

function parseSwrCandidate(raw: string | null): SwrStoreSnapshot | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.perfumes)) {
      return null;
    }
    return {
      ...(parsed as SwrStoreSnapshot),
      perfumes: sanitizeCachedPerfumes(parsed.perfumes),
      homepageCategories: sanitizeCachedCategories(parsed.homepageCategories),
      heroSpotlight: sanitizeCachedHeroSpotlight(parsed.heroSpotlight)
    };
  } catch {
    return null;
  }
}

function readSwrSnapshot(): SwrStoreSnapshot | null {
  // Purge legacy cache versions so stale default/placeholder images never flash on load
  try {
    for (const legacyKey of LEGACY_SWR_CACHE_KEYS) {
      sessionStorage.removeItem(legacyKey);
      localStorage.removeItem(legacyKey);
    }
  } catch {
    // ignore storage access errors
  }

  try {
    const sessSnap = parseSwrCandidate(sessionStorage.getItem(SWR_STORE_CACHE_KEY));
    const localSnap = parseSwrCandidate(localStorage.getItem(SWR_STORE_CACHE_KEY));
    if (sessSnap && localSnap) {
      return Number(localSnap.ts || 0) >= Number(sessSnap.ts || 0) ? localSnap : sessSnap;
    }
    return localSnap || sessSnap || null;
  } catch {
    return null;
  }
}

function writeSwrSnapshot(snapshot: SwrStoreSnapshot): void {
  // Always strip data:image/ base64 strings before caching so localStorage stays tiny and parses in <5ms
  const sanitizedSnapshot: SwrStoreSnapshot = {
    ...snapshot,
    perfumes: sanitizeCachedPerfumes(snapshot.perfumes),
    homepageCategories: sanitizeCachedCategories(snapshot.homepageCategories),
    heroSpotlight: sanitizeCachedHeroSpotlight(snapshot.heroSpotlight)
  };
  const serialized = JSON.stringify(sanitizedSnapshot);
  try {
    sessionStorage.setItem(SWR_STORE_CACHE_KEY, serialized);
  } catch {
    // ignore sessionStorage quota errors
  }
  try {
    localStorage.setItem(SWR_STORE_CACHE_KEY, serialized);
  } catch {
    try {
      // Fallback: persist minimal products + settings snapshot if quota is tight
      const minimalSnapshot: SwrStoreSnapshot = {
        ...sanitizedSnapshot,
        reviews: sanitizedSnapshot.reviews.slice(0, 30)
      };
      const minimalSerialized = JSON.stringify(minimalSnapshot);
      localStorage.setItem(SWR_STORE_CACHE_KEY, minimalSerialized);
      sessionStorage.setItem(SWR_STORE_CACHE_KEY, minimalSerialized);
    } catch {
      // Ignore storage quota errors silently
    }
  }
}

const AL_AZHAR_META_PREFIX = '<!--AL_AZHAR_META:';
const AL_AZHAR_META_SUFFIX = '-->';

function packDescriptionWithMeta(cleanText: string, metaObj: Record<string, any>): string {
  const safeText = String(cleanText || '').replace(/<!--AL_AZHAR_META:[\s\S]*?-->/g, '').trim();
  try {
    return `${safeText}\n${AL_AZHAR_META_PREFIX}${JSON.stringify(metaObj)}${AL_AZHAR_META_SUFFIX}`;
  } catch {
    return safeText;
  }
}

function unpackDescriptionAndMeta(
  rawDescription?: string | null,
  rowMeta?: any
): { cleanText: string; meta: Record<string, any> } {
  let cleanText = String(rawDescription || '');
  let meta: Record<string, any> =
    rowMeta && typeof rowMeta === 'object' && !Array.isArray(rowMeta) ? { ...rowMeta } : {};

  const prefixIdx = cleanText.indexOf(AL_AZHAR_META_PREFIX);
  if (prefixIdx !== -1) {
    const suffixIdx = cleanText.indexOf(
      AL_AZHAR_META_SUFFIX,
      prefixIdx + AL_AZHAR_META_PREFIX.length
    );
    if (suffixIdx !== -1) {
      const jsonStr = cleanText.slice(prefixIdx + AL_AZHAR_META_PREFIX.length, suffixIdx);
      try {
        const parsed = JSON.parse(jsonStr);
        if (parsed && typeof parsed === 'object') {
          meta = { ...parsed, ...meta };
        }
      } catch {
        // ignore malformed metadata JSON
      }
      cleanText = (
        cleanText.slice(0, prefixIdx) + cleanText.slice(suffixIdx + AL_AZHAR_META_SUFFIX.length)
      ).trim();
    }
  }

  return { cleanText, meta };
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Hydrate synchronously from SWR cache for instant first paint, while Supabase revalidates in background
  const initialSwrRef = useRef<SwrStoreSnapshot | null | undefined>(undefined);
  if (initialSwrRef.current === undefined) {
    initialSwrRef.current = readSwrSnapshot();
  }
  const initialSwr = initialSwrRef.current;
  const hasInitialCache = Boolean(
    initialSwr && Array.isArray(initialSwr.perfumes) && initialSwr.perfumes.length > 0
  );

  const hasLoadedLiveOrCacheRef = useRef<boolean>(hasInitialCache);
  const shouldPersistSwrRef = useRef<boolean>(false);
  const backgroundSeedTriggeredRef = useRef<boolean>(false);

  const [allPerfumesAdmin, setAllPerfumesAdmin] = useState<Perfume[]>(
    () => initialSwr?.perfumes ?? []
  );
  const [homepageCategories, setHomepageCategories] = useState<HomepageCategoryItem[]>(() =>
    initialSwr?.homepageCategories && initialSwr.homepageCategories.length > 0
      ? initialSwr.homepageCategories
      : []
  );
  const [storeSettings, setStoreSettings] = useState<StoreSettings>(() =>
    initialSwr?.storeSettings
      ? {
          ...DEFAULT_STORE_SETTINGS,
          ...initialSwr.storeSettings,
          whatsapp_number: normalizeStoreWhatsAppNumber(
            initialSwr.storeSettings.whatsapp_number
          )
        }
      : DEFAULT_STORE_SETTINGS
  );
  const [paymentSettings, setPaymentSettings] = useState<PaymentSettings>(() =>
    initialSwr?.paymentSettings
      ? { ...DEFAULT_PAYMENT_SETTINGS, ...initialSwr.paymentSettings }
      : DEFAULT_PAYMENT_SETTINGS
  );
  const [shippingPaymentSettings, setShippingPaymentSettings] = useState<ShippingPaymentSettings>(
    () =>
      initialSwr?.shippingPaymentSettings
        ? normalizeShippingPaymentSettings(initialSwr.shippingPaymentSettings)
        : DEFAULT_SHIPPING_PAYMENT_SETTINGS
  );
  const [heroSpotlight, setHeroSpotlight] = useState<HeroSpotlightConfig>(() =>
    initialSwr?.heroSpotlight?.headlineTitle
      ? sanitizeCachedHeroSpotlight(initialSwr.heroSpotlight)
      : EMPTY_HERO_SPOTLIGHT
  );
  const [coupons, setCoupons] = useState<CouponRecord[]>(() =>
    Array.isArray(initialSwr?.coupons) && initialSwr.coupons.length > 0
      ? initialSwr.coupons
      : DEFAULT_COUPONS
  );
  const [orders, setOrders] = useState<ConfirmedOrder[]>([]);
  const ordersRef = useRef<ConfirmedOrder[]>([]);
  ordersRef.current = orders;
  const [customers, setCustomers] = useState<CustomerProfile[]>([]);
  const [reviews, setReviews] = useState<ProductReview[]>(() =>
    Array.isArray(initialSwr?.reviews) ? initialSwr.reviews : []
  );

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed)) return [];
      return parsed.map((item: CartItem) => {
        if (!item?.perfume) return item;
        const [cleanPerfume] = sanitizeCachedPerfumes([item.perfume]);
        return { ...item, perfume: cleanPerfume };
      });
    } catch {
      return [];
    }
  });

  const [isLoadingData, setIsLoadingData] = useState<boolean>(!hasInitialCache);
  const [isHeroReady, setIsHeroReady] = useState<boolean>(() =>
    Boolean(initialSwr?.heroSpotlight?.headlineTitle)
  );
  const [isCategoriesReady, setIsCategoriesReady] = useState<boolean>(() =>
    Boolean(initialSwr?.homepageCategories && initialSwr.homepageCategories.length > 0)
  );
  const [supabaseConnected, setSupabaseConnected] = useState<boolean>(hasInitialCache);
  const [cloudSyncError, setCloudSyncError] = useState<string | null>(null);
  const [dbHealth, setDbHealth] = useState<InitDatabaseResult | null>(null);

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [couponCode, setCouponCode] = useState<string | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [lastOrder, setLastOrder] = useState<ConfirmedOrder | null>(null);

  const [currentCustomer, setCurrentCustomer] = useState<CustomerProfile | null>(() => {
    try {
      const saved = localStorage.getItem(ACTIVE_CUSTOMER_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // Sync SWR snapshot after cloud refresh or admin/review updates
  useEffect(() => {
    if (!shouldPersistSwrRef.current) return;
    writeSwrSnapshot({
      ts: Date.now(),
      perfumes: allPerfumesAdmin,
      homepageCategories,
      storeSettings,
      paymentSettings,
      shippingPaymentSettings,
      heroSpotlight,
      coupons,
      reviews
    });
  }, [
    allPerfumesAdmin,
    homepageCategories,
    storeSettings,
    paymentSettings,
    shippingPaymentSettings,
    heroSpotlight,
    coupons,
    reviews
  ]);

  // Keep cart item product images and pricing synced whenever live Supabase products refresh
  useEffect(() => {
    if (allPerfumesAdmin.length === 0) return;
    setCart((prevCart) => {
      if (prevCart.length === 0) return prevCart;
      let changed = false;
      const nextCart = prevCart.map((item) => {
        const live = allPerfumesAdmin.find(
          (p) =>
            p.id === item.perfume.id ||
            p.slug === item.perfume.slug ||
            (item.variant?.sku && p.variants.some((v) => v.sku === item.variant.sku))
        );
        if (!live) return item;
        const prevPrimary = item.perfume.images?.[0] || item.perfume.image_url || '';
        const livePrimary = live.images?.[0] || live.image_url || '';
        const prevImagesKey = (item.perfume.images || []).join('|');
        const liveImagesKey = (live.images || []).join('|');
        const nextVariant =
          live.variants.find((v) => v.size === item.selectedSize) ||
          (item.variant?.sku ? live.variants.find((v) => v.sku === item.variant.sku) : undefined) ||
          live.variants[0] ||
          item.variant;
        const variantChanged =
          Boolean(nextVariant) &&
          (nextVariant.price !== item.variant?.price ||
            nextVariant.originalPrice !== item.variant?.originalPrice ||
            nextVariant.stockQuantity !== item.variant?.stockQuantity);
        if (
          prevPrimary !== livePrimary ||
          prevImagesKey !== liveImagesKey ||
          item.perfume.name !== live.name ||
          item.perfume.slug !== live.slug ||
          variantChanged
        ) {
          changed = true;
          return {
            ...item,
            perfume: live,
            variant: nextVariant
          };
        }
        return item;
      });
      return changed ? nextCart : prevCart;
    });
  }, [allPerfumesAdmin]);

  // Persist only the personal shopping cart and active login session locally
  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  useEffect(() => {
    try {
      if (currentCustomer) {
        localStorage.setItem(ACTIVE_CUSTOMER_KEY, JSON.stringify(currentCustomer));
      } else {
        localStorage.removeItem(ACTIVE_CUSTOMER_KEY);
      }
    } catch {
      // ignore
    }
  }, [currentCustomer]);

  const mapDbRowToPerfume = (
    prod: any,
    variantsRows: any[],
    notesRows: any[],
    imagesRows: any[]
  ): Perfume => {
    const { cleanText, meta } = unpackDescriptionAndMeta(
      prod.description || prod.story,
      prod.metadata
    );

    const rawFam = String(
      prod.sub_category ||
        meta.subCategory ||
        prod.fragrance_family ||
        prod.collection ||
        ''
    );
    const isAttarFromFam =
      prod.main_category === 'Attar' ||
      meta.mainCategory === 'Attar' ||
      rawFam.startsWith('Attar::') ||
      ATTAR_SUBCATEGORIES.includes(rawFam as any);

    const mainCat: MainCategory = isAttarFromFam ? 'Attar' : 'Perfume';
    const cleanSubCat: SubCategory = rawFam.startsWith('Attar::')
      ? rawFam.replace(/^Attar::/i, '').trim() || 'Pure Ruh & Oudh'
      : rawFam.trim() || (mainCat === 'Attar' ? 'Pure Ruh & Oudh' : 'Woody & Oudh');

    const prodVariants = variantsRows
      .filter((v) => v.product_id === prod.id)
      .sort((a, b) => Number(a.size_ml) - Number(b.size_ml));

    const inlineJsonVariants: any[] =
      Array.isArray(prod.variants) && prod.variants.length > 0
        ? prod.variants
        : Array.isArray(meta.variants) && meta.variants.length > 0
        ? meta.variants
        : [];

    const mappedVariants: SizeVariant[] =
      prodVariants.length > 0
        ? prodVariants.map((v) => {
            const rawSize = Number(v.size_ml);
            const sizeMl = rawSize > 0 ? Math.round(rawSize) : mainCat === 'Attar' ? 6 : 50;
            const sizeLabel = (v.size_label || `${sizeMl}ml`) as BottleSize;
            const defaultSale = sizeMl <= 25 ? 499 : sizeMl >= 80 ? 1699 : 999;
            const defaultMrp = sizeMl <= 25 ? 699 : sizeMl >= 80 ? 2299 : 1399;
            const salePrice =
              Number(v.sale_price) > 0
                ? Number(v.sale_price)
                : Number(v.price) > 0
                ? Number(v.price)
                : defaultSale;
            const regularPrice = Number(v.price) >= salePrice ? Number(v.price) : defaultMrp;
            const stockQty = Number(v.stock_quantity ?? 30);
            return {
              id: v.id,
              size: sizeLabel,
              sizeMl,
              price: salePrice,
              originalPrice: regularPrice,
              stockQuantity: stockQty,
              sku: v.sku || `AZ-${sizeMl}`,
              inStock: stockQty > 0,
              concentrationLabel: `${sizeLabel} ${mainCat === 'Attar' ? 'Roll-On · Pure Attar' : 'Flacon · Extrait de Parfum'}`
            };
          })
        : inlineJsonVariants.length > 0
        ? inlineJsonVariants.map((v: any, idx: number) => {
            const rawLabel = String(v.size || v.size_label || '').trim() || (mainCat === 'Attar' ? '6ml' : '50ml');
            const formattedLabel = /^\d+$/.test(rawLabel) ? `${rawLabel}ml` : rawLabel;
            const matchNum = formattedLabel.match(/(\d+(?:\.\d+)?)/);
            const parsedMl = matchNum
              ? Math.max(1, Math.round(parseFloat(matchNum[1])))
              : Number(v.sizeMl || v.size_ml) || (mainCat === 'Attar' ? 6 : 50);
            const salePrice = Math.max(1, Number(v.price || v.sale_price) || 999);
            const mrpPrice =
              Number(v.originalPrice || v.original_price) >= salePrice
                ? Number(v.originalPrice || v.original_price)
                : salePrice;
            const stockQty =
              v.inStock === false ? 0 : Math.max(0, Number(v.stockQuantity ?? v.stock_quantity ?? 30));
            return {
              id: v.id,
              size: formattedLabel,
              sizeMl: parsedMl,
              price: salePrice,
              originalPrice: mrpPrice,
              stockQuantity: stockQty,
              sku: v.sku || `AZ-${parsedMl}-${idx + 1}`,
              inStock: v.inStock !== false && stockQty > 0,
              concentrationLabel:
                v.concentrationLabel ||
                `${formattedLabel} ${mainCat === 'Attar' ? 'Roll-On · Pure Attar' : 'Flacon · Extrait de Parfum'}`
            };
          })
        : Number(prod.price) > 0
        ? [
            {
              size: mainCat === 'Attar' ? '6ml' : '50ml',
              sizeMl: mainCat === 'Attar' ? 6 : 50,
              price: Number(prod.price),
              originalPrice:
                Number(prod.original_price) >= Number(prod.price)
                  ? Number(prod.original_price)
                  : Number(prod.price),
              stockQuantity: prod.in_stock === false ? 0 : 35,
              sku: `AZ-${(prod.slug || 'NEW').slice(0, 3).toUpperCase()}-${mainCat === 'Attar' ? '06' : '50'}`,
              inStock: prod.in_stock !== false,
              concentrationLabel:
                mainCat === 'Attar'
                  ? '6ml Roll-On · Pure Non-Alcoholic Attar'
                  : '50ml Signature Flacon · Extrait de Parfum'
            }
          ]
        : mainCat === 'Attar'
        ? [
            {
              size: '6ml',
              sizeMl: 6,
              price: 499,
              originalPrice: 699,
              stockQuantity: 45,
              sku: 'AZ-06ML',
              inStock: true,
              concentrationLabel: '6ml Roll-On · Pure Non-Alcoholic Attar'
            },
            {
              size: '12ml',
              sizeMl: 12,
              price: 899,
              originalPrice: 1199,
              stockQuantity: 35,
              sku: 'AZ-12ML',
              inStock: true,
              concentrationLabel: '12ml Tola · Pure Non-Alcoholic Attar'
            }
          ]
        : [
            {
              size: '20ml',
              sizeMl: 20,
              price: 499,
              originalPrice: 699,
              stockQuantity: 35,
              sku: 'AZ-020',
              inStock: true,
              concentrationLabel: '20ml Travel Flacon · Extrait de Parfum'
            },
            {
              size: '50ml',
              sizeMl: 50,
              price: 999,
              originalPrice: 1399,
              stockQuantity: 45,
              sku: 'AZ-050',
              inStock: true,
              concentrationLabel: '50ml Signature Flacon · Extrait de Parfum'
            },
            {
              size: '100ml',
              sizeMl: 100,
              price: 1699,
              originalPrice: 2299,
              stockQuantity: 25,
              sku: 'AZ-100',
              inStock: true,
              concentrationLabel: '100ml Royal Reserve · Extrait de Parfum'
            }
          ];

    const noteRow = notesRows.find((n) => n.product_id === prod.id);
    const metaPyramid =
      prod.pyramid && typeof prod.pyramid === 'object'
        ? prod.pyramid
        : meta.pyramid && typeof meta.pyramid === 'object'
        ? meta.pyramid
        : null;

    const parseNoteTextOrArr = (val: any): string[] | null => {
      if (Array.isArray(val) && val.length > 0) {
        return val.map((n: any) => (typeof n === 'string' ? n.trim() : String(n?.name || '').trim())).filter(Boolean);
      }
      if (typeof val === 'string' && val.trim()) {
        return val
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
      }
      return null;
    };

    const topArr: string[] =
      parseNoteTextOrArr(prod.top_notes) ||
      noteRow?.top_notes ||
      parseNoteTextOrArr(metaPyramid?.top) ||
      ['Kashmiri Saffron', 'Bergamot'];
    const heartArr: string[] =
      parseNoteTextOrArr(prod.heart_notes) ||
      noteRow?.middle_notes ||
      parseNoteTextOrArr(metaPyramid?.heart) ||
      ['Cambodian Oudh', 'Taif Rose'];
    const baseArr: string[] =
      parseNoteTextOrArr(prod.base_notes) ||
      noteRow?.base_notes ||
      parseNoteTextOrArr(metaPyramid?.base) ||
      ['Royal Amber', 'Mysore Sandalwood'];

    const prodImages = imagesRows
      .filter((img) => img.product_id === prod.id)
      .sort((a, b) =>
        a.is_primary === b.is_primary
          ? (a.display_order || 0) - (b.display_order || 0)
          : a.is_primary
          ? -1
          : 1
      )
      .map((img, idx) => resolvePerfumeImageUrl(img.image_url, idx))
      .filter((u) => Boolean(u && !isDefaultPlaceholderImageUrl(u)));

    const rawImagesColumn: string[] = Array.isArray(prod.images)
      ? Array.from(
          new Set(
            prod.images
              .filter(
                (u: any) =>
                  typeof u === 'string' &&
                  u.trim() &&
                  !isDefaultPlaceholderImageUrl(u)
              )
              .map((u: string) => u.trim())
          )
        )
      : [];

    const rawMetaImages: string[] = Array.isArray(meta.images)
      ? Array.from(
          new Set(
            meta.images
              .filter(
                (u: any) =>
                  typeof u === 'string' &&
                  u.trim() &&
                  !isDefaultPlaceholderImageUrl(u)
              )
              .map((u: string) => u.trim())
          )
        )
      : [];

    const rawPrimaryUrl =
      typeof prod.image_url === 'string' &&
      prod.image_url.trim() &&
      !isDefaultPlaceholderImageUrl(prod.image_url)
        ? prod.image_url.trim()
        : typeof prod.image === 'string' &&
          prod.image.trim() &&
          !isDefaultPlaceholderImageUrl(prod.image)
        ? prod.image.trim()
        : '';

    const hasExplicitImagesColumn = Array.isArray(prod.images);
    const hasExplicitImageUrlColumn = typeof prod.image_url === 'string';

    const inlineJsonImages: string[] =
      rawImagesColumn.length > 0
        ? rawImagesColumn
        : rawPrimaryUrl
        ? [rawPrimaryUrl]
        : !hasExplicitImagesColumn && !hasExplicitImageUrlColumn
        ? rawMetaImages
        : [];

    const detectedKeyNotes: string[] = [
      topArr[0] || 'Saffron',
      heartArr[0] || 'Oudh',
      baseArr[0] || 'Amber'
    ];

    const resolvedStatus: 'active' | 'draft' | 'archived' =
      prod.is_published === false || meta.isPublished === false
        ? 'draft'
        : (prod.status as 'active' | 'draft' | 'archived') || 'active';
    const resolvedIsPublished: boolean =
      typeof prod.is_published === 'boolean'
        ? prod.is_published
        : typeof meta.isPublished === 'boolean'
        ? meta.isPublished
        : resolvedStatus === 'active';
    const defaultShowOnHome =
      typeof prod.show_on_homepage === 'boolean'
        ? prod.show_on_homepage
        : typeof meta.showOnHomepage === 'boolean'
        ? meta.showOnHomepage
        : Boolean(prod.is_featured ?? true);
    const resolvedIsBestseller = Boolean(prod.is_bestseller ?? meta.isBestseller);
    const resolvedIsFeatured = Boolean(prod.is_featured ?? meta.isFeatured ?? true);
    const resolvedBadge: HomepageFeatureBadge =
      prod.homepage_badge ||
      meta.homepageBadge ||
      (resolvedIsBestseller
        ? 'Bestseller'
        : resolvedIsFeatured
        ? 'Royal Pick'
        : 'New Arrival');

    const mergedImages: string[] =
      prodImages.length > 0
        ? prodImages
        : inlineJsonImages.length > 0
        ? inlineJsonImages
        : rawPrimaryUrl
        ? [rawPrimaryUrl]
        : [];

    const resolvedName = String(prod.title || prod.name || meta.name || 'Royal Oudh Reserve').trim();

    return {
      id: String(prod.id || prod.slug),
      slug: String(prod.slug || prod.id),
      name: resolvedName,
      arabicTitle:
        mainCat === 'Attar' ? 'دهن الأزهر الملكي الصافي' : 'عطر الأزهر الملكي الفاخر',
      subtitle: `${cleanSubCat} · ${prod.longevity || '12-16 Hours'}`,
      mainCategory: mainCat,
      subCategory: cleanSubCat,
      family: cleanSubCat,
      gender: (prod.gender as GenderCategory) || 'Unisex',
      collectionTier:
        resolvedBadge === 'Bestseller' || resolvedIsBestseller
          ? 'Bestsellers'
          : resolvedBadge === 'Royal Pick' || resolvedIsFeatured
          ? 'Royal Editions'
          : 'New Arrivals',
      isFeatured: resolvedIsFeatured,
      isBestseller: resolvedIsBestseller,
      isPublished: resolvedIsPublished,
      showOnHomepage: defaultShowOnHome,
      homepageOrder:
        typeof prod.homepage_order === 'number'
          ? prod.homepage_order
          : typeof meta.homepageOrder === 'number'
          ? meta.homepageOrder
          : 10,
      homepageBadge: resolvedBadge,
      status: resolvedStatus,
      concentration: mainCat === 'Attar' ? 'Pure Dehn Al Oudh' : 'Extrait de Parfum',
      oilConcentrationPct: mainCat === 'Attar' ? 100 : 36,
      longevity: (prod.longevity as any) || (mainCat === 'Attar' ? '18+ Hours' : '12-16 Hours'),
      sillage: (prod.projection as any) || 'Royal Trail',
      projection: prod.projection || 'Royal Trail',
      occasion: prod.occasion || (mainCat === 'Attar' ? 'Daily Sunnah & Ceremonial' : 'Evening & Royal Occasions'),
      rating: 4.95,
      reviewCount: 128,
      shortDescription:
        cleanText ||
        (mainCat === 'Attar'
          ? '100% Non-Alcoholic Pure Concentrated Royal Attar.'
          : 'Artisanal Arabian Extrait de Parfum crafted in small batches.'),
      story:
        cleanText ||
        'Macerated with pure botanical extracts, rare agarwood, and royal resins.',
      keyNotes: detectedKeyNotes,
      pyramid: {
        top: topArr.map((name) => ({
          name,
          origin: 'Select Harvest',
          description: 'Luminous opening note harvested at peak aromatic maturity.'
        })),
        heart: heartArr.map((name) => ({
          name,
          origin: 'Royal Atelier Reserve',
          description: 'Rich heart accord defining the signature character of the fragrance.'
        })),
        base: baseArr.map((name) => ({
          name,
          origin: 'Aged Fixative Vault',
          description: 'Long-lasting foundation note delivering 12–18+ hours of sillage.'
        }))
      },
      variants: mappedVariants,
      images: mergedImages,
      image_url: mergedImages[0] || '',
      craftsmanshipNote:
        mainCat === 'Attar'
          ? '100% Non-Alcoholic Pure Concentrated Attar · Copper Deg-Bhapka Distillation'
          : 'Small-Batch Extrait de Parfum · IFRA Certified Natural Oils'
    };
  };

  const isTableLiveInCloud = (health: InitDatabaseResult | null, table: string): boolean => {
    if (!health) return false;
    return Boolean(health.tables.find((t) => t.table === table)?.existsInCloud);
  };

  const withTimeout = async <T,>(
    promise: PromiseLike<T>,
    ms: number,
    label: string
  ): Promise<T> => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      return await Promise.race([
        Promise.resolve(promise),
        new Promise<never>((_, reject) => {
          timer = setTimeout(() => {
            reject(new Error(`${label} timed out after ${Math.round(ms / 1000)}s`));
          }, ms);
        })
      ]);
    } finally {
      if (timer !== undefined) {
        clearTimeout(timer);
      }
    }
  };

  /**
   * Executes a Supabase PostgREST query with a strict AbortController timeout (default 12s)
   * so slow endpoints abort cleanly without blocking connections or freezing the UI.
   */
  const withAbortTimeout = async <T,>(
    buildQuery: (signal: AbortSignal) => PromiseLike<T>,
    ms: number,
    label: string
  ): Promise<T> => {
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      const timeoutPromise = new Promise<never>((_, reject) => {
        timer = setTimeout(() => {
          controller.abort();
          reject(new Error(`${label} timed out after ${Math.round(ms / 1000)}s`));
        }, ms);
      });
      return await Promise.race([Promise.resolve(buildQuery(controller.signal)), timeoutPromise]);
    } finally {
      if (timer !== undefined) {
        clearTimeout(timer);
      }
    }
  };

  const allPerfumesAdminRef = useRef<Perfume[]>(allPerfumesAdmin);
  allPerfumesAdminRef.current = allPerfumesAdmin;
  const homepageCategoriesRef = useRef<HomepageCategoryItem[]>(homepageCategories);
  homepageCategoriesRef.current = homepageCategories;
  const heroSpotlightRef = useRef<HeroSpotlightConfig>(heroSpotlight);
  heroSpotlightRef.current = heroSpotlight;
  const preferMinimalProductsSelectRef = useRef<boolean>(false);
  const preferLegacySettingsSelectRef = useRef<boolean>(false);
  const preferMinimalCategoriesSelectRef = useRef<boolean>(false);
  const inFlightRefreshRef = useRef<Promise<void> | null>(null);

  /**
   * Returns only the `product-images` storage paths that are no longer referenced
   * by any other product, category, or hero spotlight, so shared assets are never
   * accidentally deleted while replaced/orphaned files are reliably removed.
   */
  const filterUnusedProductImagePaths = useCallback(
    (
      candidatePaths: string[],
      exclude?: { productId?: string; categoryId?: string; hero?: boolean }
    ): string[] => {
      if (!candidatePaths.length) return [];
      const referencedPaths = new Set<string>();

      for (const prod of allPerfumesAdminRef.current) {
        if (exclude?.productId && prod.id === exclude.productId) continue;
        const urls = [...(Array.isArray(prod.images) ? prod.images : []), prod.image_url || ''];
        for (const u of urls) {
          const storagePath = extractProductImagesStoragePath(u);
          if (storagePath) referencedPaths.add(storagePath);
        }
      }

      for (const cat of homepageCategoriesRef.current) {
        if (exclude?.categoryId && cat.id === exclude.categoryId) continue;
        const storagePath = extractProductImagesStoragePath(cat.imageUrl);
        if (storagePath) referencedPaths.add(storagePath);
      }

      if (!exclude?.hero && heroSpotlightRef.current?.customImageUrl) {
        const heroPath = extractProductImagesStoragePath(heroSpotlightRef.current.customImageUrl);
        if (heroPath) referencedPaths.add(heroPath);
      }

      return Array.from(new Set(candidatePaths)).filter((p) => p && !referencedPaths.has(p));
    },
    []
  );

  const refreshStoreData = useCallback(async (options?: { silent?: boolean; force?: boolean }) => {
    if (!options?.force && inFlightRefreshRef.current) {
      return inFlightRefreshRef.current;
    }

    const runRefresh = (async () => {
    const QUERY_TIMEOUT_MS = 12000;
    const hasCachedProducts =
      hasLoadedLiveOrCacheRef.current || allPerfumesAdminRef.current.length > 0;
    if (!options?.silent && !hasCachedProducts) {
      setIsLoadingData(true);
    }

    const isMissingColumnError = (err: any) =>
      Boolean(
        err &&
          /column|schema cache|42703|PGRST204/i.test(`${err.code || ''} ${err.message || ''}`)
      );

    // Lightweight column projection for products (excludes redundant story/short_description/metadata/pyramid duplicates)
    const PRODUCT_FAST_COLS =
      'id,name,title,slug,subtitle,description,main_category,sub_category,fragrance_family,gender,price,mrp,original_price,variants,images,image_url,top_notes,heart_notes,base_notes,longevity,projection,occasion,is_featured,is_bestseller,show_on_homepage,is_published,in_stock,homepage_order,homepage_badge,status,created_at';
    const PRODUCT_MINIMAL_COLS =
      'id,title,slug,description,fragrance_family,gender,longevity,is_featured,is_bestseller,status,images,image_url,created_at';

    const fetchProductsFast = async (signal: AbortSignal) => {
      if (preferMinimalProductsSelectRef.current) {
        const minRes = await supabase
          .from('products')
          .select(PRODUCT_MINIMAL_COLS)
          .order('created_at', { ascending: false })
          .abortSignal(signal);
        if (isMissingColumnError(minRes.error)) {
          return supabase
            .from('products')
            .select('id,title,slug,description,fragrance_family,gender,longevity,is_featured,is_bestseller,status,created_at')
            .order('created_at', { ascending: false })
            .abortSignal(signal);
        }
        return minRes;
      }

      const firstTry = await supabase
        .from('products')
        .select(PRODUCT_FAST_COLS)
        .order('created_at', { ascending: false })
        .abortSignal(signal);

      if (isMissingColumnError(firstTry.error)) {
        preferMinimalProductsSelectRef.current = true;
        const minRes = await supabase
          .from('products')
          .select(PRODUCT_MINIMAL_COLS)
          .order('created_at', { ascending: false })
          .abortSignal(signal);
        if (isMissingColumnError(minRes.error)) {
          return supabase
            .from('products')
            .select('id,title,slug,description,fragrance_family,gender,longevity,is_featured,is_bestseller,status,created_at')
            .order('created_at', { ascending: false })
            .abortSignal(signal);
        }
        return minRes;
      }
      return firstTry;
    };

    const fetchSettingsFast = async (signal: AbortSignal) => {
      if (preferLegacySettingsSelectRef.current) {
        return supabase
          .from('store_settings')
          .select(
            'id,store_name,whatsapp_number,contact_email,instagram_url,free_shipping_threshold,shipping_charge,hero_spotlight,payment_settings'
          )
          .abortSignal(signal);
      }
      const firstTry = await supabase
        .from('store_settings')
        .select('key,value,updated_at')
        .abortSignal(signal);
      if (isMissingColumnError(firstTry.error)) {
        preferLegacySettingsSelectRef.current = true;
        return supabase
          .from('store_settings')
          .select(
            'id,store_name,whatsapp_number,contact_email,instagram_url,free_shipping_threshold,shipping_charge,hero_spotlight,payment_settings'
          )
          .abortSignal(signal);
      }
      return firstTry;
    };

    const fetchCategoriesFast = async (signal: AbortSignal) => {
      if (preferMinimalCategoriesSelectRef.current) {
        return supabase
          .from('categories')
          .select('id,name,image_url,filter_value,display_order')
          .order('display_order', { ascending: true })
          .abortSignal(signal);
      }
      const firstTry = await supabase
        .from('categories')
        .select(
          'id,name,image_url,target_url,filter_value,display_order,perfume_name_fallback,size_ml_fallback,main_category_fallback'
        )
        .order('display_order', { ascending: true })
        .abortSignal(signal);
      if (isMissingColumnError(firstTry.error)) {
        preferMinimalCategoriesSelectRef.current = true;
        return supabase
          .from('categories')
          .select('id,name,image_url,filter_value,display_order')
          .order('display_order', { ascending: true })
          .abortSignal(signal);
      }
      return firstTry;
    };

    try {
      if (!isSupabaseConfigured) {
        setSupabaseConnected(false);
        setCloudSyncError(
          SUPABASE_CONFIG_ERROR ||
            'Supabase environment variables are missing. Configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.'
        );
        if (!hasCachedProducts) {
          setAllPerfumesAdmin([]);
        }
        if (heroSpotlightRef.current.headlineTitle === '') {
          setHeroSpotlight(DEFAULT_HERO_SPOTLIGHT);
        }
        setIsHeroReady(true);
        setIsCategoriesReady(true);
        return;
      }

      let catalogSeededInSettings = false;
      let fetchedProductsCount = -1;

      // Progressive Parallel Hydration: every table starts simultaneously and updates UI immediately upon completion
      const productsTask = withAbortTimeout(fetchProductsFast, QUERY_TIMEOUT_MS, 'Fetch products')
        .then(({ data: prodsData, error: prodsErr }) => {
          if (prodsErr) {
            if (allPerfumesAdminRef.current.length > 0 || hasLoadedLiveOrCacheRef.current) {
              setSupabaseConnected(true);
              setCloudSyncError(null);
            } else {
              setSupabaseConnected(false);
              setCloudSyncError(prodsErr.message);
              setAllPerfumesAdmin([]);
            }
          } else {
            setSupabaseConnected(true);
            setCloudSyncError(null);
            const rows = Array.isArray(prodsData) ? prodsData : [];
            fetchedProductsCount = rows.length;
            if (rows.length > 0) {
              const mappedFromDb = rows
                .filter((p) => Boolean(p && p.id))
                .map((p) => mapDbRowToPerfume(p, [], [], []));
              setAllPerfumesAdmin(mappedFromDb);
            } else {
              setAllPerfumesAdmin([]);
            }
            hasLoadedLiveOrCacheRef.current = true;
            shouldPersistSwrRef.current = true;
          }
          // Unblock storefront skeletons the instant products resolve (never wait on reviews/orders/profiles)
          setIsLoadingData(false);
        })
        .catch((err: any) => {
          const msg = err?.message || 'Unable to connect to Supabase products table';
          if (allPerfumesAdminRef.current.length > 0 || hasLoadedLiveOrCacheRef.current) {
            setSupabaseConnected(true);
            setCloudSyncError(null);
          } else {
            setSupabaseConnected(false);
            setCloudSyncError(msg);
            setAllPerfumesAdmin([]);
          }
          setIsLoadingData(false);
        });

      let heroAppliedFromDb = false;
      const settingsTask = withAbortTimeout(
        fetchSettingsFast,
        QUERY_TIMEOUT_MS,
        'Fetch store_settings'
      )
        .then(({ data, error }) => {
          const settingsRows = data as any[] | null;
          if (error || !Array.isArray(settingsRows) || settingsRows.length === 0) return;
          catalogSeededInSettings = settingsRows.some(
            (row: any) =>
              (row?.key === 'catalog_seeded' &&
                (row?.value === true || row?.value === 'true' || row?.value === 1)) ||
              row?.catalog_seeded === true ||
              row?.hero_spotlight?.catalog_seeded === true ||
              row?.hero_spotlight?._catalog_seeded === true
          );

          const globalRow = settingsRows.find((r: any) => r?.key === 'global_settings');
          const heroRow = settingsRows.find((r: any) => r?.key === 'hero_spotlight');
          const paymentRow = settingsRows.find((r: any) => r?.key === 'payment_settings');
          const legacyRow = settingsRows.find((r: any) => r?.id === 1);

          const gsVal =
            globalRow?.value && typeof globalRow.value === 'object'
              ? globalRow.value
              : legacyRow || null;

          if (gsVal) {
            setStoreSettings({
              id: Number(gsVal.id || 1),
              store_name: gsVal.store_name || DEFAULT_STORE_SETTINGS.store_name,
              whatsapp_number: normalizeStoreWhatsAppNumber(gsVal.whatsapp_number),
              contact_email: gsVal.contact_email || DEFAULT_STORE_SETTINGS.contact_email,
              instagram_url: gsVal.instagram_url || DEFAULT_STORE_SETTINGS.instagram_url,
              free_shipping_threshold: Number(
                gsVal.free_shipping_threshold ?? DEFAULT_STORE_SETTINGS.free_shipping_threshold
              ),
              shipping_charge: Number(
                gsVal.shipping_charge ?? DEFAULT_STORE_SETTINGS.shipping_charge
              )
            });
          }

          const psVal =
            paymentRow?.value && typeof paymentRow.value === 'object'
              ? paymentRow.value
              : gsVal?.payment_settings && typeof gsVal.payment_settings === 'object'
              ? gsVal.payment_settings
              : null;

          if (psVal) {
            const cleanKey =
              String(psVal.razorpay_key_id || '').replace(/\s+/g, '').trim() ||
              DEFAULT_PAYMENT_SETTINGS.razorpay_key_id;
            setPaymentSettings({
              razorpay_key_id: cleanKey,
              enable_razorpay: psVal.enable_razorpay !== false,
              enable_cod: psVal.enable_cod !== false
            });
          }

          const hsVal =
            heroRow?.value && typeof heroRow.value === 'object'
              ? heroRow.value
              : legacyRow?.hero_spotlight && typeof legacyRow.hero_spotlight === 'object'
              ? legacyRow.hero_spotlight
              : null;

          if (hsVal && hsVal.headlineTitle) {
            heroAppliedFromDb = true;
            setHeroSpotlight(sanitizeCachedHeroSpotlight(hsVal));
          }
          shouldPersistSwrRef.current = true;
        })
        .catch(() => undefined)
        .finally(() => {
          if (!heroAppliedFromDb && heroSpotlightRef.current.headlineTitle === '') {
            setHeroSpotlight(DEFAULT_HERO_SPOTLIGHT);
          }
          setIsHeroReady(true);
        });

      const shippingPaymentTask = withAbortTimeout(
        (signal) =>
          supabase
            .from('shipping_payment_settings')
            .select(
              'id,online_shipping_enabled,online_shipping_charge,online_free_shipping_above,online_discount_enabled,online_discount_type,online_discount_value,cod_enabled,cod_shipping_enabled,cod_shipping_charge,cod_free_shipping_above'
            )
            .eq('id', 1)
            .abortSignal(signal)
            .maybeSingle(),
        QUERY_TIMEOUT_MS,
        'Fetch shipping_payment_settings'
      ).then(({ data, error }) => {
        if (error || !data) return;
        const normalizedRules = normalizeShippingPaymentSettings(data);
        setShippingPaymentSettings(normalizedRules);
        setPaymentSettings((prev) => ({
          ...prev,
          enable_cod: normalizedRules.cod_enabled
        }));
      });

      const categoriesTask = withAbortTimeout(
        fetchCategoriesFast,
        QUERY_TIMEOUT_MS,
        'Fetch categories'
      )
        .then(({ data, error }) => {
          if (error || !Array.isArray(data)) {
            if (homepageCategoriesRef.current.length === 0) {
              setHomepageCategories(DEFAULT_HOMEPAGE_CATEGORIES);
            }
            return;
          }
          const mappedCats: HomepageCategoryItem[] = data.map((c: any) => {
            const rawImg = String(c.image_url || '').trim();
            return {
              id: String(c.id),
              name: String(c.name || 'Category'),
              imageUrl: rawImg && !isDefaultPlaceholderImageUrl(rawImg) ? rawImg : '',
              targetUrl: String(c.target_url || c.filter_value || '/shop'),
              displayOrder: Number(c.display_order ?? 1),
              perfumeNameFallback: String(c.perfume_name_fallback || c.name || ''),
              sizeMlFallback: Number(c.size_ml_fallback ?? 50),
              mainCategoryFallback: c.main_category_fallback === 'Attar' ? 'Attar' : 'Perfume'
            };
          });
          setHomepageCategories(mappedCats.length > 0 ? mappedCats : DEFAULT_HOMEPAGE_CATEGORIES);
          shouldPersistSwrRef.current = true;
        })
        .catch(() => {
          if (homepageCategoriesRef.current.length === 0) {
            setHomepageCategories(DEFAULT_HOMEPAGE_CATEGORIES);
          }
        })
        .finally(() => {
          setIsCategoriesReady(true);
        });

      const couponsTask = withAbortTimeout(
        (signal) =>
          supabase
            .from('coupons')
            .select(
              'id,code,discount_type,discount_value,min_order_value,max_discount,is_active,created_at'
            )
            .order('created_at', { ascending: false })
            .abortSignal(signal),
        QUERY_TIMEOUT_MS,
        'Fetch coupons'
      ).then(({ data, error }) => {
        if (error || !Array.isArray(data)) return;
        setCoupons(
          data.map((c: any) => ({
            id: String(c.id),
            code: String(c.code).toUpperCase(),
            discount_type: c.discount_type === 'fixed' ? 'fixed' : 'percentage',
            discount_value: Number(c.discount_value || 0),
            min_order_value: Number(c.min_order_value || 0),
            max_discount: Number(c.max_discount || 5000),
            is_active: Boolean(c.is_active),
            created_at: c.created_at
          }))
        );
      });

      const reviewsTask = withAbortTimeout(
        (signal) =>
          supabase
            .from('reviews')
            .select(
              'id,product_id,product_slug,product_name,reviewer_name,rating,title,comment,size_purchased,verified_buyer,created_at'
            )
            .order('created_at', { ascending: false })
            .abortSignal(signal),
        QUERY_TIMEOUT_MS,
        'Fetch reviews'
      ).then(({ data, error }) => {
        if (error || !Array.isArray(data)) return;
        const cloudReviews: ProductReview[] = data
          .filter((row: any) => row && row.id)
          .map((row: any): ProductReview => ({
            id: String(row.id),
            productId: String(row.product_id || ''),
            productSlug: String(row.product_slug || ''),
            productName: String(row.product_name || 'Royal Fragrance'),
            reviewerName: String(row.reviewer_name || 'Verified Patron'),
            rating: Math.min(5, Math.max(1, Number(row.rating || 5))),
            title: String(row.title || 'Exceptional Fragrance'),
            comment: String(row.comment || ''),
            sizePurchased: row.size_purchased ? String(row.size_purchased) : '50ml',
            verifiedBuyer: row.verified_buyer !== false,
            createdAt: new Date(row.created_at || Date.now()).toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
              year: 'numeric'
            })
          }));
        setReviews(cloudReviews);
      });

      // Auth session + authenticated user orders/profiles run completely non-blocking in parallel
      const authAndPrivateTask = withTimeout(
        supabase.auth.getSession(),
        8000,
        'Auth session check'
      ).then(async (sessionRes) => {
        const sessionUser = sessionRes?.data?.session?.user || null;
        if (!sessionUser) {
          setCurrentCustomer(null);
          setOrders([]);
          setCustomers([]);
          setLastOrder(null);
          clearAllUserOrderCaches();
          try {
            localStorage.removeItem(ACTIVE_CUSTOMER_KEY);
          } catch {
            // ignore
          }
          return;
        }

        const [ordersSettled, profilesSettled] = await Promise.allSettled([
          withAbortTimeout(
            (signal) => fetchOrdersForSessionUser(sessionUser, signal),
            QUERY_TIMEOUT_MS,
            'Fetch orders'
          ),
          withAbortTimeout(
            (signal) =>
              supabase
                .from('profiles')
                .select('id,full_name,email,phone,address,landmark,city,state,pincode,created_at')
                .order('created_at', { ascending: false })
                .abortSignal(signal),
            QUERY_TIMEOUT_MS,
            'Fetch profiles'
          )
        ]);

        if (ordersSettled.status === 'fulfilled' && Array.isArray(ordersSettled.value)) {
          const cloudOrders = ordersSettled.value;
          const deletedIds = readDeletedOrderIds();
          const sessionUid = String(sessionUser.id || '').trim();
          const sessionEmail = String(sessionUser.email || '').trim().toLowerCase();
          const isAdminUser = isAuthorizedAdminSessionUser(sessionUser);

          setOrders((prev) => {
            const scopedLocal = prev.filter((localOrd) => {
              if (deletedIds.has(localOrd.id) || deletedIds.has(localOrd.orderNumber)) {
                return false;
              }
              if (isAdminUser) return true;
              const ordEmail = String(localOrd.email || '').trim().toLowerCase();
              return (
                (sessionUid && localOrd.userId === sessionUid) ||
                (sessionEmail && ordEmail === sessionEmail)
              );
            });
            return mergeOrdersWithoutDuplicates(cloudOrders, scopedLocal, deletedIds);
          });
        }

        if (
          profilesSettled.status === 'fulfilled' &&
          !profilesSettled.value.error &&
          Array.isArray(profilesSettled.value.data)
        ) {
          const cloudProfiles: CustomerProfile[] = profilesSettled.value.data.map((row: any) => ({
            id: String(row.id),
            fullName: row.full_name || 'Royal Patron',
            email: String(row.email || '').toLowerCase(),
            phone: String(row.phone || ''),
            address: row.address ? String(row.address) : '',
            landmark: row.landmark ? String(row.landmark) : '',
            city: row.city ? String(row.city) : '',
            state: row.state ? String(row.state) : '',
            pincode: row.pincode ? String(row.pincode) : '',
            createdAt: new Date(row.created_at || Date.now()).toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
              year: 'numeric'
            })
          }));
          setCustomers(cloudProfiles);

          const sessionEmail = String(sessionUser.email || '').trim().toLowerCase();
          const matched = cloudProfiles.find(
            (p) =>
              p.id === String(sessionUser.id) ||
              (sessionEmail && p.email.toLowerCase() === sessionEmail)
          );
          if (matched) {
            setCurrentCustomer(matched);
          } else if (sessionUser.user_metadata?.account_type === 'customer') {
            const meta = sessionUser.user_metadata || {};
            setCurrentCustomer({
              id: String(sessionUser.id),
              fullName:
                String(meta.full_name || '').trim() || sessionEmail.split('@')[0] || 'Patron',
              email: sessionEmail,
              phone: String(meta.phone || '').replace(/\D/g, '').slice(-10),
              createdAt: new Date().toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'short',
                year: 'numeric'
              })
            });
          }
        }
      });

      // Await only the parallel public batch; auth/private orders run concurrently without blocking
      await Promise.allSettled([
        productsTask,
        settingsTask,
        shippingPaymentTask,
        categoriesTask,
        couponsTask,
        reviewsTask,
        authAndPrivateTask
      ]);

      hasLoadedLiveOrCacheRef.current = true;
      shouldPersistSwrRef.current = true;

      // Lazy background-only one-time migration check when products table is empty and not yet seeded
      if (
        fetchedProductsCount === 0 &&
        !catalogSeededInSettings &&
        !backgroundSeedTriggeredRef.current
      ) {
        backgroundSeedTriggeredRef.current = true;
        void import('../lib/initDb')
          .then(({ initializeAndSeedDatabase }) => initializeAndSeedDatabase(false))
          .then((res) => {
            setDbHealth(res);
            if (res.seededCount > 0) {
              void refreshStoreData({ silent: true });
            }
          })
          .catch(() => undefined);
      }
    } catch (err: any) {
      const msg = err?.message || 'Unable to sync with Supabase cloud database';
      if (allPerfumesAdminRef.current.length > 0 || hasLoadedLiveOrCacheRef.current) {
        setSupabaseConnected(true);
        setCloudSyncError(null);
      } else {
        setSupabaseConnected(false);
        setCloudSyncError(msg);
      }
    } finally {
      setIsHeroReady(true);
      setIsCategoriesReady(true);
      setIsLoadingData(false);
    }
    })();

    inFlightRefreshRef.current = runRefresh;
    try {
      await runRefresh;
    } finally {
      if (inFlightRefreshRef.current === runRefresh) {
        inFlightRefreshRef.current = null;
      }
    }
  }, []);

  useEffect(() => {
    refreshStoreData();
  }, [refreshStoreData]);

  // Live Cross-Device Realtime Sync Listener (Mobile <-> Tablet <-> Laptop)
  useEffect(() => {
    if (!isSupabaseConfigured) {
      return;
    }

    let syncTimer: ReturnType<typeof setTimeout> | null = null;
    const scheduleRefresh = () => {
      if (syncTimer) clearTimeout(syncTimer);
      syncTimer = setTimeout(() => {
        refreshStoreData({ silent: true });
      }, 600);
    };

    const channel = supabase
      .channel('al-azhar-live-cloud-sync')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, scheduleRefresh)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'categories' }, scheduleRefresh)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, scheduleRefresh)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, scheduleRefresh)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'reviews' }, scheduleRefresh)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'store_settings' }, scheduleRefresh)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'shipping_payment_settings' },
        scheduleRefresh
      )
      .on('postgres_changes', { event: '*', schema: 'public', table: 'coupons' }, scheduleRefresh)
      .subscribe();

    const { data: authSub } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') {
        if (session?.user) {
          void syncOrdersForSessionUser(session.user);
        }
        scheduleRefresh();
      } else if (event === 'SIGNED_OUT') {
        setCurrentCustomer(null);
        setOrders([]);
        setCustomers([]);
        setLastOrder(null);
        clearAllUserOrderCaches();
        try {
          localStorage.removeItem(ACTIVE_CUSTOMER_KEY);
        } catch {
          // ignore
        }
      }
    });

    return () => {
      if (syncTimer) clearTimeout(syncTimer);
      supabase.removeChannel(channel);
      authSub.subscription.unsubscribe();
    };
  }, [refreshStoreData]);

  const runDatabaseInitialization = async (forceSeed = true): Promise<InitDatabaseResult> => {
    setIsLoadingData(true);
    try {
      const { initializeAndSeedDatabase } = await import('../lib/initDb');
      const res = await initializeAndSeedDatabase(forceSeed);
      setDbHealth(res);
      setSupabaseConnected(res.allCloudTablesReady);
      await refreshStoreData({ silent: true });
      return res;
    } finally {
      setIsLoadingData(false);
    }
  };

  // Active published perfumes visible on the public storefront
  const perfumes = allPerfumesAdmin.filter(
    (p) => p.isPublished !== false && p.status === 'active'
  );

  const formatINR = (amount: number): string => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const getFormattedWhatsAppNumber = (): string => {
    const digits = normalizeStoreWhatsAppNumber(storeSettings.whatsapp_number).replace(/\D/g, '');
    if (digits.length === 10) return `91${digits}`;
    return digits || '918171540259';
  };

  const addToCart = (
    perfume: Perfume,
    size: BottleSize,
    quantity = 1,
    openDrawer = true
  ) => {
    const variant =
      perfume.variants.find((v) => v.size === size) ||
      perfume.variants[1] ||
      perfume.variants[0];
    setCart((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.perfume.id === perfume.id && item.selectedSize === size
      );
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: updated[existingIndex].quantity + quantity
        };
        return updated;
      }
      return [...prev, { perfume, selectedSize: size, variant, quantity }];
    });
    if (openDrawer) {
      setIsCartOpen(true);
    }
  };

  const removeFromCart = (perfumeId: string, size: BottleSize) => {
    setCart((prev) =>
      prev.filter((item) => !(item.perfume.id === perfumeId && item.selectedSize === size))
    );
  };

  const updateQuantity = (perfumeId: string, size: BottleSize, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(perfumeId, size);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.perfume.id === perfumeId && item.selectedSize === size
          ? { ...item, quantity }
          : item
      )
    );
  };

  const clearCart = useCallback(() => {
    setCart([]);
    setCouponCode(null);
    setCouponError(null);
  }, []);

  const subtotal = cart.reduce((acc, item) => acc + item.variant.price * item.quantity, 0);

  const activeCouponObj = coupons.find(
    (c) => c.code.toUpperCase() === (couponCode || '').toUpperCase() && c.is_active
  );

  let discountAmount = 0;
  if (activeCouponObj && subtotal >= activeCouponObj.min_order_value) {
    if (activeCouponObj.discount_type === 'percentage') {
      const rawDiscount = Math.round((subtotal * activeCouponObj.discount_value) / 100);
      discountAmount =
        activeCouponObj.max_discount > 0
          ? Math.min(rawDiscount, activeCouponObj.max_discount)
          : rawDiscount;
    } else {
      discountAmount = Math.min(subtotal, activeCouponObj.discount_value);
    }
  }

  const calculateOrderPricing = useCallback(
    (paymentMethod: PaymentMethodType) => {
      const couponDiscount = discountAmount;
      if (subtotal <= 0) {
        return {
          subtotal: 0,
          couponDiscount: 0,
          prepaidDiscount: 0,
          totalDiscount: 0,
          shippingFee: 0,
          totalAmount: 0
        };
      }

      const isOnline = paymentMethod === 'Razorpay';
      const rules = shippingPaymentSettings;

      const calculatedShipping = isOnline
        ? !rules.online_shipping_enabled || subtotal >= rules.online_free_shipping_above
          ? 0
          : Math.max(0, Number(rules.online_shipping_charge) || 0)
        : !rules.cod_shipping_enabled || subtotal >= rules.cod_free_shipping_above
        ? 0
        : Math.max(0, Number(rules.cod_shipping_charge) || 0);

      let rawPrepaid = 0;
      if (isOnline && rules.online_discount_enabled && Number(rules.online_discount_value) > 0) {
        rawPrepaid =
          rules.online_discount_type === 'percentage'
            ? Math.round((subtotal * Number(rules.online_discount_value)) / 100)
            : Math.round(Number(rules.online_discount_value));
      }

      const remainingAfterCoupon = Math.max(0, subtotal - couponDiscount);
      const prepaidDiscount = Math.max(0, Math.min(rawPrepaid, remainingAfterCoupon));
      const totalDiscount = couponDiscount + prepaidDiscount;
      const calculatedTotal = Math.max(0, subtotal - totalDiscount) + calculatedShipping;

      return {
        subtotal,
        couponDiscount,
        prepaidDiscount,
        totalDiscount,
        shippingFee: calculatedShipping,
        totalAmount: calculatedTotal
      };
    },
    [subtotal, discountAmount, shippingPaymentSettings]
  );

  const defaultOrderPricing = calculateOrderPricing(
    paymentSettings.enable_razorpay !== false ? 'Razorpay' : 'COD'
  );
  const shippingFee = defaultOrderPricing.shippingFee;
  const totalAmount = defaultOrderPricing.totalAmount;
  const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);

  const applyCoupon = async (rawCode: string): Promise<boolean> => {
    const normalized = rawCode.trim().toUpperCase();
    if (!normalized) {
      setCouponError('Please enter a privilege coupon code.');
      return false;
    }

    if (isSupabaseConfigured && (dbHealth === null || isTableLiveInCloud(dbHealth, 'coupons'))) {
      try {
        const { data: dbCoupon, error } = await supabase
          .from('coupons')
          .select('*')
          .eq('code', normalized)
          .eq('is_active', true)
          .maybeSingle();

        if (!error && dbCoupon) {
          const minOrder = Number(dbCoupon.min_order_value || 0);
          if (subtotal < minOrder) {
            setCouponError(
              `Minimum order value of ${formatINR(minOrder)} required for ${normalized}.`
            );
            return false;
          }
          setCouponCode(normalized);
          setCouponError(null);
          return true;
        }
      } catch {
        // Fallback to local coupons
      }
    }

    const localMatch = coupons.find(
      (c) => c.code.toUpperCase() === normalized && c.is_active
    );

    if (!localMatch) {
      setCouponError('Invalid or inactive coupon. Try WELCOME10, ROYAL200, or ROYAL15.');
      return false;
    }

    if (subtotal < localMatch.min_order_value) {
      setCouponError(
        `Minimum order of ${formatINR(localMatch.min_order_value)} required for ${normalized}.`
      );
      return false;
    }

    setCouponCode(normalized);
    setCouponError(null);
    return true;
  };

  const removeCoupon = () => {
    setCouponCode(null);
    setCouponError(null);
  };

  const fetchOrdersForSessionUser = useCallback(
    async (sessionUser: any, signal?: AbortSignal): Promise<ConfirmedOrder[] | null> => {
      if (!sessionUser?.id || !isSupabaseConfigured) return null;

      const ORDER_COLS =
        'id,user_id,order_number,created_at,customer_name,customer_email,customer_phone,shipping_address,city,state,pincode,items,subtotal,discount_amount,coupon_code,shipping_fee,total_amount,payment_method,payment_status,payment_id,status';
      const isAdminUser = isAuthorizedAdminSessionUser(sessionUser);
      const cleanUid = String(sessionUser.id || '').trim();
      const cleanEmail = String(sessionUser.email || '').trim().toLowerCase();
      const safeUidForOr = /^[a-zA-Z0-9_-]+$/.test(cleanUid) ? cleanUid : '';
      const safeEmailForOr = /^[^\s,()]+@[^\s,()]+\.[^\s,()]+$/.test(cleanEmail)
        ? cleanEmail
        : '';

      const buildScopedQuery = (useEmailOnlyFallback = false) => {
        let q = supabase
          .from('orders')
          .select(ORDER_COLS)
          .order('created_at', { ascending: false });

        if (!isAdminUser) {
          if (useEmailOnlyFallback && safeEmailForOr) {
            q = q.ilike('customer_email', safeEmailForOr);
          } else if (safeUidForOr && safeEmailForOr) {
            q = q.or(`user_id.eq.${safeUidForOr},customer_email.ilike.${safeEmailForOr}`);
          } else if (safeUidForOr) {
            q = q.eq('user_id', safeUidForOr);
          } else if (safeEmailForOr) {
            q = q.ilike('customer_email', safeEmailForOr);
          }
        }

        if (signal) {
          q = q.abortSignal(signal);
        }
        return q;
      };

      let { data, error } = await buildScopedQuery(false);
      if (
        error &&
        /user_id|column|schema cache|42703|PGRST204/i.test(`${error.code || ''} ${error.message || ''}`)
      ) {
        const retry = await buildScopedQuery(true);
        data = retry.data;
        error = retry.error;
      }

      if (error || !Array.isArray(data)) {
        return null;
      }

      const deletedIds = readDeletedOrderIds();
      const mapped = data
        .filter((row: any) => row && row.id)
        .map((row: any) => mapOrderRowToConfirmedUnified(row))
        .filter((ord) => !deletedIds.has(ord.id) && !deletedIds.has(ord.orderNumber));

      for (const ord of mapped) {
        if (ord.paymentStatus === 'Paid') {
          clearPendingOrderById(ord.id);
        }
      }
      return mapped;
    },
    []
  );

  const syncOrdersForSessionUser = useCallback(
    async (sessionUser: any): Promise<ConfirmedOrder[] | null> => {
      try {
        const fetched = await withAbortTimeout(
          (signal) => fetchOrdersForSessionUser(sessionUser, signal),
          10000,
          'Fetch user orders'
        );
        if (!Array.isArray(fetched)) return null;

        const deletedIds = readDeletedOrderIds();
        const sessionUid = String(sessionUser?.id || '').trim();
        const sessionEmail = String(sessionUser?.email || '').trim().toLowerCase();
        const isAdminUser = isAuthorizedAdminSessionUser(sessionUser);

        setOrders((prev) => {
          const scopedLocal = prev.filter((localOrd) => {
            if (deletedIds.has(localOrd.id) || deletedIds.has(localOrd.orderNumber)) {
              return false;
            }
            if (isAdminUser) return true;
            const ordEmail = String(localOrd.email || '').trim().toLowerCase();
            return (
              (sessionUid && localOrd.userId === sessionUid) ||
              (sessionEmail && ordEmail === sessionEmail)
            );
          });
          return mergeOrdersWithoutDuplicates(fetched, scopedLocal, deletedIds);
        });
        return fetched;
      } catch {
        return null;
      }
    },
    [fetchOrdersForSessionUser]
  );

  const placeOrder = async (
    address: ShippingAddress,
    paymentMethod: PaymentMethodType,
    paymentMeta?: {
      razorpayPaymentId?: string;
      paymentStatus?: PaymentStatus;
      orderStatus?: OrderStatus;
      skipClearCart?: boolean;
      existingOrderId?: string;
      existingOrderNumber?: string;
    }
  ): Promise<ConfirmedOrder> => {
    const { data: sessionRes } = await supabase.auth.getSession();
    let sessionUser = sessionRes?.session?.user;
    if (!sessionUser?.id) {
      const { data: userRes } = await supabase.auth.getUser();
      sessionUser = userRes?.user || undefined;
    }
    if (!sessionUser?.id) {
      throw new Error('Please sign in or create an account before placing your order.');
    }

    const fullAddressString = [
      address.addressLine1.trim(),
      address.landmark ? `Near ${address.landmark.trim()}` : ''
    ]
      .filter(Boolean)
      .join(', ');

    const requestedExistingId = String(paymentMeta?.existingOrderId || '').trim();
    const deletedIds = readDeletedOrderIds();
    const existingPendingOrder =
      requestedExistingId && !deletedIds.has(requestedExistingId)
        ? ordersRef.current.find(
            (o) =>
              o.id === requestedExistingId &&
              o.userId === sessionUser!.id &&
              o.paymentStatus === 'Pending'
          )
        : undefined;

    const insertedOrderId =
      existingPendingOrder?.id ||
      `ord-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const orderNumber =
      existingPendingOrder?.orderNumber ||
      String(paymentMeta?.existingOrderNumber || '').trim() ||
      `AZ-${Math.floor(100000 + Math.random() * 900000)}`;

    const orderItemsPayload = cart.map((item) => {
      const liveProduct = allPerfumesAdminRef.current.find(
        (p) =>
          p.id === item.perfume.id ||
          p.slug === item.perfume.slug ||
          (item.variant?.sku && p.variants.some((v) => v.sku === item.variant.sku))
      );
      const liveCustomImgs = getCustomUploadedImages(liveProduct || item.perfume);
      const itemImg = liveCustomImgs[0] || '';
      return {
        productId: item.perfume.id,
        variantId: item.variant.id,
        productTitle: item.perfume.name,
        sizeMl: item.variant.sizeMl || parseInt(item.selectedSize, 10) || 50,
        price: item.variant.price,
        quantity: item.quantity,
        sku: item.variant.sku,
        imageUrl: itemImg && !isDataImageUri(itemImg) ? itemImg : undefined
      };
    });

    const cleanEmail = (
      address.email ||
      sessionUser.email ||
      `${address.phone.replace(/\D/g, '').slice(-10)}@patron.alazharperfumes.com`
    )
      .trim()
      .toLowerCase();
    const cleanPhone = address.phone.replace(/\D/g, '').slice(-10);
    const cleanPaymentId = String(paymentMeta?.razorpayPaymentId || '').trim() || undefined;
    const resolvedPaymentStatus: PaymentStatus =
      paymentMeta?.paymentStatus || (paymentMethod === 'Razorpay' ? 'Paid' : 'Pending');
    const resolvedOrderStatus: OrderStatus = paymentMeta?.orderStatus || 'Confirmed';

    const orderPricing = calculateOrderPricing(paymentMethod);

    const coreOrderPayload = {
      id: insertedOrderId,
      user_id: sessionUser.id,
      order_number: orderNumber,
      customer_name: address.fullName.trim(),
      customer_email: cleanEmail,
      customer_phone: cleanPhone,
      shipping_address: fullAddressString,
      city: address.city.trim(),
      state: address.state.trim(),
      pincode: address.pinCode.trim(),
      items: orderItemsPayload,
      subtotal,
      discount_amount: orderPricing.totalDiscount,
      coupon_code: couponCode,
      shipping_fee: orderPricing.shippingFee,
      total_amount: orderPricing.totalAmount,
      payment_method: paymentMethod,
      payment_status: resolvedPaymentStatus,
      status: resolvedOrderStatus
    };

    if (!existingPendingOrder) {
      const fullInsertPayload = {
        ...coreOrderPayload,
        payment_id: cleanPaymentId || ''
      };

      let { error: orderErr } = await supabase.from('orders').insert(fullInsertPayload);

      if (
        orderErr &&
        /column|schema cache|42703|PGRST204/i.test(`${orderErr.code || ''} ${orderErr.message || ''}`)
      ) {
        const missingUserIdCol = /\buser_id\b/i.test(orderErr.message || '');
        const fallbackPayload = missingUserIdCol
          ? (({ user_id: _omit, ...rest }) => rest)(coreOrderPayload)
          : coreOrderPayload;
        const retryRes = await supabase.from('orders').insert(fallbackPayload);
        orderErr = retryRes.error;
      }

      if (orderErr && !/duplicate key|23505/i.test(`${orderErr.code || ''} ${orderErr.message || ''}`)) {
        if (/row-level security|permission denied|42501/i.test(`${orderErr.code || ''} ${orderErr.message || ''}`)) {
          throw new Error(
            'Your session expired or lacks permission to save the order. Please sign in again and retry.'
          );
        }
        setCloudSyncError(`Order Sync Error: ${orderErr.message}`);
        throw new Error(`Unable to save your order in database: ${orderErr.message}`);
      }
      setCloudSyncError(null);
    }

    const confirmed: ConfirmedOrder = {
      id: insertedOrderId,
      userId: sessionUser.id,
      orderNumber,
      createdAt: new Date().toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }),
      customerName: address.fullName.trim(),
      email: cleanEmail,
      phone: cleanPhone,
      shippingAddress: fullAddressString,
      city: address.city.trim(),
      state: address.state.trim(),
      pincode: address.pinCode.trim(),
      items: [...cart],
      orderItems: orderItemsPayload,
      subtotal,
      discountAmount: orderPricing.totalDiscount,
      couponCode,
      shippingFee: orderPricing.shippingFee,
      totalAmount: orderPricing.totalAmount,
      paymentMethod,
      paymentStatus: resolvedPaymentStatus,
      paymentId: cleanPaymentId,
      orderStatus: resolvedOrderStatus
    };

    setOrders((prev) =>
      mergeOrdersWithoutDuplicates([confirmed], prev, readDeletedOrderIds())
    );
    setLastOrder(confirmed);

    // Save/update customer profile & latest shipping address in Supabase `profiles`
    const checkoutProfile: CustomerProfile = {
      id: sessionUser.id,
      fullName: address.fullName.trim(),
      email: (sessionUser.email || cleanEmail).trim().toLowerCase(),
      phone: cleanPhone,
      address: address.addressLine1.trim(),
      landmark: address.landmark.trim(),
      city: address.city.trim(),
      state: address.state.trim(),
      pincode: address.pinCode.trim(),
      createdAt:
        currentCustomer?.createdAt ||
        new Date().toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'short',
          year: 'numeric'
        })
    };

    setCurrentCustomer(checkoutProfile);
    setCustomers((prev) => {
      const exists = prev.some(
        (c) =>
          c.id === checkoutProfile.id ||
          c.email.toLowerCase() === checkoutProfile.email ||
          (cleanPhone && c.phone.replace(/\D/g, '').slice(-10) === cleanPhone)
      );
      if (exists) {
        return prev.map((c) =>
          c.id === checkoutProfile.id ||
          c.email.toLowerCase() === checkoutProfile.email ||
          (cleanPhone && c.phone.replace(/\D/g, '').slice(-10) === cleanPhone)
            ? checkoutProfile
            : c
        );
      }
      return [checkoutProfile, ...prev];
    });

    try {
      const richProfilePayload = {
        id: checkoutProfile.id,
        full_name: checkoutProfile.fullName,
        email: checkoutProfile.email,
        phone: checkoutProfile.phone,
        address: checkoutProfile.address || '',
        landmark: checkoutProfile.landmark || '',
        city: checkoutProfile.city || '',
        state: checkoutProfile.state || '',
        pincode: checkoutProfile.pincode || '',
        updated_at: new Date().toISOString()
      };

      const { error: profErr } = await supabase
        .from('profiles')
        .upsert(richProfilePayload, { onConflict: 'email' });

      if (
        profErr &&
        /column|schema cache|42703|PGRST204/i.test(`${profErr.code || ''} ${profErr.message || ''}`)
      ) {
        await supabase.from('profiles').upsert(
          {
            id: checkoutProfile.id,
            full_name: checkoutProfile.fullName,
            email: checkoutProfile.email,
            phone: checkoutProfile.phone
          },
          { onConflict: 'email' }
        );
      }
    } catch {
      // ignore non-critical profile sync errors
    }

    if (!paymentMeta?.skipClearCart) {
      clearCart();
    }
    return confirmed;
  };

  const confirmRazorpayOrderPayment = useCallback(
    async (
      orderId: string,
      razorpayPaymentId: string,
      options?: { serverSynced?: boolean }
    ): Promise<ConfirmedOrder | null> => {
      const cleanOrderId = String(orderId || '').trim();
      const cleanPaymentId = String(razorpayPaymentId || '').trim();
      if (!cleanOrderId || !cleanPaymentId) return null;

      // Prevent duplicate use of the same paymentId on a different order
      const conflictingOrder = ordersRef.current.find(
        (o) => o.paymentId && o.paymentId === cleanPaymentId && o.id !== cleanOrderId
      );
      if (conflictingOrder) {
        return null;
      }

      const deletedIds = readDeletedOrderIds();
      if (deletedIds.has(cleanOrderId)) {
        return null;
      }

      try {
        if (!options?.serverSynced) {
          const updatePayload: Record<string, unknown> = {
            payment_status: 'Paid',
            status: 'Confirmed',
            payment_id: cleanPaymentId
          };

          let updateRes = await withTimeout(
            supabase.from('orders').update(updatePayload).eq('id', cleanOrderId),
            4000,
            'Order payment update'
          );

          if (
            updateRes.error &&
            /column|schema cache|42703|PGRST204/i.test(
              `${updateRes.error.code || ''} ${updateRes.error.message || ''}`
            )
          ) {
            updateRes = await withTimeout(
              supabase
                .from('orders')
                .update({
                  payment_status: 'Paid',
                  status: 'Confirmed'
                })
                .eq('id', cleanOrderId),
              3500,
              'Order payment fallback update'
            );
          }

          if (
            updateRes.error &&
            !/row-level security|permission denied|42501/i.test(updateRes.error.message || '')
          ) {
            setCloudSyncError(`Order Payment Update Error: ${updateRes.error.message}`);
          } else {
            setCloudSyncError(null);
          }
        }

        const { data: orderRow, error: fetchErr } = await withTimeout(
          supabase.from('orders').select('*').eq('id', cleanOrderId).maybeSingle(),
          4500,
          'Fetch confirmed order'
        );

        if (!fetchErr && orderRow) {
          const confirmed = mapOrderRowToConfirmedUnified(orderRow, {
            paymentMethod: 'Razorpay',
            paymentStatus: 'Paid',
            orderStatus:
              orderRow.status === 'Pending' || !orderRow.status
                ? 'Confirmed'
                : (orderRow.status as OrderStatus),
            paymentId: cleanPaymentId
          });
          setOrders((prev) =>
            mergeOrdersWithoutDuplicates([confirmed], prev, readDeletedOrderIds())
          );
          setLastOrder(confirmed);
          clearCart();
          clearPendingOrderById(cleanOrderId);
          return confirmed;
        }
      } catch (err: any) {
        setCloudSyncError(err?.message || 'Unable to confirm Razorpay payment in Supabase');
      }

      let existingLocal = ordersRef.current.find((o) => o.id === cleanOrderId);
      if (!existingLocal) {
        try {
          const cachedRaw = sessionStorage.getItem(`${PENDING_ORDER_STORAGE_PREFIX}${cleanOrderId}`);
          if (cachedRaw) {
            existingLocal = JSON.parse(cachedRaw) as ConfirmedOrder;
          }
        } catch {
          // ignore
        }
      }

      if (existingLocal) {
        const updatedLocal: ConfirmedOrder = {
          ...existingLocal,
          paymentMethod: 'Razorpay',
          paymentStatus: 'Paid',
          orderStatus: 'Confirmed',
          paymentId: cleanPaymentId || existingLocal.paymentId
        };
        setOrders((prev) =>
          mergeOrdersWithoutDuplicates([updatedLocal], prev, readDeletedOrderIds())
        );
        setLastOrder(updatedLocal);
        clearCart();
        clearPendingOrderById(cleanOrderId);
        return updatedLocal;
      }

      return null;
    },
    [clearCart]
  );

  const fetchPaidOrderIfReady = useCallback(
    async (orderId: string): Promise<ConfirmedOrder | null> => {
      const cleanOrderId = String(orderId || '').trim();
      if (!cleanOrderId || !isSupabaseConfigured) return null;
      if (readDeletedOrderIds().has(cleanOrderId)) return null;

      try {
        const { data: orderRow, error } = await withTimeout(
          supabase.from('orders').select('*').eq('id', cleanOrderId).maybeSingle(),
          4000,
          'Check order payment status'
        );

        if (!error && orderRow && String(orderRow.payment_status || '').toLowerCase() === 'paid') {
          const confirmed = mapOrderRowToConfirmedUnified(orderRow, {
            paymentMethod: 'Razorpay',
            paymentStatus: 'Paid'
          });
          setOrders((prev) =>
            mergeOrdersWithoutDuplicates([confirmed], prev, readDeletedOrderIds())
          );
          setLastOrder(confirmed);
          clearCart();
          clearPendingOrderById(cleanOrderId);
          return confirmed;
        }
      } catch {
        // Ignore timeout/network errors cleanly
      }
      return null;
    },
    [clearCart]
  );

  const buildWhatsAppProductUrl = (
    perfume: Perfume,
    size: BottleSize,
    quantity = 1
  ): string => {
    const variant =
      perfume.variants.find((v) => v.size === size) ||
      perfume.variants[1] ||
      perfume.variants[0];
    const message = [
      `Salam & Greetings ${storeSettings.store_name} Concierge,`,
      ``,
      `I would like to order:`,
      `• Fragrance: ${perfume.name} (${perfume.concentration})`,
      `• Size: ${variant.size} (SKU: ${variant.sku})`,
      `• Quantity: ${quantity}`,
      `• Amount: ${formatINR(variant.price * quantity)}`,
      ``,
      `Please share payment & express delivery confirmation.`
    ].join('\n');
    return `https://wa.me/${getFormattedWhatsAppNumber()}?text=${encodeURIComponent(message)}`;
  };

  const buildWhatsAppCartUrl = (): string => {
    const waNumber = getFormattedWhatsAppNumber();
    if (cart.length === 0) {
      const msg = `Salam & Greetings ${storeSettings.store_name} Concierge, I would like a bespoke fragrance recommendation.`;
      return `https://wa.me/${waNumber}?text=${encodeURIComponent(msg)}`;
    }
    const lines = cart.map(
      (item) =>
        `• ${item.perfume.name} (${item.selectedSize}, SKU: ${item.variant.sku}) × ${item.quantity} = ${formatINR(item.variant.price * item.quantity)}`
    );
    const message = [
      `Salam & Greetings ${storeSettings.store_name} Concierge,`,
      ``,
      `I would like to complete my order via WhatsApp:`,
      ...lines,
      ``,
      `Subtotal: ${formatINR(subtotal)}`,
      ...(discountAmount > 0 ? [`Privilege Discount (${couponCode}): -${formatINR(discountAmount)}`] : []),
      `Shipping: ${shippingFee === 0 ? 'Complimentary Insured Express' : formatINR(shippingFee)}`,
      `Total Payable: ${formatINR(totalAmount)}`,
      ``,
      `Please confirm dispatch details.`
    ].join('\n');
    return `https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`;
  };

  const buildWhatsAppOrderConfirmUrl = (order: ConfirmedOrder): string => {
    const itemLines = order.orderItems.map(
      (i) => `• ${i.productTitle} (${i.sizeMl}ml) × ${i.quantity} — ${formatINR(i.price * i.quantity)}`
    );
    const message = [
      `Salam & Greetings ${storeSettings.store_name},`,
      ``,
      `I have placed an order on your website. Please confirm dispatch:`,
      `• Order ID: ${order.orderNumber}`,
      `• Customer Name: ${order.customerName}`,
      `• Phone: +91 ${order.phone}`,
      `• Delivery Address: ${order.shippingAddress}, ${order.city}, ${order.state} - ${order.pincode}`,
      `• Payment Method: ${order.paymentMethod} (${order.paymentStatus})`,
      ``,
      `Items Ordered:`,
      ...itemLines,
      ``,
      `Total Amount: ${formatINR(order.totalAmount)}`,
      `Thank you!`
    ].join('\n');
    return `https://wa.me/${getFormattedWhatsAppNumber()}?text=${encodeURIComponent(message)}`;
  };

  // ============================================================================
  // ADMIN CRUD FUNCTIONS (Supabase Cloud Single Source of Truth)
  // ============================================================================
  const savePerfumeAdmin = async (
    perfumeData: Partial<Perfume> & { title?: string }
  ): Promise<{ ok: boolean; cloudSynced?: boolean; dbError?: string; message: string }> => {
    const title = (perfumeData.name || perfumeData.title || 'Royal Oudh Reserve').trim();
    const slug =
      perfumeData.slug ||
      title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');

    const mainCategory: MainCategory =
      perfumeData.mainCategory === 'Attar' ? 'Attar' : 'Perfume';
    const subCategory: SubCategory =
      (perfumeData.subCategory || perfumeData.family || '').trim() ||
      (mainCategory === 'Attar' ? 'Pure Ruh & Oudh' : 'Woody & Oudh');

    const variantsToSave: SizeVariant[] =
      perfumeData.variants && perfumeData.variants.length > 0
        ? perfumeData.variants.map((v, idx) => {
            const rawLabel = String(v.size || '').trim() || (mainCategory === 'Attar' ? '6ml' : '50ml');
            const formattedLabel = /^\d+$/.test(rawLabel) ? `${rawLabel}ml` : rawLabel;
            const matchNum = formattedLabel.match(/(\d+(?:\.\d+)?)/);
            const parsedMl = matchNum
              ? Math.max(1, Math.round(parseFloat(matchNum[1])))
              : v.sizeMl || (mainCategory === 'Attar' ? 6 : 50);
            const salePrice = Math.max(1, Number(v.price) || 999);
            const mrpPrice =
              Number(v.originalPrice) >= salePrice ? Number(v.originalPrice) : salePrice;
            const stockQty =
              v.inStock === false ? 0 : Math.max(0, Number(v.stockQuantity ?? 30));
            return {
              id: v.id,
              size: formattedLabel,
              sizeMl: parsedMl,
              price: salePrice,
              originalPrice: mrpPrice,
              stockQuantity: stockQty,
              sku:
                v.sku?.trim() ||
                `AZ-${slug.slice(0, 3).toUpperCase()}-${parsedMl}-${idx + 1}`,
              inStock: v.inStock !== false && stockQty > 0,
              concentrationLabel: `${formattedLabel} ${
                mainCategory === 'Attar'
                  ? 'Roll-On · Pure Non-Alcoholic Attar'
                  : 'Flacon · Extrait de Parfum'
              }`
            };
          })
        : mainCategory === 'Attar'
        ? [
            {
              size: '6ml',
              sizeMl: 6,
              price: 499,
              originalPrice: 699,
              stockQuantity: 45,
              sku: `AZ-${slug.slice(0, 3).toUpperCase()}-06ML`,
              inStock: true,
              concentrationLabel: '6ml Roll-On · Pure Non-Alcoholic Attar'
            }
          ]
        : [
            {
              size: '50ml',
              sizeMl: 50,
              price: 999,
              originalPrice: 1399,
              stockQuantity: 45,
              sku: `AZ-${slug.slice(0, 3).toUpperCase()}-050`,
              inStock: true,
              concentrationLabel: '50ml Signature Flacon · Extrait de Parfum'
            }
          ];

    const topNames = perfumeData.pyramid?.top.map((n) => n.name) || ['Kashmiri Saffron'];
    const heartNames = perfumeData.pyramid?.heart.map((n) => n.name) || ['Aged Cambodian Oudh'];
    const baseNames = perfumeData.pyramid?.base.map((n) => n.name) || ['Royal Amber', 'Mysore Sandalwood'];

    const savedId = perfumeData.id?.trim() || `prod-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

    // 1. Read the product's previous image URL(s) from both local state and live Supabase row before overwriting
    const existingPerfume = allPerfumesAdminRef.current.find(
      (p) => p.id === savedId || (slug && p.slug === slug)
    );
    const collectedPrevUrls: string[] = [];
    if (existingPerfume) {
      if (Array.isArray(existingPerfume.images)) {
        collectedPrevUrls.push(...existingPerfume.images);
      }
      if (existingPerfume.image_url) {
        collectedPrevUrls.push(existingPerfume.image_url);
      }
    }

    if (perfumeData.id?.trim() || existingPerfume?.id) {
      try {
        const lookupId = perfumeData.id?.trim() || existingPerfume?.id || savedId;
        const { data: livePrevRow } = await supabase
          .from('products')
          .select('id,images,image_url,description,metadata')
          .eq('id', lookupId)
          .maybeSingle();
        if (livePrevRow) {
          if (Array.isArray(livePrevRow.images)) {
            for (const u of livePrevRow.images) {
              if (typeof u === 'string') collectedPrevUrls.push(u);
            }
          }
          if (typeof livePrevRow.image_url === 'string') {
            collectedPrevUrls.push(livePrevRow.image_url);
          }
          const { meta: liveMeta } = unpackDescriptionAndMeta(
            livePrevRow.description,
            livePrevRow.metadata
          );
          if (Array.isArray(liveMeta?.images)) {
            for (const u of liveMeta.images) {
              if (typeof u === 'string') collectedPrevUrls.push(u);
            }
          }
          if (typeof liveMeta?.image_url === 'string') {
            collectedPrevUrls.push(liveMeta.image_url);
          }
        }
      } catch {
        // Proceed with cached previous URLs if pre-fetch lookup fails
      }
    }

    const prevCustomImages: string[] = Array.from(
      new Set(
        collectedPrevUrls.filter(
          (u) =>
            typeof u === 'string' &&
            u.trim().length > 0 &&
            !isDefaultPlaceholderImageUrl(u)
        )
      )
    );

    const stripQuery = (u: string) => u.split('?')[0].split('#')[0].trim();
    const prevBaseUrls = new Set(prevCustomImages.map(stripQuery));

    const versionTs = Date.now();
    // Never allow raw data:image/ base64 strings into the products table — only short public Storage/HTTP(S) URLs
    const seenActiveBaseUrls = new Set<string>();
    const activeImages: string[] = Array.isArray(perfumeData.images)
      ? perfumeData.images
          .filter(
            (img) =>
              typeof img === 'string' &&
              img.trim().length > 0 &&
              !isDataImageUri(img) &&
              !isDefaultPlaceholderImageUrl(img)
          )
          .reduce<string[]>((acc, img) => {
            const cleanUrl = img.trim();
            const base = stripQuery(cleanUrl);
            if (!base || seenActiveBaseUrls.has(base)) return acc;
            seenActiveBaseUrls.add(base);
            // Apply cache-busting query only when an image URL is freshly uploaded or changed
            acc.push(!prevBaseUrls.has(base) ? appendImageCacheBuster(cleanUrl, versionTs) : cleanUrl);
            return acc;
          }, [])
      : [];

    const nextBaseUrls = new Set(activeImages.map(stripQuery));
    const removedOldImageUrls = prevCustomImages.filter((oldUrl) => !nextBaseUrls.has(stripQuery(oldUrl)));
    const oldStoragePathsToDelete = Array.from(
      new Set(
        removedOldImageUrls
          .map((oldUrl) => extractProductImagesStoragePath(oldUrl))
          .filter((p): p is string => Boolean(p))
      )
    );

    const showOnHomepage =
      typeof perfumeData.showOnHomepage === 'boolean'
        ? perfumeData.showOnHomepage
        : Boolean(perfumeData.isBestseller || perfumeData.isFeatured || mainCategory === 'Attar');
    const homepageBadge: HomepageFeatureBadge =
      perfumeData.homepageBadge ||
      (perfumeData.isBestseller
        ? 'Bestseller'
        : perfumeData.isFeatured
        ? 'Royal Pick'
        : 'New Arrival');
    const homepageOrder =
      typeof perfumeData.homepageOrder === 'number' ? perfumeData.homepageOrder : 10;

    const resolvedStatus: 'active' | 'draft' | 'archived' =
      perfumeData.isPublished === false ? 'draft' : perfumeData.status || 'active';
    const resolvedIsPublished: boolean =
      typeof perfumeData.isPublished === 'boolean'
        ? perfumeData.isPublished
        : resolvedStatus === 'active';

    const cleanStory = (perfumeData.story || perfumeData.shortDescription || '')
      .replace(/<!--AL_AZHAR_META:[\s\S]*?-->/g, '')
      .trim();

    const pyramidToSave = perfumeData.pyramid || {
      top: topNames.map((n) => ({ name: n, origin: 'Royal Reserve', description: 'Top note' })),
      heart: heartNames.map((n) => ({ name: n, origin: 'Royal Reserve', description: 'Heart note' })),
      base: baseNames.map((n) => ({ name: n, origin: 'Royal Reserve', description: 'Base note' }))
    };

    const encodedFamily =
      mainCategory === 'Attar' && !String(subCategory).startsWith('Attar::')
        ? `Attar::${subCategory}`
        : subCategory;

    const primaryVariant = variantsToSave[0] || {
      price: mainCategory === 'Attar' ? 499 : 999,
      originalPrice: mainCategory === 'Attar' ? 699 : 1399
    };

    const anyInStock = variantsToSave.some((v) => v.inStock !== false && (v.stockQuantity ?? 30) > 0);
    const metaEnvelope = {
      name: title,
      mainCategory,
      subCategory,
      variants: variantsToSave,
      images: activeImages,
      image_url: activeImages[0] || '',
      pyramid: pyramidToSave,
      showOnHomepage,
      isPublished: resolvedIsPublished,
      isFeatured: Boolean(perfumeData.isFeatured),
      isBestseller: Boolean(perfumeData.isBestseller),
      homepageOrder,
      homepageBadge
    };

    const descriptionWithMeta = packDescriptionWithMeta(cleanStory, metaEnvelope);

    try {
      const tier1Payload: Record<string, any> = {
        id: savedId,
        name: title,
        title,
        slug,
        subtitle: perfumeData.subtitle || `${subCategory} · ${perfumeData.longevity || '12-16 Hours'}`,
        description: cleanStory,
        story: cleanStory,
        short_description: cleanStory,
        main_category: mainCategory,
        sub_category: subCategory,
        fragrance_family: encodedFamily,
        gender: perfumeData.gender || 'Unisex',
        price: primaryVariant.price,
        mrp: primaryVariant.originalPrice,
        original_price: primaryVariant.originalPrice,
        variants: variantsToSave,
        images: activeImages,
        image_url: activeImages[0] || '',
        top_notes: topNames.join(', '),
        heart_notes: heartNames.join(', '),
        base_notes: baseNames.join(', '),
        longevity:
          perfumeData.longevity || (mainCategory === 'Attar' ? '18+ Hours' : '12-16 Hours'),
        projection: perfumeData.projection || 'Royal Trail',
        occasion:
          perfumeData.occasion ||
          (mainCategory === 'Attar' ? 'Daily Sunnah & Ceremonial' : 'Evening & Royal Occasions'),
        is_featured: Boolean(perfumeData.isFeatured || showOnHomepage),
        is_bestseller: Boolean(perfumeData.isBestseller),
        show_on_homepage: showOnHomepage,
        is_published: resolvedIsPublished,
        in_stock: anyInStock,
        homepage_order: homepageOrder,
        homepage_badge: homepageBadge,
        status: resolvedStatus,
        pyramid: pyramidToSave,
        metadata: metaEnvelope
      };

      let upsertRes = await supabase
        .from('products')
        .upsert(tier1Payload, { onConflict: 'id' })
        .select('*')
        .maybeSingle();

      if (
        upsertRes.error &&
        /column|schema cache|42703|PGRST204|invalid input syntax for type uuid/i.test(
          `${upsertRes.error.code || ''} ${upsertRes.error.message || ''}`
        )
      ) {
        const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(savedId);
        const tier2BasePayload: Record<string, any> = {
          ...(isUuid ? { id: savedId } : {}),
          title,
          slug,
          description: descriptionWithMeta,
          fragrance_family: encodedFamily,
          gender: perfumeData.gender || 'Unisex',
          longevity:
            perfumeData.longevity || (mainCategory === 'Attar' ? '18+ Hours' : '12-16 Hours'),
          is_featured: Boolean(perfumeData.isFeatured || showOnHomepage),
          is_bestseller: Boolean(perfumeData.isBestseller),
          status: resolvedStatus
        };

        // First try including images & image_url so old DB image URLs are cleanly overwritten
        upsertRes = await supabase
          .from('products')
          .upsert(
            {
              ...tier2BasePayload,
              images: activeImages,
              image_url: activeImages[0] || ''
            },
            { onConflict: isUuid ? 'id' : 'slug' }
          )
          .select('*')
          .maybeSingle();

        if (
          upsertRes.error &&
          /column|schema cache|42703|PGRST204/i.test(
            `${upsertRes.error.code || ''} ${upsertRes.error.message || ''}`
          )
        ) {
          upsertRes = await supabase
            .from('products')
            .upsert(tier2BasePayload, { onConflict: isUuid ? 'id' : 'slug' })
            .select('*')
            .maybeSingle();
        }
      }

      if (upsertRes.error) {
        const dbErrorMsg = upsertRes.error.message || 'Supabase products table rejected upsert';
        return {
          ok: false,
          cloudSynced: false,
          dbError: dbErrorMsg,
          message: `Database Sync Error: ${dbErrorMsg}`
        };
      }

      // Automatically clean up replaced or deleted old images from Supabase Storage (`product-images`)
      // ONLY if no other product, category, or hero spotlight still references the file
      const safeStoragePathsToDelete = filterUnusedProductImagePaths(oldStoragePathsToDelete, {
        productId: savedId
      });
      if (safeStoragePathsToDelete.length > 0) {
        try {
          await supabase.storage.from('product-images').remove(safeStoragePathsToDelete);
        } catch {
          // Non-blocking storage cleanup
        }
      }

      // Immediately update in-memory product list and browser storage cache so new images show up right away
      const savedPerfumeModel = mapDbRowToPerfume(
        upsertRes.data ? { ...tier1Payload, ...upsertRes.data, images: activeImages, image_url: activeImages[0] || '' } : tier1Payload,
        [],
        [],
        []
      );

      hasLoadedLiveOrCacheRef.current = true;
      shouldPersistSwrRef.current = true;
      setSupabaseConnected(true);
      setCloudSyncError(null);

      setAllPerfumesAdmin((prev) => {
        const exists = prev.some((p) => p.id === savedPerfumeModel.id || p.slug === savedPerfumeModel.slug);
        const nextList = exists
          ? prev.map((p) =>
              p.id === savedPerfumeModel.id || p.slug === savedPerfumeModel.slug
                ? savedPerfumeModel
                : p
            )
          : [savedPerfumeModel, ...prev];

        writeSwrSnapshot({
          ts: Date.now(),
          perfumes: nextList,
          homepageCategories,
          storeSettings,
          paymentSettings,
          shippingPaymentSettings,
          heroSpotlight,
          coupons,
          reviews
        });
        return nextList;
      });

      // Also update cart items if the updated product is currently in the shopping bag
      setCart((prevCart) =>
        prevCart.map((item) =>
          item.perfume.id === savedPerfumeModel.id || item.perfume.slug === savedPerfumeModel.slug
            ? {
                ...item,
                perfume: savedPerfumeModel,
                variant:
                  savedPerfumeModel.variants.find((v) => v.size === item.selectedSize) ||
                  savedPerfumeModel.variants[0] ||
                  item.variant
              }
            : item
        )
      );

      // Re-sync in background silently without blocking the save response
      void refreshStoreData({ silent: true });
      return {
        ok: true,
        cloudSynced: true,
        message: `✓ "${title}" Saved & Synced Across All Devices!`
      };
    } catch (err: any) {
      const errMsg: string = err?.message || 'Unable to reach Supabase database';
      return {
        ok: false,
        cloudSynced: false,
        dbError: errMsg,
        message: `Database Sync Error: ${errMsg}`
      };
    }
  };

  const deletePerfumeAdmin = async (
    perfumeId: string
  ): Promise<{ ok: boolean; dbError?: string; message: string }> => {
    try {
      const targetToDelete = allPerfumesAdminRef.current.find((p) => p.id === perfumeId);
      const deleteUrlPool: string[] = targetToDelete
        ? [...(targetToDelete.images || []), targetToDelete.image_url || '']
        : [];
      try {
        const { data: liveRow } = await supabase
          .from('products')
          .select('images,image_url,description,metadata')
          .eq('id', perfumeId)
          .maybeSingle();
        if (liveRow) {
          if (Array.isArray(liveRow.images)) {
            for (const u of liveRow.images) {
              if (typeof u === 'string') deleteUrlPool.push(u);
            }
          }
          if (typeof liveRow.image_url === 'string') {
            deleteUrlPool.push(liveRow.image_url);
          }
          const { meta: liveMeta } = unpackDescriptionAndMeta(
            liveRow.description,
            liveRow.metadata
          );
          if (Array.isArray(liveMeta?.images)) {
            for (const u of liveMeta.images) {
              if (typeof u === 'string') deleteUrlPool.push(u);
            }
          }
        }
      } catch {
        // Proceed with cached URLs
      }
      const storagePathsToRemove = Array.from(
        new Set(
          deleteUrlPool
            .map((u) => extractProductImagesStoragePath(u))
            .filter((p): p is string => Boolean(p))
        )
      );

      const { error } = await supabase.from('products').delete().eq('id', perfumeId);
      if (error) {
        return {
          ok: false,
          dbError: error.message,
          message: `Failed to delete from Supabase: ${error.message}`
        };
      }

      const safeStoragePathsToRemove = filterUnusedProductImagePaths(storagePathsToRemove, {
        productId: perfumeId
      });
      if (safeStoragePathsToRemove.length > 0) {
        try {
          await supabase.storage.from('product-images').remove(safeStoragePathsToRemove);
        } catch {
          // Non-blocking storage cleanup
        }
      }

      setSupabaseConnected(true);
      setCloudSyncError(null);
      shouldPersistSwrRef.current = true;
      setAllPerfumesAdmin((prev) => {
        const nextList = prev.filter((p) => p.id !== perfumeId);
        writeSwrSnapshot({
          ts: Date.now(),
          perfumes: nextList,
          homepageCategories,
          storeSettings,
          paymentSettings,
          shippingPaymentSettings,
          heroSpotlight,
          coupons,
          reviews
        });
        return nextList;
      });
      return {
        ok: true,
        message: '✓ Product permanently deleted from Supabase across all devices.'
      };
    } catch (err: any) {
      const msg = err?.message || 'Unable to reach Supabase database';
      return {
        ok: false,
        dbError: msg,
        message: `Failed to delete from Supabase: ${msg}`
      };
    }
  };

  const togglePerfumeFlagAdmin = async (
    perfumeId: string,
    field: 'isFeatured' | 'isBestseller' | 'showOnHomepage' | 'status' | 'isPublished',
    value: boolean | 'active' | 'draft'
  ): Promise<{ ok: boolean; dbError?: string }> => {
    const target = allPerfumesAdmin.find((p) => p.id === perfumeId);
    if (!target) return { ok: false, dbError: 'Product not found in current state.' };

    const updated: Perfume = { ...target };
    const dbRichPayload: Record<string, any> = {};
    const dbFallbackPayload: Record<string, any> = {};

    if (field === 'status') {
      const nextStatus: 'active' | 'draft' = value === 'draft' ? 'draft' : 'active';
      updated.status = nextStatus;
      updated.isPublished = nextStatus === 'active';
      dbRichPayload.status = nextStatus;
      dbRichPayload.is_published = nextStatus === 'active';
      dbFallbackPayload.status = nextStatus;
    } else if (field === 'isPublished') {
      const nextPub = Boolean(value);
      updated.isPublished = nextPub;
      updated.status = nextPub ? 'active' : 'draft';
      dbRichPayload.is_published = nextPub;
      dbRichPayload.status = nextPub ? 'active' : 'draft';
      dbFallbackPayload.status = nextPub ? 'active' : 'draft';
    } else if (field === 'showOnHomepage') {
      const nextShow = Boolean(value);
      updated.showOnHomepage = nextShow;
      dbRichPayload.show_on_homepage = nextShow;
      dbFallbackPayload.is_featured = nextShow;
    } else if (field === 'isBestseller') {
      const nextBest = Boolean(value);
      updated.isBestseller = nextBest;
      dbRichPayload.is_bestseller = nextBest;
      dbFallbackPayload.is_bestseller = nextBest;
    } else if (field === 'isFeatured') {
      const nextFeat = Boolean(value);
      updated.isFeatured = nextFeat;
      dbRichPayload.is_featured = nextFeat;
      dbFallbackPayload.is_featured = nextFeat;
    }

    updated.collectionTier = updated.isBestseller
      ? 'Bestsellers'
      : updated.isFeatured
      ? 'Royal Editions'
      : 'New Arrivals';

    const metaEnvelope = {
      name: updated.name,
      mainCategory: updated.mainCategory,
      subCategory: updated.subCategory,
      variants: updated.variants,
      images: updated.images,
      pyramid: updated.pyramid,
      showOnHomepage: Boolean(updated.showOnHomepage),
      isPublished: updated.isPublished !== false,
      isFeatured: Boolean(updated.isFeatured),
      isBestseller: Boolean(updated.isBestseller),
      homepageOrder: updated.homepageOrder ?? 10,
      homepageBadge: updated.homepageBadge || 'Royal Pick'
    };

    try {
      let { error } = await supabase
        .from('products')
        .update({ ...dbRichPayload, metadata: metaEnvelope })
        .eq('id', perfumeId);

      if (
        error &&
        /column|schema cache|42703|PGRST204/i.test(`${error.code || ''} ${error.message || ''}`)
      ) {
        const cleanStory = (updated.story || updated.shortDescription || '')
          .replace(/<!--AL_AZHAR_META:[\s\S]*?-->/g, '')
          .trim();
        const fallbackRes = await supabase
          .from('products')
          .update({
            ...dbFallbackPayload,
            description: packDescriptionWithMeta(cleanStory, metaEnvelope)
          })
          .eq('id', perfumeId);
        error = fallbackRes.error;
      }

      if (error) {
        setSupabaseConnected(false);
        setCloudSyncError(error.message);
        return { ok: false, dbError: error.message };
      }

      setSupabaseConnected(true);
      setCloudSyncError(null);
      setAllPerfumesAdmin((prev) => prev.map((p) => (p.id === perfumeId ? updated : p)));
      return { ok: true };
    } catch (err: any) {
      const msg = err?.message || 'Unable to sync product toggle to Supabase';
      setSupabaseConnected(false);
      setCloudSyncError(msg);
      return { ok: false, dbError: msg };
    }
  };

  const updateHomepageCurationAdmin = async (
    perfumeId: string,
    updates: {
      showOnHomepage?: boolean;
      homepageOrder?: number;
      homepageBadge?: HomepageFeatureBadge;
    }
  ): Promise<{ ok: boolean; dbError?: string }> => {
    const target = allPerfumesAdmin.find((p) => p.id === perfumeId);
    if (!target) return { ok: false, dbError: 'Product not found in current state.' };

    const nextBadge = updates.homepageBadge ?? target.homepageBadge ?? 'Royal Pick';
    const isBest =
      updates.homepageBadge !== undefined ? nextBadge === 'Bestseller' : target.isBestseller;
    const isFeat =
      updates.homepageBadge !== undefined
        ? nextBadge === 'Royal Pick' || nextBadge === 'Bestseller'
        : target.isFeatured;
    const nextShow =
      typeof updates.showOnHomepage === 'boolean'
        ? updates.showOnHomepage
        : Boolean(target.showOnHomepage);
    const nextOrder =
      typeof updates.homepageOrder === 'number'
        ? updates.homepageOrder
        : target.homepageOrder ?? 20;

    const merged: Perfume = {
      ...target,
      showOnHomepage: nextShow,
      homepageOrder: nextOrder,
      homepageBadge: nextBadge,
      isBestseller: isBest,
      isFeatured: isFeat,
      collectionTier:
        nextBadge === 'Bestseller'
          ? 'Bestsellers'
          : nextBadge === 'Royal Pick'
          ? 'Royal Editions'
          : 'New Arrivals'
    };

    const metaEnvelope = {
      name: merged.name,
      mainCategory: merged.mainCategory,
      subCategory: merged.subCategory,
      variants: merged.variants,
      images: merged.images,
      pyramid: merged.pyramid,
      showOnHomepage: nextShow,
      isPublished: merged.isPublished !== false,
      isFeatured: isFeat,
      isBestseller: isBest,
      homepageOrder: nextOrder,
      homepageBadge: nextBadge
    };

    try {
      let { error } = await supabase
        .from('products')
        .update({
          show_on_homepage: nextShow,
          homepage_order: nextOrder,
          homepage_badge: nextBadge,
          is_bestseller: isBest,
          is_featured: nextShow || isFeat,
          metadata: metaEnvelope
        })
        .eq('id', perfumeId);

      if (
        error &&
        /column|schema cache|42703|PGRST204/i.test(`${error.code || ''} ${error.message || ''}`)
      ) {
        const cleanStory = (merged.story || merged.shortDescription || '')
          .replace(/<!--AL_AZHAR_META:[\s\S]*?-->/g, '')
          .trim();
        const fallbackRes = await supabase
          .from('products')
          .update({
            is_featured: nextShow || isFeat,
            is_bestseller: isBest,
            description: packDescriptionWithMeta(cleanStory, metaEnvelope)
          })
          .eq('id', perfumeId);
        error = fallbackRes.error;
      }

      if (error) {
        setSupabaseConnected(false);
        setCloudSyncError(error.message);
        return { ok: false, dbError: error.message };
      }

      setSupabaseConnected(true);
      setCloudSyncError(null);
      setAllPerfumesAdmin((prev) => prev.map((p) => (p.id === perfumeId ? merged : p)));
      return { ok: true };
    } catch (err: any) {
      const msg = err?.message || 'Unable to sync homepage curation to Supabase';
      setSupabaseConnected(false);
      setCloudSyncError(msg);
      return { ok: false, dbError: msg };
    }
  };

  const setAllHomepageVisibilityAdmin = async (
    show: boolean,
    categoryFilter: 'ALL' | 'Perfume' | 'Attar' = 'ALL'
  ): Promise<{ ok: boolean; dbError?: string }> => {
    try {
      const targetIds = allPerfumesAdmin
        .filter((p) => categoryFilter === 'ALL' || (p.mainCategory || 'Perfume') === categoryFilter)
        .map((p) => p.id);

      if (targetIds.length === 0) return { ok: true };

      let { error } = await supabase
        .from('products')
        .update({ show_on_homepage: show, is_featured: show })
        .in('id', targetIds);

      if (
        error &&
        /column|schema cache|42703|PGRST204/i.test(`${error.code || ''} ${error.message || ''}`)
      ) {
        const fallbackRes = await supabase
          .from('products')
          .update({ is_featured: show })
          .in('id', targetIds);
        error = fallbackRes.error;
      }

      if (error) {
        setSupabaseConnected(false);
        setCloudSyncError(error.message);
        return { ok: false, dbError: error.message };
      }

      setSupabaseConnected(true);
      setCloudSyncError(null);
      setAllPerfumesAdmin((prev) =>
        prev.map((p) => {
          const prodMain = p.mainCategory || 'Perfume';
          if (categoryFilter !== 'ALL' && prodMain !== categoryFilter) {
            return p;
          }
          return { ...p, showOnHomepage: show };
        })
      );
      return { ok: true };
    } catch (err: any) {
      const msg = err?.message || 'Unable to update homepage visibility in Supabase';
      setSupabaseConnected(false);
      setCloudSyncError(msg);
      return { ok: false, dbError: msg };
    }
  };

  const updateOrderStatusAdmin = async (
    orderId: string,
    newStatus: OrderStatus
  ): Promise<{ ok: boolean; dbError?: string; message: string }> => {
    try {
      const payload: Record<string, any> = {
        status: newStatus,
        ...(newStatus === 'Delivered' ? { payment_status: 'Paid' } : {})
      };
      let { error } = await supabase.from('orders').update(payload).eq('id', orderId);
      if (error && /column|schema cache|42703|PGRST204/i.test(`${error.code || ''} ${error.message || ''}`)) {
        const legacyRes = await supabase
          .from('orders')
          .update({
            order_status: newStatus,
            ...(newStatus === 'Delivered' ? { payment_status: 'Paid' } : {})
          })
          .eq('id', orderId);
        error = legacyRes.error;
      }

      if (error) {
        setCloudSyncError(error.message);
        return { ok: false, dbError: error.message, message: `Database Sync Error: ${error.message}` };
      }

      setCloudSyncError(null);
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? {
                ...o,
                orderStatus: newStatus,
                paymentStatus: newStatus === 'Delivered' ? 'Paid' : o.paymentStatus
              }
            : o
        )
      );
      return { ok: true, message: `✓ Order status "${newStatus}" Saved & Synced Across All Devices!` };
    } catch (err: any) {
      const msg = err?.message || 'Unable to update order in Supabase';
      setCloudSyncError(msg);
      return { ok: false, dbError: msg, message: `Database Sync Error: ${msg}` };
    }
  };

  const deleteOrderAdmin = async (
    orderId: string
  ): Promise<{ ok: boolean; dbError?: string; message: string }> => {
    const cleanInputId = String(orderId || '').trim();
    if (!cleanInputId) {
      return { ok: false, message: 'Invalid order ID.' };
    }

    const matchedOrder = ordersRef.current.find(
      (o) => o.id === cleanInputId || o.orderNumber === cleanInputId
    );
    const targetDbId = matchedOrder?.id || cleanInputId;

    try {
      const { data: deletedRows, error } = await supabase
        .from('orders')
        .delete()
        .eq('id', targetDbId)
        .select('id');

      let verifiedRemoved = !error && Array.isArray(deletedRows) && deletedRows.length > 0;
      let deleteFailureReason = error?.message || '';

      if (!verifiedRemoved) {
        // Check whether row still exists in Supabase (distinguishes RLS denial from already-absent row)
        const { data: stillPresent, error: lookupErr } = await supabase
          .from('orders')
          .select('id')
          .eq('id', targetDbId)
          .maybeSingle();

        if (!lookupErr && !stillPresent?.id) {
          verifiedRemoved = true;
        } else {
          // Try authenticated admin worker delete fallback if SUPABASE_SERVICE_ROLE_KEY is configured
          const { data: sessData } = await supabase.auth.getSession();
          const token = sessData?.session?.access_token || '';
          if (token) {
            try {
              const apiRes = await fetch('/api/admin/delete-order', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  Accept: 'application/json',
                  Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ orderId: targetDbId })
              });
              const apiJson = (await apiRes.json().catch(() => ({}))) as {
                ok?: boolean;
                error?: string;
              };
              if (apiRes.ok && apiJson?.ok) {
                verifiedRemoved = true;
              } else if (apiJson?.error && !deleteFailureReason) {
                deleteFailureReason = apiJson.error;
              }
            } catch {
              // ignore network fallback errors; final verification below catches failure
            }
          }
        }
      }

      if (!verifiedRemoved) {
        const finalMsg =
          deleteFailureReason ||
          'Supabase blocked permanent deletion (administrator role app_metadata.role="admin" or SUPABASE_SERVICE_ROLE_KEY required).';
        setCloudSyncError(finalMsg);
        return {
          ok: false,
          dbError: finalMsg,
          message: `Database Sync Error: ${finalMsg}`
        };
      }

      addDeletedOrderIds([targetDbId, cleanInputId, matchedOrder?.orderNumber]);
      clearPendingOrderById(targetDbId);
      setCloudSyncError(null);
      setOrders((prev) =>
        prev.filter(
          (o) =>
            o.id !== targetDbId &&
            o.id !== cleanInputId &&
            o.orderNumber !== cleanInputId
        )
      );
      setLastOrder((prev) =>
        prev && (prev.id === targetDbId || prev.id === cleanInputId) ? null : prev
      );
      return { ok: true, message: '✓ Order permanently deleted & synced across all devices.' };
    } catch (err: any) {
      const msg = err?.message || 'Unable to delete order from Supabase';
      setCloudSyncError(msg);
      return { ok: false, dbError: msg, message: `Database Sync Error: ${msg}` };
    }
  };

  // ============================================================================
  // CUSTOMER AUTH & ADMIN CUSTOMER MANAGEMENT
  // ============================================================================
  const normalizePhone10 = (raw: string): string => {
    let digits = String(raw || '').replace(/\D/g, '');
    if (digits.length === 12 && digits.startsWith('91')) {
      digits = digits.slice(2);
    } else if (digits.length === 11 && digits.startsWith('0')) {
      digits = digits.slice(1);
    }
    return digits.length === 10 ? digits : '';
  };

  const resolveEmailForIdentifier = async (
    rawIdentifier: string
  ): Promise<{ ok: true; email: string } | { ok: false; message: string }> => {
    const trimmed = String(rawIdentifier || '').trim();
    if (!trimmed) {
      return { ok: false, message: 'Please enter your email address or 10-digit mobile number.' };
    }

    if (trimmed.includes('@')) {
      const cleanEmail = trimmed.toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        return { ok: false, message: 'Please enter a valid email address.' };
      }
      return { ok: true, email: cleanEmail };
    }

    const phone10 = normalizePhone10(trimmed);
    if (!phone10) {
      return {
        ok: false,
        message: 'Please enter a valid email address or 10-digit mobile number.'
      };
    }

    try {
      const { data: rpcEmail, error: rpcErr } = await supabase.rpc('get_email_by_phone', {
        phone_input: phone10
      });
      if (!rpcErr && typeof rpcEmail === 'string' && rpcEmail.trim()) {
        return { ok: true, email: rpcEmail.trim().toLowerCase() };
      }

      // Fallback lookup if RPC isn't deployed yet
      if (rpcErr) {
        const { data: fallbackRow } = await supabase
          .from('profiles')
          .select('email')
          .eq('phone', phone10)
          .maybeSingle();
        if (fallbackRow?.email) {
          return { ok: true, email: String(fallbackRow.email).trim().toLowerCase() };
        }
      }
    } catch {
      // handled below
    }

    return {
      ok: false,
      message: 'No account found with this mobile number. Please check the number or sign in with your email address.'
    };
  };

  const mapDbProfileRow = (row: any, fallbackEmail = '', fallbackName = ''): CustomerProfile => ({
    id: String(row.id),
    fullName: String(row.full_name || fallbackName || 'Royal Patron').trim(),
    email: String(row.email || fallbackEmail).trim().toLowerCase(),
    phone: String(row.phone || '').replace(/\D/g, '').slice(-10),
    address: row.address ? String(row.address) : '',
    landmark: row.landmark ? String(row.landmark) : '',
    city: row.city ? String(row.city) : '',
    state: row.state ? String(row.state) : '',
    pincode: row.pincode ? String(row.pincode) : '',
    createdAt: new Date(row.created_at || Date.now()).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    })
  });

  const registerCustomer = async (
    fullName: string,
    email: string,
    phone: string,
    password: string
  ): Promise<{ ok: boolean; dbError?: string; message: string }> => {
    const cleanName = fullName.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanPhone = normalizePhone10(phone);

    if (!cleanName || cleanName.length < 2) {
      return { ok: false, message: 'Please enter your full name.' };
    }
    if (!cleanPhone) {
      return { ok: false, message: 'Please enter a valid 10-digit Indian mobile number.' };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return {
        ok: false,
        message: 'Please enter a valid email address (required for receipts & password recovery).'
      };
    }
    if (!password || password.length < 6) {
      return { ok: false, message: 'Password must be at least 6 characters long.' };
    }

    if (!isSupabaseConfigured) {
      return {
        ok: false,
        message: SUPABASE_CONFIG_ERROR || 'Supabase authentication is not configured.'
      };
    }

    let userId = `cust-${Date.now()}`;
    let hasSession = false;

    try {
      const { data: authData, error: authErr } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/orders`,
          data: {
            full_name: cleanName,
            phone: cleanPhone,
            account_type: 'customer'
          }
        }
      });

      if (authErr) {
        const msg = authErr.message || 'Unable to create account.';
        if (/already registered|already exists/i.test(msg)) {
          return {
            ok: false,
            dbError: msg,
            message: 'An account with this email already exists. Please Sign In or use Forgot Password.'
          };
        }
        return { ok: false, dbError: msg, message: msg };
      }

      if (authData?.user?.id) {
        userId = authData.user.id;
      }
      hasSession = Boolean(authData?.session?.user);

      // If confirmation is disabled but signUp didn't return a session object, sign in immediately
      if (!hasSession && authData?.user) {
        const { data: loginData } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password
        });
        if (loginData?.session?.user) {
          userId = loginData.session.user.id;
          hasSession = true;
        }
      }
    } catch (err: any) {
      return {
        ok: false,
        message: err?.message || 'Unable to reach authentication service.'
      };
    }

    if (hasSession) {
      try {
        const richPayload = {
          id: userId,
          full_name: cleanName,
          email: cleanEmail,
          phone: cleanPhone,
          updated_at: new Date().toISOString()
        };
        let { data: profRow, error: profErr } = await supabase
          .from('profiles')
          .upsert(richPayload, { onConflict: 'email' })
          .select('*')
          .maybeSingle();

        if (
          profErr &&
          /column|schema cache|42703|PGRST204/i.test(`${profErr.code || ''} ${profErr.message || ''}`)
        ) {
          const fallbackRes = await supabase
            .from('profiles')
            .upsert(
              {
                id: userId,
                full_name: cleanName,
                email: cleanEmail,
                phone: cleanPhone
              },
              { onConflict: 'email' }
            )
            .select('*')
            .maybeSingle();
          profRow = fallbackRes.data;
          profErr = fallbackRes.error;
        }

        if (profErr && !/row-level security|permission denied|42501/i.test(profErr.message || '')) {
          setCloudSyncError(profErr.message);
        }

        const newCustomer: CustomerProfile = profRow
          ? mapDbProfileRow(profRow, cleanEmail, cleanName)
          : {
              id: userId,
              fullName: cleanName,
              email: cleanEmail,
              phone: cleanPhone,
              createdAt: new Date().toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'short',
                year: 'numeric'
              })
            };

        setCustomers((prev) => {
          const filtered = prev.filter((c) => c.email.toLowerCase() !== cleanEmail);
          return [newCustomer, ...filtered];
        });
        setCurrentCustomer(newCustomer);
        await syncOrdersForSessionUser({
          id: userId,
          email: cleanEmail,
          user_metadata: { account_type: 'customer' }
        });
        void refreshStoreData({ silent: true, force: true });

        return { ok: true, message: `Welcome to ${storeSettings.store_name}, ${newCustomer.fullName}!` };
      } catch (err: any) {
        const msg = err?.message || 'Unable to save customer profile in Supabase';
        return { ok: false, dbError: msg, message: msg };
      }
    }

    return {
      ok: false,
      message:
        'Account created! Please check your email inbox (and Spam folder) for the confirmation link before signing in.'
    };
  };

  const loginCustomer = async (
    identifier: string,
    password: string
  ): Promise<{ ok: boolean; message: string }> => {
    if (!String(identifier || '').trim() || !password) {
      return {
        ok: false,
        message: 'Please enter your email or mobile number and your password.'
      };
    }

    if (!isSupabaseConfigured) {
      return {
        ok: false,
        message: SUPABASE_CONFIG_ERROR || 'Supabase authentication is not configured.'
      };
    }

    const resolved = await resolveEmailForIdentifier(identifier);
    if (!resolved.ok) {
      return { ok: false, message: resolved.message };
    }
    const cleanEmail = resolved.email;

    let authUser: any = null;
    try {
      const { data: authData, error: authErr } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password
      });

      if (authErr || !authData?.session?.user) {
        const msg = authErr?.message || '';
        if (/email not confirmed/i.test(msg)) {
          return {
            ok: false,
            message: 'Please confirm your email address from your inbox before signing in.'
          };
        }
        return { ok: false, message: 'Invalid login credentials. Please check your details or reset your password.' };
      }
      authUser = authData.session.user;
    } catch {
      return { ok: false, message: 'Invalid login credentials.' };
    }

    let matchedProfile: CustomerProfile | null = null;
    try {
      const { data: dbProf } = await supabase
        .from('profiles')
        .select('*')
        .or(`id.eq.${authUser.id},email.ilike.${cleanEmail}`)
        .limit(1)
        .maybeSingle();

      if (dbProf) {
        matchedProfile = mapDbProfileRow(dbProf, cleanEmail);
      }
    } catch {
      // ignore
    }

    if (!matchedProfile) {
      const userMeta = authUser?.user_metadata || {};
      const derivedName =
        String(userMeta.full_name || '').trim() ||
        cleanEmail
          .split('@')[0]
          .replace(/[._-]+/g, ' ')
          .replace(/\b\w/g, (l: string) => l.toUpperCase());
      const derivedPhone = String(userMeta.phone || '').replace(/\D/g, '').slice(-10);

      matchedProfile = {
        id: String(authUser?.id || `cust-${Date.now()}`),
        fullName: derivedName,
        email: cleanEmail,
        phone: derivedPhone,
        createdAt: new Date().toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'short',
          year: 'numeric'
        })
      };

      // Ensure profiles row exists so future mobile-number logins work seamlessly
      try {
        await supabase.from('profiles').upsert(
          {
            id: matchedProfile.id,
            full_name: matchedProfile.fullName,
            email: matchedProfile.email,
            phone: matchedProfile.phone
          },
          { onConflict: 'email' }
        );
      } catch {
        // ignore
      }
    }

    setCurrentCustomer(matchedProfile);
    setCustomers((prev) => {
      const exists = prev.some((c) => c.email.toLowerCase() === cleanEmail);
      return exists
        ? prev.map((c) => (c.email.toLowerCase() === cleanEmail ? matchedProfile! : c))
        : [matchedProfile!, ...prev];
    });
    await syncOrdersForSessionUser(authUser);
    void refreshStoreData({ silent: true, force: true });

    return { ok: true, message: `Signed in as ${matchedProfile.fullName}` };
  };

  const requestPasswordReset = async (
    email: string
  ): Promise<{ ok: boolean; email?: string; message: string }> => {
    if (!isSupabaseConfigured) {
      return {
        ok: false,
        message: SUPABASE_CONFIG_ERROR || 'Supabase authentication is not configured.'
      };
    }

    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return {
        ok: false,
        message: 'Please enter a valid registered Email address.'
      };
    }

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
        redirectTo: `${window.location.origin}/reset-password`
      });

      if (error) {
        return {
          ok: false,
          message: error.message || 'Unable to send password reset email right now.'
        };
      }

      return {
        ok: true,
        email: cleanEmail,
        message: `Password reset link sent to ${cleanEmail}. Please check your inbox and Spam folder.`
      };
    } catch (err: any) {
      return {
        ok: false,
        message: err?.message || 'Unable to send password reset email right now.'
      };
    }
  };

  const updateCustomerPassword = async (
    newPassword: string
  ): Promise<{ ok: boolean; message: string }> => {
    if (!newPassword || newPassword.length < 6) {
      return { ok: false, message: 'Password must be at least 6 characters long.' };
    }

    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) {
        return {
          ok: false,
          message: error.message || 'Unable to update password. Please request a fresh reset link.'
        };
      }
      return {
        ok: true,
        message: 'Your password has been updated successfully!'
      };
    } catch (err: any) {
      return {
        ok: false,
        message: err?.message || 'Unable to update password. Please try again.'
      };
    }
  };

  const saveCustomerAddress = async (
    addr: Partial<ShippingAddress>
  ): Promise<{ ok: boolean; message: string }> => {
    const { data: sessionRes } = await supabase.auth.getSession();
    const sessionUser = sessionRes?.session?.user;
    if (!sessionUser?.id || !currentCustomer) {
      return { ok: false, message: 'Please sign in to save your shipping address.' };
    }

    const cleanName = (addr.fullName ?? currentCustomer.fullName).trim();
    const cleanPhone =
      normalizePhone10(addr.phone ?? currentCustomer.phone) || currentCustomer.phone;
    const cleanEmail = (currentCustomer.email || sessionUser.email || '').trim().toLowerCase();
    const updatedProfile: CustomerProfile = {
      ...currentCustomer,
      id: sessionUser.id,
      fullName: cleanName || currentCustomer.fullName,
      phone: cleanPhone,
      address: (addr.addressLine1 ?? currentCustomer.address ?? '').trim(),
      landmark: (addr.landmark ?? currentCustomer.landmark ?? '').trim(),
      city: (addr.city ?? currentCustomer.city ?? '').trim(),
      state: (addr.state ?? currentCustomer.state ?? '').trim(),
      pincode: (addr.pinCode ?? currentCustomer.pincode ?? '').replace(/\D/g, '').slice(0, 6)
    };

    try {
      let { error } = await supabase.from('profiles').upsert(
        {
          id: updatedProfile.id,
          full_name: updatedProfile.fullName,
          email: cleanEmail,
          phone: updatedProfile.phone,
          address: updatedProfile.address || '',
          landmark: updatedProfile.landmark || '',
          city: updatedProfile.city || '',
          state: updatedProfile.state || '',
          pincode: updatedProfile.pincode || '',
          updated_at: new Date().toISOString()
        },
        { onConflict: 'email' }
      );

      if (
        error &&
        /column|schema cache|42703|PGRST204/i.test(`${error.code || ''} ${error.message || ''}`)
      ) {
        return {
          ok: false,
          message:
            'Please run the latest Supabase SQL migration to enable saved address columns on profiles.'
        };
      }

      if (error) {
        return { ok: false, message: error.message || 'Unable to save shipping address.' };
      }

      setCurrentCustomer(updatedProfile);
      return { ok: true, message: 'Shipping address saved to your account.' };
    } catch (err: any) {
      return { ok: false, message: err?.message || 'Unable to save shipping address.' };
    }
  };

  const logoutCustomer = async () => {
    setCurrentCustomer(null);
    setOrders([]);
    setCustomers([]);
    setLastOrder(null);
    clearAllUserOrderCaches();
    try {
      localStorage.removeItem(ACTIVE_CUSTOMER_KEY);
      await supabase.auth.signOut();
    } catch {
      // ignore
    }
  };

  const deleteCustomerAdmin = async (
    customerId: string,
    email?: string
  ): Promise<{ ok: boolean; dbError?: string; message: string }> => {
    const cleanEmail = (email || '').trim().toLowerCase();
    try {
      const { error } = await supabase.from('profiles').delete().eq('id', customerId);
      if (error) {
        setCloudSyncError(error.message);
        return { ok: false, dbError: error.message, message: `Database Sync Error: ${error.message}` };
      }
      if (cleanEmail) {
        await supabase.from('profiles').delete().ilike('email', cleanEmail);
      }
      setCloudSyncError(null);
      setCustomers((prev) =>
        prev.filter(
          (c) =>
            c.id !== customerId &&
            (!cleanEmail || c.email.trim().toLowerCase() !== cleanEmail)
        )
      );
      if (
        currentCustomer &&
        (currentCustomer.id === customerId ||
          (cleanEmail && currentCustomer.email.toLowerCase() === cleanEmail))
      ) {
        setCurrentCustomer(null);
      }
      return { ok: true, message: '✓ Customer record permanently deleted across all devices.' };
    } catch (err: any) {
      const msg = err?.message || 'Unable to delete customer from Supabase';
      setCloudSyncError(msg);
      return { ok: false, dbError: msg, message: `Database Sync Error: ${msg}` };
    }
  };

  const saveCouponAdmin = async (
    couponInput: Omit<CouponRecord, 'id'> & { id?: string }
  ): Promise<{ ok: boolean; dbError?: string; message: string }> => {
    const cleanCode = couponInput.code.trim().toUpperCase();
    if (!cleanCode) return { ok: false, message: 'Coupon code is required.' };

    const savedId = couponInput.id || `coup-${Date.now()}`;
    try {
      const { data, error } = await supabase
        .from('coupons')
        .upsert(
          {
            id: savedId,
            code: cleanCode,
            discount_type: couponInput.discount_type,
            discount_value: Number(couponInput.discount_value),
            min_order_value: Number(couponInput.min_order_value),
            max_discount: Number(couponInput.max_discount),
            is_active: couponInput.is_active
          },
          { onConflict: 'code' }
        )
        .select('*')
        .maybeSingle();

      if (error) {
        setCloudSyncError(error.message);
        return { ok: false, dbError: error.message, message: `Database Sync Error: ${error.message}` };
      }

      const finalId = data?.id ? String(data.id) : savedId;
      const newRecord: CouponRecord = {
        id: finalId,
        code: cleanCode,
        discount_type: couponInput.discount_type,
        discount_value: Number(couponInput.discount_value),
        min_order_value: Number(couponInput.min_order_value),
        max_discount: Number(couponInput.max_discount),
        is_active: couponInput.is_active
      };

      setCloudSyncError(null);
      setCoupons((prev) => {
        const exists = prev.some((c) => c.code.toUpperCase() === cleanCode || c.id === finalId);
        if (exists) {
          return prev.map((c) =>
            c.code.toUpperCase() === cleanCode || c.id === finalId ? newRecord : c
          );
        }
        return [newRecord, ...prev];
      });

      return { ok: true, message: `✓ Coupon "${cleanCode}" Saved & Synced Across All Devices!` };
    } catch (err: any) {
      const msg = err?.message || 'Unable to save coupon to Supabase';
      setCloudSyncError(msg);
      return { ok: false, dbError: msg, message: `Database Sync Error: ${msg}` };
    }
  };

  const toggleCouponAdmin = async (
    couponId: string,
    isActive: boolean
  ): Promise<{ ok: boolean; dbError?: string; message: string }> => {
    try {
      const { error } = await supabase
        .from('coupons')
        .update({ is_active: isActive })
        .eq('id', couponId);

      if (error) {
        setCloudSyncError(error.message);
        return { ok: false, dbError: error.message, message: `Database Sync Error: ${error.message}` };
      }
      setCloudSyncError(null);
      setCoupons((prev) =>
        prev.map((c) => (c.id === couponId ? { ...c, is_active: isActive } : c))
      );
      return { ok: true, message: '✓ Coupon status Saved & Synced Across All Devices!' };
    } catch (err: any) {
      const msg = err?.message || 'Unable to update coupon in Supabase';
      return { ok: false, dbError: msg, message: `Database Sync Error: ${msg}` };
    }
  };

  const deleteCouponAdmin = async (
    couponId: string
  ): Promise<{ ok: boolean; dbError?: string; message: string }> => {
    try {
      const { error } = await supabase.from('coupons').delete().eq('id', couponId);
      if (error) {
        setCloudSyncError(error.message);
        return { ok: false, dbError: error.message, message: `Database Sync Error: ${error.message}` };
      }
      setCloudSyncError(null);
      setCoupons((prev) => prev.filter((c) => c.id !== couponId));
      return { ok: true, message: '✓ Coupon deleted across all devices.' };
    } catch (err: any) {
      const msg = err?.message || 'Unable to delete coupon from Supabase';
      return { ok: false, dbError: msg, message: `Database Sync Error: ${msg}` };
    }
  };

  const saveStoreSettingsAdmin = async (
    newSettings: StoreSettings
  ): Promise<{ ok: boolean; dbError?: string; message: string }> => {
    try {
      let { error } = await supabase.from('store_settings').upsert(
        {
          key: 'global_settings',
          value: newSettings,
          updated_at: new Date().toISOString()
        },
        { onConflict: 'key' }
      );

      if (error && /column|schema cache|42703|PGRST204/i.test(`${error.code || ''} ${error.message || ''}`)) {
        const legacyRes = await supabase.from('store_settings').upsert(
          {
            id: 1,
            store_name: newSettings.store_name,
            whatsapp_number: newSettings.whatsapp_number,
            contact_email: newSettings.contact_email,
            instagram_url: newSettings.instagram_url,
            free_shipping_threshold: Number(newSettings.free_shipping_threshold),
            shipping_charge: Number(newSettings.shipping_charge)
          } as any,
          { onConflict: 'id' } as any
        );
        error = legacyRes.error;
      }

      if (error) {
        setSupabaseConnected(false);
        setCloudSyncError(error.message);
        return { ok: false, dbError: error.message, message: `Database Sync Error: ${error.message}` };
      }

      setSupabaseConnected(true);
      setCloudSyncError(null);
      setStoreSettings(newSettings);
      return { ok: true, message: '✓ Store Settings Saved & Synced Across All Devices!' };
    } catch (err: any) {
      const msg = err?.message || 'Unable to save store settings to Supabase';
      setSupabaseConnected(false);
      setCloudSyncError(msg);
      return { ok: false, dbError: msg, message: `Database Sync Error: ${msg}` };
    }
  };

  const savePaymentSettingsAdmin = async (
    newPaymentSettings: PaymentSettings
  ): Promise<{ ok: boolean; dbError?: string; message: string }> => {
    const normalized: PaymentSettings = {
      razorpay_key_id:
        String(newPaymentSettings.razorpay_key_id || '').replace(/\s+/g, '').trim() ||
        DEFAULT_PAYMENT_SETTINGS.razorpay_key_id,
      enable_razorpay: newPaymentSettings.enable_razorpay !== false,
      enable_cod: newPaymentSettings.enable_cod !== false
    };

    try {
      let { error } = await supabase.from('store_settings').upsert(
        {
          key: 'payment_settings',
          value: normalized,
          updated_at: new Date().toISOString()
        },
        { onConflict: 'key' }
      );

      if (
        error &&
        /column|schema cache|42703|PGRST204/i.test(`${error.code || ''} ${error.message || ''}`)
      ) {
        const legacyRes = await supabase.from('store_settings').upsert(
          {
            id: 1,
            payment_settings: normalized
          } as any,
          { onConflict: 'id' } as any
        );
        error = legacyRes.error;
      }

      if (error) {
        setSupabaseConnected(false);
        setCloudSyncError(error.message);
        return { ok: false, dbError: error.message, message: `Database Sync Error: ${error.message}` };
      }

      setSupabaseConnected(true);
      setCloudSyncError(null);
      setPaymentSettings(normalized);
      setShippingPaymentSettings((prev) => ({
        ...prev,
        cod_enabled: normalized.enable_cod
      }));
      void supabase
        .from('shipping_payment_settings')
        .update({ cod_enabled: normalized.enable_cod })
        .eq('id', 1);
      return { ok: true, message: '✓ Payment Gateway Settings Saved & Synced Across All Devices!' };
    } catch (err: any) {
      const msg = err?.message || 'Unable to save payment settings to Supabase';
      setSupabaseConnected(false);
      setCloudSyncError(msg);
      return { ok: false, dbError: msg, message: `Database Sync Error: ${msg}` };
    }
  };

  const saveShippingPaymentSettingsAdmin = async (
    newRules: ShippingPaymentSettings
  ): Promise<{ ok: boolean; dbError?: string; message: string }> => {
    const normalized = normalizeShippingPaymentSettings(newRules);
    try {
      const { error } = await supabase.from('shipping_payment_settings').upsert(
        {
          id: 1,
          online_shipping_enabled: normalized.online_shipping_enabled,
          online_shipping_charge: normalized.online_shipping_charge,
          online_free_shipping_above: normalized.online_free_shipping_above,
          online_discount_enabled: normalized.online_discount_enabled,
          online_discount_type: normalized.online_discount_type,
          online_discount_value: normalized.online_discount_value,
          cod_enabled: normalized.cod_enabled,
          cod_shipping_enabled: normalized.cod_shipping_enabled,
          cod_shipping_charge: normalized.cod_shipping_charge,
          cod_free_shipping_above: normalized.cod_free_shipping_above
        },
        { onConflict: 'id' }
      );

      if (error) {
        setSupabaseConnected(false);
        setCloudSyncError(error.message);
        return { ok: false, dbError: error.message, message: `Database Sync Error: ${error.message}` };
      }

      setSupabaseConnected(true);
      setCloudSyncError(null);
      setShippingPaymentSettings(normalized);
      setPaymentSettings((prev) => ({
        ...prev,
        enable_cod: normalized.cod_enabled
      }));
      return {
        ok: true,
        message: '✓ Shipping & Payment Rules Saved & Synced Across All Devices!'
      };
    } catch (err: any) {
      const msg = err?.message || 'Unable to save shipping & payment rules to Supabase';
      setSupabaseConnected(false);
      setCloudSyncError(msg);
      return { ok: false, dbError: msg, message: `Database Sync Error: ${msg}` };
    }
  };

  const seedInitialCatalogToSupabase = async (): Promise<{ ok: boolean; message: string }> => {
    const result = await runDatabaseInitialization(true);
    const hasErr = !result.allCloudTablesReady || Boolean(result.errorMessage);
    if (hasErr) {
      setCloudSyncError(result.errorMessage || result.summaryMessage);
      return {
        ok: false,
        message: result.errorMessage
          ? `Database Sync Error: ${result.errorMessage}`
          : result.summaryMessage
      };
    }
    setCloudSyncError(null);
    return {
      ok: true,
      message: `✓ ${result.summaryMessage}`
    };
  };

  const saveHomepageCategoryAdmin = async (
    catInput: Omit<HomepageCategoryItem, 'id'> & { id?: string }
  ): Promise<{ ok: boolean; dbError?: string; message: string }> => {
    const cleanName = catInput.name.trim();
    if (!cleanName) {
      return { ok: false, message: 'Category name is required.' };
    }
    const catId =
      catInput.id ||
      `cat-${cleanName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString(36)}`;
    const prevCat = homepageCategoriesRef.current.find((c) => c.id === catId);
    const stripQuery = (u: string) => u.split('?')[0].split('#')[0].trim();

    let liveDbOldCatUrl = '';
    try {
      const { data: existingCatRow } = await supabase
        .from('categories')
        .select('id,image_url')
        .eq('id', catId)
        .maybeSingle();
      if (existingCatRow && typeof existingCatRow.image_url === 'string') {
        liveDbOldCatUrl = existingCatRow.image_url.trim();
      }
    } catch {
      // Fallback to in-memory ref
    }

    const rawNextUrl = (catInput.imageUrl || '').trim();
    const cleanNextUrl =
      rawNextUrl && !isDataImageUri(rawNextUrl) && !isDefaultPlaceholderImageUrl(rawNextUrl)
        ? rawNextUrl
        : '';
    const prevUrl = prevCat?.imageUrl?.trim() || liveDbOldCatUrl || '';
    const imageUrlChanged = Boolean(cleanNextUrl && stripQuery(cleanNextUrl) !== stripQuery(prevUrl));
    const finalImageUrl = imageUrlChanged
      ? appendImageCacheBuster(cleanNextUrl, Date.now())
      : cleanNextUrl;

    const candidateOldUrls = Array.from(
      new Set([prevCat?.imageUrl?.trim() || '', liveDbOldCatUrl].filter(Boolean))
    );
    const candidateOldStoragePaths = candidateOldUrls
      .filter((u) => !finalImageUrl || stripQuery(u) !== stripQuery(finalImageUrl))
      .map((u) => extractProductImagesStoragePath(u))
      .filter((p): p is string => Boolean(p));

    const newCat: HomepageCategoryItem = {
      id: catId,
      name: cleanName,
      imageUrl: finalImageUrl,
      targetUrl: (catInput.targetUrl || '/shop').trim(),
      displayOrder: Math.max(1, Number(catInput.displayOrder) || 1),
      perfumeNameFallback: catInput.perfumeNameFallback || cleanName,
      sizeMlFallback: catInput.sizeMlFallback || 50,
      mainCategoryFallback: catInput.mainCategoryFallback || 'Perfume'
    };

    try {
      let { error } = await supabase.from('categories').upsert(
        {
          id: newCat.id,
          name: newCat.name,
          image_url: newCat.imageUrl,
          filter_type: 'url',
          filter_value: newCat.targetUrl,
          target_url: newCat.targetUrl,
          display_order: newCat.displayOrder,
          main_category_fallback: newCat.mainCategoryFallback,
          perfume_name_fallback: newCat.perfumeNameFallback,
          size_ml_fallback: newCat.sizeMlFallback
        },
        { onConflict: 'id' }
      );

      if (
        error &&
        /column|schema cache|42703|PGRST204/i.test(`${error.code || ''} ${error.message || ''}`)
      ) {
        const coreRes = await supabase.from('categories').upsert(
          {
            id: newCat.id,
            name: newCat.name,
            image_url: newCat.imageUrl,
            filter_type: 'url',
            filter_value: newCat.targetUrl,
            display_order: newCat.displayOrder
          },
          { onConflict: 'id' }
        );
        error = coreRes.error;
      }

      if (error) {
        setSupabaseConnected(false);
        setCloudSyncError(error.message);
        return {
          ok: false,
          dbError: error.message,
          message: `Database Sync Error: ${error.message}`
        };
      }

      if (candidateOldStoragePaths.length > 0) {
        const safePaths = filterUnusedProductImagePaths(candidateOldStoragePaths, {
          categoryId: catId
        });
        if (safePaths.length > 0) {
          try {
            await supabase.storage.from('product-images').remove(safePaths);
          } catch {
            // Non-blocking storage cleanup
          }
        }
      }

      setSupabaseConnected(true);
      setCloudSyncError(null);
      shouldPersistSwrRef.current = true;
      setHomepageCategories((prev) => {
        const exists = prev.some((c) => c.id === catId);
        const updated = exists
          ? prev.map((c) => (c.id === catId ? newCat : c))
          : [...prev, newCat];
        const sorted = [...updated].sort((a, b) => (a.displayOrder ?? 99) - (b.displayOrder ?? 99));
        writeSwrSnapshot({
          ts: Date.now(),
          perfumes: allPerfumesAdminRef.current,
          homepageCategories: sorted,
          storeSettings,
          paymentSettings,
          shippingPaymentSettings,
          heroSpotlight: heroSpotlightRef.current,
          coupons,
          reviews
        });
        return sorted;
      });

      return {
        ok: true,
        message: `✓ Category "${cleanName}" Saved & Synced Across All Devices!`
      };
    } catch (err: any) {
      const msg = err?.message || 'Unable to save category to Supabase';
      setSupabaseConnected(false);
      setCloudSyncError(msg);
      return { ok: false, dbError: msg, message: `Database Sync Error: ${msg}` };
    }
  };

  const deleteHomepageCategoryAdmin = async (
    catId: string
  ): Promise<{ ok: boolean; dbError?: string; message: string }> => {
    try {
      const targetCat = homepageCategoriesRef.current.find((c) => c.id === catId);
      let liveDbCatUrl = '';
      try {
        const { data: existingCatRow } = await supabase
          .from('categories')
          .select('id,image_url')
          .eq('id', catId)
          .maybeSingle();
        if (existingCatRow && typeof existingCatRow.image_url === 'string') {
          liveDbCatUrl = existingCatRow.image_url.trim();
        }
      } catch {
        // Fallback to in-memory ref
      }

      const candidateOldStoragePaths = Array.from(
        new Set(
          [targetCat?.imageUrl || '', liveDbCatUrl]
            .map((u) => extractProductImagesStoragePath(u))
            .filter((p): p is string => Boolean(p))
        )
      );

      const { error } = await supabase.from('categories').delete().eq('id', catId);
      if (error) {
        setSupabaseConnected(false);
        setCloudSyncError(error.message);
        return {
          ok: false,
          dbError: error.message,
          message: `Database Sync Error: ${error.message}`
        };
      }

      if (candidateOldStoragePaths.length > 0) {
        const safePaths = filterUnusedProductImagePaths(candidateOldStoragePaths, {
          categoryId: catId
        });
        if (safePaths.length > 0) {
          try {
            await supabase.storage.from('product-images').remove(safePaths);
          } catch {
            // Non-blocking storage cleanup
          }
        }
      }

      setSupabaseConnected(true);
      setCloudSyncError(null);
      shouldPersistSwrRef.current = true;
      setHomepageCategories((prev) => {
        const nextCats = prev.filter((c) => c.id !== catId);
        writeSwrSnapshot({
          ts: Date.now(),
          perfumes: allPerfumesAdminRef.current,
          homepageCategories: nextCats,
          storeSettings,
          paymentSettings,
          shippingPaymentSettings,
          heroSpotlight: heroSpotlightRef.current,
          coupons,
          reviews
        });
        return nextCats;
      });
      return {
        ok: true,
        message: '✓ Category deleted & synced across all devices.'
      };
    } catch (err: any) {
      const msg = err?.message || 'Unable to delete category from Supabase';
      setSupabaseConnected(false);
      setCloudSyncError(msg);
      return { ok: false, dbError: msg, message: `Database Sync Error: ${msg}` };
    }
  };

  const saveHeroSpotlightAdmin = async (
    config: HeroSpotlightConfig
  ): Promise<{ ok: boolean; dbError?: string; message: string }> => {
    const stripQuery = (u: string) => u.split('?')[0].split('#')[0].trim();
    let liveDbHeroUrl = '';
    try {
      const { data: existingHeroRow } = await supabase
        .from('store_settings')
        .select('key,value')
        .eq('key', 'hero_spotlight')
        .maybeSingle();
      if (
        existingHeroRow?.value &&
        typeof existingHeroRow.value === 'object' &&
        typeof existingHeroRow.value.customImageUrl === 'string'
      ) {
        liveDbHeroUrl = existingHeroRow.value.customImageUrl.trim();
      }
    } catch {
      // Fallback to in-memory ref
    }

    const prevHeroUrl = heroSpotlightRef.current?.customImageUrl?.trim() || liveDbHeroUrl || '';
    const rawNextUrl = (config.customImageUrl || '').trim();
    const cleanNextUrl =
      rawNextUrl && !isDataImageUri(rawNextUrl) && !isDefaultPlaceholderImageUrl(rawNextUrl)
        ? rawNextUrl
        : '';
    const imageUrlChanged = Boolean(cleanNextUrl && stripQuery(cleanNextUrl) !== stripQuery(prevHeroUrl));
    const finalHeroUrl = imageUrlChanged
      ? appendImageCacheBuster(cleanNextUrl, Date.now())
      : cleanNextUrl;

    const candidateOldStoragePaths = Array.from(
      new Set([heroSpotlightRef.current?.customImageUrl?.trim() || '', liveDbHeroUrl].filter(Boolean))
    )
      .filter((u) => !finalHeroUrl || stripQuery(u) !== stripQuery(finalHeroUrl))
      .map((u) => extractProductImagesStoragePath(u))
      .filter((p): p is string => Boolean(p));

    const normalized: HeroSpotlightConfig = {
      productId: config.productId || 'azhar-39',
      productSlug: (config.productSlug || 'imperial-oud').trim(),
      mainCategory: config.mainCategory === 'Attar' ? 'Attar' : 'Perfume',
      customImageUrl: finalHeroUrl,
      topBadgeText:
        (config.topBadgeText || '').trim() || 'Crown Flacon • 20ml / 50ml / 100ml',
      headlineTitle: (config.headlineTitle || '').trim() || 'Imperial Oud',
      subtitleNotes:
        (config.subtitleNotes || '').trim() || 'Cambodian Agarwood & Saffron',
      sizePillLabel: (config.sizePillLabel || '').trim() || '50ml Flacon',
      sizeMl: Math.max(1, Number(config.sizeMl) || 50),
      priceDisplay: Math.max(1, Number(config.priceDisplay) || 999),
      targetLink:
        (config.targetLink || '').trim() ||
        `/product/${(config.productSlug || 'imperial-oud').trim()}`
    };

    try {
      let { error } = await supabase.from('store_settings').upsert(
        {
          key: 'hero_spotlight',
          value: normalized,
          updated_at: new Date().toISOString()
        },
        { onConflict: 'key' }
      );

      if (error && /column|schema cache|42703|PGRST204/i.test(`${error.code || ''} ${error.message || ''}`)) {
        const legacyRes = await supabase
          .from('store_settings')
          .update({ hero_spotlight: normalized } as any)
          .eq('id', 1);
        error = legacyRes.error;
      }

      if (error) {
        setSupabaseConnected(false);
        setCloudSyncError(error.message);
        return {
          ok: false,
          dbError: error.message,
          message: `Database Sync Error: ${error.message}`
        };
      }

      if (candidateOldStoragePaths.length > 0) {
        const safePaths = filterUnusedProductImagePaths(candidateOldStoragePaths, { hero: true });
        if (safePaths.length > 0) {
          try {
            await supabase.storage.from('product-images').remove(safePaths);
          } catch {
            // Non-blocking storage cleanup
          }
        }
      }

      setSupabaseConnected(true);
      setCloudSyncError(null);
      shouldPersistSwrRef.current = true;
      setHeroSpotlight(normalized);
      writeSwrSnapshot({
        ts: Date.now(),
        perfumes: allPerfumesAdminRef.current,
        homepageCategories: homepageCategoriesRef.current,
        storeSettings,
        paymentSettings,
        shippingPaymentSettings,
        heroSpotlight: normalized,
        coupons,
        reviews
      });
      return {
        ok: true,
        message: `✓ Hero Spotlight "${normalized.headlineTitle}" Saved & Synced Across All Devices!`
      };
    } catch (err: any) {
      const msg = err?.message || 'Unable to save Hero Spotlight to Supabase';
      setSupabaseConnected(false);
      setCloudSyncError(msg);
      return { ok: false, dbError: msg, message: `Database Sync Error: ${msg}` };
    }
  };

  // ============================================================================
  // PRODUCT REVIEWS & ADMIN REVIEW MODERATION
  // ============================================================================
  const getReviewsForProduct = useCallback(
    (productId: string, productSlug: string): ProductReview[] => {
      return reviews.filter(
        (r) =>
          r.productId === productId ||
          r.productSlug === productSlug ||
          r.productId === productSlug ||
          r.productSlug === productId
      );
    },
    [reviews]
  );

  const addProductReview = async (reviewInput: {
    productId: string;
    productSlug: string;
    productName: string;
    reviewerName: string;
    rating: number;
    title: string;
    comment: string;
    sizePurchased?: string;
    verifiedBuyer?: boolean;
  }): Promise<{ ok: boolean; dbError?: string; message: string }> => {
    const cleanName = reviewInput.reviewerName.trim();
    const cleanTitle = reviewInput.title.trim();
    const cleanComment = reviewInput.comment.trim();
    const cleanRating = Math.min(5, Math.max(1, Math.round(Number(reviewInput.rating) || 5)));

    if (!cleanName || !cleanTitle || !cleanComment) {
      return {
        ok: false,
        message: 'Please provide your name, a review headline, and your fragrance impression.'
      };
    }

    const reviewId = `rev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const formattedDate = new Date().toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });

    try {
      const { error: insErr } = await supabase.from('reviews').insert({
        id: reviewId,
        product_id: reviewInput.productId,
        product_slug: reviewInput.productSlug,
        product_name: reviewInput.productName,
        reviewer_name: cleanName,
        rating: cleanRating,
        title: cleanTitle,
        comment: cleanComment,
        size_purchased: reviewInput.sizePurchased || '50ml',
        verified_buyer: reviewInput.verifiedBuyer !== false
      });

      if (insErr) {
        setCloudSyncError(insErr.message);
        return {
          ok: false,
          dbError: insErr.message,
          message: `Database Sync Error: ${insErr.message}`
        };
      }
    } catch (err: any) {
      const msg = err?.message || 'Unable to save review to Supabase';
      return { ok: false, dbError: msg, message: `Database Sync Error: ${msg}` };
    }

    const newReview: ProductReview = {
      id: reviewId,
      productId: reviewInput.productId,
      productSlug: reviewInput.productSlug,
      productName: reviewInput.productName,
      reviewerName: cleanName,
      rating: cleanRating,
      title: cleanTitle,
      comment: cleanComment,
      sizePurchased: reviewInput.sizePurchased || '50ml',
      verifiedBuyer: reviewInput.verifiedBuyer !== false,
      createdAt: formattedDate
    };

    setCloudSyncError(null);
    setReviews((prev) => [newReview, ...prev]);

    return {
      ok: true,
      message: '✓ Fragrance Review Saved & Synced Across All Devices!'
    };
  };

  const deleteProductReviewAdmin = async (
    reviewId: string
  ): Promise<{ ok: boolean; dbError?: string; message: string }> => {
    try {
      const { error } = await supabase.from('reviews').delete().eq('id', reviewId);
      if (error) {
        setCloudSyncError(error.message);
        return { ok: false, dbError: error.message, message: `Database Sync Error: ${error.message}` };
      }
      setCloudSyncError(null);
      setReviews((prev) => prev.filter((r) => r.id !== reviewId));
      return {
        ok: true,
        message: '✓ Review permanently deleted across all devices.'
      };
    } catch (err: any) {
      const msg = err?.message || 'Unable to delete review from Supabase';
      setCloudSyncError(msg);
      return { ok: false, dbError: msg, message: `Database Sync Error: ${msg}` };
    }
  };

  return (
    <StoreContext.Provider
      value={{
        perfumes,
        allPerfumesAdmin,
        isLoadingData,
        isHeroReady,
        isCategoriesReady,
        supabaseConnected,
        cloudSyncError,
        dbHealth,
        storeSettings,
        paymentSettings,
        shippingPaymentSettings,
        coupons,
        orders,
        cart,
        isCartOpen,
        setIsCartOpen,
        isSearchOpen,
        setIsSearchOpen,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        couponCode,
        couponError,
        applyCoupon,
        removeCoupon,
        subtotal,
        discountAmount,
        shippingFee,
        totalAmount,
        calculateOrderPricing,
        totalItems,
        lastOrder,
        placeOrder,
        confirmRazorpayOrderPayment,
        fetchPaidOrderIfReady,
        formatINR,
        getFormattedWhatsAppNumber,
        buildWhatsAppProductUrl,
        buildWhatsAppCartUrl,
        buildWhatsAppOrderConfirmUrl,
        refreshStoreData,
        runDatabaseInitialization,
        savePerfumeAdmin,
        deletePerfumeAdmin,
        togglePerfumeFlagAdmin,
        updateHomepageCurationAdmin,
        setAllHomepageVisibilityAdmin,
        homepageCategories,
        saveHomepageCategoryAdmin,
        deleteHomepageCategoryAdmin,
        heroSpotlight,
        saveHeroSpotlightAdmin,
        updateOrderStatusAdmin,
        deleteOrderAdmin,
        saveCouponAdmin,
        toggleCouponAdmin,
        deleteCouponAdmin,
        saveStoreSettingsAdmin,
        savePaymentSettingsAdmin,
        saveShippingPaymentSettingsAdmin,
        seedInitialCatalogToSupabase,
        currentCustomer,
        customers,
        loginCustomer,
        registerCustomer,
        requestPasswordReset,
        updateCustomerPassword,
        saveCustomerAddress,
        logoutCustomer,
        deleteCustomerAdmin,
        reviews,
        getReviewsForProduct,
        addProductReview,
        deleteProductReviewAdmin
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = (): StoreContextType => {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
};

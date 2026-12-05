import {
  Perfume,
  CustomerTestimonial,
  StoreSettings,
  CouponRecord,
  HomepageCategoryItem,
  HeroSpotlightConfig,
  PaymentSettings,
  ShippingPaymentSettings
} from '../types/perfume';
import heritageDistilleryAsset from '../assets/images/heritage_distillery_craft_1794381145860.jpg';

export const DEFAULT_PAYMENT_SETTINGS: PaymentSettings = {
  razorpay_key_id: String(import.meta.env?.VITE_RAZORPAY_KEY_ID ?? '').trim(),
  enable_razorpay: true,
  enable_cod: true
};

export const DEFAULT_SHIPPING_PAYMENT_SETTINGS: ShippingPaymentSettings = {
  id: 1,
  online_shipping_enabled: true,
  online_shipping_charge: 79,
  online_free_shipping_above: 999,
  online_discount_enabled: false,
  online_discount_type: 'percentage',
  online_discount_value: 5,
  cod_enabled: true,
  cod_shipping_enabled: true,
  cod_shipping_charge: 99,
  cod_free_shipping_above: 1499
};

export const DEFAULT_CONTACT_PHONE = '8171540259';

export function normalizeStoreWhatsAppNumber(raw?: string | null): string {
  const digits = String(raw || '').replace(/\D/g, '');
  if (!digits || digits === '7017652090' || digits === '917017652090') {
    return DEFAULT_CONTACT_PHONE;
  }
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  return digits.length >= 10 ? digits.slice(-10) : digits;
}

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  id: 1,
  store_name: 'AL AZHAR PERFUMES',
  whatsapp_number: DEFAULT_CONTACT_PHONE,
  contact_email: 'alazharperfumes.in@gmail.com',
  instagram_url: 'https://www.instagram.com/alazharperfumes.official/',
  free_shipping_threshold: 999,
  shipping_charge: 79,
  payment_settings: DEFAULT_PAYMENT_SETTINGS
};

export const EMPTY_HERO_SPOTLIGHT: HeroSpotlightConfig = {
  productId: '',
  productSlug: '',
  mainCategory: 'Perfume',
  customImageUrl: '',
  topBadgeText: '',
  headlineTitle: '',
  subtitleNotes: '',
  sizePillLabel: '',
  sizeMl: 50,
  priceDisplay: 0,
  targetLink: '/shop'
};

export const DEFAULT_HERO_SPOTLIGHT: HeroSpotlightConfig = {
  productId: 'azhar-39',
  productSlug: 'imperial-oud',
  mainCategory: 'Perfume',
  customImageUrl: '',
  topBadgeText: 'Crown Flacon • 20ml / 50ml / 100ml',
  headlineTitle: 'Imperial Oud',
  subtitleNotes: 'Cambodian Agarwood & Saffron',
  sizePillLabel: '50ml Flacon',
  sizeMl: 50,
  priceDisplay: 999,
  targetLink: '/product/imperial-oud'
};

export const DEFAULT_COUPONS: CouponRecord[] = [
  {
    id: 'coup-welcome10',
    code: 'WELCOME10',
    discount_type: 'percentage',
    discount_value: 10,
    min_order_value: 499,
    max_discount: 1000,
    is_active: true
  },
  {
    id: 'coup-royal200',
    code: 'ROYAL200',
    discount_type: 'fixed',
    discount_value: 200,
    min_order_value: 999,
    max_discount: 200,
    is_active: true
  },
  {
    id: 'coup-royal15',
    code: 'ROYAL15',
    discount_type: 'percentage',
    discount_value: 15,
    min_order_value: 1499,
    max_discount: 1500,
    is_active: true
  },
  {
    id: 'coup-azhar10',
    code: 'AZHAR10',
    discount_type: 'percentage',
    discount_value: 10,
    min_order_value: 499,
    max_discount: 1000,
    is_active: true
  }
];

export const HERITAGE_IMAGE = heritageDistilleryAsset;

export function isDefaultPlaceholderImageUrl(rawUrl?: string): boolean {
  if (!rawUrl || typeof rawUrl !== 'string') return true;
  const trimmed = rawUrl.trim();
  if (!trimmed) return true;
  if (trimmed === heritageDistilleryAsset) return true;
  if (
    trimmed.startsWith('blob:') ||
    trimmed.startsWith('/src/') ||
    trimmed.startsWith('/assets/') ||
    trimmed.startsWith('/public/') ||
    trimmed.startsWith('/images/studio-flacon') ||
    trimmed.startsWith('/images/perfume-flacon') ||
    trimmed.startsWith('/images/attar-vial') ||
    trimmed.includes('studio_flacon_') ||
    trimmed.includes('hero_arabian_oudh') ||
    trimmed.includes('heritage_distillery_craft') ||
    trimmed.includes('product_sultan_al_oudh') ||
    trimmed.includes('product_royal_amber_noir') ||
    trimmed.includes('product_imperial_rose_musk') ||
    trimmed.includes('product_dehn_al_oudh') ||
    trimmed.includes('/src/assets/bottles/') ||
    trimmed.includes('images.unsplash.com')
  ) {
    return true;
  }
  const isDataUri = trimmed.startsWith('data:image/');
  const isHttpsUrl = trimmed.startsWith('https://') || trimmed.startsWith('http://');
  return !isDataUri && !isHttpsUrl;
}

/**
 * Extracts the storage file path inside the `product-images` Supabase Storage bucket
 * (e.g., "perfumes/1733000000-abc.jpg") from a full Supabase public/authenticated storage URL.
 * Returns null if the URL does not belong to the `product-images` bucket.
 */
export function extractProductImagesStoragePath(rawUrl?: string | null): string | null {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.startsWith('data:')) return null;

  const withoutQuery = trimmed.split('?')[0].split('#')[0];
  const markers = [
    '/storage/v1/object/public/product-images/',
    '/storage/v1/object/sign/product-images/',
    '/storage/v1/object/authenticated/product-images/',
    '/product-images/'
  ];

  for (const marker of markers) {
    const idx = withoutQuery.indexOf(marker);
    if (idx !== -1) {
      const pathPart = decodeURIComponent(withoutQuery.slice(idx + marker.length)).replace(/^\/+/, '');
      if (pathPart) {
        return pathPart;
      }
    }
  }
  return null;
}

/**
 * Appends a cache-busting `?v=<timestamp>` parameter to HTTP(S) image URLs when freshly uploaded/updated
 * so browsers and CDNs display the updated product image immediately.
 */
export function appendImageCacheBuster(rawUrl: string, versionTag?: number | string): string {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.startsWith('data:') || trimmed.startsWith('blob:')) {
    return trimmed;
  }
  if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://')) {
    return trimmed;
  }
  try {
    const urlObj = new URL(trimmed);
    urlObj.searchParams.set('v', String(versionTag ?? Date.now()));
    return urlObj.toString();
  } catch {
    const base = trimmed.split('?')[0];
    return `${base}?v=${versionTag ?? Date.now()}`;
  }
}

export function getCustomUploadedImages(perfume?: Partial<Perfume> | null): string[] {
  if (!perfume) return [];
  const candidates: string[] = [];
  if (Array.isArray(perfume.images)) {
    for (const img of perfume.images) {
      if (typeof img === 'string' && img.trim()) {
        candidates.push(img.trim());
      }
    }
  }
  if (perfume.image_url && typeof perfume.image_url === 'string' && perfume.image_url.trim()) {
    candidates.push(perfume.image_url.trim());
  }
  const anyPerfume = perfume as Record<string, any>;
  if (anyPerfume.image && typeof anyPerfume.image === 'string' && anyPerfume.image.trim()) {
    candidates.push(anyPerfume.image.trim());
  }
  const uniqueCustom: string[] = [];
  const seen = new Set<string>();
  for (const url of candidates) {
    if (!isDefaultPlaceholderImageUrl(url) && !seen.has(url)) {
      seen.add(url);
      uniqueCustom.push(url);
    }
  }
  return uniqueCustom;
}

export const DEFAULT_HOMEPAGE_CATEGORIES: HomepageCategoryItem[] = [
  {
    id: 'cat-perfumes',
    name: 'Perfumes',
    imageUrl: '',
    targetUrl: '/shop?category=Perfume',
    displayOrder: 1,
    perfumeNameFallback: 'Imperial Oud',
    sizeMlFallback: 50,
    mainCategoryFallback: 'Perfume'
  },
  {
    id: 'cat-attars',
    name: 'Attars',
    imageUrl: '',
    targetUrl: '/shop?category=Attar',
    displayOrder: 2,
    perfumeNameFallback: 'Ruh Khus Royal',
    sizeMlFallback: 6,
    mainCategoryFallback: 'Attar'
  },
  {
    id: 'cat-woody-oudh',
    name: 'Woody & Oudh',
    imageUrl: '',
    targetUrl: '/shop?category=Perfume&subCategory=Woody+%26+Oudh',
    displayOrder: 3,
    perfumeNameFallback: 'Majestic Oud',
    sizeMlFallback: 100,
    mainCategoryFallback: 'Perfume'
  },
  {
    id: 'cat-amber-oriental',
    name: 'Amber & Oriental',
    imageUrl: '',
    targetUrl: '/shop?category=Perfume&subCategory=Amber+%26+Oriental',
    displayOrder: 4,
    perfumeNameFallback: "Sheikh's Reserve",
    sizeMlFallback: 50,
    mainCategoryFallback: 'Perfume'
  },
  {
    id: 'cat-floral-musky',
    name: 'Floral & Musky',
    imageUrl: '',
    targetUrl: '/shop?category=Perfume&subCategory=Floral+%26+Musky',
    displayOrder: 5,
    perfumeNameFallback: 'Rose Resala',
    sizeMlFallback: 20,
    mainCategoryFallback: 'Perfume'
  },
  {
    id: 'cat-fresh-aquatic',
    name: 'Fresh & Aquatic',
    imageUrl: '',
    targetUrl: '/shop?category=Perfume&subCategory=Fresh+%26+Aquatic',
    displayOrder: 6,
    perfumeNameFallback: 'Aqua Sultan',
    sizeMlFallback: 50,
    mainCategoryFallback: 'Perfume'
  },
  {
    id: 'cat-royal-reserves',
    name: 'Royal Reserves',
    imageUrl: '',
    targetUrl: '/shop?category=Perfume&subCategory=Royal+Reserves',
    displayOrder: 7,
    perfumeNameFallback: "Millionaire's Gold",
    sizeMlFallback: 100,
    mainCategoryFallback: 'Perfume'
  }
];

export function resolvePerfumeImageUrl(rawUrl?: string, _fallbackSeed = 0): string {
  if (!rawUrl || typeof rawUrl !== 'string') {
    return '';
  }
  const trimmed = rawUrl.trim();
  if (!trimmed || isDefaultPlaceholderImageUrl(trimmed)) {
    return '';
  }
  return trimmed;
}

export function getUnsplashFallbackByUrl(_rawUrl?: string): string {
  return '';
}

export const TESTIMONIALS: CustomerTestimonial[] = [
  {
    id: 'test-1',
    customerName: 'Nawabzada Tariq Al-Mansoor',
    role: 'Private Collector & Equestrian',
    city: 'Hyderabad',
    perfumePurchased: 'Imperial Oud',
    bottleSize: '100ml',
    rating: 5,
    quote:
      'Having collected extraits from Muscat and Dubai for twenty years, Imperial Oud and Shamama Sultan stand shoulder-to-shoulder with luxury niche flacons. Two sprays on my sherwani lasted 16+ hours through a winter wedding reception.',
    verifiedDate: 'October 2026'
  },
  {
    id: 'test-2',
    customerName: 'Dr. Meherunnisa Kidwai',
    role: 'Chief Dermatologist & Patron of Haute Parfumerie',
    city: 'New Delhi',
    perfumePurchased: 'Rose Resala',
    bottleSize: '50ml',
    rating: 5,
    quote:
      'Rose Resala and Shanaya Bloom smell like freshly crushed Taif petals steeped in pure oudh and golden musk. Zero alcohol harshness on the skin and constant compliments in my clinic.',
    verifiedDate: 'November 2026'
  },
  {
    id: 'test-3',
    customerName: 'Vikramaditya Singhania',
    role: 'Managing Partner, Heritage Ventures',
    city: 'Mumbai',
    perfumePurchased: "Sheikh's Reserve",
    bottleSize: '100ml',
    rating: 5,
    quote:
      "The custom crested bottles across the 20ml, 50ml, and 100ml sizes and the Omani frankincense opening of Sheikh's Reserve are extraordinary. Delivered to South Mumbai in 36 hours.",
    verifiedDate: 'October 2026'
  }
];

export const INDIAN_STATES = [
  'Andhra Pradesh',
  'Assam',
  'Bihar',
  'Chandigarh',
  'Chhattisgarh',
  'Delhi (NCT)',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu & Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Tamil Nadu',
  'Telangana',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal'
];

export const FAQ_ITEMS = [
  {
    question: 'What makes AL AZHAR PERFUMES last 10 to 16+ hours on skin?',
    answer:
      'Unlike commercial Eau de Toilette sprays that contain 8%–12% fragrance oil, our 83 exclusive creations are formulated as Extraits de Parfum with 34% to 38% pure oil concentration, anchored with natural fixatives like aged Mysore sandalwood, Omani labdanum, and botanical musk.'
  },
  {
    question: 'Which bottle size should I choose—20ml, 50ml, or 100ml?',
    answer:
      'We offer three custom-labeled luxury flacons for every scent: the 20ml Travel Flacon (₹499, MRP ₹699), the 50ml Signature Frosted Flacon (₹999, MRP ₹1,399), and the 100ml Royal Reserve Crystal Flacon (₹1,699, MRP ₹2,299).'
  },
  {
    question: 'How does Cash on Delivery (COD) and shipping across India work?',
    answer:
      'We offer complimentary insured Royal Express delivery across all serviceable PIN codes in India on orders above ₹999. Both prepaid Razorpay (UPI, Credit/Debit Cards, NetBanking) and Cash on Delivery (COD) are supported.'
  },
  {
    question: 'Can I place a bespoke or gifting order directly via WhatsApp?',
    answer:
      'Certainly. Every product page and cart drawer features a 1-Click "Order via WhatsApp" concierge button that pre-fills your selected fragrance, bottle size (20ml, 50ml, or 100ml), SKU, and price directly to our Senior Fragrance Concierge (8171540259).'
  }
];

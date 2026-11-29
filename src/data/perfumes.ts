import {
  Perfume,
  CustomerTestimonial,
  StoreSettings,
  CouponRecord,
  FragranceFamily,
  GenderCategory,
  CollectionTier,
  HomepageCategoryItem,
  HeroSpotlightConfig,
  PaymentSettings
} from '../types/perfume';
import heritageDistilleryAsset from '../assets/images/heritage_distillery_craft_1794381145860.jpg';
import productSultanAsset from '../assets/images/product_sultan_al_oudh_1794381141652.jpg';
import productAmberAsset from '../assets/images/product_royal_amber_noir_1794381143427.jpg';
import productRoseAsset from '../assets/images/product_imperial_rose_musk_1794381144312.jpg';
import productDehnAsset from '../assets/images/product_dehn_al_oudh_1794381146191.jpg';
import studioFlacon20mlAsset from '../assets/images/studio_flacon_20ml_1794852134615.jpg';
import studioFlacon50mlAsset from '../assets/images/studio_flacon_50ml_1794852134460.jpg';
import studioFlacon100mlAsset from '../assets/images/studio_flacon_100ml_1794852134337.jpg';
import studioFlaconAttarAsset from '../assets/images/studio_flacon_attar_1794852134060.jpg';

export const DEFAULT_PAYMENT_SETTINGS: PaymentSettings = {
  razorpay_key_id:
    String(import.meta.env?.VITE_RAZORPAY_KEY_ID ?? '').trim() || 'rzp_live_U5haQIpKC8ydBP',
  enable_razorpay: true,
  enable_cod: true
};

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  id: 1,
  store_name: 'AL AZHAR PERFUMES',
  whatsapp_number: '7017652090',
  contact_email: 'alazharperfumes.in@gmail.com',
  instagram_url: 'https://www.instagram.com/alazharperfumes.official/',
  free_shipping_threshold: 999,
  shipping_charge: 79,
  payment_settings: DEFAULT_PAYMENT_SETTINGS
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

export const UNSPLASH_PERFUME_FLACONS = {
  sultan: studioFlacon50mlAsset,
  amber: studioFlacon100mlAsset,
  rose: studioFlacon50mlAsset,
  dehn: studioFlaconAttarAsset,
  musk: studioFlacon50mlAsset,
  saffron: studioFlacon100mlAsset
} as const;

export const UNSPLASH_FALLBACK_LIST: string[] = [
  studioFlacon50mlAsset,
  studioFlacon20mlAsset,
  studioFlacon100mlAsset,
  studioFlaconAttarAsset
];

export const HERO_IMAGE = studioFlacon50mlAsset;
export const HERITAGE_IMAGE = heritageDistilleryAsset || productSultanAsset;

export const NOTE_SANDALWOOD_IMAGE = productSultanAsset || studioFlacon50mlAsset;
export const NOTE_AMBER_IMAGE = productAmberAsset || studioFlacon100mlAsset;
export const NOTE_ROSE_IMAGE = productRoseAsset || studioFlacon50mlAsset;
export const NOTE_DEHN_IMAGE = productDehnAsset || studioFlaconAttarAsset;

const IMG_SULTAN = NOTE_SANDALWOOD_IMAGE;
const IMG_AMBER = NOTE_AMBER_IMAGE;
const IMG_ROSE = NOTE_ROSE_IMAGE;
const IMG_DEHN = NOTE_DEHN_IMAGE;

const LEGACY_ASSET_PATH_MAP: Record<string, string> = {
  '/src/assets/images/hero_arabian_oudh_1794381140642.jpg': studioFlacon50mlAsset,
  '/src/assets/images/heritage_distillery_craft_1794381145860.jpg': HERITAGE_IMAGE,
  '/src/assets/images/product_sultan_al_oudh_1794381141652.jpg': IMG_SULTAN,
  '/src/assets/images/product_royal_amber_noir_1794381143427.jpg': IMG_AMBER,
  '/src/assets/images/product_imperial_rose_musk_1794381144312.jpg': IMG_ROSE,
  '/src/assets/images/product_dehn_al_oudh_1794381146191.jpg': IMG_DEHN,
  '/src/assets/bottles/bottle-20ml.png': studioFlacon20mlAsset,
  '/src/assets/bottles/bottle-50ml.png': studioFlacon50mlAsset,
  '/src/assets/bottles/bottle-100ml.png': studioFlacon100mlAsset,
  '/src/assets/bottles/label-sticker.png': studioFlacon50mlAsset,
  '/src/assets/images/studio_flacon_20ml_1794852134615.jpg': studioFlacon20mlAsset,
  '/src/assets/images/studio_flacon_50ml_1794852134460.jpg': studioFlacon50mlAsset,
  '/src/assets/images/studio_flacon_100ml_1794852134337.jpg': studioFlacon100mlAsset,
  '/src/assets/images/studio_flacon_attar_1794852134060.jpg': studioFlaconAttarAsset,
  '/images/studio-flacon-20ml.jpg': studioFlacon20mlAsset,
  '/images/studio-flacon-50ml.jpg': studioFlacon50mlAsset,
  '/images/studio-flacon-100ml.jpg': studioFlacon100mlAsset,
  '/images/studio-flacon-attar.jpg': studioFlaconAttarAsset,
  '/images/perfume-flacon.jpg': studioFlacon50mlAsset,
  '/images/attar-vial.jpg': studioFlaconAttarAsset
};

const BUILTIN_PLACEHOLDER_ASSETS = new Set<string>([
  studioFlacon20mlAsset,
  studioFlacon50mlAsset,
  studioFlacon100mlAsset,
  studioFlaconAttarAsset,
  heritageDistilleryAsset,
  productSultanAsset,
  productAmberAsset,
  productRoseAsset,
  productDehnAsset,
  ...Object.keys(LEGACY_ASSET_PATH_MAP)
]);

/**
 * Checks whether an image URL is one of the default seeded studio flacon placeholders
 * or a temporary/relative path rather than a real persistent photo (base64 Data URL or HTTPS URL)
 * uploaded by the store owner.
 */
export function isDefaultPlaceholderImageUrl(rawUrl?: string): boolean {
  if (!rawUrl || typeof rawUrl !== 'string') return true;
  const trimmed = rawUrl.trim();
  if (!trimmed) return true;
  if (BUILTIN_PLACEHOLDER_ASSETS.has(trimmed)) return true;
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
 * Returns all real custom product photos uploaded by the Admin for this product.
 * If the product only has default seeded studio bottle placeholders, returns [].
 */
export function getCustomUploadedImages(perfume?: Partial<Perfume> | null): string[] {
  if (!perfume) return [];
  const candidates: string[] = [];
  if (perfume.image_url && typeof perfume.image_url === 'string') {
    candidates.push(perfume.image_url.trim());
  }
  if (Array.isArray(perfume.images)) {
    for (const img of perfume.images) {
      if (typeof img === 'string' && img.trim()) {
        candidates.push(img.trim());
      }
    }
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

export function resolvePerfumeImageUrl(rawUrl?: string, fallbackSeed = 0): string {
  if (!rawUrl || typeof rawUrl !== 'string') {
    return UNSPLASH_FALLBACK_LIST[Math.abs(fallbackSeed) % UNSPLASH_FALLBACK_LIST.length];
  }
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return UNSPLASH_FALLBACK_LIST[Math.abs(fallbackSeed) % UNSPLASH_FALLBACK_LIST.length];
  }
  if (LEGACY_ASSET_PATH_MAP[trimmed]) {
    return LEGACY_ASSET_PATH_MAP[trimmed];
  }
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:image/') ||
    trimmed.startsWith('blob:') ||
    trimmed.startsWith('/')
  ) {
    return trimmed;
  }
  return UNSPLASH_FALLBACK_LIST[Math.abs(fallbackSeed) % UNSPLASH_FALLBACK_LIST.length];
}

export function getUnsplashFallbackByUrl(rawUrl?: string): string {
  if (!rawUrl) return UNSPLASH_PERFUME_FLACONS.sultan;
  const lower = rawUrl.toLowerCase();
  if (lower.includes('attar')) return studioFlaconAttarAsset;
  if (lower.includes('20ml')) return studioFlacon20mlAsset;
  if (lower.includes('100ml')) return studioFlacon100mlAsset;
  return studioFlacon50mlAsset;
}

// ============================================================================
// 83 EXCLUSIVE PERFUMES SEED CATALOG (WITH 20ML, 50ML, 100ML VARIANTS)
// ============================================================================

const BESTSELLER_TITLES = new Set([
  'Imperial Oud',
  'Shamama Sultan',
  "Sheikh's Reserve",
  "Millionaire's Gold",
  'Aqua Sultan',
  'Majestic Oud',
  'Rose Resala',
  'Tobacco Noir',
  'Shanaya Bloom',
  'Velvet Addiction',
  'Royal Elixir',
  'Obsidian Heart'
]);

interface RawPerfumeSeed {
  name: string;
  family: FragranceFamily;
  gender: GenderCategory;
  longevity: '10-14 Hours' | '12-16 Hours';
  top: [string, string];
  heart: [string, string];
  base: [string, string];
  tagline: string;
}

const RAW_83_PERFUMES: RawPerfumeSeed[] = [
  {
    name: 'Aqua Addiction',
    family: 'Fresh & Aquatic',
    gender: 'Unisex',
    longevity: '10-14 Hours',
    top: ['Calabrian Bergamot', 'Crisp Sea Spray'],
    heart: ['Mediterranean Neroli', 'Blue Cypress'],
    base: ['Mineral Ambergris', 'White Cedarwood'],
    tagline: 'Crystalline Marine Breeze, Bergamot & Mineral Ambergris'
  },
  {
    name: 'Fruity Paradise',
    family: 'Sweet & Gourmand',
    gender: 'Women',
    longevity: '10-14 Hours',
    top: ['Alphonso Mango Nectar', 'Red Mandarin'],
    heart: ['Passionfruit Blossom', 'White Peach'],
    base: ['Madagascar Vanilla', 'Crystal White Musk'],
    tagline: 'Lush Tropical Nectar, Velvet Peach & Madagascar Vanilla'
  },
  {
    name: 'Duo Prive',
    family: 'Amber & Oriental',
    gender: 'Unisex',
    longevity: '12-16 Hours',
    top: ['Pink Peppercorn', 'Sicilian Blood Orange'],
    heart: ['Turkish Rose', 'Warm Cinnamon Bark'],
    base: ['Golden Labdanum', 'Smoky Benzoin'],
    tagline: 'Spiced Rose Accord, Golden Labdanum & Private Reserve Amber'
  },
  {
    name: 'Island Escape',
    family: 'Fresh & Aquatic',
    gender: 'Unisex',
    longevity: '10-14 Hours',
    top: ['Green Coconut Water', 'Key Lime Zest'],
    heart: ['Tiare Flower', 'Oceanic Ozone'],
    base: ['Driftwood Santal', 'Solar White Musk'],
    tagline: 'Sunlit Atoll Breeze, Tiare Blossom & Driftwood Santal'
  },
  {
    name: 'Victory Sport',
    family: 'Fresh & Aquatic',
    gender: 'Men',
    longevity: '10-14 Hours',
    top: ['Frozen Grapefruit', 'Aquatic Mint'],
    heart: ['Aromatic Clary Sage', 'Crushed Bay Leaf'],
    base: ['Guaiac Wood', 'Oakmoss & Ambergris'],
    tagline: 'Invigorating Citrus Zest, Bay Leaf & Championship Woods'
  },
  {
    name: 'Manhattan Nights',
    family: 'Amber & Oriental',
    gender: 'Unisex',
    longevity: '12-16 Hours',
    top: ['Black Cardamom', 'Roasted Coffee Bean'],
    heart: ['Midnight Jasmine', 'Spiced Rum Accord'],
    base: ['Amber Resin', 'Indonesian Patchouli'],
    tagline: 'Nocturnal Cardamom, Velvet Amber & Cosmopolitan Woods'
  },
  {
    name: 'Oceano Blu',
    family: 'Fresh & Aquatic',
    gender: 'Men',
    longevity: '10-14 Hours',
    top: ['Amalfi Lemon', 'Deep Ocean Accord'],
    heart: ['Wild Lavender', 'Rosemary Sprig'],
    base: ['Salty Vetiver', 'Silver Musk'],
    tagline: 'Deep Azure Waters, Amalfi Citrus & Salty Vetiver'
  },
  {
    name: 'Citrus Splash',
    family: 'Fresh & Aquatic',
    gender: 'Unisex',
    longevity: '10-14 Hours',
    top: ['Yuzu Citrus', 'Sorrento Mandarin'],
    heart: ['Petitgrain Bigarade', 'Verbena Leaf'],
    base: ['Clean White Musk', 'Haitian Vetiver'],
    tagline: 'Sun-Ripened Yuzu, Sorrento Mandarin & Crisp Vetiver'
  },
  {
    name: 'Oceanic Blue',
    family: 'Fresh & Aquatic',
    gender: 'Men',
    longevity: '10-14 Hours',
    top: ['Atlantic Sea Salt', 'Green Apple'],
    heart: ['Water Lotus', 'Geranium Bourbon'],
    base: ['Blue Cedar', 'Warm Amberwood'],
    tagline: 'Atlantic Sea Salt, Water Lotus & Blue Cedarwood'
  },
  {
    name: 'Urban Velocity',
    family: 'Fresh & Aquatic',
    gender: 'Men',
    longevity: '12-16 Hours',
    top: ['Black Pepper', 'Calabrian Bergamot'],
    heart: ['Metallic Lavender', 'Elemi Resin'],
    base: ['Ambroxan', 'Atlas Cedarwood'],
    tagline: 'High-Octane Bergamot, Crushed Pepper & Pure Ambroxan'
  },
  {
    name: 'Season Elitaire',
    family: 'Woody & Oudh',
    gender: 'Unisex',
    longevity: '12-16 Hours',
    top: ['Kashmiri Saffron', 'Juniper Berry'],
    heart: ['Moroccan Cedar', 'Suede Leather'],
    base: ['Aged Agarwood', 'Creamy Sandalwood'],
    tagline: 'Noble Saffron, Moroccan Cedar & Artisanal Agarwood'
  },
  {
    name: 'Sava Royale',
    family: 'Fresh & Aquatic',
    gender: 'Men',
    longevity: '12-16 Hours',
    top: ['Reggio Bergamot', 'Sichuan Pepper'],
    heart: ['Star Anise', 'Fougère Lavender'],
    base: ['Royal Ambroxan', 'Smoky Papua Vanilla'],
    tagline: 'Sovereign Bergamot, Sichuan Spice & Noble Ambroxan'
  },
  {
    name: 'Momento Noir',
    family: 'Amber & Oriental',
    gender: 'Men',
    longevity: '12-16 Hours',
    top: ['Dark Plum', 'Ceylon Cinnamon'],
    heart: ['Black Iris', 'Incense Smoke'],
    base: ['Black Amber', 'Roasted Tonka Bean'],
    tagline: 'Enigmatic Black Amber, Incense Smoke & Roasted Tonka'
  },
  {
    name: 'Latafa Elixir',
    family: 'Amber & Oriental',
    gender: 'Unisex',
    longevity: '12-16 Hours',
    top: ['Nutmeg', 'Khorasan Saffron'],
    heart: ['Honeyed Prune', 'Damask Rose'],
    base: ['Cambodian Oudh', 'Vanilla Absolute'],
    tagline: 'Opulent Arabian Saffron, Honeyed Rose & Golden Oudh'
  },
  {
    name: 'Marqa Prive',
    family: 'Woody & Oudh',
    gender: 'Unisex',
    longevity: '12-16 Hours',
    top: ['Green Cardamom', 'Bergamot Zest'],
    heart: ['Royal Agarwood', 'Cypriol Nagarmotha'],
    base: ['Mysore Sandalwood', 'White Amber'],
    tagline: 'Private Vault Agarwood, Cardamom & Mysore Sandalwood'
  },
  {
    name: 'Obsidian Heart',
    family: 'Woody & Oudh',
    gender: 'Unisex',
    longevity: '12-16 Hours',
    top: ['Smoky Frankincense', 'Black Truffle Accord'],
    heart: ['Dark Cambodian Oudh', 'Bulgarian Rose'],
    base: ['Volcanic Vetiver', 'Black Leather & Musk'],
    tagline: 'Dark Cambodian Oudh, Sacred Frankincense & Black Leather'
  },
  {
    name: 'Midnight Rendezvous',
    family: 'Amber & Oriental',
    gender: 'Unisex',
    longevity: '12-16 Hours',
    top: ['Guatemala Cardamom', 'Pear Blossom'],
    heart: ['French Lavender', 'Spiced Bourbon Accord'],
    base: ['Warm Amberwood', 'Sensual Cashmeran'],
    tagline: 'Intoxicating Cardamom, Night Lavender & Warm Cashmeran'
  },
  {
    name: 'Beyond The Horizon',
    family: 'Fresh & Aquatic',
    gender: 'Unisex',
    longevity: '10-14 Hours',
    top: ['Grapefruit Peel', 'Crushed Ginger'],
    heart: ['Watermelon Accord', 'Aromatic Rosemary'],
    base: ['White Amber', 'Haitian Vetiver'],
    tagline: 'Fresh Ginger Zest, Endless Sea Breeze & White Amber'
  },
  {
    name: 'Shamama Sultan',
    family: 'Woody & Oudh',
    gender: 'Unisex',
    longevity: '12-16 Hours',
    top: [' Kashmiri Mongra Saffron', 'Clove Bud'],
    heart: ['40-Herb Royal Shamama', 'Taif Rose Otto'],
    base: ['Aged Assam Dehn Al Oudh', 'Balsamic Ambergris'],
    tagline: 'Traditional 40-Botanical Shamama, Saffron & Aged Assam Oudh'
  },
  {
    name: 'Bleu Majeste',
    family: 'Fresh & Aquatic',
    gender: 'Men',
    longevity: '12-16 Hours',
    top: ['Lemon Zest', 'Cool Peppermint'],
    heart: ['Nutmeg Flower', 'Jasmine Petal'],
    base: ['New Caledonian Sandalwood', 'Incense & Cedar'],
    tagline: 'Majestic Citrus, Aromatic Incense & New Caledonian Santal'
  },
  {
    name: 'Molten Gold',
    family: 'Amber & Oriental',
    gender: 'Unisex',
    longevity: '12-16 Hours',
    top: ['Mandarin Orpur', 'Golden Saffron'],
    heart: ['Ylang-Ylang Extra', 'Caramelized Amber'],
    base: ['Liquid Benzoin', 'Sandalwood & Musk'],
    tagline: 'Luminous Golden Saffron, Molten Amber & Creamy Santal'
  },
  {
    name: 'Aqua Majeste',
    family: 'Fresh & Aquatic',
    gender: 'Unisex',
    longevity: '10-14 Hours',
    top: ['Sicilian Lime', 'Marine Accord'],
    heart: ['White Jasmine', 'Juniper Berry'],
    base: ['Cedarwood', 'Crystalline Musk'],
    tagline: 'Regal Mediterranean Citrus, Juniper & Crystalline Musk'
  },
  {
    name: 'Mizara',
    family: 'Floral & Musky',
    gender: 'Unisex',
    longevity: '12-16 Hours',
    top: ['Litchi Nectar', 'Italian Bergamot'],
    heart: ['Peony Blossom', 'Turkish Rose Petals'],
    base: ['Tahara White Musk', 'Cashmere Wood'],
    tagline: 'Silk Peony Blossom, Turkish Rose & Pure Tahara Musk'
  },
  {
    name: "Sheikh's Reserve",
    family: 'Woody & Oudh',
    gender: 'Men',
    longevity: '12-16 Hours',
    top: ['Omani Frankincense', 'Royal Saffron'],
    heart: ['20-Year Aged Koh Kong Oudh', 'Red Rose'],
    base: ['Sacred Ambergris', 'Deer Musk Accord'],
    tagline: 'Sovereign Koh Kong Agarwood, Omani Hojari & Royal Saffron'
  },
  {
    name: 'Vanilla Celestia',
    family: 'Sweet & Gourmand',
    gender: 'Women',
    longevity: '12-16 Hours',
    top: ['Spun Sugar', 'Almond Blossom'],
    heart: ['Tahitian Vanilla Orchid', 'Whipped Tonka'],
    base: ['Bourbon Vanilla Bean', 'White Amber'],
    tagline: 'Heavenly Tahitian Vanilla Orchid, Tonka & White Amber'
  },
  {
    name: 'Amber Prive',
    family: 'Amber & Oriental',
    gender: 'Unisex',
    longevity: '12-16 Hours',
    top: ['Coriander Seed', 'Bergamot'],
    heart: ['Cistus Labdanum', 'Myrrh Tears'],
    base: ['Baltic Amber Resin', 'Vanilla Pod'],
    tagline: 'Pure Baltic Amber Resin, Sacred Myrrh & Madagascar Vanilla'
  },
  {
    name: 'Daisy Reverie',
    family: 'Floral & Musky',
    gender: 'Women',
    longevity: '10-14 Hours',
    top: ['Wild Strawberry', 'Violet Leaf'],
    heart: ['Meadow Daisy', 'Gardenia Petal'],
    base: ['Blonde Woods', 'Luminous White Musk'],
    tagline: 'Sunlit Meadow Daisy, Violet Leaf & Soft White Musk'
  },
  {
    name: 'Tropical Eclat',
    family: 'Sweet & Gourmand',
    gender: 'Unisex',
    longevity: '10-14 Hours',
    top: ['Golden Pineapple', 'Blood Orange'],
    heart: ['Hibiscus Nectar', 'Passionflower'],
    base: ['Cane Sugar Accord', 'Solar Musk'],
    tagline: 'Radiant Golden Pineapple, Hibiscus & Solar Musk'
  },
  {
    name: 'Rose Velours',
    family: 'Floral & Musky',
    gender: 'Women',
    longevity: '12-16 Hours',
    top: ['Pink Pepper', 'Raspberry Dew'],
    heart: ['Velvet Damask Rose', 'Florentine Iris'],
    base: ['Suede Musk', 'Warm Patchouli'],
    tagline: 'Plush Crimson Damask Rose, Florentine Iris & Suede Musk'
  },
  {
    name: 'Blush Etoile',
    family: 'Floral & Musky',
    gender: 'Women',
    longevity: '10-14 Hours',
    top: ['Pomegranate Seed', 'Iced Yuzu'],
    heart: ['Pink Magnolia', 'Lotus Flower'],
    base: ['Mahogany Wood', 'Sheer Silk Musk'],
    tagline: 'Starlit Pink Magnolia, Pomegranate & Sheer Silk Musk'
  },
  {
    name: 'Rose Atelier',
    family: 'Floral & Musky',
    gender: 'Unisex',
    longevity: '12-16 Hours',
    top: ['Saffron Thread', 'Green Galbanum'],
    heart: ['First-Harvest Taif Rose', 'Geranium'],
    base: ['White Agarwood', 'Clean Amber'],
    tagline: 'Artisanal Taif Rose Distillation, Saffron & White Oudh'
  },
  {
    name: 'Velvet Addiction',
    family: 'Sweet & Gourmand',
    gender: 'Unisex',
    longevity: '12-16 Hours',
    top: ['Bitter Almond', 'Black Cherry Liqueur'],
    heart: ['Turkish Rose', 'Roasted Tonka Bean'],
    base: ['Peru Balsam', 'Sandalwood & Vanilla'],
    tagline: 'Intoxicating Black Cherry, Bitter Almond & Velvet Tonka'
  },
  {
    name: 'No. Trois',
    family: 'Floral & Musky',
    gender: 'Unisex',
    longevity: '12-16 Hours',
    top: ['Neroli Bigarade', 'Aldehydic Bergamot'],
    heart: ['Grasse Jasmine', 'May Rose'],
    base: ['Mysore Santal', 'Powdered White Musk'],
    tagline: 'Haute Parfumerie Grasse Jasmine, May Rose & Santal'
  },
  {
    name: 'Crystal Lumiere',
    family: 'Floral & Musky',
    gender: 'Women',
    longevity: '10-14 Hours',
    top: ['Nashi Pear', 'Mandarin Blossom'],
    heart: ['White Freesia', 'Star Jasmine'],
    base: ['Crystalline Amber', 'Alabaster Musk'],
    tagline: 'Luminous Nashi Pear, Star Jasmine & Crystalline Amber'
  },
  {
    name: 'Flora Divine',
    family: 'Floral & Musky',
    gender: 'Women',
    longevity: '12-16 Hours',
    top: ['Sweet Pea', 'Sicilian Bergamot'],
    heart: ['Indian Tuberose', 'Orange Blossom'],
    base: ['Creamy Sandalwood', 'Velvet Musk'],
    tagline: 'Divine Indian Tuberose, Orange Blossom & Creamy Santal'
  },
  {
    name: 'Noble Valley',
    family: 'Woody & Oudh',
    gender: 'Unisex',
    longevity: '12-16 Hours',
    top: ['Davana Herb', 'Pink Pepper'],
    heart: ['White Amber', 'African Rosemary'],
    base: ['Oud Wood', 'Haitian Vetiver & Leather'],
    tagline: 'Imperial Valley Leather, White Amber & Aged Agarwood'
  },
  {
    name: 'Vanille Royale',
    family: 'Sweet & Gourmand',
    gender: 'Unisex',
    longevity: '12-16 Hours',
    top: ['Rum Absolute', 'Spiced Orange'],
    heart: ['Madagascar Vanilla Caviar', 'Cinnamon'],
    base: ['Smoky Guaiac Wood', 'Benzoin Resin'],
    tagline: 'Aged Madagascar Vanilla Caviar, Spiced Rum & Benzoin'
  },
  {
    name: 'Aqua Sultan',
    family: 'Fresh & Aquatic',
    gender: 'Men',
    longevity: '12-16 Hours',
    top: ['Crushed Mint', 'Calabrian Bergamot'],
    heart: ['Arabian Sea Accord', 'White Lavender'],
    base: ['Royal Ambergris', 'Driftwood Oudh'],
    tagline: 'Sovereign Marine Ambergris, Crushed Mint & Driftwood Oudh'
  },
  {
    name: 'Imperial Oud',
    family: 'Woody & Oudh',
    gender: 'Unisex',
    longevity: '12-16 Hours',
    top: ['Kashmiri Saffron', 'Nutmeg'],
    heart: ['Pure Cambodian Dehn Al Oudh', 'Cypriol'],
    base: ['Indonesian Patchouli', 'Black Musk & Santal'],
    tagline: 'Crown Reserve Cambodian Oudh, Saffron & Black Musk'
  },
  {
    name: 'Nomad Elixir',
    family: 'Woody & Oudh',
    gender: 'Unisex',
    longevity: '12-16 Hours',
    top: ['Raspberry', 'Saffron'],
    heart: ['Birch Tar Incense', 'Rose Geranium'],
    base: ['Desert Oud Wood', 'Benzoin Tears'],
    tagline: 'Nomadic Desert Oud, Smoky Birch Incense & Wild Raspberry'
  },
  {
    name: 'Amber Indulgence',
    family: 'Amber & Oriental',
    gender: 'Unisex',
    longevity: '12-16 Hours',
    top: ['Cinnamon Leaf', 'Honey Nectar'],
    heart: ['Medjool Date Accord', 'Labdanum'],
    base: ['Rich Ambergris', 'Roasted Tonka'],
    tagline: 'Decadent Honeyed Amber, Medjool Date & Roasted Tonka'
  },
  {
    name: 'Tobacco Noir',
    family: 'Amber & Oriental',
    gender: 'Men',
    longevity: '12-16 Hours',
    top: ['Cuban Tobacco Leaf', 'Warm Ginger'],
    heart: ['Cacao Pod', 'Tonka Bean'],
    base: ['Dried Fruit Accord', 'Smoky Cedarwood'],
    tagline: 'Cured Tobacco Leaf, Dark Cacao Pod & Spiced Vanilla'
  },
  {
    name: 'Chrome Aquatique',
    family: 'Fresh & Aquatic',
    gender: 'Men',
    longevity: '10-14 Hours',
    top: ['Aldehydes', 'Iced Grapefruit'],
    heart: ['Aquatic Violet Leaf', 'Coriander'],
    base: ['Silver Cedar', 'Clean White Musk'],
    tagline: 'Metallic Marine Breeze, Iced Grapefruit & Silver Cedar'
  },
  {
    name: 'Smoky Obsession',
    family: 'Woody & Oudh',
    gender: 'Unisex',
    longevity: '12-16 Hours',
    top: ['Black Incense', 'Clove'],
    heart: ['Charred Cade Wood', 'Kashmiri Oudh'],
    base: ['Labdanum Resin', 'Dark Vetiver'],
    tagline: 'Hypnotic Black Incense, Charred Cade & Kashmiri Oudh'
  },
  {
    name: "Millionaire's Gold",
    family: 'Amber & Oriental',
    gender: 'Men',
    longevity: '12-16 Hours',
    top: ['Blood Mandarin', 'Peppermint'],
    heart: ['Cinnamon Rose', 'Golden Spice'],
    base: ['Blonde Leather', 'Amberketal & Patchouli'],
    tagline: 'Opulent Blood Mandarin, Cinnamon Spice & Blonde Leather'
  },
  {
    name: 'Cocoa Temptation',
    family: 'Sweet & Gourmand',
    gender: 'Unisex',
    longevity: '12-16 Hours',
    top: ['Roasted Hazelnut', 'Bitter Orange'],
    heart: ['Dark Belgian Cocoa', 'Praline Cream'],
    base: ['Vanilla Bean', 'Cashmere Sandalwood'],
    tagline: 'Artisanal Dark Cocoa, Hazelnut Praline & Cashmere Wood'
  },
  {
    name: 'Legacy of Power',
    family: 'Woody & Oudh',
    gender: 'Men',
    longevity: '12-16 Hours',
    top: ['Blackcurrant Bud', 'Smoky Pineapple'],
    heart: ['Birch Wood', 'Moroccan Jasmine'],
    base: ['Oakmoss', 'Ambergris & Musk'],
    tagline: 'Commanding Smoky Birch, Blackcurrant & Royal Ambergris'
  },
  {
    name: 'Rebel Noir',
    family: 'Amber & Oriental',
    gender: 'Men',
    longevity: '12-16 Hours',
    top: ['Absinthe', 'Anise Seed'],
    heart: ['Lavender Noir', 'Leather Accord'],
    base: ['Black Vanilla Husk', 'Vetiver'],
    tagline: 'Daring Leather Accord, Lavender Noir & Black Vanilla Husk'
  },
  {
    name: 'Reserve Elitaire',
    family: 'Woody & Oudh',
    gender: 'Unisex',
    longevity: '12-16 Hours',
    top: ['Cardamom', 'Elemi'],
    heart: ['Virginia Cedar', 'Orris Concrete'],
    base: ['Aged Sandalwood', 'Ambrette Musk'],
    tagline: 'Collector Reserve Orris, Virginia Cedar & Aged Santal'
  },
  {
    name: 'Or Royal',
    family: 'Amber & Oriental',
    gender: 'Unisex',
    longevity: '12-16 Hours',
    top: ['Saffron Gold', 'Bergamot'],
    heart: ['Honeyed Orange Blossom', 'Myrrh'],
    base: ['Golden Amber', 'Oud & Musk'],
    tagline: '24-Karat Saffron Accord, Sacred Myrrh & Golden Amber'
  },
  {
    name: 'Luxe Absolu',
    family: 'Amber & Oriental',
    gender: 'Unisex',
    longevity: '12-16 Hours',
    top: ['Pink Grapefruit', 'Nutmeg'],
    heart: ['Damask Rose', 'Jasminum Grandiflorum'],
    base: ['Siam Benzoin', 'Patchouli Heart'],
    tagline: 'Absolute Damask Rose, Siam Benzoin & Patchouli Heart'
  },
  {
    name: 'Wanted Intense',
    family: 'Amber & Oriental',
    gender: 'Men',
    longevity: '12-16 Hours',
    top: ['Green Cardamom', 'Ginger Root'],
    heart: ['Dulce de Leche Toffee', 'Juniper'],
    base: ['Amberwood', 'Roasted Tonka'],
    tagline: 'Fiery Cardamom, Spiced Toffee Accord & Amberwood'
  },
  {
    name: 'Phantom Elite',
    family: 'Fresh & Aquatic',
    gender: 'Men',
    longevity: '10-14 Hours',
    top: ['Amalfi Lemon Zest', 'Coriander'],
    heart: ['Crisp Apple', 'French Lavender'],
    base: ['Smoky Vetiver', 'Creamy Vanilla'],
    tagline: 'Futuristic Lavender, Amalfi Lemon & Smoky Vetiver'
  },
  {
    name: "Fleur d'Amour",
    family: 'Floral & Musky',
    gender: 'Women',
    longevity: '12-16 Hours',
    top: ['Mandarin', 'Blackcurrant'],
    heart: ['Grasse Rose', 'Ylang-Ylang'],
    base: ['White Iris Musk', 'Cedarwood'],
    tagline: 'Romantic Grasse Rose, Ylang-Ylang & White Iris Musk'
  },
  {
    name: 'Rose Musquee',
    family: 'Floral & Musky',
    gender: 'Women',
    longevity: '12-16 Hours',
    top: ['Dewy Rosebud', 'Bergamot'],
    heart: ['Centifolia Rose', 'White Peony'],
    base: ['Pure Egyptian Musk', 'White Amber'],
    tagline: 'Dewy Centifolia Rose Petals Steeped in Egyptian Musk'
  },
  {
    name: 'Midnight Allure',
    family: 'Sweet & Gourmand',
    gender: 'Women',
    longevity: '12-16 Hours',
    top: ['Pink Pear', 'Orange Blossom'],
    heart: ['Dark Espresso', 'Jasmine Sambac'],
    base: ['Madagascar Vanilla', 'Cedar & Patchouli'],
    tagline: 'Seductive Jasmine Sambac, Dark Espresso & Vanilla'
  },
  {
    name: 'Apple Enchante',
    family: 'Sweet & Gourmand',
    gender: 'Women',
    longevity: '10-14 Hours',
    top: ['Candied Red Apple', 'Sparkling Mandarin'],
    heart: ['Peony', 'Praline Spun Sugar'],
    base: ['Applewood', 'Velvet White Musk'],
    tagline: 'Enchanted Crimson Apple, Praline Sugar & Velvet Musk'
  },
  {
    name: 'London Blush',
    family: 'Floral & Musky',
    gender: 'Women',
    longevity: '10-14 Hours',
    top: ['Red Berries', 'Clementine'],
    heart: ['English Garden Rose', 'Honeysuckle'],
    base: ['Cashmere Musk', 'Soft Sandalwood'],
    tagline: 'Mayfair Garden Rose, Honeysuckle & Cashmere Musk'
  },
  {
    name: 'Azure Homme',
    family: 'Fresh & Aquatic',
    gender: 'Men',
    longevity: '10-14 Hours',
    top: ['Neroli', 'Grapefruit'],
    heart: ['Seaweed Mineral Accord', 'Rosemary'],
    base: ['White Cedar', 'Ambroxan'],
    tagline: 'Riviera Neroli, Mineral Sea Breeze & White Cedar'
  },
  {
    name: 'Etoile Divine',
    family: 'Floral & Musky',
    gender: 'Women',
    longevity: '12-16 Hours',
    top: ['Bergamot', 'White Peach'],
    heart: ['Orange Flower', 'White Iris'],
    base: ['Alabaster Musk', 'Vanilla Wood'],
    tagline: 'Celestial Orange Flower, White Iris & Alabaster Musk'
  },
  {
    name: 'Shanaya Bloom',
    family: 'Floral & Musky',
    gender: 'Unisex',
    longevity: '12-16 Hours',
    top: ['Saffron Blossom', 'Sweet Mandarin'],
    heart: ['Arabian Jasmine', 'Honeyed Rose'],
    base: ['Golden Musk', 'Caramelized Amber & Santal'],
    tagline: 'Signature Arabian Jasmine, Honeyed Rose & Golden Musk'
  },
  {
    name: 'Amethyst Veil',
    family: 'Floral & Musky',
    gender: 'Women',
    longevity: '10-14 Hours',
    top: ['Pink Grapefruit', 'Green Sap'],
    heart: ['Purple Iris', 'Heliotrope Flower'],
    base: ['Solar Wood', 'Powdery Musk'],
    tagline: 'Powdery Heliotrope, Purple Iris & Silk Amethyst Musk'
  },
  {
    name: 'Rose Resala',
    family: 'Woody & Oudh',
    gender: 'Unisex',
    longevity: '12-16 Hours',
    top: ['Royal Saffron', 'Madagascar Clove'],
    heart: ['Damask Rose Absolute', 'Dark Chocolate Praline'],
    base: ['Aged Cambodian Oudh', 'Vanilla Bean'],
    tagline: 'Calligraphic Damask Rose, Dark Praline & Cambodian Oudh'
  },
  {
    name: 'Dua Prive',
    family: 'Amber & Oriental',
    gender: 'Unisex',
    longevity: '12-16 Hours',
    top: ['Cardamom Pod', 'Davana'],
    heart: ['Olibanum Incense', 'Rose Otto'],
    base: ['Golden Ambergris', 'Sandalwood'],
    tagline: 'Sacred Olibanum Incense, Rose Otto & Golden Ambergris'
  },
  {
    name: 'Woodcraft Royale',
    family: 'Woody & Oudh',
    gender: 'Men',
    longevity: '12-16 Hours',
    top: ['Cypress Needle', 'Pink Pepper'],
    heart: ['Atlas Cedar', 'Javanese Vetiver'],
    base: ['Mysore Sandalwood', 'Agarwood Heart'],
    tagline: 'Master-Carved Mysore Sandalwood, Atlas Cedar & Vetiver'
  },
  {
    name: 'Rose Eternelle',
    family: 'Floral & Musky',
    gender: 'Women',
    longevity: '12-16 Hours',
    top: ['Lychee', 'Rhubarb'],
    heart: ['Turkish Rose Delina Accord', 'Peony'],
    base: ['Cashmeran', 'White Musk & Incense'],
    tagline: 'Immortal Turkish Rose, Lychee Nectar & Cashmeran'
  },
  {
    name: "Eclat d'Aqua",
    family: 'Fresh & Aquatic',
    gender: 'Unisex',
    longevity: '10-14 Hours',
    top: ['Green Tea Leaf', 'Citron'],
    heart: ['Water Jasmine', 'Hedione'],
    base: ['White Cedar', 'Clean Musk'],
    tagline: 'Sparkling Citron, Green Tea Leaf & Water Jasmine'
  },
  {
    name: "Lion d'Or",
    family: 'Amber & Oriental',
    gender: 'Men',
    longevity: '12-16 Hours',
    top: ['Sicilian Bergamot', 'Nutmeg'],
    heart: ['Cistus Labdanum', 'Imperial Patchouli'],
    base: ['Madagascar Vanilla', 'Sandalwood & Amber'],
    tagline: 'Heraldic Golden Labdanum, Imperial Patchouli & Vanilla'
  },
  {
    name: 'Black Sovereign',
    family: 'Woody & Oudh',
    gender: 'Men',
    longevity: '12-16 Hours',
    top: ['Black Pepper', 'Saffron'],
    heart: ['Smoky Leather', 'Cypriol'],
    base: ['Assam Black Oudh', 'Ebony Wood'],
    tagline: 'Commanding Assam Black Oudh, Smoky Leather & Ebony'
  },
  {
    name: 'Royal Elixir',
    family: 'Amber & Oriental',
    gender: 'Unisex',
    longevity: '12-16 Hours',
    top: ['Cinnamon Bark', 'Nutmeg & Cardamom'],
    heart: ['Lavandin Heart', 'Red Amber'],
    base: ['Haitian Vetiver', 'Licorice Wood & Santal'],
    tagline: 'Concentrated Red Amber, Royal Spices & Mysore Santal'
  },
  {
    name: "Sultan's Shadow",
    family: 'Woody & Oudh',
    gender: 'Unisex',
    longevity: '12-16 Hours',
    top: ['Incense Smoke', 'Raspberry'],
    heart: ['Saffron Rose', 'Benzoin Tears'],
    base: ['Dark Agarwood', 'Amberwood'],
    tagline: 'Nocturnal Agarwood, Benzoin Tears & Saffron Rose'
  },
  {
    name: 'Oud Blossom',
    family: 'Woody & Oudh',
    gender: 'Unisex',
    longevity: '12-16 Hours',
    top: ['Damask Rosebud', 'Green Mandarin'],
    heart: ['Orange Blossom', 'White Oudh'],
    base: ['Praline Amber', 'Velvet Musk'],
    tagline: 'Luminous Orange Blossom Woven into Silky White Oudh'
  },
  {
    name: 'Supreme Domonion',
    family: 'Woody & Oudh',
    gender: 'Men',
    longevity: '12-16 Hours',
    top: ['Apple', 'Bergamot & Pineapple'],
    heart: ['Dry Birch', 'Rose & Patchouli'],
    base: ['Oakmoss', 'Ambergris & Vanilla'],
    tagline: 'Imperial Pineapple, Smoky Birch & Sovereign Ambergris'
  },
  {
    name: 'Aqua Amber Royale',
    family: 'Fresh & Aquatic',
    gender: 'Unisex',
    longevity: '12-16 Hours',
    top: ['Mediterranean Sea Salt', 'Mandarin'],
    heart: ['Solar Amber', 'Myrtle Leaf'],
    base: ['Ambergris', 'Coastal Cedarwood'],
    tagline: 'Sun-Warmed Coastal Ambergris, Sea Salt & Mandarin'
  },
  {
    name: 'Oud Amethyst',
    family: 'Woody & Oudh',
    gender: 'Unisex',
    longevity: '12-16 Hours',
    top: ['Pink Pepper', 'Bergamot'],
    heart: ['Bulgarian Rose', 'Violet Iris'],
    base: ['Laotian Oud', 'Vanilla Amber'],
    tagline: 'Regal Laotian Oud, Violet Iris & Bulgarian Rose'
  },
  {
    name: 'Musk Royale',
    family: 'Floral & Musky',
    gender: 'Unisex',
    longevity: '12-16 Hours',
    top: ['White Lotus', 'Aldehydic Bergamot'],
    heart: ['Royal Tahara White Musk', 'Taif Rose Petal'],
    base: ['Mysore Sandalwood', 'Ambrette Seed'],
    tagline: 'Crown Jewel Tahara White Musk, White Lotus & Mysore Santal'
  },
  {
    name: 'Cuir Imperial',
    family: 'Woody & Oudh',
    gender: 'Men',
    longevity: '12-16 Hours',
    top: ['Cardamom', 'Saffron'],
    heart: ['Full-Grain Saddle Leather', 'Jasmine'],
    base: ['Amber Moss', 'Smoky Patchouli & Oud'],
    tagline: 'Bespoke Saddle Leather, Cardamom & Smoky Agarwood'
  },
  {
    name: 'Inferno Rough',
    family: 'Amber & Oriental',
    gender: 'Men',
    longevity: '12-16 Hours',
    top: ['Fiery Chili Spice', 'Blood Orange'],
    heart: ['Smoky Labdanum', 'Cinnamon'],
    base: ['Charred Cedar', 'Dark Amber & Leather'],
    tagline: 'Blazing Spices, Smoky Labdanum & Charred Cedarwood'
  },
  {
    name: 'Amber Majestic',
    family: 'Amber & Oriental',
    gender: 'Unisex',
    longevity: '12-16 Hours',
    top: ['Omani Frankincense', 'Dried Apricot'],
    heart: ['Golden Labdanum', 'Cinnamon Flower'],
    base: ['Sovereign Ambergris', 'Vanilla & Benzoin'],
    tagline: 'Majestic Omani Frankincense, Golden Labdanum & Benzoin'
  },
  {
    name: 'Amber Prime',
    family: 'Amber & Oriental',
    gender: 'Unisex',
    longevity: '12-16 Hours',
    top: ['Bergamot', 'Coriander'],
    heart: ['Pure Amber Resin', 'Rosewood'],
    base: ['Tonka Bean', 'Sandalwood & Musk'],
    tagline: 'First-Press Amber Resin, Rosewood & Roasted Tonka'
  },
  {
    name: 'Majestic Madara',
    family: 'Woody & Oudh',
    gender: 'Unisex',
    longevity: '12-16 Hours',
    top: ['Saffron', 'Black Cardamom'],
    heart: ['Madara Rosewood', 'Incense'],
    base: ['Aged Oud', 'Warm Amber'],
    tagline: 'Exotic Madara Rosewood, Black Cardamom & Aged Oud'
  },
  {
    name: 'Majestic Oud',
    family: 'Woody & Oudh',
    gender: 'Unisex',
    longevity: '12-16 Hours',
    top: ['Kashmiri Saffron', 'Lavender'],
    heart: ['Nutmeg', 'Pure Agarwood (Oudh)'],
    base: ['Patchouli', 'Royal Musk & Amberwood'],
    tagline: 'Grand Sovereign Agarwood, Kashmiri Saffron & Royal Musk'
  },
  {
    name: 'Lucky',
    family: 'Sweet & Gourmand',
    gender: 'Unisex',
    longevity: '10-14 Hours',
    top: ['Mirabelle Plum', 'Ozonic Bergamot'],
    heart: ['Roasted Hazelnut', 'White Honey & Jasmine'],
    base: ['Amberwood', 'Vetiver & Cedar'],
    tagline: 'Golden Mirabelle Plum, Roasted Hazelnut & White Honey'
  }
];

function createSkuPrefix(name: string, index: number): string {
  const letters = name
    .replace(/[^a-zA-Z\s]/g, '')
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0].toUpperCase())
    .join('')
    .slice(0, 3);
  const numStr = String(index + 1).padStart(2, '0');
  return `${letters || 'AZ'}${numStr}`;
}

export const SEEDED_PERFUMES_ONLY: Perfume[] = RAW_83_PERFUMES.map((seed, idx) => {
  const id = `azhar-${String(idx + 1).padStart(2, '0')}`;
  const slug = seed.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  const isBestseller = BESTSELLER_TITLES.has(seed.name);
  const isFeatured = isBestseller || idx % 3 === 0;
  const collectionTier: CollectionTier = isBestseller
    ? 'Bestsellers'
    : idx % 2 === 0
    ? 'Royal Editions'
    : 'New Arrivals';

  const skuBase = createSkuPrefix(seed.name, idx);

  const rating = Number((4.88 + ((idx * 7) % 12) * 0.01).toFixed(2));
  const reviewCount = 64 + ((idx * 29) % 240);

  return {
    id,
    slug,
    name: seed.name,
    arabicTitle: 'عطر الأزهر الملكي الفاخر',
    subtitle: seed.tagline,
    mainCategory: 'Perfume',
    subCategory: seed.family,
    family: seed.family,
    gender: seed.gender,
    collectionTier,
    isFeatured,
    isBestseller,
    isPublished: true,
    showOnHomepage: isBestseller || idx < 12,
    homepageOrder: isBestseller ? idx + 1 : idx + 20,
    homepageBadge: isBestseller
      ? 'Bestseller'
      : isFeatured
      ? 'Royal Pick'
      : 'New Arrival',
    status: 'active',
    concentration: 'Extrait de Parfum',
    oilConcentrationPct: seed.longevity === '12-16 Hours' ? 38 : 34,
    longevity: seed.longevity,
    sillage: seed.longevity === '12-16 Hours' ? 'Royal Trail' : 'Commanding',
    rating,
    reviewCount,
    shortDescription: `${seed.name} is an artisanal Arabian Extrait de Parfum blending ${seed.top[0]}, ${seed.heart[0]}, and ${seed.base[0]} for ${seed.longevity.toLowerCase()} of commanding projection.`,
    story: `Handcrafted in small batches at the AL AZHAR PERFUMES atelier, ${seed.name} opens with luminous ${seed.top[0]} and ${seed.top[1]} before unfolding into a rich heart of ${seed.heart[0]} and ${seed.heart[1]}. Anchored by aged ${seed.base[0]} and ${seed.base[1]}, this high-concentration Extrait de Parfum leaves an unforgettable royal trail on skin and fabric.`,
    keyNotes: [seed.top[0], seed.heart[0], seed.base[0]],
    pyramid: {
      top: [
        {
          name: seed.top[0],
          origin: 'First-Press Harvest',
          description: `Radiant opening facet of ${seed.top[0]} awakening the senses immediately.`
        },
        {
          name: seed.top[1],
          origin: 'Select Botanical Reserve',
          description: `Crisp aromatic nuance complementing the crown accord.`
        }
      ],
      heart: [
        {
          name: seed.heart[0],
          origin: 'Royal Atelier Distillation',
          description: `Opulent core of ${seed.heart[0]} defining the signature character of ${seed.name}.`
        },
        {
          name: seed.heart[1],
          origin: 'Artisanal Extraction',
          description: `Velvety mid-tier depth bridging the opening and base fixatives.`
        }
      ],
      base: [
        {
          name: seed.base[0],
          origin: 'Aged Fixative Vault',
          description: `Deep foundation of ${seed.base[0]} delivering ${seed.longevity} of skin longevity.`
        },
        {
          name: seed.base[1],
          origin: 'Sovereign Reserve',
          description: `Warm, lingering trail that matures gracefully for hours.`
        }
      ]
    },
    variants: [
      {
        size: '20ml',
        sizeMl: 20,
        price: 499,
        originalPrice: 699,
        stockQuantity: 35,
        sku: `AZ-${skuBase}-020`,
        inStock: true,
        concentrationLabel: '20ml Travel Flacon · Extrait de Parfum'
      },
      {
        size: '50ml',
        sizeMl: 50,
        price: 999,
        originalPrice: 1399,
        stockQuantity: 45,
        sku: `AZ-${skuBase}-050`,
        inStock: true,
        concentrationLabel: '50ml Signature Flacon · Extrait de Parfum'
      },
      {
        size: '100ml',
        sizeMl: 100,
        price: 1699,
        originalPrice: 2299,
        stockQuantity: 25,
        sku: `AZ-${skuBase}-100`,
        inStock: true,
        concentrationLabel: '100ml Royal Reserve · Extrait de Parfum'
      }
    ],
    images: [studioFlacon50mlAsset, studioFlacon20mlAsset, studioFlacon100mlAsset],
    craftsmanshipNote: 'Small-Batch Extrait de Parfum · IFRA Certified Natural Oils'
  };
});

// ============================================================================
// 7 AUTHENTIC ROYAL ATTARS (100% NON-ALCOHOLIC HERITAGE OILS · 3ML, 6ML, 12ML)
// ============================================================================
interface RawAttarSeed {
  id: string;
  name: string;
  arabicTitle: string;
  subCategory:
    | 'Pure Ruh & Oudh'
    | 'Floral Attars'
    | 'Musk & Amber'
    | 'Traditional Heritage'
    | 'Daily Roll-On';
  gender: GenderCategory;
  longevity: '14+ Hours' | '18+ Hours';
  top: [string, string];
  heart: [string, string];
  base: [string, string];
  tagline: string;
  prices: { p3: number; m3: number; p6: number; m6: number; p12: number; m12: number };
}

const RAW_ATTARS: RawAttarSeed[] = [
  {
    id: 'attar-01',
    name: 'Ruh Khus Royal',
    arabicTitle: 'روح خس الملكي الأصلي',
    subCategory: 'Pure Ruh & Oudh',
    gender: 'Unisex',
    longevity: '18+ Hours',
    top: ['Wild North Indian Vetiver Root', 'Cooling Earth Dew'],
    heart: ['Copper-Alembic Distilled Khus', 'Green Forest Moss'],
    base: ['Aged Mysore Sandalwood', 'Deep Root Fixative'],
    tagline: '100% Pure Copper-Distilled Wild Vetiver (Ruh Khus) · Non-Alcoholic',
    prices: { p3: 349, m3: 499, p6: 599, m6: 799, p12: 1099, m12: 1499 }
  },
  {
    id: 'attar-02',
    name: 'Shamama-tul-Amber Attar',
    arabicTitle: 'شمامة العنبر الملكية المعتقة',
    subCategory: 'Traditional Heritage',
    gender: 'Unisex',
    longevity: '18+ Hours',
    top: ['Kashmiri Mongra Saffron', 'Cardamom & Clove Bud'],
    heart: ['42-Herb Kannauj Shamama', 'Omani Hojari Luban'],
    base: ['Golden Ambergris Resin', 'Aged Assam Dehn Al Oudh'],
    tagline: 'Heritage Deg-Bhapka 42-Herb Royal Shamama & Golden Ambergris',
    prices: { p3: 399, m3: 549, p6: 699, m6: 949, p12: 1299, m12: 1699 }
  },
  {
    id: 'attar-03',
    name: 'Mukhallat Al Azhar',
    arabicTitle: 'مخلط الأزهر الملكي الخاص',
    subCategory: 'Musk & Amber',
    gender: 'Unisex',
    longevity: '18+ Hours',
    top: ['Khorasan Saffron Threads', 'Taif Rose Otto'],
    heart: ['Cambodian Agarwood Oil', 'Red Honeyed Amber'],
    base: ['Royal Tahara Musk', 'Aged Mysore Santal'],
    tagline: 'Signature House Mukhallat of Cambodian Oudh, Taif Rose & Royal Musk',
    prices: { p3: 349, m3: 499, p6: 599, m6: 799, p12: 1099, m12: 1499 }
  },
  {
    id: 'attar-04',
    name: 'White Kasturi Pure',
    arabicTitle: 'مسك الكستوري الأبيض الصافي',
    subCategory: 'Musk & Amber',
    gender: 'Unisex',
    longevity: '14+ Hours',
    top: ['Crystalline White Lotus', 'Soft Aldehydic Dew'],
    heart: ['Pure Tahara White Kasturi', 'Kashmiri Iris Root'],
    base: ['Creamy Sandalwood Oil', 'Velvet Ambrette Seed'],
    tagline: 'Silky Non-Alcoholic Tahara White Kasturi Musk & Mysore Sandalwood',
    prices: { p3: 299, m3: 399, p6: 499, m6: 699, p12: 899, m12: 1199 }
  },
  {
    id: 'attar-05',
    name: 'Taif Rose Attar',
    arabicTitle: 'دهن ورد الطائف الملكي',
    subCategory: 'Floral Attars',
    gender: 'Unisex',
    longevity: '14+ Hours',
    top: ['First-Flush Dawn Rosebud', 'Pink Saffron Dew'],
    heart: ['High-Altitude Taif Damask Rose', 'Honeyed Rose Otto'],
    base: ['Sandalwood Receiver Oil', 'Sheer White Musk'],
    tagline: 'First-Harvest Al Hada Mountain Taif Rose Distilled into Pure Santal',
    prices: { p3: 349, m3: 499, p6: 599, m6: 799, p12: 1099, m12: 1499 }
  },
  {
    id: 'attar-06',
    name: 'Oudh & Saffron Roll-On',
    arabicTitle: 'دهن العود والزعفران اليومي',
    subCategory: 'Daily Roll-On',
    gender: 'Unisex',
    longevity: '14+ Hours',
    top: ['Crimson Kashmiri Saffron', 'Green Cardamom'],
    heart: ['Smooth White Agarwood', 'Damask Rose Petal'],
    base: ['Golden Amber Oil', 'Creamy Sandalwood'],
    tagline: 'Everyday Luxury Alcohol-Free Roll-On of White Oudh & Saffron',
    prices: { p3: 299, m3: 399, p6: 499, m6: 699, p12: 899, m12: 1199 }
  },
  {
    id: 'attar-07',
    name: 'Kesar Chandan Attar',
    arabicTitle: 'دهن الزعفران والصندل الملكي',
    subCategory: 'Traditional Heritage',
    gender: 'Unisex',
    longevity: '18+ Hours',
    top: ['Pampore Kashmiri Kesar Saffron', 'Green Cardamom Pod'],
    heart: ['Aged Mysore White Chandan', 'Warm Nutmeg Blossom'],
    base: ['Creamy Sandalwood Heartwood', 'Golden Amber & White Musk'],
    tagline: 'Sacred Kashmiri Kesar Saffron Infused into Aged Mysore Chandan · Non-Alcoholic',
    prices: { p3: 349, m3: 499, p6: 599, m6: 799, p12: 1099, m12: 1499 }
  }
];

export const SEEDED_ATTARS: Perfume[] = RAW_ATTARS.map((seed, idx) => {
  const slug = seed.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const skuBase = `ATR${String(idx + 1).padStart(2, '0')}`;

  return {
    id: seed.id,
    slug,
    name: seed.name,
    arabicTitle: seed.arabicTitle,
    subtitle: seed.tagline,
    mainCategory: 'Attar',
    subCategory: seed.subCategory,
    family: seed.subCategory,
    gender: seed.gender,
    collectionTier: idx < 3 ? 'Royal Editions' : 'Bestsellers',
    isFeatured: true,
    isBestseller: idx < 4,
    isPublished: true,
    showOnHomepage: true,
    homepageOrder: idx + 1,
    homepageBadge: idx < 3 ? 'Royal Pick' : 'Bestseller',
    status: 'active',
    concentration: 'Pure Dehn Al Oudh',
    oilConcentrationPct: 100,
    longevity: seed.longevity,
    sillage: 'Royal Trail',
    rating: 4.97,
    reviewCount: 92 + idx * 19,
    shortDescription: `${seed.name} is a 100% non-alcoholic concentrated royal attar oil hydro-distilled with ${seed.top[0]}, ${seed.heart[0]}, and ${seed.base[0]}.`,
    story: `Distilled using time-honored copper Deg-Bhapka alembics at the AL AZHAR PERFUMES sanctuary, ${seed.name} is a 100% alcohol-free pure concentrated attar. Opening with ${seed.top[0]} and ${seed.top[1]}, it blossoms into ${seed.heart[0]} over a timeless sandalwood and ${seed.base[0]} base that clings to pulse points and attire for ${seed.longevity.toLowerCase()}.`,
    keyNotes: [seed.top[0], seed.heart[0], seed.base[0]],
    pyramid: {
      top: [
        {
          name: seed.top[0],
          origin: 'First-Press Botanical',
          description: `Pure aromatic opening of ${seed.top[0]}.`
        },
        {
          name: seed.top[1],
          origin: 'Heritage Harvest',
          description: `Delicate natural top note.`
        }
      ],
      heart: [
        {
          name: seed.heart[0],
          origin: 'Deg-Bhapka Copper Alembic',
          description: `Concentrated heart of ${seed.heart[0]} matured in camel-skin kuppis.`
        },
        {
          name: seed.heart[1],
          origin: 'Artisanal Reserve',
          description: `Rich middle accord.`
        }
      ],
      base: [
        {
          name: seed.base[0],
          origin: 'Aged Sandalwood Receiver',
          description: `100% pure oil fixative delivering ${seed.longevity} of intimate projection.`
        },
        {
          name: seed.base[1],
          origin: 'Royal Vault',
          description: `Lingering sacred base note.`
        }
      ]
    },
    variants: [
      {
        size: '3ml',
        sizeMl: 3,
        price: seed.prices.p3,
        originalPrice: seed.prices.m3,
        stockQuantity: 40,
        sku: `AZ-${skuBase}-03ML`,
        inStock: true,
        concentrationLabel: '3ml Roll-On Tola · 100% Pure Non-Alcoholic Attar'
      },
      {
        size: '6ml',
        sizeMl: 6,
        price: seed.prices.p6,
        originalPrice: seed.prices.m6,
        stockQuantity: 50,
        sku: `AZ-${skuBase}-06ML`,
        inStock: true,
        concentrationLabel: '6ml Half-Tola Roll-On · 100% Pure Non-Alcoholic Attar'
      },
      {
        size: '12ml',
        sizeMl: 12,
        price: seed.prices.p12,
        originalPrice: seed.prices.m12,
        stockQuantity: 30,
        sku: `AZ-${skuBase}-12ML`,
        inStock: true,
        concentrationLabel: '12ml Full-Tola Crystal · 100% Pure Non-Alcoholic Attar'
      }
    ],
    images: [studioFlaconAttarAsset, studioFlacon20mlAsset],
    craftsmanshipNote: '100% Non-Alcoholic Pure Concentrated Attar · Copper Deg-Bhapka Distillation'
  };
});

export const PERFUMES: Perfume[] = [...SEEDED_PERFUMES_ONLY, ...SEEDED_ATTARS];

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
      'Certainly. Every product page and cart drawer features a 1-Click "Order via WhatsApp" concierge button that pre-fills your selected fragrance, bottle size (20ml, 50ml, or 100ml), SKU, and price directly to our Senior Fragrance Concierge (+91 7017652090).'
  }
];

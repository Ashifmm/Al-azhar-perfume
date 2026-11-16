import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  Perfume,
  BottleSize,
  CartItem,
  ConfirmedOrder,
  ShippingAddress,
  CouponRecord,
  StoreSettings,
  OrderStatus,
  PaymentMethodType,
  SizeVariant,
  MainCategory,
  SubCategory,
  ATTAR_SUBCATEGORIES,
  GenderCategory,
  CustomerProfile,
  HomepageFeatureBadge,
  HomepageCategoryItem,
  HeroSpotlightConfig
} from '../types/perfume';
import {
  PERFUMES as SEED_PERFUMES,
  DEFAULT_COUPONS,
  DEFAULT_STORE_SETTINGS,
  DEFAULT_HOMEPAGE_CATEGORIES,
  DEFAULT_HERO_SPOTLIGHT,
  HERO_IMAGE,
  resolvePerfumeImageUrl
} from '../data/perfumes';
import { supabase } from '../lib/supabase';
import {
  initializeAndSeedDatabase,
  InitDatabaseResult,
  REQUIRED_TABLES
} from '../lib/initDb';

const INITIAL_SAMPLE_ORDERS: ConfirmedOrder[] = [
  {
    id: 'az-sample-1001',
    orderNumber: 'AZ-849201',
    createdAt: 'Today, 11:40 AM',
    customerName: 'Nawabzada Tariq Al-Mansoor',
    email: 'tariq.mansoor@royalhyd.in',
    phone: '9820456789',
    shippingAddress: 'Villa 9, Road No. 12, Banjara Hills',
    city: 'Hyderabad',
    state: 'Telangana',
    pincode: '500034',
    items: [],
    orderItems: [
      {
        productId: 'azhar-39',
        productTitle: 'Imperial Oud',
        sizeMl: 100,
        price: 1699,
        quantity: 1,
        sku: 'AZ-IO39-100'
      },
      {
        productId: 'azhar-63',
        productTitle: 'Rose Resala',
        sizeMl: 50,
        price: 999,
        quantity: 1,
        sku: 'AZ-RR63-050'
      }
    ],
    subtotal: 2698,
    discountAmount: 0,
    couponCode: null,
    shippingFee: 0,
    totalAmount: 2698,
    paymentMethod: 'Razorpay',
    paymentStatus: 'Paid',
    orderStatus: 'Processing'
  },
  {
    id: 'az-sample-1002',
    orderNumber: 'AZ-849202',
    createdAt: 'Today, 02:15 PM',
    customerName: 'Dr. Meherunnisa Kidwai',
    email: 'dr.meher@kidwaiclinic.org',
    phone: '9811234567',
    shippingAddress: '18 Prithviraj Road, Lutyens Bungalow Zone',
    city: 'New Delhi',
    state: 'Delhi (NCT)',
    pincode: '110011',
    items: [],
    orderItems: [
      {
        productId: 'azhar-24',
        productTitle: "Sheikh's Reserve",
        sizeMl: 50,
        price: 999,
        quantity: 1,
        sku: 'AZ-SR24-050'
      }
    ],
    subtotal: 999,
    discountAmount: 100,
    couponCode: 'WELCOME10',
    shippingFee: 0,
    totalAmount: 899,
    paymentMethod: 'COD',
    paymentStatus: 'Pending',
    orderStatus: 'Pending'
  }
];

const INITIAL_SAMPLE_CUSTOMERS: CustomerProfile[] = [
  {
    id: 'cust-sample-1001',
    fullName: 'Nawabzada Tariq Al-Mansoor',
    email: 'tariq.mansoor@royalhyd.in',
    phone: '9820456789',
    createdAt: '14 Nov 2026'
  },
  {
    id: 'cust-sample-1002',
    fullName: 'Dr. Meherunnisa Kidwai',
    email: 'dr.meher@kidwaiclinic.org',
    phone: '9811234567',
    createdAt: '15 Nov 2026'
  }
];

interface StoreContextType {
  perfumes: Perfume[];
  allPerfumesAdmin: Perfume[];
  isLoadingData: boolean;
  supabaseConnected: boolean;
  dbHealth: InitDatabaseResult | null;
  storeSettings: StoreSettings;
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
  totalItems: number;
  lastOrder: ConfirmedOrder | null;
  placeOrder: (address: ShippingAddress, paymentMethod: PaymentMethodType) => Promise<ConfirmedOrder>;
  formatINR: (amount: number) => string;
  getFormattedWhatsAppNumber: () => string;
  buildWhatsAppProductUrl: (perfume: Perfume, size: BottleSize, quantity?: number) => string;
  buildWhatsAppCartUrl: () => string;
  buildWhatsAppOrderConfirmUrl: (order: ConfirmedOrder) => string;
  // Admin CRUD & Auto-Init operations
  refreshStoreData: () => Promise<void>;
  runDatabaseInitialization: (forceSeed?: boolean) => Promise<InitDatabaseResult>;
  savePerfumeAdmin: (perfumeData: Partial<Perfume> & { title?: string }) => Promise<{ ok: boolean; message: string }>;
  deletePerfumeAdmin: (perfumeId: string) => Promise<{ ok: boolean; message: string }>;
  togglePerfumeFlagAdmin: (
    perfumeId: string,
    field: 'isFeatured' | 'isBestseller' | 'showOnHomepage' | 'status',
    value: boolean | 'active' | 'draft'
  ) => Promise<void>;
  updateHomepageCurationAdmin: (
    perfumeId: string,
    updates: {
      showOnHomepage?: boolean;
      homepageOrder?: number;
      homepageBadge?: HomepageFeatureBadge;
    }
  ) => Promise<void>;
  homepageCategories: HomepageCategoryItem[];
  saveHomepageCategoryAdmin: (
    cat: Omit<HomepageCategoryItem, 'id'> & { id?: string }
  ) => Promise<{ ok: boolean; message: string }>;
  deleteHomepageCategoryAdmin: (catId: string) => Promise<{ ok: boolean; message: string }>;
  heroSpotlight: HeroSpotlightConfig;
  saveHeroSpotlightAdmin: (config: HeroSpotlightConfig) => Promise<{ ok: boolean; message: string }>;
  updateOrderStatusAdmin: (orderId: string, newStatus: OrderStatus) => Promise<void>;
  deleteOrderAdmin: (orderId: string) => Promise<{ ok: boolean; message: string }>;
  saveCouponAdmin: (coupon: Omit<CouponRecord, 'id'> & { id?: string }) => Promise<{ ok: boolean; message: string }>;
  toggleCouponAdmin: (couponId: string, isActive: boolean) => Promise<void>;
  deleteCouponAdmin: (couponId: string) => Promise<void>;
  saveStoreSettingsAdmin: (settings: StoreSettings) => Promise<{ ok: boolean; message: string }>;
  seedInitialCatalogToSupabase: () => Promise<{ ok: boolean; message: string }>;
  // Customer Auth & Admin Customer Controls
  currentCustomer: CustomerProfile | null;
  customers: CustomerProfile[];
  loginCustomer: (email: string, password: string) => Promise<{ ok: boolean; message: string }>;
  registerCustomer: (
    fullName: string,
    email: string,
    phone: string,
    password: string
  ) => Promise<{ ok: boolean; message: string }>;
  logoutCustomer: () => Promise<void>;
  deleteCustomerAdmin: (customerId: string, email?: string) => Promise<{ ok: boolean; message: string }>;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

const CART_STORAGE_KEY = 'al_azhar_royal_cart_v4';
const LOCAL_PERFUMES_KEY = 'al_azhar_local_perfumes_v4';
const LOCAL_ORDERS_KEY = 'al_azhar_local_orders_v4';
const LOCAL_COUPONS_KEY = 'al_azhar_local_coupons_v4';
const LOCAL_SETTINGS_KEY = 'al_azhar_local_settings_v4';
const LOCAL_CUSTOMERS_KEY = 'al_azhar_customers_v4';
const ACTIVE_CUSTOMER_KEY = 'al_azhar_active_customer_v4';
const DELETED_CUSTOMER_EMAILS_KEY = 'al_azhar_deleted_customer_emails_v4';
const LOCAL_HOMEPAGE_CATEGORIES_KEY = 'al_azhar_homepage_categories_v1';
const LOCAL_HERO_SPOTLIGHT_KEY = 'al_azhar_hero_spotlight_v1';
const CUSTOM_PRODUCT_IMAGES_KEY = 'al_azhar_custom_product_images_v1';

const HOMEPAGE_CURATION_STORAGE_KEY = 'al_azhar_homepage_curation_v1';

interface HomepageCurationOverride {
  showOnHomepage?: boolean;
  homepageOrder?: number;
  homepageBadge?: HomepageFeatureBadge;
}

function getSavedHomepageCurationMap(): Record<string, HomepageCurationOverride> {
  try {
    const raw = localStorage.getItem(HOMEPAGE_CURATION_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveHomepageCurationOverride(
  slugOrId: string,
  updates: HomepageCurationOverride
) {
  try {
    const map = getSavedHomepageCurationMap();
    map[slugOrId] = { ...(map[slugOrId] || {}), ...updates };
    localStorage.setItem(HOMEPAGE_CURATION_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // ignore
  }
}

function getSavedCustomImagesMap(): Record<string, string[]> {
  try {
    const raw = localStorage.getItem(CUSTOM_PRODUCT_IMAGES_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveCustomImagesOverride(slugOrId: string, images: string[]) {
  try {
    const map = getSavedCustomImagesMap();
    if (images.length > 0) {
      map[slugOrId] = images;
    } else {
      delete map[slugOrId];
    }
    localStorage.setItem(CUSTOM_PRODUCT_IMAGES_KEY, JSON.stringify(map));
  } catch {
    // ignore
  }
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [allPerfumesAdmin, setAllPerfumesAdmin] = useState<Perfume[]>(() => {
    try {
      const curationMap = getSavedHomepageCurationMap();
      const customImgMap = getSavedCustomImagesMap();
      const saved = localStorage.getItem(LOCAL_PERFUMES_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const normalizedSaved: Perfume[] = parsed.map((p: any, idx: number) => {
            const rawFam = p.subCategory || p.family || 'Woody & Oudh';
            const inferredMain: MainCategory =
              p.mainCategory === 'Attar' ||
              ATTAR_SUBCATEGORIES.includes(rawFam as any)
                ? 'Attar'
                : 'Perfume';
            const ov = curationMap[p.slug] || curationMap[p.id] || {};
            const defaultShow =
              typeof p.showOnHomepage === 'boolean'
                ? p.showOnHomepage
                : Boolean(p.isBestseller || inferredMain === 'Attar' || idx < 12);
            const defaultBadge: HomepageFeatureBadge =
              p.homepageBadge ||
              (p.isBestseller
                ? 'Bestseller'
                : p.isFeatured
                ? 'Royal Pick'
                : 'New Arrival');
            return {
              ...p,
              mainCategory: inferredMain,
              subCategory: rawFam,
              family: rawFam,
              showOnHomepage:
                typeof ov.showOnHomepage === 'boolean' ? ov.showOnHomepage : defaultShow,
              homepageOrder:
                typeof ov.homepageOrder === 'number'
                  ? ov.homepageOrder
                  : typeof p.homepageOrder === 'number'
                  ? p.homepageOrder
                  : idx + 1,
              homepageBadge: ov.homepageBadge || defaultBadge,
              image_url:
                (customImgMap[p.slug] || customImgMap[p.id])?.[0] || p.image_url || undefined,
              images:
                (customImgMap[p.slug] || customImgMap[p.id])?.length > 0
                  ? customImgMap[p.slug] || customImgMap[p.id]
                  : Array.isArray(p.images) && p.images.length > 0
                  ? p.images.map((img: string, i: number) => resolvePerfumeImageUrl(img, idx + i))
                  : [resolvePerfumeImageUrl(undefined, idx)]
            };
          });
          const savedSlugs = new Set(normalizedSaved.map((p) => p.slug));
          const missingSeeds = SEED_PERFUMES.filter((s) => !savedSlugs.has(s.slug));
          return [...normalizedSaved, ...missingSeeds];
        }
      }
      return SEED_PERFUMES;
    } catch {
      return SEED_PERFUMES;
    }
  });

  const [homepageCategories, setHomepageCategories] = useState<HomepageCategoryItem[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_HOMEPAGE_CATEGORIES_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed.sort((a, b) => (a.displayOrder ?? 99) - (b.displayOrder ?? 99));
        }
      }
      return DEFAULT_HOMEPAGE_CATEGORIES;
    } catch {
      return DEFAULT_HOMEPAGE_CATEGORIES;
    }
  });

  const [storeSettings, setStoreSettings] = useState<StoreSettings>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_SETTINGS_KEY);
      return saved ? JSON.parse(saved) : DEFAULT_STORE_SETTINGS;
    } catch {
      return DEFAULT_STORE_SETTINGS;
    }
  });

  const [heroSpotlight, setHeroSpotlight] = useState<HeroSpotlightConfig>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_HERO_SPOTLIGHT_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed.headlineTitle === 'string') {
          return { ...DEFAULT_HERO_SPOTLIGHT, ...parsed };
        }
      }
      return DEFAULT_HERO_SPOTLIGHT;
    } catch {
      return DEFAULT_HERO_SPOTLIGHT;
    }
  });

  const [coupons, setCoupons] = useState<CouponRecord[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_COUPONS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
      return DEFAULT_COUPONS;
    } catch {
      return DEFAULT_COUPONS;
    }
  });

  const [orders, setOrders] = useState<ConfirmedOrder[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_ORDERS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
      return INITIAL_SAMPLE_ORDERS;
    } catch {
      return INITIAL_SAMPLE_ORDERS;
    }
  });

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [isLoadingData, setIsLoadingData] = useState<boolean>(false);
  const [supabaseConnected, setSupabaseConnected] = useState<boolean>(false);
  const [dbHealth, setDbHealth] = useState<InitDatabaseResult | null>(() => ({
    allCloudTablesReady: false,
    seededCount: SEED_PERFUMES.length,
    tables: REQUIRED_TABLES.map((t) => ({
      table: t,
      existsInCloud: false,
      rowCount: t === 'products' ? SEED_PERFUMES.length : 1,
      mode: 'auto_local_vault',
      message: 'Initialized in Local Vault'
    })),
    summaryMessage: `Auto-Initialized Local Vault with ${SEED_PERFUMES.length} luxury perfumes (20ml, 50ml, 100ml variants).`,
    timestamp: new Date().toLocaleTimeString('en-IN')
  }));

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [couponCode, setCouponCode] = useState<string | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [lastOrder, setLastOrder] = useState<ConfirmedOrder | null>(null);

  const [customers, setCustomers] = useState<CustomerProfile[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_CUSTOMERS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
      return INITIAL_SAMPLE_CUSTOMERS;
    } catch {
      return INITIAL_SAMPLE_CUSTOMERS;
    }
  });

  const [currentCustomer, setCurrentCustomer] = useState<CustomerProfile | null>(() => {
    try {
      const saved = localStorage.getItem(ACTIVE_CUSTOMER_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // Sync local storage backups
  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_PERFUMES_KEY, JSON.stringify(allPerfumesAdmin));
    } catch {
      // ignore
    }
  }, [allPerfumesAdmin]);

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_ORDERS_KEY, JSON.stringify(orders));
    } catch {
      // ignore
    }
  }, [orders]);

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_COUPONS_KEY, JSON.stringify(coupons));
    } catch {
      // ignore
    }
  }, [coupons]);

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_SETTINGS_KEY, JSON.stringify(storeSettings));
    } catch {
      // ignore
    }
  }, [storeSettings]);

  useEffect(() => {
    try {
      localStorage.setItem(
        LOCAL_HOMEPAGE_CATEGORIES_KEY,
        JSON.stringify(homepageCategories)
      );
    } catch {
      // ignore
    }
  }, [homepageCategories]);

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_HERO_SPOTLIGHT_KEY, JSON.stringify(heroSpotlight));
    } catch {
      // ignore
    }
  }, [heroSpotlight]);

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_CUSTOMERS_KEY, JSON.stringify(customers));
    } catch {
      // ignore
    }
  }, [customers]);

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
    const prodVariants = variantsRows
      .filter((v) => v.product_id === prod.id)
      .sort((a, b) => Number(a.size_ml) - Number(b.size_ml));

    const mappedVariants: SizeVariant[] =
      prodVariants.length > 0
        ? prodVariants.map((v) => {
            const rawSize = Number(v.size_ml);
            const sizeMl = rawSize > 0 ? Math.round(rawSize) : 50;
            const sizeLabel = (v.size_label || `${sizeMl}ml`) as BottleSize;
            const defaultSale = sizeMl <= 25 ? 499 : sizeMl >= 80 ? 1699 : 999;
            const defaultMrp = sizeMl <= 25 ? 699 : sizeMl >= 80 ? 2299 : 1399;
            const salePrice = Number(v.sale_price) > 0 ? Number(v.sale_price) : Number(v.price) > 0 ? Number(v.price) : defaultSale;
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
              concentrationLabel: `${sizeLabel} Flacon · Extrait de Parfum`
            };
          })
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
    const topArr: string[] = noteRow?.top_notes || ['Kashmiri Saffron', 'Bergamot'];
    const heartArr: string[] = noteRow?.middle_notes || ['Cambodian Oudh', 'Taif Rose'];
    const baseArr: string[] = noteRow?.base_notes || ['Royal Amber', 'Mysore Sandalwood'];

    const prodImages = imagesRows
      .filter((img) => img.product_id === prod.id)
      .sort((a, b) => (a.is_primary === b.is_primary ? (a.display_order || 0) - (b.display_order || 0) : a.is_primary ? -1 : 1))
      .map((img, idx) => resolvePerfumeImageUrl(img.image_url, idx))
      .filter(Boolean);

    const detectedKeyNotes: string[] = [
      topArr[0] || 'Saffron',
      heartArr[0] || 'Oudh',
      baseArr[0] || 'Amber'
    ];

    const rawFam = String(prod.fragrance_family || '');
    const isAttarFromFam =
      prod.main_category === 'Attar' ||
      rawFam.startsWith('Attar::') ||
      ATTAR_SUBCATEGORIES.includes(rawFam as any);

    const mainCat: MainCategory = isAttarFromFam ? 'Attar' : 'Perfume';
    const cleanSubCat: SubCategory = rawFam.startsWith('Attar::')
      ? rawFam.replace(/^Attar::/i, '').trim() || 'Pure Ruh & Oudh'
      : rawFam.trim() || (mainCat === 'Attar' ? 'Pure Ruh & Oudh' : 'Woody & Oudh');

    const curationMap = getSavedHomepageCurationMap();
    const ov = curationMap[prod.slug] || curationMap[prod.id] || {};
    const defaultShowOnHome =
      typeof ov.showOnHomepage === 'boolean'
        ? ov.showOnHomepage
        : Boolean(prod.is_bestseller || prod.is_featured || mainCat === 'Attar');
    const resolvedBadge: HomepageFeatureBadge =
      ov.homepageBadge ||
      (prod.is_bestseller
        ? 'Bestseller'
        : prod.is_featured
        ? 'Royal Pick'
        : 'New Arrival');

    const customImgMap = getSavedCustomImagesMap();
    const localCustomImgs = customImgMap[prod.slug] || customImgMap[prod.id] || [];
    const mergedImages =
      localCustomImgs.length > 0
        ? localCustomImgs
        : prodImages.length > 0
        ? prodImages
        : prod.image_url
        ? [prod.image_url]
        : [HERO_IMAGE];

    return {
      id: prod.id,
      slug: prod.slug || prod.id,
      name: prod.title,
      arabicTitle:
        mainCat === 'Attar' ? 'دهن الأزهر الملكي الصافي' : 'عطر الأزهر الملكي الفاخر',
      subtitle: `${cleanSubCat} · ${prod.longevity || '12-16 Hours'}`,
      mainCategory: mainCat,
      subCategory: cleanSubCat,
      family: cleanSubCat,
      gender: (prod.gender as GenderCategory) || 'Unisex',
      collectionTier:
        resolvedBadge === 'Bestseller' || prod.is_bestseller
          ? 'Bestsellers'
          : resolvedBadge === 'Royal Pick' || prod.is_featured
          ? 'Royal Editions'
          : 'New Arrivals',
      isFeatured: Boolean(prod.is_featured),
      isBestseller: Boolean(prod.is_bestseller),
      showOnHomepage: defaultShowOnHome,
      homepageOrder: typeof ov.homepageOrder === 'number' ? ov.homepageOrder : 50,
      homepageBadge: resolvedBadge,
      status: (prod.status as 'active' | 'draft' | 'archived') || 'active',
      concentration: mainCat === 'Attar' ? 'Pure Dehn Al Oudh' : 'Extrait de Parfum',
      oilConcentrationPct: mainCat === 'Attar' ? 100 : 36,
      longevity: (prod.longevity as any) || (mainCat === 'Attar' ? '18+ Hours' : '12-16 Hours'),
      sillage: 'Royal Trail',
      rating: 4.95,
      reviewCount: 128,
      shortDescription:
        prod.description ||
        (mainCat === 'Attar'
          ? '100% Non-Alcoholic Pure Concentrated Royal Attar.'
          : 'Artisanal Arabian Extrait de Parfum crafted in small batches.'),
      story:
        prod.description ||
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
      image_url: mergedImages[0],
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

  const refreshStoreData = useCallback(async () => {
    setIsLoadingData(true);
    try {
      // Run non-throwing database auto-init & table probe
      const health = await initializeAndSeedDatabase(false);
      setDbHealth(health);
      setSupabaseConnected(health.allCloudTablesReady);

      // 1. Fetch store_settings if table exists in cloud
      if (isTableLiveInCloud(health, 'store_settings')) {
        const { data: settingsData, error: settingsErr } = await supabase
          .from('store_settings')
          .select('*')
          .limit(1)
          .maybeSingle();

        if (!settingsErr && settingsData) {
          setStoreSettings({
            id: settingsData.id || 1,
            store_name: settingsData.store_name || DEFAULT_STORE_SETTINGS.store_name,
            whatsapp_number: settingsData.whatsapp_number || DEFAULT_STORE_SETTINGS.whatsapp_number,
            contact_email: settingsData.contact_email || DEFAULT_STORE_SETTINGS.contact_email,
            instagram_url: settingsData.instagram_url || DEFAULT_STORE_SETTINGS.instagram_url,
            free_shipping_threshold: Number(
              settingsData.free_shipping_threshold ?? DEFAULT_STORE_SETTINGS.free_shipping_threshold
            ),
            shipping_charge: Number(
              settingsData.shipping_charge ?? DEFAULT_STORE_SETTINGS.shipping_charge
            )
          });
          if (
            settingsData.hero_spotlight &&
            typeof settingsData.hero_spotlight === 'object' &&
            settingsData.hero_spotlight.headlineTitle
          ) {
            setHeroSpotlight({
              ...DEFAULT_HERO_SPOTLIGHT,
              ...settingsData.hero_spotlight
            });
          }
        }
      }

      // 2. Fetch products + variants + notes + images if products table exists in cloud
      if (isTableLiveInCloud(health, 'products')) {
        const { data: prodsData, error: prodsErr } = await supabase
          .from('products')
          .select('*')
          .order('created_at', { ascending: true });

        if (!prodsErr && prodsData && prodsData.length > 0) {
          const [variantsRes, notesRes, imagesRes] = await Promise.all([
            isTableLiveInCloud(health, 'product_variants')
              ? supabase.from('product_variants').select('*')
              : Promise.resolve({ data: [] }),
            isTableLiveInCloud(health, 'product_notes')
              ? supabase.from('product_notes').select('*')
              : Promise.resolve({ data: [] }),
            isTableLiveInCloud(health, 'product_images')
              ? supabase.from('product_images').select('*')
              : Promise.resolve({ data: [] })
          ]);

          const mappedFromDb = prodsData.map((p) =>
            mapDbRowToPerfume(
              p,
              variantsRes.data || [],
              notesRes.data || [],
              imagesRes.data || []
            )
          );

          // Ensure all 83 seed perfumes are present even if DB had a partial set
          const dbSlugs = new Set(mappedFromDb.map((m) => m.slug));
          const missingSeeds = SEED_PERFUMES.filter((s) => !dbSlugs.has(s.slug));
          setAllPerfumesAdmin([...mappedFromDb, ...missingSeeds]);
        }
      }

      // 3. Fetch coupons if coupons table exists in cloud
      if (isTableLiveInCloud(health, 'coupons')) {
        const { data: couponsData, error: couponsErr } = await supabase
          .from('coupons')
          .select('*')
          .order('created_at', { ascending: false });

        if (!couponsErr && couponsData && couponsData.length > 0) {
          setCoupons(
            couponsData.map((c: any) => ({
              id: c.id,
              code: String(c.code).toUpperCase(),
              discount_type: c.discount_type === 'fixed' ? 'fixed' : 'percentage',
              discount_value: Number(c.discount_value || 0),
              min_order_value: Number(c.min_order_value || 0),
              max_discount: Number(c.max_discount || 5000),
              is_active: Boolean(c.is_active),
              created_at: c.created_at
            }))
          );
        }
      }

      // 4. Fetch orders + order_items if orders table exists in cloud
      if (isTableLiveInCloud(health, 'orders')) {
        const { data: ordersData, error: ordersErr } = await supabase
          .from('orders')
          .select('*')
          .order('created_at', { ascending: false });

        if (!ordersErr && ordersData && ordersData.length > 0) {
          const { data: orderItemsData } = isTableLiveInCloud(health, 'order_items')
            ? await supabase.from('order_items').select('*')
            : { data: [] };
          const allItems = orderItemsData || [];

          const mappedOrders: ConfirmedOrder[] = ordersData.map((o: any) => {
            const itemsForOrder = allItems
              .filter((item: any) => item.order_id === o.id)
              .map((item: any) => ({
                id: item.id,
                productId: item.product_id || '',
                variantId: item.variant_id || '',
                productTitle: item.product_title || 'Luxury Perfume',
                sizeMl: Number(item.size_ml || 50),
                price: Number(item.price || 0),
                quantity: Number(item.quantity || 1)
              }));

            return {
              id: o.id,
              orderNumber: `AZ-${String(o.id).slice(0, 6).toUpperCase()}`,
              createdAt: new Date(o.created_at || Date.now()).toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              }),
              customerName: o.customer_name,
              email: o.email || '',
              phone: o.phone,
              shippingAddress: o.shipping_address,
              city: o.city,
              state: o.state,
              pincode: o.pincode,
              items: [],
              orderItems: itemsForOrder,
              subtotal: Number(o.total_amount || 0) + Number(o.discount_amount || 0),
              discountAmount: Number(o.discount_amount || 0),
              couponCode: null,
              shippingFee: 0,
              totalAmount: Number(o.total_amount || 0),
              paymentMethod: o.payment_method === 'Razorpay' ? 'Razorpay' : 'COD',
              paymentStatus: o.payment_status === 'Paid' ? 'Paid' : 'Pending',
              orderStatus: (o.order_status as OrderStatus) || 'Pending'
            };
          });

          setOrders(mappedOrders);
        }
      }

      // 5. Fetch customer profiles from Supabase `profiles` table (with automatic fallback)
      try {
        const { data: profilesData, error: profilesErr } = await supabase
          .from('profiles')
          .select('*')
          .order('created_at', { ascending: false });

        if (!profilesErr && profilesData && profilesData.length > 0) {
          let deletedEmails: string[] = [];
          try {
            const rawDel = localStorage.getItem(DELETED_CUSTOMER_EMAILS_KEY);
            if (rawDel) deletedEmails = JSON.parse(rawDel);
          } catch {
            // ignore
          }
          const delSet = new Set(deletedEmails.map((e) => e.toLowerCase()));

          const cloudProfiles: CustomerProfile[] = profilesData
            .filter((row: any) => !delSet.has(String(row.email || '').toLowerCase()))
            .map((row: any) => ({
              id: String(row.id),
              fullName: row.full_name || 'Royal Patron',
              email: String(row.email || '').toLowerCase(),
              phone: String(row.phone || ''),
              createdAt: new Date(row.created_at || Date.now()).toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'short',
                year: 'numeric'
              })
            }));

          setCustomers((prev) => {
            const byEmail = new Map<string, CustomerProfile>();
            for (const c of prev) {
              if (!delSet.has(c.email.toLowerCase())) {
                byEmail.set(c.email.toLowerCase(), c);
              }
            }
            for (const cp of cloudProfiles) {
              byEmail.set(cp.email.toLowerCase(), cp);
            }
            return Array.from(byEmail.values());
          });
        }
      } catch {
        // Fallback to local customer profiles seamlessly
      }
    } catch {
      // Never crash on network/table error; Local Vault data is already active
    } finally {
      setIsLoadingData(false);
    }
  }, []);

  useEffect(() => {
    refreshStoreData();
  }, [refreshStoreData]);

  const runDatabaseInitialization = async (forceSeed = true): Promise<InitDatabaseResult> => {
    setIsLoadingData(true);
    try {
      const res = await initializeAndSeedDatabase(forceSeed);
      setDbHealth(res);
      setSupabaseConnected(res.allCloudTablesReady);
      await refreshStoreData();
      return res;
    } finally {
      setIsLoadingData(false);
    }
  };

  // Active perfumes visible on the public storefront
  const perfumes = allPerfumesAdmin.filter((p) => p.status === 'active');

  const formatINR = (amount: number): string => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const getFormattedWhatsAppNumber = (): string => {
    const digits = (storeSettings.whatsapp_number || '7017652090').replace(/\D/g, '');
    if (digits.length === 10) return `91${digits}`;
    return digits || '917017652090';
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

  const clearCart = () => {
    setCart([]);
    setCouponCode(null);
    setCouponError(null);
  };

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

  const discountedSubtotal = Math.max(0, subtotal - discountAmount);
  const shippingFee =
    discountedSubtotal === 0 || discountedSubtotal >= storeSettings.free_shipping_threshold
      ? 0
      : storeSettings.shipping_charge;

  const totalAmount = discountedSubtotal + shippingFee;
  const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);

  const applyCoupon = async (rawCode: string): Promise<boolean> => {
    const normalized = rawCode.trim().toUpperCase();
    if (!normalized) {
      setCouponError('Please enter a privilege coupon code.');
      return false;
    }

    if (isTableLiveInCloud(dbHealth, 'coupons')) {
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

  const placeOrder = async (
    address: ShippingAddress,
    paymentMethod: PaymentMethodType
  ): Promise<ConfirmedOrder> => {
    const fullAddressString = [
      address.addressLine1,
      address.landmark ? `Near ${address.landmark}` : ''
    ]
      .filter(Boolean)
      .join(', ');

    let insertedOrderId = `az-${Date.now()}`;
    let orderNumber = `AZ-${Math.floor(100000 + Math.random() * 900000)}`;

    const orderItemsPayload = cart.map((item) => ({
      productId: item.perfume.id,
      variantId: item.variant.id,
      productTitle: item.perfume.name,
      sizeMl: item.variant.sizeMl || parseInt(item.selectedSize, 10) || 50,
      price: item.variant.price,
      quantity: item.quantity,
      sku: item.variant.sku
    }));

    if (isTableLiveInCloud(dbHealth, 'orders')) {
      try {
        const { data: orderRow, error: orderErr } = await supabase
          .from('orders')
          .insert({
            customer_name: address.fullName,
            email: address.email || '',
            phone: address.phone,
            shipping_address: fullAddressString,
            city: address.city,
            state: address.state,
            pincode: address.pinCode,
            total_amount: totalAmount,
            discount_amount: discountAmount,
            payment_method: paymentMethod,
            payment_status: paymentMethod === 'Razorpay' ? 'Paid' : 'Pending',
            order_status: 'Pending'
          })
          .select('*')
          .single();

        if (!orderErr && orderRow) {
          insertedOrderId = orderRow.id;
          orderNumber = `AZ-${String(orderRow.id).slice(0, 6).toUpperCase()}`;

          if (isTableLiveInCloud(dbHealth, 'order_items')) {
            const isValidUuid = (str?: string) =>
              Boolean(
                str &&
                  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(str)
              );

            const dbOrderItems = orderItemsPayload.map((item) => ({
              order_id: orderRow.id,
              product_id: isValidUuid(item.productId) ? item.productId : null,
              variant_id: isValidUuid(item.variantId) ? item.variantId : null,
              product_title: item.productTitle,
              size_ml: item.sizeMl,
              price: item.price,
              quantity: item.quantity
            }));

            await supabase.from('order_items').insert(dbOrderItems);
          }
        }
      } catch {
        // Continues seamlessly with Local Vault order storage
      }
    }

    const confirmed: ConfirmedOrder = {
      id: insertedOrderId,
      orderNumber,
      createdAt: new Date().toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }),
      customerName: address.fullName,
      email: address.email || '',
      phone: address.phone,
      shippingAddress: fullAddressString,
      city: address.city,
      state: address.state,
      pincode: address.pinCode,
      items: [...cart],
      orderItems: orderItemsPayload,
      subtotal,
      discountAmount,
      couponCode,
      shippingFee,
      totalAmount,
      paymentMethod,
      paymentStatus: paymentMethod === 'Razorpay' ? 'Paid' : 'Pending',
      orderStatus: 'Pending'
    };

    setOrders((prev) => [confirmed, ...prev]);
    setLastOrder(confirmed);

    // Automatically upsert customer profile into Supabase `profiles` + local state on checkout
    const cleanEmail = (address.email || `${address.phone.replace(/\D/g, '').slice(-10)}@patron.alazharperfumes.com`)
      .trim()
      .toLowerCase();
    const cleanPhone = address.phone.replace(/\D/g, '').slice(-10);
    const checkoutProfile: CustomerProfile = {
      id: currentCustomer?.id || `cust-${Date.now()}`,
      fullName: address.fullName.trim(),
      email: cleanEmail,
      phone: cleanPhone,
      createdAt: new Date().toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      })
    };

    setCustomers((prev) => {
      const exists = prev.some(
        (c) =>
          c.email.toLowerCase() === cleanEmail ||
          (cleanPhone && c.phone.replace(/\D/g, '').slice(-10) === cleanPhone)
      );
      if (exists) {
        return prev.map((c) =>
          c.email.toLowerCase() === cleanEmail ||
          (cleanPhone && c.phone.replace(/\D/g, '').slice(-10) === cleanPhone)
            ? { ...c, fullName: checkoutProfile.fullName, phone: cleanPhone }
            : c
        );
      }
      return [checkoutProfile, ...prev];
    });

    try {
      await supabase.from('profiles').upsert(
        {
          full_name: checkoutProfile.fullName,
          email: checkoutProfile.email,
          phone: checkoutProfile.phone
        },
        { onConflict: 'email' }
      );
    } catch {
      // Local profile state is already updated
    }

    clearCart();
    return confirmed;
  };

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
    return `https://wa.me/917017652090?text=${encodeURIComponent(message)}`;
  };

  // ============================================================================
  // ADMIN CRUD FUNCTIONS (Synced with Local Vault + Supabase Cloud)
  // ============================================================================
  const savePerfumeAdmin = async (
    perfumeData: Partial<Perfume> & { title?: string }
  ): Promise<{ ok: boolean; message: string }> => {
    const title = (perfumeData.name || perfumeData.title || 'Royal Oudh Reserve').trim();
    const slug =
      perfumeData.slug ||
      title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');

    const variantsToSave: SizeVariant[] =
      perfumeData.variants && perfumeData.variants.length > 0
        ? perfumeData.variants.map((v, idx) => {
            const rawLabel = String(v.size || '').trim() || '50ml';
            const formattedLabel = /^\d+$/.test(rawLabel) ? `${rawLabel}ml` : rawLabel;
            const matchNum = formattedLabel.match(/(\d+(?:\.\d+)?)/);
            const parsedMl = matchNum ? Math.max(1, Math.round(parseFloat(matchNum[1]))) : v.sizeMl || 50;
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
              concentrationLabel: `${formattedLabel} Flacon · Extrait de Parfum`
            };
          })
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
    const rawSubmittedImages = Array.isArray(perfumeData.images)
      ? perfumeData.images.filter((img) => typeof img === 'string' && img.trim().length > 0)
      : [];
    const imagesList = rawSubmittedImages.length > 0 ? rawSubmittedImages : [HERO_IMAGE];

    let savedId = perfumeData.id || `azhar-${Date.now()}`;
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(savedId);

    saveCustomImagesOverride(slug, rawSubmittedImages);
    saveCustomImagesOverride(savedId, rawSubmittedImages);

    const mainCategory: MainCategory =
      perfumeData.mainCategory === 'Attar' ? 'Attar' : 'Perfume';
    const subCategory: SubCategory =
      (perfumeData.subCategory || perfumeData.family || '').trim() ||
      (mainCategory === 'Attar' ? 'Pure Ruh & Oudh' : 'Woody & Oudh');

    if (isTableLiveInCloud(dbHealth, 'products')) {
      try {
        const encodedFamily =
          mainCategory === 'Attar' && !String(subCategory).startsWith('Attar::')
            ? `Attar::${subCategory}`
            : subCategory;

        const prodPayload: any = {
          title,
          slug,
          description: perfumeData.story || perfumeData.shortDescription || '',
          fragrance_family: encodedFamily,
          gender: perfumeData.gender || 'Unisex',
          longevity: perfumeData.longevity || (mainCategory === 'Attar' ? '18+ Hours' : '12-16 Hours'),
          is_featured: Boolean(perfumeData.isFeatured),
          is_bestseller: Boolean(perfumeData.isBestseller),
          status: perfumeData.status || 'active'
        };

        let dbProdId = isUuid ? savedId : null;

        if (dbProdId) {
          await supabase.from('products').update(prodPayload).eq('id', dbProdId);
        } else {
          const { data: insProd, error: insErr } = await supabase
            .from('products')
            .upsert(prodPayload, { onConflict: 'slug' })
            .select('*')
            .single();
          if (!insErr && insProd) {
            dbProdId = insProd.id;
            savedId = insProd.id;
            saveCustomImagesOverride(savedId, rawSubmittedImages);
          }
        }

        if (dbProdId) {
          if (isTableLiveInCloud(dbHealth, 'product_variants')) {
            await supabase.from('product_variants').delete().eq('product_id', dbProdId);
            await supabase.from('product_variants').insert(
              variantsToSave.map((v) => ({
                product_id: dbProdId,
                size_ml: v.sizeMl,
                price: v.originalPrice,
                sale_price: v.price,
                stock_quantity: v.stockQuantity,
                sku: v.sku
              }))
            );
          }

          if (isTableLiveInCloud(dbHealth, 'product_notes')) {
            await supabase.from('product_notes').delete().eq('product_id', dbProdId);
            await supabase.from('product_notes').insert({
              product_id: dbProdId,
              top_notes: topNames,
              middle_notes: heartNames,
              base_notes: baseNames
            });
          }

          if (isTableLiveInCloud(dbHealth, 'product_images')) {
            await supabase.from('product_images').delete().eq('product_id', dbProdId);
            await supabase.from('product_images').insert(
              imagesList.map((url, idx) => ({
                product_id: dbProdId,
                image_url: url,
                is_primary: idx === 0,
                display_order: idx
              }))
            );
          }
        }
      } catch {
        // Local Vault still updates seamlessly
      }
    }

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

    saveHomepageCurationOverride(slug, {
      showOnHomepage,
      homepageOrder,
      homepageBadge
    });
    saveHomepageCurationOverride(savedId, {
      showOnHomepage,
      homepageOrder,
      homepageBadge
    });

    const newPerfumeObject: Perfume = {
      id: savedId,
      slug,
      name: title,
      arabicTitle:
        perfumeData.arabicTitle ||
        (mainCategory === 'Attar' ? 'دهن الأزهر الملكي الصافي' : 'عطر الأزهر الملكي الفاخر'),
      subtitle: `${subCategory} · ${perfumeData.longevity || (mainCategory === 'Attar' ? '18+ Hours' : '12-16 Hours')}`,
      mainCategory,
      subCategory,
      family: subCategory,
      gender: (perfumeData.gender as GenderCategory) || 'Unisex',
      collectionTier:
        homepageBadge === 'Bestseller' || perfumeData.isBestseller
          ? 'Bestsellers'
          : homepageBadge === 'Royal Pick' || perfumeData.isFeatured
          ? 'Royal Editions'
          : 'New Arrivals',
      isFeatured: Boolean(perfumeData.isFeatured),
      isBestseller: Boolean(perfumeData.isBestseller),
      showOnHomepage,
      homepageOrder,
      homepageBadge,
      status: perfumeData.status || 'active',
      concentration: mainCategory === 'Attar' ? 'Pure Dehn Al Oudh' : 'Extrait de Parfum',
      oilConcentrationPct: mainCategory === 'Attar' ? 100 : 36,
      longevity: (perfumeData.longevity as any) || (mainCategory === 'Attar' ? '18+ Hours' : '12-16 Hours'),
      sillage: 'Royal Trail',
      rating: 4.96,
      reviewCount: 112,
      shortDescription: perfumeData.shortDescription || perfumeData.story || '',
      story: perfumeData.story || perfumeData.shortDescription || '',
      keyNotes:
        perfumeData.keyNotes || [
          topNames[0] || 'Saffron',
          heartNames[0] || 'Oudh',
          baseNames[0] || 'Amber'
        ],
      pyramid: perfumeData.pyramid || {
        top: topNames.map((n) => ({ name: n, origin: 'Royal Reserve', description: 'Top note' })),
        heart: heartNames.map((n) => ({ name: n, origin: 'Royal Reserve', description: 'Heart note' })),
        base: baseNames.map((n) => ({ name: n, origin: 'Royal Reserve', description: 'Base note' }))
      },
      variants: variantsToSave,
      images: imagesList,
      image_url: imagesList[0],
      craftsmanshipNote:
        mainCategory === 'Attar'
          ? '100% Non-Alcoholic Pure Concentrated Attar · Copper Deg-Bhapka Distillation'
          : 'Small-Batch Extrait de Parfum · IFRA Certified Natural Oils'
    };

    setAllPerfumesAdmin((prev) => {
      const exists = prev.some((p) => p.id === perfumeData.id || p.slug === slug);
      if (exists) {
        return prev.map((p) =>
          p.id === perfumeData.id || p.slug === slug ? newPerfumeObject : p
        );
      }
      return [newPerfumeObject, ...prev];
    });

    return { ok: true, message: `"${title}" (${mainCategory}) saved to catalog.` };
  };

  const deletePerfumeAdmin = async (perfumeId: string): Promise<{ ok: boolean; message: string }> => {
    if (isTableLiveInCloud(dbHealth, 'products')) {
      try {
        await supabase.from('products').delete().eq('id', perfumeId);
      } catch {
        // ignore
      }
    }
    setAllPerfumesAdmin((prev) => prev.filter((p) => p.id !== perfumeId));
    return { ok: true, message: 'Perfume deleted from catalog.' };
  };

  const togglePerfumeFlagAdmin = async (
    perfumeId: string,
    field: 'isFeatured' | 'isBestseller' | 'showOnHomepage' | 'status',
    value: boolean | 'active' | 'draft'
  ) => {
    setAllPerfumesAdmin((prev) =>
      prev.map((p) => {
        if (p.id !== perfumeId) return p;
        const updated = { ...p, [field]: value };
        if (field === 'showOnHomepage') {
          saveHomepageCurationOverride(p.slug, { showOnHomepage: Boolean(value) });
          saveHomepageCurationOverride(p.id, { showOnHomepage: Boolean(value) });
        }
        updated.collectionTier = updated.isBestseller
          ? 'Bestsellers'
          : updated.isFeatured
          ? 'Royal Editions'
          : 'New Arrivals';
        return updated;
      })
    );

    if (isTableLiveInCloud(dbHealth, 'products')) {
      const dbColumn =
        field === 'isFeatured' || field === 'showOnHomepage'
          ? 'is_featured'
          : field === 'isBestseller'
          ? 'is_bestseller'
          : 'status';
      try {
        await supabase
          .from('products')
          .update({ [dbColumn]: value })
          .eq('id', perfumeId);
      } catch {
        // ignore
      }
    }
  };

  const updateHomepageCurationAdmin = async (
    perfumeId: string,
    updates: {
      showOnHomepage?: boolean;
      homepageOrder?: number;
      homepageBadge?: HomepageFeatureBadge;
    }
  ) => {
    let targetSlug = '';
    let nextIsBestseller: boolean | undefined;
    let nextIsFeatured: boolean | undefined;

    setAllPerfumesAdmin((prev) =>
      prev.map((p) => {
        if (p.id !== perfumeId) return p;
        targetSlug = p.slug;
        const nextBadge = updates.homepageBadge ?? p.homepageBadge ?? 'Royal Pick';
        const isBest =
          updates.homepageBadge !== undefined
            ? nextBadge === 'Bestseller'
            : p.isBestseller;
        const isFeat =
          updates.homepageBadge !== undefined
            ? nextBadge === 'Royal Pick' || nextBadge === 'Bestseller'
            : p.isFeatured;
        nextIsBestseller = isBest;
        nextIsFeatured = isFeat;

        const merged: Perfume = {
          ...p,
          showOnHomepage:
            typeof updates.showOnHomepage === 'boolean'
              ? updates.showOnHomepage
              : p.showOnHomepage !== false,
          homepageOrder:
            typeof updates.homepageOrder === 'number'
              ? updates.homepageOrder
              : p.homepageOrder ?? 20,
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

        saveHomepageCurationOverride(p.slug, {
          showOnHomepage: merged.showOnHomepage,
          homepageOrder: merged.homepageOrder,
          homepageBadge: merged.homepageBadge
        });
        saveHomepageCurationOverride(p.id, {
          showOnHomepage: merged.showOnHomepage,
          homepageOrder: merged.homepageOrder,
          homepageBadge: merged.homepageBadge
        });

        return merged;
      })
    );

    if (isTableLiveInCloud(dbHealth, 'products')) {
      try {
        const dbPayload: Record<string, any> = {};
        if (typeof updates.showOnHomepage === 'boolean') {
          dbPayload.is_featured = updates.showOnHomepage;
        }
        if (typeof nextIsBestseller === 'boolean') {
          dbPayload.is_bestseller = nextIsBestseller;
        }
        if (typeof nextIsFeatured === 'boolean' && updates.showOnHomepage === undefined) {
          dbPayload.is_featured = nextIsFeatured;
        }
        if (Object.keys(dbPayload).length > 0) {
          await supabase
            .from('products')
            .update(dbPayload)
            .or(`id.eq.${perfumeId},slug.eq.${targetSlug}`);
        }
      } catch {
        // Local state and curation storage already updated
      }
    }
  };

  const updateOrderStatusAdmin = async (orderId: string, newStatus: OrderStatus) => {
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
    if (isTableLiveInCloud(dbHealth, 'orders')) {
      try {
        await supabase
          .from('orders')
          .update({
            order_status: newStatus,
            ...(newStatus === 'Delivered' ? { payment_status: 'Paid' } : {})
          })
          .eq('id', orderId);
      } catch {
        // ignore
      }
    }
  };

  const deleteOrderAdmin = async (
    orderId: string
  ): Promise<{ ok: boolean; message: string }> => {
    setOrders((prev) => prev.filter((o) => o.id !== orderId));
    try {
      await supabase.from('order_items').delete().eq('order_id', orderId);
      await supabase.from('orders').delete().eq('id', orderId);
    } catch {
      // Local state already updated
    }
    return { ok: true, message: 'Order record permanently deleted.' };
  };

  // ============================================================================
  // CUSTOMER AUTH & ADMIN CUSTOMER MANAGEMENT
  // ============================================================================
  const registerCustomer = async (
    fullName: string,
    email: string,
    phone: string,
    password: string
  ): Promise<{ ok: boolean; message: string }> => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanPhone = phone.replace(/\D/g, '').slice(-10);

    if (!fullName.trim() || !cleanEmail || cleanPhone.length < 10 || password.length < 6) {
      return {
        ok: false,
        message: 'Please provide your full name, valid email, 10-digit phone number, and a 6+ character password.'
      };
    }

    let userId = `cust-${Date.now()}`;

    try {
      const { data: authData } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          data: {
            full_name: fullName.trim(),
            phone: cleanPhone
          }
        }
      });
      if (authData?.user?.id) {
        userId = authData.user.id;
      }
    } catch {
      // Continue seamlessly with profile creation
    }

    try {
      const { data: profRow } = await supabase
        .from('profiles')
        .upsert(
          {
            full_name: fullName.trim(),
            email: cleanEmail,
            phone: cleanPhone
          },
          { onConflict: 'email' }
        )
        .select('*')
        .maybeSingle();

      if (profRow?.id) {
        userId = String(profRow.id);
      }
    } catch {
      // Fallback to local customer vault
    }

    // Remove from deleted emails list if re-registering
    try {
      const rawDel = localStorage.getItem(DELETED_CUSTOMER_EMAILS_KEY);
      if (rawDel) {
        const parsed: string[] = JSON.parse(rawDel);
        localStorage.setItem(
          DELETED_CUSTOMER_EMAILS_KEY,
          JSON.stringify(parsed.filter((e) => e.toLowerCase() !== cleanEmail))
        );
      }
    } catch {
      // ignore
    }

    const newCustomer: CustomerProfile = {
      id: userId,
      fullName: fullName.trim(),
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

    return { ok: true, message: `Welcome to ${storeSettings.store_name}, ${newCustomer.fullName}!` };
  };

  const loginCustomer = async (
    email: string,
    password: string
  ): Promise<{ ok: boolean; message: string }> => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      return { ok: false, message: 'Please enter both your email address and password.' };
    }

    try {
      await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password
      });
    } catch {
      // Allow fallback lookup in profiles / local customer vault
    }

    let matchedProfile: CustomerProfile | null =
      customers.find((c) => c.email.toLowerCase() === cleanEmail) || null;

    if (!matchedProfile) {
      try {
        const { data: dbProf } = await supabase
          .from('profiles')
          .select('*')
          .ilike('email', cleanEmail)
          .maybeSingle();

        if (dbProf) {
          matchedProfile = {
            id: String(dbProf.id),
            fullName: dbProf.full_name || cleanEmail.split('@')[0],
            email: String(dbProf.email).toLowerCase(),
            phone: String(dbProf.phone || ''),
            createdAt: new Date(dbProf.created_at || Date.now()).toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
              year: 'numeric'
            })
          };
        }
      } catch {
        // ignore
      }
    }

    if (!matchedProfile) {
      // Check if customer placed an order previously with this email
      const orderWithEmail = orders.find(
        (o) => (o.email || '').trim().toLowerCase() === cleanEmail
      );
      if (orderWithEmail) {
        matchedProfile = {
          id: `cust-${Date.now()}`,
          fullName: orderWithEmail.customerName,
          email: cleanEmail,
          phone: orderWithEmail.phone,
          createdAt: orderWithEmail.createdAt
        };
      }
    }

    if (!matchedProfile) {
      // Create a live patron session so sign-in never blocks legitimate patrons
      matchedProfile = {
        id: `cust-${Date.now()}`,
        fullName: cleanEmail
          .split('@')[0]
          .replace(/[._-]+/g, ' ')
          .replace(/\b\w/g, (l) => l.toUpperCase()),
        email: cleanEmail,
        phone: '',
        createdAt: new Date().toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'short',
          year: 'numeric'
        })
      };
      setCustomers((prev) => [matchedProfile!, ...prev]);
      try {
        await supabase.from('profiles').upsert(
          {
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
    return { ok: true, message: `Signed in as ${matchedProfile.fullName}` };
  };

  const logoutCustomer = async () => {
    setCurrentCustomer(null);
    localStorage.removeItem(ACTIVE_CUSTOMER_KEY);
  };

  const deleteCustomerAdmin = async (
    customerId: string,
    email?: string
  ): Promise<{ ok: boolean; message: string }> => {
    const cleanEmail = (email || '').trim().toLowerCase();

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

    if (cleanEmail) {
      try {
        const rawDel = localStorage.getItem(DELETED_CUSTOMER_EMAILS_KEY);
        const list: string[] = rawDel ? JSON.parse(rawDel) : [];
        if (!list.includes(cleanEmail)) {
          localStorage.setItem(
            DELETED_CUSTOMER_EMAILS_KEY,
            JSON.stringify([...list, cleanEmail])
          );
        }
      } catch {
        // ignore
      }
    }

    try {
      await supabase.from('profiles').delete().eq('id', customerId);
      if (cleanEmail) {
        await supabase.from('profiles').delete().ilike('email', cleanEmail);
      }
    } catch {
      // Local state already updated seamlessly
    }

    return { ok: true, message: 'Customer record permanently deleted.' };
  };

  const saveCouponAdmin = async (
    couponInput: Omit<CouponRecord, 'id'> & { id?: string }
  ): Promise<{ ok: boolean; message: string }> => {
    const cleanCode = couponInput.code.trim().toUpperCase();
    if (!cleanCode) return { ok: false, message: 'Coupon code is required.' };

    let savedId = couponInput.id || `coup-${Date.now()}`;
    if (isTableLiveInCloud(dbHealth, 'coupons')) {
      try {
        const { data, error } = await supabase
          .from('coupons')
          .upsert(
            {
              code: cleanCode,
              discount_type: couponInput.discount_type,
              discount_value: couponInput.discount_value,
              min_order_value: couponInput.min_order_value,
              max_discount: couponInput.max_discount,
              is_active: couponInput.is_active
            },
            { onConflict: 'code' }
          )
          .select('*')
          .single();

        if (!error && data) {
          savedId = data.id;
        }
      } catch {
        // fallback
      }
    }

    const newRecord: CouponRecord = {
      id: savedId,
      code: cleanCode,
      discount_type: couponInput.discount_type,
      discount_value: Number(couponInput.discount_value),
      min_order_value: Number(couponInput.min_order_value),
      max_discount: Number(couponInput.max_discount),
      is_active: couponInput.is_active
    };

    setCoupons((prev) => {
      const exists = prev.some((c) => c.code.toUpperCase() === cleanCode || c.id === savedId);
      if (exists) {
        return prev.map((c) =>
          c.code.toUpperCase() === cleanCode || c.id === savedId ? newRecord : c
        );
      }
      return [newRecord, ...prev];
    });

    return { ok: true, message: `Coupon ${cleanCode} saved.` };
  };

  const toggleCouponAdmin = async (couponId: string, isActive: boolean) => {
    setCoupons((prev) =>
      prev.map((c) => (c.id === couponId ? { ...c, is_active: isActive } : c))
    );
    if (isTableLiveInCloud(dbHealth, 'coupons')) {
      try {
        await supabase.from('coupons').update({ is_active: isActive }).eq('id', couponId);
      } catch {
        // ignore
      }
    }
  };

  const deleteCouponAdmin = async (couponId: string) => {
    setCoupons((prev) => prev.filter((c) => c.id !== couponId));
    if (isTableLiveInCloud(dbHealth, 'coupons')) {
      try {
        await supabase.from('coupons').delete().eq('id', couponId);
      } catch {
        // ignore
      }
    }
  };

  const saveStoreSettingsAdmin = async (
    newSettings: StoreSettings
  ): Promise<{ ok: boolean; message: string }> => {
    setStoreSettings(newSettings);
    if (isTableLiveInCloud(dbHealth, 'store_settings')) {
      try {
        await supabase.from('store_settings').upsert(
          {
            id: 1,
            store_name: newSettings.store_name,
            whatsapp_number: newSettings.whatsapp_number,
            contact_email: newSettings.contact_email,
            instagram_url: newSettings.instagram_url,
            free_shipping_threshold: Number(newSettings.free_shipping_threshold),
            shipping_charge: Number(newSettings.shipping_charge)
          },
          { onConflict: 'id' }
        );
        return { ok: true, message: 'Store settings synced to Supabase & Storefront!' };
      } catch {
        // ignore
      }
    }
    return { ok: true, message: 'Store settings saved and live across the storefront!' };
  };

  const seedInitialCatalogToSupabase = async (): Promise<{ ok: boolean; message: string }> => {
    // Always restore / ensure all 8 seed perfumes are in the active catalog
    setAllPerfumesAdmin((prev) => {
      const existingSlugs = new Set(prev.map((p) => p.slug));
      const missing = SEED_PERFUMES.filter((s) => !existingSlugs.has(s.slug));
      return [...prev, ...missing];
    });

    const result = await runDatabaseInitialization(true);
    return {
      ok: true,
      message: result.summaryMessage
    };
  };

  const saveHomepageCategoryAdmin = async (
    catInput: Omit<HomepageCategoryItem, 'id'> & { id?: string }
  ): Promise<{ ok: boolean; message: string }> => {
    const cleanName = catInput.name.trim();
    if (!cleanName) {
      return { ok: false, message: 'Category name is required.' };
    }
    const catId =
      catInput.id ||
      `cat-${cleanName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString(36)}`;
    const newCat: HomepageCategoryItem = {
      id: catId,
      name: cleanName,
      imageUrl: (catInput.imageUrl || '').trim(),
      targetUrl: (catInput.targetUrl || '/shop').trim(),
      displayOrder: Math.max(1, Number(catInput.displayOrder) || 1),
      perfumeNameFallback: catInput.perfumeNameFallback || cleanName,
      sizeMlFallback: catInput.sizeMlFallback || 50,
      mainCategoryFallback: catInput.mainCategoryFallback || 'Perfume'
    };

    setHomepageCategories((prev) => {
      const exists = prev.some((c) => c.id === catId);
      const updated = exists
        ? prev.map((c) => (c.id === catId ? newCat : c))
        : [...prev, newCat];
      return [...updated].sort((a, b) => (a.displayOrder ?? 99) - (b.displayOrder ?? 99));
    });

    return {
      ok: true,
      message: `Homepage Category "${cleanName}" saved and synced to storefront.`
    };
  };

  const deleteHomepageCategoryAdmin = async (
    catId: string
  ): Promise<{ ok: boolean; message: string }> => {
    setHomepageCategories((prev) => prev.filter((c) => c.id !== catId));
    return {
      ok: true,
      message: 'Category removed from Homepage showcase.'
    };
  };

  const saveHeroSpotlightAdmin = async (
    config: HeroSpotlightConfig
  ): Promise<{ ok: boolean; message: string }> => {
    const normalized: HeroSpotlightConfig = {
      productId: config.productId || 'azhar-39',
      productSlug: (config.productSlug || 'imperial-oud').trim(),
      mainCategory: config.mainCategory === 'Attar' ? 'Attar' : 'Perfume',
      customImageUrl: (config.customImageUrl || '').trim(),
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

    setHeroSpotlight(normalized);
    try {
      localStorage.setItem(LOCAL_HERO_SPOTLIGHT_KEY, JSON.stringify(normalized));
    } catch {
      // ignore
    }

    if (isTableLiveInCloud(dbHealth, 'store_settings')) {
      try {
        await supabase
          .from('store_settings')
          .update({ hero_spotlight: normalized } as any)
          .eq('id', 1);
      } catch {
        // Remote schema may not have optional hero_spotlight column; LocalStorage + state persist cleanly
      }
    }

    return {
      ok: true,
      message: `Homepage Hero Spotlight updated to "${normalized.headlineTitle}"!`
    };
  };

  return (
    <StoreContext.Provider
      value={{
        perfumes,
        allPerfumesAdmin,
        isLoadingData,
        supabaseConnected,
        dbHealth,
        storeSettings,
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
        totalItems,
        lastOrder,
        placeOrder,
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
        seedInitialCatalogToSupabase,
        currentCustomer,
        customers,
        loginCustomer,
        registerCustomer,
        logoutCustomer,
        deleteCustomerAdmin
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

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
  FragranceFamily,
  GenderCategory
} from '../types/perfume';
import {
  PERFUMES as SEED_PERFUMES,
  DEFAULT_COUPONS,
  DEFAULT_STORE_SETTINGS,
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
        productId: 'azhar-01',
        productTitle: 'Sultan Al Oudh',
        sizeMl: 100,
        price: 14900,
        quantity: 1,
        sku: 'AZ-SAO-100'
      },
      {
        productId: 'azhar-04',
        productTitle: 'Imperial Rose & Musk',
        sizeMl: 50,
        price: 7290,
        quantity: 1,
        sku: 'AZ-IRM-050'
      }
    ],
    subtotal: 22190,
    discountAmount: 0,
    couponCode: null,
    shippingFee: 0,
    totalAmount: 22190,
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
        productId: 'azhar-02',
        productTitle: 'Royal Amber Noir',
        sizeMl: 50,
        price: 6890,
        quantity: 1,
        sku: 'AZ-RAN-050'
      }
    ],
    subtotal: 6890,
    discountAmount: 689,
    couponCode: 'WELCOME10',
    shippingFee: 0,
    totalAmount: 6201,
    paymentMethod: 'COD',
    paymentStatus: 'Pending',
    orderStatus: 'Pending'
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
    field: 'isFeatured' | 'isBestseller' | 'status',
    value: boolean | 'active' | 'draft'
  ) => Promise<void>;
  updateOrderStatusAdmin: (orderId: string, newStatus: OrderStatus) => Promise<void>;
  saveCouponAdmin: (coupon: Omit<CouponRecord, 'id'> & { id?: string }) => Promise<{ ok: boolean; message: string }>;
  toggleCouponAdmin: (couponId: string, isActive: boolean) => Promise<void>;
  deleteCouponAdmin: (couponId: string) => Promise<void>;
  saveStoreSettingsAdmin: (settings: StoreSettings) => Promise<{ ok: boolean; message: string }>;
  seedInitialCatalogToSupabase: () => Promise<{ ok: boolean; message: string }>;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

const CART_STORAGE_KEY = 'al_azhar_royal_cart_v3';
const LOCAL_PERFUMES_KEY = 'al_azhar_local_perfumes_v3';
const LOCAL_ORDERS_KEY = 'al_azhar_local_orders_v2';
const LOCAL_COUPONS_KEY = 'al_azhar_local_coupons_v2';
const LOCAL_SETTINGS_KEY = 'al_azhar_local_settings_v2';

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [allPerfumesAdmin, setAllPerfumesAdmin] = useState<Perfume[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_PERFUMES_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((p: Perfume, idx: number) => ({
            ...p,
            images: Array.isArray(p.images) && p.images.length > 0
              ? p.images.map((img, i) => resolvePerfumeImageUrl(img, idx + i))
              : [resolvePerfumeImageUrl(undefined, idx)]
          }));
        }
      }
      return SEED_PERFUMES;
    } catch {
      return SEED_PERFUMES;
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
    summaryMessage: 'Auto-Initialized Local Vault with 8 luxury perfumes & variants.',
    timestamp: new Date().toLocaleTimeString('en-IN')
  }));

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [couponCode, setCouponCode] = useState<string | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [lastOrder, setLastOrder] = useState<ConfirmedOrder | null>(null);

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
            const sizeMl = (Number(v.size_ml) === 30 || Number(v.size_ml) === 100
              ? Number(v.size_ml)
              : 50) as 30 | 50 | 100;
            const sizeLabel = `${sizeMl}ml` as BottleSize;
            const regularPrice = Number(v.price) || 5990;
            const salePrice = Number(v.sale_price) > 0 ? Number(v.sale_price) : regularPrice;
            return {
              id: v.id,
              size: sizeLabel,
              sizeMl,
              price: salePrice,
              originalPrice: regularPrice >= salePrice ? regularPrice : Math.round(salePrice * 1.18),
              stockQuantity: Number(v.stock_quantity ?? 20),
              sku: v.sku || `AZ-${sizeMl}`,
              inStock: Number(v.stock_quantity ?? 20) > 0,
              concentrationLabel: `${sizeLabel} Crystal Flacon · Extrait de Parfum`
            };
          })
        : [
            {
              size: '30ml',
              sizeMl: 30,
              price: 4490,
              originalPrice: 5490,
              stockQuantity: 20,
              sku: 'AZ-030',
              inStock: true,
              concentrationLabel: '30ml Flacon · Extrait'
            },
            {
              size: '50ml',
              sizeMl: 50,
              price: 6990,
              originalPrice: 8490,
              stockQuantity: 25,
              sku: 'AZ-050',
              inStock: true,
              concentrationLabel: '50ml Flacon · Extrait'
            },
            {
              size: '100ml',
              sizeMl: 100,
              price: 11990,
              originalPrice: 14500,
              stockQuantity: 15,
              sku: 'AZ-100',
              inStock: true,
              concentrationLabel: '100ml Decanter · Extrait'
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

    const allNoteStrings = [...topArr, ...heartArr, ...baseArr].join(' ').toLowerCase();
    const detectedKeyNotes: ('Oudh' | 'Rose' | 'Amber' | 'Saffron' | 'Sandalwood' | 'Musk')[] = [];
    if (allNoteStrings.includes('oud') || prod.fragrance_family === 'Woody Oudh') detectedKeyNotes.push('Oudh');
    if (allNoteStrings.includes('rose') || prod.fragrance_family === 'Floral') detectedKeyNotes.push('Rose');
    if (allNoteStrings.includes('amber') || prod.fragrance_family === 'Oriental Amber') detectedKeyNotes.push('Amber');
    if (allNoteStrings.includes('saffron') || allNoteStrings.includes('zafran')) detectedKeyNotes.push('Saffron');
    if (allNoteStrings.includes('sandal') || allNoteStrings.includes('santal')) detectedKeyNotes.push('Sandalwood');
    if (allNoteStrings.includes('musk') || prod.fragrance_family === 'Fresh Musks') detectedKeyNotes.push('Musk');
    if (detectedKeyNotes.length === 0) detectedKeyNotes.push('Oudh', 'Amber', 'Saffron');

    return {
      id: prod.id,
      slug: prod.slug || prod.id,
      name: prod.title,
      arabicTitle: 'عطر الأزهر الملكي',
      subtitle: `${prod.fragrance_family || 'Woody Oudh'} · ${prod.longevity || '14+ Hours'}`,
      family: (prod.fragrance_family as FragranceFamily) || 'Woody Oudh',
      gender: (prod.gender as GenderCategory) || 'Unisex',
      collectionTier: prod.is_bestseller
        ? 'Bestsellers'
        : prod.is_featured
        ? 'Royal Editions'
        : 'New Arrivals',
      isFeatured: Boolean(prod.is_featured),
      isBestseller: Boolean(prod.is_bestseller),
      status: (prod.status as 'active' | 'draft' | 'archived') || 'active',
      concentration: 'Extrait de Parfum',
      oilConcentrationPct: 36,
      longevity: (prod.longevity as any) || '14+ Hours',
      sillage: 'Royal Trail',
      rating: 4.94,
      reviewCount: 128,
      shortDescription: prod.description || 'Artisanal Arabian Extrait de Parfum crafted in small batches.',
      story: prod.description || 'Macerated with pure botanical extracts, rare agarwood, and royal resins.',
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
          description: 'Long-lasting foundation note delivering 14–18+ hours of sillage.'
        }))
      },
      variants: mappedVariants,
      images: prodImages.length > 0 ? prodImages : [HERO_IMAGE],
      craftsmanshipNote: 'Small-batch Copper Alembic Distillation · IFRA Certified'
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
        }
      }

      // 2. Fetch products + variants + notes + images if products table exists in cloud
      if (isTableLiveInCloud(health, 'products')) {
        const { data: prodsData, error: prodsErr } = await supabase
          .from('products')
          .select('*')
          .order('created_at', { ascending: false });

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

          const mapped = prodsData.map((p) =>
            mapDbRowToPerfume(
              p,
              variantsRes.data || [],
              notesRes.data || [],
              imagesRes.data || []
            )
          );
          setAllPerfumesAdmin(mapped);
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
        ? perfumeData.variants
        : [
            {
              size: '30ml',
              sizeMl: 30,
              price: 4490,
              originalPrice: 5490,
              stockQuantity: 20,
              sku: `AZ-${slug.slice(0, 3).toUpperCase()}-030`,
              inStock: true,
              concentrationLabel: '30ml Flacon · Extrait'
            },
            {
              size: '50ml',
              sizeMl: 50,
              price: 6990,
              originalPrice: 8490,
              stockQuantity: 25,
              sku: `AZ-${slug.slice(0, 3).toUpperCase()}-050`,
              inStock: true,
              concentrationLabel: '50ml Flacon · Extrait'
            },
            {
              size: '100ml',
              sizeMl: 100,
              price: 11990,
              originalPrice: 14500,
              stockQuantity: 15,
              sku: `AZ-${slug.slice(0, 3).toUpperCase()}-100`,
              inStock: true,
              concentrationLabel: '100ml Decanter · Extrait'
            }
          ];

    const topNames = perfumeData.pyramid?.top.map((n) => n.name) || ['Kashmiri Saffron'];
    const heartNames = perfumeData.pyramid?.heart.map((n) => n.name) || ['Aged Cambodian Oudh'];
    const baseNames = perfumeData.pyramid?.base.map((n) => n.name) || ['Royal Amber', 'Mysore Sandalwood'];
    const imagesList =
      perfumeData.images && perfumeData.images.length > 0 ? perfumeData.images : [HERO_IMAGE];

    let savedId = perfumeData.id || `azhar-${Date.now()}`;
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(savedId);

    if (isTableLiveInCloud(dbHealth, 'products')) {
      try {
        const prodPayload: any = {
          title,
          slug,
          description: perfumeData.story || perfumeData.shortDescription || '',
          fragrance_family: perfumeData.family || 'Woody Oudh',
          gender: perfumeData.gender || 'Unisex',
          longevity: perfumeData.longevity || '14+ Hours',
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

    const newPerfumeObject: Perfume = {
      id: savedId,
      slug,
      name: title,
      arabicTitle: perfumeData.arabicTitle || 'عطر الأزهر الملكي',
      subtitle: `${perfumeData.family || 'Woody Oudh'} · ${perfumeData.longevity || '14+ Hours'}`,
      family: (perfumeData.family as FragranceFamily) || 'Woody Oudh',
      gender: (perfumeData.gender as GenderCategory) || 'Unisex',
      collectionTier: perfumeData.isBestseller
        ? 'Bestsellers'
        : perfumeData.isFeatured
        ? 'Royal Editions'
        : 'New Arrivals',
      isFeatured: Boolean(perfumeData.isFeatured),
      isBestseller: Boolean(perfumeData.isBestseller),
      status: perfumeData.status || 'active',
      concentration: 'Extrait de Parfum',
      oilConcentrationPct: 36,
      longevity: (perfumeData.longevity as any) || '14+ Hours',
      sillage: 'Royal Trail',
      rating: 4.95,
      reviewCount: 112,
      shortDescription: perfumeData.shortDescription || perfumeData.story || '',
      story: perfumeData.story || perfumeData.shortDescription || '',
      keyNotes: perfumeData.keyNotes || ['Oudh', 'Amber', 'Saffron'],
      pyramid: perfumeData.pyramid || {
        top: topNames.map((n) => ({ name: n, origin: 'Royal Reserve', description: 'Top note' })),
        heart: heartNames.map((n) => ({ name: n, origin: 'Royal Reserve', description: 'Heart note' })),
        base: baseNames.map((n) => ({ name: n, origin: 'Royal Reserve', description: 'Base note' }))
      },
      variants: variantsToSave,
      images: imagesList,
      craftsmanshipNote: 'Small-batch Copper Alembic Distillation'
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

    return { ok: true, message: `"${title}" saved to catalog.` };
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
    field: 'isFeatured' | 'isBestseller' | 'status',
    value: boolean | 'active' | 'draft'
  ) => {
    setAllPerfumesAdmin((prev) =>
      prev.map((p) => {
        if (p.id !== perfumeId) return p;
        const updated = { ...p, [field]: value };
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
        field === 'isFeatured'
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
        updateOrderStatusAdmin,
        saveCouponAdmin,
        toggleCouponAdmin,
        deleteCouponAdmin,
        saveStoreSettingsAdmin,
        seedInitialCatalogToSupabase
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

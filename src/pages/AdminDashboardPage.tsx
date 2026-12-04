import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Sparkles,
  Package,
  TicketPercent,
  Settings,
  LogOut,
  Plus,
  Trash2,
  Edit3,
  Upload,
  Check,
  MessageCircle,
  ExternalLink,
  X,
  ShieldCheck,
  Search,
  Users,
  Printer,
  AlertTriangle,
  Droplets,
  Layers,
  Star,
  RefreshCw,
  CreditCard,
  Truck,
  ArrowUpDown
} from 'lucide-react';
import { useStore, normalizeShippingPaymentSettings } from '../context/StoreContext';
import {
  Perfume,
  MainCategory,
  SubCategory,
  PERFUME_SUBCATEGORIES,
  ATTAR_SUBCATEGORIES,
  GenderCategory,
  OrderStatus,
  SizeVariant,
  StoreSettings,
  PaymentSettings,
  ShippingPaymentSettings,
  OnlineDiscountType,
  ConfirmedOrder,
  CustomerProfile,
  HomepageFeatureBadge,
  HomepageCategoryItem,
  HeroSpotlightConfig,
  ProductReview
} from '../types/perfume';
import {
  getCustomUploadedImages,
  isDefaultPlaceholderImageUrl,
  extractProductImagesStoragePath,
  appendImageCacheBuster,
  DEFAULT_HERO_SPOTLIGHT
} from '../data/storeDefaults';
import { supabase } from '../lib/supabase';
import { SUPABASE_SQL_SCHEMA } from '../lib/schemaSql';
import { ADMIN_SESSION_STORAGE_KEY, isAuthorizedAdminUser } from './AdminLoginPage';
import { PerfumeBottleDisplay } from '../components/PerfumeBottleDisplay';
import { OrderReceiptModal } from '../components/OrderReceiptModal';

type AdminTab =
  | 'overview'
  | 'perfumes'
  | 'categories'
  | 'hero'
  | 'orders'
  | 'customers'
  | 'reviews'
  | 'coupons'
  | 'shipping_payment'
  | 'settings';
const GENDERS: GenderCategory[] = ['Unisex', 'Men', 'Women'];
const LONGEVITIES: ('10-14 Hours' | '12-16 Hours' | '14+ Hours' | '18+ Hours')[] = [
  '10-14 Hours',
  '12-16 Hours',
  '14+ Hours',
  '18+ Hours'
];
const ORDER_STATUSES: OrderStatus[] = [
  'Confirmed',
  'Pending',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled'
];

const CATEGORY_FILTER_PRESETS: { label: string; url: string }[] = [
  { label: 'All Perfumes (Main Category)', url: '/shop?category=Perfume' },
  { label: 'All Attars (Main Category)', url: '/shop?category=Attar' },
  { label: 'Perfume · Woody & Oudh', url: '/shop?category=Perfume&subCategory=Woody+%26+Oudh' },
  { label: 'Perfume · Amber & Oriental', url: '/shop?category=Perfume&subCategory=Amber+%26+Oriental' },
  { label: 'Perfume · Floral & Musky', url: '/shop?category=Perfume&subCategory=Floral+%26+Musky' },
  { label: 'Perfume · Fresh & Aquatic', url: '/shop?category=Perfume&subCategory=Fresh+%26+Aquatic' },
  { label: 'Perfume · Sweet & Gourmand', url: '/shop?category=Perfume&subCategory=Sweet+%26+Gourmand' },
  { label: 'Perfume · Royal Reserves', url: '/shop?category=Perfume&subCategory=Royal+Reserves' },
  { label: 'Attar · Pure Ruh & Oudh', url: '/shop?category=Attar&subCategory=Pure+Ruh+%26+Oudh' },
  { label: 'Attar · Floral Attars', url: '/shop?category=Attar&subCategory=Floral+Attars' },
  { label: 'Attar · Musk & Amber', url: '/shop?category=Attar&subCategory=Musk+%26+Amber' },
  { label: 'Attar · Traditional Heritage', url: '/shop?category=Attar&subCategory=Traditional+Heritage' },
  { label: 'Attar · Daily Roll-On', url: '/shop?category=Attar&subCategory=Daily+Roll-On' },
  { label: 'Complete Fragrance Vault (/shop)', url: '/shop' }
];

const MAX_DATA_URL_CHARS = 195000; // Strictly < 150KB binary payload in Base64

function dataUrlToBlob(dataUrl: string): Blob | null {
  try {
    const parts = dataUrl.split(',');
    if (parts.length < 2) return null;
    const mimeMatch = parts[0].match(/:(.*?);/);
    const mime = mimeMatch ? mimeMatch[1] : 'image/jpeg';
    const bstr = atob(parts[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }
    return new Blob([u8arr], { type: mime });
  } catch {
    return null;
  }
}

/**
 * Compresses and resizes an uploaded image File using HTML5 Canvas so that
 * resulting JPEG Data URLs are strictly under 150KB for fast cross-device Supabase sync.
 */
async function compressImageFileToDataUrl(
  file: File,
  maxDimension = 700,
  quality = 0.78
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.onload = () => {
      const dataUrl = reader.result as string;
      const img = new Image();
      img.onerror = () => resolve(dataUrl);
      img.onload = () => {
        try {
          let dim = maxDimension;
          let q = quality;
          let result = dataUrl;

          for (let attempt = 0; attempt < 6; attempt++) {
            let width = img.naturalWidth || img.width || 800;
            let height = img.naturalHeight || img.height || 800;
            if (width > dim || height > dim) {
              if (width >= height) {
                height = Math.round((height * dim) / width);
                width = dim;
              } else {
                width = Math.round((width * dim) / height);
                height = dim;
              }
            }
            const canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            if (!ctx) {
              resolve(dataUrl);
              return;
            }
            ctx.fillStyle = '#FAF7F2';
            ctx.fillRect(0, 0, width, height);
            ctx.drawImage(img, 0, 0, width, height);
            result = canvas.toDataURL('image/jpeg', q);
            if (result.length <= MAX_DATA_URL_CHARS) {
              break;
            }
            q = Math.max(0.4, q - 0.1);
            dim = Math.max(360, Math.round(dim * 0.8));
          }

          resolve(result);
        } catch {
          resolve(dataUrl);
        }
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

async function uploadCompressedImageAsset(
  file: File,
  folder: 'perfumes' | 'categories' | 'hero',
  maxDimension = 700,
  quality = 0.78
): Promise<string> {
  const DIRECT_UPLOAD_MAX_BYTES = 220 * 1024; // Skip extra canvas re-encoding for already-optimized ~80-220KB images
  const ts = Date.now();
  const randomSlug = Math.random().toString(36).slice(2);

  let payloadBlob: Blob | File = file;
  let contentType = file.type || 'image/jpeg';
  let ext = 'jpg';

  if (file.size <= DIRECT_UPLOAD_MAX_BYTES && /^image\/(jpeg|jpg|png|webp|avif)$/i.test(contentType)) {
    const extMatch = contentType.split('/')[1]?.toLowerCase();
    ext = extMatch === 'jpeg' ? 'jpg' : extMatch || 'jpg';
  } else {
    const compressedDataUrl = await compressImageFileToDataUrl(file, maxDimension, quality);
    const blob = dataUrlToBlob(compressedDataUrl);
    if (blob) {
      payloadBlob = blob;
      contentType = 'image/jpeg';
      ext = 'jpg';
    }
  }

  const filePath = `${folder}/${ts}-${randomSlug}.${ext}`;
  const { error: uploadError } = await supabase.storage
    .from('product-images')
    .upload(filePath, payloadBlob, {
      upsert: true,
      contentType,
      cacheControl: '31536000'
    });

  if (uploadError) {
    throw new Error(
      `Supabase Storage upload failed (${uploadError.message}). Ensure the "product-images" bucket allows uploads.`
    );
  }

  const { data: pubUrl } = supabase.storage.from('product-images').getPublicUrl(filePath);
  if (!pubUrl?.publicUrl || !pubUrl.publicUrl.startsWith('http')) {
    throw new Error('Supabase Storage did not return a public HTTPS URL for the uploaded image.');
  }

  return appendImageCacheBuster(pubUrl.publicUrl, ts);
}

export const AdminDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    allPerfumesAdmin,
    supabaseConnected,
    cloudSyncError,
    isLoadingData,
    refreshStoreData,
    homepageCategories,
    heroSpotlight,
    orders,
    customers,
    coupons,
    storeSettings,
    paymentSettings,
    shippingPaymentSettings,
    formatINR,
    savePerfumeAdmin,
    deletePerfumeAdmin,
    togglePerfumeFlagAdmin,
    updateHomepageCurationAdmin,
    setAllHomepageVisibilityAdmin,
    saveHomepageCategoryAdmin,
    deleteHomepageCategoryAdmin,
    saveHeroSpotlightAdmin,
    updateOrderStatusAdmin,
    deleteOrderAdmin,
    deleteCustomerAdmin,
    saveCouponAdmin,
    toggleCouponAdmin,
    deleteCouponAdmin,
    saveStoreSettingsAdmin,
    savePaymentSettingsAdmin,
    saveShippingPaymentSettingsAdmin,
    seedInitialCatalogToSupabase,
    reviews,
    addProductReview,
    deleteProductReviewAdmin
  } = useStore();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [adminEmail, setAdminEmail] = useState<string>('');
  const [authChecked, setAuthChecked] = useState<boolean>(false);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  // Customer, Order & Review Modals / Filters
  const [customerSearchQuery, setCustomerSearchQuery] = useState('');
  const [selectedReceiptOrder, setSelectedReceiptOrder] = useState<ConfirmedOrder | null>(null);
  const [customerToDelete, setCustomerToDelete] = useState<CustomerProfile | null>(null);
  const [orderToDelete, setOrderToDelete] = useState<ConfirmedOrder | null>(null);
  const [reviewSearchQuery, setReviewSearchQuery] = useState('');
  const [reviewRatingFilter, setReviewRatingFilter] = useState<'ALL' | number>('ALL');
  const [reviewToDelete, setReviewToDelete] = useState<ProductReview | null>(null);
  const [adminRevProductSlug, setAdminRevProductSlug] = useState<string>('imperial-oud');
  const [adminRevName, setAdminRevName] = useState<string>('');
  const [adminRevRating, setAdminRevRating] = useState<number>(5);
  const [adminRevSize, setAdminRevSize] = useState<string>('50ml');
  const [adminRevTitle, setAdminRevTitle] = useState<string>('');
  const [adminRevComment, setAdminRevComment] = useState<string>('');

  // Category Management Modal & Delete Confirmation State
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [catName, setCatName] = useState('');
  const [catImageUrl, setCatImageUrl] = useState('');
  const [catTargetUrl, setCatTargetUrl] = useState('/shop?category=Perfume');
  const [catDisplayOrder, setCatDisplayOrder] = useState<number>(1);
  const [catMainFallback, setCatMainFallback] = useState<MainCategory>('Perfume');
  const [uploadingCategoryImage, setUploadingCategoryImage] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState<HomepageCategoryItem | null>(null);

  // Perfume & Attar Editor Modal State + Filter Tabs + Homepage Curation Drawer
  const [adminSearchQuery, setAdminSearchQuery] = useState('');
  const [adminCategoryFilter, setAdminCategoryFilter] = useState<
    'ALL' | MainCategory | 'ON_HOMEPAGE'
  >('ALL');
  const [adminProductSort, setAdminProductSort] = useState<'name_asc' | 'name_desc'>('name_asc');
  const [isHomepageDrawerOpen, setIsHomepageDrawerOpen] = useState(false);
  const [homepageDrawerFilter, setHomepageDrawerFilter] = useState<
    'ON_HOMEPAGE' | 'ALL_PERFUMES' | 'ALL_ATTARS'
  >('ON_HOMEPAGE');
  const [homepageDrawerSearch, setHomepageDrawerSearch] = useState('');

  const [isPerfumeModalOpen, setIsPerfumeModalOpen] = useState(false);
  const [editingPerfumeId, setEditingPerfumeId] = useState<string | null>(null);
  const [pTitle, setPTitle] = useState('');
  const [pSlug, setPSlug] = useState('');
  const [pMainCategory, setPMainCategory] = useState<MainCategory>('Perfume');
  const [pSubCategory, setPSubCategory] = useState<SubCategory>('Woody & Oudh');
  const [isCustomSubCategory, setIsCustomSubCategory] = useState(false);
  const [customSubCategoryInput, setCustomSubCategoryInput] = useState('');
  const [pGender, setPGender] = useState<GenderCategory>('Unisex');
  const [pLongevity, setPLongevity] = useState<'10-14 Hours' | '12-16 Hours' | '14+ Hours' | '18+ Hours'>('12-16 Hours');
  const [pDescription, setPDescription] = useState('');
  const [pIsFeatured, setPIsFeatured] = useState(true);
  const [pIsBestseller, setPIsBestseller] = useState(false);
  const [pShowOnHomepage, setPShowOnHomepage] = useState(true);
  const [pHomepageBadge, setPHomepageBadge] = useState<HomepageFeatureBadge>('Royal Pick');
  const [pHomepageOrder, setPHomepageOrder] = useState<number>(10);
  const [pStatus, setPStatus] = useState<'active' | 'draft'>('active');
  const [pTopNotes, setPTopNotes] = useState('Kashmiri Saffron, Bergamot');
  const [pHeartNotes, setPHeartNotes] = useState('Aged Cambodian Oudh, Taif Rose');
  const [pBaseNotes, setPBaseNotes] = useState('Royal Ambergris, Mysore Sandalwood');
  const [pImages, setPImages] = useState<string[]>([]);
  const [unsavedUploadedUrls, setUnsavedUploadedUrls] = useState<string[]>([]);
  const [brokenImageUrls, setBrokenImageUrls] = useState<Record<string, boolean>>({});
  const [newImageUrl, setNewImageUrl] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [isSavingPerfume, setIsSavingPerfume] = useState(false);
  const [isSeedingCatalog, setIsSeedingCatalog] = useState(false);
  const [dbSyncErrorBanner, setDbSyncErrorBanner] = useState<string | null>(null);
  const [pVariants, setPVariants] = useState<SizeVariant[]>([]);
  const [variantFormError, setVariantFormError] = useState<string | null>(null);

  // Coupon Form State
  const [cCode, setCCode] = useState('');
  const [cType, setCType] = useState<'percentage' | 'fixed'>('percentage');
  const [cValue, setCValue] = useState<number>(10);
  const [cMinOrder, setCMinOrder] = useState<number>(999);
  const [cMaxDiscount, setCMaxDiscount] = useState<number>(2000);

  // Store Settings Form State
  const [settingsForm, setSettingsForm] = useState<StoreSettings>(storeSettings);
  const [paymentForm, setPaymentForm] = useState<PaymentSettings>(paymentSettings);
  const [shippingPaymentForm, setShippingPaymentForm] = useState<ShippingPaymentSettings>(
    shippingPaymentSettings
  );
  const [isLoadingShippingRules, setIsLoadingShippingRules] = useState(false);
  const [isSavingShippingRules, setIsSavingShippingRules] = useState(false);

  // Hero Spotlight Form State
  const [heroForm, setHeroForm] = useState<HeroSpotlightConfig>(heroSpotlight);
  const [uploadingHeroImage, setUploadingHeroImage] = useState(false);

  useEffect(() => {
    setSettingsForm(storeSettings);
  }, [storeSettings]);

  useEffect(() => {
    setPaymentForm(paymentSettings);
  }, [paymentSettings]);

  useEffect(() => {
    setShippingPaymentForm(shippingPaymentSettings);
  }, [shippingPaymentSettings]);

  useEffect(() => {
    setHeroForm(heroSpotlight);
  }, [heroSpotlight]);

  // Fetch freshest row id = 1 from shipping_payment_settings whenever opening the Shipping & Payment tab
  useEffect(() => {
    if (activeTab !== 'shipping_payment') return;
    let cancelled = false;
    setIsLoadingShippingRules(true);
    (async () => {
      try {
        const { data, error } = await supabase
          .from('shipping_payment_settings')
          .select('*')
          .eq('id', 1)
          .maybeSingle();
        if (!cancelled && !error && data) {
          setShippingPaymentForm(normalizeShippingPaymentSettings(data));
        }
      } catch {
        // Keep context fallback values silently
      } finally {
        if (!cancelled) {
          setIsLoadingShippingRules(false);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [activeTab]);

  // Strict Admin Auth Guard: Require live verified Supabase Auth session & admin account check
  useEffect(() => {
    let isMounted = true;

    const verifyAuth = async () => {
      try {
        const { data } = await supabase.auth.getSession();
        if (!isMounted) return;

        if (data.session?.user && isAuthorizedAdminUser(data.session.user)) {
          const email = data.session.user.email || '';
          setAdminEmail(email);
          localStorage.setItem(
            ADMIN_SESSION_STORAGE_KEY,
            JSON.stringify({ email, mode: 'supabase', ts: Date.now() })
          );
          setAuthChecked(true);
          return;
        }

        localStorage.removeItem(ADMIN_SESSION_STORAGE_KEY);
        navigate('/admin/login', { replace: true });
      } catch {
        localStorage.removeItem(ADMIN_SESSION_STORAGE_KEY);
        if (isMounted) {
          navigate('/admin/login', { replace: true });
        }
      }
    };

    verifyAuth();

    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      if (!isMounted) return;
      if (session?.user && isAuthorizedAdminUser(session.user)) {
        setAdminEmail(session.user.email || '');
        localStorage.setItem(
          ADMIN_SESSION_STORAGE_KEY,
          JSON.stringify({ email: session.user.email || '', mode: 'supabase', ts: Date.now() })
        );
        setAuthChecked(true);
      } else if (event === 'SIGNED_OUT' || !session?.user) {
        localStorage.removeItem(ADMIN_SESSION_STORAGE_KEY);
        navigate('/admin/login', { replace: true });
      }
    });

    return () => {
      isMounted = false;
      authListener.subscription.unsubscribe();
    };
  }, [navigate]);

  const showToast = (msg: string) => {
    setStatusBanner(msg);
    setTimeout(() => setStatusBanner(null), 5000);
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    localStorage.removeItem(ADMIN_SESSION_STORAGE_KEY);
    navigate('/admin/login');
  };

  const getDefaultAttarVariants = (skuPrefix = 'ATTAR'): SizeVariant[] => [
    {
      size: '6ml',
      sizeMl: 6,
      price: 499,
      originalPrice: 699,
      stockQuantity: 45,
      sku: `AZ-${skuPrefix}-06ML`,
      inStock: true,
      concentrationLabel: '6ml Roll-On · Pure Non-Alcoholic Attar'
    },
    {
      size: '12ml',
      sizeMl: 12,
      price: 899,
      originalPrice: 1199,
      stockQuantity: 35,
      sku: `AZ-${skuPrefix}-12ML`,
      inStock: true,
      concentrationLabel: '12ml Tola · Pure Non-Alcoholic Attar'
    }
  ];

  const getDefaultPerfumeVariants = (skuPrefix = 'NEW'): SizeVariant[] => [
    {
      size: '50ml',
      sizeMl: 50,
      price: 999,
      originalPrice: 1399,
      stockQuantity: 45,
      sku: `AZ-${skuPrefix}-050`,
      inStock: true,
      concentrationLabel: '50ml Flacon · Extrait de Parfum'
    }
  ];

  // Smart Main Category Switcher inside the Add/Edit Modal
  const handleSelectMainCategoryInModal = (nextMain: MainCategory) => {
    setPMainCategory(nextMain);
    setIsCustomSubCategory(false);
    setCustomSubCategoryInput('');

    if (nextMain === 'Attar') {
      // Automatically switch available sub-category to Attar options
      if (!ATTAR_SUBCATEGORIES.includes(pSubCategory as any)) {
        setPSubCategory('Pure Ruh & Oudh');
      }
      setPLongevity('18+ Hours');
      // Smart Size Suggestion: Pre-fill default size as 6ml / 12ml when switching to Attar on a new product or untouched default
      const isUntouchedPerfumeDefault =
        !editingPerfumeId &&
        pVariants.length === 1 &&
        pVariants[0].size.toLowerCase() === '50ml';
      if (isUntouchedPerfumeDefault || pVariants.length === 0) {
        setPVariants(getDefaultAttarVariants());
      }
    } else {
      // Automatically switch available sub-category to Perfume options
      if (!PERFUME_SUBCATEGORIES.includes(pSubCategory as any)) {
        setPSubCategory('Woody & Oudh');
      }
      setPLongevity('12-16 Hours');
      const isUntouchedAttarDefault =
        !editingPerfumeId &&
        pVariants.length === 2 &&
        pVariants[0].size.toLowerCase() === '6ml' &&
        pVariants[1].size.toLowerCase() === '12ml';
      if (isUntouchedAttarDefault || pVariants.length === 0) {
        setPVariants(getDefaultPerfumeVariants());
      }
    }
  };

  // Open Perfume / Attar Editor for Create or Edit
  const openCreatePerfumeModal = (initialMainCategory: MainCategory = 'Perfume') => {
    setEditingPerfumeId(null);
    setVariantFormError(null);
    setPTitle('');
    setPSlug('');
    setPMainCategory(initialMainCategory);
    setPSubCategory(
      initialMainCategory === 'Attar' ? 'Pure Ruh & Oudh' : 'Woody & Oudh'
    );
    setIsCustomSubCategory(false);
    setCustomSubCategoryInput('');
    setPGender('Unisex');
    setPLongevity(initialMainCategory === 'Attar' ? '18+ Hours' : '12-16 Hours');
    setPDescription(
      initialMainCategory === 'Attar'
        ? '100% non-alcoholic pure concentrated royal attar oil hydro-distilled in copper Deg-Bhapka alembics.'
        : 'Hand-blended Arabian Extrait de Parfum macerated with rare agarwood, saffron, and natural resins.'
    );
    setPIsFeatured(true);
    setPIsBestseller(false);
    setPShowOnHomepage(true);
    setPHomepageBadge('Royal Pick');
    setPHomepageOrder(10);
    setPStatus('active');
    setPTopNotes('Kashmiri Saffron, Black Cardamom');
    setPHeartNotes('Aged Cambodian Oudh, Taif Rose Otto');
    setPBaseNotes('Royal Ambergris, Mysore Sandalwood');
    setPImages([]);
    setUnsavedUploadedUrls([]);
    // Smart default variants: 6ml / 12ml for Attar, 50ml for Perfume
    setPVariants(
      initialMainCategory === 'Attar'
        ? getDefaultAttarVariants()
        : getDefaultPerfumeVariants()
    );
    setIsPerfumeModalOpen(true);
  };

  const openEditPerfumeModal = (perfume: Perfume) => {
    const mainCat: MainCategory = perfume.mainCategory === 'Attar' ? 'Attar' : 'Perfume';
    const subCat: SubCategory =
      perfume.subCategory || perfume.family || (mainCat === 'Attar' ? 'Pure Ruh & Oudh' : 'Woody & Oudh');
    const standardSubs: readonly string[] = mainCat === 'Attar' ? ATTAR_SUBCATEGORIES : PERFUME_SUBCATEGORIES;
    const isCustom = !standardSubs.includes(subCat);

    setEditingPerfumeId(perfume.id);
    setVariantFormError(null);
    setPTitle(perfume.name);
    setPSlug(perfume.slug);
    setPMainCategory(mainCat);
    setPSubCategory(subCat);
    setIsCustomSubCategory(isCustom);
    setCustomSubCategoryInput(isCustom ? subCat : '');
    setPGender(perfume.gender);
    setPLongevity(perfume.longevity);
    setPDescription(perfume.story || perfume.shortDescription);
    setPIsFeatured(perfume.isFeatured);
    setPIsBestseller(perfume.isBestseller);
    setPShowOnHomepage(Boolean(perfume.showOnHomepage));
    setPHomepageBadge(
      perfume.homepageBadge ||
        (perfume.isBestseller ? 'Bestseller' : perfume.isFeatured ? 'Royal Pick' : 'New Arrival')
    );
    setPHomepageOrder(typeof perfume.homepageOrder === 'number' ? perfume.homepageOrder : 10);
    setPStatus(perfume.status === 'draft' ? 'draft' : 'active');
    setPTopNotes(perfume.pyramid.top.map((n) => n.name).join(', '));
    setPHeartNotes(perfume.pyramid.heart.map((n) => n.name).join(', '));
    setPBaseNotes(perfume.pyramid.base.map((n) => n.name).join(', '));
    // Populate pImages with actual custom uploaded images so admin sees their real uploaded gallery
    setPImages(getCustomUploadedImages(perfume));
    setUnsavedUploadedUrls([]);
    setPVariants(
      perfume.variants && perfume.variants.length > 0
        ? perfume.variants.map((v) => {
            const matchNum = String(v.size || '').match(/(\d+(?:\.\d+)?)/);
            const parsedMl = matchNum ? Math.round(parseFloat(matchNum[1])) : v.sizeMl || 50;
            return {
              ...v,
              sizeMl: parsedMl,
              inStock: v.inStock !== false && (v.stockQuantity ?? 30) > 0
            };
          })
        : mainCat === 'Attar'
        ? getDefaultAttarVariants()
        : getDefaultPerfumeVariants()
    );
    setIsPerfumeModalOpen(true);
  };

  const handleVariantChange = (
    idx: number,
    field: 'size' | 'price' | 'originalPrice' | 'stockQuantity' | 'sku' | 'inStock',
    val: string | number | boolean
  ) => {
    setVariantFormError(null);
    setPVariants((prev) =>
      prev.map((v, i) => {
        if (i !== idx) return v;
        if (field === 'size') {
          const rawLabel = String(val);
          const matchNum = rawLabel.match(/(\d+(?:\.\d+)?)/);
          const parsedMl = matchNum ? Math.max(1, Math.round(parseFloat(matchNum[1]))) : v.sizeMl || 50;
          return {
            ...v,
            size: rawLabel,
            sizeMl: parsedMl,
            concentrationLabel: `${rawLabel.trim() || `${parsedMl}ml`} Flacon · Extrait de Parfum`
          };
        }
        if (field === 'inStock') {
          const nextInStock = Boolean(val);
          return {
            ...v,
            inStock: nextInStock,
            stockQuantity: nextInStock ? Math.max(1, v.stockQuantity || 25) : 0
          };
        }
        if (field === 'stockQuantity') {
          const qty = Math.max(0, Number(val) || 0);
          return {
            ...v,
            stockQuantity: qty,
            inStock: qty > 0
          };
        }
        return { ...v, [field]: val };
      })
    );
  };

  const handleAddVariantRow = (
    presetSize?: string,
    presetPrice?: number,
    presetMrp?: number
  ) => {
    setVariantFormError(null);
    const label = presetSize || '';
    const matchNum = label.match(/(\d+(?:\.\d+)?)/);
    const parsedMl = matchNum ? Math.round(parseFloat(matchNum[1])) : 50;
    const prefix = (pTitle || 'NEW')
      .replace(/[^a-zA-Z0-9]/g, '')
      .slice(0, 3)
      .toUpperCase() || 'NEW';

    setPVariants((prev) => [
      ...prev,
      {
        size: label,
        sizeMl: parsedMl,
        price: presetPrice ?? 499,
        originalPrice: presetMrp ?? 699,
        stockQuantity: 30,
        sku: `AZ-${prefix}-${parsedMl || prev.length + 1}`,
        inStock: true,
        concentrationLabel: `${label || 'Custom'} Flacon · Extrait de Parfum`
      }
    ]);
  };

  const handleRemoveVariantRow = (idx: number) => {
    if (pVariants.length <= 1) {
      setVariantFormError('At least 1 bottle size variant is required per perfume.');
      return;
    }
    setVariantFormError(null);
    setPVariants((prev) => prev.filter((_, i) => i !== idx));
  };

  // Multi-Image Gallery Upload with <150KB Client-Side Canvas Compression + Supabase Storage Upload
  const handleImageFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;
    const files: File[] = Array.from(fileList);
    setUploadingImage(true);

    try {
      const uploadedUrls: string[] = [];

      for (const file of files) {
        const finalUrl = await uploadCompressedImageAsset(file, 'perfumes', 700, 0.75);
        uploadedUrls.push(finalUrl);
      }

      if (uploadedUrls.length > 0) {
        setUnsavedUploadedUrls((prev) => [...prev, ...uploadedUrls]);
        setBrokenImageUrls((prev) => {
          const next = { ...prev };
          for (const url of uploadedUrls) delete next[url];
          return next;
        });
        setPImages((prev) => {
          const cleanPrev = prev.filter((img) => !isDefaultPlaceholderImageUrl(img));
          return [...cleanPrev, ...uploadedUrls];
        });
        showToast(
          `${uploadedUrls.length} ${
            uploadedUrls.length === 1 ? 'photo' : 'photos'
          } uploaded to Supabase Storage & ready to save.`
        );
      }
    } catch (err: any) {
      const msg = err?.message || 'Image upload to Supabase Storage failed. Please try again.';
      setDbSyncErrorBanner(msg);
      showToast(msg);
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  };

  // Replace the primary product image directly so saving removes the old URL from DB & deletes the old file from Supabase Storage
  const handleReplacePrimaryImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const uploadedUrl = await uploadCompressedImageAsset(file, 'perfumes', 700, 0.75);
      const previousPrimary = pImages[0];
      setUnsavedUploadedUrls((prev) => [...prev, uploadedUrl]);
      setBrokenImageUrls((prev) => {
        const next = { ...prev };
        delete next[uploadedUrl];
        return next;
      });
      setPImages((prev) => {
        const cleanPrev = prev.filter((img) => !isDefaultPlaceholderImageUrl(img));
        if (cleanPrev.length === 0) return [uploadedUrl];
        return [uploadedUrl, ...cleanPrev.slice(1)];
      });

      // If previousPrimary was freshly uploaded during this modal session and never saved yet, clean it up immediately
      if (previousPrimary && unsavedUploadedUrls.includes(previousPrimary)) {
        setUnsavedUploadedUrls((prev) => prev.filter((u) => u !== previousPrimary));
        const storagePath = extractProductImagesStoragePath(previousPrimary);
        if (storagePath) {
          void Promise.resolve(supabase.storage.from('product-images').remove([storagePath])).catch(
            () => undefined
          );
        }
      }

      showToast('Main photo replaced in Supabase Storage — click Save to remove the old image permanently.');
    } catch (err: any) {
      const msg = err?.message || 'Image upload to Supabase Storage failed. Please try again.';
      setDbSyncErrorBanner(msg);
      showToast(msg);
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  };

  const handleRemoveGalleryImage = async (indexToRemove: number) => {
    const targetUrl = pImages[indexToRemove];
    setPImages((prev) => prev.filter((_, idx) => idx !== indexToRemove));

    // If this photo was freshly uploaded during the current modal session and never saved to the product row yet, delete it from storage immediately
    if (targetUrl && unsavedUploadedUrls.includes(targetUrl)) {
      setUnsavedUploadedUrls((prev) => prev.filter((u) => u !== targetUrl));
      const storagePath = extractProductImagesStoragePath(targetUrl);
      if (storagePath) {
        try {
          await supabase.storage.from('product-images').remove([storagePath]);
        } catch {
          // Ignore storage cleanup error
        }
      }
    }
  };

  const handleSetPrimaryCoverImage = (idx: number) => {
    setPImages((prev) => {
      if (idx <= 0 || idx >= prev.length) return prev;
      const selected = prev[idx];
      const remaining = prev.filter((_, i) => i !== idx);
      return [selected, ...remaining];
    });
    showToast('Primary cover photo updated (★ Main).');
  };

  const handleAddImageUrl = () => {
    const trimmed = newImageUrl.trim();
    if (!trimmed) return;
    if (!/^https?:\/\//i.test(trimmed)) {
      showToast('Please enter a valid public https:// image URL (base64 data URIs are not allowed).');
      return;
    }
    const formattedUrl = appendImageCacheBuster(trimmed);
    setBrokenImageUrls((prev) => {
      const next = { ...prev };
      delete next[formattedUrl];
      return next;
    });
    setPImages((prev) => [
      ...prev.filter((img) => !isDefaultPlaceholderImageUrl(img)),
      formattedUrl
    ]);
    setNewImageUrl('');
  };

  const handleClosePerfumeModal = () => {
    if (isSavingPerfume) return;
    const abandonedPaths = Array.from(
      new Set(
        unsavedUploadedUrls
          .map((u) => extractProductImagesStoragePath(u))
          .filter((p): p is string => Boolean(p))
      )
    );
    if (abandonedPaths.length > 0) {
      void Promise.resolve(supabase.storage.from('product-images').remove(abandonedPaths)).catch(
        () => undefined
      );
    }
    setUnsavedUploadedUrls([]);
    setIsPerfumeModalOpen(false);
  };

  // Homepage Category Modal Handlers (Add / Edit / Delete)
  const openCreateCategoryModal = () => {
    setEditingCategoryId(null);
    setCatName('');
    setCatImageUrl('');
    setCatTargetUrl('/shop?category=Perfume');
    setCatDisplayOrder(homepageCategories.length + 1);
    setCatMainFallback('Perfume');
    setIsCategoryModalOpen(true);
  };

  const openEditCategoryModal = (cat: HomepageCategoryItem) => {
    setEditingCategoryId(cat.id);
    setCatName(cat.name);
    setCatImageUrl(cat.imageUrl || '');
    setCatTargetUrl(cat.targetUrl || '/shop');
    setCatDisplayOrder(cat.displayOrder || 1);
    setCatMainFallback(cat.mainCategoryFallback || 'Perfume');
    setIsCategoryModalOpen(true);
  };

  const handleCategoryImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCategoryImage(true);
    try {
      const uploadedUrl = await uploadCompressedImageAsset(file, 'categories', 600, 0.8);
      setCatImageUrl(uploadedUrl);
      showToast('Category image uploaded to Supabase Storage & ready to save.');
    } catch (err: any) {
      const msg = err?.message || 'Category image upload failed. Please try again.';
      setDbSyncErrorBanner(msg);
      showToast(msg);
    } finally {
      setUploadingCategoryImage(false);
      e.target.value = '';
    }
  };

  const handleSaveCategorySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) return;
    const res = await saveHomepageCategoryAdmin({
      id: editingCategoryId || undefined,
      name: catName.trim(),
      imageUrl: catImageUrl,
      targetUrl: catTargetUrl.trim() || '/shop',
      displayOrder: Number(catDisplayOrder) || 1,
      perfumeNameFallback: catName.trim(),
      sizeMlFallback: catMainFallback === 'Attar' ? 6 : 50,
      mainCategoryFallback: catMainFallback
    });
    if (!res.ok || res.dbError) {
      const errMsg = `Database Sync Error: ${res.dbError || res.message}`;
      setDbSyncErrorBanner(errMsg);
      showToast(errMsg);
    } else {
      setDbSyncErrorBanner(null);
      setIsCategoryModalOpen(false);
      showToast(res.message);
    }
  };

  const handleSavePerfumeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pTitle.trim()) return;

    // Validate that at least 1 valid bottle size & selling price is configured
    const cleanedVariants: SizeVariant[] = pVariants
      .map((v, idx) => {
        const rawSize = String(v.size || '').trim();
        if (!rawSize) return null;
        const formattedSize = /^\d+$/.test(rawSize) ? `${rawSize}ml` : rawSize;
        const matchNum = formattedSize.match(/(\d+(?:\.\d+)?)/);
        const parsedMl = matchNum ? Math.max(1, Math.round(parseFloat(matchNum[1]))) : v.sizeMl || 50;
        const sellingPrice = Number(v.price);
        if (Number.isNaN(sellingPrice) || sellingPrice <= 0) return null;
        const mrpPrice =
          Number(v.originalPrice) >= sellingPrice ? Number(v.originalPrice) : sellingPrice;
        const stockQty =
          v.inStock === false ? 0 : Math.max(0, Number(v.stockQuantity ?? 30));

        return {
          ...v,
          size: formattedSize,
          sizeMl: parsedMl,
          price: sellingPrice,
          originalPrice: mrpPrice,
          stockQuantity: stockQty,
          inStock: v.inStock !== false && stockQty > 0,
          sku:
            v.sku?.trim() ||
            `AZ-${pTitle.trim().slice(0, 3).toUpperCase()}-${parsedMl}-${idx + 1}`,
          concentrationLabel: `${formattedSize} Flacon · Extrait de Parfum`
        };
      })
      .filter((v): v is SizeVariant => v !== null);

    if (cleanedVariants.length === 0) {
      setVariantFormError(
        'Please configure at least 1 valid bottle size (e.g., 50ml) with a selling price greater than ₹0.'
      );
      return;
    }

    const topArr = pTopNotes
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const heartArr = pHeartNotes
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const baseArr = pBaseNotes
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const resolvedSubCategory: SubCategory = isCustomSubCategory
      ? customSubCategoryInput.trim() ||
        (pMainCategory === 'Attar' ? 'Pure Ruh & Oudh' : 'Woody & Oudh')
      : pSubCategory;

    setIsSavingPerfume(true);
    setDbSyncErrorBanner(null);

    try {
      const res = await savePerfumeAdmin({
        id: editingPerfumeId || undefined,
        name: pTitle.trim(),
        slug:
          pSlug.trim() ||
          pTitle
            .trim()
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-'),
        mainCategory: pMainCategory,
        subCategory: resolvedSubCategory,
        family: resolvedSubCategory,
        gender: pGender,
        longevity: pLongevity,
        story: pDescription,
        shortDescription: pDescription,
        isFeatured: pIsFeatured,
        isBestseller: pIsBestseller,
        showOnHomepage: pShowOnHomepage,
        homepageBadge: pHomepageBadge,
        homepageOrder: Number(pHomepageOrder) || 10,
        status: pStatus,
        isPublished: pStatus === 'active',
        images: pImages,
        variants: cleanedVariants,
        pyramid: {
          top: topArr.map((name) => ({
            name,
            origin: 'Select Harvest',
            description: 'Luminous opening note.'
          })),
          heart: heartArr.map((name) => ({
            name,
            origin: 'Royal Atelier Reserve',
            description: 'Rich heart accord.'
          })),
          base: baseArr.map((name) => ({
            name,
            origin: 'Aged Fixative Vault',
            description: 'Long-lasting foundation note.'
          }))
        }
      });

      if (!res.ok || res.dbError) {
        const errMsg = `Database Sync Error: ${res.dbError || res.message}`;
        setDbSyncErrorBanner(errMsg);
        showToast(errMsg);
      } else {
        setDbSyncErrorBanner(null);
        setUnsavedUploadedUrls([]);
        setIsPerfumeModalOpen(false);
        showToast(res.message || `✓ ${pTitle.trim()} saved & synced to Supabase!`);
      }
    } finally {
      setIsSavingPerfume(false);
    }
  };

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cCode.trim()) return;
    const res = await saveCouponAdmin({
      code: cCode.trim().toUpperCase(),
      discount_type: cType,
      discount_value: Number(cValue),
      min_order_value: Number(cMinOrder),
      max_discount: Number(cMaxDiscount),
      is_active: true
    });
    if (!res.ok || res.dbError) {
      const errMsg = `Database Sync Error: ${res.dbError || res.message}`;
      setDbSyncErrorBanner(errMsg);
      showToast(errMsg);
    } else {
      setDbSyncErrorBanner(null);
      setCCode('');
      showToast(res.message);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await saveStoreSettingsAdmin(settingsForm);
    if (!res.ok || res.dbError) {
      const errMsg = `Database Sync Error: ${res.dbError || res.message}`;
      setDbSyncErrorBanner(errMsg);
      showToast(errMsg);
    } else {
      setDbSyncErrorBanner(null);
      showToast(res.message);
    }
  };

  const handleSavePaymentSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await savePaymentSettingsAdmin(paymentForm);
    if (!res.ok || res.dbError) {
      const errMsg = `Database Sync Error: ${res.dbError || res.message}`;
      setDbSyncErrorBanner(errMsg);
      showToast(errMsg);
    } else {
      setDbSyncErrorBanner(null);
      showToast(res.message);
    }
  };

  const handleSaveShippingPaymentRules = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingShippingRules(true);
    try {
      const res = await saveShippingPaymentSettingsAdmin(shippingPaymentForm);
      if (!res.ok || res.dbError) {
        const errMsg = `Database Sync Error: ${res.dbError || res.message}`;
        setDbSyncErrorBanner(errMsg);
        showToast(errMsg);
      } else {
        setDbSyncErrorBanner(null);
        showToast(res.message || '✓ Shipping & Payment Rules Saved Successfully!');
      }
    } finally {
      setIsSavingShippingRules(false);
    }
  };

  const handleSeedDefaultCatalog = async () => {
    setIsSeedingCatalog(true);
    setDbSyncErrorBanner(null);
    try {
      const res = await seedInitialCatalogToSupabase();
      if (!res.ok) {
        setDbSyncErrorBanner(res.message);
        showToast(res.message);
      } else {
        setDbSyncErrorBanner(null);
        showToast(res.message);
      }
    } finally {
      setIsSeedingCatalog(false);
    }
  };

  const handleCreateAdminReview = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetPerfume =
      allPerfumesAdmin.find(
        (p) => p.slug === adminRevProductSlug || p.id === adminRevProductSlug
      ) || allPerfumesAdmin[0];
    if (!targetPerfume) {
      showToast('Database Sync Error: No products loaded from Supabase to attach this review.');
      return;
    }

    const res = await addProductReview({
      productId: targetPerfume.id,
      productSlug: targetPerfume.slug,
      productName: targetPerfume.name,
      reviewerName: adminRevName.trim(),
      rating: adminRevRating,
      title: adminRevTitle.trim(),
      comment: adminRevComment.trim(),
      sizePurchased: adminRevSize.trim() || (targetPerfume.mainCategory === 'Attar' ? '6ml' : '50ml'),
      verifiedBuyer: true
    });

    if (!res.ok || res.dbError) {
      const errMsg = `Database Sync Error: ${res.dbError || res.message}`;
      setDbSyncErrorBanner(errMsg);
      showToast(errMsg);
    } else {
      setDbSyncErrorBanner(null);
      setAdminRevName('');
      setAdminRevTitle('');
      setAdminRevComment('');
      setAdminRevRating(5);
      showToast(res.message || `Featured review added to "${targetPerfume.name}".`);
    }
  };

  // Hero Spotlight Handlers: Quick-Select from Catalog & Custom Override Controls
  const handleQuickSelectHeroProduct = (productIdOrSlug: string) => {
    const picked = allPerfumesAdmin.find(
      (p) => p.id === productIdOrSlug || p.slug === productIdOrSlug
    );
    if (!picked) return;

    const isAttar = picked.mainCategory === 'Attar';
    const preferredVariant =
      picked.variants.find((v) => (isAttar ? v.sizeMl === 6 : v.sizeMl === 50)) ||
      picked.variants[1] ||
      picked.variants[0] || {
        size: isAttar ? '6ml' : '50ml',
        sizeMl: isAttar ? 6 : 50,
        price: isAttar ? 499 : 999
      };

    const sizesList =
      picked.variants.length > 0
        ? picked.variants.map((v) => v.size.toUpperCase()).join(' / ')
        : isAttar
        ? '6ML / 12ML'
        : '20ML / 50ML / 100ML';

    const notesSummary =
      picked.keyNotes && picked.keyNotes.length >= 2
        ? `${picked.keyNotes[0]} & ${picked.keyNotes[1]}`
        : picked.pyramid?.top?.[0]?.name && picked.pyramid?.heart?.[0]?.name
        ? `${picked.pyramid.top[0].name} & ${picked.pyramid.heart[0].name}`
        : picked.subCategory || 'Cambodian Agarwood & Saffron';

    const customImgs = getCustomUploadedImages(picked);

    setHeroForm({
      productId: picked.id,
      productSlug: picked.slug,
      mainCategory: isAttar ? 'Attar' : 'Perfume',
      customImageUrl: customImgs[0] || '',
      topBadgeText: `${isAttar ? 'Pure Royal Attar' : 'Crown Flacon'} • ${sizesList}`,
      headlineTitle: picked.name,
      subtitleNotes: notesSummary,
      sizePillLabel: `${preferredVariant.size} ${isAttar ? 'Roll-On' : 'Flacon'}`,
      sizeMl: preferredVariant.sizeMl || (isAttar ? 6 : 50),
      priceDisplay: preferredVariant.price || (isAttar ? 499 : 999),
      targetLink: `/product/${picked.slug}`
    });
    showToast(`Populated Hero Spotlight from "${picked.name}" (${picked.mainCategory}).`);
  };

  const handleHeroImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingHeroImage(true);
    try {
      const uploadedUrl = await uploadCompressedImageAsset(file, 'hero', 850, 0.8);
      setHeroForm((prev) => ({ ...prev, customImageUrl: uploadedUrl }));
      showToast('Hero Spotlight image uploaded to Supabase Storage & ready to save.');
    } catch (err: any) {
      const msg = err?.message || 'Hero image upload failed. Please try again.';
      setDbSyncErrorBanner(msg);
      showToast(msg);
    } finally {
      setUploadingHeroImage(false);
      e.target.value = '';
    }
  };

  const handleSaveHeroSpotlight = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await saveHeroSpotlightAdmin(heroForm);
    if (!res.ok || res.dbError) {
      const errMsg = `Database Sync Error: ${res.dbError || res.message}`;
      setDbSyncErrorBanner(errMsg);
      showToast(errMsg);
    } else {
      setDbSyncErrorBanner(null);
      showToast(res.message);
    }
  };

  const handleResetHeroSpotlight = async () => {
    setHeroForm(DEFAULT_HERO_SPOTLIGHT);
    const res = await saveHeroSpotlightAdmin(DEFAULT_HERO_SPOTLIGHT);
    if (!res.ok || res.dbError) {
      const errMsg = `Database Sync Error: ${res.dbError || res.message}`;
      setDbSyncErrorBanner(errMsg);
      showToast(errMsg);
    } else {
      setDbSyncErrorBanner(null);
      showToast(`Reset to default: ${res.message}`);
    }
  };

  // Dashboard Metrics
  const totalSalesAmount = orders
    .filter((o) => o.orderStatus !== 'Cancelled')
    .reduce((acc, o) => acc + Number(o.totalAmount || 0), 0);
  const totalOrdersCount = orders.length;
  const livePerfumesCount = allPerfumesAdmin.filter((p) => p.status === 'active').length;
  const pendingShipmentsCount = orders.filter(
    (o) =>
      o.orderStatus === 'Confirmed' ||
      o.orderStatus === 'Pending' ||
      o.orderStatus === 'Processing'
  ).length;

  if (!authChecked) {
    return (
      <div className="bg-[#FAF9F6] min-h-[75vh] flex flex-col items-center justify-center gap-3 text-xs uppercase tracking-widest text-[#9A752C]">
        <div className="w-8 h-8 rounded-full border-2 border-[#C5A059] border-t-transparent animate-spin" />
        <span>Verifying Executive Session...</span>
      </div>
    );
  }

  return (
    <div className="bg-[#FAF9F6] min-h-screen text-[#1A1513] py-8 lg:py-12">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 space-y-8">
        {/* Top Executive Bar */}
        <div className="bg-white border border-[#E6DCB8] rounded-lg p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 luxury-shadow">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <p className="text-xs font-semibold text-[#9A752C] uppercase tracking-widest">
                Executive Command Suite
              </p>
              {isLoadingData && allPerfumesAdmin.length === 0 ? (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-300">
                  ● Syncing with Supabase...
                </span>
              ) : (supabaseConnected && !cloudSyncError) || allPerfumesAdmin.length > 0 ? (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-300">
                  ● Cloud Synced (Supabase Connected)
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-red-50 text-red-800 border border-red-400">
                  ● Cloud Sync Error: {cloudSyncError || 'Supabase connection failed'}
                </span>
              )}
            </div>
            <h1 className="font-serif-luxury text-3xl font-bold text-[#1A1513] mt-1">
              {storeSettings.store_name} — Admin Portal
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => refreshStoreData()}
              disabled={isLoadingData}
              className="px-3.5 py-2 bg-white hover:bg-[#FAF9F6] border border-[#E6DCB8] rounded text-xs font-semibold text-[#1A1513] flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
            >
              <span>{isLoadingData ? 'Syncing...' : 'Refresh Cloud'}</span>
            </button>

            <Link
              to="/shop"
              className="px-4 py-2 bg-[#F8F5EE] hover:bg-[#EFE9DA] border border-[#E6DCB8] rounded text-xs font-semibold text-[#1A1513] flex items-center gap-1.5 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5 text-[#9A752C]" />
              <span>View Storefront</span>
            </Link>

            <button
              type="button"
              onClick={handleSignOut}
              className="px-4 py-2 bg-white hover:bg-red-50 border border-[#E6DCB8] rounded text-xs font-semibold text-red-700 flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out{adminEmail ? ` (${adminEmail.split('@')[0]})` : ''}</span>
            </button>
          </div>
        </div>

        {statusBanner && (
          <div
            className={`p-4 rounded-lg border text-xs font-semibold flex items-center justify-between luxury-shadow ${
              statusBanner.startsWith('Database Sync Error:')
                ? 'bg-red-50 border-red-400 text-red-900'
                : 'bg-[#F8F5EE] border-[#C5A059] text-[#1A1513]'
            }`}
          >
            <span className="flex items-center gap-2">
              {statusBanner.startsWith('Database Sync Error:') ? (
                <AlertTriangle className="w-4 h-4 text-red-700 shrink-0" />
              ) : (
                <Check className="w-4 h-4 text-emerald-700 shrink-0" />
              )}
              <span>{statusBanner}</span>
            </span>
            <button onClick={() => setStatusBanner(null)} className="text-[#524E48]">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {(dbSyncErrorBanner || (cloudSyncError && allPerfumesAdmin.length === 0)) && (
          <div className="p-4 rounded-lg bg-red-600 text-white border border-red-700 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 luxury-shadow">
            <div className="space-y-1">
              <p className="font-bold flex items-center gap-1.5 text-white">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{dbSyncErrorBanner || `Cloud Sync Error: ${cloudSyncError}`}</span>
              </p>
              <p className="text-[11px] text-red-100">
                Supabase rejected or could not complete the cloud database operation. Run the updated <code className="font-mono font-bold underline">supabase_schema.sql</code> in your Supabase SQL Editor and verify your <code className="font-mono font-bold">VITE_SUPABASE_URL</code> / <code className="font-mono font-bold">VITE_SUPABASE_ANON_KEY</code> settings.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(SUPABASE_SQL_SCHEMA);
                  showToast('✓ Copied supabase_schema.sql to clipboard! Paste & Run in Supabase SQL Editor.');
                }}
                className="px-3.5 py-2 bg-white hover:bg-red-50 text-red-800 text-xs font-semibold rounded cursor-pointer"
              >
                Copy SQL Fix
              </button>
              {dbSyncErrorBanner && (
                <button
                  type="button"
                  onClick={() => setDbSyncErrorBanner(null)}
                  className="p-1.5 text-red-100 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* Active Operational Navigation Tabs Only */}
        <div className="flex items-center gap-1.5 p-1.5 bg-white border border-[#E6DCB8] rounded-lg overflow-x-auto luxury-shadow">
          {[
            { id: 'overview', label: 'Overview', icon: LayoutDashboard },
            { id: 'perfumes', label: `Perfumes (${allPerfumesAdmin.length})`, icon: Sparkles },
            { id: 'categories', label: `Categories (${homepageCategories.length})`, icon: Layers },
            { id: 'hero', label: 'Hero Spotlight', icon: Star },
            { id: 'orders', label: `Orders (${orders.length})`, icon: Package },
            { id: 'customers', label: `Customers (${customers.length})`, icon: Users },
            { id: 'reviews', label: `Reviews (${reviews.length})`, icon: MessageCircle },
            { id: 'coupons', label: `Coupons (${coupons.length})`, icon: TicketPercent },
            { id: 'shipping_payment', label: 'Shipping & Payment', icon: Truck },
            { id: 'settings', label: 'Store Settings', icon: Settings }
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as AdminTab)}
                className={`px-4 py-2.5 rounded text-xs font-semibold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#C5A059] text-white shadow-xs'
                    : 'text-[#524E48] hover:text-[#1A1513] hover:bg-[#FAF9F6]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* =================================================================== */}
        {/* TAB 1: DASHBOARD OVERVIEW */}
        {/* =================================================================== */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            {/* 4 Executive Metric Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white border border-[#E6DCB8] rounded-lg p-6 luxury-shadow">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#524E48]">
                  Total Sales Revenue
                </p>
                <p className="font-mono-tabular text-3xl font-bold text-[#9A752C] mt-2">
                  {formatINR(totalSalesAmount)}
                </p>
                <p className="text-xs text-[#524E48] mt-1">
                  Excludes cancelled orders
                </p>
              </div>

              <div className="bg-white border border-[#E6DCB8] rounded-lg p-6 luxury-shadow">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#524E48]">
                  Total Orders
                </p>
                <p className="font-mono-tabular text-3xl font-bold text-[#1A1513] mt-2">
                  {totalOrdersCount}
                </p>
                <p className="text-xs text-[#524E48] mt-1">
                  COD &amp; Razorpay combined
                </p>
              </div>

              <div className="bg-white border border-[#E6DCB8] rounded-lg p-6 luxury-shadow">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#524E48]">
                  Active Perfumes
                </p>
                <p className="font-mono-tabular text-3xl font-bold text-[#1A1513] mt-2">
                  {livePerfumesCount}
                </p>
                <p className="text-xs text-[#524E48] mt-1">
                  Active with 20ml / 50ml / 100ml variants
                </p>
              </div>

              <div className="bg-white border border-[#E6DCB8] rounded-lg p-6 luxury-shadow">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#524E48]">
                  Pending Shipments
                </p>
                <p className="font-mono-tabular text-3xl font-bold text-amber-700 mt-2">
                  {pendingShipmentsCount}
                </p>
                <p className="text-xs text-[#524E48] mt-1">
                  Awaiting dispatch confirmation
                </p>
              </div>
            </div>

            {/* Recent Orders Table */}
            <div className="bg-white border border-[#E6DCB8] rounded-lg p-6 space-y-4 luxury-shadow">
              <div className="flex items-center justify-between">
                <h2 className="font-serif-luxury text-2xl font-bold text-[#1A1513]">
                  Recent Patron Orders
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('orders')}
                  className="text-xs font-semibold text-[#9A752C] hover:underline cursor-pointer"
                >
                  Manage All Orders →
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#E6DCB8] text-[#524E48] uppercase">
                      <th className="py-3 px-3">Order ID</th>
                      <th className="py-3 px-3">Customer</th>
                      <th className="py-3 px-3">Items</th>
                      <th className="py-3 px-3">Total</th>
                      <th className="py-3 px-3">Payment</th>
                      <th className="py-3 px-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E6DCB8]">
                    {orders.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-8 px-4 text-center text-xs text-[#524E48]">
                          No customer orders placed yet. Genuine patron orders will appear here automatically.
                        </td>
                      </tr>
                    ) : (
                      orders.slice(0, 8).map((o) => (
                        <tr key={o.id} className="hover:bg-[#FAF9F6]">
                          <td className="py-3 px-3 font-mono-tabular font-bold text-[#9A752C]">
                            {o.orderNumber}
                          </td>
                          <td className="py-3 px-3">
                            <p className="font-semibold text-[#1A1513]">{o.customerName}</p>
                            <p className="text-[#524E48]">
                              {o.city} · +91 {o.phone}
                            </p>
                          </td>
                          <td className="py-3 px-3 text-[#524E48]">
                            {o.orderItems
                              .map((i) => `${i.productTitle} (${i.sizeMl}ml × ${i.quantity})`)
                              .join(', ')}
                          </td>
                          <td className="py-3 px-3 font-mono-tabular font-bold text-[#1A1513]">
                            {formatINR(o.totalAmount)}
                          </td>
                          <td className="py-3 px-3 font-medium text-[#1A1513]">
                            <span>{o.paymentMethod === 'Razorpay' ? 'Razorpay (Paid)' : 'COD'}</span>
                            {o.paymentId && (
                              <span className="block font-mono-tabular text-[10px] text-emerald-700 font-semibold mt-0.5">
                                {o.paymentId}
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-3">
                            <select
                              value={o.orderStatus}
                              onChange={async (e) => {
                                const res = await updateOrderStatusAdmin(
                                  o.id,
                                  e.target.value as OrderStatus
                                );
                                if (!res.ok || res.dbError) {
                                  const errMsg = `Database Sync Error: ${res.dbError || res.message}`;
                                  setDbSyncErrorBanner(errMsg);
                                  showToast(errMsg);
                                } else {
                                  setDbSyncErrorBanner(null);
                                  showToast(res.message);
                                }
                              }}
                              className="bg-[#F8F5EE] border border-[#C5A059] rounded px-2.5 py-1 text-xs font-semibold text-[#1A1513]"
                            >
                              {ORDER_STATUSES.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* TAB 2: PERFUMES & ATTARS MANAGEMENT + HOMEPAGE CURATION (CRUD) */}
        {/* =================================================================== */}
        {activeTab === 'perfumes' && (
          <div className="space-y-6">
            <div className="flex flex-col gap-5 bg-white border border-[#E6DCB8] rounded-lg p-6 luxury-shadow">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h2 className="font-serif-luxury text-2xl font-bold text-[#1A1513]">
                    Perfumes &amp; Royal Attars Vault ({allPerfumesAdmin.length} Total Products)
                  </h2>
                  <p className="text-xs text-[#524E48] mt-1">
                    Manage Spray Extraits de Parfum, 100% Non-Alcoholic Roll-On Attars, Homepage Curation, and custom bottle/tola variants.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setIsHomepageDrawerOpen(true)}
                    className="px-4 py-2.5 bg-[#FAF7F2] hover:bg-[#F3ECE0] text-[#1A1513] border-2 border-[#C5A059] font-semibold text-xs uppercase tracking-wider rounded flex items-center gap-1.5 cursor-pointer luxury-shadow shrink-0"
                  >
                    <Sparkles className="w-4 h-4 text-[#9A752C]" />
                    <span>
                      Manage Homepage Products (
                      {allPerfumesAdmin.filter((p) => p.showOnHomepage === true && p.isPublished !== false && p.status === 'active').length} Pinned)
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => openCreatePerfumeModal('Perfume')}
                    className="px-4 py-2.5 bg-[#C5A059] hover:bg-[#B38E46] text-white font-semibold text-xs uppercase tracking-wider rounded flex items-center gap-1.5 cursor-pointer luxury-shadow shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add New Perfume</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openCreatePerfumeModal('Attar')}
                    className="px-4 py-2.5 bg-[#1A1513] hover:bg-[#2E2622] text-[#F3E5AB] border border-[#C5A059] font-semibold text-xs uppercase tracking-wider rounded flex items-center gap-1.5 cursor-pointer luxury-shadow shrink-0"
                  >
                    <Droplets className="w-4 h-4 text-[#C5A059]" />
                    <span>Add New Attar</span>
                  </button>
                  {allPerfumesAdmin.length === 0 && (
                    <button
                      type="button"
                      onClick={handleSeedDefaultCatalog}
                      disabled={isSeedingCatalog}
                      className="px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-xs uppercase tracking-wider rounded flex items-center gap-1.5 cursor-pointer luxury-shadow shrink-0 disabled:opacity-60"
                    >
                      <RefreshCw
                        className={`w-4 h-4 ${isSeedingCatalog ? 'animate-spin' : ''}`}
                      />
                      <span>
                        {isSeedingCatalog
                          ? 'Seeding Catalog...'
                          : 'Seed / Restore 83+ Default Catalog'}
                      </span>
                    </button>
                  )}
                </div>
              </div>

              {/* Quick Filter Tabs: All Products | Perfumes | Attars | On Homepage + Search Bar */}
              <div className="pt-4 border-t border-[#E6DCB8] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="inline-flex items-center gap-1.5 p-1 bg-[#FAF9F6] border border-[#E6DCB8] rounded-lg overflow-x-auto">
                  {(
                    [
                      {
                        id: 'ALL',
                        label: `All Products (${allPerfumesAdmin.length})`
                      },
                      {
                        id: 'Perfume',
                        label: `Perfumes (${
                          allPerfumesAdmin.filter((p) => (p.mainCategory || 'Perfume') === 'Perfume').length
                        })`
                      },
                      {
                        id: 'Attar',
                        label: `Attars (${
                          allPerfumesAdmin.filter((p) => p.mainCategory === 'Attar').length
                        })`
                      },
                      {
                        id: 'ON_HOMEPAGE',
                        label: `★ On Homepage (${
                          allPerfumesAdmin.filter((p) => p.showOnHomepage === true).length
                        })`
                      }
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setAdminCategoryFilter(tab.id)}
                      className={`px-4 py-2 rounded-md text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                        adminCategoryFilter === tab.id
                          ? 'bg-[#C5A059] text-white shadow-2xs'
                          : 'text-[#524E48] hover:text-[#1A1513]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full sm:w-auto">
                  <div className="relative flex items-center bg-[#FAF9F6] border border-[#E6DCB8] rounded px-2.5 py-2 shrink-0">
                    <ArrowUpDown className="w-3.5 h-3.5 text-[#9A752C] mr-1.5 shrink-0" />
                    <label htmlFor="admin-product-sort" className="sr-only">
                      Sort products alphabetically
                    </label>
                    <select
                      id="admin-product-sort"
                      value={adminProductSort}
                      onChange={(e) =>
                        setAdminProductSort(e.target.value as 'name_asc' | 'name_desc')
                      }
                      className="bg-transparent text-xs font-semibold text-[#1A1513] focus:outline-none cursor-pointer pr-1"
                    >
                      <option value="name_asc">Name: A to Z</option>
                      <option value="name_desc">Name: Z to A</option>
                    </select>
                  </div>

                  <div className="relative w-full sm:w-72">
                    <Search className="w-4 h-4 text-[#9A752C] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={adminSearchQuery}
                      onChange={(e) => setAdminSearchQuery(e.target.value)}
                      placeholder="Search Perfumes, Attars, or sub-category..."
                      className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded pl-9 pr-3 py-2 text-xs text-[#1A1513] focus:outline-none focus:border-[#C5A059]"
                    />
                  </div>
                </div>
              </div>
            </div>

            {isLoadingData && allPerfumesAdmin.length === 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="bg-white border border-[#E6DCB8] rounded-lg p-5 flex gap-4 luxury-shadow"
                  >
                    <div className="w-24 h-24 rounded bg-[#EFE8D5] animate-pulse shrink-0" />
                    <div className="flex-1 space-y-2.5">
                      <div className="h-3.5 w-28 rounded bg-[#E6DCB8]/80 animate-pulse" />
                      <div className="h-5 w-3/4 rounded bg-[#EFE8D5] animate-pulse" />
                      <div className="h-3.5 w-1/2 rounded bg-[#F5EFE2] animate-pulse" />
                      <div className="flex gap-2 pt-2">
                        <div className="h-7 w-20 rounded bg-[#EFE8D5] animate-pulse" />
                        <div className="h-7 w-20 rounded bg-[#F5EFE2] animate-pulse" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {!isLoadingData && allPerfumesAdmin.length === 0 && (
              <div className="bg-white border border-[#C5A059] rounded-lg p-8 sm:p-10 text-center space-y-4 luxury-shadow">
                <Sparkles className="w-8 h-8 text-[#9A752C] mx-auto" />
                <div className="space-y-1">
                  <h3 className="font-serif-luxury text-2xl font-bold text-[#1A1513]">
                    Your Supabase Product Catalog Is Empty
                  </h3>
                  <p className="text-xs text-[#524E48] max-w-lg mx-auto leading-relaxed">
                    Add products manually or restore the full 83+ Luxury Perfumes &amp; 7 Royal Attars collection into Supabase.
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={handleSeedDefaultCatalog}
                    disabled={isSeedingCatalog}
                    className="px-5 py-2.5 bg-[#C5A059] hover:bg-[#B38E46] text-white font-semibold text-xs uppercase tracking-wider rounded flex items-center gap-2 cursor-pointer luxury-shadow disabled:opacity-60"
                  >
                    <RefreshCw
                      className={`w-4 h-4 ${isSeedingCatalog ? 'animate-spin' : ''}`}
                    />
                    <span>
                      {isSeedingCatalog
                        ? 'Seeding 83+ Perfumes & Attars...'
                        : 'Seed / Restore 83+ Default Catalog'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openCreatePerfumeModal('Perfume')}
                    className="px-4 py-2.5 bg-[#FAF9F6] hover:bg-[#F3ECE0] border border-[#E6DCB8] text-[#1A1513] font-semibold text-xs uppercase tracking-wider rounded cursor-pointer"
                  >
                    + Add Custom Perfume
                  </button>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {allPerfumesAdmin
                .filter((p) => {
                  const prodMain = p.mainCategory || 'Perfume';
                  if (adminCategoryFilter === 'ON_HOMEPAGE') {
                    if (p.showOnHomepage !== true) return false;
                  } else if (adminCategoryFilter !== 'ALL' && prodMain !== adminCategoryFilter) {
                    return false;
                  }
                  const q = adminSearchQuery.trim().toLowerCase();
                  if (!q) return true;
                  return (
                    p.name.toLowerCase().includes(q) ||
                    (p.subCategory || p.family).toLowerCase().includes(q) ||
                    prodMain.toLowerCase().includes(q) ||
                    p.subtitle.toLowerCase().includes(q)
                  );
                })
                .sort((a, b) => {
                  const cmp = a.name
                    .trim()
                    .localeCompare(b.name.trim(), undefined, { sensitivity: 'base', numeric: true });
                  return adminProductSort === 'name_desc' ? -cmp : cmp;
                })
                .map((perfume) => {
                  const isAttar = perfume.mainCategory === 'Attar';
                  const subCat = perfume.subCategory || perfume.family;
                  const isPinnedToHome = perfume.showOnHomepage === true;
                  const customImgs = getCustomUploadedImages(perfume);
                  const primaryCustomImg = customImgs[0];
                  const showCustomImg =
                    Boolean(primaryCustomImg) && !brokenImageUrls[primaryCustomImg];
                  const currentBadge: HomepageFeatureBadge =
                    perfume.homepageBadge ||
                    (perfume.isBestseller
                      ? 'Bestseller'
                      : perfume.isFeatured
                      ? 'Royal Pick'
                      : 'New Arrival');

                  return (
                    <div
                      key={perfume.id}
                      className="bg-white border border-[#E6DCB8] rounded-lg p-5 flex flex-col justify-between gap-4 luxury-shadow"
                    >
                      <div className="flex gap-4">
                        <div className="relative w-24 h-24 rounded overflow-hidden bg-[#FAF7F2] border border-[#E6DCB8] shrink-0">
                          {showCustomImg ? (
                            <>
                              <img
                                key={primaryCustomImg}
                                src={primaryCustomImg}
                                alt={perfume.name}
                                loading="eager"
                                decoding="sync"
                                onError={() =>
                                  setBrokenImageUrls((prev) => ({
                                    ...prev,
                                    [primaryCustomImg]: true
                                  }))
                                }
                                className="w-full h-full object-cover"
                              />
                              {customImgs.length > 1 && (
                                <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-[#1A1513]/85 text-[#F3E5AB] text-[9px] font-mono-tabular font-bold">
                                  {customImgs.length} photos
                                </span>
                              )}
                            </>
                          ) : (
                            <PerfumeBottleDisplay
                              perfumeName={perfume.name}
                              sizeMl={perfume.variants[0]?.size || (isAttar ? '6ml' : '50ml')}
                              mainCategory={perfume.mainCategory}
                              subCategory={perfume.subCategory || perfume.family}
                              productId={perfume.id}
                              keyNotes={perfume.keyNotes}
                              compact
                            />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-1.5 mb-1">
                                <span
                                  className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${
                                    isAttar
                                      ? 'bg-[#1A1513] text-[#F3E5AB] border-[#C5A059]'
                                      : 'bg-[#F8F5EE] text-[#9A752C] border-[#C5A059]'
                                  }`}
                                >
                                  {isAttar ? 'Attar (Roll-On)' : 'Perfume (Spray)'}
                                </span>
                                <span className="px-2 py-0.5 rounded bg-[#FAF9F6] border border-[#E6DCB8] text-[10px] font-semibold text-[#524E48] truncate">
                                  {subCat}
                                </span>
                              </div>
                              <h3 className="font-serif-luxury text-xl font-bold text-[#1A1513] truncate">
                                {perfume.name}
                              </h3>
                              <p className="text-xs text-[#524E48]">
                                {perfume.gender} · {perfume.longevity}
                              </p>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => openEditPerfumeModal(perfume)}
                                className="p-2 text-[#9A752C] hover:bg-[#F8F5EE] rounded cursor-pointer"
                                title="Edit Product"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={async () => {
                                  const res = await deletePerfumeAdmin(perfume.id);
                                  if (!res.ok) {
                                    const errMsg = `Database Sync Error: ${res.dbError || res.message}`;
                                    setDbSyncErrorBanner(errMsg);
                                    showToast(errMsg);
                                  } else {
                                    setDbSyncErrorBanner(null);
                                    showToast(res.message);
                                  }
                                }}
                                className="p-2 text-red-700 hover:bg-red-50 rounded cursor-pointer"
                                title="Delete Product"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>

                          {/* Variants Summary */}
                          <div className="mt-3 flex flex-wrap gap-2">
                            {perfume.variants.map((v) => (
                              <div
                                key={v.size}
                                className="px-2.5 py-1.5 rounded bg-[#FAF9F6] border border-[#E6DCB8] text-[11px]"
                              >
                                <span className="font-bold text-[#1A1513]">{v.size}: </span>
                                <span className="font-mono-tabular text-[#9A752C] font-semibold">
                                  {formatINR(v.price)}
                                </span>
                                <span className="block text-[10px] text-[#524E48] font-mono-tabular">
                                  Stock: {v.stockQuantity}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Homepage Curation Bar: Show on Homepage Toggle + Feature Badge + Priority */}
                      <div className="p-3 rounded-lg bg-[#FAF7F2] border border-[#E6DCB8] flex flex-wrap items-center justify-between gap-3 text-xs">
                        {/* Prominent Show on Homepage Toggle Switch */}
                        <button
                          type="button"
                          onClick={async () => {
                            const nextVal = !isPinnedToHome;
                            const res = await updateHomepageCurationAdmin(perfume.id, {
                              showOnHomepage: nextVal
                            });
                            if (!res.ok) {
                              const errMsg = `Database Sync Error: ${res.dbError || 'Update failed'}`;
                              setDbSyncErrorBanner(errMsg);
                              showToast(errMsg);
                            } else {
                              showToast(
                                nextVal
                                  ? `"${perfume.name}" pinned to Homepage showcase.`
                                  : `"${perfume.name}" removed from Homepage showcase.`
                              );
                            }
                          }}
                          className="flex items-center gap-2.5 cursor-pointer group"
                        >
                          <span
                            className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                              isPinnedToHome ? 'bg-[#C5A059]' : 'bg-stone-300'
                            }`}
                          >
                            <span
                              className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform shadow-xs ${
                                isPinnedToHome ? 'translate-x-4.5' : 'translate-x-1'
                              }`}
                            />
                          </span>
                          <span
                            className={`font-semibold ${
                              isPinnedToHome ? 'text-[#1A1513]' : 'text-[#524E48]'
                            }`}
                          >
                            Show on Homepage ({isPinnedToHome ? 'ON' : 'OFF'})
                          </span>
                        </button>

                        {/* Feature Badge Selector + Display Priority */}
                        <div className="flex flex-wrap items-center gap-2">
                          <label className="flex items-center gap-1.5">
                            <span className="text-[11px] text-[#524E48]">Badge:</span>
                            <select
                              value={currentBadge}
                              onChange={async (e) => {
                                const badge = e.target.value as HomepageFeatureBadge;
                                const res = await updateHomepageCurationAdmin(perfume.id, {
                                  homepageBadge: badge
                                });
                                if (!res.ok) {
                                  const errMsg = `Database Sync Error: ${res.dbError || 'Update failed'}`;
                                  setDbSyncErrorBanner(errMsg);
                                  showToast(errMsg);
                                } else {
                                  showToast(`"${perfume.name}" badge set to ${badge}.`);
                                }
                              }}
                              className="bg-white border border-[#C5A059] rounded px-2 py-1 text-[11px] font-semibold text-[#1A1513] focus:outline-none"
                            >
                              <option value="Bestseller">★ Bestseller</option>
                              <option value="Royal Pick">✦ Royal Pick</option>
                              <option value="New Arrival">New Arrival</option>
                            </select>
                          </label>

                          <label className="flex items-center gap-1" title="Homepage Display Order (1 = First)">
                            <span className="text-[11px] text-[#524E48]">Priority #:</span>
                            <input
                              type="number"
                              min={1}
                              max={999}
                              value={perfume.homepageOrder ?? 20}
                              onChange={async (e) => {
                                const res = await updateHomepageCurationAdmin(perfume.id, {
                                  homepageOrder: Math.max(1, Number(e.target.value) || 1)
                                });
                                if (!res.ok) {
                                  setDbSyncErrorBanner(`Database Sync Error: ${res.dbError}`);
                                }
                              }}
                              className="w-14 bg-white border border-[#E6DCB8] focus:border-[#C5A059] rounded px-2 py-1 text-[11px] font-mono-tabular font-bold text-[#1A1513] text-center"
                            />
                          </label>
                        </div>
                      </div>

                      {/* Quick Status Toggles */}
                      <div className="pt-2 border-t border-[#E6DCB8] flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={async () => {
                              const res = await togglePerfumeFlagAdmin(
                                perfume.id,
                                'status',
                                perfume.status === 'active' ? 'draft' : 'active'
                              );
                              if (!res.ok) {
                                const errMsg = `Database Sync Error: ${res.dbError}`;
                                setDbSyncErrorBanner(errMsg);
                                showToast(errMsg);
                              }
                            }}
                            className={`px-3 py-1 rounded font-semibold cursor-pointer ${
                              perfume.status === 'active'
                                ? 'bg-emerald-50 text-emerald-800 border border-emerald-300'
                                : 'bg-stone-100 text-stone-600 border border-stone-300'
                            }`}
                          >
                            {perfume.status === 'active' ? 'Active' : 'Draft'}
                          </button>

                          <button
                            type="button"
                            onClick={async () => {
                              const res = await togglePerfumeFlagAdmin(
                                perfume.id,
                                'isBestseller',
                                !perfume.isBestseller
                              );
                              if (!res.ok) {
                                const errMsg = `Database Sync Error: ${res.dbError}`;
                                setDbSyncErrorBanner(errMsg);
                                showToast(errMsg);
                              }
                            }}
                            className={`px-3 py-1 rounded font-semibold cursor-pointer ${
                              perfume.isBestseller
                                ? 'bg-[#F8F5EE] text-[#9A752C] border border-[#C5A059]'
                                : 'bg-[#FAF9F6] text-[#524E48] border border-[#E6DCB8]'
                            }`}
                          >
                            {perfume.isBestseller ? '★ Bestseller' : 'Bestseller'}
                          </button>

                          <button
                            type="button"
                            onClick={async () => {
                              const res = await togglePerfumeFlagAdmin(
                                perfume.id,
                                'isFeatured',
                                !perfume.isFeatured
                              );
                              if (!res.ok) {
                                const errMsg = `Database Sync Error: ${res.dbError}`;
                                setDbSyncErrorBanner(errMsg);
                                showToast(errMsg);
                              }
                            }}
                            className={`px-3 py-1 rounded font-semibold cursor-pointer ${
                              perfume.isFeatured
                                ? 'bg-[#F8F5EE] text-[#9A752C] border border-[#C5A059]'
                                : 'bg-[#FAF9F6] text-[#524E48] border border-[#E6DCB8]'
                            }`}
                          >
                            {perfume.isFeatured ? '✦ Featured' : 'Featured'}
                          </button>
                        </div>

                        <span className="text-[11px] text-[#524E48] truncate">
                          Top: {perfume.pyramid.top.map((n) => n.name).join(', ')}
                        </span>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* TAB 2B: HOMEPAGE CATEGORIES MANAGEMENT (CREATE / EDIT / DELETE) */}
        {/* =================================================================== */}
        {activeTab === 'categories' && (
          <div className="space-y-6">
            <div className="bg-white border border-[#E6DCB8] rounded-lg p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 luxury-shadow">
              <div>
                <h2 className="font-serif-luxury text-2xl font-bold text-[#1A1513]">
                  Homepage Circular Categories Showcase ({homepageCategories.length})
                </h2>
                <p className="text-xs text-[#524E48] mt-1">
                  Create, edit, reorder, or delete categories displayed in the horizontal circular "Shop by Category" strip on the Homepage.
                </p>
              </div>
              <button
                type="button"
                onClick={openCreateCategoryModal}
                className="px-5 py-2.5 bg-[#C5A059] hover:bg-[#B38E46] text-white font-semibold text-xs uppercase tracking-wider rounded flex items-center gap-2 cursor-pointer luxury-shadow shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>+ Add Category</span>
              </button>
            </div>

            {/* Live Circular Preview Bar (Matching Exact Homepage Style) */}
            <div className="bg-white border border-[#E6DCB8] rounded-lg p-6 space-y-4 luxury-shadow">
              <div className="flex items-center justify-between border-b border-[#E6DCB8] pb-3">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-widest text-[#9A752C]">
                    Live Storefront Preview
                  </p>
                  <h3 className="font-serif-luxury text-lg font-bold text-[#1A1513]">
                    Homepage "Shop by Category" Circular Strip
                  </h3>
                </div>
                <span className="text-xs text-[#524E48]">
                  Sorted by Display Order
                </span>
              </div>

              <div className="overflow-x-auto no-scrollbar flex items-start gap-6 py-2">
                {[...homepageCategories]
                  .sort((a, b) => (a.displayOrder ?? 99) - (b.displayOrder ?? 99))
                  .map((cat) => (
                    <div
                      key={cat.id}
                      className="flex flex-col items-center shrink-0 w-[108px] text-center"
                    >
                      <div
                        className="w-[96px] h-[96px] rounded-full overflow-hidden bg-[#FAF7F2] p-1 shadow-xs"
                        style={{ border: '1.5px solid #C5A059' }}
                      >
                        <div className="w-full h-full rounded-full overflow-hidden bg-[#FAF7F2]">
                          {cat.imageUrl && !isDefaultPlaceholderImageUrl(cat.imageUrl) ? (
                            <img
                              src={cat.imageUrl}
                              alt={cat.name}
                              className="w-full h-full object-cover rounded-full"
                            />
                          ) : (
                            <PerfumeBottleDisplay
                              perfumeName={cat.perfumeNameFallback || cat.name}
                              sizeMl={cat.sizeMlFallback || 50}
                              mainCategory={cat.mainCategoryFallback || 'Perfume'}
                              subCategory={cat.name}
                              productId={cat.id}
                              compact
                              className="w-full h-full"
                            />
                          )}
                        </div>
                      </div>
                      <span className="mt-2 font-medium text-xs text-[#1B1816] truncate w-full">
                        {cat.name}
                      </span>
                      <span className="text-[10px] font-mono-tabular text-[#9A752C]">
                        Order #{cat.displayOrder}
                      </span>
                    </div>
                  ))}
              </div>
            </div>

            {/* Category Cards Management Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {[...homepageCategories]
                .sort((a, b) => (a.displayOrder ?? 99) - (b.displayOrder ?? 99))
                .map((cat) => (
                  <div
                    key={cat.id}
                    className="bg-white border border-[#E6DCB8] hover:border-[#C5A059] rounded-lg p-5 flex flex-col justify-between gap-4 luxury-shadow transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      {/* Circular Avatar Thumbnail */}
                      <div
                        className="w-20 h-20 rounded-full overflow-hidden bg-[#FAF7F2] p-1 shrink-0"
                        style={{ border: '1.5px solid #C5A059' }}
                      >
                        <div className="w-full h-full rounded-full overflow-hidden bg-[#FAF7F2]">
                          {cat.imageUrl && !isDefaultPlaceholderImageUrl(cat.imageUrl) ? (
                            <img
                              src={cat.imageUrl}
                              alt={cat.name}
                              className="w-full h-full object-cover rounded-full"
                            />
                          ) : (
                            <PerfumeBottleDisplay
                              perfumeName={cat.perfumeNameFallback || cat.name}
                              sizeMl={cat.sizeMlFallback || 50}
                              mainCategory={cat.mainCategoryFallback || 'Perfume'}
                              subCategory={cat.name}
                              productId={cat.id}
                              compact
                              className="w-full h-full"
                            />
                          )}
                        </div>
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded bg-[#FAF7F2] border border-[#C5A059] text-[10px] font-mono-tabular font-bold text-[#9A752C]">
                            Position #{cat.displayOrder}
                          </span>
                          {cat.imageUrl && (
                            <span className="px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-[10px] font-semibold text-emerald-800">
                              Custom Photo
                            </span>
                          )}
                        </div>
                        <h3 className="font-serif-luxury text-xl font-bold text-[#1A1513] mt-1 truncate">
                          {cat.name}
                        </h3>
                        <p className="text-[11px] font-mono-tabular text-[#524E48] truncate mt-0.5">
                          Link: {cat.targetUrl}
                        </p>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[#E6DCB8] flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => openEditCategoryModal(cat)}
                        className="flex-1 py-2 px-3 rounded bg-[#FAF7F2] hover:bg-[#F3ECE0] border border-[#C5A059] text-[#1A1513] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5 text-[#9A752C]" />
                        <span>Edit / Change Image</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setCategoryToDelete(cat)}
                        className="py-2 px-3 rounded bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                        title="Delete Category"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* TAB 3: ORDER MANAGEMENT */}
        {/* =================================================================== */}
        {activeTab === 'orders' && (
          <div className="space-y-6">
            <div className="bg-white border border-[#E6DCB8] rounded-lg p-6 luxury-shadow">
              <h2 className="font-serif-luxury text-2xl font-bold text-[#1A1513]">
                Order Fulfillment &amp; Dispatch Ledger
              </h2>
              <p className="text-xs text-[#524E48] mt-1">
                Update order status from Pending → Processing → Shipped → Delivered or Cancelled.
              </p>
            </div>

            <div className="space-y-4">
              {orders.length === 0 ? (
                <div className="bg-white border border-[#E6DCB8] rounded-lg p-12 text-center space-y-2 luxury-shadow">
                  <Package className="w-8 h-8 text-[#9A752C] mx-auto opacity-75" />
                  <h3 className="font-serif-luxury text-xl font-bold text-[#1A1513]">
                    No Active Customer Orders
                  </h3>
                  <p className="text-xs text-[#524E48] max-w-md mx-auto">
                    All sample/deleted orders have been permanently cleared. Genuine patron orders placed on the storefront will appear here in real time.
                  </p>
                </div>
              ) : (
                orders.map((order) => {
                const customerWaUrl = `https://wa.me/91${order.phone.replace(/\D/g, '').slice(-10)}?text=${encodeURIComponent(
                  `Salam ${order.customerName}, your AL AZHAR PERFUMES Order ${order.orderNumber} status is now: ${order.orderStatus}. Total: ${formatINR(order.totalAmount)}.`
                )}`;
                return (
                  <div
                    key={order.id}
                    className="bg-white border border-[#E6DCB8] rounded-lg p-6 space-y-4 luxury-shadow"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E6DCB8]">
                      <div>
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="font-mono-tabular text-lg font-bold text-[#9A752C]">
                            {order.orderNumber}
                          </span>
                          <span className="text-xs text-[#524E48]">· {order.createdAt}</span>
                          <span className="text-xs font-semibold px-2.5 py-0.5 rounded bg-[#F8F5EE] border border-[#E6DCB8] text-[#1A1513]">
                            {order.paymentMethod === 'Razorpay'
                              ? 'Razorpay Online'
                              : 'COD'}{' '}
                            ({order.paymentStatus})
                          </span>
                          {order.paymentId && (
                            <span className="text-[11px] font-mono-tabular font-semibold px-2.5 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-800">
                              Payment ID: {order.paymentId}
                            </span>
                          )}
                        </div>
                        <p className="font-serif-luxury text-xl font-bold text-[#1A1513] mt-1">
                          {order.customerName} ·{' '}
                          <span className="font-mono-tabular text-sm font-normal text-[#524E48]">
                            +91 {order.phone}
                          </span>
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5">
                        <select
                          value={order.orderStatus}
                          onChange={async (e) => {
                            const res = await updateOrderStatusAdmin(
                              order.id,
                              e.target.value as OrderStatus
                            );
                            if (!res.ok || res.dbError) {
                              const errMsg = `Database Sync Error: ${res.dbError || res.message}`;
                              setDbSyncErrorBanner(errMsg);
                              showToast(errMsg);
                            } else {
                              setDbSyncErrorBanner(null);
                              showToast(res.message);
                            }
                          }}
                          className="bg-[#F8F5EE] border border-[#C5A059] rounded px-3.5 py-2 text-xs font-semibold text-[#1A1513] cursor-pointer"
                        >
                          {ORDER_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              Status: {st}
                            </option>
                          ))}
                        </select>

                        <button
                          type="button"
                          onClick={() => setSelectedReceiptOrder(order)}
                          className="px-3.5 py-2 bg-[#F8F5EE] hover:bg-[#EFE9DA] border border-[#C5A059] text-[#1A1513] text-xs font-semibold rounded flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Printer className="w-3.5 h-3.5 text-[#9A752C]" />
                          <span>Download / Print Receipt</span>
                        </button>

                        <a
                          href={customerWaUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3.5 py-2 bg-[#C5A059] hover:bg-[#B38E46] text-white text-xs font-semibold rounded flex items-center gap-1.5"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>WhatsApp Customer</span>
                        </a>

                        <button
                          type="button"
                          onClick={() => setOrderToDelete(order)}
                          className="p-2 text-red-700 hover:bg-red-50 border border-red-200 rounded transition-colors cursor-pointer"
                          title="Delete Order Record"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
                      <div>
                        <p className="font-semibold uppercase tracking-wider text-[#9A752C] mb-1.5">
                          Shipping Address
                        </p>
                        <p className="text-[#1A1513] font-medium">{order.shippingAddress}</p>
                        <p className="text-[#524E48]">
                          {order.city}, {order.state} —{' '}
                          <span className="font-mono-tabular font-semibold">{order.pincode}</span>
                        </p>
                        {order.email && <p className="text-[#524E48] mt-1">Email: {order.email}</p>}
                      </div>

                      <div>
                        <p className="font-semibold uppercase tracking-wider text-[#9A752C] mb-1.5">
                          Ordered Variants
                        </p>
                        <div className="space-y-1.5">
                          {order.orderItems.map((item, idx) => (
                            <div key={idx} className="flex justify-between text-[#1A1513]">
                              <span>
                                {item.productTitle} ({item.sizeMl}ml) × {item.quantity}
                              </span>
                              <span className="font-mono-tabular font-semibold">
                                {formatINR(item.price * item.quantity)}
                              </span>
                            </div>
                          ))}
                          <div className="pt-2 border-t border-[#E6DCB8] flex justify-between font-bold text-sm text-[#9A752C]">
                            <span>Order Total</span>
                            <span className="font-mono-tabular">{formatINR(order.totalAmount)}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
              )}
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* TAB 4: CUSTOMERS MANAGEMENT & DELETE CONTROL */}
        {/* =================================================================== */}
        {activeTab === 'customers' && (
          <div className="space-y-6">
            <div className="bg-white border border-[#E6DCB8] rounded-lg p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 luxury-shadow">
              <div>
                <h2 className="font-serif-luxury text-2xl font-bold text-[#1A1513]">
                  Patron Directory &amp; Customer Control ({customers.length})
                </h2>
                <p className="text-xs text-[#524E48] mt-1">
                  View registered patrons and checkout customers, track lifetime spend, or permanently delete spam/test records.
                </p>
              </div>

              <div className="relative w-full md:w-80">
                <Search className="w-4 h-4 text-[#9A752C] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={customerSearchQuery}
                  onChange={(e) => setCustomerSearchQuery(e.target.value)}
                  placeholder="Search by Name, Email, or Phone..."
                  className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded pl-10 pr-3.5 py-2.5 text-xs text-[#1A1513] focus:outline-none focus:border-[#C5A059]"
                />
              </div>
            </div>

            <div className="bg-white border border-[#E6DCB8] rounded-lg overflow-hidden luxury-shadow">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#F8F5EE] border-b border-[#E6DCB8] text-[#524E48] uppercase tracking-wider">
                      <th className="py-3.5 px-4">Full Name</th>
                      <th className="py-3.5 px-4">Email Address</th>
                      <th className="py-3.5 px-4">Phone Number</th>
                      <th className="py-3.5 px-4">Joined Date</th>
                      <th className="py-3.5 px-4 text-center">Total Orders</th>
                      <th className="py-3.5 px-4 text-right">Total Spend (₹)</th>
                      <th className="py-3.5 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E6DCB8]">
                    {customers
                      .filter((cust) => {
                        const q = customerSearchQuery.trim().toLowerCase();
                        if (!q) return true;
                        return (
                          cust.fullName.toLowerCase().includes(q) ||
                          cust.email.toLowerCase().includes(q) ||
                          cust.phone.toLowerCase().includes(q)
                        );
                      })
                      .map((cust) => {
                        const cleanEmail = cust.email.trim().toLowerCase();
                        const cleanPhone = cust.phone.replace(/\D/g, '').slice(-10);
                        const customerOrders = orders.filter((o) => {
                          const oEmail = (o.email || '').trim().toLowerCase();
                          const oPhone = (o.phone || '').replace(/\D/g, '').slice(-10);
                          return (
                            (cleanEmail && oEmail === cleanEmail) ||
                            (cleanPhone && oPhone === cleanPhone)
                          );
                        });
                        const totalSpend = customerOrders
                          .filter((o) => o.orderStatus !== 'Cancelled')
                          .reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);

                        return (
                          <tr key={cust.id} className="hover:bg-[#FAF9F6] transition-colors">
                            <td className="py-3.5 px-4">
                              <span className="font-serif-luxury text-base font-bold text-[#1A1513] block">
                                {cust.fullName}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-[#524E48]">{cust.email}</td>
                            <td className="py-3.5 px-4 font-mono-tabular text-[#1A1513]">
                              {cust.phone ? `+91 ${cust.phone}` : '—'}
                            </td>
                            <td className="py-3.5 px-4 text-[#524E48]">{cust.createdAt}</td>
                            <td className="py-3.5 px-4 text-center font-mono-tabular font-bold text-[#1A1513]">
                              {customerOrders.length}
                            </td>
                            <td className="py-3.5 px-4 text-right font-mono-tabular font-bold text-[#9A752C]">
                              {formatINR(totalSpend)}
                            </td>
                            <td className="py-3.5 px-4 text-right">
                              <button
                                type="button"
                                onClick={() => setCustomerToDelete(cust)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 font-semibold text-xs transition-colors cursor-pointer"
                                title="Delete Customer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Delete</span>
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* TAB 4: COUPONS & OFFERS PANEL */}
        {/* =================================================================== */}
        {activeTab === 'coupons' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Create Coupon Form */}
            <form
              onSubmit={handleCreateCoupon}
              className="lg:col-span-5 bg-white border border-[#E6DCB8] rounded-lg p-6 space-y-4 luxury-shadow"
            >
              <h2 className="font-serif-luxury text-2xl font-bold text-[#1A1513] pb-3 border-b border-[#E6DCB8]">
                Create Privilege Coupon
              </h2>

              <div>
                <label className="block text-xs font-medium text-[#524E48] mb-1">
                  Coupon Code *
                </label>
                <input
                  type="text"
                  required
                  value={cCode}
                  onChange={(e) => setCCode(e.target.value.toUpperCase())}
                  placeholder="e.g. WELCOME10 or ROYAL200"
                  className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded px-3.5 py-2 text-sm font-mono-tabular text-[#1A1513] uppercase focus:outline-none focus:border-[#C5A059]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#524E48] mb-1">
                    Discount Type
                  </label>
                  <select
                    value={cType}
                    onChange={(e) => setCType(e.target.value as 'percentage' | 'fixed')}
                    className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded px-3 py-2 text-xs text-[#1A1513]"
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Fixed INR (₹)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#524E48] mb-1">
                    Discount Value ({cType === 'percentage' ? '%' : '₹'})
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={cValue}
                    onChange={(e) => setCValue(Number(e.target.value))}
                    className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded px-3 py-2 text-sm font-mono-tabular text-[#1A1513]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#524E48] mb-1">
                    Min. Order Value (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={cMinOrder}
                    onChange={(e) => setCMinOrder(Number(e.target.value))}
                    className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded px-3 py-2 text-sm font-mono-tabular text-[#1A1513]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#524E48] mb-1">
                    Max Discount Cap (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={cMaxDiscount}
                    onChange={(e) => setCMaxDiscount(Number(e.target.value))}
                    className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded px-3 py-2 text-sm font-mono-tabular text-[#1A1513]"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-[#C5A059] hover:bg-[#B38E46] text-white font-semibold text-xs uppercase tracking-wider rounded cursor-pointer luxury-shadow"
              >
                Save Coupon
              </button>
            </form>

            {/* Active Coupons List */}
            <div className="lg:col-span-7 bg-white border border-[#E6DCB8] rounded-lg p-6 space-y-4 luxury-shadow">
              <h2 className="font-serif-luxury text-2xl font-bold text-[#1A1513] pb-3 border-b border-[#E6DCB8]">
                Configured Coupons ({coupons.length})
              </h2>

              <div className="space-y-3">
                {coupons.map((c) => (
                  <div
                    key={c.id}
                    className="p-4 rounded bg-[#FAF9F6] border border-[#E6DCB8] flex flex-wrap items-center justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono-tabular text-base font-bold text-[#9A752C]">
                          {c.code}
                        </span>
                        <span className="text-xs font-semibold text-[#1A1513]">
                          {c.discount_type === 'percentage'
                            ? `${c.discount_value}% OFF`
                            : `₹${c.discount_value} FLAT OFF`}
                        </span>
                      </div>
                      <p className="text-xs text-[#524E48] mt-0.5 font-mono-tabular">
                        Min Order: {formatINR(c.min_order_value)} · Max Cap: {formatINR(c.max_discount)}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={async () => {
                          const res = await toggleCouponAdmin(c.id, !c.is_active);
                          if (!res.ok || res.dbError) {
                            const errMsg = `Database Sync Error: ${res.dbError || res.message}`;
                            setDbSyncErrorBanner(errMsg);
                            showToast(errMsg);
                          } else {
                            setDbSyncErrorBanner(null);
                            showToast(res.message);
                          }
                        }}
                        className={`px-3 py-1.5 rounded text-xs font-semibold cursor-pointer ${
                          c.is_active
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-300'
                            : 'bg-stone-200 text-stone-600'
                        }`}
                      >
                        {c.is_active ? 'Active' : 'Paused'}
                      </button>

                      <button
                        type="button"
                        onClick={async () => {
                          const res = await deleteCouponAdmin(c.id);
                          if (!res.ok || res.dbError) {
                            const errMsg = `Database Sync Error: ${res.dbError || res.message}`;
                            setDbSyncErrorBanner(errMsg);
                            showToast(errMsg);
                          } else {
                            setDbSyncErrorBanner(null);
                            showToast(res.message);
                          }
                        }}
                        className="p-2 text-red-700 hover:bg-red-50 rounded cursor-pointer"
                        title="Delete Coupon"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* TAB: HERO SPOTLIGHT — HOMEPAGE HERO FEATURED SHOWCASE CARD EDITOR */}
        {/* =================================================================== */}
        {activeTab === 'hero' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Quick Select + Custom Override Form */}
            <form
              onSubmit={handleSaveHeroSpotlight}
              className="lg:col-span-7 bg-white border border-[#E6DCB8] rounded-lg p-6 sm:p-8 space-y-6 luxury-shadow"
            >
              <div className="pb-4 border-b border-[#E6DCB8] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-[#9A752C]">
                    <Star className="w-3.5 h-3.5 fill-[#C5A059] text-[#C5A059]" />
                    <span>Homepage Hero Featured Showcase Card</span>
                  </span>
                  <h2 className="font-serif-luxury text-2xl font-bold text-[#1A1513] mt-0.5">
                    Hero Spotlight Manager
                  </h2>
                  <p className="text-xs text-[#524E48] mt-1">
                    Select any Perfume or Attar from your catalog to feature on the Homepage Hero banner, or customize the badge, title, scent notes, size, price, and photo manually.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleResetHeroSpotlight}
                  className="px-3 py-1.5 rounded bg-[#FAF9F6] hover:bg-[#F3ECE0] border border-[#E6DCB8] text-[11px] font-semibold text-[#524E48] hover:text-[#1A1513] shrink-0 self-start sm:self-auto cursor-pointer"
                >
                  Reset to Default (Imperial Oud)
                </button>
              </div>

              {/* 1. Quick Select from Catalog (Perfumes & Attars) */}
              <div className="p-4 sm:p-5 rounded-lg bg-[#F8F5EE] border border-[#C5A059] space-y-2.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#9A752C]">
                  1. Quick Select Perfume or Attar from Store Catalog
                </label>
                <p className="text-[11px] text-[#524E48]">
                  Choosing a product automatically populates its bottle visual/photo, title, fragrance notes, default size, price, and product page link below.
                </p>
                <select
                  value={heroForm.productSlug}
                  onChange={(e) => handleQuickSelectHeroProduct(e.target.value)}
                  className="w-full bg-white border border-[#C5A059] rounded px-3.5 py-2.5 text-sm font-semibold text-[#1A1513] focus:outline-none"
                >
                  <optgroup
                    label={`Perfumes — Spray Extraits (${
                      allPerfumesAdmin.filter((p) => (p.mainCategory || 'Perfume') === 'Perfume')
                        .length
                    })`}
                  >
                    {[...allPerfumesAdmin]
                      .filter((p) => (p.mainCategory || 'Perfume') === 'Perfume')
                      .sort((a, b) =>
                        a.name
                          .trim()
                          .localeCompare(b.name.trim(), undefined, { sensitivity: 'base', numeric: true })
                      )
                      .map((p) => {
                        const defVar =
                          p.variants.find((v) => v.sizeMl === 50) || p.variants[0];
                        return (
                          <option key={p.id} value={p.slug}>
                            {p.name} — {p.subCategory} ({defVar?.size || '50ml'} · ₹
                            {defVar?.price || 999})
                          </option>
                        );
                      })}
                  </optgroup>
                  <optgroup
                    label={`Pure Royal Attars — Roll-On Oils (${
                      allPerfumesAdmin.filter((p) => p.mainCategory === 'Attar').length
                    })`}
                  >
                    {[...allPerfumesAdmin]
                      .filter((p) => p.mainCategory === 'Attar')
                      .sort((a, b) =>
                        a.name
                          .trim()
                          .localeCompare(b.name.trim(), undefined, { sensitivity: 'base', numeric: true })
                      )
                      .map((a) => {
                        const defVar =
                          a.variants.find((v) => v.sizeMl === 6) || a.variants[0];
                        return (
                          <option key={a.id} value={a.slug}>
                            {a.name} (Attar) — {a.subCategory} ({defVar?.size || '6ml'} · ₹
                            {defVar?.price || 499})
                          </option>
                        );
                      })}
                  </optgroup>
                </select>
              </div>

              {/* 2. Featured Image Override (Upload from Gallery or Studio Bottle Visual) */}
              <div className="p-4 rounded-lg bg-[#FAF9F6] border border-[#E6DCB8] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#1A1513]">
                      2. Featured Image (Custom Upload or Studio Bottle Visual)
                    </label>
                    <p className="text-[11px] text-[#524E48]">
                      Leave empty to automatically display the luxury studio flacon/tola with dynamic label for "{heroForm.headlineTitle}".
                    </p>
                  </div>

                  {heroForm.customImageUrl && (
                    <button
                      type="button"
                      onClick={() => setHeroForm({ ...heroForm, customImageUrl: '' })}
                      className="text-[11px] font-semibold text-red-700 hover:underline cursor-pointer"
                    >
                      Use Default Studio Bottle Instead
                    </button>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <label className="px-4 py-2.5 rounded bg-white hover:bg-[#F8F5EE] border border-[#C5A059] text-xs font-semibold text-[#1A1513] flex items-center justify-center gap-2 cursor-pointer shrink-0">
                    <Upload className="w-4 h-4 text-[#9A752C]" />
                    <span>
                      {uploadingHeroImage ? 'Compressing...' : 'Upload Custom Photo'}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleHeroImageUpload}
                      className="hidden"
                    />
                  </label>

                  <input
                    type="text"
                    value={heroForm.customImageUrl}
                    onChange={(e) =>
                      setHeroForm({ ...heroForm, customImageUrl: e.target.value })
                    }
                    placeholder="Or paste custom image URL (leave blank for studio bottle)"
                    className="flex-1 bg-white border border-[#E6DCB8] rounded px-3.5 py-2 text-xs text-[#1A1513] focus:outline-none focus:border-[#C5A059]"
                  />
                </div>
              </div>

              {/* 3. Full Custom Text, Size, Price & Destination Link Overrides */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#524E48] mb-1">
                    Top Badge Text (Gold Pill Above Bottle) *
                  </label>
                  <input
                    type="text"
                    required
                    value={heroForm.topBadgeText}
                    onChange={(e) =>
                      setHeroForm({ ...heroForm, topBadgeText: e.target.value })
                    }
                    placeholder="e.g. CROWN FLACON • 20ML / 50ML / 100ML or PURE ROYAL ATTAR • 6ML / 12ML"
                    className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded px-3.5 py-2 text-sm text-[#1A1513] focus:outline-none focus:border-[#C5A059]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#524E48] mb-1">
                    Headline Title (Perfume / Attar Name) *
                  </label>
                  <input
                    type="text"
                    required
                    value={heroForm.headlineTitle}
                    onChange={(e) =>
                      setHeroForm({ ...heroForm, headlineTitle: e.target.value })
                    }
                    placeholder="e.g. Imperial Oud"
                    className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded px-3.5 py-2 text-sm font-serif-luxury font-bold text-[#1A1513] focus:outline-none focus:border-[#C5A059]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#524E48] mb-1">
                    Bottle Silhouette Type (When Using Studio Visual)
                  </label>
                  <select
                    value={heroForm.mainCategory}
                    onChange={(e) =>
                      setHeroForm({
                        ...heroForm,
                        mainCategory: e.target.value as MainCategory
                      })
                    }
                    className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded px-3.5 py-2 text-sm text-[#1A1513]"
                  >
                    <option value="Perfume">Perfume Spray Flacon</option>
                    <option value="Attar">Royal Attar Crystal Tola</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#524E48] mb-1">
                    Subtitle / Key Fragrance Notes *
                  </label>
                  <input
                    type="text"
                    required
                    value={heroForm.subtitleNotes}
                    onChange={(e) =>
                      setHeroForm({ ...heroForm, subtitleNotes: e.target.value })
                    }
                    placeholder="e.g. CAMBODIAN AGARWOOD & SAFFRON"
                    className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded px-3.5 py-2 text-sm text-[#1A1513] focus:outline-none focus:border-[#C5A059]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#524E48] mb-1">
                    Size Pill Label *
                  </label>
                  <input
                    type="text"
                    required
                    value={heroForm.sizePillLabel}
                    onChange={(e) => {
                      const val = e.target.value;
                      const matchNum = val.match(/(\d+(?:\.\d+)?)/);
                      setHeroForm({
                        ...heroForm,
                        sizePillLabel: val,
                        sizeMl: matchNum ? Math.round(parseFloat(matchNum[1])) : heroForm.sizeMl
                      });
                    }}
                    placeholder="e.g. 50ml Flacon or 6ml Roll-On"
                    className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded px-3.5 py-2 text-sm text-[#1A1513] focus:outline-none focus:border-[#C5A059]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#524E48] mb-1">
                    Featured Price Display (₹ INR) *
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={heroForm.priceDisplay}
                    onChange={(e) =>
                      setHeroForm({
                        ...heroForm,
                        priceDisplay: Math.max(1, Number(e.target.value) || 0)
                      })
                    }
                    className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded px-3.5 py-2 text-sm font-mono-tabular font-bold text-[#1A1513] focus:outline-none focus:border-[#C5A059]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#524E48] mb-1">
                    Click Destination Link (Product URL) *
                  </label>
                  <input
                    type="text"
                    required
                    value={heroForm.targetLink}
                    onChange={(e) =>
                      setHeroForm({ ...heroForm, targetLink: e.target.value })
                    }
                    placeholder="e.g. /product/imperial-oud"
                    className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded px-3.5 py-2 text-sm font-mono-tabular text-[#1A1513] focus:outline-none focus:border-[#C5A059]"
                  />
                </div>
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  className="px-6 py-3.5 bg-[#C5A059] hover:bg-[#B38E46] text-white font-semibold text-xs uppercase tracking-wider rounded cursor-pointer luxury-shadow flex items-center gap-2"
                >
                  <Check className="w-4 h-4" />
                  <span>Save &amp; Publish Hero Spotlight</span>
                </button>
                <Link
                  to="/"
                  className="px-4 py-3.5 bg-[#FAF9F6] hover:bg-[#F3ECE0] border border-[#E6DCB8] text-[#1A1513] font-semibold text-xs uppercase tracking-wider rounded flex items-center gap-1.5"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-[#9A752C]" />
                  <span>Preview on Homepage</span>
                </Link>
              </div>
            </form>

            {/* Right Column: Live Interactive Homepage Hero Card Preview */}
            <div className="lg:col-span-5 bg-white border border-[#E6DCB8] rounded-lg p-6 space-y-4 luxury-shadow flex flex-col items-center">
              <div className="w-full pb-3 border-b border-[#E6DCB8] flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-widest text-[#9A752C]">
                    Live Storefront Preview
                  </p>
                  <h3 className="font-serif-luxury text-xl font-bold text-[#1A1513]">
                    Homepage Hero Showcase Card
                  </h3>
                </div>
                <span className="px-2.5 py-1 rounded bg-emerald-50 border border-emerald-200 text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                  Real-Time Preview
                </span>
              </div>

              <div className="w-full py-6 px-4 rounded-xl bg-gradient-to-b from-[#FFFFFF] via-[#FAF9F6] to-[#F5EFE2] border border-[#E6DCB8] flex flex-col items-center">
                <div className="group relative w-full max-w-[320px] rounded-2xl p-2.5 sm:p-3 bg-gradient-to-b from-white/95 via-[#FAF9F6]/95 to-[#F3ECE0]/95 border border-[#C5A059]/80 shadow-[0_22px_50px_-12px_rgba(180,136,45,0.32)]">
                  <div className="flex flex-col w-full rounded-xl overflow-hidden border border-[#E6DCB8] bg-white">
                    {/* Block 1: Bottle Image Stage */}
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#FAF7F2]">
                      {heroForm.customImageUrl && !isDefaultPlaceholderImageUrl(heroForm.customImageUrl) ? (
                        <img
                          src={heroForm.customImageUrl}
                          alt={heroForm.headlineTitle}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <PerfumeBottleDisplay
                          perfumeName={heroForm.headlineTitle || 'Imperial Oud'}
                          sizeMl={heroForm.sizeMl || 50}
                          mainCategory={heroForm.mainCategory}
                          subCategory={heroForm.subtitleNotes}
                          productId={heroForm.productId}
                          hideBottomBadges
                          className="w-full h-full"
                        />
                      )}

                      {heroForm.topBadgeText && (
                        <span className="absolute top-2.5 left-2.5 z-20 px-2.5 py-1 rounded-full bg-gradient-to-r from-[#D4AF37] via-[#FFF2C2] to-[#C5A059] text-[#1A1513] text-[9.5px] font-bold uppercase tracking-widest shadow-xs border border-[#C5A059]/60">
                          {heroForm.topBadgeText}
                        </span>
                      )}
                    </div>

                    {/* Block 2: Product Info Footer */}
                    <div className="p-4 bg-[#FAF9F6]/95 border-t border-[#E6DCB8] flex items-center justify-between gap-3 text-left">
                      <div className="min-w-0 flex-1">
                        <p className="font-serif-luxury text-lg font-bold text-[#1A1513] leading-snug truncate">
                          {heroForm.headlineTitle || 'Imperial Oud'}
                        </p>
                        <p className="text-[10.5px] font-semibold text-[#7A591E] tracking-wider uppercase leading-snug mt-0.5 truncate">
                          {heroForm.subtitleNotes || 'Cambodian Agarwood & Saffron'}
                        </p>
                      </div>

                      <div className="shrink-0 text-right bg-white border border-[#C5A059]/75 rounded-lg px-2.5 py-1.5 shadow-2xs">
                        <span className="block text-[9px] font-semibold uppercase tracking-widest text-[#9A752C] leading-none">
                          {heroForm.sizePillLabel || '50ml Flacon'}
                        </span>
                        <span className="font-mono-tabular text-sm font-bold text-[#1A1513] leading-tight mt-0.5 block">
                          {formatINR(heroForm.priceDisplay || 999)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <p className="text-[11px] text-[#524E48] mt-4 font-mono-tabular">
                  Clicks navigate to: <strong className="text-[#1A1513]">{heroForm.targetLink}</strong>
                </p>
              </div>
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* TAB 5: STORE SETTINGS PANEL */}
        {/* =================================================================== */}
        {activeTab === 'settings' && (
          <div className="max-w-2xl space-y-6">
            {/* Quick Link Card to Hero Spotlight Manager inside Store Settings */}
            <div className="bg-white border border-[#C5A059] rounded-lg p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 luxury-shadow">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-widest text-[#9A752C] flex items-center gap-1.5">
                  <Star className="w-3.5 h-3.5 fill-[#C5A059] text-[#C5A059]" />
                  <span>Homepage Hero Featured Card</span>
                </span>
                <h3 className="font-serif-luxury text-xl font-bold text-[#1A1513] mt-0.5">
                  {heroSpotlight.headlineTitle
                    ? `Currently Featuring: ${heroSpotlight.headlineTitle} (${heroSpotlight.sizePillLabel} · ${formatINR(heroSpotlight.priceDisplay)})`
                    : 'Loading Hero Spotlight...'}
                </h3>
                <p className="text-xs text-[#524E48] mt-0.5">
                  Change the featured Perfume or Attar, custom photo, badge text, scent notes, or price on the Homepage Hero showcase card.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('hero')}
                className="px-4 py-2.5 bg-[#C5A059] hover:bg-[#B38E46] text-white font-semibold text-xs uppercase tracking-wider rounded shrink-0 cursor-pointer luxury-shadow"
              >
                Edit Hero Spotlight →
              </button>
            </div>

            <form
              onSubmit={handleSaveSettings}
              className="bg-white border border-[#E6DCB8] rounded-lg p-6 sm:p-8 space-y-5 luxury-shadow"
            >
              <div className="pb-3 border-b border-[#E6DCB8]">
                <h2 className="font-serif-luxury text-2xl font-bold text-[#1A1513]">
                  Global Storefront &amp; Concierge Settings
                </h2>
                <p className="text-xs text-[#524E48] mt-1">
                  Changes update your storefront header, footer, WhatsApp checkout target, and free shipping progress bar immediately.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#524E48] mb-1">
                    Store Name
                  </label>
                  <input
                    type="text"
                    required
                    value={settingsForm.store_name}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, store_name: e.target.value })
                    }
                    className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded px-3.5 py-2.5 text-sm text-[#1A1513]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#524E48] mb-1">
                    WhatsApp Order Number (10-digit)
                  </label>
                  <input
                    type="text"
                    required
                    value={settingsForm.whatsapp_number}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, whatsapp_number: e.target.value })
                    }
                    className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded px-3.5 py-2.5 text-sm font-mono-tabular text-[#1A1513]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#524E48] mb-1">
                    Official Contact Email
                  </label>
                  <input
                    type="email"
                    required
                    value={settingsForm.contact_email}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, contact_email: e.target.value })
                    }
                    className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded px-3.5 py-2.5 text-sm text-[#1A1513]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#524E48] mb-1">
                    Instagram Profile URL
                  </label>
                  <input
                    type="url"
                    required
                    value={settingsForm.instagram_url}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, instagram_url: e.target.value })
                    }
                    className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded px-3.5 py-2.5 text-sm text-[#1A1513]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#524E48] mb-1">
                    Free Shipping Threshold (₹)
                  </label>
                  <input
                    type="number"
                    required
                    value={settingsForm.free_shipping_threshold}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        free_shipping_threshold: Number(e.target.value)
                      })
                    }
                    className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded px-3.5 py-2.5 text-sm font-mono-tabular text-[#1A1513]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#524E48] mb-1">
                    Standard Shipping Charge (₹)
                  </label>
                  <input
                    type="number"
                    required
                    value={settingsForm.shipping_charge}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        shipping_charge: Number(e.target.value)
                      })
                    }
                    className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded px-3.5 py-2.5 text-sm font-mono-tabular text-[#1A1513]"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="px-6 py-3.5 bg-[#C5A059] hover:bg-[#B38E46] text-white font-semibold text-xs uppercase tracking-wider rounded cursor-pointer luxury-shadow"
              >
                Save Store Settings
              </button>
            </form>

            {/* Razorpay & COD Payment Gateway Configuration Card */}
            <form
              onSubmit={handleSavePaymentSettings}
              className="bg-white border border-[#C5A059] rounded-lg p-6 sm:p-8 space-y-5 luxury-shadow"
            >
              <div className="pb-3 border-b border-[#E6DCB8] flex items-center justify-between gap-3">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-widest text-[#9A752C] flex items-center gap-1.5">
                    <CreditCard className="w-3.5 h-3.5 text-[#C5A059]" />
                    <span>Live Checkout Gateway</span>
                  </span>
                  <h2 className="font-serif-luxury text-2xl font-bold text-[#1A1513] mt-0.5">
                    Razorpay &amp; Cash on Delivery Settings
                  </h2>
                </div>
                <span className="px-2.5 py-1 rounded bg-emerald-50 border border-emerald-200 text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                  Orders API + Checkout
                </span>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#524E48] mb-1">
                  Razorpay Live Key ID (Publishable Key)
                </label>
                <input
                  type="text"
                  value={paymentForm.razorpay_key_id}
                  onChange={(e) =>
                    setPaymentForm({
                      ...paymentForm,
                      razorpay_key_id: e.target.value.replace(/\s+/g, '')
                    })
                  }
                  placeholder="rzp_live_xxxxxxxxxxxxxx"
                  className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded px-3.5 py-2.5 text-sm font-mono-tabular text-[#1A1513]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex items-center justify-between gap-3 p-3.5 rounded bg-[#FAF9F6] border border-[#E6DCB8] cursor-pointer">
                  <div>
                    <span className="block text-xs font-semibold text-[#1A1513]">
                      Enable Online Payments (Razorpay)
                    </span>
                    <span className="block text-[11px] text-[#524E48]">
                      UPI, Cards, NetBanking &amp; Wallets
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={paymentForm.enable_razorpay}
                    onChange={(e) =>
                      setPaymentForm({ ...paymentForm, enable_razorpay: e.target.checked })
                    }
                    className="w-4 h-4 accent-[#C5A059]"
                  />
                </label>

                <label className="flex items-center justify-between gap-3 p-3.5 rounded bg-[#FAF9F6] border border-[#E6DCB8] cursor-pointer">
                  <div>
                    <span className="block text-xs font-semibold text-[#1A1513]">
                      Enable Cash on Delivery (COD)
                    </span>
                    <span className="block text-[11px] text-[#524E48]">
                      Pay at doorstep upon delivery
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={paymentForm.enable_cod}
                    onChange={(e) =>
                      setPaymentForm({ ...paymentForm, enable_cod: e.target.checked })
                    }
                    className="w-4 h-4 accent-[#C5A059]"
                  />
                </label>
              </div>

              <button
                type="submit"
                className="px-6 py-3.5 bg-[#1A1513] hover:bg-[#2E2622] text-[#F3E5AB] border border-[#C5A059] font-semibold text-xs uppercase tracking-wider rounded cursor-pointer luxury-shadow"
              >
                Save Payment Gateway Settings
              </button>
            </form>

            {/* Catalog Maintenance & Cloud Seeding Card */}
            <div className="bg-white border border-[#C5A059] rounded-lg p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 luxury-shadow">
              <div className="space-y-1">
                <span className="text-[11px] font-bold uppercase tracking-widest text-[#9A752C] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#C5A059]" />
                  <span>Supabase Catalog Backup &amp; Seeding</span>
                </span>
                <h3 className="font-serif-luxury text-lg font-bold text-[#1A1513]">
                  Default 83+ Luxury Perfumes &amp; 7 Royal Attars ({allPerfumesAdmin.length} Live in Cloud)
                </h3>
                <p className="text-xs text-[#524E48] leading-relaxed">
                  Manually populate or restore the complete 83+ Perfumes, Royal Attars, and Homepage Circular Categories in Supabase without overwriting your custom store settings.
                </p>
              </div>
              <button
                type="button"
                onClick={handleSeedDefaultCatalog}
                disabled={isSeedingCatalog}
                className="px-4 py-2.5 bg-[#1A1513] hover:bg-[#2E2622] text-[#F3E5AB] border border-[#C5A059] font-semibold text-xs uppercase tracking-wider rounded flex items-center gap-2 shrink-0 cursor-pointer luxury-shadow disabled:opacity-60"
              >
                <RefreshCw
                  className={`w-4 h-4 text-[#C5A059] ${isSeedingCatalog ? 'animate-spin' : ''}`}
                />
                <span>
                  {isSeedingCatalog
                    ? 'Seeding Catalog...'
                    : 'Seed / Restore 83+ Default Catalog'}
                </span>
              </button>
            </div>

            {/* User Access Control Security Sub-Section */}
            <div className="bg-[#F8F5EE] border border-[#E6DCB8] rounded-lg p-6 flex items-start gap-3.5 luxury-shadow">
              <ShieldCheck className="w-5 h-5 text-[#9A752C] shrink-0 mt-0.5" />
              <div className="flex-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="font-serif-luxury text-lg font-bold text-[#1A1513]">
                    Dynamic Shipping Charges &amp; Prepaid Discounts
                  </h3>
                  <p className="text-xs text-[#524E48] mt-1 leading-relaxed">
                    Configure Online vs. Cash on Delivery shipping charges, free shipping thresholds, and extra prepaid discounts in the dedicated Shipping &amp; Payment Rules panel.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('shipping_payment')}
                  className="px-4 py-2.5 bg-[#C5A059] hover:bg-[#B38E46] text-white text-xs font-semibold uppercase tracking-wider rounded shrink-0 cursor-pointer luxury-shadow"
                >
                  Open Shipping &amp; Payment Rules
                </button>
              </div>
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* TAB 7B: SHIPPING & PAYMENT RULES (Supabase row id = 1)              */}
        {/* =================================================================== */}
        {activeTab === 'shipping_payment' && (
          <form onSubmit={handleSaveShippingPaymentRules} className="max-w-4xl space-y-6">
            <div className="bg-[#1A1513] text-[#FAF9F6] border border-[#C5A059] rounded-lg p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4 luxury-shadow">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-[#C5A059] flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5" />
                  <span>Checkout Pricing Engine · Live Row #1</span>
                </p>
                <h2 className="font-serif-luxury text-2xl sm:text-3xl font-bold text-white mt-1">
                  Shipping &amp; Payment Rules
                </h2>
                <p className="text-xs text-[#E6DCB8]/85 mt-1">
                  Dynamically control Online Prepaid &amp; COD shipping fees, free delivery thresholds, and instant prepaid discounts across checkout.
                </p>
              </div>
              {isLoadingShippingRules && (
                <span className="inline-flex items-center gap-2 text-xs font-medium text-[#F3E5AB] bg-[#2E2622] border border-[#C5A059]/40 px-3 py-1.5 rounded shrink-0">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#C5A059]" />
                  <span>Loading Rule #1...</span>
                </span>
              )}
            </div>

            {/* Section 1: Online / Prepaid Payment Shipping Settings */}
            <div className="bg-white border border-[#E6DCB8] rounded-lg p-6 sm:p-7 space-y-5 luxury-shadow">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E6DCB8]">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-widest text-[#9A752C]">
                    01 · Online / Prepaid Payments
                  </span>
                  <h3 className="font-serif-luxury text-xl font-bold text-[#1A1513] mt-0.5">
                    Online Payment Shipping Settings
                  </h3>
                </div>
                <label className="inline-flex items-center gap-3 px-3.5 py-2 rounded bg-[#F8F5EE] border border-[#E6DCB8] cursor-pointer select-none">
                  <span className="text-xs font-semibold text-[#1A1513]">
                    {shippingPaymentForm.online_shipping_enabled
                      ? 'Online Shipping Charge: Enabled'
                      : 'Online Shipping Charge: Free'}
                  </span>
                  <input
                    type="checkbox"
                    checked={shippingPaymentForm.online_shipping_enabled}
                    onChange={(e) =>
                      setShippingPaymentForm({
                        ...shippingPaymentForm,
                        online_shipping_enabled: e.target.checked
                      })
                    }
                    className="sr-only peer"
                  />
                  <span className="relative w-10 h-5 bg-[#E6DCB8] rounded-full transition-colors peer-checked:bg-[#C5A059] after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:w-4 after:h-4 after:bg-white after:rounded-full after:transition-transform peer-checked:after:translate-x-5" />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#524E48] mb-1.5">
                    Online Shipping Charge (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={1}
                    required
                    disabled={!shippingPaymentForm.online_shipping_enabled}
                    value={shippingPaymentForm.online_shipping_charge}
                    onChange={(e) =>
                      setShippingPaymentForm({
                        ...shippingPaymentForm,
                        online_shipping_charge: Math.max(0, Number(e.target.value) || 0)
                      })
                    }
                    className="w-full bg-[#FAF9F6] disabled:opacity-50 border border-[#E6DCB8] rounded px-3.5 py-2.5 text-sm font-mono-tabular text-[#1A1513] focus:outline-none focus:border-[#C5A059]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#524E48] mb-1.5">
                    Free Online Shipping on Orders Above (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={1}
                    required
                    disabled={!shippingPaymentForm.online_shipping_enabled}
                    value={shippingPaymentForm.online_free_shipping_above}
                    onChange={(e) =>
                      setShippingPaymentForm({
                        ...shippingPaymentForm,
                        online_free_shipping_above: Math.max(0, Number(e.target.value) || 0)
                      })
                    }
                    className="w-full bg-[#FAF9F6] disabled:opacity-50 border border-[#E6DCB8] rounded px-3.5 py-2.5 text-sm font-mono-tabular text-[#1A1513] focus:outline-none focus:border-[#C5A059]"
                  />
                </div>
              </div>
            </div>

            {/* Section 2: Online / Prepaid Extra Discount Settings */}
            <div className="bg-white border border-[#C5A059] rounded-lg p-6 sm:p-7 space-y-5 luxury-shadow">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E6DCB8]">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-widest text-[#9A752C]">
                    02 · Prepaid Incentive
                  </span>
                  <h3 className="font-serif-luxury text-xl font-bold text-[#1A1513] mt-0.5">
                    Online / Prepaid Extra Discount Settings
                  </h3>
                </div>
                <label className="inline-flex items-center gap-3 px-3.5 py-2 rounded bg-[#F8F5EE] border border-[#E6DCB8] cursor-pointer select-none">
                  <span className="text-xs font-semibold text-[#1A1513]">
                    {shippingPaymentForm.online_discount_enabled
                      ? 'Prepaid Discount: Active'
                      : 'Prepaid Discount: Off'}
                  </span>
                  <input
                    type="checkbox"
                    checked={shippingPaymentForm.online_discount_enabled}
                    onChange={(e) =>
                      setShippingPaymentForm({
                        ...shippingPaymentForm,
                        online_discount_enabled: e.target.checked
                      })
                    }
                    className="sr-only peer"
                  />
                  <span className="relative w-10 h-5 bg-[#E6DCB8] rounded-full transition-colors peer-checked:bg-[#C5A059] after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:w-4 after:h-4 after:bg-white after:rounded-full after:transition-transform peer-checked:after:translate-x-5" />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#524E48] mb-1.5">
                    Discount Type
                  </label>
                  <select
                    disabled={!shippingPaymentForm.online_discount_enabled}
                    value={shippingPaymentForm.online_discount_type}
                    onChange={(e) =>
                      setShippingPaymentForm({
                        ...shippingPaymentForm,
                        online_discount_type: (e.target.value === 'flat'
                          ? 'flat'
                          : 'percentage') as OnlineDiscountType
                      })
                    }
                    className="w-full bg-[#FAF9F6] disabled:opacity-50 border border-[#E6DCB8] rounded px-3.5 py-2.5 text-sm text-[#1A1513] focus:outline-none focus:border-[#C5A059]"
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="flat">Flat (₹)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#524E48] mb-1.5">
                    Discount Value (
                    {shippingPaymentForm.online_discount_type === 'percentage' ? '%' : '₹'})
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={shippingPaymentForm.online_discount_type === 'percentage' ? 100 : undefined}
                    step={1}
                    required
                    disabled={!shippingPaymentForm.online_discount_enabled}
                    value={shippingPaymentForm.online_discount_value}
                    onChange={(e) =>
                      setShippingPaymentForm({
                        ...shippingPaymentForm,
                        online_discount_value: Math.max(0, Number(e.target.value) || 0)
                      })
                    }
                    className="w-full bg-[#FAF9F6] disabled:opacity-50 border border-[#E6DCB8] rounded px-3.5 py-2.5 text-sm font-mono-tabular text-[#1A1513] focus:outline-none focus:border-[#C5A059]"
                  />
                </div>
              </div>
            </div>

            {/* Section 3: Cash on Delivery (COD) Settings */}
            <div className="bg-white border border-[#E6DCB8] rounded-lg p-6 sm:p-7 space-y-5 luxury-shadow">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E6DCB8]">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-widest text-[#9A752C]">
                    03 · Doorstep Payment
                  </span>
                  <h3 className="font-serif-luxury text-xl font-bold text-[#1A1513] mt-0.5">
                    Cash on Delivery (COD) Settings
                  </h3>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <label className="inline-flex items-center gap-3 px-3.5 py-2 rounded bg-[#F8F5EE] border border-[#E6DCB8] cursor-pointer select-none">
                    <span className="text-xs font-semibold text-[#1A1513]">
                      {shippingPaymentForm.cod_enabled ? 'COD Option: Enabled' : 'COD Option: Hidden'}
                    </span>
                    <input
                      type="checkbox"
                      checked={shippingPaymentForm.cod_enabled}
                      onChange={(e) =>
                        setShippingPaymentForm({
                          ...shippingPaymentForm,
                          cod_enabled: e.target.checked
                        })
                      }
                      className="sr-only peer"
                    />
                    <span className="relative w-10 h-5 bg-[#E6DCB8] rounded-full transition-colors peer-checked:bg-[#C5A059] after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:w-4 after:h-4 after:bg-white after:rounded-full after:transition-transform peer-checked:after:translate-x-5" />
                  </label>

                  <label className="inline-flex items-center gap-3 px-3.5 py-2 rounded bg-[#F8F5EE] border border-[#E6DCB8] cursor-pointer select-none">
                    <span className="text-xs font-semibold text-[#1A1513]">
                      {shippingPaymentForm.cod_shipping_enabled
                        ? 'COD Shipping Charge: Enabled'
                        : 'COD Shipping Charge: Free'}
                    </span>
                    <input
                      type="checkbox"
                      disabled={!shippingPaymentForm.cod_enabled}
                      checked={shippingPaymentForm.cod_shipping_enabled}
                      onChange={(e) =>
                        setShippingPaymentForm({
                          ...shippingPaymentForm,
                          cod_shipping_enabled: e.target.checked
                        })
                      }
                      className="sr-only peer"
                    />
                    <span className="relative w-10 h-5 bg-[#E6DCB8] rounded-full transition-colors peer-checked:bg-[#C5A059] after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:w-4 after:h-4 after:bg-white after:rounded-full after:transition-transform peer-checked:after:translate-x-5" />
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#524E48] mb-1.5">
                    COD Shipping Charge (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={1}
                    required
                    disabled={
                      !shippingPaymentForm.cod_enabled || !shippingPaymentForm.cod_shipping_enabled
                    }
                    value={shippingPaymentForm.cod_shipping_charge}
                    onChange={(e) =>
                      setShippingPaymentForm({
                        ...shippingPaymentForm,
                        cod_shipping_charge: Math.max(0, Number(e.target.value) || 0)
                      })
                    }
                    className="w-full bg-[#FAF9F6] disabled:opacity-50 border border-[#E6DCB8] rounded px-3.5 py-2.5 text-sm font-mono-tabular text-[#1A1513] focus:outline-none focus:border-[#C5A059]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#524E48] mb-1.5">
                    Free COD Shipping on Orders Above (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={1}
                    required
                    disabled={
                      !shippingPaymentForm.cod_enabled || !shippingPaymentForm.cod_shipping_enabled
                    }
                    value={shippingPaymentForm.cod_free_shipping_above}
                    onChange={(e) =>
                      setShippingPaymentForm({
                        ...shippingPaymentForm,
                        cod_free_shipping_above: Math.max(0, Number(e.target.value) || 0)
                      })
                    }
                    className="w-full bg-[#FAF9F6] disabled:opacity-50 border border-[#E6DCB8] rounded px-3.5 py-2.5 text-sm font-mono-tabular text-[#1A1513] focus:outline-none focus:border-[#C5A059]"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
              <p className="text-xs text-[#524E48]">
                Changes sync immediately to Checkout across all customer sessions.
              </p>
              <button
                type="submit"
                disabled={isSavingShippingRules}
                className="px-7 py-3.5 bg-[#C5A059] hover:bg-[#B38E46] disabled:opacity-60 text-white font-semibold text-xs uppercase tracking-wider rounded flex items-center justify-center gap-2 cursor-pointer luxury-shadow"
              >
                <Check className="w-4 h-4" />
                <span>{isSavingShippingRules ? 'Saving Settings...' : 'Save Settings'}</span>
              </button>
            </div>
          </form>
        )}

        {/* =================================================================== */}
        {/* TAB 8: CUSTOMER REVIEWS & FEATURED REVIEW MODERATION                */}
        {/* =================================================================== */}
        {activeTab === 'reviews' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Add Featured Review Form */}
            <form
              onSubmit={handleCreateAdminReview}
              className="lg:col-span-4 bg-white border border-[#C5A059] rounded-lg p-6 space-y-4 luxury-shadow"
            >
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-[#9A752C]">
                  Storefront Social Proof
                </p>
                <h2 className="font-serif-luxury text-2xl font-bold text-[#1A1513] mt-0.5">
                  Add Featured Review
                </h2>
                <p className="text-xs text-[#524E48] mt-1">
                  Publish a verified patron review directly onto any Perfume or Attar product page.
                </p>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#524E48] mb-1">
                  Select Perfume / Attar *
                </label>
                <select
                  value={adminRevProductSlug}
                  onChange={(e) => {
                    setAdminRevProductSlug(e.target.value);
                    const picked = allPerfumesAdmin.find((p) => p.slug === e.target.value);
                    if (picked) {
                      setAdminRevSize(picked.mainCategory === 'Attar' ? '6ml' : '50ml');
                    }
                  }}
                  className="w-full bg-[#FAF9F6] border border-[#C5A059] rounded px-3 py-2 text-xs font-semibold text-[#1A1513]"
                >
                  {[...allPerfumesAdmin]
                    .sort((a, b) =>
                      a.name
                        .trim()
                        .localeCompare(b.name.trim(), undefined, { sensitivity: 'base', numeric: true })
                    )
                    .map((p) => (
                      <option key={p.id} value={p.slug}>
                        {p.name} ({p.mainCategory} · {p.subCategory})
                      </option>
                    ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#524E48] mb-1">
                    Star Rating *
                  </label>
                  <select
                    value={adminRevRating}
                    onChange={(e) => setAdminRevRating(Number(e.target.value))}
                    className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded px-3 py-2 text-xs font-semibold text-[#1A1513]"
                  >
                    <option value={5}>★★★★★ (5 Stars)</option>
                    <option value={4}>★★★★☆ (4 Stars)</option>
                    <option value={3}>★★★☆☆ (3 Stars)</option>
                    <option value={2}>★★☆☆☆ (2 Stars)</option>
                    <option value={1}>★☆☆☆☆ (1 Star)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#524E48] mb-1">
                    Bottle Size
                  </label>
                  <input
                    type="text"
                    value={adminRevSize}
                    onChange={(e) => setAdminRevSize(e.target.value)}
                    placeholder="50ml or 6ml"
                    className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded px-3 py-2 text-xs font-mono-tabular text-[#1A1513]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#524E48] mb-1">
                  Reviewer / Patron Name *
                </label>
                <input
                  type="text"
                  required
                  value={adminRevName}
                  onChange={(e) => setAdminRevName(e.target.value)}
                  placeholder="e.g. Nawabzada Tariq Khan"
                  className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded px-3.5 py-2 text-sm text-[#1A1513]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#524E48] mb-1">
                  Review Headline *
                </label>
                <input
                  type="text"
                  required
                  value={adminRevTitle}
                  onChange={(e) => setAdminRevTitle(e.target.value)}
                  placeholder="e.g. Royal projection that lasts 16+ hours!"
                  className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded px-3.5 py-2 text-sm text-[#1A1513]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#524E48] mb-1">
                  Detailed Review Comment *
                </label>
                <textarea
                  rows={3}
                  required
                  value={adminRevComment}
                  onChange={(e) => setAdminRevComment(e.target.value)}
                  placeholder="Enter the customer's detailed review..."
                  className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded px-3.5 py-2 text-sm text-[#1A1513]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-[#C5A059] hover:bg-[#B38E46] text-white font-semibold text-xs uppercase tracking-wider rounded flex items-center justify-center gap-1.5 cursor-pointer luxury-shadow"
              >
                <Plus className="w-4 h-4" />
                <span>Publish Featured Review</span>
              </button>
            </form>

            {/* Right Column: All Product Reviews Moderation List */}
            <div className="lg:col-span-8 bg-white border border-[#E6DCB8] rounded-lg p-6 space-y-5 luxury-shadow">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E6DCB8]">
                <div>
                  <h2 className="font-serif-luxury text-2xl font-bold text-[#1A1513]">
                    Customer Reviews Directory ({reviews.length})
                  </h2>
                  <p className="text-xs text-[#524E48]">
                    View all submitted product reviews across Perfumes &amp; Attars or remove unwanted/spam entries.
                  </p>
                </div>

                {/* Search & Rating Filter */}
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-[#9A752C] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={reviewSearchQuery}
                      onChange={(e) => setReviewSearchQuery(e.target.value)}
                      placeholder="Search product or patron..."
                      className="bg-[#FAF9F6] border border-[#E6DCB8] rounded pl-8 pr-3 py-1.5 text-xs text-[#1A1513] focus:outline-none focus:border-[#C5A059]"
                    />
                  </div>
                  <select
                    value={reviewRatingFilter}
                    onChange={(e) =>
                      setReviewRatingFilter(
                        e.target.value === 'ALL' ? 'ALL' : Number(e.target.value)
                      )
                    }
                    className="bg-[#FAF9F6] border border-[#E6DCB8] rounded px-2.5 py-1.5 text-xs text-[#1A1513]"
                  >
                    <option value="ALL">All Ratings</option>
                    <option value={5}>5 Stars Only</option>
                    <option value={4}>4 Stars Only</option>
                    <option value={3}>3 Stars &amp; Below</option>
                  </select>
                </div>
              </div>

              <div className="divide-y divide-[#E6DCB8] max-h-[680px] overflow-y-auto pr-1">
                {reviews
                  .filter((r) => {
                    if (reviewRatingFilter !== 'ALL') {
                      if (reviewRatingFilter === 3) {
                        if (r.rating > 3) return false;
                      } else if (Math.round(r.rating) !== reviewRatingFilter) {
                        return false;
                      }
                    }
                    if (!reviewSearchQuery.trim()) return true;
                    const q = reviewSearchQuery.toLowerCase();
                    return (
                      r.productName.toLowerCase().includes(q) ||
                      r.reviewerName.toLowerCase().includes(q) ||
                      r.title.toLowerCase().includes(q) ||
                      r.comment.toLowerCase().includes(q)
                    );
                  })
                  .map((rev) => (
                    <div
                      key={rev.id}
                      className="py-4 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                    >
                      <div className="space-y-1.5 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <Link
                            to={`/product/${rev.productSlug}#customer-reviews-section`}
                            className="px-2.5 py-0.5 rounded bg-[#F8F5EE] border border-[#C5A059] text-xs font-bold text-[#9A752C] hover:underline"
                          >
                            {rev.productName}
                          </Link>
                          <div className="flex items-center gap-0.5 text-[#C5A059]">
                            {[1, 2, 3, 4, 5].map((s) => (
                              <Star
                                key={s}
                                className={`w-3.5 h-3.5 ${
                                  s <= rev.rating
                                    ? 'fill-[#C5A059] text-[#C5A059]'
                                    : 'text-[#E6DCB8]'
                                }`}
                              />
                            ))}
                          </div>
                          <span className="text-xs font-bold text-[#1A1513]">
                            {rev.reviewerName}
                          </span>
                          {rev.sizePurchased && (
                            <span className="text-[11px] font-mono-tabular text-[#524E48]">
                              ({rev.sizePurchased})
                            </span>
                          )}
                          <span className="text-[11px] text-[#524E48]">· {rev.createdAt}</span>
                        </div>

                        <p className="font-serif-luxury text-base font-bold text-[#1A1513]">
                          “{rev.title}”
                        </p>
                        <p className="text-xs text-[#524E48] leading-relaxed">{rev.comment}</p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => setReviewToDelete(rev)}
                          className="px-3 py-1.5 bg-white hover:bg-red-50 border border-[#E6DCB8] hover:border-red-300 text-red-700 text-xs font-semibold rounded flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ===================================================================== */}
      {/* PERFUME CREATE / EDIT MODAL */}
      {/* ===================================================================== */}
      {isPerfumeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div
            className="fixed inset-0 bg-[#1A1513]/50 backdrop-blur-xs"
            onClick={handleClosePerfumeModal}
          />
          <div className="relative w-full max-w-3xl bg-white border border-[#C5A059] rounded-lg p-6 sm:p-8 max-h-[90vh] overflow-y-auto z-10 space-y-6 luxury-shadow-lg">
            <div className="flex items-center justify-between pb-3 border-b border-[#E6DCB8]">
              <h2 className="font-serif-luxury text-2xl font-bold text-[#1A1513]">
                {editingPerfumeId
                  ? `Edit ${pMainCategory}: ${pTitle}`
                  : `Create New Luxury ${pMainCategory}`}
              </h2>
              <button
                type="button"
                onClick={handleClosePerfumeModal}
                className="p-1.5 text-[#524E48] hover:text-[#1A1513] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSavePerfumeSubmit} className="space-y-6">
              {/* STEP 1 & STEP 2: MAIN CATEGORY (PERFUME VS ATTAR) & DYNAMIC SUB-CATEGORY */}
              <div className="p-4 sm:p-5 rounded-lg bg-[#F8F5EE] border border-[#C5A059] space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#9A752C] mb-2">
                    Step 1 — Select Main Category *
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => handleSelectMainCategoryInModal('Perfume')}
                      className={`p-3.5 rounded-lg border text-left transition-all cursor-pointer flex items-start gap-3 ${
                        pMainCategory === 'Perfume'
                          ? 'bg-white border-2 border-[#C5A059] shadow-xs'
                          : 'bg-[#FAF9F6] border-[#E6DCB8] opacity-75 hover:opacity-100'
                      }`}
                    >
                      <div className="w-9 h-9 rounded-full bg-[#F8F5EE] border border-[#C5A059] flex items-center justify-center text-[#9A752C] shrink-0 mt-0.5">
                        <Sparkles className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="font-serif-luxury text-base font-bold text-[#1A1513] block">
                          Perfume (Spray / Extrait)
                        </span>
                        <span className="text-[11px] text-[#524E48] block mt-0.5">
                          Extrait de Parfum Spray Flacons (Default 50ml or 20ml / 50ml / 100ml)
                        </span>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSelectMainCategoryInModal('Attar')}
                      className={`p-3.5 rounded-lg border text-left transition-all cursor-pointer flex items-start gap-3 ${
                        pMainCategory === 'Attar'
                          ? 'bg-white border-2 border-[#C5A059] shadow-xs'
                          : 'bg-[#FAF9F6] border-[#E6DCB8] opacity-75 hover:opacity-100'
                      }`}
                    >
                      <div className="w-9 h-9 rounded-full bg-[#1A1513] border border-[#C5A059] flex items-center justify-center text-[#F3E5AB] shrink-0 mt-0.5">
                        <Droplets className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="font-serif-luxury text-base font-bold text-[#1A1513] block">
                          Attar (Pure Non-Alcoholic Roll-On)
                        </span>
                        <span className="text-[11px] text-[#524E48] block mt-0.5">
                          Concentrated Heritage Oils (Pre-fills 6ml / 12ml roll-on sizes)
                        </span>
                      </div>
                    </button>
                  </div>
                </div>

                {/* Step 2 — Dynamic Sub-Category Dropdown + Custom Sub-Category Option */}
                <div className="pt-3 border-t border-[#E6DCB8]">
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#9A752C] mb-1.5">
                    Step 2 — Select {pMainCategory} Sub-Category (Fragrance Family / Collection) *
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <select
                      value={isCustomSubCategory ? '__CUSTOM__' : pSubCategory}
                      onChange={(e) => {
                        if (e.target.value === '__CUSTOM__') {
                          setIsCustomSubCategory(true);
                        } else {
                          setIsCustomSubCategory(false);
                          setPSubCategory(e.target.value as SubCategory);
                        }
                      }}
                      className="w-full bg-white border border-[#C5A059] rounded px-3.5 py-2.5 text-sm font-semibold text-[#1A1513] focus:outline-none"
                    >
                      {(pMainCategory === 'Attar'
                        ? ATTAR_SUBCATEGORIES
                        : PERFUME_SUBCATEGORIES
                      ).map((sub) => (
                        <option key={sub} value={sub}>
                          {sub}
                        </option>
                      ))}
                      <option value="__CUSTOM__">+ Type Custom Sub-Category...</option>
                    </select>

                    {isCustomSubCategory && (
                      <input
                        type="text"
                        required
                        value={customSubCategoryInput}
                        onChange={(e) => setCustomSubCategoryInput(e.target.value)}
                        placeholder={`Enter custom ${pMainCategory} sub-category...`}
                        className="w-full bg-white border border-[#C5A059] rounded px-3.5 py-2 text-sm text-[#1A1513] focus:outline-none"
                      />
                    )}
                  </div>
                </div>
              </div>

              {/* Basic Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#524E48] mb-1">
                    {pMainCategory} Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={pTitle}
                    onChange={(e) => setPTitle(e.target.value)}
                    placeholder={
                      pMainCategory === 'Attar' ? 'e.g. Ruh Khus Royal' : 'e.g. Sultan Al Oudh'
                    }
                    className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded px-3.5 py-2 text-sm text-[#1A1513]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#524E48] mb-1">
                    URL Slug (auto-generated if blank)
                  </label>
                  <input
                    type="text"
                    value={pSlug}
                    onChange={(e) => setPSlug(e.target.value)}
                    placeholder={
                      pMainCategory === 'Attar' ? 'ruh-khus-royal' : 'sultan-al-oudh'
                    }
                    className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded px-3.5 py-2 text-sm font-mono-tabular text-[#1A1513]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#524E48] mb-1">
                    Gender Profile
                  </label>
                  <select
                    value={pGender}
                    onChange={(e) => setPGender(e.target.value as GenderCategory)}
                    className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded px-3 py-2 text-sm text-[#1A1513]"
                  >
                    {GENDERS.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#524E48] mb-1">
                    Longevity Performance
                  </label>
                  <select
                    value={pLongevity}
                    onChange={(e) => setPLongevity(e.target.value as any)}
                    className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded px-3 py-2 text-sm text-[#1A1513]"
                  >
                    {LONGEVITIES.map((l) => (
                      <option key={l} value={l}>
                        {l}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#524E48] mb-1">
                    Luxury Description &amp; Story
                  </label>
                  <textarea
                    rows={3}
                    value={pDescription}
                    onChange={(e) => setPDescription(e.target.value)}
                    className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded p-3 text-sm text-[#1A1513]"
                  />
                </div>
              </div>

              {/* Olfactory Pyramid Notes Manager */}
              <div className="p-4 rounded bg-[#F8F5EE] border border-[#E6DCB8] space-y-3">
                <h3 className="font-serif-luxury text-lg font-bold text-[#1A1513]">
                  Olfactory Pyramid Notes (Comma-Separated)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#9A752C] mb-1">
                      Top Notes
                    </label>
                    <input
                      type="text"
                      value={pTopNotes}
                      onChange={(e) => setPTopNotes(e.target.value)}
                      className="w-full bg-white border border-[#E6DCB8] rounded px-3 py-2 text-xs text-[#1A1513]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#9A752C] mb-1">
                      Heart (Middle) Notes
                    </label>
                    <input
                      type="text"
                      value={pHeartNotes}
                      onChange={(e) => setPHeartNotes(e.target.value)}
                      className="w-full bg-white border border-[#E6DCB8] rounded px-3 py-2 text-xs text-[#1A1513]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#9A752C] mb-1">
                      Base Notes
                    </label>
                    <input
                      type="text"
                      value={pBaseNotes}
                      onChange={(e) => setPBaseNotes(e.target.value)}
                      className="w-full bg-white border border-[#E6DCB8] rounded px-3 py-2 text-xs text-[#1A1513]"
                    />
                  </div>
                </div>
              </div>

              {/* Dynamic Bottle Sizes & Pricing Variants Repeater */}
              <div className="p-4 sm:p-5 rounded-lg bg-[#FAF9F6] border border-[#C5A059] space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#E6DCB8]">
                  <div>
                    <h3 className="font-serif-luxury text-xl font-bold text-[#1A1513]">
                      Bottle / Roll-On Sizes &amp; Pricing Variants ({pVariants.length})
                    </h3>
                    <p className="text-xs text-[#524E48]">
                      Add any custom sizes (e.g., 3ml, 6ml, 12ml for Attars; 20ml, 30ml, 50ml, 100ml, 250ml for Perfumes).
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleAddVariantRow('', 499, 699)}
                    className="px-3.5 py-2 bg-[#C5A059] hover:bg-[#B38E46] text-white text-xs font-semibold uppercase tracking-wider rounded flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 self-start sm:self-auto"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>+ Add Another Bottle Size</span>
                  </button>
                </div>

                {/* Quick-Add Size Presets Bar */}
                <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                  <span className="text-[#524E48] font-medium mr-1">Quick Add Preset:</span>
                  {[
                    { label: '3ml', price: 299, mrp: 399 },
                    { label: '6ml', price: 499, mrp: 699 },
                    { label: '12ml', price: 899, mrp: 1199 },
                    { label: '20ml', price: 499, mrp: 699 },
                    { label: '30ml', price: 699, mrp: 999 },
                    { label: '50ml', price: 999, mrp: 1399 },
                    { label: '100ml', price: 1699, mrp: 2299 },
                    { label: '250ml', price: 3499, mrp: 4499 }
                  ].map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() =>
                        handleAddVariantRow(preset.label, preset.price, preset.mrp)
                      }
                      className="px-2.5 py-1 rounded bg-white hover:bg-[#F8F5EE] border border-[#E6DCB8] hover:border-[#C5A059] text-[#1A1513] font-mono-tabular font-semibold transition-colors cursor-pointer"
                    >
                      + {preset.label} (₹{preset.price})
                    </button>
                  ))}
                </div>

                {variantFormError && (
                  <div className="p-3 rounded bg-red-50 border border-red-200 text-xs text-red-800 font-medium">
                    {variantFormError}
                  </div>
                )}

                {/* Dynamic Variant Rows */}
                <div className="space-y-3">
                  {pVariants.map((v, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-2 sm:grid-cols-12 gap-3 items-end bg-white p-3.5 rounded-lg border border-[#E6DCB8] hover:border-[#C5A059]/70 transition-colors"
                    >
                      {/* 1. Size / Volume Label */}
                      <div className="col-span-2 sm:col-span-3">
                        <label className="block text-[11px] font-semibold text-[#1A1513] mb-1">
                          Size / Volume Label *
                        </label>
                        <input
                          type="text"
                          required
                          value={v.size}
                          onChange={(e) =>
                            handleVariantChange(idx, 'size', e.target.value)
                          }
                          placeholder="e.g. 6ml, 12ml, 50ml, 100ml"
                          className="w-full bg-[#FAF9F6] border border-[#C5A059] rounded px-2.5 py-2 text-xs font-mono-tabular font-bold text-[#1A1513] focus:outline-none"
                        />
                      </div>

                      {/* 2. Selling Price in ₹ */}
                      <div className="col-span-1 sm:col-span-3">
                        <label className="block text-[11px] font-semibold text-[#9A752C] mb-1">
                          Selling Price (₹) *
                        </label>
                        <input
                          type="number"
                          required
                          min={1}
                          value={v.price}
                          onChange={(e) =>
                            handleVariantChange(idx, 'price', Number(e.target.value))
                          }
                          placeholder="999"
                          className="w-full bg-[#FAF9F6] border border-[#C5A059] rounded px-2.5 py-2 text-xs font-mono-tabular font-bold text-[#1A1513] focus:outline-none"
                        />
                      </div>

                      {/* 3. Original MRP in ₹ (Optional) */}
                      <div className="col-span-1 sm:col-span-2">
                        <label className="block text-[11px] text-[#524E48] mb-1">
                          Original MRP (₹)
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={v.originalPrice || ''}
                          onChange={(e) =>
                            handleVariantChange(
                              idx,
                              'originalPrice',
                              e.target.value ? Number(e.target.value) : 0
                            )
                          }
                          placeholder="Optional"
                          className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded px-2.5 py-2 text-xs font-mono-tabular text-[#1A1513] focus:outline-none focus:border-[#C5A059]"
                        />
                      </div>

                      {/* 4. Stock Status / Quantity */}
                      <div className="col-span-2 sm:col-span-3 flex items-end gap-2">
                        <div className="flex-1">
                          <label className="block text-[11px] text-[#524E48] mb-1">
                            Stock Qty
                          </label>
                          <input
                            type="number"
                            min={0}
                            value={v.stockQuantity}
                            onChange={(e) =>
                              handleVariantChange(
                                idx,
                                'stockQuantity',
                                Number(e.target.value)
                              )
                            }
                            className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded px-2.5 py-2 text-xs font-mono-tabular text-[#1A1513]"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            handleVariantChange(idx, 'inStock', !(v.inStock !== false && v.stockQuantity > 0))
                          }
                          className={`px-2.5 py-2 rounded text-[11px] font-semibold border whitespace-nowrap cursor-pointer ${
                            v.inStock !== false && v.stockQuantity > 0
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                              : 'bg-stone-100 text-stone-600 border-stone-300'
                          }`}
                        >
                          {v.inStock !== false && v.stockQuantity > 0 ? 'In Stock' : 'Out'}
                        </button>
                      </div>

                      {/* 5. Delete Variant (✕) Button */}
                      <div className="col-span-2 sm:col-span-1 flex justify-end">
                        <button
                          type="button"
                          onClick={() => handleRemoveVariantRow(idx)}
                          title="Remove this bottle size"
                          aria-label="Remove bottle size variant"
                          className="w-full sm:w-9 h-9 rounded bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => handleAddVariantRow('', 499, 699)}
                  className="w-full py-2.5 px-4 rounded border border-dashed border-[#C5A059] bg-white hover:bg-[#F8F5EE] text-[#9A752C] text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>+ Add Another Bottle Size</span>
                </button>
              </div>

              {/* Multi-Image Gallery Upload & Cover Selector */}
              <div className="p-4 sm:p-5 rounded-lg bg-[#FAF9F6] border border-[#C5A059] space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E6DCB8]">
                  <div>
                    <h3 className="font-serif-luxury text-xl font-bold text-[#1A1513]">
                      Multi-Image Product Gallery ({pImages.length}{' '}
                      {pImages.length === 1 ? 'Photo' : 'Photos'})
                    </h3>
                    <p className="text-xs text-[#524E48]">
                      Select multiple photos at once from your gallery. The first photo (★ Main) is displayed on Product Cards and as the main PDP photo.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0 self-start sm:self-auto">
                    {pImages.length > 0 && (
                      <label className="px-3.5 py-2.5 bg-[#1A1513] hover:bg-[#2E2622] text-[#F3E5AB] border border-[#C5A059] text-xs font-semibold uppercase tracking-wider rounded flex items-center gap-2 cursor-pointer luxury-shadow">
                        <Upload className="w-3.5 h-3.5" />
                        <span>{uploadingImage ? 'Uploading...' : 'Replace Main Photo'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleReplacePrimaryImage}
                          className="hidden"
                        />
                      </label>
                    )}
                    <label className="px-4 py-2.5 bg-[#C5A059] hover:bg-[#B38E46] text-white text-xs font-semibold uppercase tracking-wider rounded flex items-center gap-2 cursor-pointer luxury-shadow">
                      <Upload className="w-4 h-4" />
                      <span>
                        {uploadingImage
                          ? 'Compressing & Uploading...'
                          : pImages.length > 0
                          ? '+ Add More Photos'
                          : 'Select Multiple Photos'}
                      </span>
                      <input
                        type="file"
                        multiple
                        accept="image/*"
                        onChange={handleImageFileUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                {/* Optional Direct Image URL Input */}
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newImageUrl}
                    onChange={(e) => setNewImageUrl(e.target.value)}
                    placeholder="Or paste direct high-res image URL..."
                    className="flex-1 bg-white border border-[#E6DCB8] rounded px-3 py-2 text-xs text-[#1A1513] focus:outline-none focus:border-[#C5A059]"
                  />
                  <button
                    type="button"
                    onClick={handleAddImageUrl}
                    className="px-4 py-2 bg-[#F8F5EE] hover:bg-[#EFE9DA] border border-[#C5A059] text-[#9A752C] text-xs font-semibold rounded cursor-pointer shrink-0"
                  >
                    Add URL
                  </button>
                </div>

                {/* Horizontal Multi-Image Preview Grid */}
                {pImages.length > 0 ? (
                  <div className="flex items-center gap-3 overflow-x-auto py-2">
                    {pImages.map((img, i) => {
                      const isPrimary = i === 0;
                      return (
                        <div
                          key={img}
                          className={`relative w-28 h-28 rounded-lg overflow-hidden bg-white shrink-0 border-2 transition-all ${
                            isPrimary
                              ? 'border-[#C5A059] ring-2 ring-[#C5A059]/35 shadow-sm'
                              : 'border-[#E6DCB8]'
                          }`}
                        >
                          {brokenImageUrls[img] ? (
                            <PerfumeBottleDisplay
                              perfumeName={pTitle || 'Al Azhar'}
                              sizeMl={pVariants[0]?.size || (pMainCategory === 'Attar' ? '6ml' : '50ml')}
                              mainCategory={pMainCategory}
                              subCategory={pSubCategory}
                              compact
                            />
                          ) : (
                            <img
                              key={img}
                              src={img}
                              alt={`Product gallery ${i + 1}`}
                              loading="eager"
                              decoding="sync"
                              onError={() =>
                                setBrokenImageUrls((prev) => ({
                                  ...prev,
                                  [img]: true
                                }))
                              }
                              className="w-full h-full object-cover"
                            />
                          )}

                          {/* Remove Individual Photo (✕) */}
                          <button
                            type="button"
                            onClick={() => void handleRemoveGalleryImage(i)}
                            title="Remove photo"
                            className="absolute top-1.5 right-1.5 w-6 h-6 bg-white/95 hover:bg-red-50 border border-red-200 text-red-700 rounded-full flex items-center justify-center shadow-xs cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>

                          {/* Primary Cover Badge / Set as Main Button */}
                          {isPrimary ? (
                            <div className="absolute bottom-0 inset-x-0 bg-[#1A1513]/90 text-[#F3E5AB] text-[10px] font-bold uppercase tracking-wider py-1 flex items-center justify-center gap-1">
                              <Star className="w-3 h-3 fill-[#D4AF37] text-[#D4AF37]" />
                              <span>★ Main Cover</span>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleSetPrimaryCoverImage(i)}
                              className="absolute bottom-0 inset-x-0 bg-white/95 hover:bg-[#C5A059] text-[#1A1513] hover:text-white text-[10px] font-semibold uppercase tracking-wider py-1 text-center border-t border-[#E6DCB8] transition-colors cursor-pointer"
                            >
                              Set as ★ Main
                            </button>
                          )}
                        </div>
                      );
                    })}

                    {/* Quick + Add More Photos Tile */}
                    <label className="w-28 h-28 rounded-lg border-2 border-dashed border-[#C5A059] bg-white hover:bg-[#F8F5EE] flex flex-col items-center justify-center gap-1.5 text-[#9A752C] cursor-pointer shrink-0 transition-colors">
                      <Plus className="w-5 h-5" />
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-center px-2">
                        + Add More Photos
                      </span>
                      <input
                        type="file"
                        multiple
                        accept="image/*"
                        onChange={handleImageFileUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                ) : (
                  <div className="p-4 rounded-lg bg-white border border-dashed border-[#E6DCB8] text-xs text-[#524E48] flex items-center justify-between gap-3">
                    <span>
                      No custom photos uploaded yet — storefront currently displays the studio crystal flacon visual. Upload 1 or more photos above to show your real product photography on Product Cards and the Product Detail Page.
                    </span>
                  </div>
                )}
              </div>

              {/* Status, Homepage Curation & Visibility Flags */}
              <div className="p-4 rounded-lg bg-[#FAF7F2] border border-[#C5A059]/70 space-y-3">
                <p className="text-xs font-bold uppercase tracking-widest text-[#9A752C]">
                  Homepage Curation &amp; Visibility
                </p>
                <div className="flex flex-wrap items-center gap-6 text-xs">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={pShowOnHomepage}
                      onChange={(e) => setPShowOnHomepage(e.target.checked)}
                    />
                    <span className="font-bold text-[#1A1513]">Show on Homepage</span>
                  </label>

                  <label className="flex items-center gap-2">
                    <span className="font-semibold text-[#524E48]">Feature Badge:</span>
                    <select
                      value={pHomepageBadge}
                      onChange={(e) => {
                        const badge = e.target.value as HomepageFeatureBadge;
                        setPHomepageBadge(badge);
                        if (badge === 'Bestseller') setPIsBestseller(true);
                        if (badge === 'Royal Pick') setPIsFeatured(true);
                      }}
                      className="bg-white border border-[#C5A059] rounded px-2.5 py-1 font-semibold text-[#1A1513]"
                    >
                      <option value="Bestseller">★ Bestseller</option>
                      <option value="Royal Pick">✦ Royal Pick</option>
                      <option value="New Arrival">New Arrival</option>
                    </select>
                  </label>

                  <label className="flex items-center gap-2">
                    <span className="font-semibold text-[#524E48]">Display Priority #:</span>
                    <input
                      type="number"
                      min={1}
                      max={999}
                      value={pHomepageOrder}
                      onChange={(e) => setPHomepageOrder(Math.max(1, Number(e.target.value) || 1))}
                      className="w-16 bg-white border border-[#E6DCB8] rounded px-2.5 py-1 font-mono-tabular font-bold text-[#1A1513]"
                    />
                  </label>

                  <label className="flex items-center gap-2">
                    <span className="font-semibold text-[#524E48]">Status:</span>
                    <select
                      value={pStatus}
                      onChange={(e) => setPStatus(e.target.value as 'active' | 'draft')}
                      className="bg-white border border-[#E6DCB8] rounded px-2.5 py-1 font-semibold"
                    >
                      <option value="active">Active (Public)</option>
                      <option value="draft">Draft (Hidden)</option>
                    </select>
                  </label>
                </div>
              </div>

              {dbSyncErrorBanner && (
                <div className="p-3.5 rounded-lg bg-red-600 text-white text-xs font-semibold flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{dbSyncErrorBanner}</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#E6DCB8]">
                <button
                  type="button"
                  disabled={isSavingPerfume}
                  onClick={handleClosePerfumeModal}
                  className="px-5 py-2.5 bg-[#FAF9F6] border border-[#E6DCB8] text-xs font-semibold rounded cursor-pointer disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingPerfume}
                  className="px-6 py-2.5 bg-[#C5A059] hover:bg-[#B38E46] text-white text-xs font-semibold uppercase tracking-wider rounded cursor-pointer luxury-shadow disabled:opacity-60 flex items-center gap-2"
                >
                  {isSavingPerfume ? (
                    <>
                      <span className="w-3.5 h-3.5 rounded-full border-2 border-white border-t-transparent animate-spin" />
                      <span>Saving to Cloud...</span>
                    </>
                  ) : (
                    <span>Save Product &amp; Sync Variants</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MANAGE HOMEPAGE PRODUCTS QUICK-DRAWER / MODAL */}
      {/* ===================================================================== */}
      {isHomepageDrawerOpen && (
        <div className="fixed inset-0 z-[9998] flex items-center justify-end">
          <div
            className="fixed inset-0 bg-[#1A1513]/55 backdrop-blur-xs"
            onClick={() => setIsHomepageDrawerOpen(false)}
          />
          <div className="relative z-10 w-full max-w-2xl h-full bg-white border-l-2 border-[#C5A059] flex flex-col justify-between overflow-hidden luxury-shadow-lg">
            {/* Drawer Header */}
            <div className="p-5 sm:p-6 bg-[#FAF7F2] border-b border-[#E6DCB8] flex items-center justify-between gap-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-[#9A752C]">
                  Live Storefront Curation
                </p>
                <h2 className="font-serif-luxury text-2xl sm:text-3xl font-bold text-[#1A1513]">
                  Manage Homepage Products
                </h2>
                <p className="text-xs text-[#524E48] mt-0.5">
                  Pin or unpin Perfumes &amp; Attars on the Homepage, set Feature Badges, and adjust Display Priority.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsHomepageDrawerOpen(false)}
                className="p-2 rounded-full bg-white border border-[#E6DCB8] text-[#1A1513] hover:border-[#C5A059] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Filter & Search Bar inside Drawer */}
            <div className="px-5 sm:px-6 py-3.5 bg-white border-b border-[#E6DCB8] flex flex-col gap-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="inline-flex items-center gap-1 p-1 bg-[#FAF7F2] border border-[#E6DCB8] rounded-lg overflow-x-auto">
                  {(
                    [
                      {
                        id: 'ON_HOMEPAGE',
                        label: `Pinned on Homepage (${
                          allPerfumesAdmin.filter((p) => p.showOnHomepage === true).length
                        })`
                      },
                      {
                        id: 'ALL_PERFUMES',
                        label: `All Perfumes (${
                          allPerfumesAdmin.filter((p) => (p.mainCategory || 'Perfume') === 'Perfume')
                            .length
                        })`
                      },
                      {
                        id: 'ALL_ATTARS',
                        label: `All Attars (${
                          allPerfumesAdmin.filter((p) => p.mainCategory === 'Attar').length
                        })`
                      }
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setHomepageDrawerFilter(tab.id)}
                      className={`px-3 py-1.5 rounded text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                        homepageDrawerFilter === tab.id
                          ? 'bg-[#C5A059] text-white'
                          : 'text-[#524E48] hover:text-[#1A1513]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <div className="relative w-full sm:w-56">
                  <Search className="w-3.5 h-3.5 text-[#9A752C] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={homepageDrawerSearch}
                    onChange={(e) => setHomepageDrawerSearch(e.target.value)}
                    placeholder="Filter by name..."
                    className="w-full bg-[#FAF7F2] border border-[#E6DCB8] rounded pl-8 pr-3 py-1.5 text-xs text-[#1A1513] focus:outline-none focus:border-[#C5A059]"
                  />
                </div>
              </div>

              {/* Bulk Homepage Visibility Actions */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E6DCB8]/70 text-xs">
                <span className="text-[11px] text-[#524E48]">
                  Quick Bulk Controls:
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      const res = await setAllHomepageVisibilityAdmin(false, 'ALL');
                      if (!res.ok) {
                        const errMsg = `Database Sync Error: ${res.dbError}`;
                        setDbSyncErrorBanner(errMsg);
                        showToast(errMsg);
                      } else {
                        showToast('All products hidden from Homepage showcase.');
                      }
                    }}
                    className="px-3 py-1 rounded bg-stone-100 hover:bg-stone-200 border border-stone-300 text-[#1A1513] font-semibold cursor-pointer"
                  >
                    Turn OFF All Homepage Products
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      const res = await setAllHomepageVisibilityAdmin(true, 'ALL');
                      if (!res.ok) {
                        const errMsg = `Database Sync Error: ${res.dbError}`;
                        setDbSyncErrorBanner(errMsg);
                        showToast(errMsg);
                      } else {
                        showToast('All products pinned to Homepage showcase.');
                      }
                    }}
                    className="px-3 py-1 rounded bg-[#FAF7F2] hover:bg-[#F3ECE0] border border-[#C5A059] text-[#1A1513] font-semibold cursor-pointer"
                  >
                    Turn ON All Products
                  </button>
                </div>
              </div>
            </div>

            {/* Scrollable Product Curation List */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-3 bg-[#FAF9F6]">
              {allPerfumesAdmin
                .filter((p) => {
                  const mainCat = p.mainCategory || 'Perfume';
                  if (homepageDrawerFilter === 'ON_HOMEPAGE' && p.showOnHomepage !== true) {
                    return false;
                  }
                  if (homepageDrawerFilter === 'ALL_PERFUMES' && mainCat !== 'Perfume') {
                    return false;
                  }
                  if (homepageDrawerFilter === 'ALL_ATTARS' && mainCat !== 'Attar') {
                    return false;
                  }
                  const q = homepageDrawerSearch.trim().toLowerCase();
                  if (!q) return true;
                  return (
                    p.name.toLowerCase().includes(q) ||
                    (p.subCategory || p.family).toLowerCase().includes(q)
                  );
                })
                .sort((a, b) => {
                  if (homepageDrawerFilter === 'ON_HOMEPAGE') {
                    const orderDiff = (a.homepageOrder ?? 999) - (b.homepageOrder ?? 999);
                    if (orderDiff !== 0) return orderDiff;
                  }
                  return a.name
                    .trim()
                    .localeCompare(b.name.trim(), undefined, { sensitivity: 'base', numeric: true });
                })
                .map((perfume) => {
                  const isAttar = perfume.mainCategory === 'Attar';
                  const isPinned = perfume.showOnHomepage === true;
                  const drawerCustomImgs = getCustomUploadedImages(perfume);
                  const drawerPrimaryImg = drawerCustomImgs[0];
                  const showDrawerCustomImg =
                    Boolean(drawerPrimaryImg) && !brokenImageUrls[drawerPrimaryImg];
                  const currentBadge: HomepageFeatureBadge =
                    perfume.homepageBadge ||
                    (perfume.isBestseller
                      ? 'Bestseller'
                      : perfume.isFeatured
                      ? 'Royal Pick'
                      : 'New Arrival');

                  return (
                    <div
                      key={perfume.id}
                      className={`p-3.5 rounded-lg border transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                        isPinned
                          ? 'bg-white border-[#C5A059] shadow-2xs'
                          : 'bg-white/70 border-[#E6DCB8]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-14 h-14 rounded-full overflow-hidden border border-[#C5A059] bg-[#FAF7F2] shrink-0">
                          {showDrawerCustomImg ? (
                            <img
                              key={drawerPrimaryImg}
                              src={drawerPrimaryImg}
                              alt={perfume.name}
                              loading="eager"
                              decoding="sync"
                              onError={() =>
                                setBrokenImageUrls((prev) => ({
                                  ...prev,
                                  [drawerPrimaryImg]: true
                                }))
                              }
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <PerfumeBottleDisplay
                              perfumeName={perfume.name}
                              sizeMl={perfume.variants[0]?.size || (isAttar ? '6ml' : '50ml')}
                              mainCategory={perfume.mainCategory}
                              subCategory={perfume.subCategory || perfume.family}
                              productId={perfume.id}
                              keyNotes={perfume.keyNotes}
                              compact
                            />
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-[#9A752C]">
                              {isAttar ? 'Attar' : 'Perfume'}
                            </span>
                            <span aria-hidden="true" className="text-xs text-[#524E48]">
                              ·
                            </span>
                            <span className="text-[11px] text-[#524E48] truncate">
                              {perfume.subCategory || perfume.family}
                            </span>
                          </div>
                          <p className="font-serif-luxury text-lg font-bold text-[#1A1513] truncate">
                            {perfume.name}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                        {/* Feature Badge Dropdown */}
                        <select
                          value={currentBadge}
                          onChange={async (e) => {
                            const res = await updateHomepageCurationAdmin(perfume.id, {
                              homepageBadge: e.target.value as HomepageFeatureBadge
                            });
                            if (!res.ok) {
                              setDbSyncErrorBanner(`Database Sync Error: ${res.dbError}`);
                            }
                          }}
                          className="bg-[#FAF7F2] border border-[#E6DCB8] rounded px-2.5 py-1.5 text-xs font-semibold text-[#1A1513]"
                        >
                          <option value="Bestseller">★ Bestseller</option>
                          <option value="Royal Pick">✦ Royal Pick</option>
                          <option value="New Arrival">New Arrival</option>
                        </select>

                        {/* Priority Stepper */}
                        <div className="flex items-center gap-1 bg-[#FAF7F2] border border-[#E6DCB8] rounded px-2 py-1">
                          <span className="text-[10px] text-[#524E48]">#</span>
                          <input
                            type="number"
                            min={1}
                            max={999}
                            value={perfume.homepageOrder ?? 20}
                            onChange={async (e) => {
                              const res = await updateHomepageCurationAdmin(perfume.id, {
                                homepageOrder: Math.max(1, Number(e.target.value) || 1)
                              });
                              if (!res.ok) {
                                setDbSyncErrorBanner(`Database Sync Error: ${res.dbError}`);
                              }
                            }}
                            className="w-11 text-xs font-mono-tabular font-bold text-[#1A1513] text-center bg-transparent focus:outline-none"
                          />
                        </div>

                        {/* Show on Homepage Toggle Switch */}
                        <button
                          type="button"
                          onClick={async () => {
                            const res = await updateHomepageCurationAdmin(perfume.id, {
                              showOnHomepage: !isPinned
                            });
                            if (!res.ok) {
                              setDbSyncErrorBanner(`Database Sync Error: ${res.dbError}`);
                            }
                          }}
                          className={`px-3 py-1.5 rounded text-xs font-semibold border transition-colors cursor-pointer ${
                            isPinned
                              ? 'bg-[#C5A059] text-white border-[#C5A059]'
                              : 'bg-[#FAF7F2] text-[#524E48] border-[#E6DCB8] hover:border-[#C5A059]'
                          }`}
                        >
                          {isPinned ? 'On Homepage ✓' : 'Pin to Homepage'}
                        </button>
                      </div>
                    </div>
                  );
                })}
            </div>

            {/* Drawer Footer */}
            <div className="p-4 bg-white border-t border-[#E6DCB8] flex items-center justify-between gap-3">
              <span className="text-xs text-[#524E48]">
                Changes sync live to Supabase &amp; Homepage immediately.
              </span>
              <button
                type="button"
                onClick={() => setIsHomepageDrawerOpen(false)}
                className="px-5 py-2 bg-[#1A1513] text-[#F3E5AB] text-xs font-semibold uppercase tracking-wider rounded cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* CUSTOMER DELETE CONFIRMATION MODAL */}
      {/* ===================================================================== */}
      {customerToDelete && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#1A1513]/55 backdrop-blur-xs"
            onClick={() => setCustomerToDelete(null)}
          />
          <div className="relative w-full max-w-md bg-white border border-[#C5A059] rounded-lg p-6 space-y-4 z-10 luxury-shadow-lg">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-red-50 border border-red-200 flex items-center justify-center text-red-700 shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif-luxury text-2xl font-bold text-[#1A1513]">
                  Delete Customer Record?
                </h3>
                <p className="text-xs text-[#524E48] mt-1 leading-relaxed">
                  Are you sure you want to delete this customer record for{' '}
                  <strong className="text-[#1A1513]">{customerToDelete.fullName}</strong> (
                  {customerToDelete.email})? This will permanently remove their profile from Supabase and the admin directory.
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#E6DCB8]">
              <button
                type="button"
                onClick={() => setCustomerToDelete(null)}
                className="px-4 py-2 bg-[#FAF9F6] border border-[#E6DCB8] text-xs font-semibold rounded cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  const target = customerToDelete;
                  setCustomerToDelete(null);
                  const res = await deleteCustomerAdmin(target.id, target.email);
                  if (!res.ok || res.dbError) {
                    const errMsg = `Database Sync Error: ${res.dbError || res.message}`;
                    setDbSyncErrorBanner(errMsg);
                    showToast(errMsg);
                  } else {
                    setDbSyncErrorBanner(null);
                    showToast(res.message);
                  }
                }}
                className="px-4 py-2 bg-red-700 hover:bg-red-800 text-white text-xs font-semibold uppercase tracking-wider rounded cursor-pointer"
              >
                Yes, Delete Customer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* ORDER DELETE CONFIRMATION MODAL */}
      {/* ===================================================================== */}
      {orderToDelete && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#1A1513]/55 backdrop-blur-xs"
            onClick={() => setOrderToDelete(null)}
          />
          <div className="relative w-full max-w-md bg-white border border-[#C5A059] rounded-lg p-6 space-y-4 z-10 luxury-shadow-lg">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-red-50 border border-red-200 flex items-center justify-center text-red-700 shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif-luxury text-2xl font-bold text-[#1A1513]">
                  Delete Order {orderToDelete.orderNumber}?
                </h3>
                <p className="text-xs text-[#524E48] mt-1 leading-relaxed">
                  Are you sure you want to permanently delete Order{' '}
                  <strong className="text-[#1A1513]">{orderToDelete.orderNumber}</strong> placed by{' '}
                  <strong className="text-[#1A1513]">{orderToDelete.customerName}</strong>?
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#E6DCB8]">
              <button
                type="button"
                onClick={() => setOrderToDelete(null)}
                className="px-4 py-2 bg-[#FAF9F6] border border-[#E6DCB8] text-xs font-semibold rounded cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  const target = orderToDelete;
                  setOrderToDelete(null);
                  const res = await deleteOrderAdmin(target.id);
                  if (!res.ok || res.dbError) {
                    const errMsg = `Database Sync Error: ${res.dbError || res.message}`;
                    setDbSyncErrorBanner(errMsg);
                    showToast(errMsg);
                  } else {
                    setDbSyncErrorBanner(null);
                    showToast(res.message);
                  }
                }}
                className="px-4 py-2 bg-red-700 hover:bg-red-800 text-white text-xs font-semibold uppercase tracking-wider rounded cursor-pointer"
              >
                Yes, Delete Order
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* HOMEPAGE CATEGORY CREATE / EDIT MODAL */}
      {/* ===================================================================== */}
      {isCategoryModalOpen && (
        <div className="fixed inset-0 z-[9998] flex items-center justify-center p-4 overflow-y-auto">
          <div
            className="fixed inset-0 bg-[#1A1513]/55 backdrop-blur-xs"
            onClick={() => setIsCategoryModalOpen(false)}
          />
          <div className="relative w-full max-w-lg bg-white border border-[#C5A059] rounded-lg p-6 sm:p-8 z-10 space-y-5 luxury-shadow-lg">
            <div className="flex items-center justify-between pb-3 border-b border-[#E6DCB8]">
              <h2 className="font-serif-luxury text-2xl font-bold text-[#1A1513]">
                {editingCategoryId ? `Edit Category: ${catName}` : 'Add Homepage Category'}
              </h2>
              <button
                type="button"
                onClick={() => setIsCategoryModalOpen(false)}
                className="p-1.5 text-[#524E48] hover:text-[#1A1513] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCategorySubmit} className="space-y-4">
              {/* Live Circular Preview + Image Upload from Gallery */}
              <div className="p-4 rounded-lg bg-[#FAF7F2] border border-[#E6DCB8] flex items-center gap-5">
                <div
                  className="w-24 h-24 rounded-full overflow-hidden bg-[#FAF7F2] p-1 shrink-0 shadow-xs"
                  style={{ border: '1.5px solid #C5A059' }}
                >
                  <div className="w-full h-full rounded-full overflow-hidden bg-[#FAF7F2]">
                    {catImageUrl && !isDefaultPlaceholderImageUrl(catImageUrl) ? (
                      <img
                        src={catImageUrl}
                        alt={catName || 'Category preview'}
                        className="w-full h-full object-cover rounded-full"
                      />
                    ) : (
                      <PerfumeBottleDisplay
                        perfumeName={catName || 'Imperial Oud'}
                        sizeMl={catMainFallback === 'Attar' ? 6 : 50}
                        mainCategory={catMainFallback}
                        subCategory={catName}
                        compact
                        className="w-full h-full"
                      />
                    )}
                  </div>
                </div>

                <div className="space-y-2 flex-1">
                  <p className="text-xs font-bold text-[#1A1513]">
                    Circular Category Image
                  </p>
                  <p className="text-[11px] text-[#524E48]">
                    Upload any custom photo from your gallery for this circular category icon.
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="px-3.5 py-2 bg-[#C5A059] hover:bg-[#B38E46] text-white text-xs font-semibold rounded flex items-center gap-1.5 cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>
                        {uploadingCategoryImage ? 'Compressing...' : 'Upload from Gallery'}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleCategoryImageUpload}
                        className="hidden"
                      />
                    </label>
                    {catImageUrl && (
                      <button
                        type="button"
                        onClick={() => setCatImageUrl('')}
                        className="px-3 py-2 bg-white hover:bg-red-50 border border-[#E6DCB8] text-red-700 text-xs font-semibold rounded cursor-pointer"
                      >
                        Reset to Studio Flacon
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#524E48] mb-1">
                  Category Name *
                </label>
                <input
                  type="text"
                  required
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  placeholder="e.g. Perfumes, Attars, Woody & Oudh, Bakhoor, Gift Sets"
                  className="w-full bg-[#FAF9F6] border border-[#C5A059] rounded px-3.5 py-2.5 text-sm font-semibold text-[#1A1513] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#524E48] mb-1">
                  Quick Target Filter Preset
                </label>
                <select
                  value={
                    CATEGORY_FILTER_PRESETS.some((p) => p.url === catTargetUrl)
                      ? catTargetUrl
                      : '__CUSTOM__'
                  }
                  onChange={(e) => {
                    if (e.target.value !== '__CUSTOM__') {
                      setCatTargetUrl(e.target.value);
                      if (e.target.value.includes('category=Attar')) {
                        setCatMainFallback('Attar');
                      } else {
                        setCatMainFallback('Perfume');
                      }
                    }
                  }}
                  className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded px-3.5 py-2 text-xs text-[#1A1513] mb-2"
                >
                  {CATEGORY_FILTER_PRESETS.map((preset) => (
                    <option key={preset.url} value={preset.url}>
                      {preset.label}
                    </option>
                  ))}
                  <option value="__CUSTOM__">Custom Target Link / Filter URL...</option>
                </select>

                <label className="block text-[11px] text-[#524E48] mb-1">
                  Target Filter / Link URL *
                </label>
                <input
                  type="text"
                  required
                  value={catTargetUrl}
                  onChange={(e) => setCatTargetUrl(e.target.value)}
                  placeholder="/shop?category=Perfume"
                  className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded px-3.5 py-2 text-xs font-mono-tabular text-[#1A1513]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#524E48] mb-1">
                    Display Order / Position #
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={99}
                    required
                    value={catDisplayOrder}
                    onChange={(e) => setCatDisplayOrder(Math.max(1, Number(e.target.value) || 1))}
                    className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded px-3.5 py-2 text-sm font-mono-tabular font-bold text-[#1A1513]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#524E48] mb-1">
                    Fallback Bottle Style
                  </label>
                  <select
                    value={catMainFallback}
                    onChange={(e) => setCatMainFallback(e.target.value as MainCategory)}
                    className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded px-3 py-2 text-xs text-[#1A1513]"
                  >
                    <option value="Perfume">Perfume Spray Flacon</option>
                    <option value="Attar">Royal Attar Roll-On</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#E6DCB8]">
                <button
                  type="button"
                  onClick={() => setIsCategoryModalOpen(false)}
                  className="px-4 py-2 bg-[#FAF9F6] border border-[#E6DCB8] text-xs font-semibold rounded cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[#C5A059] hover:bg-[#B38E46] text-white text-xs font-semibold uppercase tracking-wider rounded cursor-pointer luxury-shadow"
                >
                  Save Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* CATEGORY DELETE CONFIRMATION MODAL */}
      {/* ===================================================================== */}
      {categoryToDelete && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#1A1513]/55 backdrop-blur-xs"
            onClick={() => setCategoryToDelete(null)}
          />
          <div className="relative w-full max-w-md bg-white border border-[#C5A059] rounded-lg p-6 space-y-4 z-10 luxury-shadow-lg">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-red-50 border border-red-200 flex items-center justify-center text-red-700 shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif-luxury text-2xl font-bold text-[#1A1513]">
                  Delete "{categoryToDelete.name}" Category?
                </h3>
                <p className="text-xs text-[#524E48] mt-1 leading-relaxed">
                  Are you sure you want to remove{' '}
                  <strong className="text-[#1A1513]">{categoryToDelete.name}</strong> from the Homepage circular category row?
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#E6DCB8]">
              <button
                type="button"
                onClick={() => setCategoryToDelete(null)}
                className="px-4 py-2 bg-[#FAF9F6] border border-[#E6DCB8] text-xs font-semibold rounded cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  const target = categoryToDelete;
                  setCategoryToDelete(null);
                  const res = await deleteHomepageCategoryAdmin(target.id);
                  if (!res.ok || res.dbError) {
                    const errMsg = `Database Sync Error: ${res.dbError || res.message}`;
                    setDbSyncErrorBanner(errMsg);
                    showToast(errMsg);
                  } else {
                    setDbSyncErrorBanner(null);
                    showToast(res.message);
                  }
                }}
                className="px-4 py-2 bg-red-700 hover:bg-red-800 text-white text-xs font-semibold uppercase tracking-wider rounded cursor-pointer"
              >
                Yes, Delete Category
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* REVIEW DELETE CONFIRMATION MODAL */}
      {/* ===================================================================== */}
      {reviewToDelete && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#1A1513]/55 backdrop-blur-xs"
            onClick={() => setReviewToDelete(null)}
          />
          <div className="relative w-full max-w-md bg-white border border-[#C5A059] rounded-lg p-6 space-y-4 z-10 luxury-shadow-lg">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-red-50 border border-red-200 flex items-center justify-center text-red-700 shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif-luxury text-2xl font-bold text-[#1A1513]">
                  Delete Customer Review?
                </h3>
                <p className="text-xs text-[#524E48] mt-1 leading-relaxed">
                  Are you sure you want to permanently remove the review by{' '}
                  <strong className="text-[#1A1513]">{reviewToDelete.reviewerName}</strong> on{' '}
                  <strong className="text-[#1A1513]">{reviewToDelete.productName}</strong>?
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#E6DCB8]">
              <button
                type="button"
                onClick={() => setReviewToDelete(null)}
                className="px-4 py-2 bg-[#FAF9F6] border border-[#E6DCB8] text-xs font-semibold rounded cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  const target = reviewToDelete;
                  setReviewToDelete(null);
                  const res = await deleteProductReviewAdmin(target.id);
                  if (!res.ok || res.dbError) {
                    const errMsg = `Database Sync Error: ${res.dbError || res.message}`;
                    setDbSyncErrorBanner(errMsg);
                    showToast(errMsg);
                  } else {
                    setDbSyncErrorBanner(null);
                    showToast(res.message);
                  }
                }}
                className="px-4 py-2 bg-red-700 hover:bg-red-800 text-white text-xs font-semibold uppercase tracking-wider rounded cursor-pointer"
              >
                Yes, Delete Review
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* ROYAL ORDER RECEIPT MODAL */}
      {/* ===================================================================== */}
      <OrderReceiptModal
        order={selectedReceiptOrder}
        onClose={() => setSelectedReceiptOrder(null)}
      />
    </div>
  );
};


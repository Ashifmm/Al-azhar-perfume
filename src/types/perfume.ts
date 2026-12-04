export type MainCategory = 'Perfume' | 'Attar';

export type PerfumeSubCategory =
  | 'Woody & Oudh'
  | 'Fresh & Aquatic'
  | 'Amber & Oriental'
  | 'Floral & Musky'
  | 'Sweet & Gourmand'
  | 'Royal Reserves';

export type AttarSubCategory =
  | 'Pure Ruh & Oudh'
  | 'Floral Attars'
  | 'Musk & Amber'
  | 'Traditional Heritage'
  | 'Daily Roll-On';

export type SubCategory = PerfumeSubCategory | AttarSubCategory | (string & {});

export type FragranceFamily = SubCategory;

export const PERFUME_SUBCATEGORIES: PerfumeSubCategory[] = [
  'Woody & Oudh',
  'Fresh & Aquatic',
  'Amber & Oriental',
  'Floral & Musky',
  'Sweet & Gourmand',
  'Royal Reserves'
];

export const ATTAR_SUBCATEGORIES: AttarSubCategory[] = [
  'Pure Ruh & Oudh',
  'Floral Attars',
  'Musk & Amber',
  'Traditional Heritage',
  'Daily Roll-On'
];

export type GenderCategory = 'Unisex' | 'Men' | 'Women';

export type BottleSize = string;

export type CollectionTier = 'Bestsellers' | 'Royal Editions' | 'New Arrivals';

export interface SizeVariant {
  id?: string;
  size: BottleSize; // e.g. '3ml', '6ml', '12ml', '20ml', '30ml', '50ml', '100ml', '250ml', or any custom label
  sizeMl: number; // numeric ml value used for bottle silhouette matching
  price: number; // active sale price in INR (₹)
  originalPrice: number; // MRP / regular price in INR (₹)
  stockQuantity: number;
  sku: string;
  inStock: boolean;
  concentrationLabel: string;
}

export interface NoteDetail {
  name: string;
  origin: string;
  description: string;
}

export interface OlfactoryPyramid {
  top: NoteDetail[];
  heart: NoteDetail[];
  base: NoteDetail[];
}

export type HomepageFeatureBadge = 'Bestseller' | 'Royal Pick' | 'New Arrival';

export interface Perfume {
  id: string;
  slug: string;
  name: string;
  arabicTitle: string;
  subtitle: string;
  mainCategory: MainCategory;
  subCategory: SubCategory;
  family: FragranceFamily;
  gender: GenderCategory;
  collectionTier: CollectionTier;
  isFeatured: boolean;
  isBestseller: boolean;
  isPublished?: boolean;
  showOnHomepage?: boolean;
  homepageOrder?: number;
  homepageBadge?: HomepageFeatureBadge;
  status: 'active' | 'draft' | 'archived';
  concentration:
    | 'Extrait de Parfum'
    | 'Pure Dehn Al Oudh'
    | 'Royal Eau de Parfum'
    | 'Pure Non-Alcoholic Attar';
  oilConcentrationPct: number;
  longevity: '10-14 Hours' | '12-16 Hours' | '14+ Hours' | '18+ Hours';
  sillage: 'Moderate-High' | 'Commanding' | 'Royal Trail';
  projection?: string;
  occasion?: string;
  rating: number;
  reviewCount: number;
  shortDescription: string;
  story: string;
  keyNotes: string[];
  pyramid: OlfactoryPyramid;
  variants: SizeVariant[];
  images: string[];
  image_url?: string;
  craftsmanshipNote: string;
}

export interface HomepageCategoryItem {
  id: string;
  name: string;
  imageUrl: string; // Custom uploaded photo (Data URL or URL), or empty to use luxury bottle visual
  targetUrl: string;
  displayOrder: number;
  perfumeNameFallback?: string;
  sizeMlFallback?: number;
  mainCategoryFallback?: MainCategory;
}

export interface HeroSpotlightConfig {
  productId: string;
  productSlug: string;
  mainCategory: MainCategory;
  customImageUrl: string;
  topBadgeText: string;
  headlineTitle: string;
  subtitleNotes: string;
  sizePillLabel: string;
  sizeMl: number;
  priceDisplay: number;
  targetLink: string;
}

export interface CartItem {
  perfume: Perfume;
  selectedSize: BottleSize;
  variant: SizeVariant;
  quantity: number;
}

export interface CustomerTestimonial {
  id: string;
  customerName: string;
  role: string;
  city: string;
  perfumePurchased: string;
  bottleSize: BottleSize;
  rating: number;
  quote: string;
  verifiedDate: string;
}

export interface ShippingAddress {
  fullName: string;
  phone: string;
  email: string;
  addressLine1: string;
  landmark: string;
  pinCode: string;
  city: string;
  state: string;
}

export type OrderStatus = 'Confirmed' | 'Pending' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';
export type PaymentStatus = 'Pending' | 'Paid';
export type PaymentMethodType = 'COD' | 'Razorpay';

export interface ConfirmedOrderItem {
  id?: string;
  productId: string;
  variantId?: string;
  productTitle: string;
  sizeMl: number;
  price: number;
  quantity: number;
  sku?: string;
  imageUrl?: string;
}

export interface ConfirmedOrder {
  id: string;
  userId?: string;
  orderNumber: string;
  createdAt: string;
  customerName: string;
  email: string;
  phone: string;
  shippingAddress: string;
  city: string;
  state: string;
  pincode: string;
  items: CartItem[];
  orderItems: ConfirmedOrderItem[];
  subtotal: number;
  discountAmount: number;
  couponCode: string | null;
  shippingFee: number;
  totalAmount: number;
  paymentMethod: PaymentMethodType;
  paymentStatus: PaymentStatus;
  paymentId?: string;
  orderStatus: OrderStatus;
}

export interface CouponRecord {
  id: string;
  code: string;
  discount_type: 'percentage' | 'fixed';
  discount_value: number;
  min_order_value: number;
  max_discount: number;
  is_active: boolean;
  created_at?: string;
}

export interface PaymentSettings {
  razorpay_key_id: string;
  enable_razorpay: boolean;
  enable_cod: boolean;
}

export type OnlineDiscountType = 'percentage' | 'flat';

export interface ShippingPaymentSettings {
  id: number;
  online_shipping_enabled: boolean;
  online_shipping_charge: number;
  online_free_shipping_above: number;
  online_discount_enabled: boolean;
  online_discount_type: OnlineDiscountType;
  online_discount_value: number;
  cod_enabled: boolean;
  cod_shipping_enabled: boolean;
  cod_shipping_charge: number;
  cod_free_shipping_above: number;
}

export interface StoreSettings {
  id: number;
  store_name: string;
  whatsapp_number: string;
  contact_email: string;
  instagram_url: string;
  free_shipping_threshold: number;
  shipping_charge: number;
  payment_settings?: PaymentSettings;
}

export interface CustomerProfile {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  address?: string;
  landmark?: string;
  city?: string;
  state?: string;
  pincode?: string;
  createdAt: string;
}

export interface ProductReview {
  id: string;
  productId: string;
  productSlug: string;
  productName: string;
  reviewerName: string;
  rating: number;
  title: string;
  comment: string;
  sizePurchased?: string;
  verifiedBuyer: boolean;
  createdAt: string;
}


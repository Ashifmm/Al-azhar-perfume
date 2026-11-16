export type FragranceFamily =
  | 'Fresh & Aquatic'
  | 'Woody & Oudh'
  | 'Amber & Oriental'
  | 'Floral & Musky'
  | 'Sweet & Gourmand';

export type GenderCategory = 'Unisex' | 'Men' | 'Women';

export type BottleSize = '20ml' | '50ml' | '100ml';

export type CollectionTier = 'Bestsellers' | 'Royal Editions' | 'New Arrivals';

export interface SizeVariant {
  id?: string;
  size: BottleSize;
  sizeMl: 20 | 50 | 100;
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

export interface Perfume {
  id: string;
  slug: string;
  name: string;
  arabicTitle: string;
  subtitle: string;
  family: FragranceFamily;
  gender: GenderCategory;
  collectionTier: CollectionTier;
  isFeatured: boolean;
  isBestseller: boolean;
  status: 'active' | 'draft' | 'archived';
  concentration: 'Extrait de Parfum' | 'Pure Dehn Al Oudh' | 'Royal Eau de Parfum';
  oilConcentrationPct: number;
  longevity: '10-14 Hours' | '12-16 Hours' | '14+ Hours' | '18+ Hours';
  sillage: 'Moderate-High' | 'Commanding' | 'Royal Trail';
  rating: number;
  reviewCount: number;
  shortDescription: string;
  story: string;
  keyNotes: string[];
  pyramid: OlfactoryPyramid;
  variants: SizeVariant[];
  images: string[];
  craftsmanshipNote: string;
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

export type OrderStatus = 'Pending' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';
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
}

export interface ConfirmedOrder {
  id: string;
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

export interface StoreSettings {
  id: number;
  store_name: string;
  whatsapp_number: string;
  contact_email: string;
  instagram_url: string;
  free_shipping_threshold: number;
  shipping_charge: number;
}

export interface CustomerProfile {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  createdAt: string;
}


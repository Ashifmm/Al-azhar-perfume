-- =============================================================================
-- AL AZHAR PERFUMES - COMPLETE SUPABASE SCHEMA & RLS MIGRATION
-- Project ID: igqibbwjplsldhwtpzcs
-- =============================================================================

-- 1. CUSTOMER PROFILES TABLE
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read profiles" ON public.profiles;
CREATE POLICY "Allow public read profiles" ON public.profiles FOR SELECT USING (true);

DROP POLICY IF EXISTS "Allow public insert profiles" ON public.profiles;
CREATE POLICY "Allow public insert profiles" ON public.profiles FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public update profiles" ON public.profiles;
CREATE POLICY "Allow public update profiles" ON public.profiles FOR UPDATE USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public delete profiles" ON public.profiles;
CREATE POLICY "Allow public delete profiles" ON public.profiles FOR DELETE USING (true);

-- 2. PRODUCTS TABLE
CREATE TABLE IF NOT EXISTS public.products (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  subtitle TEXT,
  collection TEXT NOT NULL,
  gender TEXT NOT NULL,
  sillage TEXT,
  longevity TEXT,
  season TEXT,
  description TEXT,
  story TEXT,
  price NUMERIC NOT NULL DEFAULT 999,
  original_price NUMERIC DEFAULT 1399,
  rating NUMERIC DEFAULT 4.9,
  reviews_count INTEGER DEFAULT 24,
  is_bestseller BOOLEAN DEFAULT false,
  is_new BOOLEAN DEFAULT false,
  in_stock BOOLEAN DEFAULT true,
  stock_count INTEGER DEFAULT 25,
  concentration TEXT DEFAULT 'Extrait de Parfum',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 3. PRODUCT VARIANTS (20ml, 50ml, 100ml)
CREATE TABLE IF NOT EXISTS public.product_variants (
  id TEXT PRIMARY KEY,
  product_id TEXT REFERENCES public.products(id) ON DELETE CASCADE,
  size TEXT NOT NULL,
  price NUMERIC NOT NULL,
  original_price NUMERIC,
  stock INTEGER DEFAULT 25,
  sku TEXT
);

-- 4. PRODUCT NOTES
CREATE TABLE IF NOT EXISTS public.product_notes (
  id TEXT PRIMARY KEY,
  product_id TEXT REFERENCES public.products(id) ON DELETE CASCADE,
  note_type TEXT NOT NULL CHECK (note_type IN ('top', 'heart', 'base')),
  note_name TEXT NOT NULL
);

-- 5. PRODUCT IMAGES
CREATE TABLE IF NOT EXISTS public.product_images (
  id TEXT PRIMARY KEY,
  product_id TEXT REFERENCES public.products(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  display_order INTEGER DEFAULT 0
);

-- 6. ORDERS TABLE
CREATE TABLE IF NOT EXISTS public.orders (
  id TEXT PRIMARY KEY,
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  shipping_address TEXT NOT NULL,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  pincode TEXT NOT NULL,
  subtotal NUMERIC NOT NULL,
  discount NUMERIC DEFAULT 0,
  shipping NUMERIC DEFAULT 0,
  total NUMERIC NOT NULL,
  payment_method TEXT NOT NULL,
  payment_status TEXT DEFAULT 'Pending',
  order_status TEXT DEFAULT 'Processing',
  coupon_code TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 7. ORDER ITEMS TABLE
CREATE TABLE IF NOT EXISTS public.order_items (
  id TEXT PRIMARY KEY,
  order_id TEXT REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id TEXT NOT NULL,
  product_name TEXT NOT NULL,
  size TEXT NOT NULL,
  price NUMERIC NOT NULL,
  quantity INTEGER NOT NULL,
  image_url TEXT
);

-- 8. COUPONS TABLE
CREATE TABLE IF NOT EXISTS public.coupons (
  id TEXT PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  discount_percent NUMERIC NOT NULL,
  min_order_amount NUMERIC DEFAULT 0,
  active BOOLEAN DEFAULT true,
  description TEXT
);

-- 9. STORE SETTINGS TABLE
CREATE TABLE IF NOT EXISTS public.store_settings (
  id TEXT PRIMARY KEY DEFAULT 'default',
  store_name TEXT DEFAULT 'AL AZHAR PERFUMES',
  tagline TEXT DEFAULT 'Haute Parfumerie Orientale',
  announcement_text TEXT,
  whatsapp_number TEXT DEFAULT '919876543210',
  support_email TEXT DEFAULT 'concierge@alazharperfumes.com',
  store_address TEXT DEFAULT 'Boutique Flagship: Mohammed Ali Road, Colaba Causeway, Mumbai 400003',
  free_shipping_threshold NUMERIC DEFAULT 1499,
  standard_shipping_fee NUMERIC DEFAULT 99,
  cod_enabled BOOLEAN DEFAULT true,
  razorpay_enabled BOOLEAN DEFAULT true,
  razorpay_key_id TEXT DEFAULT 'rzp_test_AlAzharRoyalKey'
);

-- Enable RLS & full access policies for storefront + admin controls
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.store_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public full access products" ON public.products;
CREATE POLICY "Public full access products" ON public.products FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public full access variants" ON public.product_variants;
CREATE POLICY "Public full access variants" ON public.product_variants FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public full access notes" ON public.product_notes;
CREATE POLICY "Public full access notes" ON public.product_notes FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public full access images" ON public.product_images;
CREATE POLICY "Public full access images" ON public.product_images FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public full access orders" ON public.orders;
CREATE POLICY "Public full access orders" ON public.orders FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public full access order_items" ON public.order_items;
CREATE POLICY "Public full access order_items" ON public.order_items FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public full access coupons" ON public.coupons;
CREATE POLICY "Public full access coupons" ON public.coupons FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public full access settings" ON public.store_settings;
CREATE POLICY "Public full access settings" ON public.store_settings FOR ALL USING (true) WITH CHECK (true);

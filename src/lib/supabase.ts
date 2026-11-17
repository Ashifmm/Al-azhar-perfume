import { createClient } from '@supabase/supabase-js';

export const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL || 'https://igqibbwjplsldhwtpzcs.supabase.co';

export const SUPABASE_ANON_KEY =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  'sb_publishable_uUJv_Cn-SkGWoVw98DGU8g_MuNx7BsV';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true
  }
});

export const SUPABASE_SQL_SCHEMA = `-- ============================================================================
-- AL AZHAR PERFUMES — COMPLETE SUPABASE SCHEMA & RLS MIGRATION
-- Project ID: igqibbwjplsldhwtpzcs
-- Run this script in your Supabase SQL Editor
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. PRODUCTS TABLE
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  description text default '',
  fragrance_family text default 'Woody Oudh',
  gender text default 'Unisex',
  longevity text default '14+ Hours',
  is_featured boolean default false,
  is_bestseller boolean default false,
  status text default 'active' check (status in ('active', 'draft', 'archived')),
  created_at timestamptz default now()
);

-- 2. PRODUCT VARIANTS TABLE (20ml, 50ml, 100ml)
create table if not exists public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  size_ml int not null check (size_ml in (20, 30, 50, 100)),
  price numeric not null default 0,
  sale_price numeric not null default 0,
  stock_quantity int not null default 25,
  sku text default ''
);

-- 3. PRODUCT NOTES TABLE (Olfactory Pyramid)
create table if not exists public.product_notes (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  top_notes text[] default '{}',
  middle_notes text[] default '{}',
  base_notes text[] default '{}'
);

-- 4. PRODUCT IMAGES TABLE
create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  image_url text not null,
  is_primary boolean default false,
  display_order int default 0
);

-- 5. ORDERS TABLE
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  email text default '',
  phone text not null,
  shipping_address text not null,
  city text not null,
  state text not null,
  pincode text not null,
  total_amount numeric not null default 0,
  discount_amount numeric not null default 0,
  payment_method text not null default 'COD' check (payment_method in ('COD', 'Razorpay')),
  payment_status text not null default 'Pending' check (payment_status in ('Pending', 'Paid')),
  order_status text not null default 'Pending' check (order_status in ('Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled')),
  created_at timestamptz default now()
);

-- 6. ORDER ITEMS TABLE
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  variant_id uuid references public.product_variants(id) on delete set null,
  product_title text not null,
  size_ml int not null,
  price numeric not null,
  quantity int not null default 1
);

-- 7. COUPONS TABLE
create table if not exists public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  discount_type text not null default 'percentage' check (discount_type in ('percentage', 'fixed')),
  discount_value numeric not null default 10,
  min_order_value numeric not null default 0,
  max_discount numeric not null default 5000,
  is_active boolean default true,
  created_at timestamptz default now()
);

-- 8. STORE SETTINGS TABLE
create table if not exists public.store_settings (
  id int primary key default 1,
  store_name text not null default 'AL AZHAR PERFUMES',
  whatsapp_number text not null default '7017652090',
  contact_email text not null default 'alazharperfumes.in@gmail.com',
  instagram_url text not null default 'https://www.instagram.com/alazharperfumes.official/',
  free_shipping_threshold numeric not null default 1499,
  shipping_charge numeric not null default 99
);

-- 9. PRODUCT REVIEWS TABLE
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id text not null,
  product_slug text not null,
  product_name text not null default '',
  reviewer_name text not null,
  rating int not null default 5 check (rating between 1 and 5),
  title text not null,
  comment text not null,
  size_purchased text default '50ml',
  verified_buyer boolean default true,
  created_at timestamptz default now()
);

-- Seed Default Store Settings & Starter Coupons
insert into public.store_settings (id, store_name, whatsapp_number, contact_email, instagram_url, free_shipping_threshold, shipping_charge)
values (1, 'AL AZHAR PERFUMES', '7017652090', 'alazharperfumes.in@gmail.com', 'https://www.instagram.com/alazharperfumes.official/', 1499, 99)
on conflict (id) do nothing;

insert into public.coupons (code, discount_type, discount_value, min_order_value, max_discount, is_active)
values
  ('WELCOME10', 'percentage', 10, 999, 2500, true),
  ('ROYAL200', 'fixed', 200, 1499, 200, true),
  ('ROYAL15', 'percentage', 15, 2499, 3500, true)
on conflict (code) do nothing;

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================
alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.product_notes enable row level security;
alter table public.product_images enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.coupons enable row level security;
alter table public.store_settings enable row level security;

-- Public read access for storefront catalog, variants, notes, images, coupons & settings
create policy "Public read active products" on public.products for select using (status = 'active' or auth.role() = 'authenticated');
create policy "Public read product variants" on public.product_variants for select using (true);
create policy "Public read product notes" on public.product_notes for select using (true);
create policy "Public read product images" on public.product_images for select using (true);
create policy "Public read active coupons" on public.coupons for select using (true);
create policy "Public read store settings" on public.store_settings for select using (true);

-- Public order placement at checkout
create policy "Anyone can create orders" on public.orders for insert with check (true);
create policy "Anyone can view orders" on public.orders for select using (true);
create policy "Anyone can create order items" on public.order_items for insert with check (true);
create policy "Anyone can view order items" on public.order_items for select using (true);

-- Authenticated Admin full write access
create policy "Admin full access products" on public.products for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "Admin full access variants" on public.product_variants for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "Admin full access notes" on public.product_notes for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "Admin full access images" on public.product_images for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "Admin full access orders" on public.orders for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "Admin full access order_items" on public.order_items for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "Admin full access coupons" on public.coupons for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "Admin full access store_settings" on public.store_settings for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

-- Optional Storage Bucket for Product Images
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

create policy "Public read product-images bucket"
on storage.objects for select
using (bucket_id = 'product-images');

create policy "Authenticated upload product-images bucket"
on storage.objects for insert
with check (bucket_id = 'product-images' and auth.role() = 'authenticated');
`;

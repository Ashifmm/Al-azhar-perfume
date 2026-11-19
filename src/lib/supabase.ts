import { createClient } from '@supabase/supabase-js';

export const SUPABASE_URL =
  (import.meta.env.VITE_SUPABASE_URL || '').trim() || 'https://igqibbwjplsldhwtpzcs.supabase.co';

export const SUPABASE_ANON_KEY =
  (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim() ||
  'sb_publishable_uUJv_Cn-SkGWoVw98DGU8g_MuNx7BsV';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true
  }
});

export const SUPABASE_SQL_SCHEMA = `-- =============================================================================
-- AL AZHAR PERFUMES — COMPLETE UNIFIED SUPABASE SCHEMA, ALTER MIGRATION & RLS
-- Project ID: igqibbwjplsldhwtpzcs
-- Run this script in your Supabase SQL Editor
-- =============================================================================

create extension if not exists "pgcrypto";

-- 1. CUSTOMER PROFILES TABLE
create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text unique not null,
  phone text not null default '',
  created_at timestamptz default now()
);

-- 2. PRODUCTS TABLE (Supports both Spray Perfumes & Pure Royal Attars + JSONB metadata)
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  title text not null default 'Royal Reserve',
  name text default 'Royal Reserve',
  slug text not null unique,
  subtitle text default '',
  arabic_title text default '',
  description text default '',
  story text default '',
  short_description text default '',
  main_category text default 'Perfume',
  sub_category text default 'Woody & Oudh',
  fragrance_family text default 'Woody & Oudh',
  collection text default 'Bestsellers',
  gender text default 'Unisex',
  longevity text default '12-16 Hours',
  sillage text default 'Royal Trail',
  concentration text default 'Extrait de Parfum',
  price numeric default 999,
  original_price numeric default 1399,
  is_featured boolean default true,
  is_bestseller boolean default false,
  is_published boolean default true,
  show_on_homepage boolean default true,
  homepage_order int default 10,
  homepage_badge text default 'Royal Pick',
  status text default 'active',
  image_url text default '',
  images jsonb default '[]'::jsonb,
  variants jsonb default '[]'::jsonb,
  pyramid jsonb default '{}'::jsonb,
  key_notes text[] default '{}',
  metadata jsonb default '{}'::jsonb,
  created_at timestamptz default now()
);

-- Safely add any missing columns if public.products already existed with an older schema
alter table public.products add column if not exists title text default 'Royal Reserve';
alter table public.products add column if not exists name text default 'Royal Reserve';
alter table public.products add column if not exists subtitle text default '';
alter table public.products add column if not exists arabic_title text default '';
alter table public.products add column if not exists description text default '';
alter table public.products add column if not exists story text default '';
alter table public.products add column if not exists short_description text default '';
alter table public.products add column if not exists main_category text default 'Perfume';
alter table public.products add column if not exists sub_category text default 'Woody & Oudh';
alter table public.products add column if not exists fragrance_family text default 'Woody & Oudh';
alter table public.products add column if not exists collection text default 'Bestsellers';
alter table public.products add column if not exists gender text default 'Unisex';
alter table public.products add column if not exists longevity text default '12-16 Hours';
alter table public.products add column if not exists sillage text default 'Royal Trail';
alter table public.products add column if not exists concentration text default 'Extrait de Parfum';
alter table public.products add column if not exists price numeric default 999;
alter table public.products add column if not exists original_price numeric default 1399;
alter table public.products add column if not exists is_featured boolean default true;
alter table public.products add column if not exists is_bestseller boolean default false;
alter table public.products add column if not exists is_published boolean default true;
alter table public.products add column if not exists show_on_homepage boolean default true;
alter table public.products add column if not exists homepage_order int default 10;
alter table public.products add column if not exists homepage_badge text default 'Royal Pick';
alter table public.products add column if not exists status text default 'active';
alter table public.products add column if not exists image_url text default '';
alter table public.products add column if not exists images jsonb default '[]'::jsonb;
alter table public.products add column if not exists variants jsonb default '[]'::jsonb;
alter table public.products add column if not exists pyramid jsonb default '{}'::jsonb;
alter table public.products add column if not exists key_notes text[] default '{}';
alter table public.products add column if not exists metadata jsonb default '{}'::jsonb;
alter table public.products add column if not exists created_at timestamptz default now();

-- 3. PRODUCT VARIANTS TABLE (Supports 3ml, 6ml, 12ml Attars & 20ml, 50ml, 100ml+ Perfumes)
create table if not exists public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  size_ml int not null default 50,
  size_label text default '50ml',
  price numeric not null default 1399,
  sale_price numeric not null default 999,
  stock_quantity int not null default 25,
  sku text default ''
);

alter table public.product_variants drop constraint if exists product_variants_size_ml_check;
alter table public.product_variants add column if not exists size_label text default '50ml';
alter table public.product_variants add column if not exists sale_price numeric default 999;
alter table public.product_variants add column if not exists stock_quantity int default 25;

-- 4. PRODUCT NOTES TABLE (Olfactory Pyramid)
create table if not exists public.product_notes (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  top_notes text[] default '{}',
  middle_notes text[] default '{}',
  base_notes text[] default '{}'
);

-- 5. PRODUCT IMAGES TABLE
create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  image_url text not null,
  is_primary boolean default false,
  display_order int default 0
);

-- 6. ORDERS TABLE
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
  payment_method text not null default 'COD',
  payment_status text not null default 'Pending',
  order_status text not null default 'Pending',
  created_at timestamptz default now()
);

-- 7. ORDER ITEMS TABLE
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  variant_id uuid references public.product_variants(id) on delete set null,
  product_title text not null,
  size_ml int not null default 50,
  price numeric not null default 0,
  quantity int not null default 1
);

-- 8. COUPONS TABLE
create table if not exists public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  discount_type text not null default 'percentage',
  discount_value numeric not null default 10,
  min_order_value numeric not null default 0,
  max_discount numeric not null default 5000,
  is_active boolean default true,
  created_at timestamptz default now()
);

-- 9. STORE SETTINGS TABLE
create table if not exists public.store_settings (
  id int primary key default 1,
  store_name text not null default 'AL AZHAR PERFUMES',
  whatsapp_number text not null default '7017652090',
  contact_email text not null default 'alazharperfumes.in@gmail.com',
  instagram_url text not null default 'https://www.instagram.com/alazharperfumes.official/',
  free_shipping_threshold numeric not null default 1499,
  shipping_charge numeric not null default 99,
  hero_spotlight jsonb default '{}'::jsonb,
  catalog_seeded boolean not null default false
);

alter table public.store_settings add column if not exists hero_spotlight jsonb default '{}'::jsonb;
alter table public.store_settings add column if not exists catalog_seeded boolean default false;

-- 10. PRODUCT REVIEWS TABLE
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

-- =============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES — FULL CROSS-DEVICE READ/WRITE ACCESS
-- =============================================================================
alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.product_notes enable row level security;
alter table public.product_images enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.coupons enable row level security;
alter table public.store_settings enable row level security;
alter table public.reviews enable row level security;

drop policy if exists "Public full access profiles" on public.profiles;
create policy "Public full access profiles" on public.profiles for all using (true) with check (true);

drop policy if exists "Public read active products" on public.products;
drop policy if exists "Admin full access products" on public.products;
drop policy if exists "Public full access products" on public.products;
create policy "Public full access products" on public.products for all using (true) with check (true);

drop policy if exists "Public read product variants" on public.product_variants;
drop policy if exists "Admin full access variants" on public.product_variants;
drop policy if exists "Public full access variants" on public.product_variants;
create policy "Public full access variants" on public.product_variants for all using (true) with check (true);

drop policy if exists "Public read product notes" on public.product_notes;
drop policy if exists "Admin full access notes" on public.product_notes;
drop policy if exists "Public full access notes" on public.product_notes;
create policy "Public full access notes" on public.product_notes for all using (true) with check (true);

drop policy if exists "Public read product images" on public.product_images;
drop policy if exists "Admin full access images" on public.product_images;
drop policy if exists "Public full access images" on public.product_images;
create policy "Public full access images" on public.product_images for all using (true) with check (true);

drop policy if exists "Anyone can create orders" on public.orders;
drop policy if exists "Anyone can view orders" on public.orders;
drop policy if exists "Admin full access orders" on public.orders;
drop policy if exists "Public full access orders" on public.orders;
create policy "Public full access orders" on public.orders for all using (true) with check (true);

drop policy if exists "Anyone can create order items" on public.order_items;
drop policy if exists "Anyone can view order items" on public.order_items;
drop policy if exists "Admin full access order_items" on public.order_items;
drop policy if exists "Public full access order_items" on public.order_items;
create policy "Public full access order_items" on public.order_items for all using (true) with check (true);

drop policy if exists "Public read active coupons" on public.coupons;
drop policy if exists "Admin full access coupons" on public.coupons;
drop policy if exists "Public full access coupons" on public.coupons;
create policy "Public full access coupons" on public.coupons for all using (true) with check (true);

drop policy if exists "Public read store settings" on public.store_settings;
drop policy if exists "Admin full access store_settings" on public.store_settings;
drop policy if exists "Public full access settings" on public.store_settings;
create policy "Public full access settings" on public.store_settings for all using (true) with check (true);

drop policy if exists "Public full access reviews" on public.reviews;
create policy "Public full access reviews" on public.reviews for all using (true) with check (true);

-- Storage Bucket for Product Images (Public Read & Upload)
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

drop policy if exists "Public read product-images bucket" on storage.objects;
create policy "Public read product-images bucket"
on storage.objects for select
using (bucket_id = 'product-images');

drop policy if exists "Authenticated upload product-images bucket" on storage.objects;
drop policy if exists "Public upload product-images bucket" on storage.objects;
create policy "Public upload product-images bucket"
on storage.objects for insert
with check (bucket_id = 'product-images');

drop policy if exists "Public update product-images bucket" on storage.objects;
create policy "Public update product-images bucket"
on storage.objects for update
using (bucket_id = 'product-images');
`;

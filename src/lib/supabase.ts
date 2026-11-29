import { createClient } from '@supabase/supabase-js';

export const SUPABASE_URL = String(import.meta.env?.VITE_SUPABASE_URL ?? '').trim();
export const SUPABASE_ANON_KEY = String(import.meta.env?.VITE_SUPABASE_ANON_KEY ?? '').trim();

export const SUPABASE_CONFIG_ERROR: string | null = (() => {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    return 'Missing Supabase environment variables. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your environment/build settings.';
  }
  if (!/^https:\/\/[a-z0-9.-]+/i.test(SUPABASE_URL)) {
    return 'Invalid VITE_SUPABASE_URL format. Expected an https://*.supabase.co URL.';
  }
  return null;
})();

export const isSupabaseConfigured = !SUPABASE_CONFIG_ERROR;

const safeBrowserStorage = {
  getItem: (key: string): string | null => {
    try {
      return typeof window !== 'undefined' && window.localStorage
        ? window.localStorage.getItem(key)
        : null;
    } catch {
      return null;
    }
  },
  setItem: (key: string, value: string): void => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(key, value);
      }
    } catch {
      // Ignore storage quota or SecurityError in restricted environments
    }
  },
  removeItem: (key: string): void => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.removeItem(key);
      }
    } catch {
      // Ignore storage errors
    }
  }
};

export const supabase = createClient(
  isSupabaseConfigured ? SUPABASE_URL : 'https://unconfigured.supabase.co',
  isSupabaseConfigured ? SUPABASE_ANON_KEY : 'unconfigured-anon-key',
  {
    auth: {
      storage: safeBrowserStorage,
      persistSession: true,
      autoRefreshToken: true
    }
  }
);

export const SUPABASE_SQL_SCHEMA = `-- =============================================================================
-- AL AZHAR PERFUMES — COMPLETE UNIFIED SUPABASE SCHEMA, MIGRATION & RLS
-- Project ID: igqibbwjplsldhwtpzcs
-- Run this script once in your Supabase SQL Editor
-- =============================================================================

-- 1. PRODUCTS TABLE (Perfumes & Pure Royal Attars)
create table if not exists public.products (
  id text primary key,
  name text not null default 'Royal Reserve',
  title text default 'Royal Reserve',
  slug text unique,
  subtitle text default '',
  arabic_title text default '',
  description text default '',
  story text default '',
  short_description text default '',
  main_category text default 'Perfume',
  sub_category text default 'Woody & Oudh',
  fragrance_family text default 'Woody & Oudh',
  gender text default 'Unisex',
  price numeric default 999,
  mrp numeric default 1399,
  original_price numeric default 1399,
  variants jsonb default '[]'::jsonb,
  images jsonb default '[]'::jsonb,
  image_url text default '',
  top_notes text default '',
  heart_notes text default '',
  base_notes text default '',
  longevity text default '12-16 Hours',
  projection text default 'Royal Trail',
  occasion text default 'Evening & Royal Occasions',
  concentration text default 'Extrait de Parfum',
  is_featured boolean default true,
  is_bestseller boolean default false,
  show_on_homepage boolean default false,
  is_published boolean default true,
  in_stock boolean default true,
  homepage_order int default 10,
  homepage_badge text default 'Royal Pick',
  status text default 'active',
  pyramid jsonb default '{}'::jsonb,
  key_notes text[] default '{}',
  metadata jsonb default '{}'::jsonb,
  created_at timestamptz default now()
);

alter table public.products add column if not exists name text default 'Royal Reserve';
alter table public.products add column if not exists title text default 'Royal Reserve';
alter table public.products add column if not exists slug text;
alter table public.products add column if not exists subtitle text default '';
alter table public.products add column if not exists arabic_title text default '';
alter table public.products add column if not exists description text default '';
alter table public.products add column if not exists story text default '';
alter table public.products add column if not exists short_description text default '';
alter table public.products add column if not exists main_category text default 'Perfume';
alter table public.products add column if not exists sub_category text default 'Woody & Oudh';
alter table public.products add column if not exists fragrance_family text default 'Woody & Oudh';
alter table public.products add column if not exists gender text default 'Unisex';
alter table public.products add column if not exists price numeric default 999;
alter table public.products add column if not exists mrp numeric default 1399;
alter table public.products add column if not exists original_price numeric default 1399;
alter table public.products add column if not exists variants jsonb default '[]'::jsonb;
alter table public.products add column if not exists images jsonb default '[]'::jsonb;
alter table public.products add column if not exists image_url text default '';
alter table public.products add column if not exists top_notes text default '';
alter table public.products add column if not exists heart_notes text default '';
alter table public.products add column if not exists base_notes text default '';
alter table public.products add column if not exists longevity text default '12-16 Hours';
alter table public.products add column if not exists projection text default 'Royal Trail';
alter table public.products add column if not exists occasion text default 'Evening & Royal Occasions';
alter table public.products add column if not exists concentration text default 'Extrait de Parfum';
alter table public.products add column if not exists is_featured boolean default true;
alter table public.products add column if not exists is_bestseller boolean default false;
alter table public.products add column if not exists show_on_homepage boolean default false;
alter table public.products add column if not exists is_published boolean default true;
alter table public.products add column if not exists in_stock boolean default true;
alter table public.products add column if not exists homepage_order int default 10;
alter table public.products add column if not exists homepage_badge text default 'Royal Pick';
alter table public.products add column if not exists status text default 'active';
alter table public.products add column if not exists pyramid jsonb default '{}'::jsonb;
alter table public.products add column if not exists key_notes text[] default '{}';
alter table public.products add column if not exists metadata jsonb default '{}'::jsonb;
alter table public.products add column if not exists created_at timestamptz default now();

-- 2. CATEGORIES TABLE (Homepage Circular Categories Showcase)
create table if not exists public.categories (
  id text primary key,
  name text not null,
  image_url text default '',
  filter_type text default 'url',
  filter_value text default '/shop',
  target_url text default '/shop',
  display_order int default 0,
  main_category_fallback text default 'Perfume',
  perfume_name_fallback text default '',
  size_ml_fallback int default 50,
  created_at timestamptz default now()
);

alter table public.categories add column if not exists image_url text default '';
alter table public.categories add column if not exists filter_type text default 'url';
alter table public.categories add column if not exists filter_value text default '/shop';
alter table public.categories add column if not exists target_url text default '/shop';
alter table public.categories add column if not exists display_order int default 0;
alter table public.categories add column if not exists main_category_fallback text default 'Perfume';
alter table public.categories add column if not exists perfume_name_fallback text default '';
alter table public.categories add column if not exists size_ml_fallback int default 50;
alter table public.categories add column if not exists created_at timestamptz default now();

-- 3. ORDERS TABLE
create table if not exists public.orders (
  id text primary key,
  user_id uuid references auth.users(id) on delete set null,
  order_number text default '',
  customer_name text default '',
  customer_email text default '',
  customer_phone text default '',
  shipping_address text default '',
  city text default '',
  state text default '',
  pincode text default '',
  items jsonb default '[]'::jsonb,
  subtotal numeric default 0,
  discount_amount numeric default 0,
  coupon_code text,
  shipping_fee numeric default 0,
  total_amount numeric default 0,
  payment_method text default 'COD',
  payment_status text default 'Pending',
  payment_id text default '',
  status text default 'Confirmed',
  created_at timestamptz default now()
);

alter table public.orders add column if not exists user_id uuid references auth.users(id) on delete set null;
alter table public.orders add column if not exists order_number text default '';
alter table public.orders add column if not exists customer_email text default '';
alter table public.orders add column if not exists customer_phone text default '';
alter table public.orders add column if not exists city text default '';
alter table public.orders add column if not exists state text default '';
alter table public.orders add column if not exists pincode text default '';
alter table public.orders add column if not exists items jsonb default '[]'::jsonb;
alter table public.orders add column if not exists subtotal numeric default 0;
alter table public.orders add column if not exists discount_amount numeric default 0;
alter table public.orders add column if not exists coupon_code text;
alter table public.orders add column if not exists shipping_fee numeric default 0;
alter table public.orders add column if not exists payment_status text default 'Pending';
alter table public.orders add column if not exists payment_id text default '';
alter table public.orders add column if not exists status text default 'Confirmed';
create index if not exists idx_orders_user_id on public.orders (user_id);

-- 4. PROFILES TABLE (Customers)
create table if not exists public.profiles (
  id text primary key,
  full_name text default '',
  email text unique not null,
  phone text default '',
  address text default '',
  landmark text default '',
  city text default '',
  state text default '',
  pincode text default '',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.profiles add column if not exists address text default '';
alter table public.profiles add column if not exists landmark text default '';
alter table public.profiles add column if not exists city text default '';
alter table public.profiles add column if not exists state text default '';
alter table public.profiles add column if not exists pincode text default '';
alter table public.profiles add column if not exists updated_at timestamptz default now();
create index if not exists idx_profiles_phone on public.profiles (phone);

create or replace function public.get_email_by_phone(phone_input text)
returns text
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  normalized_phone text;
  matched_email text;
begin
  normalized_phone := right(regexp_replace(coalesce(phone_input, ''), '\D', '', 'g'), 10);
  if char_length(normalized_phone) <> 10 then
    return null;
  end if;

  select p.email
    into matched_email
    from public.profiles p
   where right(regexp_replace(coalesce(p.phone, ''), '\D', '', 'g'), 10) = normalized_phone
   order by p.created_at desc nulls last
   limit 1;

  return matched_email;
end;
$$;

revoke all on function public.get_email_by_phone(text) from public;
grant execute on function public.get_email_by_phone(text) to anon, authenticated;

-- 5. REVIEWS TABLE
create table if not exists public.reviews (
  id text primary key,
  product_id text not null,
  product_slug text default '',
  product_name text default '',
  reviewer_name text not null,
  rating int not null default 5 check (rating between 1 and 5),
  title text not null,
  comment text not null,
  size_purchased text default '50ml',
  verified_buyer boolean default true,
  created_at timestamptz default now()
);

alter table public.reviews add column if not exists product_slug text default '';
alter table public.reviews add column if not exists product_name text default '';
alter table public.reviews add column if not exists verified_buyer boolean default true;

-- 6. STORE SETTINGS TABLE (Hero Spotlight, Global Config & Catalog Seeding Flag)
create table if not exists public.store_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz default now()
);

-- 7. COUPONS TABLE
create table if not exists public.coupons (
  id text primary key,
  code text not null unique,
  discount_type text not null default 'percentage',
  discount_value numeric not null default 10,
  min_order_value numeric not null default 0,
  max_discount numeric not null default 5000,
  is_active boolean default true,
  created_at timestamptz default now()
);

-- Seed Default Store Settings & Starter Coupons
insert into public.store_settings (key, value)
values (
  'global_settings',
  '{"id":1,"store_name":"AL AZHAR PERFUMES","whatsapp_number":"7017652090","contact_email":"alazharperfumes.in@gmail.com","instagram_url":"https://www.instagram.com/alazharperfumes.official/","free_shipping_threshold":999,"shipping_charge":79}'::jsonb
)
on conflict (key) do nothing;

insert into public.coupons (id, code, discount_type, discount_value, min_order_value, max_discount, is_active)
values
  ('coup-welcome10', 'WELCOME10', 'percentage', 10, 499, 1000, true),
  ('coup-royal200', 'ROYAL200', 'fixed', 200, 999, 200, true),
  ('coup-royal15', 'ROYAL15', 'percentage', 15, 1499, 1500, true),
  ('coup-azhar10', 'AZHAR10', 'percentage', 10, 499, 1000, true)
on conflict (code) do nothing;

-- =============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES — SCOPED STOREFRONT, CUSTOMER & ADMIN ACCESS
-- =============================================================================
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false);
$$;

alter table public.products enable row level security;
alter table public.categories enable row level security;
alter table public.orders enable row level security;
alter table public.profiles enable row level security;
alter table public.reviews enable row level security;
alter table public.store_settings enable row level security;
alter table public.coupons enable row level security;

drop policy if exists "Public full access products" on public.products;
drop policy if exists "Public read products" on public.products;
create policy "Public read products" on public.products for select using (true);
drop policy if exists "Admin manage products" on public.products;
create policy "Admin manage products" on public.products for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Public full access categories" on public.categories;
drop policy if exists "Public read categories" on public.categories;
create policy "Public read categories" on public.categories for select using (true);
drop policy if exists "Admin manage categories" on public.categories;
create policy "Admin manage categories" on public.categories for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Public full access orders" on public.orders;
drop policy if exists "Checkout create pending orders" on public.orders;
drop policy if exists "Authenticated create pending orders" on public.orders;
create policy "Authenticated create pending orders" on public.orders for insert
with check (public.is_admin() or (auth.uid() is not null and user_id = auth.uid() and coalesce(payment_status, 'Pending') = 'Pending' and coalesce(payment_id, '') = ''));
drop policy if exists "Owner or admin read orders" on public.orders;
create policy "Owner or admin read orders" on public.orders for select
using (public.is_admin() or (auth.uid() is not null and (user_id = auth.uid() or lower(coalesce(customer_email, '')) = lower(coalesce(auth.jwt() ->> 'email', '')))));
drop policy if exists "Admin update orders" on public.orders;
create policy "Admin update orders" on public.orders for update using (public.is_admin()) with check (public.is_admin());
drop policy if exists "Admin delete orders" on public.orders;
create policy "Admin delete orders" on public.orders for delete using (public.is_admin());

drop policy if exists "Public full access profiles" on public.profiles;
drop policy if exists "Public create profile" on public.profiles;
drop policy if exists "Owner or admin insert profiles" on public.profiles;
create policy "Owner or admin insert profiles" on public.profiles for insert
with check (public.is_admin() or (auth.uid() is not null and (id = auth.uid()::text or lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')))));
drop policy if exists "Owner or admin read profiles" on public.profiles;
create policy "Owner or admin read profiles" on public.profiles for select
using (public.is_admin() or (auth.uid() is not null and (id = auth.uid()::text or lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')))));
drop policy if exists "Owner or admin update profiles" on public.profiles;
create policy "Owner or admin update profiles" on public.profiles for update
using (public.is_admin() or (auth.uid() is not null and (id = auth.uid()::text or lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')))))
with check (public.is_admin() or (auth.uid() is not null and (id = auth.uid()::text or lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')))));
drop policy if exists "Admin delete profiles" on public.profiles;
create policy "Admin delete profiles" on public.profiles for delete using (public.is_admin());

drop policy if exists "Public full access reviews" on public.reviews;
drop policy if exists "Public read reviews" on public.reviews;
create policy "Public read reviews" on public.reviews for select using (true);
drop policy if exists "Public submit reviews" on public.reviews;
create policy "Public submit reviews" on public.reviews for insert with check (rating between 1 and 5);
drop policy if exists "Admin update reviews" on public.reviews;
create policy "Admin update reviews" on public.reviews for update using (public.is_admin()) with check (public.is_admin());
drop policy if exists "Admin delete reviews" on public.reviews;
create policy "Admin delete reviews" on public.reviews for delete using (public.is_admin());

drop policy if exists "Public full access store_settings" on public.store_settings;
drop policy if exists "Public full access settings" on public.store_settings;
drop policy if exists "Public read store_settings" on public.store_settings;
create policy "Public read store_settings" on public.store_settings for select using (true);
drop policy if exists "Admin manage store_settings" on public.store_settings;
create policy "Admin manage store_settings" on public.store_settings for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Public full access coupons" on public.coupons;
drop policy if exists "Public read coupons" on public.coupons;
create policy "Public read coupons" on public.coupons for select using (is_active = true or public.is_admin());
drop policy if exists "Admin manage coupons" on public.coupons;
create policy "Admin manage coupons" on public.coupons for all using (public.is_admin()) with check (public.is_admin());

-- Storage Bucket for Product & Category Images (Public Read; Admin-Only Upload/Modify)
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

drop policy if exists "Public read product-images bucket" on storage.objects;
create policy "Public read product-images bucket"
on storage.objects for select
using (bucket_id = 'product-images');

drop policy if exists "Public upload product-images bucket" on storage.objects;
drop policy if exists "Admin upload product-images bucket" on storage.objects;
create policy "Admin upload product-images bucket"
on storage.objects for insert
with check (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "Public update product-images bucket" on storage.objects;
drop policy if exists "Admin update product-images bucket" on storage.objects;
create policy "Admin update product-images bucket"
on storage.objects for update
using (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "Public delete product-images bucket" on storage.objects;
drop policy if exists "Admin delete product-images bucket" on storage.objects;
create policy "Admin delete product-images bucket"
on storage.objects for delete
using (bucket_id = 'product-images' and public.is_admin());
`;

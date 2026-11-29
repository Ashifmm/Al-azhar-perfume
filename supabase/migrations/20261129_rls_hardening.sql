-- =============================================================================
-- AL AZHAR PERFUMES — NON-DESTRUCTIVE RLS SECURITY HARDENING MIGRATION
-- Safe to run on an existing live database: preserves all tables and rows.
--
-- IMPORTANT SETUP STEP AFTER RUNNING THIS MIGRATION:
-- Grant admin role to your Supabase Auth admin account (replace email below):
--   update auth.users
--   set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
--   where lower(email) = lower('your-admin-email@domain.com');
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

alter table if exists public.products enable row level security;
alter table if exists public.categories enable row level security;
alter table if exists public.orders enable row level security;
alter table if exists public.profiles enable row level security;
alter table if exists public.reviews enable row level security;
alter table if exists public.store_settings enable row level security;
alter table if exists public.coupons enable row level security;

-- Drop legacy overly permissive policies
drop policy if exists "Public full access products" on public.products;
drop policy if exists "Public full access categories" on public.categories;
drop policy if exists "Public full access orders" on public.orders;
drop policy if exists "Public full access profiles" on public.profiles;
drop policy if exists "Public full access reviews" on public.reviews;
drop policy if exists "Public full access store_settings" on public.store_settings;
drop policy if exists "Public full access settings" on public.store_settings;
drop policy if exists "Public full access coupons" on public.coupons;

-- 1. PRODUCTS (Public storefront read; Admin-only write)
drop policy if exists "Public read products" on public.products;
create policy "Public read products"
on public.products for select
using (true);

drop policy if exists "Admin manage products" on public.products;
create policy "Admin manage products"
on public.products for all
using (public.is_admin())
with check (public.is_admin());

-- 2. CATEGORIES (Public storefront read; Admin-only write)
drop policy if exists "Public read categories" on public.categories;
create policy "Public read categories"
on public.categories for select
using (true);

drop policy if exists "Admin manage categories" on public.categories;
create policy "Admin manage categories"
on public.categories for all
using (public.is_admin())
with check (public.is_admin());

-- 3. STORE SETTINGS (Public non-secret storefront config read; Admin-only write)
drop policy if exists "Public read store_settings" on public.store_settings;
create policy "Public read store_settings"
on public.store_settings for select
using (true);

drop policy if exists "Admin manage store_settings" on public.store_settings;
create policy "Admin manage store_settings"
on public.store_settings for all
using (public.is_admin())
with check (public.is_admin());

-- 4. COUPONS (Public read of active coupons; Admin-only write)
drop policy if exists "Public read coupons" on public.coupons;
create policy "Public read coupons"
on public.coupons for select
using (is_active = true or public.is_admin());

drop policy if exists "Admin manage coupons" on public.coupons;
create policy "Admin manage coupons"
on public.coupons for all
using (public.is_admin())
with check (public.is_admin());

-- 5. REVIEWS (Public read & customer review submission; Admin-only update/delete)
drop policy if exists "Public read reviews" on public.reviews;
create policy "Public read reviews"
on public.reviews for select
using (true);

drop policy if exists "Public submit reviews" on public.reviews;
create policy "Public submit reviews"
on public.reviews for insert
with check (rating between 1 and 5);

drop policy if exists "Admin update delete reviews" on public.reviews;
create policy "Admin update reviews"
on public.reviews for update
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "Admin delete reviews" on public.reviews;
create policy "Admin delete reviews"
on public.reviews for delete
using (public.is_admin());

-- 6. ORDERS (Checkout insert allowed as Pending; Owner & Admin read; Admin/Service-Role update)
drop policy if exists "Checkout create pending orders" on public.orders;
create policy "Checkout create pending orders"
on public.orders for insert
with check (
  public.is_admin()
  or (coalesce(payment_status, 'Pending') = 'Pending' and coalesce(payment_id, '') = '')
);

drop policy if exists "Owner or admin read orders" on public.orders;
create policy "Owner or admin read orders"
on public.orders for select
using (
  public.is_admin()
  or (
    auth.uid() is not null
    and lower(coalesce(customer_email, '')) = lower(coalesce(auth.jwt() ->> 'email', ''))
  )
);

drop policy if exists "Admin update orders" on public.orders;
create policy "Admin update orders"
on public.orders for update
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "Admin delete orders" on public.orders;
create policy "Admin delete orders"
on public.orders for delete
using (public.is_admin());

-- 7. PROFILES (Owner & Admin scoped)
drop policy if exists "Public create profile" on public.profiles;
create policy "Public create profile"
on public.profiles for insert
with check (
  public.is_admin()
  or auth.uid() is null
  or id = auth.uid()::text
  or lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
);

drop policy if exists "Owner or admin read profiles" on public.profiles;
create policy "Owner or admin read profiles"
on public.profiles for select
using (
  public.is_admin()
  or (
    auth.uid() is not null
    and (
      id = auth.uid()::text
      or lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
    )
  )
);

drop policy if exists "Owner or admin update profiles" on public.profiles;
create policy "Owner or admin update profiles"
on public.profiles for update
using (
  public.is_admin()
  or (
    auth.uid() is not null
    and (
      id = auth.uid()::text
      or lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
    )
  )
)
with check (
  public.is_admin()
  or (
    auth.uid() is not null
    and (
      id = auth.uid()::text
      or lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
    )
  )
);

drop policy if exists "Admin delete profiles" on public.profiles;
create policy "Admin delete profiles"
on public.profiles for delete
using (public.is_admin());

-- 8. STORAGE BUCKET (Public read; Admin-only upload/update/delete)
drop policy if exists "Public read product-images bucket" on storage.objects;
create policy "Public read product-images bucket"
on storage.objects for select
using (bucket_id = 'product-images');

drop policy if exists "Public upload product-images bucket" on storage.objects;
create policy "Admin upload product-images bucket"
on storage.objects for insert
with check (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "Public update product-images bucket" on storage.objects;
create policy "Admin update product-images bucket"
on storage.objects for update
using (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "Public delete product-images bucket" on storage.objects;
create policy "Admin delete product-images bucket"
on storage.objects for delete
using (bucket_id = 'product-images' and public.is_admin());

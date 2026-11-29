-- =============================================================================
-- AL AZHAR PERFUMES — CUSTOMER AUTH, PROFILES ADDRESSES, USER-LINKED ORDERS & PHONE RPC
-- Safe, non-destructive migration for existing live Supabase database.
-- =============================================================================

-- 1. Extend public.profiles with saved shipping address fields
alter table if exists public.profiles add column if not exists address text default '';
alter table if exists public.profiles add column if not exists landmark text default '';
alter table if exists public.profiles add column if not exists city text default '';
alter table if exists public.profiles add column if not exists state text default '';
alter table if exists public.profiles add column if not exists pincode text default '';
alter table if exists public.profiles add column if not exists updated_at timestamptz default now();

create index if not exists idx_profiles_phone on public.profiles (phone);

-- 2. Link public.orders to auth.users(id) via user_id
alter table if exists public.orders add column if not exists user_id uuid references auth.users(id) on delete set null;
create index if not exists idx_orders_user_id on public.orders (user_id);

-- 3. Secure RPC for resolving email from a 10-digit Indian mobile number at sign-in / password reset
-- Returns ONLY the matching email string without exposing profile rows to unauthenticated callers.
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

-- 4. Update RLS policies for profiles & orders (authenticated owner + admin)
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false);
$$;

alter table if exists public.profiles enable row level security;
alter table if exists public.orders enable row level security;

drop policy if exists "Public create profile" on public.profiles;
drop policy if exists "Owner or admin insert profiles" on public.profiles;
create policy "Owner or admin insert profiles"
on public.profiles for insert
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

drop policy if exists "Checkout create pending orders" on public.orders;
drop policy if exists "Authenticated create pending orders" on public.orders;
create policy "Authenticated create pending orders"
on public.orders for insert
with check (
  public.is_admin()
  or (
    auth.uid() is not null
    and user_id = auth.uid()
    and coalesce(payment_status, 'Pending') = 'Pending'
    and coalesce(payment_id, '') = ''
  )
);

drop policy if exists "Owner or admin read orders" on public.orders;
create policy "Owner or admin read orders"
on public.orders for select
using (
  public.is_admin()
  or (
    auth.uid() is not null
    and (
      user_id = auth.uid()
      or lower(coalesce(customer_email, '')) = lower(coalesce(auth.jwt() ->> 'email', ''))
    )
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

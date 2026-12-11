/*
# Recreate store schema (Scott Furniture)

1. New Tables
- `user_roles` (role assignment for admin checks: user_id + role)
- `invitations` (admin invite emails, seeded with the director's email)
- `products` (catalog: name, price, old_price, description, category, images, stock, featured)
- `store_orders` (customer orders: contact info, items jsonb, total, payment status/reference)
- `site_content` (single row 'site' holding banner JSON)
2. Functions
- `has_role(uuid, app_role)` SECURITY DEFINER helper for admin checks in policies.
3. Storage
- Create public bucket `product-images` so catalog photos are served directly
  from Supabase storage URLs without any server proxy or secret key.
4. Security
- Enable RLS on all tables with explicit per-verb policies:
  - products/site_content: public read; admin-only writes (via has_role).
  - store_orders: public insert (pending only); admin-only read/update/delete.
  - user_roles: users read own roles only.
- Grants for anon/authenticated/service_role limited to what the app uses.
- Storage: public read on product-images; admin-only upload/update/delete.
*/

create type public.app_role as enum ('admin', 'moderator', 'user');

create table if not exists public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  role app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
drop policy if exists "Users read own roles" on public.user_roles;
create policy "Users read own roles" on public.user_roles for select to authenticated using (user_id = (select auth.uid()));

create or replace function public.has_role(_user_id uuid, _role app_role)
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.user_roles where user_id = _user_id and role = _role) $$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

create table if not exists public.invitations (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  role app_role not null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);
grant all on public.invitations to service_role;
grant select on public.invitations to authenticated;
alter table public.invitations enable row level security;
drop policy if exists "Admins read invitations" on public.invitations;
create policy "Admins read invitations" on public.invitations for select to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
insert into public.invitations (email, role) values ('director@scottfurniture.co.ke', 'admin') on conflict do nothing;

create table if not exists public.products (
  id text primary key default gen_random_uuid()::text,
  name text not null,
  price integer,
  old_price integer,
  description text not null default '',
  category text not null,
  images text[] not null default '{}',
  stock_quantity integer not null default 10 check (stock_quantity >= 0),
  featured boolean not null default false,
  created_at timestamptz not null default now()
);
grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;
grant all on public.products to service_role;
alter table public.products enable row level security;
drop policy if exists "Anyone reads products" on public.products;
drop policy if exists "Signed-in read products" on public.products;
drop policy if exists "Admins insert products" on public.products;
drop policy if exists "Admins update products" on public.products;
drop policy if exists "Admins delete products" on public.products;
create policy "Anyone reads products" on public.products for select to anon using (true);
create policy "Signed-in read products" on public.products for select to authenticated using (true);
create policy "Admins insert products" on public.products for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update products" on public.products for update to authenticated using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete products" on public.products for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

create table if not exists public.store_orders (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  phone text not null,
  location text not null,
  items jsonb not null,
  total integer not null,
  payment_status text not null default 'Pending',
  payment_reference text,
  created_at timestamptz not null default now()
);
grant insert on public.store_orders to anon, authenticated;
grant select, update, delete on public.store_orders to authenticated;
grant all on public.store_orders to service_role;
alter table public.store_orders enable row level security;
drop policy if exists "Anyone submits orders" on public.store_orders;
drop policy if exists "Signed-in submit orders" on public.store_orders;
drop policy if exists "Admins read orders" on public.store_orders;
drop policy if exists "Admins update orders" on public.store_orders;
drop policy if exists "Admins delete orders" on public.store_orders;
create policy "Anyone submits orders" on public.store_orders for insert to anon with check (payment_status = 'Pending');
create policy "Signed-in submit orders" on public.store_orders for insert to authenticated with check (payment_status = 'Pending' or (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins read orders" on public.store_orders for select to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update orders" on public.store_orders for update to authenticated using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete orders" on public.store_orders for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
create index if not exists store_orders_created_idx on public.store_orders (created_at desc);

create table if not exists public.site_content (
  id text primary key,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
grant select on public.site_content to anon, authenticated;
grant insert, update on public.site_content to authenticated;
grant all on public.site_content to service_role;
alter table public.site_content enable row level security;
drop policy if exists "Anyone reads storefront content" on public.site_content;
drop policy if exists "Signed-in read site content" on public.site_content;
drop policy if exists "Admins insert site content" on public.site_content;
drop policy if exists "Admins update site content" on public.site_content;
create policy "Anyone reads storefront content" on public.site_content for select to anon using (id = 'site');
create policy "Signed-in read site content" on public.site_content for select to authenticated using (id = 'site' or (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins insert site content" on public.site_content for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update site content" on public.site_content for update to authenticated using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));

-- Public bucket so images are served straight from Supabase storage URLs.
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do update set public = true;

drop policy if exists "Public reads product images" on storage.objects;
create policy "Public reads product images" on storage.objects for select to anon, authenticated using (bucket_id = 'product-images');
drop policy if exists "Admins upload product images" on storage.objects;
create policy "Admins upload product images" on storage.objects for insert to authenticated with check (bucket_id = 'product-images' and (select public.has_role((select auth.uid()), 'admin')));
drop policy if exists "Admins update product images" on storage.objects;
create policy "Admins update product images" on storage.objects for update to authenticated using (bucket_id = 'product-images' and (select public.has_role((select auth.uid()), 'admin')));
drop policy if exists "Admins delete product images" on storage.objects;
create policy "Admins delete product images" on storage.objects for delete to authenticated using (bucket_id = 'product-images' and (select public.has_role((select auth.uid()), 'admin')));

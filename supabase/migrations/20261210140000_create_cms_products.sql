-- Shop Products CMS Table & RLS
-- Enables staff in /admin to add, modify, publish/unpublish, and delete products for /shop.

create table if not exists public.cms_products (
  id uuid primary key default gen_random_uuid(),
  handle text not null unique,
  title text not null check (length(trim(title)) > 0),
  description text not null default '',
  category text not null default 'Vocational Crafts',
  price numeric(10, 2) not null default 0 check (price >= 0),
  currency_code text not null default 'INR',
  sku text,
  available_for_sale boolean not null default true,
  images jsonb not null default '[]'::jsonb,
  variants jsonb not null default '[]'::jsonb,
  shopify_product_id text,
  sort_order int not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_cms_products_published_sort
  on public.cms_products (published, sort_order asc, created_at desc);

grant select on public.cms_products to anon;
grant select, insert, update, delete on public.cms_products to authenticated;
grant all on public.cms_products to service_role;

alter table public.cms_products enable row level security;

drop policy if exists "Public can read published cms_products" on public.cms_products;
create policy "Public can read published cms_products"
  on public.cms_products
  for select
  to anon, authenticated
  using (published = true);

drop policy if exists "Editors read all cms_products" on public.cms_products;
create policy "Editors read all cms_products"
  on public.cms_products
  for select
  to authenticated
  using (public.is_editor(auth.uid()));

drop policy if exists "Editors insert cms_products" on public.cms_products;
create policy "Editors insert cms_products"
  on public.cms_products
  for insert
  to authenticated
  with check (public.is_editor(auth.uid()));

drop policy if exists "Editors update cms_products" on public.cms_products;
create policy "Editors update cms_products"
  on public.cms_products
  for update
  to authenticated
  using (public.is_editor(auth.uid()))
  with check (public.is_editor(auth.uid()));

drop policy if exists "Editors delete cms_products" on public.cms_products;
create policy "Editors delete cms_products"
  on public.cms_products
  for delete
  to authenticated
  using (public.is_editor(auth.uid()));

drop trigger if exists cms_products_updated_at on public.cms_products;
create trigger cms_products_updated_at
  before update on public.cms_products
  for each row
  execute function public.set_updated_at();

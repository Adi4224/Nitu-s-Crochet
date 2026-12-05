-- =====================================================================
-- Nitu's Crochet — initial database schema
-- Run once in: Supabase dashboard → SQL Editor → New query → paste → Run
--
-- Sections:
--   1. Helper functions (updated_at, is_admin)
--   2. Tables + constraints + indexes
--   3. Row Level Security (RLS) policies  ← the real security boundary
--   4. Storage bucket for product photos
-- =====================================================================


-- ---------------------------------------------------------------------
-- 1. HELPERS
-- ---------------------------------------------------------------------

-- Keeps updated_at correct automatically on every UPDATE.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- A "private" schema is NOT exposed through Supabase's public API,
-- so nobody can call these functions directly over the internet.
create schema if not exists private;


-- ---------------------------------------------------------------------
-- 2. TABLES
-- ---------------------------------------------------------------------

-- ---- categories ------------------------------------------------------
create table public.categories (
  id            uuid primary key default gen_random_uuid(),
  name          text not null check (char_length(btrim(name)) between 1 and 80),
  slug          text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description   text not null default '' check (char_length(description) <= 500),
  display_order integer not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create trigger categories_set_updated_at
  before update on public.categories
  for each row execute function public.set_updated_at();


-- ---- products --------------------------------------------------------
create table public.products (
  id             uuid primary key default gen_random_uuid(),
  name           text not null check (char_length(btrim(name)) between 1 and 120),
  slug           text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description    text not null default '' check (char_length(description) <= 5000),
  -- numeric = exact decimal. Never use float for money (0.1 + 0.2 ≠ 0.3 in floats).
  price_bdt      numeric(10, 2) not null check (price_bdt >= 0),
  -- If a category is deleted, products are KEPT and become "uncategorised".
  category_id    uuid references public.categories (id) on delete set null,
  estimated_days integer not null check (estimated_days between 1 and 365),
  -- New products start hidden, so half-finished listings never go public by accident.
  is_visible     boolean not null default false,
  is_featured    boolean not null default false,
  -- Marks illustrative sample content that should be replaced with real work.
  is_placeholder boolean not null default false,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create index products_category_id_idx on public.products (category_id);
-- "Partial" indexes only include visible rows — exactly what the storefront queries.
create index products_visible_created_idx on public.products (created_at desc) where is_visible;
create index products_visible_featured_idx on public.products (created_at desc) where is_visible and is_featured;

create trigger products_set_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();


-- ---- product_images ---------------------------------------------------
create table public.product_images (
  id            uuid primary key default gen_random_uuid(),
  -- Deleting a product deletes its image ROWS. (The files in Storage are
  -- removed by the admin dashboard's delete action — Phase 3.)
  product_id    uuid not null references public.products (id) on delete cascade,
  image_url     text not null check (char_length(image_url) <= 2048),
  -- Path inside the Storage bucket. NULL for built-in placeholder illustrations.
  storage_path  text check (char_length(storage_path) <= 1024),
  alt_text      text not null default '' check (char_length(alt_text) <= 300),
  display_order integer not null default 0,
  created_at    timestamptz not null default now()
);

create index product_images_product_order_idx on public.product_images (product_id, display_order);


-- ---- admins -----------------------------------------------------------
-- Being logged in is NOT enough to manage the shop. A user must also be
-- listed here. Rows are added manually in the SQL Editor (see README).
create table public.admins (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null unique references auth.users (id) on delete cascade,
  role       text not null default 'owner' check (role in ('owner', 'admin')),
  created_at timestamptz not null default now()
);


-- ---- enquiries --------------------------------------------------------
-- The submission flow is built in Phase 4. The table is created now so the
-- schema is complete and its security rules are in place from day one.
create table public.enquiries (
  id                     uuid primary key default gen_random_uuid(),
  -- If the product is later deleted, the enquiry survives (product_id -> NULL)...
  product_id             uuid references public.products (id) on delete set null,
  -- ...and these snapshots still record what the customer asked about.
  product_name_snapshot  text not null check (char_length(product_name_snapshot) <= 120),
  product_price_snapshot numeric(10, 2) not null check (product_price_snapshot >= 0),
  customer_name          text not null check (char_length(btrim(customer_name)) between 1 and 100),
  -- Text, not a number: keeps "+880", leading zeros and formatting.
  phone                  text not null check (phone ~ '^\+?[0-9 ()-]{6,30}$'),
  email                  text check (email is null or (char_length(email) <= 254 and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$')),
  message                text check (message is null or char_length(message) <= 2000),
  status                 text not null default 'new'
                           check (status in ('new', 'contacted', 'accepted', 'declined', 'closed')),
  created_at             timestamptz not null default now(),
  updated_at             timestamptz not null default now()
);

create index enquiries_status_created_idx on public.enquiries (status, created_at desc);
create index enquiries_product_id_idx on public.enquiries (product_id);

create trigger enquiries_set_updated_at
  before update on public.enquiries
  for each row execute function public.set_updated_at();


-- ---- is_admin() -------------------------------------------------------
-- (Defined after the admins table, which it reads.)
-- "security definer" lets it read the admins table even though RLS hides
-- that table from ordinary users. It only ever answers true/false for the
-- CURRENT logged-in user.
create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admins where user_id = (select auth.uid())
  );
$$;

revoke all on function private.is_admin() from public;
grant usage on schema private to anon, authenticated;
grant execute on function private.is_admin() to anon, authenticated;


-- ---------------------------------------------------------------------
-- 3. ROW LEVEL SECURITY
--   With RLS enabled, a table returns NOTHING unless a policy allows it.
--   "anon" = visitors (not logged in). "authenticated" = logged-in users.
-- ---------------------------------------------------------------------

alter table public.categories     enable row level security;
alter table public.products       enable row level security;
alter table public.product_images enable row level security;
alter table public.admins         enable row level security;
alter table public.enquiries      enable row level security;

-- ---- categories: everyone reads, only admins write --------------------
create policy "Anyone can read categories"
  on public.categories for select
  to anon, authenticated
  using (true);

create policy "Admins can insert categories"
  on public.categories for insert to authenticated
  with check ((select private.is_admin()));

create policy "Admins can update categories"
  on public.categories for update to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "Admins can delete categories"
  on public.categories for delete to authenticated
  using ((select private.is_admin()));

-- ---- products: public sees VISIBLE only; admins see everything ---------
create policy "Public can read visible products; admins read all"
  on public.products for select
  to anon, authenticated
  using (is_visible or (select private.is_admin()));

create policy "Admins can insert products"
  on public.products for insert to authenticated
  with check ((select private.is_admin()));

create policy "Admins can update products"
  on public.products for update to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "Admins can delete products"
  on public.products for delete to authenticated
  using ((select private.is_admin()));

-- ---- product_images: readable only if the product is readable ----------
create policy "Read images of visible products; admins read all"
  on public.product_images for select
  to anon, authenticated
  using (
    exists (
      select 1 from public.products p
      where p.id = product_id
        and (p.is_visible or (select private.is_admin()))
    )
  );

create policy "Admins can insert product images"
  on public.product_images for insert to authenticated
  with check ((select private.is_admin()));

create policy "Admins can update product images"
  on public.product_images for update to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "Admins can delete product images"
  on public.product_images for delete to authenticated
  using ((select private.is_admin()));

-- ---- admins: a user may only check their OWN row; no writes via the API --
create policy "Users can see their own admin row"
  on public.admins for select to authenticated
  using (user_id = (select auth.uid()));

-- ---- enquiries: admins only. Visitors can neither read nor write. ------
-- (Phase 4 adds a validated server-side submission path.)
create policy "Admins can read enquiries"
  on public.enquiries for select to authenticated
  using ((select private.is_admin()));

create policy "Admins can update enquiries"
  on public.enquiries for update to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "Admins can delete enquiries"
  on public.enquiries for delete to authenticated
  using ((select private.is_admin()));

-- Defence in depth: also remove the table-level permissions visitors
-- would never need, so a future policy mistake can't expose data.
revoke all on public.enquiries from anon;
revoke all on public.admins from anon;
revoke insert, update, delete, truncate on public.categories, public.products, public.product_images from anon;


-- ---------------------------------------------------------------------
-- 4. STORAGE: product photos
--   A PUBLIC bucket: anyone with a photo's URL can view it (needed for the
--   website). Only admins can upload, replace or delete. Listing the
--   bucket's contents is admin-only.
-- ---------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'product-images',
  'product-images',
  true,
  5242880, -- 5 MB per file
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do nothing;

create policy "Admins can list product images"
  on storage.objects for select to authenticated
  using (bucket_id = 'product-images' and (select private.is_admin()));

create policy "Admins can upload product images"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'product-images' and (select private.is_admin()));

create policy "Admins can update product images"
  on storage.objects for update to authenticated
  using (bucket_id = 'product-images' and (select private.is_admin()))
  with check (bucket_id = 'product-images' and (select private.is_admin()));

create policy "Admins can delete product images"
  on storage.objects for delete to authenticated
  using (bucket_id = 'product-images' and (select private.is_admin()));

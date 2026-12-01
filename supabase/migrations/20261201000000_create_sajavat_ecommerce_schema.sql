-- Sajavat.shop E-Commerce Schema (with RLS enabled on all public tables)
-- Run this in Supabase Dashboard -> SQL Editor (project: teyvtmipltpfgxqdojik)

create table if not exists public.products (
  id text primary key,
  name text not null,
  sku text not null unique,
  category text not null,
  category_label text not null,
  price integer not null check (price >= 0),
  original_price integer check (original_price is null or original_price >= 0),
  material text not null default '',
  craft_heritage text not null default '',
  weight text not null default '',
  dimensions text not null default '',
  stock integer not null default 0 check (stock >= 0),
  featured boolean not null default false,
  bestseller boolean not null default false,
  highlight_category text,
  rating numeric(2,1) not null default 5.0 check (rating >= 0 and rating <= 5),
  reviews_count integer not null default 0 check (reviews_count >= 0),
  images jsonb not null default '{}'::jsonb,
  description text not null default '',
  specifications jsonb not null default '[]'::jsonb,
  pairings jsonb not null default '[]'::jsonb,
  finishes jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_products_category on public.products (category);
create index if not exists idx_products_featured on public.products (featured) where featured = true;
create index if not exists idx_products_bestseller on public.products (bestseller) where bestseller = true;

create table if not exists public.journal_articles (
  id text primary key,
  title text not null,
  subtitle text not null default '',
  slug text not null unique,
  category text not null,
  category_label text not null,
  read_time text not null default '5 min read',
  author text not null,
  author_title text not null default '',
  author_bio text not null default '',
  date_label text not null default '',
  published_iso_date timestamptz,
  modified_iso_date timestamptz,
  image text not null default '',
  lead_excerpt text not null default '',
  key_takeaways jsonb not null default '[]'::jsonb,
  content jsonb not null default '[]'::jsonb,
  tags jsonb not null default '[]'::jsonb,
  featured_product_ids jsonb not null default '[]'::jsonb,
  faqs jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_journal_category on public.journal_articles (category);

create table if not exists public.reviews (
  id text primary key,
  product_id text not null references public.products(id) on delete cascade,
  author text not null,
  city text not null default '',
  rating integer not null check (rating >= 1 and rating <= 5),
  title text not null default '',
  comment text not null,
  date_label text not null default '',
  verified_purchase boolean not null default false,
  finish_purchased text not null default '',
  helpful_count integer not null default 0 check (helpful_count >= 0),
  recommend boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists idx_reviews_product_id on public.reviews (product_id);

create table if not exists public.site_settings (
  id text primary key default 'default',
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.seo_config (
  id text primary key default 'default',
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.orders (
  id text primary key,
  order_number text not null unique,
  status text not null default 'pending',
  total_amount integer not null check (total_amount >= 0),
  customer jsonb not null default '{}'::jsonb,
  shipping jsonb not null default '{}'::jsonb,
  items jsonb not null default '[]'::jsonb,
  payment jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_orders_created_at on public.orders (created_at desc);

create table if not exists public.inquiries (
  id text primary key,
  name text not null,
  email text not null,
  phone text not null default '',
  subject text not null default '',
  message text not null,
  status text not null default 'new',
  created_at timestamptz not null default now()
);

create table if not exists public.newsletter_subscribers (
  email text primary key,
  created_at timestamptz not null default now()
);

create table if not exists public.coupons (
  code text primary key,
  discount_type text not null default 'percentage',
  discount_value integer not null check (discount_value >= 0),
  min_order_amount integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Enable Row-Level Security on ALL public tables
alter table public.products enable row level security;
alter table public.journal_articles enable row level security;
alter table public.reviews enable row level security;
alter table public.site_settings enable row level security;
alter table public.seo_config enable row level security;
alter table public.orders enable row level security;
alter table public.inquiries enable row level security;
alter table public.newsletter_subscribers enable row level security;
alter table public.coupons enable row level security;

-- Public read-only catalog & config policies (anon + authenticated)
drop policy if exists "Public can read products" on public.products;
create policy "Public can read products"
  on public.products for select
  to anon, authenticated
  using (true);

drop policy if exists "Public can read journal articles" on public.journal_articles;
create policy "Public can read journal articles"
  on public.journal_articles for select
  to anon, authenticated
  using (true);

drop policy if exists "Public can read reviews" on public.reviews;
create policy "Public can read reviews"
  on public.reviews for select
  to anon, authenticated
  using (true);

drop policy if exists "Public can read site settings" on public.site_settings;
create policy "Public can read site settings"
  on public.site_settings for select
  to anon, authenticated
  using (true);

drop policy if exists "Public can read seo config" on public.seo_config;
create policy "Public can read seo config"
  on public.seo_config for select
  to anon, authenticated
  using (true);

-- Allow public inquiry & newsletter submissions (with basic non-empty checks)
drop policy if exists "Public can submit inquiries" on public.inquiries;
create policy "Public can submit inquiries"
  on public.inquiries for insert
  to anon, authenticated
  with check (length(trim(email)) > 3 and length(trim(message)) > 0);

drop policy if exists "Public can subscribe to newsletter" on public.newsletter_subscribers;
create policy "Public can subscribe to newsletter"
  on public.newsletter_subscribers for insert
  to anon, authenticated
  with check (length(trim(email)) > 3);

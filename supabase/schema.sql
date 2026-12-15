-- ============================================================
-- Tucci Cyber Nation — Supabase schema
--
-- Every object is prefixed with `tcn_` so this store can live beside
-- other applications in the same Supabase project without collisions.
--
-- Safe to re-run:
--   * tables use CREATE TABLE IF NOT EXISTS, so existing rows are kept
--   * policies and triggers are dropped and recreated
--   * seed rows use ON CONFLICT (slug) DO NOTHING
-- There is no DROP TABLE, DROP COLUMN or other destructive migration.
--
-- If an earlier unprefixed version of this schema was applied, those
-- `profiles` / `products` / `purchases` / `waitlist` tables are left
-- untouched. This file neither reads nor modifies them; move any rows
-- you still need into the tcn_* tables yourself.
-- ============================================================

create extension if not exists pgcrypto;

-- ---------- tcn_profiles ----------
create table if not exists public.tcn_profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  display_name text,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now()
);

alter table public.tcn_profiles enable row level security;

-- Admin check. SECURITY DEFINER avoids recursive RLS on tcn_profiles.
create or replace function public.tcn_is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.tcn_profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

drop policy if exists "tcn_profiles: read own" on public.tcn_profiles;
create policy "tcn_profiles: read own"
  on public.tcn_profiles for select
  to authenticated
  using (id = auth.uid());

drop policy if exists "tcn_profiles: admin read all" on public.tcn_profiles;
create policy "tcn_profiles: admin read all"
  on public.tcn_profiles for select
  to authenticated
  using (public.tcn_is_admin());

drop policy if exists "tcn_profiles: update own display name" on public.tcn_profiles;
create policy "tcn_profiles: update own display name"
  on public.tcn_profiles for update
  to authenticated
  using (id = auth.uid())
  with check (id = auth.uid() and role = 'customer');

-- Create a profile for every new auth user. It coexists with any other
-- on_auth_user_created trigger another app may already have.
create or replace function public.tcn_handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.tcn_profiles (id, email)
  values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists tcn_on_auth_user_created on auth.users;
create trigger tcn_on_auth_user_created
  after insert on auth.users
  for each row execute function public.tcn_handle_new_user();

-- ---------- tcn_products ----------
create table if not exists public.tcn_products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  tagline text,
  description text,
  price_amount integer not null default 0 check (price_amount >= 0),
  currency text not null default 'UGX' check (currency in ('UGX', 'USD')),
  is_free boolean not null default false,
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  file_path text not null,
  cover_path text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists tcn_products_status_idx on public.tcn_products (status);

alter table public.tcn_products enable row level security;

drop policy if exists "tcn_products: public reads published" on public.tcn_products;
create policy "tcn_products: public reads published"
  on public.tcn_products for select
  to anon, authenticated
  using (status = 'published');

drop policy if exists "tcn_products: admin writes" on public.tcn_products;
create policy "tcn_products: admin writes"
  on public.tcn_products for all
  to authenticated
  using (public.tcn_is_admin())
  with check (public.tcn_is_admin());

-- ---------- tcn_purchases ----------
-- Rows are created and updated only by your payment webhook using the
-- server-side secret key. The browser never writes here.
create table if not exists public.tcn_purchases (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null,
  product_id uuid not null references public.tcn_products (id) on delete restrict,
  email text not null,
  status text not null default 'pending' check (status in ('pending', 'paid', 'refunded', 'failed')),
  provider text,
  provider_ref text,
  amount integer,
  currency text check (currency in ('UGX', 'USD')),
  created_at timestamptz not null default now(),
  paid_at timestamptz,
  constraint tcn_purchases_provider_reference_pair check (
    (provider is null and provider_ref is null)
    or (nullif(btrim(provider), '') is not null and nullif(btrim(provider_ref), '') is not null)
  ),
  constraint tcn_paid_purchase_requires_provider check (status <> 'paid' or provider is not null),
  constraint tcn_purchases_provider_ref_key unique (provider, provider_ref)
);

create index if not exists tcn_purchases_user_idx on public.tcn_purchases (user_id, status);
create index if not exists tcn_purchases_email_idx on public.tcn_purchases (lower(email));

alter table public.tcn_purchases enable row level security;

drop policy if exists "tcn_purchases: read own" on public.tcn_purchases;
create policy "tcn_purchases: read own"
  on public.tcn_purchases for select
  to authenticated
  using (user_id = auth.uid());

drop policy if exists "tcn_purchases: admin read all" on public.tcn_purchases;
create policy "tcn_purchases: admin read all"
  on public.tcn_purchases for select
  to authenticated
  using (public.tcn_is_admin());

-- No insert/update/delete policy: only the server-side secret key may write.

-- ---------- tcn_waitlist ----------
create table if not exists public.tcn_waitlist (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  source text,
  consent boolean not null check (consent = true),
  created_at timestamptz not null default now()
);

create unique index if not exists tcn_waitlist_email_key on public.tcn_waitlist (lower(email));

alter table public.tcn_waitlist enable row level security;

-- Anonymous visitors may add themselves only after explicitly opting in.
-- Add Turnstile or another rate limit before public marketing to deter spam.
drop policy if exists "tcn_waitlist: public insert" on public.tcn_waitlist;
create policy "tcn_waitlist: public insert"
  on public.tcn_waitlist for insert
  to anon, authenticated
  with check (consent = true);

drop policy if exists "tcn_waitlist: admin read" on public.tcn_waitlist;
create policy "tcn_waitlist: admin read"
  on public.tcn_waitlist for select
  to authenticated
  using (public.tcn_is_admin());

-- ---------- tcn_download_events ----------
create table if not exists public.tcn_download_events (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users (id) on delete set null,
  product_id uuid references public.tcn_products (id) on delete set null,
  created_at timestamptz not null default now()
);

alter table public.tcn_download_events enable row level security;

drop policy if exists "tcn_download_events: admin read" on public.tcn_download_events;
create policy "tcn_download_events: admin read"
  on public.tcn_download_events for select
  to authenticated
  using (public.tcn_is_admin());

-- Writes happen in the Edge Function with the server-side secret key.

-- ---------- updated_at ----------
create or replace function public.tcn_touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists tcn_products_touch_updated_at on public.tcn_products;
create trigger tcn_products_touch_updated_at
  before update on public.tcn_products
  for each row execute function public.tcn_touch_updated_at();

-- ============================================================
-- Storage buckets
--   tcn-products : private paid/free product files (signed URLs only)
--   tcn-covers   : public cover art, uploaded by admins
-- Safe to re-run: buckets use ON CONFLICT DO NOTHING and policies are
-- dropped/recreated. Policy names are tcn_-prefixed so they cannot clash
-- with another app's storage policies in a shared project.
-- ============================================================
insert into storage.buckets (id, name, public)
values ('tcn-products', 'tcn-products', false)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('tcn-covers', 'tcn-covers', true)
on conflict (id) do nothing;

-- Covers are public to read (they appear on the storefront).
drop policy if exists "tcn_covers: public read" on storage.objects;
create policy "tcn_covers: public read"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'tcn-covers');

-- Only admins may add, replace or remove covers and product files.
-- The Edge Function bypasses these policies with the secret key.
drop policy if exists "tcn_covers: admin manage" on storage.objects;
create policy "tcn_covers: admin manage"
  on storage.objects for all
  to authenticated
  using (bucket_id = 'tcn-covers' and public.tcn_is_admin())
  with check (bucket_id = 'tcn-covers' and public.tcn_is_admin());

drop policy if exists "tcn_product_files: admin manage" on storage.objects;
create policy "tcn_product_files: admin manage"
  on storage.objects for all
  to authenticated
  using (bucket_id = 'tcn-products' and public.tcn_is_admin())
  with check (bucket_id = 'tcn-products' and public.tcn_is_admin());

-- No anon policy on tcn-products: browsers never list or read it directly.
-- ============================================================
-- Seed catalogue (prices are PLACEHOLDERS — edit before launch).
-- file_path is the object key inside the private `tcn-products` bucket.
-- cover_path is a key in `tcn-covers`, an absolute URL, or a site-relative
-- path. The seeded values point at the bundled covers in public/media/ so a
-- fresh install looks right before anything is uploaded.
-- Re-running this block never overwrites edits or creates duplicates.
-- ============================================================
insert into public.tcn_products (slug, title, tagline, price_amount, currency, is_free, status, file_path, cover_path)
values
  ('creator-launch-kit', 'Creator Launch Kit', 'Everything you need to take one idea from notebook to public launch.', 45000, 'UGX', false, 'published', 'creator-launch-kit/creator-launch-kit.zip', './media/cover-launch-kit.png'),
  ('release-rollout-planner', 'Release Rollout Planner', 'A calm, week-by-week plan for releasing music without guessing.', 30000, 'UGX', false, 'published', 'release-rollout-planner/release-rollout-planner.zip', './media/cover-rollout-planner.png'),
  ('cyber-landing-pack', 'Cyber Landing Pack', 'Three single-file landing pages you can edit in a text editor.', 25000, 'UGX', false, 'published', 'cyber-landing-pack/cyber-landing-pack.zip', './media/cover-landing-pack.png'),
  ('client-proposal-pricing-kit', 'Client Proposal & Pricing Kit', 'Price clearly, send confident proposals, and get paid without awkward back-and-forth.', 35000, 'UGX', false, 'published', 'client-proposal-pricing-kit/client-proposal-pricing-kit.zip', './media/cover-proposal-pricing-kit.svg'),
  ('social-content-os', 'Social Content OS (30-Day)', 'A simple 30-day content system to post consistently and turn attention into sales.', 30000, 'UGX', false, 'published', 'social-content-os/social-content-os.zip', './media/cover-social-content-os.svg'),
  ('invoice-generator', 'Invoice Generator (Offline)', 'Make clean invoices and save them as PDF — no account, no internet needed.', 20000, 'UGX', false, 'published', 'invoice-generator/invoice-generator.zip', './media/cover-invoice-generator.svg'),
  ('independent-starter-checklist', 'Independent Starter Checklist', 'The free one-page checklist to get your first release out the door.', 0, 'UGX', true, 'published', 'independent-starter-checklist/independent-starter-checklist.html', './media/cover-starter-checklist.png')
on conflict (slug) do nothing;

-- Promote your own account after signing up once:
-- update public.tcn_profiles set role = 'admin' where email = 'you@example.com';

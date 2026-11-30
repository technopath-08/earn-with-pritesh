-- ============================================================================
-- Earn With Pritesh — Supabase PostgreSQL Schema, RLS Policies & Storage
-- Run this migration in the Supabase SQL Editor.
-- ============================================================================

create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. Tables
-- ----------------------------------------------------------------------------

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null,
  age text not null,
  city text not null,
  phone text not null,
  email text not null,
  profession text not null,
  reason text not null default '',
  status text not null default 'New' check (status in ('New', 'Contacted', 'Mentored', 'Archived')),
  notes text default ''
);

create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null,
  role text default 'Cohort Member',
  comment text not null,
  status text not null default 'Pending' check (status in ('Pending', 'Approved', 'Rejected'))
);

create table if not exists public.proof_screenshots (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  image_url text not null,
  storage_path text,
  caption text default ''
);

-- Helpful indexes for dashboard ordering & filtering
create index if not exists idx_leads_created_at on public.leads (created_at desc);
create index if not exists idx_leads_status on public.leads (status);
create index if not exists idx_testimonials_status_created on public.testimonials (status, created_at asc);

-- ----------------------------------------------------------------------------
-- 2. Row Level Security (RLS)
-- ----------------------------------------------------------------------------

alter table public.leads enable row level security;
alter table public.testimonials enable row level security;
alter table public.proof_screenshots enable row level security;

-- leads: anon & authenticated INSERT; authenticated full access
drop policy if exists "Anon can submit mentorship leads" on public.leads;
create policy "Anon can submit mentorship leads"
  on public.leads
  for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Authenticated can read leads" on public.leads;
create policy "Authenticated can read leads"
  on public.leads
  for select
  to authenticated
  using (true);

drop policy if exists "Authenticated can update leads" on public.leads;
create policy "Authenticated can update leads"
  on public.leads
  for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Authenticated can delete leads" on public.leads;
create policy "Authenticated can delete leads"
  on public.leads
  for delete
  to authenticated
  using (true);

-- testimonials: anon & authenticated INSERT (forced status = 'Pending') & SELECT Approved; authenticated full access
drop policy if exists "Anon can submit pending testimonials" on public.testimonials;
create policy "Anon can submit pending testimonials"
  on public.testimonials
  for insert
  to anon, authenticated
  with check (status = 'Pending');

drop policy if exists "Anon can read approved testimonials" on public.testimonials;
create policy "Anon can read approved testimonials"
  on public.testimonials
  for select
  to anon, authenticated
  using (status = 'Approved');

drop policy if exists "Authenticated can read all testimonials" on public.testimonials;
create policy "Authenticated can read all testimonials"
  on public.testimonials
  for select
  to authenticated
  using (true);

drop policy if exists "Authenticated can update testimonials" on public.testimonials;
create policy "Authenticated can update testimonials"
  on public.testimonials
  for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Authenticated can delete testimonials" on public.testimonials;
create policy "Authenticated can delete testimonials"
  on public.testimonials
  for delete
  to authenticated
  using (true);

-- proof_screenshots: public SELECT (anon & authenticated); authenticated INSERT/UPDATE/DELETE
drop policy if exists "Public can read proof screenshots" on public.proof_screenshots;
create policy "Public can read proof screenshots"
  on public.proof_screenshots
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Authenticated can insert proof screenshots" on public.proof_screenshots;
create policy "Authenticated can insert proof screenshots"
  on public.proof_screenshots
  for insert
  to authenticated
  with check (true);

drop policy if exists "Authenticated can update proof screenshots" on public.proof_screenshots;
create policy "Authenticated can update proof screenshots"
  on public.proof_screenshots
  for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Authenticated can delete proof screenshots" on public.proof_screenshots;
create policy "Authenticated can delete proof screenshots"
  on public.proof_screenshots
  for delete
  to authenticated
  using (true);

-- ----------------------------------------------------------------------------
-- 3. Supabase Storage Bucket & Policies (proof-screenshots)
-- ----------------------------------------------------------------------------

insert into storage.buckets (id, name, public)
values ('proof-screenshots', 'proof-screenshots', true)
on conflict (id) do update set public = true;

drop policy if exists "Public read proof screenshots bucket" on storage.objects;
create policy "Public read proof screenshots bucket"
  on storage.objects
  for select
  to public
  using (bucket_id = 'proof-screenshots');

drop policy if exists "Authenticated upload proof screenshots bucket" on storage.objects;
create policy "Authenticated upload proof screenshots bucket"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'proof-screenshots');

drop policy if exists "Authenticated update proof screenshots bucket" on storage.objects;
create policy "Authenticated update proof screenshots bucket"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'proof-screenshots')
  with check (bucket_id = 'proof-screenshots');

drop policy if exists "Authenticated delete proof screenshots bucket" on storage.objects;
create policy "Authenticated delete proof screenshots bucket"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'proof-screenshots');

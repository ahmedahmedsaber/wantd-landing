-- wantd early-access sign-ups
-- Run this once in Supabase → SQL Editor → New query.

create table if not exists public.signups (
  id            uuid primary key default gen_random_uuid(),
  created_at    timestamptz not null default now(),
  type          text not null check (type in ('candidate', 'employer')),
  name          text not null check (char_length(name) between 2 and 120),
  phone         text not null check (phone ~ '^01[0125][0-9]{8}$'),
  email         text check (email is null or char_length(email) <= 200),
  city          text check (char_length(city) <= 60),
  -- candidates
  role          text check (char_length(role) <= 60),
  employed      boolean,
  -- employers
  company       text check (char_length(company) <= 160),
  company_size  text check (char_length(company_size) <= 30),
  hiring_for    text check (char_length(hiring_for) <= 60),
  volume        text check (char_length(volume) <= 30),
  -- attribution
  lang          text check (lang in ('en', 'ar')),
  utm_source    text check (char_length(utm_source) <= 100),
  utm_medium    text check (char_length(utm_medium) <= 100),
  utm_campaign  text check (char_length(utm_campaign) <= 100),
  referrer      text check (char_length(referrer) <= 500)
);

-- One sign-up per phone number per side.
create unique index if not exists signups_type_phone_key on public.signups (type, phone);

-- Lock it down: the public page may only add rows, never read, change or delete them.
alter table public.signups enable row level security;

revoke all on public.signups from anon, authenticated;
grant insert on public.signups to anon;

drop policy if exists "Public can sign up" on public.signups;
create policy "Public can sign up"
  on public.signups
  for insert
  to anon
  with check (true);

-- Handy views for you (visible in the Table Editor / SQL editor only, not to the public).
create or replace view public.candidate_signups with (security_invoker = true) as
  select created_at, name, phone, email, city, role, employed, lang, utm_source, utm_campaign
  from public.signups where type = 'candidate' order by created_at desc;

create or replace view public.employer_signups with (security_invoker = true) as
  select created_at, company, name, email, phone, city, company_size, hiring_for, volume, lang, utm_source, utm_campaign
  from public.signups where type = 'employer' order by created_at desc;

revoke all on public.candidate_signups, public.employer_signups from anon, authenticated;

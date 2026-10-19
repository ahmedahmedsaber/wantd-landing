-- wantd early-access sign-ups
-- Run in Supabase → SQL Editor → New query. Safe to re-run: it upgrades an
-- existing table in place and never deletes sign-ups.

-- 1. Table -----------------------------------------------------------------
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

-- v2: referrals, CVs, Pro
alter table public.signups add column if not exists ref_code        text;
alter table public.signups add column if not exists referred_by     text;
alter table public.signups add column if not exists cv_path         text;
alter table public.signups add column if not exists pro_unlocked_at timestamptz;

update public.signups
   set ref_code = upper(substr(md5(random()::text || id::text), 1, 7))
 where ref_code is null;
alter table public.signups alter column ref_code set not null;

create unique index if not exists signups_type_phone_key on public.signups (type, phone);
create unique index if not exists signups_ref_code_key   on public.signups (ref_code);
create index        if not exists signups_referred_by_idx on public.signups (referred_by);

-- 2. Security ----------------------------------------------------------------
-- Sign-ups now go through the `signup` Edge Function (which uses the service
-- role). The public key gets no direct access to the table at all.
alter table public.signups enable row level security;
drop policy if exists "Public can sign up" on public.signups;
revoke all on public.signups from anon, authenticated;

-- 3. Referral counting --------------------------------------------------------
-- Counts distinct people (by phone) who joined with a code.
create or replace function public.referral_count(p_code text)
returns integer
language sql stable security definer
set search_path = public
as $$
  select count(distinct phone)::int from public.signups where referred_by = p_code;
$$;
revoke all on function public.referral_count(text) from public, anon, authenticated;
grant execute on function public.referral_count(text) to service_role;

-- 4. CV storage (private bucket, 5 MB, PDF/Word) -------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('cvs', 'cvs', false, 5242880, array[
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
])
on conflict (id) do update
  set public = false,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- 5. Views for you (Table Editor only; never exposed to the public) -------------
drop view if exists public.candidate_signups;
drop view if exists public.employer_signups;
drop view if exists public.referral_leaderboard;

create view public.candidate_signups with (security_invoker = true) as
  select s.created_at, s.name, s.phone, s.email, s.city, s.role, s.employed,
         s.cv_path, s.ref_code,
         (select count(distinct r.phone) from public.signups r where r.referred_by = s.ref_code) as referrals,
         s.pro_unlocked_at, s.referred_by, s.lang, s.utm_source, s.utm_campaign
  from public.signups s where s.type = 'candidate' order by s.created_at desc;

create view public.employer_signups with (security_invoker = true) as
  select s.created_at, s.company, s.name, s.email, s.phone, s.city, s.company_size, s.hiring_for, s.volume,
         s.ref_code,
         (select count(distinct r.phone) from public.signups r where r.referred_by = s.ref_code) as referrals,
         s.pro_unlocked_at, s.referred_by, s.lang, s.utm_source, s.utm_campaign
  from public.signups s where s.type = 'employer' order by s.created_at desc;

create view public.referral_leaderboard with (security_invoker = true) as
  select s.ref_code, s.type, coalesce(s.company, s.name) as who, s.email,
         count(distinct r.phone) as referrals, s.pro_unlocked_at
  from public.signups s
  join public.signups r on r.referred_by = s.ref_code
  group by s.ref_code, s.type, s.company, s.name, s.email, s.pro_unlocked_at
  order by referrals desc;

revoke all on public.candidate_signups, public.employer_signups, public.referral_leaderboard from anon, authenticated;

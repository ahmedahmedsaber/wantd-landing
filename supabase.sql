-- wantd: database for the landing page, referrals, analytics and admin dashboard.
-- Run in Supabase → SQL Editor → New query. Safe to re-run: it upgrades in
-- place and never deletes sign-ups.

-- =============================================================================
-- 1. Sign-ups
-- =============================================================================
create table if not exists public.signups (
  id            uuid primary key default gen_random_uuid(),
  created_at    timestamptz not null default now(),
  type          text not null check (type in ('candidate', 'employer')),
  name          text not null check (char_length(name) between 2 and 120),
  phone         text not null check (phone ~ '^01[0125][0-9]{8}$'),
  email         text check (email is null or char_length(email) <= 200),
  city          text check (char_length(city) <= 60),
  role          text check (char_length(role) <= 60),
  employed      boolean,
  company       text check (char_length(company) <= 160),
  company_size  text check (char_length(company_size) <= 30),
  hiring_for    text check (char_length(hiring_for) <= 60),
  volume        text check (char_length(volume) <= 30),
  lang          text check (lang in ('en', 'ar')),
  utm_source    text check (char_length(utm_source) <= 100),
  utm_medium    text check (char_length(utm_medium) <= 100),
  utm_campaign  text check (char_length(utm_campaign) <= 100),
  referrer      text check (char_length(referrer) <= 500)
);

alter table public.signups add column if not exists ref_code        text;
alter table public.signups add column if not exists referred_by     text;
alter table public.signups add column if not exists cv_path         text;   -- unused for now (CVs come later in the app)
alter table public.signups add column if not exists pro_unlocked_at timestamptz;
alter table public.signups add column if not exists me_token        text;   -- private "my invites" link
alter table public.signups add column if not exists visitor_id      uuid;
alter table public.signups add column if not exists last_resend_at  timestamptz;
alter table public.signups add column if not exists status          text not null default 'new';
alter table public.signups add column if not exists notes           text;
alter table public.signups add column if not exists current_salary  integer;
alter table public.signups add column if not exists open_abroad boolean not null default false;
alter table public.signups add column if not exists ip_hash         text;     -- salted SHA-256 of the sign-up IP, only for rate limiting  -- EGP / month, only for people who already have a job (private)

update public.signups set ref_code = upper(substr(md5(random()::text || id::text), 1, 7)) where ref_code is null;
update public.signups set me_token = md5(random()::text || clock_timestamp()::text || id::text) || md5(random()::text || id::text) where me_token is null;
alter table public.signups alter column ref_code set not null;
alter table public.signups alter column me_token set not null;

do $$ begin
  alter table public.signups add constraint signups_status_check check (status in ('new', 'contacted', 'onboarded', 'not_a_fit'));
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.signups add constraint signups_notes_check check (char_length(notes) <= 4000);
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.signups add constraint signups_current_salary_check check (current_salary is null or current_salary between 0 and 10000000);
exception when duplicate_object then null; end $$;

create unique index if not exists signups_type_phone_key   on public.signups (type, phone);
-- One person, one account: a phone number or email can only be used once, across both tabs.
create unique index if not exists signups_phone_key        on public.signups (phone);
create unique index if not exists signups_email_key        on public.signups (lower(email)) where email is not null;
create unique index if not exists signups_ref_code_key     on public.signups (ref_code);
create unique index if not exists signups_me_token_key     on public.signups (me_token);
create index        if not exists signups_referred_by_idx  on public.signups (referred_by);
create index        if not exists signups_ip_recent_idx  on public.signups (ip_hash, created_at);
create index        if not exists signups_email_idx        on public.signups (lower(email));

-- =============================================================================
-- 2. Analytics: visitors → sessions → events
-- =============================================================================
create table if not exists public.visitors (
  id                 uuid primary key,              -- random id kept in the visitor's browser
  first_seen         timestamptz not null default now(),
  last_seen          timestamptz not null default now(),
  country            text, country_code text, region text, city text,
  lat                double precision, lon double precision,
  device             text, os text, browser text, lang text,
  first_utm_source   text, first_utm_campaign text, first_referrer text,
  signup_id          uuid references public.signups(id) on delete set null
);

create table if not exists public.sessions (
  id            uuid primary key,
  visitor_id    uuid not null references public.visitors(id) on delete cascade,
  started_at    timestamptz not null default now(),
  last_seen_at  timestamptz not null default now(),
  pageviews     integer not null default 0,
  events        integer not null default 0,
  country       text, country_code text, region text, city text,
  lat           double precision, lon double precision,
  device        text, os text, browser text, lang text,
  mode          text,
  utm_source    text, utm_medium text, utm_campaign text,
  referrer      text, ref_code text, landing text,
  signed_up     boolean not null default false
);
create index if not exists sessions_last_seen_idx on public.sessions (last_seen_at desc);
create index if not exists sessions_started_idx   on public.sessions (started_at desc);
create index if not exists sessions_visitor_idx   on public.sessions (visitor_id);

create table if not exists public.events (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default now(),
  visitor_id  uuid references public.visitors(id) on delete cascade,
  session_id  uuid references public.sessions(id) on delete cascade,
  name        text not null check (char_length(name) <= 40),
  props       jsonb not null default '{}'::jsonb
);
create index if not exists events_created_idx on public.events (created_at desc);
create index if not exists events_name_idx    on public.events (name, created_at desc);
create index if not exists events_visitor_idx on public.events (visitor_id);

-- =============================================================================
-- 3. Admins + security
-- =============================================================================
create table if not exists public.admins (
  email     text primary key,
  added_at  timestamptz not null default now()
);
insert into public.admins (email) values ('ahmedjnr14@gmail.com') on conflict do nothing;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')));
$$;
revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- Public visitors (anon key) get nothing directly; the Edge Function uses the service role.
-- Signed-in admins get full read/write on everything.
do $$
declare t text;
begin
  foreach t in array array['signups', 'visitors', 'sessions', 'events', 'admins'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('drop policy if exists "Admins can do everything" on public.%I', t);
    execute format('create policy "Admins can do everything" on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin())', t);
  end loop;
end $$;
drop policy if exists "Public can sign up" on public.signups;

-- =============================================================================
-- 4. Referrals
-- =============================================================================
create or replace function public.referral_count(p_code text)
returns integer language sql stable security definer set search_path = public as $$
  select count(distinct phone)::int from public.signups where referred_by = p_code;
$$;
revoke all on function public.referral_count(text) from public, anon, authenticated;
grant execute on function public.referral_count(text) to service_role;

-- =============================================================================
-- 5. Admin dashboard queries
-- =============================================================================
create or replace function public.admin_overview(p_from timestamptz, p_to timestamptz)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare r jsonb;
begin
  if not public.is_admin() then raise exception 'not authorized' using errcode = '42501'; end if;

  with s as (select * from public.sessions where started_at >= p_from and started_at < p_to),
       e as (select * from public.events where created_at >= p_from and created_at < p_to),
       u as (select * from public.signups where created_at >= p_from and created_at < p_to)
  select jsonb_build_object(
    'visitors',      (select count(distinct visitor_id) from s),
    'new_visitors',  (select count(*) from public.visitors where first_seen >= p_from and first_seen < p_to),
    'sessions',      (select count(*) from s),
    'pageviews',     (select coalesce(sum(pageviews), 0) from s),
    'avg_seconds',   (select coalesce(round(avg(extract(epoch from last_seen_at - started_at))), 0) from s),
    'bounce_rate',   (select coalesce(round(100.0 * count(*) filter (where events <= 1) / nullif(count(*), 0), 1), 0) from s),
    'live',          (select count(*) from public.sessions where last_seen_at > now() - interval '45 seconds'),
    'signups',       (select count(*) from u),
    'signups_work',  (select count(*) from u where type = 'candidate'),
    'signups_hire',  (select count(*) from u where type = 'employer'),
    'referred',      (select count(*) from u where referred_by is not null),
    'pro_unlocked',  (select count(*) from public.signups where pro_unlocked_at >= p_from and pro_unlocked_at < p_to),
    'funnel', jsonb_build_object(
      'visitors',   (select count(distinct visitor_id) from s),
      'form_start', (select count(distinct visitor_id) from e where name = 'form_start'),
      'signup',     (select count(distinct visitor_id) from e where name = 'signup'),
      'share',      (select count(distinct visitor_id) from e where name = 'share')),
    'daily', (
      select coalesce(jsonb_agg(jsonb_build_object('day', d.day, 'visitors', d.visitors, 'work', d.work, 'hire', d.hire) order by d.day), '[]')
      from (
        select g::date as day,
          (select count(distinct visitor_id) from s where (s.started_at at time zone 'Africa/Cairo')::date = g::date) as visitors,
          (select count(*) from u where u.type = 'candidate' and (u.created_at at time zone 'Africa/Cairo')::date = g::date) as work,
          (select count(*) from u where u.type = 'employer'  and (u.created_at at time zone 'Africa/Cairo')::date = g::date) as hire
        from generate_series((p_from at time zone 'Africa/Cairo')::date, (least(p_to, now()) at time zone 'Africa/Cairo')::date, interval '1 day') g
      ) d),
    -- Hour by hour (Cairo time) for short ranges (today / last 3 days); null otherwise.
    'hourly', case when p_to - p_from <= interval '3 days 1 hour' then (
      select coalesce(jsonb_agg(jsonb_build_object('hour', to_char(hr.g, 'YYYY-MM-DD"T"HH24:00'), 'visitors', hr.visitors, 'work', hr.work, 'hire', hr.hire) order by hr.g), '[]')
      from (
        select g,
          (select count(distinct visitor_id) from s where date_trunc('hour', s.started_at at time zone 'Africa/Cairo') = g) as visitors,
          (select count(*) from u where u.type = 'candidate' and date_trunc('hour', u.created_at at time zone 'Africa/Cairo') = g) as work,
          (select count(*) from u where u.type = 'employer'  and date_trunc('hour', u.created_at at time zone 'Africa/Cairo') = g) as hire
        from generate_series(date_trunc('hour', p_from at time zone 'Africa/Cairo'), date_trunc('hour', least(p_to, now()) at time zone 'Africa/Cairo'), interval '1 hour') g
      ) hr) end,
    -- Time of day: which hours (0–23, Cairo time) bring visitors and sign-ups, across the whole range.
    'hours_of_day', (
      select jsonb_agg(jsonb_build_object('h', h,
        'visitors', (select count(distinct visitor_id) from s where extract(hour from s.started_at at time zone 'Africa/Cairo') = h),
        'visits',   (select count(*) from s where extract(hour from s.started_at at time zone 'Africa/Cairo') = h),
        'work',     (select count(*) from u where u.type = 'candidate' and extract(hour from u.created_at at time zone 'Africa/Cairo') = h),
        'hire',     (select count(*) from u where u.type = 'employer'  and extract(hour from u.created_at at time zone 'Africa/Cairo') = h),
        'shares',   (select count(*) from e where e.name = 'share' and extract(hour from e.created_at at time zone 'Africa/Cairo') = h)
      ) order by h) from generate_series(0, 23) h),
    -- Day of week (0 = Sunday), Cairo time.
    'weekdays', (
      select jsonb_agg(jsonb_build_object('d', d,
        'visitors', (select count(distinct visitor_id) from s where extract(dow from s.started_at at time zone 'Africa/Cairo') = d),
        'signups',  (select count(*) from u where extract(dow from u.created_at at time zone 'Africa/Cairo') = d)
      ) order by d) from generate_series(0, 6) d),
    'cities', (
      select coalesce(jsonb_agg(x order by x.visitors desc), '[]') from (
        select coalesce(city, 'Unknown') as label, country, count(distinct visitor_id) as visitors,
               count(*) filter (where signed_up) as signups
        from s group by city, country order by 3 desc limit 12) x),
    'countries', (
      select coalesce(jsonb_agg(x order by x.visitors desc), '[]') from (
        select coalesce(country, 'Unknown') as label, count(distinct visitor_id) as visitors
        from s group by country order by 2 desc limit 10) x),
    'sources', (
      select coalesce(jsonb_agg(x order by x.visitors desc), '[]') from (
        select coalesce(nullif(utm_source, ''), substring(referrer from '^https?://(?:www\.)?([^/:]+)'), 'Direct') as label,
               count(distinct visitor_id) as visitors, count(*) filter (where signed_up) as signups
        from s group by 1 order by 2 desc limit 10) x),
    'campaigns', (
      select coalesce(jsonb_agg(x order by x.visitors desc), '[]') from (
        select utm_campaign as label, count(distinct visitor_id) as visitors, count(*) filter (where signed_up) as signups
        from s where utm_campaign is not null and utm_campaign <> '' group by 1 order by 2 desc limit 10) x),
    'devices',  (select coalesce(jsonb_agg(x order by x.visitors desc), '[]') from (select coalesce(device, 'Unknown') as label, count(distinct visitor_id) as visitors from s group by 1) x),
    'browsers', (select coalesce(jsonb_agg(x order by x.visitors desc), '[]') from (select coalesce(browser, 'Unknown') as label, count(distinct visitor_id) as visitors from s group by 1 order by 2 desc limit 8) x),
    'langs',    (select coalesce(jsonb_agg(x order by x.visitors desc), '[]') from (select coalesce(lang, '?') as label, count(distinct visitor_id) as visitors from s group by 1) x),
    'modes',    (select coalesce(jsonb_agg(x order by x.count desc), '[]') from (select props ->> 'mode' as label, count(*) as count from e where name = 'mode_switch' group by 1) x),
    'shares',   (select coalesce(jsonb_agg(x order by x.count desc), '[]') from (select props ->> 'channel' as label, count(*) as count from e where name = 'share' group by 1) x),
    'sections', (select coalesce(jsonb_agg(x order by x.count desc), '[]') from (select props ->> 'id' as label, count(distinct visitor_id) as count from e where name = 'section_view' group by 1) x),
    'scroll',   (select coalesce(jsonb_agg(x order by (x.label)::int), '[]') from (select props ->> 'depth' as label, count(distinct visitor_id) as count from e where name = 'scroll' group by 1) x),
    'events',   (select coalesce(jsonb_agg(x order by x.count desc), '[]') from (select name as label, count(*) as count from e group by 1) x)
  ) into r;
  return r;
end $$;

create or replace function public.admin_geo(p_from timestamptz, p_to timestamptz)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'not authorized' using errcode = '42501'; end if;
  return (
    select coalesce(jsonb_agg(x), '[]') from (
      select round(lat::numeric, 2) as lat, round(lon::numeric, 2) as lon,
             coalesce(city, region, country, 'Unknown') as city, country,
             count(distinct visitor_id) as visitors,
             count(*) as sessions,
             count(*) filter (where signed_up) as signups,
             count(*) filter (where last_seen_at > now() - interval '45 seconds') as live
      from public.sessions
      where started_at >= p_from and started_at < p_to and lat is not null
      group by 1, 2, 3, 4
    ) x);
end $$;

-- Who invited whom, by place: inviter's city → friend's city (for the globe's arcs).
create or replace function public.admin_invite_arcs(p_from timestamptz, p_to timestamptz)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'not authorized' using errcode = '42501'; end if;
  return (
    select coalesce(jsonb_agg(x), '[]') from (
      select round(vs.lat::numeric, 2) as from_lat, round(vs.lon::numeric, 2) as from_lon, coalesce(vs.city, vs.country) as from_city,
             round(vr.lat::numeric, 2) as to_lat,   round(vr.lon::numeric, 2) as to_lon,   coalesce(vr.city, vr.country) as to_city,
             count(*) as invites
      from public.signups r
      join public.signups s  on s.ref_code = r.referred_by
      join public.visitors vr on vr.id = r.visitor_id
      join public.visitors vs on vs.id = s.visitor_id
      where r.created_at >= p_from and r.created_at < p_to and vr.lat is not null and vs.lat is not null
      group by 1, 2, 3, 4, 5, 6
    ) x);
end $$;

create or replace function public.admin_live()
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'not authorized' using errcode = '42501'; end if;
  return jsonb_build_object(
    'sessions', (
      select coalesce(jsonb_agg(x order by x.started_at desc), '[]') from (
        select s.id, s.visitor_id, s.started_at, s.last_seen_at, s.pageviews, s.events, s.city, s.country, s.lat, s.lon,
               s.device, s.os, s.browser, s.lang, s.mode, s.utm_source, s.referrer, s.ref_code, s.signed_up,
               (select name from public.events ev where ev.session_id = s.id and ev.name <> 'scroll' order by ev.created_at desc limit 1) as last_event,
               (select count(*) from public.sessions s2 where s2.visitor_id = s.visitor_id) > 1 as returning
        from public.sessions s where s.last_seen_at > now() - interval '45 seconds') x),
    'recent', (
      select coalesce(jsonb_agg(x order by x.created_at desc), '[]') from (
        select ev.created_at, ev.name, ev.props, ev.visitor_id, se.city, se.device
        from public.events ev left join public.sessions se on se.id = ev.session_id
        order by ev.created_at desc limit 40) x)
  );
end $$;

revoke all on function public.admin_overview(timestamptz, timestamptz), public.admin_geo(timestamptz, timestamptz), public.admin_invite_arcs(timestamptz, timestamptz), public.admin_live() from public, anon;
grant execute on function public.admin_overview(timestamptz, timestamptz), public.admin_geo(timestamptz, timestamptz), public.admin_invite_arcs(timestamptz, timestamptz), public.admin_live() to authenticated;

-- =============================================================================
-- 6. Convenience views (Table Editor; admins only)
-- =============================================================================
drop view if exists public.candidate_signups;
drop view if exists public.employer_signups;
drop view if exists public.referral_leaderboard;

create view public.candidate_signups with (security_invoker = true) as
  select s.created_at, s.name, s.phone, s.email, s.city, s.role, s.employed, s.current_salary, s.status, s.ref_code,
         (select count(distinct r.phone) from public.signups r where r.referred_by = s.ref_code) as referrals,
         s.pro_unlocked_at, s.referred_by, s.lang, s.utm_source, s.utm_campaign, s.notes
  from public.signups s where s.type = 'candidate' order by s.created_at desc;

create view public.employer_signups with (security_invoker = true) as
  select s.created_at, s.company, s.name, s.email, s.phone, s.city, s.company_size, s.hiring_for, s.volume, s.status, s.ref_code,
         (select count(distinct r.phone) from public.signups r where r.referred_by = s.ref_code) as referrals,
         s.pro_unlocked_at, s.referred_by, s.lang, s.utm_source, s.utm_campaign, s.notes
  from public.signups s where s.type = 'employer' order by s.created_at desc;

create view public.referral_leaderboard with (security_invoker = true) as
  select s.ref_code, s.type, coalesce(s.company, s.name) as who, s.email,
         count(distinct r.phone) as referrals, s.pro_unlocked_at
  from public.signups s join public.signups r on r.referred_by = s.ref_code
  group by s.ref_code, s.type, s.company, s.name, s.email, s.pro_unlocked_at
  order by referrals desc;

revoke all on public.candidate_signups, public.employer_signups, public.referral_leaderboard from anon;
grant select on public.candidate_signups, public.employer_signups, public.referral_leaderboard to authenticated;

-- =============================================================================
-- 7. Campaign links (admin "Links" tab)
-- =============================================================================
create table if not exists public.campaign_links (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  source      text not null check (char_length(source) between 1 and 60),
  medium      text check (char_length(medium) <= 60),
  campaign    text not null check (char_length(campaign) between 1 and 80),
  lang        text check (lang in ('en', 'ar')),
  mode        text check (mode in ('work', 'hire')),
  url         text not null,
  note        text check (char_length(note) <= 200)
);
alter table public.campaign_links enable row level security;
revoke all on public.campaign_links from anon;
grant select, insert, update, delete on public.campaign_links to authenticated;
drop policy if exists "Admins can do everything" on public.campaign_links;
create policy "Admins can do everything" on public.campaign_links for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- visitors / sign-ups per source + medium + campaign (all time)
create or replace function public.admin_link_stats()
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'not authorized' using errcode = '42501'; end if;
  return (select coalesce(jsonb_agg(x), '[]') from (
    select lower(coalesce(utm_source, '')) as source, lower(coalesce(utm_medium, '')) as medium, lower(coalesce(utm_campaign, '')) as campaign,
           count(distinct visitor_id) as visitors, count(*) filter (where signed_up) as signups, max(started_at) as last_visit
    from public.sessions where utm_source is not null or utm_campaign is not null
    group by 1, 2, 3) x);
end $$;
revoke all on function public.admin_link_stats() from public, anon;
grant execute on function public.admin_link_stats() to authenticated;

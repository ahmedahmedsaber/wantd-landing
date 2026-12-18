-- =============================================================================
-- Lil Kitchen loyalty cards (Semsem). Lives in the wantd Supabase project next to the wantd tables.
-- Run after supabase.sql, in the same SQL Editor. Safe to re-run. All tables are lk_* and only
-- people in lk_members can use them; wantd admins get no Lil Kitchen access unless added there.
-- =============================================================================

create table if not exists public.lk_members (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  name       text not null,
  login      text not null unique,          -- username (or email) they sign in with
  role       text not null check (role in ('admin', 'staff')),
  active     boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.lk_customers (
  id            uuid primary key default gen_random_uuid(),
  code          text not null unique,        -- in the card's QR, e.g. LK7Q2MPX
  name          text not null,
  phone         text unique,
  orders        integer not null default 0 check (orders >= 0),
  serial        text,                        -- WalletWallet serial number
  share_url     text,                        -- install page (Apple + Google)
  google_url    text,
  pass_ok       boolean not null default true,  -- false = last card update failed, retry from admin
  source        text not null default 'staff',  -- staff | join
  created_by    uuid,
  created_at    timestamptz not null default now(),
  last_visit_at timestamptz
);
create index if not exists lk_customers_created_idx on public.lk_customers (created_at desc);

create table if not exists public.lk_visits (
  id           bigint generated always as identity primary key,
  customer_id  uuid not null references public.lk_customers (id) on delete cascade,
  staff_id     uuid,
  staff_name   text,
  delta        integer not null default 1,
  orders_after integer not null,
  undone       boolean not null default false,
  note         text,
  created_at   timestamptz not null default now()
);
create index if not exists lk_visits_created_idx on public.lk_visits (created_at desc);
create index if not exists lk_visits_customer_idx on public.lk_visits (customer_id);

create table if not exists public.lk_settings (
  id         integer primary key default 1 check (id = 1),
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
insert into public.lk_settings (id) values (1) on conflict do nothing;

-- Role of the signed-in user: 'admin' | 'staff' | null.
create or replace function public.lk_role()
returns text language sql stable security definer set search_path = public as $$
  select role from public.lk_members where user_id = auth.uid() and active;
$$;
revoke all on function public.lk_role() from public, anon;
grant execute on function public.lk_role() to authenticated;

-- Admins read everything here; all writes go through the `lil` Edge Function (service role),
-- so the Wallet cards always stay in step with the database.
do $$
declare t text;
begin
  foreach t in array array['lk_members', 'lk_customers', 'lk_visits', 'lk_settings'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon', t);
    execute format('grant select on public.%I to authenticated', t);
    execute format('drop policy if exists "Lil admins read" on public.%I', t);
    execute format('create policy "Lil admins read" on public.%I for select to authenticated using (public.lk_role() = ''admin'')', t);
  end loop;
end $$;

-- Dashboard numbers (Cairo time).
create or replace function public.lk_stats()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  today timestamptz := date_trunc('day', now() at time zone 'Africa/Cairo') at time zone 'Africa/Cairo';
  r jsonb;
begin
  if public.lk_role() is distinct from 'admin' then raise exception 'not allowed'; end if;
  select jsonb_build_object(
    'customers',       (select count(*) from lk_customers),
    'customers_today', (select count(*) from lk_customers where created_at >= today),
    'customers_week',  (select count(*) from lk_customers where created_at >= today - interval '6 days'),
    'visits_today',    (select coalesce(sum(delta), 0) from lk_visits where not undone and created_at >= today),
    'visits_week',     (select coalesce(sum(delta), 0) from lk_visits where not undone and created_at >= today - interval '6 days'),
    'visits_all',      (select coalesce(sum(delta), 0) from lk_visits where not undone),
    'returning',       (select count(*) from lk_customers where orders >= 2),
    'by_orders',       (select coalesce(jsonb_object_agg(o, n), '{}'::jsonb) from (select orders as o, count(*) as n from lk_customers group by orders) x),
    'by_day',          (select coalesce(jsonb_agg(jsonb_build_object('d', d, 'v', v) order by d), '[]'::jsonb) from (
                          select to_char(created_at at time zone 'Africa/Cairo', 'YYYY-MM-DD') as d, sum(delta) as v
                          from lk_visits where not undone and created_at >= today - interval '29 days' group by 1) y),
    'by_staff',        (select coalesce(jsonb_agg(jsonb_build_object('name', s, 'v', v) order by v desc), '[]'::jsonb) from (
                          select coalesce(staff_name, '?') as s, sum(delta) as v
                          from lk_visits where not undone and created_at >= today - interval '6 days' group by 1) z),
    'pass_failed',     (select count(*) from lk_customers where not pass_ok)
  ) into r;
  return r;
end $$;
revoke all on function public.lk_stats() from public, anon;
grant execute on function public.lk_stats() to authenticated;

-- +1 visit in one statement, so two cashiers scanning together never lose a visit.
create or replace function public.lk_add_visit(p_id uuid, p_staff uuid, p_staff_name text)
returns integer language plpgsql security definer set search_path = public as $$
declare n integer;
begin
  update lk_customers set orders = orders + 1, last_visit_at = now() where id = p_id returning orders into n;
  if n is null then raise exception 'not found'; end if;
  insert into lk_visits (customer_id, staff_id, staff_name, delta, orders_after) values (p_id, p_staff, p_staff_name, 1, n);
  return n;
end $$;
revoke all on function public.lk_add_visit(uuid, uuid, text) from public, anon, authenticated;

-- =============================================================================
-- FIRST ADMIN (run once, after adding yourself in Authentication → Users → Add user,
-- with "Auto confirm" ticked). Change the email, then run only these lines:
--
--   insert into public.lk_members (user_id, name, login, role)
--   select id, 'Ahmed (Stampet)', lower(email), 'admin' from auth.users
--   where lower(email) = lower('YOUR-EMAIL-HERE')
--   on conflict (user_id) do update set role = 'admin', active = true;
--
-- Everyone else (Lil Kitchen owner, cashiers) is added from the admin page.
-- =============================================================================

-- =============================================================================
-- Lil Kitchen · part 2: menu, what people order, item rewards, dashboard, Foodics.
-- Run once in the SQL Editor after schema.sql. Safe to re-run.
-- =============================================================================

-- Menu items (typed in the admin, or synced from Foodics).
create table if not exists public.lk_menu (
  id         uuid primary key default gen_random_uuid(),
  name       text not null check (char_length(name) between 1 and 80),
  category   text not null default 'Other',
  price      numeric(10,2),
  active     boolean not null default true,
  sort       integer not null default 0,
  foodics_id text unique,
  created_at timestamptz not null default now()
);

-- More detail on each order.
alter table public.lk_visits add column if not exists amount numeric(10,2);          -- bill total (EGP)
alter table public.lk_visits add column if not exists source text not null default 'scan';  -- scan | foodics | admin
alter table public.lk_visits add column if not exists ext_id text;                    -- Foodics order id
alter table public.lk_visits add column if not exists branch text;
alter table public.lk_visits add column if not exists bonus  integer not null default 0;  -- extra progress from item rewards
create unique index if not exists lk_visits_ext_idx on public.lk_visits (ext_id) where ext_id is not null;

-- What was in each order.
create table if not exists public.lk_visit_items (
  id          bigint generated always as identity primary key,
  visit_id    bigint not null references public.lk_visits (id) on delete cascade,
  customer_id uuid not null references public.lk_customers (id) on delete cascade,
  menu_id     uuid references public.lk_menu (id) on delete set null,
  name        text not null,
  qty         integer not null default 1 check (qty > 0),
  price       numeric(10,2),
  created_at  timestamptz not null default now()
);
create index if not exists lk_visit_items_customer_idx on public.lk_visit_items (customer_id);
create index if not exists lk_visit_items_menu_idx on public.lk_visit_items (menu_id);
create index if not exists lk_visit_items_visit_idx on public.lk_visit_items (visit_id);

-- One-time item challenges a customer has completed ("try 5 different sandwiches").
create table if not exists public.lk_rule_done (
  customer_id uuid not null references public.lk_customers (id) on delete cascade,
  rule_id     text not null,
  visit_id    bigint references public.lk_visits (id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (customer_id, rule_id)
);

-- Every Foodics order (card holder or not), so the dashboard can show the card's share of sales.
create table if not exists public.lk_pos_orders (
  ext_id      text primary key,
  total       numeric(10,2),
  branch      text,
  customer_id uuid references public.lk_customers (id) on delete set null,
  status      integer,
  created_at  timestamptz not null default now()
);
create index if not exists lk_pos_orders_created_idx on public.lk_pos_orders (created_at desc);

-- Foodics connection (token is secret: no policy, only the Edge Function can read it).
create table if not exists public.lk_foodics (
  id            integer primary key default 1 check (id = 1),
  token         text,
  business_ref  text,
  business_name text,
  state         text,
  webhook_key   text not null default replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''),
  connected_at  timestamptz,
  last_event_at timestamptz,
  last_sync_at  timestamptz
);
insert into public.lk_foodics (id) values (1) on conflict do nothing;
alter table public.lk_foodics enable row level security;
revoke all on public.lk_foodics from anon, authenticated;

do $$
declare t text;
begin
  foreach t in array array['lk_menu', 'lk_visit_items', 'lk_rule_done', 'lk_pos_orders'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon', t);
    execute format('grant select on public.%I to authenticated', t);
    execute format('drop policy if exists "Lil admins read" on public.%I', t);
    execute format('create policy "Lil admins read" on public.%I for select to authenticated using (public.lk_role() = ''admin'')', t);
  end loop;
end $$;
-- Staff need the menu to tick what was ordered.
drop policy if exists "Lil staff read menu" on public.lk_menu;
create policy "Lil staff read menu" on public.lk_menu for select to authenticated using (public.lk_role() is not null);

-- Add an order with items, amount and bonus in one statement.
create or replace function public.lk_add_visit2(
  p_id uuid, p_staff uuid, p_staff_name text, p_delta integer, p_bonus integer,
  p_amount numeric, p_source text, p_ext text, p_branch text, p_items jsonb, p_note text
) returns jsonb language plpgsql security definer set search_path = public as $$
declare n integer; v bigint;
begin
  update lk_customers set orders = orders + p_delta, last_visit_at = now() where id = p_id returning orders into n;
  if n is null then raise exception 'not found'; end if;
  insert into lk_visits (customer_id, staff_id, staff_name, delta, orders_after, amount, source, ext_id, branch, bonus, note)
  values (p_id, p_staff, p_staff_name, p_delta, n, p_amount, coalesce(p_source, 'scan'), p_ext, p_branch, coalesce(p_bonus, 0), p_note)
  returning id into v;
  insert into lk_visit_items (visit_id, customer_id, menu_id, name, qty, price)
  select v, p_id, nullif(i->>'menu_id', '')::uuid, i->>'name', greatest(1, coalesce((i->>'qty')::int, 1)), nullif(i->>'price', '')::numeric
  from jsonb_array_elements(coalesce(p_items, '[]'::jsonb)) i
  where coalesce(i->>'name', '') <> '';
  return jsonb_build_object('orders', n, 'visit_id', v);
end $$;
revoke all on function public.lk_add_visit2(uuid, uuid, text, integer, integer, numeric, text, text, text, jsonb, text) from public, anon, authenticated;

-- Dashboard numbers for the last p_days days (Cairo time), with the period before for comparison.
create or replace function public.lk_dash(p_days integer)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  d      integer := greatest(1, least(coalesce(p_days, 30), 365));
  today  timestamptz := date_trunc('day', now() at time zone 'Africa/Cairo') at time zone 'Africa/Cairo';
  t0     timestamptz := today - make_interval(days => d - 1);
  p0     timestamptz := t0 - make_interval(days => d);
  r jsonb;
begin
  if public.lk_role() is distinct from 'admin' then raise exception 'not allowed'; end if;
  with v as (
    select * from lk_visits where not undone and source <> 'admin' and created_at >= p0
  ), cur as (select * from v where created_at >= t0), prev as (select * from v where created_at < t0),
  k as (
    select
      (select count(*) from cur) as orders,
      (select count(*) from prev) as orders_prev,
      (select coalesce(sum(amount), 0) from cur) as revenue,
      (select coalesce(sum(amount), 0) from prev) as revenue_prev,
      (select round(avg(amount), 0) from cur where amount is not null) as ticket,
      (select round(avg(amount), 0) from prev where amount is not null) as ticket_prev,
      (select count(distinct customer_id) from cur) as active,
      (select count(distinct customer_id) from prev) as active_prev,
      (select count(*) from lk_customers where created_at >= t0) as new_customers,
      (select count(*) from lk_customers where created_at >= p0 and created_at < t0) as new_prev,
      (select count(*) from (select customer_id from lk_visits where not undone and source <> 'admin' group by customer_id having count(*) >= 2) x
        where customer_id in (select customer_id from cur)) as returning_active,
      (select count(*) from lk_customers) as customers,
      (select count(*) from lk_customers where orders >= 2) as returning_all,
      (select count(*) from lk_visits where not undone and source <> 'admin') as orders_all,
      (select coalesce(sum(amount), 0) from lk_visits where not undone and source <> 'admin') as revenue_all,
      (select count(*) from cur where amount is not null) as orders_with_amount,
      (select count(*) from lk_pos_orders where created_at >= t0 and status = 4) as pos_orders,
      (select coalesce(sum(total), 0) from lk_pos_orders where created_at >= t0 and status = 4) as pos_revenue,
      (select coalesce(sum(total), 0) from lk_pos_orders where created_at >= t0 and status = 4 and customer_id is not null) as pos_card_revenue
  )
  select jsonb_build_object(
    'days', d, 'from', t0,
    'k', (select to_jsonb(k) from k),
    'by_day', (select coalesce(jsonb_agg(jsonb_build_object('d', dd, 'orders', o, 'revenue', rv, 'new', nw) order by dd), '[]'::jsonb) from (
        select to_char(g, 'YYYY-MM-DD') as dd,
          (select count(*) from cur where (created_at at time zone 'Africa/Cairo')::date = g::date) as o,
          (select coalesce(sum(amount), 0) from cur where (created_at at time zone 'Africa/Cairo')::date = g::date) as rv,
          (select count(*) from lk_customers where (created_at at time zone 'Africa/Cairo')::date = g::date) as nw
        from generate_series((t0 at time zone 'Africa/Cairo')::date, (today at time zone 'Africa/Cairo')::date, interval '1 day') g) z),
    'by_hour', (select coalesce(jsonb_object_agg(h, n), '{}'::jsonb) from (
        select extract(hour from created_at at time zone 'Africa/Cairo')::int as h, count(*) as n from cur group by 1) z),
    'top_items', (select coalesce(jsonb_agg(x order by x.qty desc), '[]'::jsonb) from (
        select i.name, sum(i.qty) as qty, sum(i.qty * coalesce(i.price, 0)) as revenue, count(distinct i.customer_id) as buyers,
          round(100.0 * count(distinct i.customer_id) filter (where c.orders >= 2) / nullif(count(distinct i.customer_id), 0)) as repeat_pct
        from lk_visit_items i join lk_visits vv on vv.id = i.visit_id and not vv.undone join lk_customers c on c.id = i.customer_id
        where i.created_at >= t0 group by i.name order by sum(i.qty) desc limit 12) x),
    'by_staff', (select coalesce(jsonb_agg(jsonb_build_object('name', s, 'orders', o, 'revenue', rv) order by o desc), '[]'::jsonb) from (
        select coalesce(staff_name, source) as s, count(*) as o, coalesce(sum(amount), 0) as rv from cur group by 1) z),
    'by_branch', (select coalesce(jsonb_agg(jsonb_build_object('name', b, 'orders', o) order by o desc), '[]'::jsonb) from (
        select branch as b, count(*) as o from cur where branch is not null group by 1) z),
    'by_orders', (select coalesce(jsonb_object_agg(o, n), '{}'::jsonb) from (select orders as o, count(*) as n from lk_customers group by orders) x),
    'pass_failed', (select count(*) from lk_customers where not pass_ok)
  ) into r;
  return r;
end $$;
revoke all on function public.lk_dash(integer) from public, anon;
grant execute on function public.lk_dash(integer) to authenticated;

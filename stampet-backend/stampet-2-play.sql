-- =============================================================================
-- Stampet · play update: branches, friend invites, daily feeding, level-up ranks.
-- Run AFTER stampet.sql, in the Supabase SQL Editor. Safe to re-run.
-- =============================================================================

-- Branches of a brand (a visit can say where it happened).
create table if not exists public.st_branches (
  id         uuid primary key default gen_random_uuid(),
  brand_id   uuid not null references public.st_brands (id) on delete cascade,
  name       text not null check (char_length(name) between 1 and 60),
  active     boolean not null default true,
  sort       integer not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists st_branches_brand_idx on public.st_branches (brand_id);
alter table public.st_visits add column if not exists branch_id uuid references public.st_branches (id) on delete set null;

-- Friend invites and daily feeding.
alter table public.st_customers add column if not exists referred_by   uuid references public.st_customers (id) on delete set null;
alter table public.st_customers add column if not exists referral_paid boolean not null default false;
alter table public.st_customers add column if not exists feed_last     date;
alter table public.st_customers add column if not exists feed_streak   integer not null default 0;
alter table public.st_customers add column if not exists feed_best     integer not null default 0;
alter table public.st_customers add column if not exists hearts        integer not null default 0;
create index if not exists st_customers_ref_idx on public.st_customers (referred_by);

-- When each customer first reached each level (for "first 10 to reach…" badges).
create table if not exists public.st_level_ups (
  customer_id uuid not null references public.st_customers (id) on delete cascade,
  brand_id    uuid not null references public.st_brands (id) on delete cascade,
  level       integer not null,
  reached_at  timestamptz not null default now(),
  primary key (customer_id, level)
);
create index if not exists st_level_ups_rank_idx on public.st_level_ups (brand_id, level, reached_at);

do $$
declare t text;
begin
  foreach t in array array['st_branches','st_level_ups'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon', t);
    execute format('grant select on public.%I to authenticated', t);
  end loop;
end $$;
drop policy if exists "st read branches" on public.st_branches;
create policy "st read branches" on public.st_branches for select to authenticated using (public.st_role(brand_id) is not null);
drop policy if exists "st admins read" on public.st_level_ups;
create policy "st admins read" on public.st_level_ups for select to authenticated using (public.st_role(brand_id) in ('owner','admin'));

-- Fill in level-up times for customers who already have visits (from their visit history).
insert into public.st_level_ups (customer_id, brand_id, level, reached_at)
select c.id, c.brand_id, l.ord::int,
  coalesce((select min(v.created_at) from (
      select created_at, sum(delta) over (order by created_at, id) as cum
      from public.st_visits where customer_id = c.id and not undone) v
    where v.cum >= (l.lv->>'at')::int), c.last_visit_at, c.created_at)
from public.st_customers c
join public.st_brands b on b.id = c.brand_id
cross join lateral jsonb_array_elements(coalesce(b.settings->'levels', '[]'::jsonb)) with ordinality as l(lv, ord)
where c.orders >= (l.lv->>'at')::int
on conflict do nothing;

-- Dashboard: friend invites and branches. Bonus visits from invites don't count as visits.
create or replace function public.st_dash(p_brand uuid, p_days integer)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  d     integer := greatest(1, least(coalesce(p_days, 30), 365));
  today timestamptz := date_trunc('day', now() at time zone 'Africa/Cairo') at time zone 'Africa/Cairo';
  t0    timestamptz := today - make_interval(days => d - 1);
  p0    timestamptz := t0 - make_interval(days => d);
  r jsonb;
begin
  if public.st_role(p_brand) not in ('owner','admin') then raise exception 'not allowed'; end if;
  with v as (select * from st_visits where brand_id = p_brand and not undone and source not in ('admin','referral') and created_at >= p0),
  cur as (select * from v where created_at >= t0), prev as (select * from v where created_at < t0),
  k as (
    select
      (select count(*) from cur) as orders, (select count(*) from prev) as orders_prev,
      (select coalesce(sum(amount), 0) from cur) as revenue, (select coalesce(sum(amount), 0) from prev) as revenue_prev,
      (select round(avg(amount), 0) from cur where amount is not null) as ticket,
      (select round(avg(amount), 0) from prev where amount is not null) as ticket_prev,
      (select count(distinct customer_id) from cur) as active, (select count(distinct customer_id) from prev) as active_prev,
      (select count(*) from st_customers where brand_id = p_brand and created_at >= t0) as new_customers,
      (select count(*) from st_customers where brand_id = p_brand and created_at >= p0 and created_at < t0) as new_prev,
      (select count(*) from (select customer_id from st_visits where brand_id = p_brand and not undone and source not in ('admin','referral') group by customer_id having count(*) >= 2) x
        where customer_id in (select customer_id from cur)) as returning_active,
      (select count(*) from st_customers where brand_id = p_brand) as customers,
      (select count(*) from st_customers where brand_id = p_brand and orders >= 2) as returning_all,
      (select count(*) from st_visits where brand_id = p_brand and not undone and source not in ('admin','referral')) as orders_all,
      (select coalesce(sum(amount), 0) from st_visits where brand_id = p_brand and not undone and source not in ('admin','referral')) as revenue_all,
      (select count(*) from cur where amount is not null) as orders_with_amount,
      (select count(*) from st_redeems where brand_id = p_brand and created_at >= t0) as redeems,
      (select count(*) from st_customers where brand_id = p_brand and pin_set) as pages_opened,
      (select count(*) from st_customers where brand_id = p_brand and referred_by is not null and created_at >= t0) as invited,
      (select count(*) from st_customers where brand_id = p_brand and referral_paid and created_at >= t0) as invited_came,
      (select count(*) from st_customers where brand_id = p_brand and feed_last >= (today at time zone 'Africa/Cairo')::date - 1) as fed_recently
  )
  select jsonb_build_object(
    'days', d, 'from', t0, 'k', (select to_jsonb(k) from k),
    'by_day', (select coalesce(jsonb_agg(jsonb_build_object('d', dd, 'orders', o, 'revenue', rv, 'new', nw) order by dd), '[]'::jsonb) from (
        select to_char(g, 'YYYY-MM-DD') as dd,
          (select count(*) from cur where (created_at at time zone 'Africa/Cairo')::date = g::date) as o,
          (select coalesce(sum(amount), 0) from cur where (created_at at time zone 'Africa/Cairo')::date = g::date) as rv,
          (select count(*) from st_customers where brand_id = p_brand and (created_at at time zone 'Africa/Cairo')::date = g::date) as nw
        from generate_series((t0 at time zone 'Africa/Cairo')::date, (today at time zone 'Africa/Cairo')::date, interval '1 day') g) z),
    'by_hour', (select coalesce(jsonb_object_agg(h, n), '{}'::jsonb) from (
        select extract(hour from created_at at time zone 'Africa/Cairo')::int as h, count(*) as n from cur group by 1) z),
    'top_items', (select coalesce(jsonb_agg(x order by x.qty desc), '[]'::jsonb) from (
        select i.name, sum(i.qty) as qty, sum(i.qty * coalesce(i.price, 0)) as revenue, count(distinct i.customer_id) as buyers,
          round(100.0 * count(distinct i.customer_id) filter (where c.orders >= 2) / nullif(count(distinct i.customer_id), 0)) as repeat_pct
        from st_visit_items i join st_visits vv on vv.id = i.visit_id and not vv.undone join st_customers c on c.id = i.customer_id
        where i.brand_id = p_brand and i.created_at >= t0 group by i.name order by sum(i.qty) desc limit 12) x),
    'by_staff', (select coalesce(jsonb_agg(jsonb_build_object('name', s, 'orders', o, 'revenue', rv) order by o desc), '[]'::jsonb) from (
        select coalesce(staff_name, source) as s, count(*) as o, coalesce(sum(amount), 0) as rv from cur group by 1) z),
    'by_branch', (select coalesce(jsonb_agg(jsonb_build_object('name', s, 'orders', o, 'revenue', rv) order by o desc), '[]'::jsonb) from (
        select coalesce(br.name, 'No branch') as s, count(*) as o, coalesce(sum(cur.amount), 0) as rv
        from cur left join st_branches br on br.id = cur.branch_id group by 1) z),
    'by_orders', (select coalesce(jsonb_object_agg(o, n), '{}'::jsonb) from (select orders as o, count(*) as n from st_customers where brand_id = p_brand group by orders) x),
    'pass_failed', (select count(*) from st_customers where brand_id = p_brand and not pass_ok)
  ) into r;
  return r;
end $$;
revoke all on function public.st_dash(uuid, integer) from public, anon;
grant execute on function public.st_dash(uuid, integer) to authenticated;

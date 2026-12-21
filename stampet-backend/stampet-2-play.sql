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

-- ---------------------------------------------------------------- demo brand: Shello's (Lil' Shello the burger)
insert into public.st_brands (slug, name, color, color2, char_name, demo, settings)
values ('shellos', 'Shello’s', '#AA3E31', '#28527E', 'Lil’ Shello', true, jsonb_build_object(
  'org_name', 'Shello’s', 'cooldown_min', 30, 'join_open', true, 'ask_items', 'optional', 'rules', '[]'::jsonb, 'referral_bonus', 2,
  'instagram', '', 'order_url', 'https://www.talabat.com/egypt/restaurant/746618/shellos-madinaty--green-belt', 'hotline', '',
  'how', 'Every visit adds a layer to Lil’ Shello, from a ball of dough to the Super Shello’s Bomb. Every new phase opens a real treat.',
  'welcome', 'Lil’ Shello is here! Show this card at the counter and watch your burger stack up.',
  'strips', jsonb_build_object('mode', 'level', 'count', 10),
  'levels', jsonb_build_array(
    jsonb_build_object('at', 1,  'name', 'Dough Ball',         'place', 'I get baked',            'secret', 'Welcome dip',      'order', 'A free dip of your choice.',              'msg', 'A ball of dough with big dreams. Welcome!',            'back', 'Still proofing. Give it time. Greatness rises.'),
    jsonb_build_object('at', 4,  'name', 'Brioche Bun',        'place', 'I get my first patty',   'secret', 'OG fries',         'order', 'Free OG fries.',                          'msg', 'Baked golden! Free OG fries unlocked.',               'back', 'Lil’ Shello checked the oven every 30 seconds. Nobody told him that slows it down.'),
    jsonb_build_object('at', 8,  'name', 'Smashed',            'place', 'I get cheesy',           'secret', 'Mini pancakes',    'order', 'Free mini pancakes.',                     'msg', 'First smash! Mini pancakes unlocked.',                'back', 'Smashed flat on the griddle. Called it a spa day.'),
    jsonb_build_object('at', 13, 'name', 'Cheesy',             'place', 'I become the OG hit',    'secret', 'Cheese fries',     'order', 'Free cheese fries.',                      'msg', 'Cheese on! Cheese fries unlocked.',                   'back', 'He wears the paper hat everywhere now. Even to sleep.'),
    jsonb_build_object('at', 19, 'name', 'OG Hit',             'place', 'I go double',            'secret', 'OG hit',           'order', 'A free OG hit single.',                   'msg', 'Ketchup, mustard, pickles. The OG hit is yours.',      'back', 'The classic. The one everybody orders first. Now you.'),
    jsonb_build_object('at', 26, 'name', 'Double Trouble',     'place', 'I go mushroom mad',      'secret', 'Truffle fries',    'order', 'Free truffle fries.',                     'msg', 'Two patties and red shades. Truffle fries unlocked.', 'back', 'Two patties. Twice the swagger. Same tiny feet.'),
    jsonb_build_object('at', 34, 'name', 'Mushroom Madness',   'place', 'I hit the smokehouse',   'secret', 'Chicken n chill',  'order', 'A free Chicken n chill.',                 'msg', 'Mushroom madness! Chicken n chill unlocked.',         'back', 'He wears a mushroom as a hat. Nobody has the heart to tell him.'),
    jsonb_build_object('at', 43, 'name', 'Smokey Honey',       'place', 'I join the truffle club','secret', 'Hot n spice pops', 'order', 'Free Hot n spice pops.',                  'msg', 'Smokey honey drip! Hot n spice pops unlocked.',       'back', 'Honey on his head. Sticky situation. Worth it.'),
    jsonb_build_object('at', 53, 'name', 'Truffle Trouble',    'place', 'I become the Bomb',      'secret', 'Truffle trouble',  'order', 'A free Truffle trouble double.',          'msg', 'Top hat and monocle. Truffle trouble double unlocked.', 'back', 'Members only. You are a member.'),
    jsonb_build_object('at', 65, 'name', 'Super Shello’s Bomb','place', 'the Super Shello’s Bomb','secret', 'Movie night',      'order', 'A free Movie night bundle.',              'msg', 'SUPER SHELLO’S BOMB. Golden bun, crown and cape. You made a legend.', 'back', 'From a ball of dough to a legend. You were here for every layer.')
  )))
on conflict (slug) do nothing;

do $$
declare b uuid;
begin
  select id into b from st_brands where slug = 'shellos';
  if b is null or exists (select 1 from st_menu where brand_id = b) then return; end if;
  insert into st_menu (brand_id, name, category, sort) values
    (b, 'OG hit', 'Burgers', 1), (b, 'Double trouble', 'Burgers', 2), (b, 'Mushroom madness', 'Burgers', 3),
    (b, 'Smokey honey', 'Burgers', 4), (b, 'Truffle trouble double', 'Burgers', 5), (b, 'Super Shello’s bomb', 'Burgers', 6),
    (b, 'Chicken n chill', 'Chicken', 7), (b, 'Hot n spice pops', 'Chicken', 8),
    (b, 'OG fries', 'Sides', 9), (b, 'Cheese fries', 'Sides', 10), (b, 'Truffle fries', 'Sides', 11),
    (b, 'Mini pancakes', 'Sweets', 12);
end $$;

-- ---------------------------------------------------------------- the customer's own Wallet picture (dressed-up look)
alter table public.st_customers add column if not exists strip_url text;
alter table public.st_customers add column if not exists strip_level integer;
alter table public.st_customers add column if not exists strip_at timestamptz;
do $$
begin
  if to_regclass('storage.buckets') is not null then
    insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    values ('st-strips', 'st-strips', true, 1500000, array['image/png'])
    on conflict (id) do nothing;
  end if;
end $$;

-- ---------------------------------------------------------------- demo brand: Common Burgers (the Common guy)
insert into public.st_brands (slug, name, color, color2, char_name, demo, settings)
values ('common', 'Common Burgers', '#1B4DF5', '#10121F', 'Common', true, jsonb_build_object(
  'org_name', 'Common Burgers', 'cooldown_min', 30, 'join_open', true, 'ask_items', 'optional', 'rules', '[]'::jsonb, 'referral_bonus', 2,
  'instagram', '', 'order_url', '', 'hotline', '',
  'how', 'Everyone starts common. Every order levels you up, from Common to Legendary, and every level opens something on the secret menu.',
  'welcome', 'Everyone starts Common. Show this card when you order and watch him level up.',
  'strips', jsonb_build_object('mode', 'level', 'count', 5),
  'levels', jsonb_build_array(
    jsonb_build_object('at', 1,  'name', 'Common',        'place', 'I’m Not So Common',  'secret', 'The Extra Slice', 'order', 'Free extra cheese, if you know to ask.',    'msg', 'We’re open. I’m still smaller than the burger.',            'back', 'Everyone starts common. Nobody has to stay that way.'),
    jsonb_build_object('at', 3,  'name', 'Not So Common', 'place', 'I’m Rare',           'secret', 'Hidden Sauce',    'order', 'A sauce that isn’t on any menu.',            'msg', 'I can lift it now! Your secret sauce is open.',             'back', 'He practised lifting it every night. Don’t tell anyone it’s heavy.'),
    jsonb_build_object('at', 6,  'name', 'Rare',          'place', 'I’m Epic',           'secret', 'The Rare One',    'order', 'A burger only card holders can order.',      'msg', 'I’m Rare now. I ride the burger. Come see the secret.',     'back', 'Rare. Like a good steak. Like this card.'),
    jsonb_build_object('at', 10, 'name', 'Epic',          'place', 'I’m Legendary',      'secret', 'The Epic Patty',  'order', 'One more patty, on the house.',              'msg', 'I’m bigger than the city now. Your secret patty is open.', 'back', 'Suit on. City under his feet. Still eats with his hands.'),
    jsonb_build_object('at', 15, 'name', 'Legendary',     'place', 'Legendary',          'secret', 'Name a Burger',   'order', 'Your name on the menu.',                     'msg', 'The world looks small from up here. Thank you.',          'back', 'Nobody stays common. You proved it.')
  )))
on conflict (slug) do nothing;

do $$
declare b uuid;
begin
  select id into b from st_brands where slug = 'common';
  if b is null or exists (select 1 from st_menu where brand_id = b) then return; end if;
  insert into st_menu (brand_id, name, category, sort) values
    (b, 'The Common Burger', 'Burgers', 1), (b, 'Not So Common Burger', 'Burgers', 2),
    (b, 'Mushroom Burger', 'Burgers', 3), (b, 'Philly Cheese Burger', 'Burgers', 4);
end $$;

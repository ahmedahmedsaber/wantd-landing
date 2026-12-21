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

-- ---------------------------------------------------------------- demo brands made from the proposals (generated)
insert into public.st_brands (slug, name, color, color2, char_name, demo, settings)
values ('fatis', 'Fati’s', '#DB3A71', '#4E1029', 'Dodo', true, jsonb_build_object(
  'org_name', 'Fati’s', 'cooldown_min', 30, 'join_open', true, 'ask_items', 'optional', 'rules', '[]'::jsonb, 'referral_bonus', 2,
  'instagram', '', 'order_url', '', 'hotline', '',
  'how', 'Every visit helps Dodo grow, from Dough Ball to Al Ostora. Every new level opens a real treat.',
  'welcome', 'Dodo is here! Show this card at the counter and watch Dodo grow.',
  'strips', jsonb_build_object('mode', 'level', 'count', 10),
  'levels', jsonb_build_array(
    jsonb_build_object('at', 1, 'name', 'Dough Ball', 'place', 'I become Puffy', 'secret', 'Mini donut', 'order', 'A free mini donut.', 'msg', 'Hi! I’m Dodo. Mini donut is waiting for you.', 'back', 'Mixed in a home kitchen'),
    jsonb_build_object('at', 7, 'name', 'Puffy', 'place', 'I become Fresh Fried', 'secret', 'Classic Glazed Donut', 'order', 'Free Classic Glazed Donut.', 'msg', 'Puffy! Classic Glazed Donut is waiting for you.', 'back', 'Proofed, soft and rising'),
    jsonb_build_object('at', 17, 'name', 'Fresh Fried', 'place', 'I become Classic Glazed', 'secret', 'Americano', 'order', 'Free Americano.', 'msg', 'Fresh Fried! Americano is waiting for you.', 'back', 'Golden, and now with a hole'),
    jsonb_build_object('at', 27, 'name', 'Classic Glazed', 'place', 'I become Pink Sprinkle', 'secret', 'Chocolate Crunch Donut', 'order', 'Free Chocolate Crunch Donut.', 'msg', 'Classic Glazed! Chocolate Crunch Donut is waiting for you.', 'back', 'First coat of shine'),
    jsonb_build_object('at', 38, 'name', 'Pink Sprinkle', 'place', 'I become Lotus Loaded', 'secret', 'Chocolate Chip Cookie', 'order', 'Free Chocolate Chip Cookie.', 'msg', 'Pink Sprinkle! Chocolate Chip Cookie is waiting for you.', 'back', 'Gets the pink and the box'),
    jsonb_build_object('at', 53, 'name', 'Lotus Loaded', 'place', 'I become The Plus-One', 'secret', 'Iced PNK Spanish Latte', 'order', 'Free Iced PNK Spanish Latte.', 'msg', 'Lotus Loaded! Iced PNK Spanish Latte is waiting for you.', 'back', 'Drizzled, crumbed and stacked'),
    jsonb_build_object('at', 69, 'name', 'The Plus-One', 'place', 'I become The Baker', 'secret', 'Lotus Overdose Donut', 'order', 'Free Lotus Overdose Donut.', 'msg', 'The Plus-One! Lotus Overdose Donut is waiting for you.', 'back', 'Shades on, P&K in hand'),
    jsonb_build_object('at', 89, 'name', 'The Baker', 'place', 'I become Birthday Star', 'secret', 'Faticado', 'order', 'Free Faticado.', 'msg', 'The Baker! Faticado is waiting for you.', 'back', 'Chef hat, apron and whisk'),
    jsonb_build_object('at', 110, 'name', 'Birthday Star', 'place', 'I become Al Ostora', 'secret', 'Share Box of 8 Minis', 'order', 'Free Share Box of 8 Minis.', 'msg', 'Birthday Star! Share Box of 8 Minis is waiting for you.', 'back', 'Party hat and a balloon'),
    jsonb_build_object('at', 136, 'name', 'Al Ostora', 'place', 'the top level', 'secret', 'Top Picks Bundle', 'order', 'Free Top Picks Bundle.', 'msg', 'Al Ostora! Top Picks Bundle is waiting for you.', 'back', 'Golden, crowned, the legend')
  )))
on conflict (slug) do nothing;
insert into public.st_brands (slug, name, color, color2, char_name, demo, settings)
values ('fourbeans', '4 Beans', '#113E39', '#2A1D17', 'Bunn', true, jsonb_build_object(
  'org_name', '4 Beans', 'cooldown_min', 30, 'join_open', true, 'ask_items', 'optional', 'rules', '[]'::jsonb, 'referral_bonus', 2,
  'instagram', '', 'order_url', '', 'hotline', '',
  'how', 'Every visit helps Bunn grow, from The Cherry to The Fourth Bean. Every new level opens a real treat.',
  'welcome', 'Bunn is here! Show this card at the counter and watch Bunn grow.',
  'strips', jsonb_build_object('mode', 'level', 'count', 10),
  'levels', jsonb_build_array(
    jsonb_build_object('at', 1, 'name', 'The Cherry', 'place', 'I become Green Bean', 'secret', 'Extra shot or syrup', 'order', 'A free extra shot or syrup.', 'msg', 'Hi! I’m Bunn. Extra shot or syrup is waiting for you.', 'back', 'Every bean starts on a tree'),
    jsonb_build_object('at', 7, 'name', 'Green Bean', 'place', 'I become Light Roast', 'secret', 'Original Cookie', 'order', 'Free Original Cookie.', 'msg', 'Green Bean! Original Cookie is waiting for you.', 'back', 'Raw, curious, sprouting'),
    jsonb_build_object('at', 17, 'name', 'Light Roast', 'place', 'I become Espresso', 'secret', 'Americano', 'order', 'Free Americano.', 'msg', 'Light Roast! Americano is waiting for you.', 'back', 'First crack, first pop'),
    jsonb_build_object('at', 27, 'name', 'Espresso', 'place', 'I become Latte Artist', 'secret', 'Cappuccino', 'order', 'Free Cappuccino.', 'msg', 'Espresso! Cappuccino is waiting for you.', 'back', 'A double shot in hand'),
    jsonb_build_object('at', 38, 'name', 'Latte Artist', 'place', 'I become Frappe Chill', 'secret', 'Mix Cheese Croissant', 'order', 'Free Mix Cheese Croissant.', 'msg', 'Latte Artist! Mix Cheese Croissant is waiting for you.', 'back', 'Gets the green apron'),
    jsonb_build_object('at', 53, 'name', 'Frappe Chill', 'place', 'I become Origin Hunter', 'secret', 'Spanish Latte', 'order', 'Free Spanish Latte.', 'msg', 'Frappe Chill! Spanish Latte is waiting for you.', 'back', 'Shades on, iced and whipped'),
    jsonb_build_object('at', 69, 'name', 'Origin Hunter', 'place', 'I become Wi-Fi Regular', 'secret', 'Tiramisu', 'order', 'Free Tiramisu.', 'msg', 'Origin Hunter! Tiramisu is waiting for you.', 'back', 'V60 in hand, Uganda to Brazil'),
    jsonb_build_object('at', 89, 'name', 'Wi-Fi Regular', 'place', 'I become Workshop Host', 'secret', 'Pistachio Dream', 'order', 'Free Pistachio Dream.', 'msg', 'Wi-Fi Regular! Pistachio Dream is waiting for you.', 'back', 'Laptop, headphones, beanie'),
    jsonb_build_object('at', 110, 'name', 'Workshop Host', 'place', 'I become The Fourth Bean', 'secret', 'Drink & Dessert offer', 'order', 'Free Drink & Dessert offer.', 'msg', 'Workshop Host! Drink & Dessert offer is waiting for you.', 'back', 'Beret, brush and palette'),
    jsonb_build_object('at', 136, 'name', 'The Fourth Bean', 'place', 'the top level', 'secret', 'Blend Beans (250 g)', 'order', 'Free Blend Beans (250 g).', 'msg', 'The Fourth Bean! Blend Beans (250 g) is waiting for you.', 'back', 'Golden, crowned, in your green')
  )))
on conflict (slug) do nothing;
insert into public.st_brands (slug, name, color, color2, char_name, demo, settings)
values ('cilantro', 'Cilantro', '#141414', '#141414', 'Cee', true, jsonb_build_object(
  'org_name', 'Cilantro', 'cooldown_min', 30, 'join_open', true, 'ask_items', 'optional', 'rules', '[]'::jsonb, 'referral_bonus', 2,
  'instagram', '', 'order_url', '', 'hotline', '',
  'how', 'Every visit helps Cee grow, from Green Bean to The Big C. Every new level opens a real treat.',
  'welcome', 'Cee is here! Show this card at the counter and watch Cee grow.',
  'strips', jsonb_build_object('mode', 'level', 'count', 10),
  'levels', jsonb_build_array(
    jsonb_build_object('at', 1, 'name', 'Green Bean', 'place', 'I become Roasted', 'secret', 'Flavour shot', 'order', 'A free flavour shot.', 'msg', 'Hi! I’m Cee. Flavour shot is waiting for you.', 'back', 'A raw green bean with a sprout'),
    jsonb_build_object('at', 6, 'name', 'Roasted', 'place', 'I become Junior Barista', 'secret', 'Espresso', 'order', 'Free espresso.', 'msg', 'Roasted! Espresso is waiting for you.', 'back', 'Roasted brown and steaming'),
    jsonb_build_object('at', 11, 'name', 'Junior Barista', 'place', 'I become Barista', 'secret', 'Cookie', 'order', 'Free cookie.', 'msg', 'Junior Barista! Cookie is waiting for you.', 'back', 'Gets the yellow cap and a first espresso'),
    jsonb_build_object('at', 17, 'name', 'Barista', 'place', 'I become Latte Artist', 'secret', 'Cappuccino', 'order', 'Free cappuccino.', 'msg', 'Barista! Cappuccino is waiting for you.', 'back', 'Earns the black apron, makes a cappuccino'),
    jsonb_build_object('at', 27, 'name', 'Latte Artist', 'place', 'I become Frappe Maker', 'secret', 'Latte', 'order', 'Free latte.', 'msg', 'Latte Artist! Latte is waiting for you.', 'back', 'Pours a heart into a tall latte'),
    jsonb_build_object('at', 37, 'name', 'Frappe Maker', 'place', 'I become Cookie Baker', 'secret', 'Frappe', 'order', 'Free frappe.', 'msg', 'Frappe Maker! Frappe is waiting for you.', 'back', 'Blends the Cilantro frappe'),
    jsonb_build_object('at', 47, 'name', 'Cookie Baker', 'place', 'I become Head Roaster', 'secret', 'Cookie + coffee', 'order', 'Free cookie + coffee.', 'msg', 'Cookie Baker! Cookie + coffee is waiting for you.', 'back', 'Bakes the chocolate cookie'),
    jsonb_build_object('at', 58, 'name', 'Head Roaster', 'place', 'I become Store Captain', 'secret', 'Frappe for two', 'order', 'Free frappe for two.', 'msg', 'Head Roaster! Frappe for two is waiting for you.', 'back', 'Roasts the house blend'),
    jsonb_build_object('at', 73, 'name', 'Store Captain', 'place', 'I become The Big C', 'secret', 'Doodle glass cup', 'order', 'Doodle glass cup.', 'msg', 'Store Captain! Doodle glass cup is waiting for you.', 'back', 'Yellow sweatshirt, headset, tablet'),
    jsonb_build_object('at', 88, 'name', 'The Big C', 'place', 'the top level', 'secret', 'Bag of coffee beans', 'order', 'Bag of coffee beans.', 'msg', 'The Big C! Bag of coffee beans is waiting for you.', 'back', 'A golden bean with a crown')
  )))
on conflict (slug) do nothing;
insert into public.st_brands (slug, name, color, color2, char_name, demo, settings)
values ('crepe2000', 'Crepe 2000', '#1F2F5E', '#1F2F5E', 'Kreebo', true, jsonb_build_object(
  'org_name', 'Crepe 2000', 'cooldown_min', 30, 'join_open', true, 'ask_items', 'optional', 'rules', '[]'::jsonb, 'referral_bonus', 2,
  'instagram', '', 'order_url', '', 'hotline', '',
  'how', 'Every visit helps Kreebo grow, from The Batter to Crepe 2000. Every new level opens a real treat.',
  'welcome', 'Kreebo is here! Show this card at the counter and watch Kreebo grow.',
  'strips', jsonb_build_object('mode', 'level', 'count', 10),
  'levels', jsonb_build_array(
    jsonb_build_object('at', 1, 'name', 'The Batter', 'place', 'I become First Flip', 'secret', 'Extra topping', 'order', 'Free extra topping.', 'msg', 'Hi! I’m Kreebo. Extra topping is waiting for you.', 'back', 'Every legend starts runny'),
    jsonb_build_object('at', 7, 'name', 'First Flip', 'place', 'I become Rookie Roll', 'secret', 'Fries', 'order', 'Free Fries.', 'msg', 'First Flip! Fries is waiting for you.', 'back', 'Hits the pan for the first time'),
    jsonb_build_object('at', 17, 'name', 'Rookie Roll', 'place', 'I become Crispy', 'secret', 'Cheese Fries', 'order', 'Free Cheese Fries.', 'msg', 'Rookie Roll! Cheese Fries is waiting for you.', 'back', 'Gets the aqua cone and a flip phone'),
    jsonb_build_object('at', 27, 'name', 'Crispy', 'place', 'I become Nashville', 'secret', 'Fries Crepe Roll', 'order', 'Free Fries Crepe Roll.', 'msg', 'Crispy! Fries Crepe Roll is waiting for you.', 'back', 'Frosted tips, crispy chicken inside'),
    jsonb_build_object('at', 38, 'name', 'Nashville', 'place', 'I become Mixtape', 'secret', 'Chicken Crepe Roll', 'order', 'Free Chicken Crepe Roll.', 'msg', 'Nashville! Chicken Crepe Roll is waiting for you.', 'back', 'Bandana on, spicy level'),
    jsonb_build_object('at', 53, 'name', 'Mixtape', 'place', 'I become Frepe Skater', 'secret', 'Crispy crepe', 'order', 'Free Crispy crepe.', 'msg', 'Mixtape! Crispy crepe is waiting for you.', 'back', 'Headphones and a burned CD'),
    jsonb_build_object('at', 69, 'name', 'Frepe Skater', 'place', 'I become Mini Boss', 'secret', 'Dessert crepe', 'order', 'Free dessert crepe.', 'msg', 'Frepe Skater! Dessert crepe is waiting for you.', 'back', 'Fries on top, skateboard below'),
    jsonb_build_object('at', 89, 'name', 'Mini Boss', 'place', 'I become Prime Time', 'secret', 'Mix of your choice', 'order', 'Free Mix of your choice.', 'msg', 'Mini Boss! Mix of your choice is waiting for you.', 'back', 'Carries a Box of Minis'),
    jsonb_build_object('at', 110, 'name', 'Prime Time', 'place', 'I become Crepe 2000', 'secret', 'Box of 6 Minis', 'order', 'Free Box of 6 Minis.', 'msg', 'Prime Time! Box of 6 Minis is waiting for you.', 'back', 'Star of a 2000s TV show'),
    jsonb_build_object('at', 136, 'name', 'Crepe 2000', 'place', 'the top level', 'secret', 'Box Dueto 2000', 'order', 'Free Box Dueto 2000.', 'msg', 'Crepe 2000! Box Dueto 2000 is waiting for you.', 'back', 'Chrome cone and 2000 glasses')
  )))
on conflict (slug) do nothing;
insert into public.st_brands (slug, name, color, color2, char_name, demo, settings)
values ('frio', 'Frío', '#82A7D3', '#1F2A3C', 'Hapi', true, jsonb_build_object(
  'org_name', 'Frío', 'cooldown_min', 30, 'join_open', true, 'ask_items', 'optional', 'rules', '[]'::jsonb, 'referral_bonus', 2,
  'instagram', '', 'order_url', '', 'hotline', '',
  'how', 'Every visit helps Hapi grow, from The Bean to Frío Legend. Every new level opens a real treat.',
  'welcome', 'Hapi is here! Show this card at the counter and watch Hapi grow.',
  'strips', jsonb_build_object('mode', 'level', 'count', 10),
  'levels', jsonb_build_array(
    jsonb_build_object('at', 1, 'name', 'The Bean', 'place', 'I become First Shot', 'secret', 'Extra shot', 'order', 'A free extra shot.', 'msg', 'Hi! I’m Hapi. Extra shot is waiting for you.', 'back', 'Curled up in a coffee bean'),
    jsonb_build_object('at', 7, 'name', 'First Shot', 'place', 'I become Pour Over', 'secret', 'Cookie', 'order', 'Free cookie.', 'msg', 'First Shot! Cookie is waiting for you.', 'back', 'Sits in an espresso cup'),
    jsonb_build_object('at', 17, 'name', 'Pour Over', 'place', 'I become Iced Spanish', 'secret', 'V60', 'order', 'Free V60.', 'msg', 'Pour Over! V60 is waiting for you.', 'back', 'First V60, kettle in hand'),
    jsonb_build_object('at', 27, 'name', 'Iced Spanish', 'place', 'I become Matcha Mood', 'secret', 'Brownie + toppings', 'order', 'Free brownie + toppings.', 'msg', 'Iced Spanish! Brownie + toppings is waiting for you.', 'back', 'Never without an iced latte'),
    jsonb_build_object('at', 38, 'name', 'Matcha Mood', 'place', 'I become Pastry Chef', 'secret', 'Iced Spanish Latte', 'order', 'Free Iced Spanish Latte.', 'msg', 'Matcha Mood! Iced Spanish Latte is waiting for you.', 'back', 'Biscoff cinnamon matcha'),
    jsonb_build_object('at', 53, 'name', 'Pastry Chef', 'place', 'I become Study Date', 'secret', 'Yoghurt parfait', 'order', 'Free yoghurt parfait.', 'msg', 'Pastry Chef! Yoghurt parfait is waiting for you.', 'back', 'Chef hat and a croissant'),
    jsonb_build_object('at', 69, 'name', 'Study Date', 'place', 'I become Sahel Float', 'secret', 'Any drink, on us', 'order', 'Any drink, on us.', 'msg', 'Study Date! Any drink, on us is waiting for you.', 'back', 'Glasses on, book open'),
    jsonb_build_object('at', 89, 'name', 'Sahel Float', 'place', 'I become Head Barista', 'secret', 'Drink + a sweet', 'order', 'A drink + a sweet.', 'msg', 'Sahel Float! Drink + a sweet is waiting for you.', 'back', 'Swim ring and sunhat'),
    jsonb_build_object('at', 110, 'name', 'Head Barista', 'place', 'I become Frío Legend', 'secret', 'Coffee date for two', 'order', 'A coffee date for two.', 'msg', 'Head Barista! Coffee date for two is waiting for you.', 'back', 'Grey apron, portafilter'),
    jsonb_build_object('at', 136, 'name', 'Frío Legend', 'place', 'the top level', 'secret', 'Frío cup to keep', 'order', 'A Frío cup to keep.', 'msg', 'Frío Legend! Frío cup to keep is waiting for you.', 'back', 'Crown, cape, Love People sash')
  )))
on conflict (slug) do nothing;
insert into public.st_brands (slug, name, color, color2, char_name, demo, settings)
values ('hotchicken', 'The Hot Chicken Company', '#EE2A24', '#4A0A12', 'Nash', true, jsonb_build_object(
  'org_name', 'The Hot Chicken Company', 'cooldown_min', 30, 'join_open', true, 'ask_items', 'optional', 'rules', '[]'::jsonb, 'referral_bonus', 2,
  'instagram', '', 'order_url', '', 'hotline', '',
  'how', 'Every visit helps Nash grow, from The Egg to The Hot Chicken. Every new level opens a real treat.',
  'welcome', 'Nash is here! Show this card at the counter and watch Nash grow.',
  'strips', jsonb_build_object('mode', 'level', 'count', 10),
  'levels', jsonb_build_array(
    jsonb_build_object('at', 1, 'name', 'The Egg', 'place', 'I become Hatchling', 'secret', 'Dip', 'order', 'A free dip.', 'msg', 'Hi! I’m Nash. Dip is waiting for you.', 'back', 'Something is in there'),
    jsonb_build_object('at', 7, 'name', 'Hatchling', 'place', 'I become Chick', 'secret', 'Fries', 'order', 'Free Fries.', 'msg', 'Hatchling! Fries is waiting for you.', 'back', 'Cracks out of the shell'),
    jsonb_build_object('at', 17, 'name', 'Chick', 'place', 'I become Warm-Up', 'secret', 'Curly Fries', 'order', 'Free Curly Fries.', 'msg', 'Chick! Curly Fries is waiting for you.', 'back', 'Fluffy, fast and hungry'),
    jsonb_build_object('at', 27, 'name', 'Warm-Up', 'place', 'I become Nash', 'secret', 'Chicken PopCorn', 'order', 'Free Chicken PopCorn.', 'msg', 'Warm-Up! Chicken PopCorn is waiting for you.', 'back', 'First comb, first sweat'),
    jsonb_build_object('at', 38, 'name', 'Nash', 'place', 'I become Big Nash', 'secret', 'Nashville Stick', 'order', 'Free Nashville Stick.', 'msg', 'Nash! Nashville Stick is waiting for you.', 'back', 'Gets the shades and the flame'),
    jsonb_build_object('at', 53, 'name', 'Big Nash', 'place', 'I become Fire Breather', 'secret', 'Classic Roll', 'order', 'Free Classic Roll.', 'msg', 'Big Nash! Classic Roll is waiting for you.', 'back', 'Full rooster, full tail'),
    jsonb_build_object('at', 69, 'name', 'Fire Breather', 'place', 'I become Blaze Wing', 'secret', 'Loaded Fries', 'order', 'Free Loaded Fries.', 'msg', 'Fire Breather! Loaded Fries is waiting for you.', 'back', 'Breathes fire, tail ignites'),
    jsonb_build_object('at', 89, 'name', 'Blaze Wing', 'place', 'I become Burnsy', 'secret', 'Double Tender', 'order', 'Free Double Tender.', 'msg', 'Blaze Wing! Double Tender is waiting for you.', 'back', 'Wings of pure flame'),
    jsonb_build_object('at', 110, 'name', 'Burnsy', 'place', 'I become The Hot Chicken', 'secret', 'The HCC sandwich', 'order', 'Free The HCC sandwich.', 'msg', 'Burnsy! The HCC sandwich is waiting for you.', 'back', 'Charred, cracked, glowing'),
    jsonb_build_object('at', 136, 'name', 'The Hot Chicken', 'place', 'the top level', 'secret', 'Triple Tender', 'order', 'Free Triple Tender.', 'msg', 'The Hot Chicken! Triple Tender is waiting for you.', 'back', 'Golden, crowned, white-hot')
  )))
on conflict (slug) do nothing;
insert into public.st_brands (slug, name, color, color2, char_name, demo, settings)
values ('inyourshoe', 'In Your Shoe', '#0E0E0E', '#0E0E0E', 'Izzy', true, jsonb_build_object(
  'org_name', 'In Your Shoe', 'cooldown_min', 30, 'join_open', true, 'ask_items', 'optional', 'rules', '[]'::jsonb, 'referral_bonus', 2,
  'instagram', '', 'order_url', '', 'hotline', '',
  'how', 'Every visit helps Izzy grow, from Baby Socks to The Icon. Every new level opens a real treat.',
  'welcome', 'Izzy is here! Show this card at the counter and watch Izzy grow.',
  'strips', jsonb_build_object('mode', 'level', 'count', 10),
  'levels', jsonb_build_array(
    jsonb_build_object('at', 1, 'name', 'Baby Socks', 'place', 'I become Pjoys Toddler', 'secret', '10% off the first order', 'order', '10% off the first order.', 'msg', 'Hi! I’m Izzy. 10% off the first order is waiting for you.', 'back', 'Born in a onesie and loud socks'),
    jsonb_build_object('at', 4, 'name', 'Pjoys Toddler', 'place', 'I become Playground Kid', 'secret', 'Core Short Socks', 'order', 'Free Core Short Socks.', 'msg', 'Pjoys Toddler! Core Short Socks is waiting for you.', 'back', 'Pyjamas, slippers and a blanket'),
    jsonb_build_object('at', 7, 'name', 'Playground Kid', 'place', 'I become Skate Tween', 'secret', 'Neck Socks, your pick', 'order', 'Free Neck Socks, your pick.', 'msg', 'Playground Kid! Neck Socks, your pick is waiting for you.', 'back', 'First sneakers, scraped knees'),
    jsonb_build_object('at', 10, 'name', 'Skate Tween', 'place', 'I become Hoodie Teen', 'secret', 'Fluffy Socks', 'order', 'Free Fluffy Socks.', 'msg', 'Skate Tween! Fluffy Socks is waiting for you.', 'back', 'First cap, first board'),
    jsonb_build_object('at', 13, 'name', 'Hoodie Teen', 'place', 'I become Campus Era', 'secret', 'Same-day delivery × 3', 'order', 'Free same-day delivery × 3.', 'msg', 'Hoodie Teen! Same-day delivery × 3 is waiting for you.', 'back', 'Oversized hoodie, headphones on'),
    jsonb_build_object('at', 16, 'name', 'Campus Era', 'place', 'I become First Paycheck', 'secret', 'Pack of 6 Neck Socks', 'order', 'Free Pack of 6 Neck Socks.', 'msg', 'Campus Era! Pack of 6 Neck Socks is waiting for you.', 'back', 'Rugby polo, wide legs, festivals'),
    jsonb_build_object('at', 19, 'name', 'First Paycheck', 'place', 'I become Leather Effect', 'secret', 'Fluffy Blanket', 'order', 'Free Fluffy Blanket.', 'msg', 'First Paycheck! Fluffy Blanket is waiting for you.', 'back', 'Worker jacket and a first real haul'),
    jsonb_build_object('at', 22, 'name', 'Leather Effect', 'place', 'I become The Boss', 'secret', 'Pjoys set', 'order', 'Free Pjoys set.', 'msg', 'Leather Effect! Pjoys set is waiting for you.', 'back', 'Leather jacket and shades'),
    jsonb_build_object('at', 25, 'name', 'The Boss', 'place', 'I become The Icon', 'secret', 'Boxy Tee', 'order', 'Free Boxy Tee.', 'msg', 'The Boss! Boxy Tee is waiting for you.', 'back', 'Check coat, glasses, big plans'),
    jsonb_build_object('at', 28, 'name', 'The Icon', 'place', 'the top level', 'secret', 'Oversized Hoodie', 'order', 'Free Oversized Hoodie.', 'msg', 'The Icon! Oversized Hoodie is waiting for you.', 'back', 'A silver streak and the orange varsity')
  )))
on conflict (slug) do nothing;
insert into public.st_brands (slug, name, color, color2, char_name, demo, settings)
values ('kaksquad', 'KAK Squad', '#E8231A', '#1E1614', 'Kako', true, jsonb_build_object(
  'org_name', 'KAK Squad', 'cooldown_min', 30, 'join_open', true, 'ask_items', 'optional', 'rules', '[]'::jsonb, 'referral_bonus', 2,
  'instagram', '', 'order_url', '', 'hotline', '',
  'how', 'Every visit helps Kako grow, from The Egg to KAK Legend. Every new level opens a real treat.',
  'welcome', 'Kako is here! Show this card at the counter and watch Kako grow.',
  'strips', jsonb_build_object('mode', 'level', 'count', 10),
  'levels', jsonb_build_array(
    jsonb_build_object('at', 1, 'name', 'The Egg', 'place', 'I become Hatchling', 'secret', 'Coleslaw', 'order', 'Free Coleslaw.', 'msg', 'Hi! I’m Kako. Coleslaw is waiting for you.', 'back', 'Every legend starts cracked'),
    jsonb_build_object('at', 7, 'name', 'Hatchling', 'place', 'I become Rookie', 'secret', 'Fries', 'order', 'Free Fries.', 'msg', 'Hatchling! Fries is waiting for you.', 'back', 'Wears the shell as a helmet'),
    jsonb_build_object('at', 17, 'name', 'Rookie', 'place', 'I become Kaklassic', 'secret', 'Cheese Fries', 'order', 'Free Cheese Fries.', 'msg', 'Rookie! Cheese Fries is waiting for you.', 'back', 'Earns the red mask'),
    jsonb_build_object('at', 27, 'name', 'Kaklassic', 'place', 'I become Dipper', 'secret', 'Mac N’ Cheese', 'order', 'Free Mac N’ Cheese.', 'msg', 'Kaklassic! Mac N’ Cheese is waiting for you.', 'back', 'First sandwich, first fan'),
    jsonb_build_object('at', 38, 'name', 'Dipper', 'place', 'I become Red Kak', 'secret', 'Mega Sauce', 'order', 'Free Mega Sauce.', 'msg', 'Dipper! Mega Sauce is waiting for you.', 'back', 'Mozzarella sword'),
    jsonb_build_object('at', 53, 'name', 'Red Kak', 'place', 'I become Smokey', 'secret', 'KAKLASSIC', 'order', 'Free KAKLASSIC.', 'msg', 'Red Kak! KAKLASSIC is waiting for you.', 'back', 'Thai chilli level heat'),
    jsonb_build_object('at', 69, 'name', 'Smokey', 'place', 'I become Sauce Boss', 'secret', 'Small Mix Dippers Box', 'order', 'Free Small Mix Dippers Box.', 'msg', 'Smokey! Small Mix Dippers Box is waiting for you.', 'back', 'Smokehouse pilot'),
    jsonb_build_object('at', 89, 'name', 'Sauce Boss', 'place', 'I become Bucket Captain', 'secret', 'Big Mix Dippers Box', 'order', 'Free Big Mix Dippers Box.', 'msg', 'Sauce Boss! Big Mix Dippers Box is waiting for you.', 'back', 'Carries a Sauce Tower'),
    jsonb_build_object('at', 110, 'name', 'Bucket Captain', 'place', 'I become KAK Legend', 'secret', 'MAX Meal', 'order', 'Free MAX Meal.', 'msg', 'Bucket Captain! MAX Meal is waiting for you.', 'back', 'Wears the bucket'),
    jsonb_build_object('at', 136, 'name', 'KAK Legend', 'place', 'the top level', 'secret', 'Duo 10 Tenders', 'order', 'Free Duo 10 Tenders.', 'msg', 'KAK Legend! Duo 10 Tenders is waiting for you.', 'back', 'Gold everything')
  )))
on conflict (slug) do nothing;
insert into public.st_brands (slug, name, color, color2, char_name, demo, settings)
values ('maine', 'Maine', '#D6562F', '#204C89', 'Bunz', true, jsonb_build_object(
  'org_name', 'Maine', 'cooldown_min', 30, 'join_open', true, 'ask_items', 'optional', 'rules', '[]'::jsonb, 'referral_bonus', 2,
  'instagram', '', 'order_url', '', 'hotline', '',
  'how', 'Every visit helps Bunz grow, from Dough Ball to The Maine Event. Every new level opens a real treat.',
  'welcome', 'Bunz is here! Show this card at the counter and watch Bunz grow.',
  'strips', jsonb_build_object('mode', 'level', 'count', 10),
  'levels', jsonb_build_array(
    jsonb_build_object('at', 1, 'name', 'Dough Ball', 'place', 'I become Fresh Bun', 'secret', 'Dip', 'order', 'A free dip.', 'msg', 'Hi! I’m Bunz. Dip is waiting for you.', 'back', 'A little ball of dough'),
    jsonb_build_object('at', 6, 'name', 'Fresh Bun', 'place', 'I become Single Smash', 'secret', 'Fries', 'order', 'Free Fries.', 'msg', 'Fresh Bun! Fries is waiting for you.', 'back', 'Baked golden, with sesame'),
    jsonb_build_object('at', 11, 'name', 'Single Smash', 'place', 'I become Old Faithful', 'secret', 'Soft Serve', 'order', 'Free Soft Serve.', 'msg', 'Single Smash! Soft Serve is waiting for you.', 'back', 'Opens up for a smashed patty'),
    jsonb_build_object('at', 17, 'name', 'Old Faithful', 'place', 'I become Gold Medal', 'secret', 'Lighthouse Fries', 'order', 'Free Lighthouse Fries.', 'msg', 'Old Faithful! Lighthouse Fries is waiting for you.', 'back', 'Cheddar, lettuce, tomato and a navy cap'),
    jsonb_build_object('at', 27, 'name', 'Gold Medal', 'place', 'I become Bacon N’ Cheese', 'secret', 'Old Faithful Burger', 'order', 'Free Old Faithful Burger.', 'msg', 'Gold Medal! Old Faithful Burger is waiting for you.', 'back', 'Cheese sauce and a gold medal'),
    jsonb_build_object('at', 37, 'name', 'Bacon N’ Cheese', 'place', 'I become Truffle', 'secret', 'Shake of your choice', 'order', 'Free shake of your choice.', 'msg', 'Bacon N’ Cheese! Shake of your choice is waiting for you.', 'back', 'A second patty and bacon'),
    jsonb_build_object('at', 47, 'name', 'Truffle', 'place', 'I become Angus & Shrimp', 'secret', 'Chicken Tenders', 'order', 'Free Chicken Tenders.', 'msg', 'Truffle! Chicken Tenders is waiting for you.', 'back', 'Arugula, truffle sauce and a monocle'),
    jsonb_build_object('at', 58, 'name', 'Angus & Shrimp', 'place', 'I become Gotham', 'secret', 'Gold Medal Cheese Burger', 'order', 'Free Gold Medal Cheese Burger.', 'msg', 'Angus & Shrimp! Gold Medal Cheese Burger is waiting for you.', 'back', 'Shrimp on top and a captain’s hat'),
    jsonb_build_object('at', 73, 'name', 'Gotham', 'place', 'I become The Maine Event', 'secret', 'Burger + shake', 'order', 'Free burger + shake.', 'msg', 'Gotham! Burger + shake is waiting for you.', 'back', 'A third patty, a mask and a cape'),
    jsonb_build_object('at', 88, 'name', 'The Maine Event', 'place', 'the top level', 'secret', 'Shrimp Roll', 'order', 'Free Shrimp Roll.', 'msg', 'The Maine Event! Shrimp Roll is waiting for you.', 'back', 'A golden bun with a crown')
  )))
on conflict (slug) do nothing;
insert into public.st_brands (slug, name, color, color2, char_name, demo, settings)
values ('nude', 'Nude Bakery', '#D9938B', '#3A2422', 'Bombi', true, jsonb_build_object(
  'org_name', 'Nude Bakery', 'cooldown_min', 30, 'join_open', true, 'ask_items', 'optional', 'rules', '[]'::jsonb, 'referral_bonus', 2,
  'instagram', '', 'order_url', '', 'hotline', '',
  'how', 'Every visit helps Bombi grow, from Pinch of Flour to The Nude Bomb. Every new level opens a real treat.',
  'welcome', 'Bombi is here! Show this card at the counter and watch Bombi grow.',
  'strips', jsonb_build_object('mode', 'level', 'count', 10),
  'levels', jsonb_build_array(
    jsonb_build_object('at', 1, 'name', 'Pinch of Flour', 'place', 'I become Lil Dough', 'secret', 'Sugar Bomb', 'order', 'Free Sugar Bomb.', 'msg', 'Hi! I’m Bombi. Sugar Bomb is waiting for you.', 'back', 'Everyone starts nude'),
    jsonb_build_object('at', 7, 'name', 'Lil Dough', 'place', 'I become Proofing', 'secret', 'Milk Chocolate cookie', 'order', 'Free Milk Chocolate cookie.', 'msg', 'Lil Dough! Milk Chocolate cookie is waiting for you.', 'back', 'Kneaded with love'),
    jsonb_build_object('at', 17, 'name', 'Proofing', 'place', 'I become Sugar Bomb', 'secret', 'Butter Croissant', 'order', 'Free Butter Croissant.', 'msg', 'Proofing! Butter Croissant is waiting for you.', 'back', 'Rising under a towel'),
    jsonb_build_object('at', 27, 'name', 'Sugar Bomb', 'place', 'I become Vanilla Bomb', 'secret', 'Nude Bomb, any flavour', 'order', 'Free Nude Bomb, any flavour.', 'msg', 'Sugar Bomb! Nude Bomb, any flavour is waiting for you.', 'back', 'Fried and rolled in sugar'),
    jsonb_build_object('at', 38, 'name', 'Vanilla Bomb', 'place', 'I become Nutella Bomb', 'secret', 'Iced Spanish Latte', 'order', 'Free Iced Spanish Latte.', 'msg', 'Vanilla Bomb! Iced Spanish Latte is waiting for you.', 'back', 'First filling'),
    jsonb_build_object('at', 53, 'name', 'Nutella Bomb', 'place', 'I become Lotus Bomb', 'secret', 'Box of 4 Cookies', 'order', 'Free Box of 4 Cookies.', 'msg', 'Nutella Bomb! Box of 4 Cookies is waiting for you.', 'back', 'Goes full Nutella'),
    jsonb_build_object('at', 69, 'name', 'Lotus Bomb', 'place', 'I become Bueno Bomb', 'secret', 'Pistachio Latte', 'order', 'Free Pistachio Latte.', 'msg', 'Lotus Bomb! Pistachio Latte is waiting for you.', 'back', 'Earns a Lotus crown'),
    jsonb_build_object('at', 89, 'name', 'Bueno Bomb', 'place', 'I become Pistachio Bomb', 'secret', 'Giant cookie slice', 'order', 'Free giant cookie slice.', 'msg', 'Bueno Bomb! Giant cookie slice is waiting for you.', 'back', 'Kinder Bueno era'),
    jsonb_build_object('at', 110, 'name', 'Pistachio Bomb', 'place', 'I become The Nude Bomb', 'secret', 'Bagel of your choice', 'order', 'Free bagel of your choice.', 'msg', 'Pistachio Bomb! Bagel of your choice is waiting for you.', 'back', 'Kunafa royalty'),
    jsonb_build_object('at', 136, 'name', 'The Nude Bomb', 'place', 'the top level', 'secret', 'Box of 4 Bombs', 'order', 'Free Box of 4 Bombs.', 'msg', 'The Nude Bomb! Box of 4 Bombs is waiting for you.', 'back', 'Unapologetically crafted')
  )))
on conflict (slug) do nothing;
insert into public.st_brands (slug, name, color, color2, char_name, demo, settings)
values ('pao', 'PÀO', '#21514B', '#1E1512', 'Bobo', true, jsonb_build_object(
  'org_name', 'PÀO', 'cooldown_min', 30, 'join_open', true, 'ask_items', 'optional', 'rules', '[]'::jsonb, 'referral_bonus', 2,
  'instagram', '', 'order_url', '', 'hotline', '',
  'how', 'Every visit helps Bobo grow, from Tapioca to The PÀO Bear. Every new level opens a real treat.',
  'welcome', 'Bobo is here! Show this card at the counter and watch Bobo grow.',
  'strips', jsonb_build_object('mode', 'level', 'count', 10),
  'levels', jsonb_build_array(
    jsonb_build_object('at', 1, 'name', 'Tapioca', 'place', 'I become Little Ears', 'secret', 'Extra pearls', 'order', 'Free extra pearls.', 'msg', 'Hi! I’m Bobo. Extra pearls is waiting for you.', 'back', 'A single pearl lands in the cup'),
    jsonb_build_object('at', 7, 'name', 'Little Ears', 'place', 'I become Pearl Cub', 'secret', 'Cream cheese foam', 'order', 'Free cream cheese foam.', 'msg', 'Little Ears! Cream cheese foam is waiting for you.', 'back', 'The pearl grows ears and feet'),
    jsonb_build_object('at', 17, 'name', 'Pearl Cub', 'place', 'I become Brown Sugar Cub', 'secret', 'Classic Taro', 'order', 'Free Classic Taro.', 'msg', 'Pearl Cub! Classic Taro is waiting for you.', 'back', 'A nose, two paws, a first pearl'),
    jsonb_build_object('at', 27, 'name', 'Brown Sugar Cub', 'place', 'I become Taro Cub', 'secret', 'Croffle', 'order', 'Free croffle.', 'msg', 'Brown Sugar Cub! Croffle is waiting for you.', 'back', 'Stands up, first cup in hand'),
    jsonb_build_object('at', 38, 'name', 'Taro Cub', 'place', 'I become Matcha Bear', 'secret', 'Brown Sugar Milk Tea', 'order', 'Free Brown Sugar Milk Tea.', 'msg', 'Taro Cub! Brown Sugar Milk Tea is waiting for you.', 'back', 'Earns the crescent on his chest'),
    jsonb_build_object('at', 53, 'name', 'Matcha Bear', 'place', 'I become Fruit Tea Bear', 'secret', 'Ceremonial Matcha Boba', 'order', 'Free Ceremonial Matcha Boba.', 'msg', 'Matcha Bear! Ceremonial Matcha Boba is waiting for you.', 'back', 'Tea leaf, whisk, ceremonial calm'),
    jsonb_build_object('at', 69, 'name', 'Fruit Tea Bear', 'place', 'I become Cloud Barista', 'secret', 'PÀO Mochi Clouds', 'order', 'Free PÀO Mochi Clouds.', 'msg', 'Fruit Tea Bear! PÀO Mochi Clouds is waiting for you.', 'back', 'Shades on, off to the beach'),
    jsonb_build_object('at', 89, 'name', 'Cloud Barista', 'place', 'I become Boba Master', 'secret', 'Dulce De Leche Latte Boba', 'order', 'Free Dulce De Leche Latte Boba.', 'msg', 'Cloud Barista! Dulce De Leche Latte Boba is waiting for you.', 'back', 'Apron on, shaking the drinks'),
    jsonb_build_object('at', 110, 'name', 'Boba Master', 'place', 'I become The PÀO Bear', 'secret', 'Drink + croffle for two', 'order', 'Free drink + croffle for two.', 'msg', 'Boba Master! Drink + croffle for two is waiting for you.', 'back', 'The fur starts turning green'),
    jsonb_build_object('at', 136, 'name', 'The PÀO Bear', 'place', 'the top level', 'secret', 'PÀO merch item', 'order', 'Free PÀO merch item.', 'msg', 'The PÀO Bear! PÀO merch item is waiting for you.', 'back', 'The bear on your cup seal')
  )))
on conflict (slug) do nothing;
insert into public.st_brands (slug, name, color, color2, char_name, demo, settings)
values ('justsmash', 'Just Smash', '#EA0001', '#1A1010', 'Jay', true, jsonb_build_object(
  'org_name', 'Just Smash', 'cooldown_min', 30, 'join_open', true, 'ask_items', 'optional', 'rules', '[]'::jsonb, 'referral_bonus', 2,
  'instagram', '', 'order_url', '', 'hotline', '',
  'how', 'Every visit helps Jay grow, from Beef Ball to The J.. Every new level opens a real treat.',
  'welcome', 'Jay is here! Show this card at the counter and watch Jay grow.',
  'strips', jsonb_build_object('mode', 'level', 'count', 10),
  'levels', jsonb_build_array(
    jsonb_build_object('at', 1, 'name', 'Beef Ball', 'place', 'I become Smashed', 'secret', 'Sauce', 'order', 'A free sauce.', 'msg', 'Hi! I’m Jay. Sauce is waiting for you.', 'back', 'A ball of 100% pure beef'),
    jsonb_build_object('at', 6, 'name', 'Smashed', 'place', 'I become Cheesed', 'secret', 'Fries', 'order', 'Free Fries.', 'msg', 'Smashed! Fries is waiting for you.', 'back', 'Pressed flat on the griddle'),
    jsonb_build_object('at', 11, 'name', 'Cheesed', 'place', 'I become The Single', 'secret', 'Cheese Bomb', 'order', 'Free Cheese Bomb.', 'msg', 'Cheesed! Cheese Bomb is waiting for you.', 'back', 'American cheese melts on top'),
    jsonb_build_object('at', 17, 'name', 'The Single', 'place', 'I become Double', 'secret', 'Cheese Fries', 'order', 'Free Cheese Fries.', 'msg', 'The Single! Cheese Fries is waiting for you.', 'back', 'Gets a brioche bun'),
    jsonb_build_object('at', 27, 'name', 'Double', 'place', 'I become Triple', 'secret', 'Onion Rings', 'order', 'Free Onion Rings.', 'msg', 'Double! Onion Rings is waiting for you.', 'back', 'Second patty, ketchup and mustard'),
    jsonb_build_object('at', 37, 'name', 'Triple', 'place', 'I become Quattro', 'secret', 'Loaded Fries', 'order', 'Free Loaded Fries.', 'msg', 'Triple! Loaded Fries is waiting for you.', 'back', 'Third patty, smoked sauce'),
    jsonb_build_object('at', 47, 'name', 'Quattro', 'place', 'I become Iconic', 'secret', 'J Wrap', 'order', 'Free J Wrap.', 'msg', 'Quattro! J Wrap is waiting for you.', 'back', 'Four patties, Emmental, mushroom'),
    jsonb_build_object('at', 58, 'name', 'Iconic', 'place', 'I become Five Stars', 'secret', 'Animal Fries', 'order', 'Free Animal Fries.', 'msg', 'Iconic! Animal Fries is waiting for you.', 'back', 'Two cheeses, tomato, secret sauce'),
    jsonb_build_object('at', 73, 'name', 'Five Stars', 'place', 'I become The J.', 'secret', 'Double, any burger', 'order', 'Free Double, any burger.', 'msg', 'Five Stars! Double, any burger is waiting for you.', 'back', 'Neon glow, headset, controller'),
    jsonb_build_object('at', 88, 'name', 'The J.', 'place', 'the top level', 'secret', 'Big Boy meal', 'order', 'Free Big Boy meal.', 'msg', 'The J.! Big Boy meal is waiting for you.', 'back', 'Golden bun, crown and cape')
  )))
on conflict (slug) do nothing;
insert into public.st_brands (slug, name, color, color2, char_name, demo, settings)
values ('wingo', 'Wingo', '#DC1E1E', '#2B0D0D', 'Flap', true, jsonb_build_object(
  'org_name', 'Wingo', 'cooldown_min', 30, 'join_open', true, 'ask_items', 'optional', 'rules', '[]'::jsonb, 'referral_bonus', 2,
  'instagram', '', 'order_url', '', 'hotline', '',
  'how', 'Every visit helps Flap grow, from Naked Wing to The Comet. Every new level opens a real treat.',
  'welcome', 'Flap is here! Show this card at the counter and watch Flap grow.',
  'strips', jsonb_build_object('mode', 'level', 'count', 10),
  'levels', jsonb_build_array(
    jsonb_build_object('at', 1, 'name', 'Naked Wing', 'place', 'I become Crispy', 'secret', 'Extra sauce', 'order', 'A free extra sauce.', 'msg', 'Hi! I’m Flap. Extra sauce is waiting for you.', 'back', 'On the prep counter'),
    jsonb_build_object('at', 7, 'name', 'Crispy', 'place', 'I become Honey Mustard', 'secret', 'Classic Fries', 'order', 'Free Classic Fries.', 'msg', 'Crispy! Classic Fries is waiting for you.', 'back', 'Out of the fryer'),
    jsonb_build_object('at', 17, 'name', 'Honey Mustard', 'place', 'I become BBQ', 'secret', 'Onion Rings', 'order', 'Free Onion Rings.', 'msg', 'Honey Mustard! Onion Rings is waiting for you.', 'back', 'In the honey garden'),
    jsonb_build_object('at', 27, 'name', 'BBQ', 'place', 'I become Teriyaki', 'secret', 'Classic Mojito', 'order', 'Free Classic Mojito.', 'msg', 'BBQ! Classic Mojito is waiting for you.', 'back', 'At the smokehouse'),
    jsonb_build_object('at', 38, 'name', 'Teriyaki', 'place', 'I become Mango Loco', 'secret', 'Mini Pancakes', 'order', 'Free Mini Pancakes.', 'msg', 'Teriyaki! Mini Pancakes is waiting for you.', 'back', 'In the dojo'),
    jsonb_build_object('at', 53, 'name', 'Mango Loco', 'place', 'I become Buffalo', 'secret', 'Truffle Fries', 'order', 'Free Truffle Fries.', 'msg', 'Mango Loco! Truffle Fries is waiting for you.', 'back', 'On the beach'),
    jsonb_build_object('at', 69, 'name', 'Buffalo', 'place', 'I become Dynamite', 'secret', 'Loaded Nachos', 'order', 'Free Loaded Nachos.', 'msg', 'Buffalo! Loaded Nachos is waiting for you.', 'back', 'In the wing arena'),
    jsonb_build_object('at', 89, 'name', 'Dynamite', 'place', 'I become Red Hot Chili', 'secret', 'Smashed Burger', 'order', 'Free Smashed Burger.', 'msg', 'Dynamite! Smashed Burger is waiting for you.', 'back', 'In the dynamite mine'),
    jsonb_build_object('at', 110, 'name', 'Red Hot Chili', 'place', 'I become The Comet', 'secret', '6 Wings meal', 'order', 'Free 6 Wings meal.', 'msg', 'Red Hot Chili! 6 Wings meal is waiting for you.', 'back', 'On the volcano'),
    jsonb_build_object('at', 136, 'name', 'The Comet', 'place', 'the top level', 'secret', '10 Wings meal', 'order', 'Free 10 Wings meal.', 'msg', 'The Comet! 10 Wings meal is waiting for you.', 'back', 'Finally flying')
  )))
on conflict (slug) do nothing;
insert into public.st_brands (slug, name, color, color2, char_name, demo, settings)
values ('koffeekulture', 'Koffee Kulture', '#22A447', '#2B1D18', 'Kanzy', true, jsonb_build_object(
  'org_name', 'Koffee Kulture', 'cooldown_min', 30, 'join_open', true, 'ask_items', 'optional', 'rules', '[]'::jsonb, 'referral_bonus', 2,
  'instagram', '', 'order_url', '', 'hotline', '',
  'how', 'Every visit helps Kanzy grow, from Lil Bean to Kulture Ikon. Every new level opens a real treat.',
  'welcome', 'Kanzy is here! Show this card at the counter and watch Kanzy grow.',
  'strips', jsonb_build_object('mode', 'level', 'count', 10),
  'levels', jsonb_build_array(
    jsonb_build_object('at', 1, 'name', 'Lil Bean', 'place', 'I become Roasty', 'secret', 'Extra shot', 'order', 'Free extra shot.', 'msg', 'Hi! I’m Kanzy. Extra shot is waiting for you.', 'back', 'A raw green bean with a sprout'),
    jsonb_build_object('at', 7, 'name', 'Roasty', 'place', 'I become Shotty', 'secret', 'All Butter Kroissant', 'order', 'Free All Butter Kroissant.', 'msg', 'Roasty! All Butter Kroissant is waiting for you.', 'back', 'Roasted, toasted, wearing shades'),
    jsonb_build_object('at', 17, 'name', 'Shotty', 'place', 'I become Kup', 'secret', 'Iced Latte', 'order', 'Free Iced Latte.', 'msg', 'Shotty! Iced Latte is waiting for you.', 'back', 'A tiny shot with a big attitude'),
    jsonb_build_object('at', 27, 'name', 'Kup', 'place', 'I become Koffee Kan', 'secret', 'Kinder Kookie', 'order', 'Free Kinder Kookie.', 'msg', 'Kup! Kinder Kookie is waiting for you.', 'back', 'The way everyone used to drink it'),
    jsonb_build_object('at', 38, 'name', 'Koffee Kan', 'place', 'I become Matcha Maxxer', 'secret', 'KK Latte', 'order', 'Free KK Latte.', 'msg', 'Koffee Kan! KK Latte is waiting for you.', 'back', 'Becomes the iconic Koffee Kan'),
    jsonb_build_object('at', 53, 'name', 'Matcha Maxxer', 'place', 'I become Barista', 'secret', 'Your own Koffee Kan, on us', 'order', 'Your own Koffee Kan, on us.', 'msg', 'Matcha Maxxer! Your own Koffee Kan, on us is waiting for you.', 'back', 'Green era. Whisk in hand'),
    jsonb_build_object('at', 69, 'name', 'Barista', 'place', 'I become Main Kharacter', 'secret', 'Iced Spanish Matcha', 'order', 'Free Iced Spanish Matcha.', 'msg', 'Barista! Iced Spanish Matcha is waiting for you.', 'back', 'Apron on, pouring latte art'),
    jsonb_build_object('at', 89, 'name', 'Main Kharacter', 'place', 'I become DJ Kanzy', 'secret', 'Pistachio Kroissant', 'order', 'Free Pistachio Kroissant.', 'msg', 'Main Kharacter! Pistachio Kroissant is waiting for you.', 'back', '30% vibe, 70% caffeine'),
    jsonb_build_object('at', 110, 'name', 'DJ Kanzy', 'place', 'I become Kulture Ikon', 'secret', 'KK Egg Plate', 'order', 'Free KK Egg Plate.', 'msg', 'DJ Kanzy! KK Egg Plate is waiting for you.', 'back', 'On the decks at the beach branch'),
    jsonb_build_object('at', 136, 'name', 'Kulture Ikon', 'place', 'the top level', 'secret', 'Bomb KK Pancakes', 'order', 'Free Bomb KK Pancakes.', 'msg', 'Kulture Ikon! Bomb KK Pancakes is waiting for you.', 'back', 'A golden Kan with a crown')
  )))
on conflict (slug) do nothing;
insert into public.st_brands (slug, name, color, color2, char_name, demo, settings)
values ('yew', 'Yew', '#141210', '#141210', 'Crumb', true, jsonb_build_object(
  'org_name', 'Yew', 'cooldown_min', 30, 'join_open', true, 'ask_items', 'optional', 'rules', '[]'::jsonb, 'referral_bonus', 2,
  'instagram', '', 'order_url', '', 'hotline', '',
  'how', 'Every visit helps Crumb grow, from The Starter to The Mother Loaf. Every new level opens a real treat.',
  'welcome', 'Crumb is here! Show this card at the counter and watch Crumb grow.',
  'strips', jsonb_build_object('mode', 'level', 'count', 10),
  'levels', jsonb_build_array(
    jsonb_build_object('at', 1, 'name', 'The Starter', 'place', 'I become Dough Ball', 'secret', 'Cookie on us', 'order', 'A cookie on us.', 'msg', 'Hi! I’m Crumb. Cookie on us is waiting for you.', 'back', 'A spoon of sourdough starter in a jar. Bubbly, tiny.'),
    jsonb_build_object('at', 4, 'name', 'Dough Ball', 'place', 'I become Proofing', 'secret', 'Plain Croissant', 'order', 'Plain Croissant.', 'msg', 'Dough Ball! Plain Croissant is waiting for you.', 'back', 'Out of the jar. Soft, pale, dusted with flour.'),
    jsonb_build_object('at', 7, 'name', 'Proofing', 'place', 'I become First Bake', 'secret', 'Spanish Latte', 'order', 'Spanish Latte.', 'msg', 'Proofing! Spanish Latte is waiting for you.', 'back', 'Puffs up in a basket under a tea towel.'),
    jsonb_build_object('at', 10, 'name', 'First Bake', 'place', 'I become Apprentice', 'secret', 'Cinnamon Roll', 'order', 'Cinnamon Roll.', 'msg', 'First Bake! Cinnamon Roll is waiting for you.', 'back', 'Out of the oven: a small golden bun with arms and legs.'),
    jsonb_build_object('at', 13, 'name', 'Apprentice', 'place', 'I become Baker', 'secret', 'Pistachio Cruffin', 'order', 'Pistachio Cruffin.', 'msg', 'Apprentice! Pistachio Cruffin is waiting for you.', 'back', 'Deeper gold, a paper cap. Learning the counter.'),
    jsonb_build_object('at', 16, 'name', 'Baker', 'place', 'I become Head of the Oven', 'secret', 'V60 pour-over', 'order', 'V60 pour-over.', 'msg', 'Baker! V60 pour-over is waiting for you.', 'back', 'Earns the toque. Now has starter to share.'),
    jsonb_build_object('at', 19, 'name', 'Head of the Oven', 'place', 'I become Master Baker', 'secret', 'Kouign Amann', 'order', 'Kouign Amann.', 'msg', 'Head of the Oven! Kouign Amann is waiting for you.', 'back', 'A proper crust and the first score marks.'),
    jsonb_build_object('at', 22, 'name', 'Master Baker', 'place', 'I become Old Crust', 'secret', 'San Sebastian slice', 'order', 'San Sebastian slice.', 'msg', 'Master Baker! San Sebastian slice is waiting for you.', 'back', 'Tall toque and a flour moustache.'),
    jsonb_build_object('at', 25, 'name', 'Old Crust', 'place', 'I become The Mother Loaf', 'secret', '250 g of Blend 360', 'order', '250 g of Blend 360.', 'msg', 'Old Crust! 250 g of Blend 360 is waiting for you.', 'back', 'Darker crust, bushy flour eyebrows.'),
    jsonb_build_object('at', 28, 'name', 'The Mother Loaf', 'place', 'the top level', 'secret', 'Panama Geisha tasting for two', 'order', 'Panama Geisha tasting for two.', 'msg', 'The Mother Loaf! Panama Geisha tasting for two is waiting for you.', 'back', 'Flour beard, glasses, gold band. Every starter comes from here.')
  )))
on conflict (slug) do nothing;

-- =============================================================================
-- Stampet: living loyalty cards for many brands (wantdeg.com).
-- Run in the Supabase SQL Editor (same project as before). Safe to re-run.
-- Copies Lil Kitchen's old lk_* data in once and adds the Dara's demo brand.
-- =============================================================================

create table if not exists public.st_brands (
  id         uuid primary key default gen_random_uuid(),
  slug       text not null unique check (slug ~ '^[a-z0-9-]{2,30}$'),
  name       text not null,
  color      text not null default '#D9582B',   -- main brand colour
  color2     text not null default '#16121A',   -- second colour
  char_name  text not null default 'Buddy',
  demo       boolean not null default true,      -- demo brands show "Demo by Stampet"
  active     boolean not null default true,
  settings   jsonb not null default '{}'::jsonb,  -- levels, texts, rules, cooldown...
  created_at timestamptz not null default now()
);

create table if not exists public.st_supers (          -- Stampet team: sees every brand
  user_id uuid primary key references auth.users (id) on delete cascade,
  name    text not null default 'Stampet'
);

create table if not exists public.st_members (
  user_id    uuid not null references auth.users (id) on delete cascade,
  brand_id   uuid not null references public.st_brands (id) on delete cascade,
  name       text not null,
  login      text not null,
  role       text not null check (role in ('owner', 'admin', 'staff')),
  active     boolean not null default true,
  created_at timestamptz not null default now(),
  primary key (user_id, brand_id),
  unique (brand_id, login)
);

create table if not exists public.st_customers (
  id               uuid primary key default gen_random_uuid(),
  brand_id         uuid not null references public.st_brands (id) on delete cascade,
  code             text not null unique,
  token            text not null unique default replace(gen_random_uuid()::text, '-', ''),  -- link to their character page
  name             text not null,
  phone            text,
  orders           integer not null default 0 check (orders >= 0),
  serial           text,
  share_url        text,
  google_url       text,
  pass_ok          boolean not null default true,
  source           text not null default 'staff',
  created_by       uuid,
  created_at       timestamptz not null default now(),
  last_visit_at    timestamptz,
  pin_set          boolean not null default false,
  look             jsonb not null default '{}'::jsonb,   -- outfit, accessories, stage, nickname
  unique (brand_id, phone)
);
create index if not exists st_customers_brand_idx on public.st_customers (brand_id, created_at desc);

-- Customer PINs live apart: nobody but the Edge Function can read them.
create table if not exists public.st_pins (
  customer_id  uuid primary key references public.st_customers (id) on delete cascade,
  hash         text not null,            -- salt:hash (PBKDF2)
  fails        integer not null default 0,
  locked_until timestamptz,
  updated_at   timestamptz not null default now()
);
alter table public.st_pins enable row level security;
revoke all on public.st_pins from anon, authenticated;

create table if not exists public.st_menu (
  id         uuid primary key default gen_random_uuid(),
  brand_id   uuid not null references public.st_brands (id) on delete cascade,
  name       text not null check (char_length(name) between 1 and 80),
  category   text not null default 'Other',
  price      numeric(10,2),
  active     boolean not null default true,
  sort       integer not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists st_menu_brand_idx on public.st_menu (brand_id);

create table if not exists public.st_visits (
  id           bigint generated always as identity primary key,
  brand_id     uuid not null references public.st_brands (id) on delete cascade,
  customer_id  uuid not null references public.st_customers (id) on delete cascade,
  staff_id     uuid,
  staff_name   text,
  delta        integer not null default 1,
  bonus        integer not null default 0,
  orders_after integer not null,
  amount       numeric(10,2),
  source       text not null default 'scan',     -- scan | admin | join
  undone       boolean not null default false,
  note         text,
  created_at   timestamptz not null default now()
);
create index if not exists st_visits_brand_idx on public.st_visits (brand_id, created_at desc);
create index if not exists st_visits_customer_idx on public.st_visits (customer_id);

create table if not exists public.st_visit_items (
  id          bigint generated always as identity primary key,
  brand_id    uuid not null references public.st_brands (id) on delete cascade,
  visit_id    bigint not null references public.st_visits (id) on delete cascade,
  customer_id uuid not null references public.st_customers (id) on delete cascade,
  menu_id     uuid references public.st_menu (id) on delete set null,
  name        text not null,
  qty         integer not null default 1 check (qty > 0),
  price       numeric(10,2),
  created_at  timestamptz not null default now()
);
create index if not exists st_visit_items_brand_idx on public.st_visit_items (brand_id, created_at desc);
create index if not exists st_visit_items_customer_idx on public.st_visit_items (customer_id);

create table if not exists public.st_rule_done (
  customer_id uuid not null references public.st_customers (id) on delete cascade,
  rule_id     text not null,
  visit_id    bigint references public.st_visits (id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (customer_id, rule_id)
);

-- A treat (the reward of a level) handed over at the counter.
create table if not exists public.st_redeems (
  id          bigint generated always as identity primary key,
  brand_id    uuid not null references public.st_brands (id) on delete cascade,
  customer_id uuid not null references public.st_customers (id) on delete cascade,
  level       integer not null,
  staff_name  text,
  created_at  timestamptz not null default now(),
  unique (customer_id, level)
);

-- A message pushed to every card's lock screen.
create table if not exists public.st_blasts (
  id         bigint generated always as identity primary key,
  brand_id   uuid not null references public.st_brands (id) on delete cascade,
  message    text not null,
  total      integer not null default 0,
  sent       integer not null default 0,
  failed     integer not null default 0,
  status     text not null default 'sending',
  created_by text,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------- roles
create or replace function public.st_is_super()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from st_supers where user_id = auth.uid());
$$;
create or replace function public.st_role(p_brand uuid)
returns text language sql stable security definer set search_path = public as $$
  select case when public.st_is_super() then 'owner'
    else (select role from st_members where user_id = auth.uid() and brand_id = p_brand and active) end;
$$;
revoke all on function public.st_is_super() from public, anon;
revoke all on function public.st_role(uuid) from public, anon;
grant execute on function public.st_is_super() to authenticated;
grant execute on function public.st_role(uuid) to authenticated;

-- Reads: owners/admins read their brand; staff read the menu; supers read all.
-- Every write goes through the Edge Function (service role), so cards stay in step.
do $$
declare t text;
begin
  foreach t in array array['st_brands','st_supers','st_members','st_customers','st_menu','st_visits','st_visit_items','st_rule_done','st_redeems','st_blasts'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon', t);
    execute format('grant select on public.%I to authenticated', t);
  end loop;
end $$;
revoke select on public.st_supers from authenticated;

drop policy if exists "st read brands" on public.st_brands;
create policy "st read brands" on public.st_brands for select to authenticated using (public.st_role(id) is not null);
drop policy if exists "st read members" on public.st_members;
create policy "st read members" on public.st_members for select to authenticated using (public.st_role(brand_id) in ('owner','admin'));
drop policy if exists "st read menu" on public.st_menu;
create policy "st read menu" on public.st_menu for select to authenticated using (public.st_role(brand_id) is not null);
do $$
declare t text;
begin
  foreach t in array array['st_customers','st_visits','st_visit_items','st_redeems','st_blasts'] loop
    execute format('drop policy if exists "st admins read" on public.%I', t);
    execute format('create policy "st admins read" on public.%I for select to authenticated using (public.st_role(brand_id) in (''owner'',''admin''))', t);
  end loop;
end $$;
drop policy if exists "st admins read" on public.st_rule_done;
create policy "st admins read" on public.st_rule_done for select to authenticated
  using (exists (select 1 from st_customers c where c.id = customer_id and public.st_role(c.brand_id) in ('owner','admin')));

-- ---------------------------------------------------------------- add a visit (atomic)
create or replace function public.st_add_visit(
  p_id uuid, p_staff uuid, p_staff_name text, p_delta integer, p_bonus integer,
  p_amount numeric, p_source text, p_items jsonb, p_note text
) returns jsonb language plpgsql security definer set search_path = public as $$
declare n integer; v bigint; b uuid;
begin
  update st_customers set orders = orders + p_delta, last_visit_at = now() where id = p_id returning orders, brand_id into n, b;
  if n is null then raise exception 'not found'; end if;
  insert into st_visits (brand_id, customer_id, staff_id, staff_name, delta, orders_after, amount, source, bonus, note)
  values (b, p_id, p_staff, p_staff_name, p_delta, n, p_amount, coalesce(p_source, 'scan'), coalesce(p_bonus, 0), p_note)
  returning id into v;
  insert into st_visit_items (brand_id, visit_id, customer_id, menu_id, name, qty, price)
  select b, v, p_id, nullif(i->>'menu_id', '')::uuid, i->>'name', greatest(1, coalesce((i->>'qty')::int, 1)), nullif(i->>'price', '')::numeric
  from jsonb_array_elements(coalesce(p_items, '[]'::jsonb)) i where coalesce(i->>'name', '') <> '';
  return jsonb_build_object('orders', n, 'visit_id', v);
end $$;
revoke all on function public.st_add_visit(uuid, uuid, text, integer, integer, numeric, text, jsonb, text) from public, anon, authenticated;

-- ---------------------------------------------------------------- brand dashboard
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
  with v as (select * from st_visits where brand_id = p_brand and not undone and source <> 'admin' and created_at >= p0),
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
      (select count(*) from (select customer_id from st_visits where brand_id = p_brand and not undone and source <> 'admin' group by customer_id having count(*) >= 2) x
        where customer_id in (select customer_id from cur)) as returning_active,
      (select count(*) from st_customers where brand_id = p_brand) as customers,
      (select count(*) from st_customers where brand_id = p_brand and orders >= 2) as returning_all,
      (select count(*) from st_visits where brand_id = p_brand and not undone and source <> 'admin') as orders_all,
      (select coalesce(sum(amount), 0) from st_visits where brand_id = p_brand and not undone and source <> 'admin') as revenue_all,
      (select count(*) from cur where amount is not null) as orders_with_amount,
      (select count(*) from st_redeems where brand_id = p_brand and created_at >= t0) as redeems,
      (select count(*) from st_customers where brand_id = p_brand and pin_set) as pages_opened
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
    'by_orders', (select coalesce(jsonb_object_agg(o, n), '{}'::jsonb) from (select orders as o, count(*) as n from st_customers where brand_id = p_brand group by orders) x),
    'pass_failed', (select count(*) from st_customers where brand_id = p_brand and not pass_ok)
  ) into r;
  return r;
end $$;
revoke all on function public.st_dash(uuid, integer) from public, anon;
grant execute on function public.st_dash(uuid, integer) to authenticated;

-- ---------------------------------------------------------------- hub (Stampet team)
create or replace function public.st_hub()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare r jsonb;
begin
  if not public.st_is_super() then raise exception 'not allowed'; end if;
  select coalesce(jsonb_agg(x order by x.created_at), '[]'::jsonb) into r from (
    select b.id, b.slug, b.name, b.color, b.color2, b.char_name, b.demo, b.active, b.created_at,
      (select count(*) from st_customers c where c.brand_id = b.id) as customers,
      (select count(*) from st_customers c where c.brand_id = b.id and c.created_at >= now() - interval '7 days') as new_7d,
      (select count(*) from st_visits v where v.brand_id = b.id and not v.undone and v.source <> 'admin' and v.created_at >= now() - interval '7 days') as orders_7d,
      (select count(*) from st_visits v where v.brand_id = b.id and not v.undone and v.source <> 'admin' and v.created_at >= now() - interval '30 days') as orders_30d,
      (select coalesce(sum(amount), 0) from st_visits v where v.brand_id = b.id and not v.undone and v.created_at >= now() - interval '30 days') as revenue_30d,
      (select max(created_at) from st_visits v where v.brand_id = b.id and not v.undone) as last_order_at,
      (select count(*) from st_members m where m.brand_id = b.id and m.active) as team,
      (select coalesce(jsonb_agg(n order by dd), '[]'::jsonb) from (
         select g::date as dd, (select count(*) from st_visits v where v.brand_id = b.id and not v.undone and (v.created_at at time zone 'Africa/Cairo')::date = g::date) as n
         from generate_series((now() at time zone 'Africa/Cairo')::date - 13, (now() at time zone 'Africa/Cairo')::date, interval '1 day') g) s) as spark
    from st_brands b) x;
  return r;
end $$;
revoke all on function public.st_hub() from public, anon;
grant execute on function public.st_hub() to authenticated;

-- ---------------------------------------------------------------- brands: Lil Kitchen (from lk_*) and Dara's (demo)
insert into public.st_brands (slug, name, color, color2, char_name, demo, settings)
values ('lilkitchen', 'Lil Kitchen', '#D9582B', '#2A1A12', 'Semsem', false, '{"org_name": "Lil Kitchen", "cooldown_min": 20, "join_open": true, "ask_items": "optional", "rules": [], "instagram": "https://www.instagram.com/lilkitchen.eg", "order_url": "https://online.lilkitchen.shop", "hotline": "19377", "how": "Every order moves Semsem closer to his sold-out show. Each new look opens a new secret order and a new secret message.", "welcome": "Semsem is here! Show this card when you order and watch him grow.", "strips": {"mode": "order", "count": 35}, "levels": [{"at": 1, "name": "The Seed", "place": "I planted my seed", "secret": "The Demo", "order": "One tender with a cup of Lil sauce.", "msg": "One seed, one mic, one order down. Four more and I hit the street.", "back": "You found the back of the card. Most people never look here. Whisper \"Semsem sent me\" at the counter and see who smiles."}, {"at": 5, "name": "The Cypher", "place": "I hit the street", "secret": "The Freestyle", "order": "Any two sauces, mixed into one.", "msg": "I hit the street! Your new secret order is open.", "back": "Semsem wrote his first line: \"Started on the bun, now the whole street knows.\" He says the second line comes at order 10."}, {"at": 10, "name": "The Studio", "place": "I’m in the studio", "secret": "The Remix", "order": "The Cheetos sandwich with Dynamite sauce.", "msg": "I’m in the studio! Your new secret order is open.", "back": "Studio rule number one: nobody touches the Dynamite sauce while Semsem is recording. He learned the hard way."}, {"at": 20, "name": "On Tour", "place": "I’m on tour", "secret": "The Feature", "order": "The Hulk, with Nashville slaw as a guest.", "msg": "I’m on tour! The crowd caught me. Your new secret order is open.", "back": "The crowd caught him, but he dropped his left shoe. If you find it, it is very, very small."}, {"at": 35, "name": "Sold Out", "place": "the show is sold out", "secret": "Backstage Box", "order": "Box 6, plus a dip that nobody else can get.", "msg": "SOLD OUT. You were here from the first seed. Come backstage.", "back": "You were here when he was one seed on a bun. He remembers. This show was for you."}]}'::jsonb)
on conflict (slug) do nothing;

insert into public.st_brands (slug, name, color, color2, char_name, demo, settings)
values ('daras', 'Dara’s Ice Cream', '#CD006A', '#3B1F2B', 'Honey', true, jsonb_build_object(
  'org_name', 'Dara’s Ice Cream', 'cooldown_min', 30, 'join_open', true, 'ask_items', 'optional', 'rules', '[]'::jsonb,
  'instagram', 'https://www.instagram.com/darasicecream', 'order_url', '', 'hotline', '',
  'how', 'Every visit helps Honey grow, from a drop of milk to the neon cone. Every new phase opens a real treat.',
  'welcome', 'Brr! Honey is here. Show this card at the till and watch Honey grow.',
  'strips', jsonb_build_object('mode', 'level', 'count', 10),
  'levels', jsonb_build_array(
    jsonb_build_object('at', 1,  'name', 'Milk Drop',          'place', 'I become Sweet Cream',   'secret', 'Welcome topping', 'order', 'A free honeycomb topping on your next scoop.', 'msg', 'A drop of milk with big dreams. Welcome!', 'back', 'Every scoop starts with a drop. Yours just did.'),
    jsonb_build_object('at', 7,  'name', 'Sweet Cream',        'place', 'I start churning',       'secret', 'Waffle upgrade', 'order', 'Free waffle cone upgrade.', 'msg', 'Whipped with sugar! Your waffle upgrade is open.', 'back', 'Honey practised the swirl 200 times. Only 199 were messy.'),
    jsonb_build_object('at', 17, 'name', 'Churning',           'place', 'I get my first scoop',   'secret', 'Belgian dip', 'order', 'Free Belgian chocolate dipped cone.', 'msg', 'Spinning in the churn! Belgian dip unlocked.', 'back', 'Made from scratch. Dizzy, but proud.'),
    jsonb_build_object('at', 27, 'name', 'First Scoop',        'place', 'I turn Honeycomb',       'secret', 'Dara’s Affogato', 'order', 'A free Dara’s Affogato.', 'msg', 'A real scoop in a pink cup! Affogato unlocked.', 'back', 'Honey tried the pink cup on. Refused to take it off.'),
    jsonb_build_object('at', 38, 'name', 'Honeycomb',          'place', 'I get an almond crown',  'secret', 'Double scoop', 'order', 'A free double scoop.', 'msg', 'The famous one! Double scoop unlocked.', 'back', 'The flavour everyone orders first. Now it’s you.'),
    jsonb_build_object('at', 53, 'name', 'Caramelised Almond', 'place', 'I go green',             'secret', 'Ice cream biscuit', 'order', 'Free ice cream on a biscuit.', 'msg', 'Almond crown on! Biscuit treat unlocked.', 'back', 'Crowned in almonds. Still humble. Mostly.'),
    jsonb_build_object('at', 69, 'name', 'Pistachio',          'place', 'I get dipped',           'secret', 'Cake slice', 'order', 'A free slice of ice cream cake.', 'msg', 'Gone green! Cake slice unlocked.', 'back', 'Pistachio pieces and a leaf. Very fancy now.'),
    jsonb_build_object('at', 89, 'name', 'Belgian Dip',        'place', 'I stack three tall',     'secret', 'Tub to take home', 'order', 'A free tub to take home.', 'msg', 'Dipped in Belgian chocolate! Tub unlocked.', 'back', 'Honey went into the chocolate sink. Came out legendary.'),
    jsonb_build_object('at', 110,'name', 'Triple Stack',       'place', 'I glow like the neon',   'secret', 'Seasonal dessert', 'order', 'A free dessert of the season.', 'msg', 'Three scoops tall! Seasonal treat unlocked.', 'back', 'Three scoops and a cherry. Balance: questionable.'),
    jsonb_build_object('at', 136,'name', 'The Neon Cone',      'place', 'the neon cone',          'secret', 'The whole cake', 'order', 'A whole ice cream cake.', 'msg', 'THE NEON CONE. You made Honey glow.', 'back', 'Made with passion. You were here from the first drop.')
  )))
on conflict (slug) do nothing;

-- One-time copy of Lil Kitchen's old data (only if the old lk_* tables exist and nothing is copied yet).
do $$
declare b uuid;
begin
  select id into b from st_brands where slug = 'lilkitchen';
  if to_regclass('public.lk_customers') is null then return; end if;
  if exists (select 1 from st_customers where brand_id = b) then return; end if;
  execute 'update st_brands set settings = settings || (coalesce((select data from lk_settings where id = 1), ''{}''::jsonb) - ''strips'' - ''character'') where id = $1' using b;
  execute 'insert into st_members (user_id, brand_id, name, login, role, active)
           select user_id, $1, name, login, case when role = ''admin'' then ''owner'' else ''staff'' end, active from lk_members on conflict do nothing' using b;
  execute 'insert into st_supers (user_id, name) select user_id, name from lk_members
           where role = ''admin'' and login like ''%@%'' and login not like ''%@staff.%'' on conflict do nothing';
  execute 'insert into st_customers (id, brand_id, code, name, phone, orders, serial, share_url, google_url, pass_ok, source, created_by, created_at, last_visit_at)
           select id, $1, code, name, phone, orders, serial, share_url, google_url, pass_ok, source, created_by, created_at, last_visit_at from lk_customers on conflict do nothing' using b;
  if to_regclass('public.lk_menu') is not null then
    execute 'insert into st_menu (id, brand_id, name, category, price, active, sort, created_at)
             select id, $1, name, category, price, active, sort, created_at from lk_menu on conflict do nothing' using b;
    execute 'insert into st_visits (id, brand_id, customer_id, staff_id, staff_name, delta, bonus, orders_after, amount, source, undone, note, created_at)
             overriding system value
             select id, $1, customer_id, staff_id, staff_name, delta, bonus, orders_after, amount, case when source = ''foodics'' then ''scan'' else source end, undone, note, created_at from lk_visits on conflict do nothing' using b;
    execute 'insert into st_visit_items (brand_id, visit_id, customer_id, menu_id, name, qty, price, created_at)
             select $1, visit_id, customer_id, menu_id, name, qty, price, created_at from lk_visit_items' using b;
    execute 'insert into st_rule_done select customer_id, rule_id, visit_id, created_at from lk_rule_done on conflict do nothing';
  else
    execute 'insert into st_visits (id, brand_id, customer_id, staff_id, staff_name, delta, orders_after, undone, note, created_at)
             overriding system value
             select id, $1, customer_id, staff_id, staff_name, delta, orders_after, undone, note, created_at from lk_visits on conflict do nothing' using b;
  end if;
  perform setval(pg_get_serial_sequence('public.st_visits', 'id'), greatest((select coalesce(max(id), 1) from st_visits), 1));
end $$;

-- =============================================================================
-- MAKE YOURSELF STAMPET ADMIN (sees every brand on wantdeg.com). Change the email and run:
--
--   insert into public.st_supers (user_id, name)
--   select id, 'Ahmed' from auth.users where lower(email) = lower('YOUR-EMAIL-HERE')
--   on conflict do nothing;
-- =============================================================================

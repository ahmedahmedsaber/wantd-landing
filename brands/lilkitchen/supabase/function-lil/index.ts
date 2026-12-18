// Lil Kitchen loyalty API (Supabase Edge Function in the wantd project, Deno). Deploy with JWT verification OFF:
// it checks the signed-in user itself, and the public join page has no login.
//
// POST ?action=join              public   {name, phone}             new customer + Wallet card
// POST ?action=me                signed   {}                        role and name
// POST ?action=lookup            staff+   {q}                       find by card code / phone / name
// POST ?action=visit             staff+   {id, force?}              +1 visit, updates the card on the phone
// POST ?action=customer_create   staff+   {name, phone}             new customer at the counter
// POST ?action=customer_update   admin    {id, name, phone, orders}
// POST ?action=customer_delete   admin    {id}                      also voids the card on every phone
// POST ?action=resync            admin    {id}                      push the card again after a failed update
// POST ?action=visit_undo        admin    {visit_id}
// POST ?action=staff_create      admin    {name, login, password, role}
// POST ?action=staff_update      admin    {user_id, name?, role?, active?, password?}
// POST ?action=staff_delete      admin    {user_id}
// POST ?action=settings_save     admin    {data}
// POST ?action=menu_save         admin    {items:[{id?, name, category, price, active, sort}]}
// POST ?action=menu_delete       admin    {id}
// POST ?action=foodics_status    admin    {}                        connection + webhook URL
// POST ?action=foodics_start     admin    {}                        returns the Foodics authorize URL
// GET  ?action=foodics_callback  Foodics  (OAuth redirect)
// POST ?action=foodics_webhook&k=KEY  Foodics  order events → card progress, items, sales
// POST ?action=foodics_sync_menu admin    {}                        pull the menu from Foodics
// POST ?action=foodics_disconnect admin   {}
//
// Secrets (Dashboard → Edge Functions → Secrets):
//   WALLETWALLET_API_KEY   ww_live_...   (Pro plan: live updates and images)
//   LIL_SITE_URL           https://lilkitchen.wantdeg.com   (card images are served from /img/)
//   FOODICS_CLIENT_ID      } only once Foodics gives you a developer app
//   FOODICS_CLIENT_SECRET  }
//   FOODICS_ENV            sandbox | live   (default sandbox)
// SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are provided automatically.

import { createClient } from 'npm:@supabase/supabase-js@2.49.1';

const WW_KEY = Deno.env.get('WALLETWALLET_API_KEY') ?? '';
const SITE = (Deno.env.get('LIL_SITE_URL') ?? 'https://lilkitchen.wantdeg.com').replace(/\/+$/, '');
const WW = 'https://api.walletwallet.dev/api/passes';
const STAFF_DOMAIN = 'staff.lilkitchen.wantdeg.com'; // usernames become username@this (never emailed)
const FOODICS_LIVE = (Deno.env.get('FOODICS_ENV') ?? 'sandbox') === 'live';
const FOODICS_API = FOODICS_LIVE ? 'https://api.foodics.com' : 'https://api-sandbox.foodics.com';
const FOODICS_CONSOLE = FOODICS_LIVE ? 'https://console.foodics.com' : 'https://console-sandbox.foodics.com';
const STRIPS = 35; // img/strip1..35 have the progress bar drawn in; the level thresholds match them

const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'apikey, authorization, content-type, x-client-info',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });
class Oops extends Error {
  constructor(public code: string, public status = 400) { super(code); }
}

/* ---------------- Settings (texts are editable in the admin; thresholds are fixed to the images) ------------ */

type Level = { at: number; name: string; place: string; secret: string; order: string; msg: string; back: string };
// Item rewards: 'extra' = ordering any of these items adds bonus progress every time;
// 'collect' = trying `need` different items from the list gives a one-time bonus.
type Rule = { id: string; kind: 'extra' | 'collect'; label: string; items: string[]; need: number; bonus: number; active: boolean };
type Settings = {
  character: string; cooldown_min: number; join_open: boolean; ask_items: 'optional' | 'off'; rules: Rule[];
  instagram: string; order_url: string; hotline: string; how: string; welcome: string;
  levels: Level[];
};
export const DEFAULTS: Settings = {
  character: 'Semsem',
  cooldown_min: 20,
  join_open: true,
  ask_items: 'optional',
  rules: [],
  instagram: 'https://www.instagram.com/lilkitchen.eg',
  order_url: 'https://online.lilkitchen.shop',
  hotline: '19377',
  how: 'Every order moves Semsem closer to his sold-out show. Each new look opens a new secret order and a new secret message.',
  welcome: 'Semsem is here! Show this card when you order and watch him grow.',
  levels: [
    { at: 1, name: 'The Seed', place: 'I planted my seed', secret: 'The Demo', order: 'One tender with a cup of Lil sauce.',
      msg: 'One seed, one mic, one order down. Four more and I hit the street.',
      back: 'You found the back of the card. Most people never look here. Whisper "Semsem sent me" at the counter and see who smiles.' },
    { at: 5, name: 'The Cypher', place: 'I hit the street', secret: 'The Freestyle', order: 'Any two sauces, mixed into one.',
      msg: 'I hit the street! Your new secret order is open.',
      back: 'Semsem wrote his first line: "Started on the bun, now the whole street knows." He says the second line comes at order 10.' },
    { at: 10, name: 'The Studio', place: 'I’m in the studio', secret: 'The Remix', order: 'The Cheetos sandwich with Dynamite sauce.',
      msg: 'I’m in the studio! Your new secret order is open.',
      back: 'Studio rule number one: nobody touches the Dynamite sauce while Semsem is recording. He learned the hard way.' },
    { at: 20, name: 'On Tour', place: 'I’m on tour', secret: 'The Feature', order: 'The Hulk, with Nashville slaw as a guest.',
      msg: 'I’m on tour! The crowd caught me. Your new secret order is open.',
      back: 'The crowd caught him, but he dropped his left shoe. If you find it, it is very, very small.' },
    { at: 35, name: 'Sold Out', place: 'the show is sold out', secret: 'Backstage Box', order: 'Box 6, plus a dip that nobody else can get.',
      msg: 'SOLD OUT. You were here from the first seed. Come backstage.',
      back: 'You were here when he was one seed on a bun. He remembers. This show was for you.' },
  ],
};
const THRESHOLDS = DEFAULTS.levels.map((l) => l.at);

async function settings(): Promise<Settings> {
  const { data } = await db.from('lk_settings').select('data').eq('id', 1).maybeSingle();
  const s = { ...DEFAULTS, ...((data?.data as Partial<Settings>) ?? {}) };
  const lv = Array.isArray(s.levels) && s.levels.length === DEFAULTS.levels.length ? s.levels : DEFAULTS.levels;
  s.levels = lv.map((l, i) => ({ ...DEFAULTS.levels[i], ...l, at: THRESHOLDS[i] }));
  s.rules = Array.isArray(s.rules) ? s.rules : [];
  return s;
}

/* ---------------- The Wallet card ---------------- */

const NUM = 'Zero One Two Three Four Five Six Seven Eight Nine Ten Eleven Twelve Thirteen Fourteen Fifteen'.split(' ');
const ord = (n: number) => (n === 1 ? '1 order' : `${n} orders`);
export function levelIndex(n: number, s: Settings) {
  let i = 0;
  s.levels.forEach((l, k) => { if (n >= l.at) i = k; });
  return i;
}

export function passBody(c: { code: string; name: string; orders: number }, s: Settings, note?: string, extra: { label: string; value: string }[] = []) {
  const n = Math.max(0, c.orders);
  const i = levelIndex(n, s);
  const lv = s.levels[i];
  const next = s.levels[i + 1];
  const unlocked = n >= 1;
  let msg = note ?? '';
  if (!msg) {
    if (n === 0) msg = s.welcome;
    else if (n === lv.at) msg = lv.msg;
    else if (next) {
      const left = next.at - n;
      msg = `${NUM[left] ?? left} ${left === 1 ? 'order' : 'orders'} and ${next.place}. Don’t leave me on mute.`;
    } else msg = `Order ${n}. ${s.character} is still on stage for you.`;
  }
  const secondary = [
    { label: s.character.toUpperCase().slice(0, 64), value: lv.name },
    { label: 'SECRET ORDER', value: unlocked ? 'Unlocked' : 'First order' },
  ];
  if (next) secondary.push({ label: ('NEXT: ' + next.name).toUpperCase().slice(0, 64), value: ord(next.at - n) });
  const back = [
    { label: '🤫 SECRET MESSAGE', value: unlocked ? lv.back : `Your first order wakes ${s.character} up. Then flip this card again.` },
    { label: ('🔓 SECRET ORDER: ' + lv.secret).toUpperCase().slice(0, 64), value: unlocked ? lv.order : 'Opens with your first order.' },
    ...extra,
    { label: 'Card holder', value: c.name },
    { label: 'Card code', value: c.code },
    { label: 'How it works', value: s.how },
  ];
  if (s.instagram) back.push({ label: 'Instagram', value: s.instagram });
  if (s.order_url) back.push({ label: 'Order online', value: s.order_url });
  if (s.hotline) back.push({ label: 'Hotline', value: s.hotline });
  return {
    organizationName: 'Lil Kitchen',
    description: `${s.character} loyalty card`,
    logoText: ' ',
    wideLogoURL: `${SITE}/img/wordmark.png`,
    iconURL: `${SITE}/img/icon.png`,
    stripURL: `${SITE}/img/strip${Math.min(Math.max(n, 1), STRIPS)}.png`,
    color: '#D9582B',
    barcodeValue: c.code,
    barcodeFormat: 'QR',
    barcodeAltText: c.code,
    headerFields: [{ label: 'ORDERS', value: String(n) }],
    secondaryFields: secondary,
    backFields: back,
    notification: msg.slice(0, 256),
  };
}

async function ww(method: string, url: string, body?: unknown) {
  if (!WW_KEY) throw new Oops('wallet_key_missing', 500);
  const r = await fetch(url, {
    method,
    headers: { Authorization: `Bearer ${WW_KEY}`, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const t = await r.text();
  if (!r.ok) {
    console.error('walletwallet', method, r.status, t.slice(0, 300));
    throw new Oops(r.status === 429 ? 'wallet_limit' : 'wallet_error', 502);
  }
  try { return JSON.parse(t); } catch { return {}; }
}

async function challengeFields(customerId: string, s: Settings) {
  const out: { label: string; value: string }[] = [];
  const rules = s.rules.filter((r) => r.active);
  if (!rules.length) return out;
  const { data: tried } = await db.from('lk_visit_items').select('menu_id').eq('customer_id', customerId).not('menu_id', 'is', null);
  const { data: done } = await db.from('lk_rule_done').select('rule_id').eq('customer_id', customerId);
  const have = new Set((tried ?? []).map((x) => x.menu_id as string));
  const fin = new Set((done ?? []).map((x) => x.rule_id as string));
  for (const r of rules.slice(0, 3)) {
    if (r.kind === 'collect') {
      const got = Math.min(r.need, r.items.filter((i) => have.has(i)).length);
      out.push({ label: ('🎯 ' + r.label).toUpperCase().slice(0, 64), value: fin.has(r.id) ? `Done! +${r.bonus} bonus added.` : `${got} of ${r.need} tried. Finish it for +${r.bonus}.` });
    } else {
      out.push({ label: ('⚡ ' + r.label).toUpperCase().slice(0, 64), value: `Counts +${r.bonus} extra every time you order it.` });
    }
  }
  return out;
}

async function pushCard(c: { id: string; code: string; name: string; orders: number; serial: string | null }, s: Settings, note?: string) {
  if (!c.serial) return false;
  try {
    await ww('PUT', `${WW}/${c.serial}`, passBody(c, s, note, await challengeFields(c.id, s)));
    await db.from('lk_customers').update({ pass_ok: true }).eq('id', c.id);
    return true;
  } catch (e) {
    console.error(e);
    await db.from('lk_customers').update({ pass_ok: false }).eq('id', c.id);
    return false;
  }
}

/* ---------------- Helpers ---------------- */

const CODE_ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function newCode() {
  const b = crypto.getRandomValues(new Uint8Array(6));
  return 'LK' + Array.from(b, (x) => CODE_ABC[x % CODE_ABC.length]).join('');
}
function phoneOf(v: unknown) {
  let p = String(v ?? '').replace(/[^\d+]/g, '').replace(/^\+?20/, '0').replace(/^0020/, '0');
  if (p.length === 10 && p.startsWith('1')) p = '0' + p;
  if (!/^01[0125]\d{8}$/.test(p)) throw new Oops('bad_phone');
  return p;
}
function nameOf(v: unknown) {
  const n = String(v ?? '').replace(/\s+/g, ' ').trim();
  if (n.length < 2 || n.length > 60) throw new Oops('bad_name');
  return n;
}
function loginOf(v: unknown) {
  const l = String(v ?? '').trim().toLowerCase();
  if (l.includes('@')) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(l)) throw new Oops('bad_login');
    return { login: l, email: l };
  }
  if (!/^[a-z0-9._-]{3,30}$/.test(l)) throw new Oops('bad_login');
  return { login: l, email: `${l}@${STAFF_DOMAIN}` };
}
const CUSTOMER_COLS = 'id, code, name, phone, orders, serial, share_url, google_url, pass_ok, source, created_at, last_visit_at';

async function createCustomer(name: string, phone: string, source: string, by: string | null) {
  const s = await settings();
  const { data: ex } = await db.from('lk_customers').select(CUSTOMER_COLS).eq('phone', phone).maybeSingle();
  if (ex) return { customer: ex, existed: true };
  const code = newCode();
  const card = await ww('POST', WW, passBody({ code, name, orders: 0 }, s));
  const { data, error } = await db.from('lk_customers').insert({
    code, name, phone, orders: 0, serial: card.serialNumber ?? null, share_url: card.shareUrl ?? null,
    google_url: card.googleSaveUrl ?? null, source, created_by: by,
  }).select(CUSTOMER_COLS).single();
  if (error) {
    if (card.serialNumber) await ww('DELETE', `${WW}/${card.serialNumber}`).catch(() => {});
    if (error.code === '23505') throw new Oops('phone_taken');
    throw error;
  }
  return { customer: data, existed: false };
}

type Who = { id: string; email: string; role: 'admin' | 'staff'; name: string };
async function who(req: Request): Promise<Who> {
  const jwt = (req.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '');
  if (!jwt) throw new Oops('signin', 401);
  const { data, error } = await db.auth.getUser(jwt);
  if (error || !data.user) throw new Oops('signin', 401);
  const u = data.user;
  const { data: m } = await db.from('lk_members').select('name, role, active').eq('user_id', u.id).maybeSingle();
  if (m?.active) return { id: u.id, email: u.email ?? '', role: m.role, name: m.name };
  throw new Oops('no_access', 403);
}
const needAdmin = (w: Who) => { if (w.role !== 'admin') throw new Oops('admins_only', 403); };

/* ---------------- Actions ---------------- */

async function join(b: Record<string, unknown>) {
  if (b.website) return json({ ok: true }); // bots fill the hidden field
  const s = await settings();
  if (!s.join_open) throw new Oops('join_closed', 403);
  const since = new Date(Date.now() - 10 * 60 * 1000).toISOString();
  const { count } = await db.from('lk_customers').select('id', { count: 'exact', head: true }).eq('source', 'join').gte('created_at', since);
  if ((count ?? 0) > 60) throw new Oops('busy', 429);
  const { customer, existed } = await createCustomer(nameOf(b.name), phoneOf(b.phone), 'join', null);
  return json({ ok: true, existed, url: customer.share_url, google: customer.google_url, character: s.character });
}

async function lookup(b: Record<string, unknown>) {
  const q = String(b.q ?? '').trim();
  if (!q) return json({ results: [] });
  const code = q.toUpperCase().match(/LK[A-Z0-9]{6}/)?.[0];
  let rows;
  if (code) rows = (await db.from('lk_customers').select(CUSTOMER_COLS).eq('code', code).limit(1)).data;
  else if (/^[\d+\s-]{4,}$/.test(q)) {
    const digits = q.replace(/\D/g, '').replace(/^20/, '').replace(/^0/, '');
    rows = (await db.from('lk_customers').select(CUSTOMER_COLS).like('phone', `%${digits}%`).limit(10)).data;
  } else rows = (await db.from('lk_customers').select(CUSTOMER_COLS).ilike('name', `%${q.replace(/[%_]/g, '')}%`).limit(10)).data;
  const s = await settings();
  return json({ results: (rows ?? []).map((c) => withLevel(c, s)) });
}

function withLevel(c: Record<string, unknown>, s: Settings) {
  const n = Number(c.orders) || 0;
  const i = levelIndex(n, s);
  const next = s.levels[i + 1];
  return {
    ...c, level: i + 1, level_name: s.levels[i].name,
    next_name: next?.name ?? null, next_left: next ? next.at - n : null,
    secrets: n >= 1 ? s.levels.slice(0, i + 1).map((l) => ({ name: l.secret, order: l.order })) : [],
  };
}

type Item = { menu_id: string | null; name: string; qty: number; price: number | null };

// Turn [{menu_id, qty}] from the staff screen into clean items using the real menu.
async function itemsFrom(raw: unknown): Promise<Item[]> {
  const list = Array.isArray(raw) ? raw.slice(0, 40) : [];
  const ids = [...new Set(list.map((x) => String((x as Record<string, unknown>)?.menu_id ?? '')).filter(Boolean))];
  if (!ids.length) return [];
  const { data: menu } = await db.from('lk_menu').select('id, name, price').in('id', ids);
  const byId = new Map((menu ?? []).map((m) => [m.id, m]));
  const out: Item[] = [];
  for (const x of list as Record<string, unknown>[]) {
    const m = byId.get(String(x?.menu_id ?? ''));
    if (!m) continue;
    out.push({ menu_id: m.id, name: m.name, qty: Math.min(50, Math.max(1, Math.floor(Number(x.qty) || 1))), price: m.price });
  }
  return out;
}

// Work out bonus progress from item rewards. Returns the bonus and which one-time rules finished.
async function bonusFor(customerId: string, items: Item[], s: Settings) {
  let bonus = 0; const why: string[] = []; const finished: string[] = [];
  const rules = s.rules.filter((r) => r.active && r.items.length);
  if (!rules.length || !items.length) return { bonus, why, finished };
  const now = new Set(items.map((i) => i.menu_id).filter(Boolean) as string[]);
  let before: Set<string> | null = null, done: Set<string> | null = null;
  for (const r of rules) {
    if (r.kind === 'extra') {
      if (r.items.some((i) => now.has(i))) { bonus += r.bonus; why.push(r.label); }
      continue;
    }
    if (!before) {
      const { data } = await db.from('lk_visit_items').select('menu_id').eq('customer_id', customerId).not('menu_id', 'is', null);
      before = new Set((data ?? []).map((x) => x.menu_id as string));
      const { data: d2 } = await db.from('lk_rule_done').select('rule_id').eq('customer_id', customerId);
      done = new Set((d2 ?? []).map((x) => x.rule_id as string));
    }
    if (done!.has(r.id)) continue;
    const got = r.items.filter((i) => before!.has(i) || now.has(i)).length;
    if (got >= r.need) { bonus += r.bonus; why.push(r.label); finished.push(r.id); }
  }
  return { bonus: Math.min(bonus, 20), why, finished };
}

// Shared by the staff scan and Foodics: add one order (+bonus) with its items, then update the card.
async function addOrder(c: Record<string, any>, s: Settings, o: {
  staff: string | null; staffName: string; items: Item[]; amount: number | null; source: string; ext?: string | null; branch?: string | null;
}) {
  const { bonus, why, finished } = await bonusFor(c.id, o.items, s);
  const { data: up, error } = await db.rpc('lk_add_visit2', {
    p_id: c.id, p_staff: o.staff, p_staff_name: o.staffName, p_delta: 1 + bonus, p_bonus: bonus,
    p_amount: o.amount, p_source: o.source, p_ext: o.ext ?? null, p_branch: o.branch ?? null,
    p_items: o.items, p_note: why.length ? 'Bonus: ' + why.join(', ') : null,
  });
  if (error) { if (error.code === '23505') throw new Oops('duplicate'); throw error; }
  const res = up as { orders: number; visit_id: number };
  if (finished.length) await db.from('lk_rule_done').insert(finished.map((rule_id) => ({ customer_id: c.id, rule_id, visit_id: res.visit_id })));
  const fresh: any = { ...c, orders: res.orders, last_visit_at: new Date().toISOString() };
  const before = levelIndex(c.orders, s), after = levelIndex(fresh.orders, s);
  const levelUp = after > before || (c.orders === 0 && fresh.orders >= 1);
  const note = !levelUp && bonus ? `Bonus +${bonus}: ${why.join(', ')}! ${fresh.orders} orders now.` : undefined;
  const pushed = await pushCard(fresh, s, note);
  return { pushed, levelUp, bonus, why, fresh: { ...fresh, pass_ok: pushed } };
}

async function visit(b: Record<string, unknown>, w: Who) {
  const s = await settings();
  const { data: c } = await db.from('lk_customers').select(CUSTOMER_COLS).eq('id', String(b.id ?? '')).maybeSingle();
  if (!c) throw new Oops('not_found', 404);
  const cool = Math.max(0, Number(s.cooldown_min) || 0);
  if (cool && c.last_visit_at && !(b.force && w.role === 'admin')) {
    const mins = (Date.now() - new Date(c.last_visit_at).getTime()) / 60000;
    if (mins < cool) return json({ ok: false, error: 'cooldown', minutes_ago: Math.floor(mins), cooldown: cool, customer: withLevel(c, s) });
  }
  const items = await itemsFrom(b.items);
  let amount: number | null = b.amount === '' || b.amount == null ? null : Number(b.amount);
  if (amount !== null && (!Number.isFinite(amount) || amount < 0 || amount > 100000)) throw new Oops('bad_amount');
  if (amount === null && items.length && items.every((i) => i.price != null)) amount = items.reduce((a, i) => a + i.qty * (i.price ?? 0), 0);
  const r = await addOrder(c, s, { staff: w.id, staffName: w.name, items, amount, source: 'scan' });
  return json({ ok: true, pushed: r.pushed, level_up: r.levelUp, bonus: r.bonus, bonus_why: r.why, customer: withLevel(r.fresh, s) });
}

async function customerUpdate(b: Record<string, unknown>) {
  const s = await settings();
  const { data: c } = await db.from('lk_customers').select(CUSTOMER_COLS).eq('id', String(b.id ?? '')).maybeSingle();
  if (!c) throw new Oops('not_found', 404);
  const patch: Record<string, unknown> = {};
  if (b.name !== undefined) patch.name = nameOf(b.name);
  if (b.phone !== undefined) patch.phone = phoneOf(b.phone);
  if (b.orders !== undefined) {
    const o = Math.floor(Number(b.orders));
    if (!Number.isFinite(o) || o < 0 || o > 9999) throw new Oops('bad_orders');
    patch.orders = o;
  }
  const { data, error } = await db.from('lk_customers').update(patch).eq('id', c.id).select(CUSTOMER_COLS).single();
  if (error) { if (error.code === '23505') throw new Oops('phone_taken'); throw error; }
  if (patch.orders !== undefined && patch.orders !== c.orders) {
    await db.from('lk_visits').insert({ customer_id: c.id, staff_name: 'Admin change', delta: (patch.orders as number) - c.orders, orders_after: patch.orders, note: 'set by admin' });
  }
  const pushed = await pushCard(data, s);
  return json({ ok: true, pushed, customer: withLevel({ ...data, pass_ok: pushed }, s) });
}

async function customerDelete(b: Record<string, unknown>) {
  const { data: c } = await db.from('lk_customers').select('id, serial').eq('id', String(b.id ?? '')).maybeSingle();
  if (!c) throw new Oops('not_found', 404);
  if (c.serial) await ww('DELETE', `${WW}/${c.serial}`).catch((e) => console.error('void failed', e));
  await db.from('lk_customers').delete().eq('id', c.id);
  return json({ ok: true });
}

async function visitUndo(b: Record<string, unknown>) {
  const { data: v } = await db.from('lk_visits').select('*').eq('id', Number(b.visit_id)).maybeSingle();
  if (!v || v.undone) throw new Oops('not_found', 404);
  const { data: c } = await db.from('lk_customers').select(CUSTOMER_COLS).eq('id', v.customer_id).maybeSingle();
  if (!c) throw new Oops('not_found', 404);
  const orders = Math.max(0, c.orders - v.delta);
  await db.from('lk_visits').update({ undone: true }).eq('id', v.id);
  await db.from('lk_rule_done').delete().eq('visit_id', v.id);
  const { data } = await db.from('lk_customers').update({ orders }).eq('id', c.id).select(CUSTOMER_COLS).single();
  const pushed = await pushCard(data!, await settings());
  return json({ ok: true, pushed });
}

async function staffCreate(b: Record<string, unknown>) {
  const name = nameOf(b.name);
  const { login, email } = loginOf(b.login);
  const password = String(b.password ?? '');
  if (password.length < 8) throw new Oops('short_password');
  const role = b.role === 'admin' ? 'admin' : 'staff';
  const { data: ex } = await db.from('lk_members').select('user_id').eq('login', login).maybeSingle();
  if (ex) throw new Oops('login_taken');
  const { data, error } = await db.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { lil: true, name } });
  if (error || !data.user) { console.error(error); throw new Oops(/already/i.test(error?.message ?? '') ? 'login_taken' : 'create_failed'); }
  const { error: e2 } = await db.from('lk_members').insert({ user_id: data.user.id, name, login, role });
  if (e2) { await db.auth.admin.deleteUser(data.user.id); throw e2; }
  return json({ ok: true });
}

async function staffUpdate(b: Record<string, unknown>, w: Who) {
  const id = String(b.user_id ?? '');
  const { data: m } = await db.from('lk_members').select('*').eq('user_id', id).maybeSingle();
  if (!m) throw new Oops('not_found', 404);
  if (id === w.id && (b.active === false || b.role === 'staff')) throw new Oops('not_yourself');
  const patch: Record<string, unknown> = {};
  if (b.name !== undefined) patch.name = nameOf(b.name);
  if (b.role !== undefined) patch.role = b.role === 'admin' ? 'admin' : 'staff';
  if (b.active !== undefined) patch.active = !!b.active;
  if (Object.keys(patch).length) await db.from('lk_members').update(patch).eq('user_id', id);
  if (b.password) {
    if (String(b.password).length < 8) throw new Oops('short_password');
    const { error } = await db.auth.admin.updateUserById(id, { password: String(b.password) });
    if (error) throw error;
  }
  if (b.active === false) await db.auth.admin.signOut?.(id).catch?.(() => {});
  return json({ ok: true });
}

async function staffDelete(b: Record<string, unknown>, w: Who) {
  const id = String(b.user_id ?? '');
  if (id === w.id) throw new Oops('not_yourself');
  const { data: m } = await db.from('lk_members').select('user_id').eq('user_id', id).maybeSingle();
  if (!m) throw new Oops('not_found', 404);
  await db.auth.admin.deleteUser(id); // cascades to lk_members
  return json({ ok: true });
}

async function settingsSave(b: Record<string, unknown>) {
  const d = (b.data ?? {}) as Partial<Settings>;
  const clean: Settings = { ...DEFAULTS, ...d } as Settings;
  const txt = (v: unknown, max: number) => String(v ?? '').trim().slice(0, max);
  clean.character = txt(clean.character, 24) || DEFAULTS.character;
  clean.cooldown_min = Math.min(720, Math.max(0, Math.floor(Number(clean.cooldown_min) || 0)));
  clean.join_open = !!clean.join_open;
  clean.ask_items = d.ask_items === 'off' ? 'off' : 'optional';
  const rules = Array.isArray(d.rules) ? d.rules.slice(0, 12) : [];
  clean.rules = rules.map((r, i) => ({
    id: txt(r?.id, 40) || crypto.randomUUID().slice(0, 8) + i,
    kind: r?.kind === 'collect' ? 'collect' : 'extra',
    label: txt(r?.label, 40) || 'Item reward',
    items: (Array.isArray(r?.items) ? r.items : []).map((x) => txt(x, 40)).filter(Boolean).slice(0, 60),
    need: Math.min(30, Math.max(1, Math.floor(Number(r?.need) || 1))),
    bonus: Math.min(10, Math.max(1, Math.floor(Number(r?.bonus) || 1))),
    active: r?.active !== false,
  }));
  for (const k of ['instagram', 'order_url', 'hotline'] as const) clean[k] = txt(clean[k], 200);
  clean.how = txt(clean.how, 250) || DEFAULTS.how;
  clean.welcome = txt(clean.welcome, 200) || DEFAULTS.welcome;
  const lv = Array.isArray(d.levels) ? d.levels : DEFAULTS.levels;
  clean.levels = DEFAULTS.levels.map((def, i) => {
    const l = (lv[i] ?? {}) as Partial<Level>;
    return {
      at: def.at,
      name: txt(l.name, 40) || def.name, place: txt(l.place, 60) || def.place,
      secret: txt(l.secret, 30) || def.secret, order: txt(l.order, 200) || def.order,
      msg: txt(l.msg, 200) || def.msg, back: txt(l.back, 400) || def.back,
    };
  });
  await db.from('lk_settings').upsert({ id: 1, data: clean, updated_at: new Date().toISOString() });
  return json({ ok: true, data: clean });
}


/* ---------------- Menu ---------------- */

async function menuSave(b: Record<string, unknown>) {
  const list = Array.isArray(b.items) ? b.items.slice(0, 300) : [];
  const txt = (v: unknown, max: number) => String(v ?? '').trim().slice(0, max);
  const rows = list.map((x: any, i) => {
    const name = txt(x?.name, 80);
    if (!name) throw new Oops('bad_item');
    const price = x?.price === '' || x?.price == null ? null : Number(x.price);
    if (price !== null && (!Number.isFinite(price) || price < 0 || price > 100000)) throw new Oops('bad_price');
    const row: Record<string, unknown> = { name, category: txt(x?.category, 40) || 'Other', price, active: x?.active !== false, sort: Number.isFinite(+x?.sort) ? +x.sort : i };
    if (x?.id) row.id = String(x.id);
    return row;
  });
  const withId = rows.filter((r) => r.id), noId = rows.filter((r) => !r.id);
  if (withId.length) { const { error } = await db.from('lk_menu').upsert(withId); if (error) throw error; }
  if (noId.length) { const { error } = await db.from('lk_menu').insert(noId); if (error) throw error; }
  return json({ ok: true });
}

/* ---------------- Foodics ---------------- */
// Docs: developers.foodics.com/guides/partnership_authentication_process, apidocs.foodics.com/core/webhooks.html

async function foodicsRow() {
  const { data } = await db.from('lk_foodics').select('*').eq('id', 1).maybeSingle();
  return data as Record<string, any> | null;
}
async function fapi(token: string, path: string) {
  const r = await fetch(`${FOODICS_API}/v5${path}`, { headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' } });
  if (!r.ok) { console.error('foodics', path, r.status, (await r.text()).slice(0, 300)); throw new Oops('foodics_error', 502); }
  return await r.json();
}
const fnUrl = (req: Request) => {
  const name = new URL(req.url).pathname.split('/').filter(Boolean).pop() ?? 'lil';
  return `${Deno.env.get('SUPABASE_URL')}/functions/v1/${name}`;
};
const fdate = (v: unknown) => (v ? new Date(String(v).replace(' ', 'T') + (String(v).endsWith('Z') ? '' : 'Z')).toISOString() : new Date().toISOString());

async function foodicsStatus(req: Request) {
  const f = await foodicsRow();
  return json({
    ready: !!Deno.env.get('FOODICS_CLIENT_ID') && !!Deno.env.get('FOODICS_CLIENT_SECRET'),
    env: FOODICS_LIVE ? 'live' : 'sandbox',
    connected: !!f?.token, business: f?.business_name ?? null, connected_at: f?.connected_at ?? null,
    last_event_at: f?.last_event_at ?? null, last_sync_at: f?.last_sync_at ?? null,
    redirect_url: `${fnUrl(req)}?action=foodics_callback`,
    webhook_url: f ? `${fnUrl(req)}?action=foodics_webhook&k=${f.webhook_key}` : null,
  });
}

async function foodicsStart() {
  const id = Deno.env.get('FOODICS_CLIENT_ID');
  if (!id) throw new Oops('foodics_not_ready');
  const state = crypto.randomUUID();
  await db.from('lk_foodics').update({ state }).eq('id', 1);
  return json({ url: `${FOODICS_CONSOLE}/authorize?client_id=${encodeURIComponent(id)}&state=${state}` });
}

async function foodicsCallback(req: Request) {
  const u = new URL(req.url);
  const back = (msg: string) => Response.redirect(`${SITE}/#foodics=${encodeURIComponent(msg)}`, 302);
  const f = await foodicsRow();
  if (!f?.state || u.searchParams.get('state') !== f.state) return back('state');
  const r = await fetch(`${FOODICS_API}/oauth/token`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      grant_type: 'authorization_code', code: u.searchParams.get('code'),
      client_id: Deno.env.get('FOODICS_CLIENT_ID'), client_secret: Deno.env.get('FOODICS_CLIENT_SECRET'),
      redirect_uri: `${fnUrl(req)}?action=foodics_callback`,
    }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.access_token) { console.error('foodics token', r.status, JSON.stringify(j).slice(0, 300)); return back('token'); }
  let ref = null, name = null;
  try { const me = await fapi(j.access_token, '/whoami'); ref = me?.data?.business?.reference ?? null; name = me?.data?.business?.name ?? null; } catch { /* keep token anyway */ }
  await db.from('lk_foodics').update({ token: j.access_token, business_ref: ref, business_name: name, state: null, connected_at: new Date().toISOString() }).eq('id', 1);
  return back('connected');
}

async function foodicsSyncMenu() {
  const f = await foodicsRow();
  if (!f?.token) throw new Oops('foodics_not_connected');
  let page = 1, n = 0;
  while (page <= 40) {
    const r = await fapi(f.token, `/products?include=category&page=${page}`);
    const rows = (r?.data ?? []).map((p: any) => ({
      foodics_id: String(p.id), name: String(p.name ?? 'Item').slice(0, 80), category: String(p.category?.name ?? 'Other').slice(0, 40),
      price: p.price ?? null, active: p.is_active !== false,
    }));
    if (rows.length) { const { error } = await db.from('lk_menu').upsert(rows, { onConflict: 'foodics_id' }); if (error) throw error; n += rows.length; }
    if (!r?.links?.next || !rows.length) break;
    page++;
  }
  await db.from('lk_foodics').update({ last_sync_at: new Date().toISOString() }).eq('id', 1);
  return json({ ok: true, items: n });
}

// Foodics sends order events here. We answer at once (Foodics waits only 5 s) and work in the background.
async function foodicsWebhook(req: Request, b: Record<string, any>) {
  const f = await foodicsRow();
  const k = new URL(req.url).searchParams.get('k') ?? '';
  if (!f?.token || !k || k !== f.webhook_key) return json({ ok: false }, 401);
  if (f.business_ref && b?.business?.reference && String(b.business.reference) !== String(f.business_ref)) return json({ ok: false }, 403);
  const id = b?.order?.id;
  if (!id || !/^order\./.test(String(b?.event ?? '')) && !/^customer\.order\./.test(String(b?.event ?? ''))) return json({ ok: true });
  const work = handleFoodicsOrder(f.token, String(id)).catch((e) => console.error('foodics order', id, e));
  // @ts-ignore EdgeRuntime exists on Supabase
  if (typeof EdgeRuntime !== 'undefined') EdgeRuntime.waitUntil(work); else await work;
  return json({ ok: true });
}

async function handleFoodicsOrder(token: string, id: string) {
  // Re-read the order from Foodics, so a fake webhook can never add progress.
  const r = await fapi(token, `/orders/${encodeURIComponent(id)}?include=customer,branch,products.product`);
  const o = r?.data;
  if (!o) return;
  await db.from('lk_foodics').update({ last_event_at: new Date().toISOString() }).eq('id', 1);
  let customer: Record<string, any> | null = null;
  const ph = o.customer?.phone ? String(o.customer.phone) : '';
  if (ph) {
    try {
      const phone = phoneOf((o.customer.dial_code ? '+' + o.customer.dial_code : '') + ph);
      customer = (await db.from('lk_customers').select(CUSTOMER_COLS).eq('phone', phone).maybeSingle()).data;
    } catch { /* not an Egyptian mobile */ }
  }
  const status = Number(o.status);
  await db.from('lk_pos_orders').upsert({
    ext_id: id, total: o.total_price ?? null, branch: o.branch?.name ?? null, customer_id: customer?.id ?? null,
    status, created_at: fdate(o.closed_at ?? o.created_at),
  });
  if (!customer) return;
  const { data: had } = await db.from('lk_visits').select('id, undone').eq('ext_id', id).maybeSingle();
  if (status === 4 && !had) {
    const s = await settings();
    const items: Item[] = [];
    for (const p of o.products ?? []) {
      const pid = p.product?.id ? String(p.product.id) : null;
      let menuId: string | null = null;
      if (pid) {
        const { data: m } = await db.from('lk_menu').upsert({ foodics_id: pid, name: String(p.product?.name ?? 'Item').slice(0, 80), category: 'Other' }, { onConflict: 'foodics_id', ignoreDuplicates: true }).select('id').maybeSingle();
        menuId = m?.id ?? (await db.from('lk_menu').select('id').eq('foodics_id', pid).maybeSingle()).data?.id ?? null;
      }
      items.push({ menu_id: menuId, name: String(p.product?.name ?? 'Item').slice(0, 80), qty: Math.max(1, Math.round(Number(p.quantity) || 1)), price: p.unit_price ?? null });
    }
    try {
      await addOrder(customer, s, { staff: null, staffName: 'Foodics', items, amount: o.total_price ?? null, source: 'foodics', ext: id, branch: o.branch?.name ?? null });
    } catch (e) { if (!(e instanceof Oops && e.code === 'duplicate')) throw e; }
  } else if ([3, 5, 7].includes(status) && had && !had.undone) {
    await visitUndo({ visit_id: had.id });
  }
}

/* ---------------- Router ---------------- */

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  const action = new URL(req.url).searchParams.get('action') ?? '';
  if (req.method === 'GET' && action === 'foodics_callback') return await foodicsCallback(req).catch((e) => { console.error(e); return Response.redirect(`${SITE}/#foodics=error`, 302); });
  if (req.method !== 'POST') return json({ error: 'method' }, 405);
  try {
    const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;
    if (action === 'foodics_webhook') return await foodicsWebhook(req, b);
    if (action === 'join') return await join(b);
    if (action === 'defaults') return json({ data: DEFAULTS });
    const w = await who(req);
    switch (action) {
      case 'me': return json({ id: w.id, role: w.role, name: w.name, settings: await settings() });
      case 'lookup': return await lookup(b);
      case 'visit': return await visit(b, w);
      case 'customer_create': {
        const s = await settings();
        const r = await createCustomer(nameOf(b.name), phoneOf(b.phone), 'staff', w.id);
        return json({ ok: true, existed: r.existed, customer: withLevel(r.customer, s) });
      }
    }
    needAdmin(w);
    switch (action) {
      case 'customer_update': return await customerUpdate(b);
      case 'customer_delete': return await customerDelete(b);
      case 'resync': {
        const { data: c } = await db.from('lk_customers').select(CUSTOMER_COLS).eq('id', String(b.id ?? '')).maybeSingle();
        if (!c) throw new Oops('not_found', 404);
        return json({ ok: true, pushed: await pushCard(c, await settings()) });
      }
      case 'visit_undo': return await visitUndo(b);
      case 'staff_create': return await staffCreate(b);
      case 'staff_update': return await staffUpdate(b, w);
      case 'staff_delete': return await staffDelete(b, w);
      case 'settings_save': return await settingsSave(b);
      case 'menu_save': return await menuSave(b);
      case 'menu_delete': { await db.from('lk_menu').delete().eq('id', String(b.id ?? '')); return json({ ok: true }); }
      case 'foodics_status': return await foodicsStatus(req);
      case 'foodics_start': return await foodicsStart();
      case 'foodics_sync_menu': return await foodicsSyncMenu();
      case 'foodics_disconnect': { await db.from('lk_foodics').update({ token: null, business_ref: null, business_name: null, connected_at: null }).eq('id', 1); return json({ ok: true }); }
    }
    return json({ error: 'unknown_action' }, 404);
  } catch (e) {
    if (e instanceof Oops) return json({ error: e.code }, e.status);
    console.error(e);
    return json({ error: 'server' }, 500);
  }
});

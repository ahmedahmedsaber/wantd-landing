// Stampet API: living Wallet loyalty cards for many brands (Supabase Edge Function, Deno).
// Deploy with "Verify JWT" OFF: it checks sign-in itself, and customer pages have no login.
//
// Public:   brand_public · ref_info · join · char_status · char_pin · char_get · char_save · char_feed
// Signed:   me
// Staff+:   lookup · visit · customer_create · redeem · today
// Admin:    customer_update · customer_delete · resync · pin_reset · visit_undo · staff_create · staff_update
//           staff_delete · settings_save · menu_save · menu_delete · blast · branches_save · branch_delete
// Stampet:  brand_create · brand_update
//
// Secrets: WALLETWALLET_API_KEY (WalletWallet Pro key). Optional: SITE_URL (default https://www.wantdeg.com).
// SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are provided by Supabase.

import { createClient } from 'npm:@supabase/supabase-js@2.49.1';

const WW_KEY = Deno.env.get('WALLETWALLET_API_KEY') ?? '';
const SITE = (Deno.env.get('SITE_URL') ?? 'https://www.wantdeg.com').replace(/\/+$/, '');
const WW = 'https://api.walletwallet.dev/api/passes';
const SECRET = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const db = createClient(Deno.env.get('SUPABASE_URL')!, SECRET, { auth: { persistSession: false, autoRefreshToken: false } });

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'apikey, authorization, content-type, x-client-info',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });
class Oops extends Error { constructor(public code: string, public status = 400) { super(code); } }
const txt = (v: unknown, max: number) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
// deno-lint-ignore no-explicit-any
type Any = any;

/* ================================================================ brands & settings */

type Level = { at: number; name: string; place: string; secret: string; order: string; msg: string; back: string };
type Rule = { id: string; kind: 'extra' | 'collect'; label: string; items: string[]; need: number; bonus: number; active: boolean };
type Settings = {
  org_name: string; cooldown_min: number; join_open: boolean; ask_items: 'optional' | 'off'; rules: Rule[];
  instagram: string; order_url: string; hotline: string; how: string; welcome: string;
  strips: { mode: 'order' | 'level' | 'none'; count: number }; levels: Level[]; referral_bonus: number;
};
type Brand = { id: string; slug: string; name: string; color: string; color2: string; char_name: string; demo: boolean; active: boolean; settings: Settings };

const BASE: Omit<Settings, 'levels' | 'org_name'> = {
  cooldown_min: 20, join_open: true, ask_items: 'optional', rules: [], instagram: '', order_url: '', hotline: '',
  how: 'Every visit helps your character grow. Every new look opens a treat.', welcome: 'Show this card at the counter and watch me grow.',
  strips: { mode: 'none', count: 0 }, referral_bonus: 2,
};
function settingsOf(b: Any): Settings {
  const s = { ...BASE, org_name: b.name, ...(b.settings ?? {}) } as Settings;
  s.levels = (Array.isArray(s.levels) && s.levels.length ? s.levels : [{ at: 1, name: 'Level 1', place: 'level 1', secret: 'Welcome treat', order: 'A welcome treat.', msg: 'Welcome!', back: 'Hi!' }])
    .map((l: Any) => ({ at: Math.max(1, Math.floor(+l.at || 1)), name: String(l.name ?? ''), place: String(l.place ?? ''), secret: String(l.secret ?? ''), order: String(l.order ?? ''), msg: String(l.msg ?? ''), back: String(l.back ?? '') }))
    .sort((a, c) => a.at - c.at);
  s.rules = Array.isArray(s.rules) ? s.rules : [];
  return s;
}
async function brandBy(slug: unknown): Promise<Brand> {
  const { data } = await db.from('st_brands').select('*').eq('slug', String(slug ?? '').toLowerCase()).maybeSingle();
  if (!data || !data.active) throw new Oops('no_brand', 404);
  return { ...data, settings: settingsOf(data) } as Brand;
}
const levelIndex = (n: number, s: Settings) => { let i = -1; s.levels.forEach((l, k) => { if (n >= l.at) i = k; }); return i; };

/* ================================================================ Wallet card */

const NUM = 'Zero One Two Three Four Five Six Seven Eight Nine Ten Eleven Twelve Thirteen Fourteen Fifteen'.split(' ');
const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`;

function passBody(b: Brand, c: Any, note?: string, extra: { label: string; value: string }[] = []) {
  const s = b.settings, n = Math.max(0, c.orders | 0), i = levelIndex(n, s);
  const lv = s.levels[Math.max(0, i)], next = s.levels[i + 1];
  const unlocked = i >= 0;
  let msg = note ?? '';
  if (!msg) {
    if (!unlocked) msg = s.welcome;
    else if (n === lv.at) msg = lv.msg;
    else if (next) { const left = next.at - n; msg = `${NUM[left] ?? left} ${left === 1 ? 'visit' : 'visits'} and ${next.place}. Don’t leave me waiting!`; }
    else msg = `Visit ${n}. ${b.char_name} is still glowing for you.`;
  }
  const secondary = [
    { label: b.char_name.toUpperCase().slice(0, 64), value: unlocked ? lv.name : 'Waking up' },
    { label: 'TREAT', value: unlocked ? 'Unlocked' : 'First visit' },
  ];
  if (next) secondary.push({ label: ('NEXT: ' + next.name).toUpperCase().slice(0, 64), value: plural(next.at - n, 'visit') });
  const back = [
    { label: `✨ PLAY WITH YOUR ${b.char_name}`.toUpperCase().slice(0, 64), value: `${SITE}/c/${c.token}` },
    { label: '🤫 SECRET MESSAGE', value: unlocked ? lv.back : `Your first visit wakes ${b.char_name} up. Then flip this card again.` },
    { label: ('🎁 ' + (unlocked ? lv.secret : 'Your first treat')).toUpperCase().slice(0, 64), value: unlocked ? lv.order : 'Opens with your first visit.' },
    ...extra,
    { label: 'Card holder', value: c.name }, { label: 'Card code', value: c.code }, { label: 'How it works', value: s.how },
  ];
  if (s.instagram) back.push({ label: 'Instagram', value: s.instagram });
  if (s.order_url) back.push({ label: 'Order online', value: s.order_url });
  if (s.hotline) back.push({ label: 'Hotline', value: s.hotline });
  const img = `${SITE}/brands/${b.slug}/img`;
  const body: Any = {
    organizationName: s.org_name || b.name, description: `${b.char_name} loyalty card`, logoText: ' ',
    wideLogoURL: `${img}/wordmark.png`, iconURL: `${img}/icon.png`, color: b.color,
    barcodeValue: c.code, barcodeFormat: 'QR', barcodeAltText: c.code,
    headerFields: [{ label: 'VISITS', value: String(n) }], secondaryFields: secondary, backFields: back,
    notification: msg.slice(0, 256),
  };
  const st = s.strips ?? { mode: 'none', count: 0 };
  if (st.mode === 'order' && st.count) body.stripURL = `${img}/strip${Math.min(Math.max(n, 1), st.count)}.png`;
  if (st.mode === 'level' && st.count) body.stripURL = `${img}/strip${Math.min(Math.max(i + 1, 1), st.count)}.png`;
  // The customer's own dressed-up picture, made on the character page, while it still matches their level.
  if (c.strip_url && (c.strip_level | 0) === i + 1) body.stripURL = c.strip_url;
  return body;
}

async function ww(method: string, url: string, body?: unknown) {
  if (!WW_KEY) throw new Oops('wallet_key_missing', 500);
  const r = await fetch(url, { method, headers: { Authorization: `Bearer ${WW_KEY}`, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const t = await r.text();
  if (!r.ok) { console.error('walletwallet', method, r.status, t.slice(0, 300)); throw new Oops(r.status === 429 ? 'wallet_limit' : 'wallet_error', 502); }
  try { return JSON.parse(t); } catch { return {}; }
}

async function challengeFields(b: Brand, customerId: string) {
  const out: { label: string; value: string }[] = [];
  const rules = b.settings.rules.filter((r) => r.active);
  if (!rules.length) return out;
  const { data: tried } = await db.from('st_visit_items').select('menu_id').eq('customer_id', customerId).not('menu_id', 'is', null);
  const { data: done } = await db.from('st_rule_done').select('rule_id').eq('customer_id', customerId);
  const have = new Set((tried ?? []).map((x) => x.menu_id)), fin = new Set((done ?? []).map((x) => x.rule_id));
  for (const r of rules.slice(0, 3)) {
    if (r.kind === 'collect') {
      const got = Math.min(r.need, r.items.filter((i) => have.has(i)).length);
      out.push({ label: ('🎯 ' + r.label).toUpperCase().slice(0, 64), value: fin.has(r.id) ? `Done! +${r.bonus} bonus added.` : `${got} of ${r.need} tried. Finish it for +${r.bonus}.` });
    } else out.push({ label: ('⚡ ' + r.label).toUpperCase().slice(0, 64), value: `Counts +${r.bonus} extra every time.` });
  }
  return out;
}

async function pushCard(b: Brand, c: Any, note?: string) {
  if (!c.serial) return false;
  try {
    await ww('PUT', `${WW}/${c.serial}`, passBody(b, c, note, await challengeFields(b, c.id)));
    await db.from('st_customers').update({ pass_ok: true }).eq('id', c.id);
    return true;
  } catch (e) {
    console.error(e);
    await db.from('st_customers').update({ pass_ok: false }).eq('id', c.id);
    return false;
  }
}

/* ================================================================ helpers */

const CODE_ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const prefixOf = (b: Brand) => (b.slug.replace(/[^a-z]/g, '').slice(0, 2) || 'st').toUpperCase();
const newCode = (b: Brand) => prefixOf(b) + Array.from(crypto.getRandomValues(new Uint8Array(6)), (x) => CODE_ABC[x % CODE_ABC.length]).join('');
function phoneOf(v: unknown) {
  let p = String(v ?? '').replace(/[^\d+]/g, '').replace(/^\+?20/, '0').replace(/^0020/, '0');
  if (p.length === 10 && p.startsWith('1')) p = '0' + p;
  if (!/^01[0125]\d{8}$/.test(p)) throw new Oops('bad_phone');
  return p;
}
function nameOf(v: unknown) { const n = txt(v, 60); if (n.length < 2) throw new Oops('bad_name'); return n; }
function pinOf(v: unknown) { const p = String(v ?? ''); if (!/^\d{4}$/.test(p)) throw new Oops('bad_pin'); return p; }
function loginOf(v: unknown, slug: string) {
  const l = String(v ?? '').trim().toLowerCase();
  if (l.includes('@')) { if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(l)) throw new Oops('bad_login'); return { login: l, email: l }; }
  if (!/^[a-z0-9._-]{3,30}$/.test(l)) throw new Oops('bad_login');
  return { login: l, email: `${l}@staff.${slug}.wantdeg.com` };
}
const COLS = 'id, brand_id, code, token, name, phone, orders, serial, share_url, google_url, pass_ok, source, created_at, last_visit_at, look, pin_set, referred_by, referral_paid, feed_last, feed_streak, feed_best, hearts, strip_url, strip_level, strip_at';
const cairoDay = (d = new Date()) => d.toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' });
const cairoHour = (t: string) => +new Date(t).toLocaleString('en-US', { timeZone: 'Africa/Cairo', hour: 'numeric', hourCycle: 'h23' });
const firstName = (n: unknown) => String(n ?? '').split(' ')[0];

function withLevel(b: Brand, c: Any, redeemed: number[] = []) {
  const s = b.settings, n = c.orders | 0, i = levelIndex(n, s), next = s.levels[i + 1];
  return {
    ...c, level: i + 1, level_name: i >= 0 ? s.levels[i].name : 'Waking up',
    next_name: next?.name ?? null, next_left: next ? next.at - n : null, next_at: next?.at ?? null, prev_at: i >= 0 ? s.levels[i].at : 0,
    treats: s.levels.slice(0, i + 1).map((l, k) => ({ level: k + 1, name: l.secret, order: l.order, redeemed: redeemed.includes(k + 1) })),
  };
}
async function redeemedOf(customerId: string) {
  const { data } = await db.from('st_redeems').select('level').eq('customer_id', customerId);
  return (data ?? []).map((r) => r.level as number);
}

async function createCustomer(b: Brand, name: string, phone: string, source: string, by: string | null, refId: string | null = null) {
  const { data: ex } = await db.from('st_customers').select(COLS).eq('brand_id', b.id).eq('phone', phone).maybeSingle();
  if (ex) return { customer: ex, existed: true };
  const code = newCode(b), token = crypto.randomUUID().replace(/-/g, '');
  const card = await ww('POST', WW, passBody(b, { code, name, orders: 0, token }));
  const { data, error } = await db.from('st_customers').insert({
    brand_id: b.id, code, token, name, phone, orders: 0, serial: card.serialNumber ?? null, share_url: card.shareUrl ?? null,
    google_url: card.googleSaveUrl ?? null, source, created_by: by, referred_by: refId,
  }).select(COLS).single();
  if (error) {
    if (card.serialNumber) await ww('DELETE', `${WW}/${card.serialNumber}`).catch(() => {});
    if (error.code === '23505') throw new Oops('phone_taken');
    throw error;
  }
  return { customer: data, existed: false };
}

/* ================================================================ PIN + character page session */

const enc = new TextEncoder();
const hex = (b: ArrayBuffer) => Array.from(new Uint8Array(b), (x) => x.toString(16).padStart(2, '0')).join('');
async function pinHash(pin: string, salt?: string) {
  salt = salt ?? hex(crypto.getRandomValues(new Uint8Array(16)).buffer);
  const key = await crypto.subtle.importKey('raw', enc.encode(pin), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(salt), iterations: 100000 }, key, 256);
  return `${salt}:${hex(bits)}`;
}
async function hmac(data: string) {
  const key = await crypto.subtle.importKey('raw', enc.encode(SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', key, enc.encode(data))).slice(0, 40);
}
async function makeSession(cid: string) { const exp = Date.now() + 1000 * 60 * 60 * 24 * 60; return `${exp}.${await hmac(`${cid}.${exp}`)}`; }
async function checkSession(cid: string, s: unknown) {
  const [exp, sig] = String(s ?? '').split('.');
  if (!exp || !sig || +exp < Date.now() || sig !== await hmac(`${cid}.${exp}`)) throw new Oops('session', 401);
}
async function byToken(token: unknown) {
  const t = String(token ?? '');
  if (!/^[a-f0-9]{32}$/.test(t)) throw new Oops('not_found', 404);
  const { data: c } = await db.from('st_customers').select(COLS).eq('token', t).maybeSingle();
  if (!c) throw new Oops('not_found', 404);
  const { data: b } = await db.from('st_brands').select('*').eq('id', c.brand_id).single();
  return { c, b: { ...b, settings: settingsOf(b) } as Brand };
}
const brandPublic = (b: Brand) => ({ slug: b.slug, name: b.name, color: b.color, color2: b.color2, char_name: b.char_name, demo: b.demo, join_open: b.settings.join_open });

function feedOf(c: Any) {
  const today = cairoDay(), yest = cairoDay(new Date(Date.now() - 86400000));
  const alive = c.feed_last === today || c.feed_last === yest;
  return { fed_today: c.feed_last === today, streak: alive ? c.feed_streak | 0 : 0, best: c.feed_best | 0, hearts: c.hearts | 0 };
}

type Badge = { id: string; icon: string; name: string; desc: string; earned: boolean };

async function charData(b: Brand, c: Any) {
  const s = b.settings, red = await redeemedOf(c.id), w = withLevel(b, c, red);
  const count = (q: Any) => q.then((r: Any) => r.count ?? 0);
  const [vis, recent, tried, menu, branches, friends, ups, ahead, total] = await Promise.all([
    db.from('st_visits').select('created_at, branch_id, source').eq('customer_id', c.id).eq('undone', false).order('id', { ascending: false }).limit(1000).then((r) => r.data ?? []),
    db.from('st_visits').select('id, created_at, delta, bonus, source, note, st_visit_items(name, qty), st_branches(name)').eq('customer_id', c.id).eq('undone', false).order('id', { ascending: false }).limit(8).then((r) => r.data ?? []),
    db.from('st_visit_items').select('menu_id').eq('customer_id', c.id).not('menu_id', 'is', null).then((r) => new Set((r.data ?? []).map((x) => x.menu_id))),
    db.from('st_menu').select('id, name, category').eq('brand_id', b.id).eq('active', true).order('sort').then((r) => r.data ?? []),
    db.from('st_branches').select('id, name').eq('brand_id', b.id).eq('active', true).order('sort').then((r) => r.data ?? []),
    db.from('st_customers').select('name, orders, look, referral_paid, created_at').eq('referred_by', c.id).order('created_at', { ascending: false }).limit(50).then((r) => r.data ?? []),
    db.from('st_level_ups').select('level, reached_at').eq('customer_id', c.id).order('level').then((r) => r.data ?? []),
    count(db.from('st_customers').select('id', { count: 'exact', head: true }).eq('brand_id', b.id).gt('orders', c.orders | 0)),
    count(db.from('st_customers').select('id', { count: 'exact', head: true }).eq('brand_id', b.id)),
  ]);
  // How many people reached each of my levels before me.
  const ranks = await Promise.all(ups.map(async (u: Any) => ({
    level: u.level, at: u.reached_at,
    rank: 1 + await count(db.from('st_level_ups').select('customer_id', { count: 'exact', head: true }).eq('brand_id', b.id).eq('level', u.level).lt('reached_at', u.reached_at)),
  })));
  const scans = vis.filter((v: Any) => v.source !== 'referral' && v.source !== 'admin');
  const been = new Set(scans.map((v: Any) => v.branch_id).filter(Boolean));
  const hours = scans.map((v: Any) => cairoHour(v.created_at));
  const triedMenu = menu.filter((m: Any) => tried.has(m.id)).length;
  const came = friends.filter((f: Any) => f.referral_paid).length, feed = feedOf(c);
  const L = s.levels, last = L.length, nameOfLv = (n: number) => L[n - 1]?.name ?? 'Level ' + n;
  const B = (id: string, icon: string, name: string, desc: string, earned: boolean): Badge => ({ id, icon, name, desc, earned: !!earned });
  const badges: Badge[] = [
    B('first', '🎉', 'Hello!', 'Make your first visit', c.orders >= 1),
    B('regular', '⭐', 'Regular', 'Reach 10 visits', c.orders >= 10),
    B('early', '🌅', 'Early bird', 'Visit before 11am', hours.some((h) => h < 11)),
    B('night', '🌙', 'Night owl', 'Visit after 10pm', hours.some((h) => h >= 22 || h < 4)),
    B('streak3', '🔥', 'On fire', `Feed ${b.char_name} 3 days in a row`, feed.best >= 3),
    B('streak7', '💖', 'Best friends', `Feed ${b.char_name} 7 days in a row`, feed.best >= 7),
    B('friend', '🤝', 'Plus one', 'A friend joins with your link and visits', came >= 1),
    B('squad', '👯', 'Squad goals', '3 friends join with your link and visit', came >= 3),
    ...(menu.length >= 3 ? [B('taster', '😋', 'Taster', `Try ${Math.min(5, menu.length)} different items`, triedMenu >= Math.min(5, menu.length)),
      B('menu', '🏆', 'Menu master', 'Try everything on the menu', triedMenu >= menu.length)] : []),
    ...(branches.length >= 2 ? [B('explorer', '🗺️', 'Explorer', 'Visit every branch', branches.every((x: Any) => been.has(x.id)))] : []),
    B('top10', '🏅', 'Top 10', `Be one of the 10 biggest ${b.char_name} fans`, c.orders >= 1 && ahead < 10),
  ];
  // Early-arrival badges: first 10 (and the very first) to reach a level.
  for (const r of ranks) {
    if (r.rank === 1) badges.push(B('first_' + r.level, '🥇', `First to ${nameOfLv(r.level)}`, `The very first to reach ${nameOfLv(r.level)}`, true));
    else if (r.rank <= 10) badges.push(B('pioneer_' + r.level, '🚀', `Early ${nameOfLv(r.level)}`, `#${r.rank} to reach ${nameOfLv(r.level)}`, true));
  }
  const lastRank = ranks.find((r) => r.level === last);
  badges.push(B('legend', '👑', `Top 10 ${nameOfLv(last)}`, `Be one of the first 10 to reach ${nameOfLv(last)}`, !!lastRank && lastRank.rank <= 10));
  const mine = ranks.find((r) => r.level === w.level);
  return {
    brand: { ...brandPublic(b), instagram: s.instagram, order_url: s.order_url, referral_bonus: s.referral_bonus },
    me: {
      first: firstName(c.name), orders: c.orders, level: w.level, level_name: w.level_name, next_name: w.next_name,
      next_left: w.next_left, next_at: w.next_at, prev_at: w.prev_at, last_visit_at: c.last_visit_at, created_at: c.created_at, look: c.look ?? {}, code: c.code, strip_level: c.strip_url ? c.strip_level : null,
      rank: c.orders >= 1 ? ahead + 1 : null, customers: total, level_rank: mine?.rank ?? null,
    },
    feed, badges,
    levels: L.map((l, k) => ({ level: k + 1, at: l.at, name: l.name, secret: k < w.level ? l.secret : null, order: k < w.level ? l.order : null, back: k < w.level ? l.back : null, redeemed: red.includes(k + 1), rank: ranks.find((r) => r.level === k + 1)?.rank ?? null })),
    tried: menu.map((m: Any) => ({ id: m.id, name: m.name, category: m.category, tried: tried.has(m.id) })),
    branches: branches.map((x: Any) => ({ name: x.name, visited: been.has(x.id) })),
    friends: friends.map((f: Any) => ({ first: firstName(f.name), level: levelIndex(f.orders, s) + 1, look: f.look ?? {}, came: !!f.referral_paid, at: f.created_at })),
    history: recent.map((x: Any) => ({ at: x.created_at, delta: x.delta, bonus: x.bonus, source: x.source, note: x.source === 'referral' ? x.note : null, branch: x.st_branches?.name ?? null, items: (x.st_visit_items ?? []).map((i: Any) => i.name) })),
  };
}

/* ================================================================ who is calling */

type Who = { id: string; email: string; super: boolean; name: string };
type Ctx = Who & { role: 'owner' | 'admin' | 'staff'; brand: Brand };
async function who(req: Request): Promise<Who> {
  const jwt = (req.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '');
  const { data, error } = await db.auth.getUser(jwt);
  if (!jwt || error || !data.user) throw new Oops('signin', 401);
  const { data: sp } = await db.from('st_supers').select('name').eq('user_id', data.user.id).maybeSingle();
  return { id: data.user.id, email: data.user.email ?? '', super: !!sp, name: sp?.name ?? (data.user.user_metadata?.name ?? '') };
}
async function ctxFor(w: Who, slug: unknown): Promise<Ctx> {
  const brand = await brandBy(slug);
  if (w.super) return { ...w, role: 'owner', brand, name: w.name || 'Stampet' };
  const { data: m } = await db.from('st_members').select('name, role, active').eq('user_id', w.id).eq('brand_id', brand.id).maybeSingle();
  if (!m?.active) throw new Oops('no_access', 403);
  return { ...w, role: m.role, brand, name: m.name };
}
const needAdmin = (c: Ctx) => { if (c.role === 'staff') throw new Oops('admins_only', 403); };

/* ================================================================ orders */

type Item = { menu_id: string | null; name: string; qty: number; price: number | null };
async function itemsFrom(b: Brand, raw: unknown): Promise<Item[]> {
  const list = Array.isArray(raw) ? raw.slice(0, 40) : [];
  const ids = [...new Set(list.map((x: Any) => String(x?.menu_id ?? '')).filter(Boolean))];
  if (!ids.length) return [];
  const { data: menu } = await db.from('st_menu').select('id, name, price').eq('brand_id', b.id).in('id', ids);
  const byId = new Map((menu ?? []).map((m) => [m.id, m]));
  return list.flatMap((x: Any) => { const m = byId.get(String(x?.menu_id)); return m ? [{ menu_id: m.id, name: m.name, qty: Math.min(50, Math.max(1, Math.floor(+x.qty || 1))), price: m.price }] : []; });
}
async function bonusFor(b: Brand, customerId: string, items: Item[]) {
  let bonus = 0; const why: string[] = [], finished: string[] = [];
  const rules = b.settings.rules.filter((r) => r.active && r.items?.length);
  if (!rules.length || !items.length) return { bonus, why, finished };
  const now = new Set(items.map((i) => i.menu_id).filter(Boolean) as string[]);
  let before: Set<string> | null = null, done: Set<string> | null = null;
  for (const r of rules) {
    if (r.kind === 'extra') { if (r.items.some((i) => now.has(i))) { bonus += r.bonus; why.push(r.label); } continue; }
    if (!before) {
      before = new Set(((await db.from('st_visit_items').select('menu_id').eq('customer_id', customerId).not('menu_id', 'is', null)).data ?? []).map((x) => x.menu_id));
      done = new Set(((await db.from('st_rule_done').select('rule_id').eq('customer_id', customerId)).data ?? []).map((x) => x.rule_id));
    }
    if (done!.has(r.id)) continue;
    if (r.items.filter((i) => before!.has(i) || now.has(i)).length >= r.need) { bonus += r.bonus; why.push(r.label); finished.push(r.id); }
  }
  return { bonus: Math.min(bonus, 20), why, finished };
}
// Remember when a customer first reached each level (for "first 10 to reach…" badges).
async function recordLevels(b: Brand, c: Any, before: number, after: number) {
  const before_i = levelIndex(before, b.settings), after_i = levelIndex(after, b.settings);
  if (after_i <= before_i) return;
  const rows = [];
  for (let i = before_i + 1; i <= after_i; i++) rows.push({ customer_id: c.id, brand_id: b.id, level: i + 1 });
  await db.from('st_level_ups').upsert(rows, { onConflict: 'customer_id,level', ignoreDuplicates: true });
}

// A friend who joined with someone's invite link makes their first visit: both get bonus visits.
async function payReferral(b: Brand, c: Any) {
  const rb = Math.max(0, b.settings.referral_bonus | 0);
  if (!rb || !c.referred_by || c.referral_paid || (c.orders | 0) > 0) return 0;
  const { data: claimed } = await db.from('st_customers').update({ referral_paid: true }).eq('id', c.id).eq('referral_paid', false).select('id');
  if (!claimed?.length) return 0;
  const { data: f } = await db.from('st_customers').select(COLS).eq('id', c.referred_by).eq('brand_id', b.id).maybeSingle();
  if (f) {
    const { data: up } = await db.rpc('st_add_visit', {
      p_id: f.id, p_staff: null, p_staff_name: 'Friend invite', p_delta: rb, p_bonus: rb, p_amount: null, p_source: 'referral', p_items: [], p_note: `Friend invite: ${c.name}`,
    });
    if (up) {
      const orders = (up as Any).orders;
      await recordLevels(b, f, f.orders, orders);
      const lvUp = levelIndex(orders, b.settings) > levelIndex(f.orders, b.settings);
      await pushCard(b, { ...f, orders }, lvUp ? undefined : `${firstName(c.name)} used your invite! +${rb} visits for you. ${b.char_name} says thanks.`);
    }
  }
  return rb;
}

async function addVisit(b: Brand, c: Any, o: { staff: string | null; staffName: string; items: Item[]; amount: number | null; count: number; source: string; branch?: string | null }) {
  const r0 = await bonusFor(b, c.id, o.items);
  const ref = await payReferral(b, c);
  const bonus = Math.min(30, r0.bonus + ref), why = ref ? [...r0.why, 'Friend invite'] : r0.why, finished = r0.finished;
  const { data: up, error } = await db.rpc('st_add_visit', {
    p_id: c.id, p_staff: o.staff, p_staff_name: o.staffName, p_delta: o.count + bonus, p_bonus: bonus,
    p_amount: o.amount, p_source: o.source, p_items: o.items, p_note: why.length ? 'Bonus: ' + why.join(', ') : null,
  });
  if (error) throw error;
  const res = up as { orders: number; visit_id: number };
  if (o.branch) await db.from('st_visits').update({ branch_id: o.branch }).eq('id', res.visit_id);
  await recordLevels(b, c, c.orders, res.orders);
  if (finished.length) await db.from('st_rule_done').insert(finished.map((rule_id) => ({ customer_id: c.id, rule_id, visit_id: res.visit_id })));
  const fresh = { ...c, orders: res.orders, last_visit_at: new Date().toISOString() };
  const before = levelIndex(c.orders, b.settings), after = levelIndex(fresh.orders, b.settings);
  const levelUp = after > before;
  const note = !levelUp && bonus ? `Bonus +${bonus}: ${why.join(', ')}! ${fresh.orders} visits now.` : undefined;
  const pushed = await pushCard(b, fresh, note);
  return { pushed, levelUp, bonus, why, fresh: { ...fresh, pass_ok: pushed } };
}

async function visitUndo(b: Brand, visitId: unknown) {
  const { data: v } = await db.from('st_visits').select('*').eq('id', Number(visitId)).eq('brand_id', b.id).maybeSingle();
  if (!v || v.undone) throw new Oops('not_found', 404);
  const { data: c } = await db.from('st_customers').select(COLS).eq('id', v.customer_id).maybeSingle();
  if (!c) throw new Oops('not_found', 404);
  await db.from('st_visits').update({ undone: true }).eq('id', v.id);
  await db.from('st_rule_done').delete().eq('visit_id', v.id);
  const { data } = await db.from('st_customers').update({ orders: Math.max(0, c.orders - v.delta) }).eq('id', c.id).select(COLS).single();
  return await pushCard(b, data);
}

/* ================================================================ actions */

async function getCustomer(b: Brand, id: unknown) {
  const { data: c } = await db.from('st_customers').select(COLS).eq('id', String(id ?? '')).eq('brand_id', b.id).maybeSingle();
  if (!c) throw new Oops('not_found', 404);
  return c;
}

async function brandAction(action: string, b: Any, x: Ctx) {
  const B = x.brand, s = B.settings;
  switch (action) {
    case 'lookup': {
      const q = String(b.q ?? '').trim();
      if (!q) return json({ results: [] });
      const code = q.toUpperCase().match(/[A-Z]{2}[A-Z0-9]{6}/)?.[0];
      let rows;
      const base = () => db.from('st_customers').select(COLS).eq('brand_id', B.id);
      if (code) rows = (await base().eq('code', code).limit(1)).data;
      else if (/^[\d+\s-]{4,}$/.test(q)) rows = (await base().like('phone', `%${q.replace(/\D/g, '').replace(/^20/, '').replace(/^0/, '')}%`).limit(10)).data;
      else rows = (await base().ilike('name', `%${q.replace(/[%_]/g, '')}%`).limit(10)).data;
      const out = [];
      for (const c of rows ?? []) out.push(withLevel(B, c, await redeemedOf(c.id)));
      return json({ results: out });
    }
    case 'visit': {
      const c = await getCustomer(B, b.id);
      const cool = Math.max(0, +s.cooldown_min || 0);
      if (cool && c.last_visit_at && !(b.force && x.role !== 'staff')) {
        const mins = (Date.now() - new Date(c.last_visit_at).getTime()) / 60000;
        if (mins < cool) return json({ ok: false, error: 'cooldown', minutes_ago: Math.floor(mins), cooldown: cool, customer: withLevel(B, c, await redeemedOf(c.id)) });
      }
      const items = await itemsFrom(B, b.items);
      let amount: number | null = b.amount === '' || b.amount == null ? null : Number(b.amount);
      if (amount !== null && (!Number.isFinite(amount) || amount < 0 || amount > 100000)) throw new Oops('bad_amount');
      if (amount === null && items.length && items.every((i) => i.price != null)) amount = items.reduce((a, i) => a + i.qty * (i.price ?? 0), 0);
      const count = Math.min(5, Math.max(1, Math.floor(+b.count || 1)));
      let branch: string | null = null;
      if (b.branch_id) { const { data: br } = await db.from('st_branches').select('id').eq('id', String(b.branch_id)).eq('brand_id', B.id).maybeSingle(); branch = br?.id ?? null; }
      const r = await addVisit(B, c, { staff: x.id, staffName: x.name, items, amount, count, source: 'scan', branch });
      return json({ ok: true, pushed: r.pushed, level_up: r.levelUp, bonus: r.bonus, bonus_why: r.why, customer: withLevel(B, r.fresh, await redeemedOf(c.id)) });
    }
    case 'customer_create': {
      const r = await createCustomer(B, nameOf(b.name), phoneOf(b.phone), 'staff', x.id);
      return json({ ok: true, existed: r.existed, customer: withLevel(B, r.customer), char_url: `${SITE}/c/${r.customer.token}` });
    }
    case 'redeem': {
      const c = await getCustomer(B, b.id);
      const lvl = Math.floor(+b.level);
      if (!(lvl >= 1 && lvl <= levelIndex(c.orders, s) + 1)) throw new Oops('not_unlocked');
      const { error } = await db.from('st_redeems').insert({ brand_id: B.id, customer_id: c.id, level: lvl, staff_name: x.name });
      if (error) { if (error.code === '23505') throw new Oops('already_redeemed'); throw error; }
      return json({ ok: true, customer: withLevel(B, c, await redeemedOf(c.id)) });
    }
    case 'today': {
      const start = new Date(new Date().toLocaleString('en-US', { timeZone: 'Africa/Cairo' })); start.setHours(0, 0, 0, 0);
      const since = new Date(Date.now() - (new Date(new Date().toLocaleString('en-US', { timeZone: 'Africa/Cairo' })).getTime() - start.getTime())).toISOString();
      const { data: v } = await db.from('st_visits').select('id, created_at, delta, bonus, amount, staff_id, staff_name, undone, source, st_customers(name, orders)')
        .eq('brand_id', B.id).gte('created_at', since).order('id', { ascending: false }).limit(200);
      const live = (v ?? []).filter((r: Any) => !r.undone && r.source !== 'admin' && r.source !== 'referral');
      const { count: fresh } = await db.from('st_customers').select('id', { count: 'exact', head: true }).eq('brand_id', B.id).gte('created_at', since);
      const { count: red } = await db.from('st_redeems').select('id', { count: 'exact', head: true }).eq('brand_id', B.id).gte('created_at', since);
      return json({
        visits: live.length, mine: live.filter((r: Any) => r.staff_id === x.id).length, new_customers: fresh ?? 0, redeems: red ?? 0,
        sales: live.reduce((a: number, r: Any) => a + (+r.amount || 0), 0),
        feed: live.slice(0, 20).map((r: Any) => ({ at: r.created_at, who: r.st_customers?.name, by: r.staff_name, delta: r.delta, bonus: r.bonus, orders: r.st_customers?.orders })),
      });
    }
  }
  needAdmin(x);
  switch (action) {
    case 'customer_update': {
      const c = await getCustomer(B, b.id);
      const patch: Any = {};
      if (b.name !== undefined) patch.name = nameOf(b.name);
      if (b.phone !== undefined) patch.phone = phoneOf(b.phone);
      if (b.orders !== undefined) { const o = Math.floor(+b.orders); if (!(o >= 0 && o <= 9999)) throw new Oops('bad_orders'); patch.orders = o; }
      const { data, error } = await db.from('st_customers').update(patch).eq('id', c.id).select(COLS).single();
      if (error) { if (error.code === '23505') throw new Oops('phone_taken'); throw error; }
      if (patch.orders !== undefined && patch.orders !== c.orders)
        await db.from('st_visits').insert({ brand_id: B.id, customer_id: c.id, staff_name: x.name, delta: patch.orders - c.orders, orders_after: patch.orders, source: 'admin', note: 'Changed by admin' });
      if (patch.orders !== undefined) await recordLevels(B, c, c.orders, patch.orders);
      const pushed = await pushCard(B, data);
      return json({ ok: true, pushed, customer: withLevel(B, { ...data, pass_ok: pushed }) });
    }
    case 'customer_delete': {
      const c = await getCustomer(B, b.id);
      if (c.serial) await ww('DELETE', `${WW}/${c.serial}`).catch((e) => console.error('void failed', e));
      await db.from('st_customers').delete().eq('id', c.id);
      return json({ ok: true });
    }
    case 'resync': return json({ ok: true, pushed: await pushCard(B, await getCustomer(B, b.id)) });
    case 'pin_reset': {
      const c = await getCustomer(B, b.id);
      await db.from('st_pins').delete().eq('customer_id', c.id);
      await db.from('st_customers').update({ pin_set: false }).eq('id', c.id);
      return json({ ok: true });
    }
    case 'visit_undo': return json({ ok: true, pushed: await visitUndo(B, b.visit_id) });
    case 'staff_create': {
      const name = nameOf(b.name), { login, email } = loginOf(b.login, B.slug);
      const password = String(b.password ?? '');
      if (password.length < 8) throw new Oops('short_password');
      const role = b.role === 'admin' ? 'admin' : b.role === 'owner' && x.role === 'owner' ? 'owner' : 'staff';
      const { data: ex } = await db.from('st_members').select('user_id').eq('brand_id', B.id).eq('login', login).maybeSingle();
      if (ex) throw new Oops('login_taken');
      let uid: string | null = null;
      const { data, error } = await db.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { name } });
      if (data?.user) uid = data.user.id;
      else if (/already/i.test(error?.message ?? '') && login.includes('@')) {
        // An existing account (e.g. the owner of another brand) joins this brand too.
        const { data: list } = await db.auth.admin.listUsers({ page: 1, perPage: 1000 });
        uid = list?.users.find((u) => (u.email ?? '').toLowerCase() === email)?.id ?? null;
      }
      if (!uid) { console.error(error); throw new Oops(/already/i.test(error?.message ?? '') ? 'login_taken' : 'create_failed'); }
      const { error: e2 } = await db.from('st_members').insert({ user_id: uid, brand_id: B.id, name, login, role });
      if (e2) throw e2;
      return json({ ok: true });
    }
    case 'staff_update': {
      const id = String(b.user_id ?? '');
      const { data: m } = await db.from('st_members').select('*').eq('user_id', id).eq('brand_id', B.id).maybeSingle();
      if (!m) throw new Oops('not_found', 404);
      if (id === x.id && (b.active === false || (b.role && b.role !== m.role))) throw new Oops('not_yourself');
      if (m.role === 'owner' && x.role !== 'owner') throw new Oops('owners_only', 403);
      const patch: Any = {};
      if (b.name !== undefined) patch.name = nameOf(b.name);
      if (b.role !== undefined) patch.role = b.role === 'owner' && x.role === 'owner' ? 'owner' : b.role === 'admin' ? 'admin' : 'staff';
      if (b.active !== undefined) patch.active = !!b.active;
      if (Object.keys(patch).length) await db.from('st_members').update(patch).eq('user_id', id).eq('brand_id', B.id);
      if (b.password) {
        if (String(b.password).length < 8) throw new Oops('short_password');
        const { error } = await db.auth.admin.updateUserById(id, { password: String(b.password) });
        if (error) throw error;
      }
      return json({ ok: true });
    }
    case 'staff_delete': {
      const id = String(b.user_id ?? '');
      if (id === x.id) throw new Oops('not_yourself');
      const { data: m } = await db.from('st_members').select('role').eq('user_id', id).eq('brand_id', B.id).maybeSingle();
      if (!m) throw new Oops('not_found', 404);
      if (m.role === 'owner' && x.role !== 'owner') throw new Oops('owners_only', 403);
      await db.from('st_members').delete().eq('user_id', id).eq('brand_id', B.id);
      const { count } = await db.from('st_members').select('brand_id', { count: 'exact', head: true }).eq('user_id', id);
      const { data: sp } = await db.from('st_supers').select('user_id').eq('user_id', id).maybeSingle();
      if (!count && !sp) await db.auth.admin.deleteUser(id);
      return json({ ok: true });
    }
    case 'settings_save': {
      const d = (b.data ?? {}) as Any, cur = s;
      const lvIn = Array.isArray(d.levels) ? d.levels : cur.levels;
      const clean: Settings = {
        ...cur,
        org_name: txt(d.org_name ?? cur.org_name, 40) || B.name,
        cooldown_min: Math.min(720, Math.max(0, Math.floor(+(d.cooldown_min ?? cur.cooldown_min) || 0))),
        join_open: d.join_open === undefined ? cur.join_open : !!d.join_open,
        ask_items: (d.ask_items ?? cur.ask_items) === 'off' ? 'off' : 'optional',
        instagram: txt(d.instagram ?? cur.instagram, 200), order_url: txt(d.order_url ?? cur.order_url, 200), hotline: txt(d.hotline ?? cur.hotline, 40),
        referral_bonus: Math.min(10, Math.max(0, Math.floor(+(d.referral_bonus ?? cur.referral_bonus) || 0))),
        how: txt(d.how ?? cur.how, 250) || cur.how, welcome: txt(d.welcome ?? cur.welcome, 200) || cur.welcome,
        // Visit counts per level stay fixed: the card pictures are drawn for them.
        levels: cur.levels.map((def, i) => {
          const l = (lvIn[i] ?? {}) as Any;
          return { at: def.at, name: txt(l.name, 40) || def.name, place: txt(l.place, 60) || def.place, secret: txt(l.secret, 30) || def.secret, order: txt(l.order, 200) || def.order, msg: txt(l.msg, 200) || def.msg, back: txt(l.back, 400) || def.back };
        }),
        rules: (Array.isArray(d.rules) ? d.rules : cur.rules).slice(0, 12).map((r: Any, i: number) => ({
          id: txt(r?.id, 40) || crypto.randomUUID().slice(0, 8) + i, kind: r?.kind === 'collect' ? 'collect' : 'extra', label: txt(r?.label, 40) || 'Item reward',
          items: (Array.isArray(r?.items) ? r.items : []).map((v: unknown) => txt(v, 40)).filter(Boolean).slice(0, 60),
          need: Math.min(30, Math.max(1, Math.floor(+r?.need || 1))), bonus: Math.min(10, Math.max(1, Math.floor(+r?.bonus || 1))), active: r?.active !== false,
        })),
      };
      await db.from('st_brands').update({ settings: clean }).eq('id', B.id);
      return json({ ok: true, data: clean });
    }
    case 'menu_save': {
      const rows = (Array.isArray(b.items) ? b.items.slice(0, 300) : []).map((m: Any, i: number) => {
        const name = txt(m?.name, 80); if (!name) throw new Oops('bad_item');
        const price = m?.price === '' || m?.price == null ? null : Number(m.price);
        if (price !== null && !(price >= 0 && price <= 100000)) throw new Oops('bad_price');
        const r: Any = { brand_id: B.id, name, category: txt(m?.category, 40) || 'Other', price, active: m?.active !== false, sort: i };
        if (m?.id) r.id = String(m.id);
        return r;
      });
      const withId = rows.filter((r: Any) => r.id), noId = rows.filter((r: Any) => !r.id);
      if (withId.length) { const { error } = await db.from('st_menu').upsert(withId); if (error) throw error; }
      if (noId.length) { const { error } = await db.from('st_menu').insert(noId); if (error) throw error; }
      return json({ ok: true });
    }
    case 'branches_save': {
      const list = (Array.isArray(b.branches) ? b.branches.slice(0, 50) : []).map((x: Any, i: number) => {
        const name = txt(x?.name, 60); if (!name) throw new Oops('bad_item');
        const r: Any = { brand_id: B.id, name, active: x?.active !== false, sort: i };
        if (x?.id) r.id = String(x.id);
        return r;
      });
      const withId = list.filter((r: Any) => r.id), noId = list.filter((r: Any) => !r.id);
      if (withId.length) { const { error } = await db.from('st_branches').upsert(withId); if (error) throw error; }
      if (noId.length) { const { error } = await db.from('st_branches').insert(noId); if (error) throw error; }
      return json({ ok: true });
    }
    case 'branch_delete': { await db.from('st_branches').delete().eq('id', String(b.id ?? '')).eq('brand_id', B.id); return json({ ok: true }); }
    case 'menu_delete': { await db.from('st_menu').delete().eq('id', String(b.id ?? '')).eq('brand_id', B.id); return json({ ok: true }); }
    case 'blast': {
      const message = txt(b.message, 160);
      if (message.length < 4) throw new Oops('bad_message');
      const { data: cs } = await db.from('st_customers').select(COLS).eq('brand_id', B.id).not('serial', 'is', null).limit(5000);
      const list = cs ?? [];
      const { data: row } = await db.from('st_blasts').insert({ brand_id: B.id, message, total: list.length, created_by: x.name }).select('id').single();
      const run = (async () => {
        let sent = 0, failed = 0;
        for (const c of list) {
          if (await pushCard(B, c, message)) sent++; else failed++;
          if ((sent + failed) % 10 === 0) await db.from('st_blasts').update({ sent, failed }).eq('id', row!.id);
        }
        await db.from('st_blasts').update({ sent, failed, status: 'done' }).eq('id', row!.id);
      })().catch((e) => console.error('blast', e));
      // @ts-ignore EdgeRuntime exists on Supabase
      if (typeof EdgeRuntime !== 'undefined') EdgeRuntime.waitUntil(run); else await run;
      return json({ ok: true, total: list.length });
    }
  }
  return json({ error: 'unknown_action' }, 404);
}

async function superAction(action: string, b: Any, w: Who) {
  if (!w.super) throw new Oops('stampet_only', 403);
  if (action === 'brand_create') {
    const slug = String(b.slug ?? '').toLowerCase().trim();
    if (!/^[a-z0-9-]{2,30}$/.test(slug) || ['app', 'admin', 'brands', 'b', 'c', 'assets'].includes(slug)) throw new Oops('bad_slug');
    const color = /^#[0-9a-f]{6}$/i.test(b.color) ? b.color : '#6C4CF1', color2 = /^#[0-9a-f]{6}$/i.test(b.color2) ? b.color2 : '#16121A';
    let settings: Any = { org_name: txt(b.name, 40) };
    if (b.template) {
      const { data: t } = await db.from('st_brands').select('settings').eq('slug', String(b.template)).maybeSingle();
      if (t) settings = { ...t.settings, org_name: txt(b.name, 40), instagram: '', order_url: '', hotline: '', rules: [], strips: { mode: 'none', count: 0 } };
    }
    const { data, error } = await db.from('st_brands').insert({ slug, name: nameOf(b.name), color, color2, char_name: txt(b.char_name, 24) || 'Buddy', demo: b.demo !== false, settings }).select('*').single();
    if (error) { if (error.code === '23505') throw new Oops('slug_taken'); throw error; }
    return json({ ok: true, brand: data });
  }
  if (action === 'brand_update') {
    const B = await brandBy(b.slug).catch(async () => {
      const { data } = await db.from('st_brands').select('*').eq('slug', String(b.slug)).maybeSingle(); if (!data) throw new Oops('no_brand', 404); return data;
    });
    const patch: Any = {};
    if (b.name !== undefined) patch.name = nameOf(b.name);
    if (b.char_name !== undefined) patch.char_name = txt(b.char_name, 24) || B.char_name;
    for (const k of ['color', 'color2']) if (/^#[0-9a-f]{6}$/i.test(b[k] ?? '')) patch[k] = b[k];
    if (b.demo !== undefined) patch.demo = !!b.demo;
    if (b.active !== undefined) patch.active = !!b.active;
    if (b.strips && ['order', 'level', 'none'].includes(b.strips.mode)) patch.settings = { ...B.settings, strips: { mode: b.strips.mode, count: Math.min(200, Math.max(0, Math.floor(+b.strips.count || 0))) } };
    await db.from('st_brands').update(patch).eq('id', B.id);
    return json({ ok: true });
  }
  return json({ error: 'unknown_action' }, 404);
}

async function charAction(action: string, b: Any) {
  const { c, b: B } = await byToken(b.token);
  if (action === 'char_status') {
    const { data: p } = await db.from('st_pins').select('locked_until').eq('customer_id', c.id).maybeSingle();
    const lock = p?.locked_until && new Date(p.locked_until) > new Date() ? Math.ceil((new Date(p.locked_until).getTime() - Date.now()) / 60000) : 0;
    return json({ pin_set: !!c.pin_set, locked_min: lock, first: String(c.name).split(' ')[0], level: withLevel(B, c).level, look: c.look ?? {}, brand: brandPublic(B) });
  }
  if (action === 'char_pin') {
    const pin = pinOf(b.pin);
    const { data: p } = await db.from('st_pins').select('*').eq('customer_id', c.id).maybeSingle();
    if (!p) {
      await db.from('st_pins').upsert({ customer_id: c.id, hash: await pinHash(pin), fails: 0, locked_until: null, updated_at: new Date().toISOString() });
      await db.from('st_customers').update({ pin_set: true }).eq('id', c.id);
    } else {
      if (p.locked_until && new Date(p.locked_until) > new Date()) throw new Oops('locked', 429);
      const ok = (await pinHash(pin, p.hash.split(':')[0])) === p.hash;
      if (!ok) {
        const fails = p.fails + 1;
        await db.from('st_pins').update({ fails: fails >= 5 ? 0 : fails, locked_until: fails >= 5 ? new Date(Date.now() + 15 * 60000).toISOString() : null }).eq('customer_id', c.id);
        throw new Oops(fails >= 5 ? 'locked' : 'wrong_pin', fails >= 5 ? 429 : 401);
      }
      if (p.fails) await db.from('st_pins').update({ fails: 0 }).eq('customer_id', c.id);
    }
    return json({ ok: true, session: await makeSession(c.id), data: await charData(B, c) });
  }
  await checkSession(c.id, b.session);
  if (action === 'char_get') return json({ ok: true, data: await charData(B, c) });
  if (action === 'char_feed') {
    const today = cairoDay(), yest = cairoDay(new Date(Date.now() - 86400000));
    if (c.feed_last === today) return json({ ok: true, already: true, feed: feedOf(c) });
    const streak = c.feed_last === yest ? (c.feed_streak | 0) + 1 : 1;
    const patch = { feed_last: today, feed_streak: streak, feed_best: Math.max(streak, c.feed_best | 0), hearts: (c.hearts | 0) + 1 };
    await db.from('st_customers').update(patch).eq('id', c.id);
    return json({ ok: true, already: false, feed: feedOf({ ...c, ...patch }) });
  }
  if (action === 'char_save') {
    const l = (b.look ?? {}) as Any, id = (v: unknown) => String(v ?? '').replace(/[^a-z0-9_-]/gi, '').slice(0, 20);
    const look = {
      outfit: id(l.outfit), stage: id(l.stage), fx: id(l.fx), nickname: txt(l.nickname, 16),
      acc: (Array.isArray(l.acc) ? l.acc : []).map(id).filter(Boolean).slice(0, 3),
    };
    const patch: Any = { look };
    let wallet = false;
    const pic = typeof b.strip === 'string' ? b.strip : '';
    if (pic.startsWith('data:image/png;base64,') && c.serial) {
      const bytes = Uint8Array.from(atob(pic.slice(22)), (ch) => ch.charCodeAt(0));
      const png = bytes.length > 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
      const recent = c.strip_at && Date.now() - new Date(c.strip_at).getTime() < 15000;
      if (png && bytes.length < 1_500_000 && !recent) {
        const path = `${B.slug}/${c.id}/${Date.now()}.png`;
        const up = await db.storage.from('st-strips').upload(path, bytes, { contentType: 'image/png', cacheControl: '31536000' });
        if (!up.error) {
          const old = String(c.strip_url ?? '').split('/st-strips/')[1];
          if (old) await db.storage.from('st-strips').remove([old]);
          patch.strip_url = db.storage.from('st-strips').getPublicUrl(path).data.publicUrl;
          patch.strip_level = withLevel(B, c).level; patch.strip_at = new Date().toISOString();
        } else console.error('strip upload', up.error.message);
      }
    }
    await db.from('st_customers').update(patch).eq('id', c.id);
    if (patch.strip_url) wallet = await pushCard(B, { ...c, ...patch }, b.quiet ? undefined : `${look.nickname || B.char_name} has a new look ✨`);
    return json({ ok: true, look, wallet, strip_level: patch.strip_level ?? null });
  }
  return json({ error: 'unknown_action' }, 404);
}

async function join(b: Any) {
  if (b.website) return json({ ok: true });
  const B = await brandBy(b.slug);
  if (!B.settings.join_open) throw new Oops('join_closed', 403);
  const pin = pinOf(b.pin);
  const since = new Date(Date.now() - 10 * 60000).toISOString();
  const { count } = await db.from('st_customers').select('id', { count: 'exact', head: true }).eq('brand_id', B.id).eq('source', 'join').gte('created_at', since);
  if ((count ?? 0) > 60) throw new Oops('busy', 429);
  let refId: string | null = null;
  const refCode = String(b.ref ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (refCode) { const { data: f } = await db.from('st_customers').select('id').eq('brand_id', B.id).eq('code', refCode).maybeSingle(); refId = f?.id ?? null; }
  const { customer, existed } = await createCustomer(B, nameOf(b.name), phoneOf(b.phone), 'join', null, refId);
  if (!existed) {
    await db.from('st_pins').upsert({ customer_id: customer.id, hash: await pinHash(pin), fails: 0 });
    await db.from('st_customers').update({ pin_set: true }).eq('id', customer.id);
  }
  // Someone who types a phone that already has a card does not get that card's links.
  return json({ ok: true, existed, url: existed ? null : customer.share_url, char_url: existed ? null : `${SITE}/c/${customer.token}` });
}

/* ================================================================ router */

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ error: 'method' }, 405);
  const action = new URL(req.url).searchParams.get('action') ?? '';
  try {
    const b = (await req.json().catch(() => ({}))) as Any;
    if (action === 'brand_public') { const B = await brandBy(b.slug); return json({ brand: brandPublic(B), levels: B.settings.levels.map((l) => ({ at: l.at, name: l.name })) }); }
    if (action === 'join') return await join(b);
    if (action === 'ref_info') {
      const B = await brandBy(b.slug), code = String(b.ref ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');
      const { data: f } = code ? await db.from('st_customers').select('name, orders, look').eq('brand_id', B.id).eq('code', code).maybeSingle() : { data: null };
      if (!f) return json({ ok: false });
      return json({ ok: true, first: firstName(f.name), level: levelIndex(f.orders, B.settings) + 1, look: f.look ?? {}, bonus: B.settings.referral_bonus });
    }
    if (action.startsWith('char_')) return await charAction(action, b);
    const w = await who(req);
    if (action === 'me') {
      const { data: ms } = w.super ? { data: null } : await db.from('st_members').select('role, active, st_brands(slug, name, color, char_name, active)').eq('user_id', w.id);
      let brands: Any[];
      if (w.super) brands = ((await db.from('st_brands').select('slug, name, color, char_name, active').order('created_at')).data ?? []).map((x) => ({ ...x, role: 'owner' }));
      else brands = (ms ?? []).filter((m: Any) => m.active && m.st_brands?.active).map((m: Any) => ({ ...m.st_brands, role: m.role }));
      let brand = null;
      if (b.slug) { const x = await ctxFor(w, b.slug); brand = { ...x.brand, role: x.role, me_name: x.name }; }
      return json({ id: w.id, email: w.email, super: w.super, name: w.name, brands, brand });
    }
    if (action.startsWith('brand_')) return await superAction(action, b, w);
    return await brandAction(action, b, await ctxFor(w, b.slug));
  } catch (e) {
    if (e instanceof Oops) return json({ error: e.code }, e.status);
    console.error(e);
    return json({ error: 'server' }, 500);
  }
});

// Lil Kitchen loyalty API (Supabase Edge Function in Lil Kitchen's own project, Deno). Deploy with JWT verification OFF:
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
//
// Secrets (Dashboard → Edge Functions → Secrets):
//   WALLETWALLET_API_KEY   ww_live_...   (Pro plan: live updates and images)
//   LIL_SITE_URL           https://lilkitchen.wantdeg.com   (card images are served from /img/)
// SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are provided automatically.

import { createClient } from 'npm:@supabase/supabase-js@2.49.1';

const WW_KEY = Deno.env.get('WALLETWALLET_API_KEY') ?? '';
const SITE = (Deno.env.get('LIL_SITE_URL') ?? 'https://lilkitchen.wantdeg.com').replace(/\/+$/, '');
const WW = 'https://api.walletwallet.dev/api/passes';
const STAFF_DOMAIN = 'staff.lilkitchen.wantdeg.com'; // usernames become username@this (never emailed)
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
type Settings = {
  character: string; cooldown_min: number; join_open: boolean;
  instagram: string; order_url: string; hotline: string; how: string; welcome: string;
  levels: Level[];
};
export const DEFAULTS: Settings = {
  character: 'Semsem',
  cooldown_min: 20,
  join_open: true,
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

export function passBody(c: { code: string; name: string; orders: number }, s: Settings, note?: string) {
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

async function pushCard(c: { id: string; code: string; name: string; orders: number; serial: string | null }, s: Settings, note?: string) {
  if (!c.serial) return false;
  try {
    await ww('PUT', `${WW}/${c.serial}`, passBody(c, s, note));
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

async function visit(b: Record<string, unknown>, w: Who) {
  const s = await settings();
  const { data: c } = await db.from('lk_customers').select(CUSTOMER_COLS).eq('id', String(b.id ?? '')).maybeSingle();
  if (!c) throw new Oops('not_found', 404);
  const cool = Math.max(0, Number(s.cooldown_min) || 0);
  if (cool && c.last_visit_at && !(b.force && w.role === 'admin')) {
    const mins = (Date.now() - new Date(c.last_visit_at).getTime()) / 60000;
    if (mins < cool) return json({ ok: false, error: 'cooldown', minutes_ago: Math.floor(mins), cooldown: cool, customer: withLevel(c, s) });
  }
  // Atomic +1 even if two cashiers scan at once.
  const { data: up, error } = await db.rpc('lk_add_visit', { p_id: c.id, p_staff: w.id, p_staff_name: w.name });
  if (error) throw error;
  const fresh = { ...c, orders: up as number, last_visit_at: new Date().toISOString() };
  const before = levelIndex(c.orders, s), after = levelIndex(fresh.orders, s);
  const pushed = await pushCard(fresh, s);
  return json({ ok: true, pushed, level_up: after > before || (c.orders === 0 && fresh.orders >= 1), customer: withLevel({ ...fresh, pass_ok: pushed }, s) });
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

/* ---------------- Router ---------------- */

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ error: 'method' }, 405);
  const action = new URL(req.url).searchParams.get('action') ?? '';
  try {
    const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;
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
    }
    return json({ error: 'unknown_action' }, 404);
  } catch (e) {
    if (e instanceof Oops) return json({ error: e.code }, e.status);
    console.error(e);
    return json({ error: 'server' }, 500);
  }
});

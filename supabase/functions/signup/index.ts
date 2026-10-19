// wantd public API (Supabase Edge Function, Deno). Deploy with JWT verification OFF.
//
// POST  ?action=signup  (multipart/form-data)  save a sign-up, email the invite link,
//                                              notify the referrer (progress / Pro unlocked)
// POST  ?action=resend  (JSON {email, lang})   "Email me my invite link" (always answers ok)
// POST  ?action=v       (JSON text)            anonymous analytics: visitors, sessions, events (alias: track)
// GET   ?token=…                               private progress for "My invites"
//
// Secrets (Dashboard → Edge Functions → Secrets):
//   RESEND_API_KEY   re_...
//   EMAIL_FROM       wantd <hello@yourdomain.com>   (domain verified in Resend)
//   SITE_URL         https://yourdomain.com         (invite links + email logo)
//   IPINFO_TOKEN     optional; ipinfo.io token for location lookups (default: ipwho.is)
// SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are provided automatically.

import { createClient } from 'npm:@supabase/supabase-js@2.49.1';

const GOAL = 5;
const CITIES = ['Cairo', 'Giza', 'New Cairo', '6th of October', 'New Capital', 'Alexandria', 'Other'];
const ROLES = ['Customer service', 'Sales', 'Marketing', 'Design', 'Software / IT', 'Finance & accounting', 'Operations', 'Other'];
const VOLUMES = ['1–2', '3–10', '11–30', '30+'];
const SIZES = ['1–10', '11–50', '51–200', '201–1,000', '1,000+'];

const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY') ?? '';
const EMAIL_FROM = Deno.env.get('EMAIL_FROM') ?? 'wantd <onboarding@resend.dev>';
const SITE_URL = (Deno.env.get('SITE_URL') ?? '').replace(/\/+$/, '');
const IPINFO_TOKEN = Deno.env.get('IPINFO_TOKEN') ?? '';

const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
  auth: { persistSession: false },
});

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'apikey, authorization, content-type, x-client-info',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  const url = new URL(req.url);
  const action = url.searchParams.get('action') ?? 'signup';
  try {
    if (req.method === 'GET') return await status(url.searchParams.get('token') ?? '');
    if (req.method !== 'POST') return json({ error: 'method' }, 405);
    // 'v' is the current name; 'track' kept for old cached pages. (Ad blockers block URLs containing "track".)
    if (action === 'v' || action === 'track') return await track(req);
    if (action === 'resend') return await resend(req);
    return await signup(req);
  } catch (e) {
    console.error(e);
    return json({ error: 'server' }, 500);
  }
});

/* ------------------------------------------------------------------
   Helpers
   ------------------------------------------------------------------ */

const CODE_RE = /^[A-Z0-9]{6,10}$/;
const TOKEN_RE = /^[a-z0-9]{24,64}$/;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const PHONE_RE = /^01[0125]\d{8}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function random(alphabet: string, n: number) {
  const bytes = crypto.getRandomValues(new Uint8Array(n));
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('');
}
const newCode = () => random('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', 7); // public, shareable
const newToken = () => random('abcdefghijklmnopqrstuvwxyz0123456789', 32); // private

function cleanPhone(v: string) {
  let d = v.replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 0x0660)).replace(/[\s\-().]/g, '');
  if (d.startsWith('+20')) d = '0' + d.slice(3);
  else if (d.startsWith('0020')) d = '0' + d.slice(4);
  else if (/^201\d{9}$/.test(d)) d = '0' + d.slice(2);
  return d;
}

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const pick = (v: string, list: string[]) => (list.includes(v) ? v : null);

async function referralCount(code: string): Promise<number> {
  const { data, error } = await db.rpc('referral_count', { p_code: code });
  if (error) throw error;
  return Number(data) || 0;
}

function displayName(r: { type: string; name: string; company?: string | null }) {
  if (r.type === 'employer' && r.company) return r.company;
  const parts = r.name.trim().split(/\s+/);
  return parts.length > 1 ? `${parts[0]} ${parts[parts.length - 1][0]}.` : parts[0];
}

/* ------------------------------------------------------------------
   "My invites": private progress by token
   ------------------------------------------------------------------ */

async function status(token: string) {
  token = token.trim().toLowerCase();
  if (!TOKEN_RE.test(token)) return json({ error: 'token' }, 400);
  const { data: me, error } = await db.from('signups')
    .select('ref_code, type, name, company, email, pro_unlocked_at').eq('me_token', token).maybeSingle();
  if (error) throw error;
  if (!me) return json({ error: 'not_found' }, 404);
  const { data: refs } = await db.from('signups')
    .select('type, name, company, created_at').eq('referred_by', me.ref_code)
    .order('created_at', { ascending: false }).limit(50);
  const count = await referralCount(me.ref_code);
  return json({
    code: me.ref_code, type: me.type,
    first: me.name.split(/\s+/)[0], company: me.company,
    count, goal: GOAL, unlocked: count >= GOAL,
    referrals: (refs ?? []).map((r) => ({ name: displayName(r), type: r.type, at: r.created_at })),
  });
}

/* ------------------------------------------------------------------
   Sign-up
   ------------------------------------------------------------------ */

async function signup(req: Request) {
  const ct = req.headers.get('content-type') ?? '';
  if (!ct.includes('multipart/form-data')) return json({ error: 'format' }, 400);
  const fd = await req.formData();
  const f = (k: string, max = 200) => str(fd.get(k), max);

  // Honeypot: bots fill the hidden field. Pretend it worked.
  if (f('website')) return json({ ok: true, code: null, token: null, count: 0, goal: GOAL });

  const type = f('type', 20) === 'employer' ? 'employer' : 'candidate';
  const lang = f('lang', 2) === 'ar' ? 'ar' : 'en';
  const name = f('name', 120);
  const phone = cleanPhone(f('phone', 40));
  const email = f('email').toLowerCase();
  const company = f('company', 160);
  const vid = UUID_RE.test(f('vid', 40)) ? f('vid', 40) : null;
  const sid = UUID_RE.test(f('sid', 40)) ? f('sid', 40) : null;

  if (type === 'employer' && company.length < 2) return json({ error: 'company' }, 400);
  if (name.length < 2) return json({ error: 'name' }, 400);
  if (!PHONE_RE.test(phone)) return json({ error: 'phone' }, 400);
  if (!EMAIL_RE.test(email)) return json({ error: 'email' }, 400);

  // One person, one account: same phone or same email (on either tab) → send them to their existing invite link.
  const existing = await findExisting(phone, email);
  if (existing) return await alreadyJoined(existing, lang);

  // Referrer must exist to count.
  let referredBy: string | null = null;
  const ref = f('ref', 20).toUpperCase();
  if (CODE_RE.test(ref)) {
    const { data } = await db.from('signups').select('ref_code').eq('ref_code', ref).maybeSingle();
    if (data) referredBy = ref;
  }

  const row: Record<string, unknown> = {
    type, name, phone, email, lang,
    city: pick(f('city', 60), CITIES),
    referred_by: referredBy,
    visitor_id: vid,
    utm_source: f('utm_source', 100) || null,
    utm_medium: f('utm_medium', 100) || null,
    utm_campaign: f('utm_campaign', 100) || null,
    referrer: f('referrer', 500) || null,
  };
  if (type === 'candidate') {
    row.role = pick(f('role', 60), ROLES);
    row.employed = f('employed', 5) === 'true';
    if (row.employed) {
      // Current monthly salary (EGP), private: used to only send offers that pay more.
      const digits = f('current_salary', 20).replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 0x0660)).replace(/\D/g, '');
      const salary = Number(digits);
      if (!digits || salary < 1000 || salary > 1000000) return json({ error: 'salary' }, 400);
      row.current_salary = salary;
    }
  } else {
    row.company = company;
    row.hiring_for = pick(f('hiring_for', 60), ROLES);
    row.volume = pick(f('volume', 30), VOLUMES);
    row.company_size = pick(f('company_size', 30), SIZES);
  }

  // Insert, retrying if a random code happens to collide.
  let saved: { id: string; ref_code: string; me_token: string } | null = null;
  for (let attempt = 0; attempt < 5 && !saved; attempt++) {
    const { data, error } = await db.from('signups')
      .insert({ ...row, ref_code: newCode(), me_token: newToken() })
      .select('id, ref_code, me_token').single();
    if (!error) { saved = data; break; }
    if (error.code === '23505' && /phone|email/.test(error.message)) {
      // Lost a race with an identical submit: treat it as already joined.
      const again = await findExisting(phone, email);
      if (!again) throw error;
      return await alreadyJoined(again, lang);
    }
    if (error.code === '23505') continue; // ref_code / me_token collision
    throw error;
  }
  if (!saved) throw new Error('could not allocate referral code');

  // Link analytics to the sign-up.
  const jobs: Promise<unknown>[] = [];
  if (vid) {
    jobs.push(db.from('visitors').update({ signup_id: saved.id }).eq('id', vid).then());
    jobs.push(db.from('events').insert({ visitor_id: vid, session_id: sid, name: 'signup', props: { mode: type === 'employer' ? 'hire' : 'work', referred: !!referredBy } }).then());
  }
  if (sid) jobs.push(db.from('sessions').update({ signed_up: true }).eq('id', sid).then());

  // Emails never block the sign-up.
  jobs.push(sendEmail(email, welcomeEmail({ lang, type, name, company, code: saved.ref_code, token: saved.me_token, count: 0 })));
  if (referredBy) jobs.push(notifyReferrer(referredBy));
  await Promise.allSettled(jobs);

  return json({ ok: true, code: saved.ref_code, token: saved.me_token, count: 0, goal: GOAL });
}

type Existing = { id: string; type: string; name: string; company: string | null; email: string | null; ref_code: string; me_token: string; last_resend_at: string | null };

async function findExisting(phone: string, email: string): Promise<Existing | null> {
  const cols = 'id, type, name, company, email, ref_code, me_token, last_resend_at';
  // Two plain lookups (no filter-string building, so user input can't change the query).
  const byPhone = await db.from('signups').select(cols).eq('phone', phone).order('created_at').limit(1);
  if (byPhone.data?.length) return byPhone.data[0] as Existing;
  const byEmail = await db.from('signups').select(cols).eq('email', email).order('created_at').limit(1);
  return (byEmail.data?.[0] as Existing) ?? null;
}

// Someone signs up again with a phone/email we already have. Show their public invite link and progress,
// but NOT the private "who joined" token: that goes to the email on file, so a stranger who types
// someone else's number can't see their details.
async function alreadyJoined(e: Existing, lang: 'en' | 'ar') {
  const count = await referralCount(e.ref_code);
  let emailed = false;
  const recent = e.last_resend_at && Date.now() - new Date(e.last_resend_at).getTime() < 10 * 60 * 1000;
  if (e.email && !recent) {
    emailed = await sendEmail(e.email, linkEmail({ lang, type: e.type, name: e.name, company: e.company, code: e.ref_code, token: e.me_token, count }));
    if (emailed) await db.from('signups').update({ last_resend_at: new Date().toISOString() }).eq('id', e.id);
  }
  // `emailed` is only true when an email really went out (false if email isn't configured).
  return json({ ok: true, duplicate: true, type: e.type, code: e.ref_code, token: null, count, goal: GOAL, emailed });
}

async function notifyReferrer(code: string) {
  const count = await referralCount(code);
  const { data: r } = await db.from('signups')
    .select('type, name, company, email, lang, me_token, pro_unlocked_at').eq('ref_code', code).maybeSingle();
  if (!r?.email) return;
  const ctx: Ctx = { lang: r.lang === 'ar' ? 'ar' : 'en', type: r.type, name: r.name, company: r.company, code, token: r.me_token, count };

  if (count >= GOAL) {
    if (r.pro_unlocked_at) return; // already celebrated
    // Only one concurrent request wins the unlock.
    const { data: won } = await db.from('signups').update({ pro_unlocked_at: new Date().toISOString() })
      .eq('ref_code', code).is('pro_unlocked_at', null).select('ref_code');
    if (!won?.length) return;
    await sendEmail(r.email, unlockEmail(ctx));
  } else {
    await sendEmail(r.email, progressEmail(ctx));
  }
}

/* ------------------------------------------------------------------
   "Email me my invite link"
   ------------------------------------------------------------------ */

async function resend(req: Request) {
  let body: Record<string, unknown> = {};
  try { body = await req.json(); } catch { /* ignore */ }
  const email = str(body.email, 200).toLowerCase();
  const lang = str(body.lang, 2) === 'ar' ? 'ar' : 'en';
  if (!EMAIL_RE.test(email)) return json({ error: 'email' }, 400);

  const { data: rows } = await db.from('signups')
    .select('id, type, name, company, ref_code, me_token, last_resend_at').eq('email', email).limit(3);
  const cutoff = Date.now() - 10 * 60 * 1000; // one email per sign-up per 10 minutes
  for (const r of rows ?? []) {
    if (r.last_resend_at && new Date(r.last_resend_at).getTime() > cutoff) continue;
    await db.from('signups').update({ last_resend_at: new Date().toISOString() }).eq('id', r.id);
    const count = await referralCount(r.ref_code);
    await sendEmail(email, linkEmail({ lang, type: r.type, name: r.name, company: r.company, code: r.ref_code, token: r.me_token, count }));
  }
  // Same answer whether or not the email exists.
  return json({ ok: true });
}

/* ------------------------------------------------------------------
   Analytics
   ------------------------------------------------------------------ */

type Geo = { country?: string; country_code?: string; region?: string; city?: string; lat?: number; lon?: number };

function clientIp(req: Request) {
  const xff = req.headers.get('x-forwarded-for') ?? '';
  return (req.headers.get('cf-connecting-ip') ?? xff.split(',')[0] ?? req.headers.get('x-real-ip') ?? '').trim();
}

async function lookupGeo(ip: string): Promise<Geo> {
  if (!ip || ip.startsWith('127.') || ip === '::1') return {};
  try {
    if (IPINFO_TOKEN) {
      const r = await fetch(`https://ipinfo.io/${encodeURIComponent(ip)}/json?token=${IPINFO_TOKEN}`, { signal: AbortSignal.timeout(2500) });
      const g = await r.json();
      const [lat, lon] = String(g.loc ?? '').split(',').map(Number);
      return { country: g.country, country_code: g.country, region: g.region, city: g.city, lat: lat || undefined, lon: lon || undefined };
    }
    const r = await fetch(`https://ipwho.is/${encodeURIComponent(ip)}?fields=success,country,country_code,region,city,latitude,longitude`, { signal: AbortSignal.timeout(2500) });
    const g = await r.json();
    if (!g.success) return {};
    return { country: g.country, country_code: g.country_code, region: g.region, city: g.city, lat: g.latitude, lon: g.longitude };
  } catch {
    return {};
  }
}

function parseUA(ua: string) {
  const device = /iPad|Tablet/i.test(ua) ? 'Tablet' : /Mobi|Android|iPhone/i.test(ua) ? 'Mobile' : 'Desktop';
  const os = /iPhone|iPad|iOS/i.test(ua) ? 'iOS' : /Android/i.test(ua) ? 'Android' : /Windows/i.test(ua) ? 'Windows'
    : /Mac OS X|Macintosh/i.test(ua) ? 'macOS' : /Linux/i.test(ua) ? 'Linux' : 'Other';
  const browser = /Instagram/i.test(ua) ? 'Instagram app' : /FBAN|FBAV/i.test(ua) ? 'Facebook app' : /TikTok|musical_ly/i.test(ua) ? 'TikTok app'
    : /WhatsApp/i.test(ua) ? 'WhatsApp' : /SamsungBrowser/i.test(ua) ? 'Samsung Internet' : /Edg\//i.test(ua) ? 'Edge'
    : /OPR\/|Opera/i.test(ua) ? 'Opera' : /Firefox|FxiOS/i.test(ua) ? 'Firefox' : /Chrome|CriOS/i.test(ua) ? 'Chrome'
    : /Safari/i.test(ua) ? 'Safari' : 'Other';
  return { device, os, browser };
}

const EVENT_NAMES = new Set(['pageview', 'ping', 'mode_switch', 'lang_switch', 'form_start', 'form_error', 'share', 'copy_link',
  'lookup_request', 'faq_open', 'pro_click', 'scroll', 'section_view', 'cta_click', 'my_invites']);

async function track(req: Request) {
  let body: Record<string, any>;
  try { body = JSON.parse(await req.text()); } catch { return json({ error: 'format' }, 400); }
  const vid = str(body.vid, 40), sid = str(body.sid, 40);
  if (!UUID_RE.test(vid) || !UUID_RE.test(sid)) return json({ error: 'ids' }, 400);
  const ctx = (body.ctx && typeof body.ctx === 'object') ? body.ctx : {};
  const events = (Array.isArray(body.events) ? body.events : []).slice(0, 25)
    .filter((e: any) => e && EVENT_NAMES.has(e.name));
  const now = new Date().toISOString();
  const pv = events.filter((e: any) => e.name === 'pageview').length;
  const stored = events.filter((e: any) => e.name !== 'ping');
  const lang = str(ctx.lang, 2) === 'ar' ? 'ar' : 'en';
  const mode = str(ctx.mode, 10) || null;

  const { data: sess } = await db.from('sessions').select('id, pageviews, events').eq('id', sid).maybeSingle();
  if (!sess) {
    const ua = parseUA(req.headers.get('user-agent') ?? '');
    const geo = await lookupGeo(clientIp(req));
    const { data: v } = await db.from('visitors').select('id').eq('id', vid).maybeSingle();
    if (!v) {
      await db.from('visitors').upsert({
        id: vid, first_seen: now, last_seen: now, ...geo, ...ua, lang,
        first_utm_source: str(ctx.utm_source, 100) || null,
        first_utm_campaign: str(ctx.utm_campaign, 100) || null,
        first_referrer: str(ctx.referrer, 500) || null,
      }, { onConflict: 'id', ignoreDuplicates: true });
    } else {
      await db.from('visitors').update({ last_seen: now, ...geo, ...ua, lang }).eq('id', vid);
    }
    await db.from('sessions').upsert({
      id: sid, visitor_id: vid, started_at: now, last_seen_at: now, pageviews: pv, events: stored.length,
      ...geo, ...ua, lang, mode,
      utm_source: str(ctx.utm_source, 100) || null, utm_medium: str(ctx.utm_medium, 100) || null,
      utm_campaign: str(ctx.utm_campaign, 100) || null, referrer: str(ctx.referrer, 500) || null,
      ref_code: str(ctx.ref, 20) || null, landing: str(ctx.path, 300) || null,
    }, { onConflict: 'id', ignoreDuplicates: true });
  } else {
    await Promise.all([
      db.from('sessions').update({
        last_seen_at: now, pageviews: sess.pageviews + pv, events: sess.events + stored.length, lang, ...(mode ? { mode } : {}),
      }).eq('id', sid),
      db.from('visitors').update({ last_seen: now }).eq('id', vid),
    ]);
  }

  if (stored.length) {
    await db.from('events').insert(stored.map((e: any) => {
      const props = (e.props && typeof e.props === 'object') ? e.props : {};
      const safe = JSON.stringify(props).length <= 1000 ? props : {};
      const t = Number(e.t);
      const at = t && Math.abs(Date.now() - t) < 6 * 3600e3 ? new Date(t).toISOString() : now;
      return { visitor_id: vid, session_id: sid, name: e.name, props: safe, created_at: at };
    }));
  }
  return json({ ok: true });
}

/* ------------------------------------------------------------------
   Email
   ------------------------------------------------------------------ */

type Mail = { subject: string; html: string; text: string };
type Ctx = { lang: 'en' | 'ar'; type: string; name: string; company?: string | null; code: string; token: string; count: number };

async function sendEmail(to: string, mail: Mail): Promise<boolean> {
  if (!RESEND_API_KEY) { console.warn('RESEND_API_KEY not set; skipped email to', to); return false; }
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: EMAIL_FROM, to: [to], subject: mail.subject, html: mail.html, text: mail.text }),
  });
  if (!res.ok) { console.error('resend', res.status, await res.text()); return false; }
  return true;
}

// Emails are written as short personal letters (light background, plain text, one or two links,
// no banners/buttons/promo words) so Gmail files them under Primary rather than Promotions.
type L = 'en' | 'ar';
const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
const arNum = (n: number) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[+d]);
const firstName = (c: Ctx) => (c.type === 'employer' && c.company ? c.company : c.name.split(/\s+/)[0]);
function links(c: Ctx) {
  return { invite: `${SITE_URL}/?ref=${c.code}`, track: `${SITE_URL}/?me=${c.token}` };
}
const SIGN: Record<L, string> = { en: 'Ahmed<br>wantd', ar: 'أحمد<br>wantd' };
const SIGN_TXT: Record<L, string> = { en: 'Ahmed\nwantd', ar: 'أحمد\nwantd' };
const FOOT: Record<L, string> = {
  en: "You're getting this because you joined the wantd early list at wantdeg.com.",
  ar: 'وصلتك الرسالة دي عشان سجّلت في القائمة المبكرة لـ wantd على wantdeg.com.',
};

// paragraphs: plain strings (escaped) or {link: url, text?} lines
type Part = string | { link: string; label?: string } | { code: string };
function letter(lang: L, parts: Part[]): { html: string; text: string } {
  const dir = lang === 'ar' ? 'rtl' : 'ltr', align = lang === 'ar' ? 'right' : 'left';
  const font = lang === 'ar' ? 'Tahoma,Arial,sans-serif' : '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif';
  const p = (inner: string) => `<p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:#1f1f24;">${inner}</p>`;
  const body = parts.map((x) => typeof x === 'string' ? p(esc(x))
    : 'link' in x ? p(`<a href="${x.link}" style="color:#C2187A;font-weight:600;word-break:break-all;" dir="ltr">${esc(x.label ?? x.link.replace(/^https?:\/\//, ''))}</a>`)
    : p(`<span dir="ltr" style="font-family:Menlo,Consolas,monospace;font-size:17px;font-weight:700;letter-spacing:2px;">${esc(x.code)}</span>`)).join('');
  const html = `<!doctype html><html lang="${lang}" dir="${dir}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#ffffff;">
<div dir="${dir}" style="max-width:560px;margin:0 auto;padding:28px 22px;font-family:${font};text-align:${align};color:#1f1f24;">
<p style="margin:0 0 22px;font-size:20px;font-weight:800;letter-spacing:-.5px;color:#111;" dir="ltr">wantd</p>
${body}
<p style="margin:22px 0 0;font-size:16px;line-height:1.5;color:#1f1f24;">${SIGN[lang]}</p>
<p style="margin:28px 0 0;font-size:12px;line-height:1.5;color:#8a8a93;">${FOOT[lang]}</p>
</div></body></html>`;
  const text = parts.map((x) => typeof x === 'string' ? x : 'link' in x ? x.link : x.code).join('\n\n') + '\n\n' + SIGN_TXT[lang] + '\n\n' + FOOT[lang];
  return { html, text };
}

const W = {
  en: {
    hi: (n: string) => `Hi ${n},`,
    welcomeSubjWork: "You're on the wantd early list",
    welcomeSubjHire: (co: string) => `${co} is on the wantd early list`,
    welcomeWork: "Thanks for joining wantd. You're on the early list, and we'll message you on WhatsApp the day we open in Egypt.",
    welcomeHire: "Thanks for joining wantd. Your company is on the early list, and we'll message you on WhatsApp before launch to set up your first role.",
    yourLink: 'Here is your personal invite link:',
    yourCode: 'Your invite code:',
    perkWork: 'When 5 friends join with it, you get 3 months of wantd Pro at no cost (it is normally 79 EGP a month). Sharing it in your uni or class WhatsApp group is the quickest way.',
    perkHire: 'When 5 people join with it (other companies or job seekers), your company gets 3 months of wantd Pro at no cost.',
    seeWho: 'You can see who joined with your link here:',
    linkSubj: 'Your wantd invite link',
    linkIntro: 'Here is the invite link you asked for.',
    progSubj: (n: number) => `${n} of 5 friends have joined wantd with your link`,
    prog: (n: number, left: number) => `Someone just joined wantd with your link. That's ${n} of 5, so ${left} more to go for your 3 months of Pro.`,
    unlockSubj: 'Your 3 months of wantd Pro are confirmed',
    unlock: '5 people have joined wantd with your link, so your 3 months of Pro are confirmed. They start the day wantd launches.',
    unlockMore: 'Thank you for spreading the word. Feel free to keep sharing your link:',
  },
  ar: {
    hi: (n: string) => `أهلًا ${n}،`,
    welcomeSubjWork: 'إنت في القائمة المبكرة لـ wantd',
    welcomeSubjHire: (co: string) => `${co} في القائمة المبكرة لـ wantd`,
    welcomeWork: 'شكرًا إنك سجّلت في wantd. إنت في القائمة المبكرة، وهنبعتلك على واتساب يوم ما نفتح في مصر.',
    welcomeHire: 'شكرًا إنك سجّلت في wantd. شركتك في القائمة المبكرة، وهنكلمك على واتساب قبل الإطلاق عشان نجهّز أول وظيفة.',
    yourLink: 'ده لينك الدعوة الخاص بيك:',
    yourCode: 'كود الدعوة بتاعك:',
    perkWork: 'لما ٥ من صحابك يسجّلوا بيه، هتاخد ٣ شهور wantd Pro من غير أي تكلفة (سعره عادةً ٧٩ جنيه في الشهر). أسرع طريقة إنك تبعته في جروب الجامعة أو الدفعة على واتساب.',
    perkHire: 'لما ٥ أشخاص يسجّلوا بيه (شركات تانية أو ناس بتدوّر على شغل)، شركتك هتاخد ٣ شهور wantd Pro من غير أي تكلفة.',
    seeWho: 'تقدر تشوف مين سجّل من اللينك بتاعك من هنا:',
    linkSubj: 'لينك الدعوة بتاعك على wantd',
    linkIntro: 'ده لينك الدعوة اللي طلبته.',
    progSubj: (n: number) => `${arNum(n)} من ٥ من صحابك سجّلوا في wantd من اللينك بتاعك`,
    prog: (n: number, left: number) => `حد لسه مسجّل في wantd من اللينك بتاعك. كده بقوا ${arNum(n)} من ٥، وفاضل ${arNum(left)} على الـ٣ شهور Pro.`,
    unlockSubj: 'الـ٣ شهور wantd Pro بتوعك اتأكدوا',
    unlock: '٥ أشخاص سجّلوا في wantd من اللينك بتاعك، فالـ٣ شهور Pro بتوعك اتأكدوا. هيبدأوا يوم إطلاق wantd.',
    unlockMore: 'شكرًا إنك بتنشر الكلام. تقدر تكمّل تشارك اللينك بتاعك:',
  },
};

function welcomeEmail(c: Ctx): Mail {
  const w = W[c.lang], l = links(c), hire = c.type === 'employer';
  const { html, text } = letter(c.lang, [w.hi(firstName(c)), hire ? w.welcomeHire : w.welcomeWork, w.yourLink, { link: l.invite },
    w.yourCode, { code: c.code }, hire ? w.perkHire : w.perkWork, w.seeWho, { link: l.track }]);
  return { subject: hire ? w.welcomeSubjHire(c.company ?? '') : w.welcomeSubjWork, html, text };
}
function linkEmail(c: Ctx): Mail {
  const w = W[c.lang], l = links(c), hire = c.type === 'employer';
  const { html, text } = letter(c.lang, [w.hi(firstName(c)), w.linkIntro, { link: l.invite }, w.yourCode, { code: c.code }, hire ? w.perkHire : w.perkWork, w.seeWho, { link: l.track }]);
  return { subject: w.linkSubj, html, text };
}
function progressEmail(c: Ctx): Mail {
  const w = W[c.lang], l = links(c);
  const { html, text } = letter(c.lang, [w.hi(firstName(c)), w.prog(c.count, GOAL - c.count), w.seeWho, { link: l.track }]);
  return { subject: w.progSubj(c.count), html, text };
}
function unlockEmail(c: Ctx): Mail {
  const w = W[c.lang], l = links(c);
  const { html, text } = letter(c.lang, [w.hi(firstName(c)), w.unlock, w.unlockMore, { link: l.invite }]);
  return { subject: w.unlockSubj, html, text };
}

// Exported only so the templates can be previewed locally; Supabase ignores this.
export { welcomeEmail, linkEmail, progressEmail, unlockEmail };

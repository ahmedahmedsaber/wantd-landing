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
//   EMAIL_FROM       wantd <hello@wantdeg.com>   (domain verified in Resend)
//   SITE_URL         https://www.wantdeg.com         (invite links + email logo)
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

  // Rate limit: at most 25 new sign-ups per 10 minutes from one network (a scrambled IP fingerprint, never the IP).
  const ipHash = await hashIp(clientIp(req));
  if (ipHash) {
    const since = new Date(Date.now() - 10 * 60 * 1000).toISOString();
    const { count } = await db.from('signups').select('id', { count: 'exact', head: true }).eq('ip_hash', ipHash).gte('created_at', since);
    if ((count ?? 0) >= 25) return json({ error: 'rate' }, 429);
  }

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
    ip_hash: ipHash,
    utm_source: f('utm_source', 100) || null,
    utm_medium: f('utm_medium', 100) || null,
    utm_campaign: f('utm_campaign', 100) || null,
    referrer: f('referrer', 500) || null,
  };
  if (type === 'candidate') {
    row.role = pick(f('role', 60), ROLES);
    row.employed = f('employed', 5) === 'true';
    row.open_abroad = f('open_abroad', 5) === 'true';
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

async function hashIp(ip: string) {
  if (!ip) return null;
  const salt = (Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '').slice(-24);
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt + '|' + ip));
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('').slice(0, 32);
}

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

const T = {
  en: {
    welcomeWorkSubject: "You're in. Here's your wantd invite link",
    welcomeHireSubject: '{company} is on the wantd early list',
    linkSubject: 'Your wantd invite link',
    pre: 'Invite 5 friends and get 3 months of wantd Pro, free.',
    helloWork: "You're in, {name}.",
    helloHire: '{company} is on the list.',
    linkHello: 'Here’s your invite link.',
    linkText: 'You asked for your wantd invite link. Share it, and when 5 people join with it, Pro is yours for 3 months.',
    introWork: "You're on the wantd early list. We'll message you on WhatsApp the day we open in Greater Cairo.",
    introHire: "Your company is on the wantd early list. We'll reach out on WhatsApp before launch to set up your first role.",
    proTitle: 'Unlock wantd Pro, free for 3 months',
    proTitleWork: 'Unlock 3 months of wantd Pro, free (worth 237 EGP)',
    worthWork: 'Pro is 79 EGP a month. With 5 friends you pay 0 EGP for 3 months.',
    tipWork: 'Fastest way to 5: drop your link in your uni or class WhatsApp group.',
    tipHire: 'Fastest way to 5: share it with HR friends and founders you know.',
    proMonthsWork: '3 months free · worth 237 EGP',
    proTextWork: 'When 5 friends join with your link you get 3 months of Pro: shown first on every shortlist, see which companies viewed you, salary insights for your role and a verified Pro badge.',
    proTextHire: 'When 5 companies or job seekers join with your link, your company gets 3 months of Pro: featured job posts, Open to Offers access, pre-screened shortlists, salary benchmarks and a dedicated hiring partner.',
    progress: '{n} of 5 joined',
    yourLink: 'Your invite link',
    yourCode: 'Your invite code',
    shareWa: 'Share on WhatsApp',
    track: 'See who joined',
    follow: 'Follow <b>@wantd.eg</b> on Instagram for launch news',
    waWork: 'I just joined wantd. Jobs find you instead of you hunting for them. Join the early list with my link: ',
    waHire: "We're on wantd. Companies get matched candidates, not piles of CVs. Join the early list: ",
    footer: "You're getting this because you joined the wantd early list.<br>Made in Cairo.",
    progressSubject: '{n} of 5: someone joined wantd with your link',
    progressHello: '{n} down, {left} to go.',
    progressText: 'Someone just joined wantd with your link. {left} more and you unlock 3 months of Pro, free.',
    unlockSubject: 'You unlocked 3 months of wantd Pro',
    unlockHello: 'Pro unlocked.',
    unlockText: '5 people joined wantd with your link. Your 3 months of Pro are locked in and start the day wantd launches.',
    unlockMore: 'Keep sharing. More friends on wantd means more matches for everyone.',
    unlocked: 'Unlocked',
    proMonths: '3 months free',
  },
  ar: {
    welcomeWorkSubject: 'إنت معانا. ده لينك الدعوة بتاعك على wantd',
    welcomeHireSubject: '{company} في القائمة المبكرة لـ wantd',
    linkSubject: 'لينك الدعوة بتاعك على wantd',
    pre: 'اعزم ٥ من صحابك وخد wantd Pro ببلاش لمدة ٣ شهور.',
    helloWork: 'إنت معانا يا {name}.',
    helloHire: '{company} في القائمة.',
    linkHello: 'ده لينك الدعوة بتاعك.',
    linkText: 'طلبت لينك الدعوة بتاعك على wantd. شاركه، ولما ٥ يسجّلوا بيه، Pro بتاعك لمدة ٣ شهور.',
    introWork: 'إنت في القائمة المبكرة لـ wantd. هنبعتلك على واتساب يوم ما نفتح في القاهرة الكبرى.',
    introHire: 'شركتك في القائمة المبكرة لـ wantd. هنكلمك على واتساب قبل الإطلاق عشان نجهّز أول وظيفة.',
    proTitle: 'افتح wantd Pro ببلاش لمدة ٣ شهور',
    proTitleWork: 'افتح ٣ شهور wantd Pro ببلاش (قيمتهم ٢٣٧ جنيه)',
    worthWork: 'Pro بـ٧٩ جنيه في الشهر. لما ٥ من صحابك يسجّلوا، هتدفع ٠ جنيه لمدة ٣ شهور.',
    tipWork: 'أسرع طريقة للـ٥: ابعت اللينك في جروب الجامعة أو الدفعة على واتساب.',
    tipHire: 'أسرع طريقة للـ٥: ابعته لصحابك في الـHR وأصحاب الشركات اللي تعرفهم.',
    proMonthsWork: '٣ شهور ببلاش · قيمتهم ٢٣٧ جنيه',
    proTextWork: 'لما ٥ من صحابك يسجّلوا من اللينك بتاعك، هتاخد Pro لمدة ٣ شهور: تظهر الأول في كل قائمة، تعرف مين من الشركات شاف بروفايلك، معلومات المرتبات في مجالك، وشارة Pro موثّقة.',
    proTextHire: 'لما ٥ شركات أو باحثين عن شغل يسجّلوا من اللينك بتاعك، شركتك هتاخد Pro لمدة ٣ شهور: إعلانات وظايف مميزة، وصول لـ Open to Offers، قوايم مرشحين متفرزة، مؤشرات مرتبات، ومسؤول توظيف مخصص ليكم.',
    progress: '{n} من ٥ سجّلوا',
    yourLink: 'لينك الدعوة بتاعك',
    yourCode: 'كود الدعوة بتاعك',
    shareWa: 'شارك على واتساب',
    track: 'شوف مين سجّل',
    follow: 'تابع <b dir="ltr">@wantd.eg</b> على إنستجرام عشان أخبار الإطلاق',
    waWork: 'أنا سجّلت في wantd، الشغل هو اللي بيدوّر عليك. سجّل في القائمة المبكرة من اللينك ده: ',
    waHire: 'إحنا على wantd، الشركات بيوصلها مرشحين مناسبين مش كوم سي ڤيهات. سجّل من هنا: ',
    footer: 'وصلك الإيميل ده عشان سجّلت في القائمة المبكرة لـ wantd.<br>صُنع في القاهرة.',
    progressSubject: '{n} من ٥: حد سجّل في wantd من اللينك بتاعك',
    progressHello: 'خلصنا {n}، فاضل {left}.',
    progressText: 'حد لسه مسجّل في wantd من اللينك بتاعك. فاضل {left} وتفتح Pro ببلاش لمدة ٣ شهور.',
    unlockSubject: 'فتحت wantd Pro لمدة ٣ شهور',
    unlockHello: 'Pro اتفتح.',
    unlockText: '٥ أشخاص سجّلوا في wantd من اللينك بتاعك. الـ٣ شهور Pro محجوزينلك وهيبدأوا يوم إطلاق wantd.',
    unlockMore: 'كمّل شير: كل ما صحابك يزيدوا على wantd، الفرص بتزيد للكل.',
    unlocked: 'اتفتح',
    proMonths: '٣ شهور ببلاش',
  },
};

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
const fill = (s: string, v: Record<string, string | number>) =>
  s.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ''));

const IG_URL = 'https://www.instagram.com/wantd.eg';
const GRAD = 'linear-gradient(100deg,#7B2FF7 0%,#F107A3 55%,#FF8A00 100%)';

function links(c: Ctx) {
  const t = T[c.lang];
  const invite = `${SITE_URL}/?ref=${c.code}`;
  const track = `${SITE_URL}/?me=${c.token}`;
  const wa = `https://wa.me/?text=${encodeURIComponent((c.type === 'employer' ? t.waHire : t.waWork) + invite)}`;
  return { invite, track, wa };
}

function shell(lang: 'en' | 'ar', preheader: string, inner: string) {
  const dir = lang === 'ar' ? 'rtl' : 'ltr';
  const align = lang === 'ar' ? 'right' : 'left';
  const font = lang === 'ar' ? "'Cairo',Tahoma,Arial,sans-serif" : "'Manrope',Helvetica,Arial,sans-serif";
  const logo = SITE_URL
    ? `<img src="${SITE_URL}/assets/email-logo.png" width="128" alt="wantd" style="display:block;width:128px;height:auto;border:0;outline:none;color:#ffffff;font:900 28px Arial,sans-serif;">`
    : `<span style="font:900 28px Arial,sans-serif;color:#ffffff;letter-spacing:-1px;">wantd</span>`;
  return `<!doctype html>
<html lang="${lang}" dir="${dir}">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="dark"><meta name="supported-color-schemes" content="dark">
<title>wantd</title>
<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@800;900&family=Manrope:wght@400;600;700&family=Cairo:wght@400;700;900&display=swap" rel="stylesheet">
<style>
  body{margin:0;padding:0;background:#050505;}
  a{color:#F107A3;}
  @media (max-width:600px){ .px{padding-left:22px!important;padding-right:22px!important;} .h1{font-size:30px!important;} }
</style>
</head>
<body style="margin:0;padding:0;background:#050505;" bgcolor="#050505">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">${esc(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#050505" style="background:#050505;">
<tr><td align="center" style="padding:32px 12px;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#0F0F10"
    style="max-width:560px;background:#0F0F10;border:1px solid #2A2A2E;border-radius:24px;overflow:hidden;">
    <tr><td height="4" style="height:4px;line-height:4px;font-size:0;background:#F107A3;background-image:${GRAD};">&nbsp;</td></tr>
    <tr><td class="px" style="padding:32px 40px 4px;" dir="ltr" align="${align}">${logo}</td></tr>
    <tr><td class="px" dir="${dir}" style="padding:20px 40px 40px;font-family:${font};color:#FFFFFF;text-align:${align};">
      ${inner}
    </td></tr>
  </table>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;">
    <tr><td dir="${dir}" align="center" style="padding:22px 24px 0;font-family:${font};font-size:14px;line-height:1.6;text-align:center;">
      <a href="${IG_URL}" style="color:#FFFFFF;text-decoration:none;"><img src="${SITE_URL}/assets/email-ig.png" width="16" height="16" alt="" style="display:inline-block;width:16px;height:16px;border:0;vertical-align:-3px;margin:0 6px;">${T[lang].follow}</a>
    </td></tr>
    <tr><td dir="${dir}" style="padding:22px 24px;font-family:${font};font-size:12px;line-height:1.7;color:#7C7C85;text-align:center;">
      ${T[lang].footer}
    </td></tr>
  </table>
</td></tr>
</table>
</body>
</html>`;
}

const h1 = (s: string, font: string) =>
  `<h1 class="h1" style="margin:0 0 12px;font-family:${font};font-size:34px;line-height:1.15;font-weight:900;color:#FFFFFF;letter-spacing:-0.5px;">${s}</h1>`;
const para = (s: string, color = '#A6A6AE') =>
  `<p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:${color};">${s}</p>`;
const headFont = (lang: string) => (lang === 'ar' ? "'Cairo',Tahoma,Arial,sans-serif" : "'Archivo','Arial Black',Arial,sans-serif");

function proChip(label = 'PRO') {
  return `<span style="display:inline-block;padding:6px 12px;border-radius:999px;background:#F107A3;background-image:${GRAD};color:#FFFFFF;font:900 12px/1 Arial,sans-serif;letter-spacing:3px;">✦ ${label}</span>`;
}

function dots(count: number) {
  const cells = Array.from({ length: GOAL }, (_, i) => {
    const on = i < count;
    const style = on
      ? `background:#F107A3;background-image:${GRAD};color:#FFFFFF;border:2px solid #F107A3;`
      : 'background:#050505;color:#5B5B63;border:2px solid #2A2A2E;';
    return `<td align="center" style="padding:0 4px;"><div style="width:36px;height:36px;border-radius:50%;${style}font:800 15px/36px Arial,sans-serif;text-align:center;">${on ? '✓' : i + 1}</div></td>`;
  }).join('');
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:18px 0 10px;" dir="ltr"><tr>${cells}</tr></table>`;
}

function button(href: string, label: string) {
  return `<a href="${href}" style="display:inline-block;padding:15px 26px;border-radius:14px;background:#F107A3;background-image:${GRAD};color:#FFFFFF;font:800 16px Arial,sans-serif;text-decoration:none;">${label}</a>`;
}

const proTitleFor = (c: Ctx) => (c.type === 'employer' ? T[c.lang].proTitle : T[c.lang].proTitleWork);
const proTextFor = (c: Ctx) => (c.type === 'employer' ? T[c.lang].proTextHire : T[c.lang].proTextWork + ' ' + T[c.lang].worthWork);

function proBlock(c: Ctx, title: string, text: string) {
  const t = T[c.lang];
  return `
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#7B2FF7"
  style="margin:28px 0 0;border-radius:20px;background:#7B2FF7;background-image:linear-gradient(120deg,#7B2FF7 0%,#F107A3 55%,#FF8A00 100%);">
<tr><td style="padding:2px;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#0B0B0D" style="border-radius:18px;background:#0B0B0D;">
  <tr><td style="padding:26px 24px;">
    ${proChip(c.count >= GOAL ? `PRO · ${t.unlocked}` : 'PRO')}
    <h2 style="margin:16px 0 8px;font-family:${headFont(c.lang)};font-size:22px;line-height:1.25;font-weight:900;color:#FFFFFF;">${title}</h2>
    <p style="margin:0;font-size:15px;line-height:1.6;color:#A6A6AE;">${text}</p>
    ${dots(c.count)}
    <p style="margin:0;font-size:14px;font-weight:700;color:#FFFFFF;">${fill(t.progress, { n: Math.min(c.count, GOAL) })}</p>
  </td></tr>
  </table>
</td></tr>
</table>` + shareBlock(c);
}

function shareBlock(c: Ctx) {
  const t = T[c.lang];
  const l = links(c);
  return `
<p style="margin:28px 0 8px;font-size:13px;font-weight:700;color:#7C7C85;">${t.yourLink}</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#050505" style="border:1px solid #2A2A2E;border-radius:12px;background:#050505;">
  <tr><td dir="ltr" style="padding:14px 16px;font:600 15px 'Courier New',monospace;color:#FFFFFF;word-break:break-all;"><a href="${l.invite}" style="color:#FFFFFF;text-decoration:none;">${l.invite.replace(/^https?:\/\//, '')}</a></td></tr>
</table>
<p style="margin:10px 0 0;font-size:13px;color:#7C7C85;">${t.yourCode}: <b dir="ltr" style="color:#FFFFFF;font-family:'Courier New',monospace;letter-spacing:2px;">${c.code}</b></p>
<p style="margin:16px 0 0;padding:12px 14px;border-radius:12px;background:#17171A;border:1px solid #2A2A2E;font-size:14px;line-height:1.5;color:#FFFFFF;">✦ ${c.type === 'employer' ? t.tipHire : t.tipWork}</p>
<div style="margin:20px 0 0;">${button(l.wa, t.shareWa)}</div>
<p style="margin:18px 0 0;font-size:14px;"><a href="${l.track}" style="color:#F107A3;font-weight:700;">${t.track} →</a></p>`;
}

function welcomeEmail(c: Ctx): Mail {
  const t = T[c.lang];
  const hire = c.type === 'employer';
  const first = c.name.split(/\s+/)[0];
  const hello = hire ? fill(t.helloHire, { company: esc(c.company ?? '') }) : fill(t.helloWork, { name: esc(first) });
  const subject = hire ? fill(t.welcomeHireSubject, { company: c.company ?? '' }) : t.welcomeWorkSubject;
  const inner = h1(hello, headFont(c.lang)) + para(hire ? t.introHire : t.introWork) +
    proBlock(c, proTitleFor(c), proTextFor(c));
  const l = links(c);
  const text = [
    hire ? fill(t.helloHire, { company: c.company ?? '' }) : fill(t.helloWork, { name: first }),
    hire ? t.introHire : t.introWork, '',
    proTitleFor(c), proTextFor(c), '', hire ? t.tipHire : t.tipWork, '',
    `${t.yourLink}: ${l.invite}`, `${t.yourCode}: ${c.code}`, `${t.track}: ${l.track}`,
  ].join('\n');
  return { subject, html: shell(c.lang, t.pre, inner), text };
}

function linkEmail(c: Ctx): Mail {
  const t = T[c.lang];
  const inner = h1(t.linkHello, headFont(c.lang)) + para(t.linkText) +
    proBlock(c, proTitleFor(c), proTextFor(c));
  const l = links(c);
  return {
    subject: t.linkSubject,
    html: shell(c.lang, t.linkText, inner),
    text: `${t.linkHello}\n${t.linkText}\n\n${t.yourLink}: ${l.invite}\n${t.yourCode}: ${c.code}\n${t.track}: ${l.track}`,
  };
}

function progressEmail(c: Ctx): Mail {
  const t = T[c.lang];
  const left = GOAL - c.count;
  const hello = fill(t.progressHello, { n: c.count, left });
  const body = fill(t.progressText, { left });
  const inner = h1(hello, headFont(c.lang)) + para(body) + proBlock(c, proTitleFor(c), proTextFor(c));
  const l = links(c);
  return {
    subject: fill(t.progressSubject, { n: c.count }),
    html: shell(c.lang, body, inner),
    text: `${hello}\n${body}\n\n${t.yourLink}: ${l.invite}\n${t.track}: ${l.track}`,
  };
}

function unlockEmail(c: Ctx): Mail {
  const t = T[c.lang];
  const hero = `
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#7B2FF7"
  style="margin:0 0 24px;border-radius:22px;background:#7B2FF7;background-image:linear-gradient(120deg,#7B2FF7 0%,#F107A3 55%,#FF8A00 100%);">
<tr><td style="padding:2px;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#0B0B0D" style="border-radius:20px;background:#0B0B0D;">
  <tr><td align="center" style="padding:34px 20px;">
    ${proChip()}
    <div dir="ltr" style="margin:18px 0 4px;font:900 44px/1 'Archivo','Arial Black',Arial,sans-serif;color:#FFFFFF;letter-spacing:-1px;">wantd <span style="color:#F107A3;">Pro</span></div>
    <div style="font:700 15px Arial,sans-serif;color:#A6A6AE;letter-spacing:1px;">${c.type === 'employer' ? t.proMonths : t.proMonthsWork}</div>
  </td></tr>
  </table>
</td></tr>
</table>`;
  const inner = hero + h1(t.unlockHello, headFont(c.lang)) + para(t.unlockText) + para(t.unlockMore) + shareBlock(c);
  const l = links(c);
  return {
    subject: t.unlockSubject,
    html: shell(c.lang, t.unlockText, inner),
    text: `${t.unlockHello}\n${t.unlockText}\n${t.unlockMore}\n\n${t.yourLink}: ${l.invite}`,
  };
}

// Exported only so the templates can be previewed locally; Supabase ignores this.
export { welcomeEmail, linkEmail, progressEmail, unlockEmail };

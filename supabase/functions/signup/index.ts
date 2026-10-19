// wantd sign-up function (Supabase Edge Function, Deno).
//
// POST  multipart/form-data  → validates, saves the sign-up, stores the CV,
//                               emails the person their invite link (Resend),
//                               and emails their referrer a progress / Pro-unlocked note.
// GET   ?code=ABC1234        → referral progress for that code: { count, goal, unlocked }
//
// Secrets (Dashboard → Edge Functions → Secrets):
//   RESEND_API_KEY   re_...
//   EMAIL_FROM       e.g.  wantd <hello@yourdomain.com>   (domain verified in Resend)
//   SITE_URL         e.g.  https://yourdomain.com          (used for invite links + logo)
// SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are provided automatically.

import { createClient } from 'npm:@supabase/supabase-js@2.49.1';

const GOAL = 5;
const CV_MAX_BYTES = 5 * 1024 * 1024;
const CV_TYPES: Record<string, string> = {
  pdf: 'application/pdf',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
};
const CITIES = ['Cairo', 'Giza', 'New Cairo', '6th of October', 'New Capital', 'Alexandria', 'Other'];
const ROLES = ['Customer service', 'Sales', 'Marketing', 'Design', 'Software / IT', 'Finance & accounting', 'Operations', 'Other'];
const VOLUMES = ['1–2', '3–10', '11–30', '30+'];
const SIZES = ['1–10', '11–50', '51–200', '201–1,000', '1,000+'];

const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY') ?? '';
const EMAIL_FROM = Deno.env.get('EMAIL_FROM') ?? 'wantd <onboarding@resend.dev>';
const SITE_URL = (Deno.env.get('SITE_URL') ?? '').replace(/\/+$/, '');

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
  try {
    if (req.method === 'GET') return await status(new URL(req.url).searchParams.get('code') ?? '');
    if (req.method === 'POST') return await signup(req);
    return json({ error: 'method' }, 405);
  } catch (e) {
    console.error(e);
    return json({ error: 'server' }, 500);
  }
});

/* ------------------------------------------------------------------ */

const CODE_RE = /^[A-Z0-9]{6,10}$/;
const PHONE_RE = /^01[0125]\d{8}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

async function referralCount(code: string): Promise<number> {
  const { data, error } = await db.rpc('referral_count', { p_code: code });
  if (error) throw error;
  return Number(data) || 0;
}

async function status(code: string) {
  code = code.trim().toUpperCase();
  if (!CODE_RE.test(code)) return json({ error: 'code' }, 400);
  const { data, error } = await db.from('signups').select('type').eq('ref_code', code).maybeSingle();
  if (error) throw error;
  if (!data) return json({ error: 'not_found' }, 404);
  const count = await referralCount(code);
  return json({ code, type: data.type, count, goal: GOAL, unlocked: count >= GOAL });
}

function cleanPhone(v: string) {
  let d = v.replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 0x0660)).replace(/[\s\-().]/g, '');
  if (d.startsWith('+20')) d = '0' + d.slice(3);
  else if (d.startsWith('0020')) d = '0' + d.slice(4);
  else if (/^201\d{9}$/.test(d)) d = '0' + d.slice(2);
  return d;
}

function newCode() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no 0/O/1/I
  const bytes = crypto.getRandomValues(new Uint8Array(7));
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('');
}

const str = (v: FormDataEntryValue | null, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const pick = (v: string, list: string[]) => (list.includes(v) ? v : null);

async function signup(req: Request) {
  const ct = req.headers.get('content-type') ?? '';
  if (!ct.includes('multipart/form-data')) return json({ error: 'format' }, 400);
  const fd = await req.formData();

  // Honeypot: bots fill the hidden field. Pretend it worked.
  if (str(fd.get('website'), 200)) return json({ ok: true, code: null, count: 0, goal: GOAL });

  const type = str(fd.get('type'), 20) === 'employer' ? 'employer' : 'candidate';
  const lang = str(fd.get('lang'), 2) === 'ar' ? 'ar' : 'en';
  const name = str(fd.get('name'), 120);
  const phone = cleanPhone(str(fd.get('phone'), 40));
  const email = str(fd.get('email'), 200).toLowerCase();
  const company = str(fd.get('company'), 160);

  if (type === 'employer' && company.length < 2) return json({ error: 'company' }, 400);
  if (name.length < 2) return json({ error: 'name' }, 400);
  if (!PHONE_RE.test(phone)) return json({ error: 'phone' }, 400);
  if (!EMAIL_RE.test(email)) return json({ error: 'email' }, 400);

  // CV (candidates, optional)
  let cv: File | null = null;
  let cvExt = '';
  const cvField = fd.get('cv');
  if (type === 'candidate' && cvField instanceof File && cvField.size > 0) {
    cvExt = (cvField.name.split('.').pop() ?? '').toLowerCase();
    if (!(cvExt in CV_TYPES)) return json({ error: 'cv_type' }, 400);
    if (cvField.size > CV_MAX_BYTES) return json({ error: 'cv_size' }, 400);
    cv = cvField;
  }

  // Referrer must exist to count.
  let referredBy: string | null = null;
  const ref = str(fd.get('ref'), 20).toUpperCase();
  if (CODE_RE.test(ref)) {
    const { data } = await db.from('signups').select('ref_code').eq('ref_code', ref).maybeSingle();
    if (data) referredBy = ref;
  }

  const row: Record<string, unknown> = {
    type, name, phone, email, lang,
    city: pick(str(fd.get('city'), 60), CITIES),
    referred_by: referredBy,
    utm_source: str(fd.get('utm_source'), 100) || null,
    utm_medium: str(fd.get('utm_medium'), 100) || null,
    utm_campaign: str(fd.get('utm_campaign'), 100) || null,
    referrer: str(fd.get('referrer'), 500) || null,
  };
  if (type === 'candidate') {
    row.role = pick(str(fd.get('role'), 60), ROLES);
    row.employed = str(fd.get('employed'), 5) === 'true';
  } else {
    row.company = company;
    row.hiring_for = pick(str(fd.get('hiring_for'), 60), ROLES);
    row.volume = pick(str(fd.get('volume'), 30), VOLUMES);
    row.company_size = pick(str(fd.get('company_size'), 30), SIZES);
  }

  // Insert, retrying if the random code happens to collide.
  let code = '';
  for (let attempt = 0; attempt < 5; attempt++) {
    code = newCode();
    const { error } = await db.from('signups').insert({ ...row, ref_code: code });
    if (!error) break;
    if (error.code === '23505' && error.message.includes('signups_type_phone_key')) {
      // Already signed up: hand back their existing link and progress, no new email.
      const { data: existing } = await db.from('signups').select('ref_code')
        .eq('type', type).eq('phone', phone).maybeSingle();
      if (!existing) throw error;
      const count = await referralCount(existing.ref_code);
      return json({ ok: true, duplicate: true, code: existing.ref_code, count, goal: GOAL });
    }
    if (error.code === '23505' && error.message.includes('ref_code')) { code = ''; continue; }
    throw error;
  }
  if (!code) throw new Error('could not allocate referral code');

  // Store the CV privately.
  if (cv) {
    const path = `${code}/cv-${Date.now()}.${cvExt}`;
    const { error } = await db.storage.from('cvs').upload(path, cv, { contentType: CV_TYPES[cvExt], upsert: false });
    if (error) console.error('cv upload', error);
    else await db.from('signups').update({ cv_path: path }).eq('ref_code', code);
  }

  // Emails never block the sign-up.
  const jobs: Promise<unknown>[] = [
    sendEmail(email, welcomeEmail({ lang, type, name, company, code, count: 0 })),
  ];
  if (referredBy) jobs.push(notifyReferrer(referredBy));
  await Promise.allSettled(jobs);

  return json({ ok: true, code, count: 0, goal: GOAL });
}

async function notifyReferrer(code: string) {
  const count = await referralCount(code);
  const { data: r } = await db.from('signups')
    .select('type, name, company, email, lang, pro_unlocked_at').eq('ref_code', code).maybeSingle();
  if (!r?.email) return;
  const lang = r.lang === 'ar' ? 'ar' : 'en';

  if (count >= GOAL) {
    if (r.pro_unlocked_at) return; // already celebrated
    // Only one concurrent request wins the unlock.
    const { data: won } = await db.from('signups').update({ pro_unlocked_at: new Date().toISOString() })
      .eq('ref_code', code).is('pro_unlocked_at', null).select('ref_code');
    if (!won?.length) return;
    await sendEmail(r.email, unlockEmail({ lang, type: r.type, name: r.name, company: r.company, code, count }));
  } else {
    await sendEmail(r.email, progressEmail({ lang, type: r.type, name: r.name, company: r.company, code, count }));
  }
}

/* ------------------------------------------------------------------
   Email
   ------------------------------------------------------------------ */

type Mail = { subject: string; html: string; text: string };
type Ctx = { lang: 'en' | 'ar'; type: string; name: string; company?: string | null; code: string; count: number };

async function sendEmail(to: string, mail: Mail) {
  if (!RESEND_API_KEY) { console.warn('RESEND_API_KEY not set; skipped email to', to); return; }
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: EMAIL_FROM, to: [to], subject: mail.subject, html: mail.html, text: mail.text }),
  });
  if (!res.ok) console.error('resend', res.status, await res.text());
}

const T = {
  en: {
    welcomeWorkSubject: "You're in. Here's your wantd invite link",
    welcomeHireSubject: '{company} is on the wantd early list',
    pre: 'Invite 5 friends and get 3 months of wantd Pro, free.',
    helloWork: "You're in, {name}.",
    helloHire: '{company} is on the list.',
    introWork: "You're on the wantd early list. We'll message you on WhatsApp the day we open in Greater Cairo.",
    introHire: "Your company is on the wantd early list. We'll reach out on WhatsApp before launch to set up your first role.",
    proTitle: 'Unlock wantd Pro, free for 3 months',
    proTextWork: 'Share your personal link. When 5 friends join through it, you get 3 months of Pro: shown first on every shortlist, matched to more roles, and a verified Pro badge.',
    proTextHire: 'Share your personal link with other companies or people looking for work. When 5 join through it, your company gets 3 months of Pro: featured job posts, Open to Offers access and pre-screened shortlists.',
    progress: '{n} of 5 joined',
    yourLink: 'Your invite link',
    shareWa: 'Share on WhatsApp',
    track: 'Track your progress',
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
    pre: 'اعزم ٥ من صحابك وخد wantd Pro ببلاش لمدة ٣ شهور.',
    helloWork: 'إنت معانا يا {name}.',
    helloHire: '{company} في القائمة.',
    introWork: 'إنت في القائمة المبكرة لـ wantd. هنبعتلك على واتساب يوم ما نفتح في القاهرة الكبرى.',
    introHire: 'شركتك في القائمة المبكرة لـ wantd. هنكلمك على واتساب قبل الإطلاق عشان نجهّز أول وظيفة.',
    proTitle: 'افتح wantd Pro ببلاش لمدة ٣ شهور',
    proTextWork: 'شارك اللينك بتاعك. لما ٥ من صحابك يسجّلوا من خلاله، هتاخد Pro لمدة ٣ شهور: تظهر الأول في كل قائمة، تتطابق مع وظايف أكتر، وتاخد شارة Pro موثّقة.',
    proTextHire: 'شارك اللينك بتاعك مع شركات تانية أو ناس بتدوّر على شغل. لما ٥ يسجّلوا من خلاله، شركتك هتاخد Pro لمدة ٣ شهور: إعلانات وظايف مميزة، وصول لـ Open to Offers، وقوايم مرشحين متفرزة.',
    progress: '{n} من ٥ سجّلوا',
    yourLink: 'لينك الدعوة بتاعك',
    shareWa: 'شارك على واتساب',
    track: 'تابع تقدّمك',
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

const GRAD = 'linear-gradient(100deg,#7B2FF7 0%,#F107A3 55%,#FF8A00 100%)';

function links(c: Ctx) {
  const t = T[c.lang];
  const invite = `${SITE_URL}/?ref=${c.code}`;
  const track = `${SITE_URL}/?me=${c.code}`;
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
    proBlock(c, t.proTitle, hire ? t.proTextHire : t.proTextWork);
  const l = links(c);
  const text = [
    hire ? fill(t.helloHire, { company: c.company ?? '' }) : fill(t.helloWork, { name: first }),
    hire ? t.introHire : t.introWork, '',
    t.proTitle, hire ? t.proTextHire : t.proTextWork, '',
    `${t.yourLink}: ${l.invite}`, `${t.track}: ${l.track}`,
  ].join('\n');
  return { subject, html: shell(c.lang, t.pre, inner), text };
}

function progressEmail(c: Ctx): Mail {
  const t = T[c.lang];
  const left = GOAL - c.count;
  const hello = fill(t.progressHello, { n: c.count, left });
  const body = fill(t.progressText, { left });
  const inner = h1(hello, headFont(c.lang)) + para(body) + proBlock(c, t.proTitle, c.type === 'employer' ? t.proTextHire : t.proTextWork);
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
    <div style="font:700 15px Arial,sans-serif;color:#A6A6AE;letter-spacing:1px;">${t.proMonths}</div>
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
export { welcomeEmail, progressEmail, unlockEmail };

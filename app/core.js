/* Stampet core: Supabase client, API calls, icons, toasts, sheets, styled QR codes, character loading. */
(function () {
  'use strict';
  var cfg = window.WANTD_CONFIG || {};
  var FN = cfg.STAMPET_FUNCTION || 'smooth-task';
  var ST = window.ST = { cfg: cfg };

  ST.sb = window.supabase && cfg.SUPABASE_URL ? window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY, { auth: { storageKey: 'stampet-auth', persistSession: true } }) : null;

  var $ = ST.$ = function (s, el) { return (el || document).querySelector(s); };
  ST.$$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var esc = ST.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  ST.num = function (n) { return (+n || 0).toLocaleString('en-US'); };
  ST.egp = function (n) { return n == null ? '—' : 'EGP ' + Math.round(+n).toLocaleString('en-US'); };
  ST.when = function (t) { if (!t) return '—'; var d = new Date(t); return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) + ' · ' + d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }); };
  ST.ago = function (t) {
    if (!t) return 'never';
    var s = (Date.now() - new Date(t).getTime()) / 1000;
    if (s < 60) return 'just now'; if (s < 3600) return Math.floor(s / 60) + 'm ago'; if (s < 86400) return Math.floor(s / 3600) + 'h ago';
    var d = Math.floor(s / 86400); return d === 1 ? 'yesterday' : d < 30 ? d + 'd ago' : d < 365 ? Math.floor(d / 30) + 'mo ago' : Math.floor(d / 365) + 'y ago';
  };
  ST.days = function (t) { return t ? (Date.now() - new Date(t).getTime()) / 86400000 : 999; };
  ST.initials = function (n) { return String(n || '?').trim().split(/\s+/).slice(0, 2).map(function (w) { return w[0]; }).join('').toUpperCase(); };

  /* ---------- brand colours ---------- */
  ST.paint = function (color, color2) {
    var r = document.documentElement.style;
    if (color) { r.setProperty('--brand', color); r.setProperty('--on-brand', ST.lum(color) > .6 ? '#1B1622' : '#fff'); }
    if (color2) r.setProperty('--brand2', color2);
    var m = document.querySelector('meta[name=theme-color]'); if (m && color) m.content = color;
  };
  ST.lum = function (hex) {
    var h = String(hex || '#000').replace('#', ''); if (h.length === 3) h = h.replace(/./g, '$&$&');
    var c = [0, 2, 4].map(function (i) { var v = parseInt(h.substr(i, 2), 16) / 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); });
    return .2126 * c[0] + .7152 * c[1] + .0722 * c[2];
  };

  /* ---------- API ---------- */
  var ERR = {
    signin: 'Please sign in again.', no_access: 'This account has no access to this brand.', admins_only: 'Only admins can do this.', owners_only: 'Only the owner can do this.',
    stampet_only: 'Only the Stampet team can do this.', no_brand: 'This brand does not exist.', bad_phone: 'Use an Egyptian mobile like 01012345678.',
    bad_name: 'Write a name (2–60 letters).', bad_pin: 'The PIN is 4 numbers.', wrong_pin: 'Wrong PIN. Try again.', locked: 'Too many tries. Wait 15 minutes.',
    session: 'Please enter your PIN again.', phone_taken: 'Another customer already has this mobile.', not_found: 'Not found.', bad_orders: 'Visits must be 0–9999.',
    bad_login: 'Username: 3–30 letters, numbers, dot, dash or underscore.', login_taken: 'This username is taken.', short_password: 'Password must be at least 8 characters.',
    bad_amount: 'Check the amount.', bad_item: 'Every item needs a name.', bad_price: 'Check the prices.', not_yourself: 'You can’t do this to your own account.',
    not_unlocked: 'This treat is not unlocked yet.', already_redeemed: 'This treat was already given.', join_closed: 'Sign-ups are closed right now.', busy: 'Too many sign-ups. Try again in a few minutes.',
    bad_slug: 'Address: 2–30 small letters, numbers or dashes.', slug_taken: 'This address is taken.', bad_message: 'Write a longer message.',
    wallet_limit: 'The wallet card service hit its limit. Tell Stampet.', wallet_key_missing: 'Wallet cards are not set up yet. Tell Stampet.', wallet_error: 'The wallet card service did not answer. Try again.',
    create_failed: 'Could not make this account.', server: 'Something went wrong. Try again.', network: 'No connection. Check the internet.',
    'Invalid login credentials': 'Wrong username or password.'
  };
  ST.say = function (e) { var k = (e && (e.message || e)) || 'server'; return ERR[k] || k; };
  ST.fn = async function (action, body, opts) {
    var token = cfg.SUPABASE_ANON_KEY;
    if (ST.sb && !(opts && opts.anon)) { var s = (await ST.sb.auth.getSession()).data.session; if (s) token = s.access_token; }
    var r;
    try {
      r = await fetch(cfg.SUPABASE_URL + '/functions/v1/' + FN + '?action=' + action, {
        method: 'POST', headers: { apikey: cfg.SUPABASE_ANON_KEY, Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' }, body: JSON.stringify(body || {})
      });
    } catch (e) { throw new Error('network'); }
    var j = await r.json().catch(function () { return {}; });
    if (!r.ok || (j.error && j.ok !== false)) throw new Error(j.error || 'server');
    return j;
  };

  /* ---------- icons (stroke, 24 grid) ---------- */
  var I = {
    scan: '<path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2"/><path d="M7 12h10"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
    today: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 4 6"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    gift: '<rect x="3" y="8" width="18" height="13" rx="2"/><path d="M12 8v13M3 12h18M12 8S10 3 7.5 4 9 8 12 8Zm0 0s2-5 4.5-4S15 8 12 8Z"/>',
    send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
    badge: '<path d="M12 2 4 6v6c0 5 3.5 8.5 8 10 4.5-1.5 8-5 8-10V6Z"/><path d="m9 12 2 2 4-4"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/>',
    qr: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 20h4v-3"/>',
    more: '<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>', check: '<path d="m5 12 5 5L20 7"/>', back: '<path d="m15 18-6-6 6-6"/>', next: '<path d="m9 18 6-6-6-6"/>',
    out: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
    bolt: '<path d="M13 2 3 14h9l-1 8 10-12h-9z"/>', flash: '<path d="M13 2 3 14h9l-1 8 10-12h-9z"/>',
    undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>', trash: '<path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M6 6l1 14a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-14"/>',
    edit: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>', refresh: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
    key: '<circle cx="7.5" cy="15.5" r="4.5"/><path d="m10.7 12.3 9.8-9.8M17 6l3 3M14 9l2 2"/>', copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
    phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z"/>',
    star: '<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1Z"/>', heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/>',
    sparkle: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>',
    store: '<path d="M3 9 4.5 4h15L21 9M3 9v11h18V9M3 9h18M9 20v-6h6v6"/>', lock: '<rect x="4" y="11" width="16" height="10" rx="2.5"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    print: '<path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8" rx="1"/>',
    wand: '<path d="m15 4 5 5L9 20l-5-5Z"/><path d="M14 2v2M20 8h2M19 3l-1 1"/>', palette: '<circle cx="12" cy="12" r="10"/><circle cx="7.5" cy="10.5" r="1.3"/><circle cx="12" cy="7" r="1.3"/><circle cx="16.5" cy="10.5" r="1.3"/><path d="M12 22a3 3 0 0 1 0-6h2a3 3 0 0 0 3-3"/>',
    shirt: '<path d="M20.4 6.6 16 4a4 4 0 0 1-8 0L3.6 6.6a1 1 0 0 0-.5 1.2l1.1 3.4a1 1 0 0 0 1.3.6L7 11v9a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1v-9l1.5.8a1 1 0 0 0 1.3-.6l1.1-3.4a1 1 0 0 0-.5-1.2Z"/>',
    crown: '<path d="m2 7 5 4 5-7 5 7 5-4-2 12H4Z"/>', image: '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/>', tag: '<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8Z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
    whatsapp: '<path d="M3 21l1.7-5A8.5 8.5 0 1 1 8 19.4Z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1.2-1.3-2-1-1 .8a4 4 0 0 1-2.2-2.2l.8-1-1-2Z"/>',
    menu: '<path d="M3 12h18M3 6h18M3 18h18"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', cash: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/>'
  };
  ST.icon = function (n, cls) { return '<svg class="' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (I[n] || '') + '</svg>'; };

  /* ---------- toast, sheet, confirm ---------- */
  ST.toast = function (t, kind) {
    var el = $('#st-toast');
    if (!el) { el = document.createElement('div'); el.id = 'st-toast'; el.className = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
    el.className = 'toast ' + (kind || '');
    el.innerHTML = (kind === 'good' ? ST.icon('check') : kind === 'bad' ? ST.icon('x') : '') + '<span>' + esc(t) + '</span>';
    requestAnimationFrame(function () { el.classList.add('on'); });
    clearTimeout(ST.toast.t); ST.toast.t = setTimeout(function () { el.classList.remove('on'); }, 2800);
  };
  var open = [];
  ST.sheet = function (title, html, o) {
    o = o || {};
    var bd = document.createElement('div'); bd.className = 'backdrop';
    var sh = document.createElement('div'); sh.className = 'sheet' + (o.wide ? ' wide' : ''); sh.setAttribute('role', 'dialog'); sh.setAttribute('aria-modal', 'true');
    sh.innerHTML = '<div class="grab"></div><div class="sheet-head">' + (o.lead || '') + '<h2>' + esc(title) + '</h2><button class="btn soft sm icon" data-close aria-label="Close">' + ST.icon('x') + '</button></div><div class="sheet-body"></div>';
    var body = sh.querySelector('.sheet-body'); if (typeof html === 'string') body.innerHTML = html; else if (html) body.appendChild(html);
    document.body.appendChild(bd); document.body.appendChild(sh);
    var api = {
      el: sh, body: body,
      close: function () {
        sh.classList.remove('on'); bd.classList.remove('on'); open = open.filter(function (x) { return x !== api; });
        setTimeout(function () { bd.remove(); sh.remove(); }, 320); if (o.onclose) o.onclose();
      }
    };
    bd.onclick = api.close; sh.querySelector('[data-close]').onclick = api.close;
    open.push(api);
    requestAnimationFrame(function () { bd.classList.add('on'); sh.classList.add('on'); });
    return api;
  };
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && open.length) open[open.length - 1].close(); });
  ST.closeSheets = function () { open.slice().forEach(function (s) { s.close(); }); };
  ST.confirm = function (title, text, yes, danger) {
    return new Promise(function (res) {
      var done = false;
      var s = ST.sheet(title, '<p class="muted">' + esc(text) + '</p><div class="sp2"></div><div class="row"><button class="btn ghost grow" data-n>Cancel</button><button class="btn grow ' + (danger ? 'danger' : 'brand') + '" data-y>' + esc(yes || 'Yes') + '</button></div>',
        { onclose: function () { if (!done) res(false); } });
      s.el.querySelector('[data-n]').onclick = function () { s.close(); };
      s.el.querySelector('[data-y]').onclick = function () { done = true; res(true); s.close(); };
    });
  };
  ST.busy = function (btn, on, label) {
    if (!btn) return;
    if (on) { btn.dataset.html = btn.innerHTML; btn.disabled = true; if (label) btn.textContent = label; }
    else { btn.disabled = false; if (btn.dataset.html) btn.innerHTML = btn.dataset.html; }
  };
  ST.copy = async function (t) { try { await navigator.clipboard.writeText(t); ST.toast('Copied', 'good'); } catch (e) { prompt('Copy this:', t); } };

  ST.confetti = function (colors, n) {
    colors = colors || [getComputedStyle(document.documentElement).getPropertyValue('--brand').trim() || '#6C4CF1', '#FFD66B', '#7AD3FF', '#FF8FB1', '#8BE3A5'];
    var box = document.createElement('div'); box.className = 'confetti';
    for (var i = 0; i < (n || 90); i++) {
      var c = document.createElement('i');
      c.style.left = Math.random() * 100 + 'vw'; c.style.background = colors[i % colors.length];
      c.style.setProperty('--dx', (Math.random() * 200 - 100) + 'px'); c.style.setProperty('--r', (Math.random() * 900 - 450) + 'deg');
      c.style.animationDuration = (1.6 + Math.random() * 1.8) + 's'; c.style.animationDelay = Math.random() * .4 + 's';
      if (Math.random() > .6) { c.style.borderRadius = '50%'; c.style.height = '9px'; }
      box.appendChild(c);
    }
    document.body.appendChild(box); setTimeout(function () { box.remove(); }, 4200);
  };
  ST.buzz = function (p) { try { navigator.vibrate && navigator.vibrate(p || 18); } catch (e) { /* no vibration */ } };

  /* ---------- styled QR: round dots, brand eyes, a badge in the middle ---------- */
  ST.qr = function (text, o) {
    o = o || {};
    if (!window.qrcode) return '';
    var q = window.qrcode(0, o.logo ? 'H' : 'M'); q.addData(text); q.make();
    var n = q.getModuleCount(), m = 2, S = n + m * 2, col = o.color || '#1B1622', eye = o.eye || col, out = [];
    var inEye = function (r, c) { return (r < 7 && c < 7) || (r < 7 && c >= n - 7) || (r >= n - 7 && c < 7); };
    var hole = o.logo ? Math.ceil(n * .24) | 1 : 0, h0 = (n - hole) / 2;
    var inHole = function (r, c) { return hole && r >= h0 - .5 && r < h0 + hole - .5 && c >= h0 - .5 && c < h0 + hole - .5; };
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) {
      if (!q.isDark(r, c) || inEye(r, c) || inHole(r, c)) continue;
      out.push('<rect x="' + (c + m + .08) + '" y="' + (r + m + .08) + '" width=".84" height=".84" rx=".42"/>');
    }
    var eyes = [[0, 0], [0, n - 7], [n - 7, 0]].map(function (p) {
      var x = p[1] + m, y = p[0] + m;
      return '<rect x="' + (x + .5) + '" y="' + (y + .5) + '" width="6" height="6" rx="2" fill="none" stroke="' + eye + '" stroke-width="1"/>' +
        '<rect x="' + (x + 2) + '" y="' + (y + 2) + '" width="3" height="3" rx="1" fill="' + col + '"/>';
    }).join('');
    var logo = '';
    if (hole) {
      var lx = h0 + m - .5, pad = .6;
      logo = '<rect x="' + (lx + pad) + '" y="' + (lx + pad) + '" width="' + (hole - pad * 2) + '" height="' + (hole - pad * 2) + '" rx="' + hole * .28 + '" fill="' + (o.logoBg || eye) + '"/>' +
        '<svg x="' + (lx + pad * 1.6) + '" y="' + (lx + pad * 1.6) + '" width="' + (hole - pad * 3.2) + '" height="' + (hole - pad * 3.2) + '" viewBox="0 0 100 100" overflow="visible">' + o.logo + '</svg>';
    }
    return '<svg viewBox="0 0 ' + S + ' ' + S + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="QR code"><rect width="' + S + '" height="' + S + '" fill="' + (o.bg || '#fff') + '"/><g fill="' + col + '">' + out.join('') + '</g>' + eyes + logo + '</svg>';
  };
  // A character avatar squeezed into a 100x100 box, for the middle of a QR.
  ST.qrLogo = function (svg) { return svg ? svg.replace(/^<svg/, '<svg x="-6" y="2" width="112" height="112"') : ''; };

  /* ---------- characters: /brands/<slug>/character.js sets window.ST_CHAR ---------- */
  var chars = {}, chain = Promise.resolve();
  ST.loadChar = function (slug, brand) {
    if (chars[slug]) return chars[slug];
    chars[slug] = chain = chain.then(function () {
      return new Promise(function (res) {
        var prev = window.ST_CHAR; window.ST_CHAR = null;
        var s = document.createElement('script'); s.src = '/brands/' + encodeURIComponent(slug) + '/character.js';
        var done = function () { var c = window.ST_CHAR; window.ST_CHAR = prev; res(c || ST.basicChar(brand)); };
        s.onload = done; s.onerror = done; document.head.appendChild(s);
      });
    });
    return chars[slug];
  };

  // Simple friendly blob for brands without their own drawn character yet.
  ST.basicChar = function (b) {
    b = b || {}; var col = b.color || '#6C4CF1', dark = b.color2 || '#1B1622', name = b.char_name || 'Buddy';
    var OUT = [{ id: '', name: 'Classic', min: 0, colors: [col, dark] }, { id: 'mint', name: 'Mint', min: 2, colors: ['#5FD3A8', '#1F5C4A'] }, { id: 'sun', name: 'Sunny', min: 3, colors: ['#FFC94D', '#7A4B00'] }, { id: 'sky', name: 'Sky', min: 4, colors: ['#6CC4FF', '#123E66'] }];
    var ACC = [{ id: 'cap', name: 'Cap', min: 1, slot: 'head' }, { id: 'shades', name: 'Shades', min: 2, slot: 'face' }, { id: 'crown', name: 'Crown', min: 4, slot: 'head' }];
    var STG = [{ id: 'room', name: 'Cosy room', min: 0 }, { id: 'park', name: 'Park', min: 1 }, { id: 'night', name: 'Night sky', min: 3 }];
    var MO = { happy: ['Happy', 'Hi! I grow every time you visit.'], okay: ['Okay', 'Missing you a little.'], sad: ['Lonely', 'Come back soon?'] };
    function body(lv, look) {
      var o = OUT.find(function (x) { return x.id === (look && look.outfit || ''); }) || OUT[0], c = o.colors[0], d = o.colors[1], s = 1 + Math.min(lv || 0, 8) * .05;
      var acc = (look && look.acc || []).map(function (a) {
        if (a === 'cap') return '<path d="M58 62q42-34 84 0v8H58Z" fill="' + d + '"/><rect x="120" y="64" width="34" height="8" rx="4" fill="' + d + '"/>';
        if (a === 'shades') return '<rect x="66" y="92" width="28" height="16" rx="7" fill="#111"/><rect x="106" y="92" width="28" height="16" rx="7" fill="#111"/><path d="M94 98h12" stroke="#111" stroke-width="4"/>';
        if (a === 'crown') return '<path d="m70 58 10-26 20 18 20-18 10 26Z" fill="#FFC94D" stroke="#B8860B" stroke-width="3" stroke-linejoin="round"/>';
        return '';
      }).join('');
      return '<g transform="translate(100 192) scale(' + s + ') translate(-100 -192)"><path d="M100 50c46 0 66 38 66 82 0 40-28 60-66 60s-66-20-66-60c0-44 20-82 66-82Z" fill="' + c + '" stroke="' + d + '" stroke-width="5"/>' +
        '<ellipse cx="78" cy="78" rx="14" ry="9" fill="#fff" opacity=".35"/><circle cx="80" cy="100" r="7" fill="' + d + '"/><circle cx="120" cy="100" r="7" fill="' + d + '"/><circle cx="82" cy="97" r="2.4" fill="#fff"/><circle cx="122" cy="97" r="2.4" fill="#fff"/>' +
        '<path d="M88 122q12 12 24 0" fill="none" stroke="' + d + '" stroke-width="5" stroke-linecap="round"/><circle cx="66" cy="118" r="7" fill="#FF7A9C" opacity=".5"/><circle cx="134" cy="118" r="7" fill="#FF7A9C" opacity=".5"/>' + acc + '</g>';
    }
    function bg(st, W, H) {
      if (st === 'night') return '<rect width="' + W + '" height="' + H + '" fill="#211A3A"/><circle cx="' + W * .8 + '" cy="30" r="14" fill="#FFE9A8"/><rect y="' + (H - 18) + '" width="' + W + '" height="18" fill="#2E2650"/>';
      if (st === 'park') return '<rect width="' + W + '" height="' + H + '" fill="#CDEBFF"/><ellipse cx="' + W / 2 + '" cy="' + (H + 20) + '" rx="' + W + '" ry="44" fill="#9BD47A"/>';
      return '<rect width="' + W + '" height="' + H + '" fill="' + col + '22"/><rect y="' + (H - 18) + '" width="' + W + '" height="18" fill="' + col + '33"/>';
    }
    var wrap = function (vb, inner) { return '<svg viewBox="' + vb + '" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">' + inner + '</svg>'; };
    return {
      name: name, color: col, levels: 0, stages: STG, outfits: OUT, accessories: ACC, maxAcc: 3, basic: true,
      lines: ['Hi!', 'Boop!', 'One more visit and I grow!', 'Yay, you came!'],
      mood: function (days, orders) { var id = !orders || days < 10 ? 'happy' : days < 30 ? 'okay' : 'sad'; return { id: id, label: MO[id][0], line: MO[id][1] }; },
      defaultStage: function () { return 'room'; }, phaseName: function (lv) { return lv ? 'Level ' + lv : 'Waking up'; },
      avatar: function (lv, look) { return wrap('-12 -10 224 210', body(lv, look)); },
      scene: function (lv, look) { look = look || {}; return wrap('0 0 256 170', bg(look.stage || 'room', 256, 170) + '<ellipse cx="128" cy="157" rx="34" ry="5" fill="#000" opacity=".14" class="hero-shadow"/><g transform="translate(62 30) scale(.66)"><g class="hero">' + body(lv, look) + '</g></g>').replace('<svg', '<svg class="scene"'); }
    };
  };


  /* ---------- tiny sound effects (made in the browser, no files) ---------- */
  var actx = null;
  ST.muted = function () { return localStorage.getItem('st-mute') === '1'; };
  ST.sfx = function (name) {
    if (ST.muted()) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === 'suspended') actx.resume();
      var t = actx.currentTime;
      var tone = function (f1, f2, at, dur, type, vol) {
        var o = actx.createOscillator(), g = actx.createGain();
        o.type = type || 'sine'; o.frequency.setValueAtTime(f1, t + at); o.frequency.exponentialRampToValueAtTime(f2, t + at + dur);
        g.gain.setValueAtTime(0.0001, t + at); g.gain.exponentialRampToValueAtTime(vol || .18, t + at + .012); g.gain.exponentialRampToValueAtTime(0.0001, t + at + dur);
        o.connect(g); g.connect(actx.destination); o.start(t + at); o.stop(t + at + dur + .02);
      };
      ({
        pop: function () { tone(500, 900, 0, .09, 'sine', .2); },
        boing: function () { tone(180, 520, 0, .18, 'triangle', .22); tone(520, 260, .16, .16, 'triangle', .14); },
        chomp: function () { tone(220, 120, 0, .07, 'square', .08); tone(240, 110, .12, .07, 'square', .08); },
        sparkle: function () { [0, .06, .12].forEach(function (d, i) { tone(1200 + i * 300, 1800 + i * 300, d, .12, 'sine', .08); }); },
        whoosh: function () { tone(900, 200, 0, .25, 'sawtooth', .04); },
        beat: function () { tone(140, 60, 0, .12, 'sine', .3); },
        snore: function () { tone(110, 90, 0, .5, 'sawtooth', .03); },
        click: function () { tone(1400, 1200, 0, .03, 'square', .04); },
        levelup: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, f * 1.01, i * .11, .22, 'triangle', .16); }); },
        sad: function () { tone(400, 260, 0, .35, 'triangle', .12); }
      }[name] || function () {})();
    } catch (e) { /* no audio */ }
  };

  /* ---------- SVG string -> image (for canvas), with fonts embedded ---------- */
  var fontCss = {};
  ST.fontsCss = async function (fonts) {
    var out = '';
    for (var i = 0; i < (fonts || []).length; i++) {
      var f = fonts[i];
      if (!fontCss[f.url]) {
        try {
          var buf = await (await fetch(f.url)).arrayBuffer(), bin = '', u = new Uint8Array(buf);
          for (var k = 0; k < u.length; k += 8192) bin += String.fromCharCode.apply(null, u.subarray(k, k + 8192));
          fontCss[f.url] = "@font-face{font-family:'" + f.family + "';font-weight:" + (f.weight || 400) + ";src:url(data:font/woff;base64," + btoa(bin) + ") format('woff')}";
        } catch (e) { fontCss[f.url] = ''; }
      }
      out += fontCss[f.url];
    }
    return out;
  };
  ST.svgImage = function (svg, w, h, css) {
    svg = svg.replace(/<svg([^>]*)>/, function (m, a) {
      a = a.replace(/\s(width|height)="[^"]*"/g, '');
      return '<svg' + a + ' width="' + w + '" height="' + h + '">' + (css ? '<style>' + css + '</style>' : '');
    });
    if (svg.indexOf('xmlns=') < 0) svg = svg.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
    return new Promise(function (res, rej) {
      var img = new Image(); img.onload = function () { res(img); }; img.onerror = rej;
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    });
  };
  ST.viewBox = function (svg) { var m = svg.match(/viewBox="([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)"/); return m ? { w: +m[3], h: +m[4] } : { w: 1, h: 1 }; };

  ST.demoBar = function (b) {
    if (!b || !b.demo) return '';
    return '<div class="demo-bar">Demo by <b>Stampet</b> · not affiliated with ' + esc(b.name) + '</div>';
  };
})();

(function () {
  'use strict';

  /* ------------------------------------------------------------------
     Setup
     ------------------------------------------------------------------ */
  var cfg = window.WANTD_CONFIG || {};
  var sb = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY, {
    auth: { persistSession: true, autoRefreshToken: true }
  });
  var FN_URL = (cfg.SUPABASE_URL || '').replace(/\/+$/, '') + '/functions/v1/signup';
  var SITE = location.origin + location.pathname.replace(/admin\/(index\.html)?$/, '');
  var TZ = 'Africa/Cairo';
  var GOAL = 5;

  var CITIES = ['Cairo', 'Giza', 'New Cairo', '6th of October', 'New Capital', 'Alexandria', 'Other'];
  var ROLES = ['Customer service', 'Sales', 'Marketing', 'Design', 'Software / IT', 'Finance & accounting', 'Operations', 'Other'];

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // Safe element builder: strings become text nodes, never HTML.
  function h(tag, attrs) {
    var el = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v == null || v === false) return;
      if (k === 'class') el.className = v;
      else if (k === 'style') el.style.cssText = v;
      else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    });
    for (var i = 2; i < arguments.length; i++) append(el, arguments[i]);
    return el;
  }
  function append(el, c) {
    if (c == null || c === false) return;
    if (Array.isArray(c)) { c.forEach(function (x) { append(el, x); }); return; }
    el.appendChild(c.nodeType ? c : document.createTextNode(String(c)));
  }
  function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); return el; }

  var fmt = {
    n: function (x) { return Number(x || 0).toLocaleString('en'); },
    pct: function (a, b) { return b ? (Math.round((a / b) * 1000) / 10) + '%' : '–'; },
    date: function (iso) { return iso ? new Date(iso).toLocaleDateString('en-GB', { timeZone: TZ, day: 'numeric', month: 'short' }) : ''; },
    dt: function (iso) { return iso ? new Date(iso).toLocaleString('en-GB', { timeZone: TZ, day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : ''; },
    exact: function (iso) { return iso ? new Date(iso).toLocaleString('en-GB', { timeZone: TZ, weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', second: '2-digit' }) : ''; },
    hour: function (h) { return String(h).padStart(2, '0') + ':00'; },
    hourSpan: function (h) { return String(h).padStart(2, '0') + ':00–' + String((h + 1) % 24).padStart(2, '0') + ':00'; },
    time: function (iso) { return iso ? new Date(iso).toLocaleTimeString('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit', second: '2-digit' }) : ''; },
    dur: function (s) {
      s = Math.max(0, Math.round(s || 0));
      if (s < 60) return s + 's';
      var m = Math.floor(s / 60);
      return m < 60 ? m + 'm ' + (s % 60) + 's' : Math.floor(m / 60) + 'h ' + (m % 60) + 'm';
    },
    ago: function (iso) {
      var s = (Date.now() - new Date(iso).getTime()) / 1000;
      if (s < 60) return Math.max(0, Math.round(s)) + 's ago';
      if (s < 3600) return Math.round(s / 60) + 'm ago';
      if (s < 86400) return Math.round(s / 3600) + 'h ago';
      return Math.round(s / 86400) + 'd ago';
    }
  };

  var toastTimer;
  function toast(msg) {
    var t = $('#toast'); t.textContent = msg; t.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.hidden = true; }, 2600);
  }
  function oops(e) { console.error(e); toast('Error: ' + (e && e.message ? e.message : e)); }

  function randomStr(alphabet, n) {
    var b = crypto.getRandomValues(new Uint8Array(n));
    return Array.prototype.map.call(b, function (x) { return alphabet[x % alphabet.length]; }).join('');
  }
  var newCode = function () { return randomStr('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', 7); };
  var newToken = function () { return randomStr('abcdefghijklmnopqrstuvwxyz0123456789', 32); };

  function csv(rows, cols, name) {
    var esc = function (v) {
      if (v == null) return '';
      v = typeof v === 'object' ? JSON.stringify(v) : String(v);
      return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
    };
    var text = [cols.join(',')].concat(rows.map(function (r) { return cols.map(function (c) { return esc(r[c]); }).join(','); })).join('\n');
    var a = h('a', { href: URL.createObjectURL(new Blob(['﻿' + text], { type: 'text/csv' })), download: name + '-' + new Date().toISOString().slice(0, 10) + '.csv' });
    document.body.appendChild(a); a.click(); a.remove();
  }

  /* ------------------------------------------------------------------
     Auth
     ------------------------------------------------------------------ */
  function showLogin(msg) {
    $('#app').hidden = true;
    $('#login').hidden = false;
    var e = $('#login-error');
    e.hidden = !msg; e.textContent = msg || '';
  }

  async function boot() {
    var res = await sb.auth.getSession();
    var session = res.data && res.data.session;
    if (!session) return showLogin();
    var r = await sb.rpc('is_admin');
    if (r.error || !r.data) {
      await sb.auth.signOut();
      return showLogin('This account isn’t an admin. Add its email to the admins table in Supabase.');
    }
    $('#login').hidden = true;
    $('#app').hidden = false;
    $('#who').textContent = session.user.email;
    start();
  }

  $('#login-form').addEventListener('submit', async function (ev) {
    ev.preventDefault();
    var btn = $('button', this); btn.disabled = true;
    var r = await sb.auth.signInWithPassword({ email: $('#l-email').value.trim(), password: $('#l-pass').value });
    btn.disabled = false;
    if (r.error) return showLogin(r.error.message);
    boot();
  });
  $('#signout').addEventListener('click', async function () { await sb.auth.signOut(); location.reload(); });

  /* ------------------------------------------------------------------
     Range + navigation
     ------------------------------------------------------------------ */
  function range() {
    var v = $('#range').value;
    var to = new Date(Date.now() + 60 * 1000);
    var from;
    if (v === 'today') { from = new Date(); from.setHours(0, 0, 0, 0); }
    else if (v === 'all') from = new Date('2024-01-01T00:00:00Z');
    else { from = new Date(); from.setHours(0, 0, 0, 0); from.setDate(from.getDate() - Number(v) + 1); }
    return { from: from.toISOString(), to: to.toISOString() };
  }

  var current = 'overview';
  var loaders = {};
  function go(view) {
    current = view;
    $$('#tabs button').forEach(function (b) { b.setAttribute('aria-selected', b.getAttribute('data-view') === view); });
    $$('.view').forEach(function (s) { s.hidden = s.getAttribute('data-view') !== view; });
    if (history.replaceState) history.replaceState(null, '', '#' + view);
    reload();
  }
  function reload() { var f = loaders[current]; if (f) f().catch(oops); }

  $$('#tabs button').forEach(function (b) { b.addEventListener('click', function () { go(b.getAttribute('data-view')); }); });
  $$('[data-goto]').forEach(function (b) { b.addEventListener('click', function () { go(b.getAttribute('data-goto')); }); });
  $('#range').addEventListener('change', reload);
  $('#refresh').addEventListener('click', reload);
  $('#live-pill').addEventListener('click', function () { go('live'); });

  /* ------------------------------------------------------------------
     Shared: labels for events
     ------------------------------------------------------------------ */
  var EVENT_LABEL = {
    pageview: 'Opened the site', mode_switch: 'Switched tab', lang_switch: 'Changed language',
    form_start: 'Started the form', form_error: 'Form error', signup: 'Signed up', share: 'Shared invite link',
    copy_link: 'Copied link', lookup_request: 'Asked for invite link', faq_open: 'Opened a question',
    pro_click: 'Clicked Pro', scroll: 'Scrolled', section_view: 'Saw section', cta_click: 'Clicked a button',
    my_invites: 'Opened My invites'
  };
  var MODE = { work: 'I want to work', hire: "I'm hiring" };
  function describe(name, p) {
    p = p || {};
    if (name === 'mode_switch' || name === 'form_start' || name === 'pageview') return MODE[p.mode] || '';
    if (name === 'signup') return (MODE[p.mode] || '') + (p.referred ? ' · via invite' : '');
    if (name === 'share') return p.channel || '';
    if (name === 'scroll') return p.depth + '%';
    if (name === 'section_view') return p.id || '';
    if (name === 'faq_open') return (p.q || '').replace('faq.', '');
    if (name === 'form_error') return (MODE[p.mode] || '') + ' · ' + (p.field || '');
    if (name === 'lang_switch') return p.lang === 'ar' ? 'Arabic' : 'English';
    if (name === 'cta_click') return p.target || '';
    if (name === 'pro_click') return p.from || '';
    return '';
  }
  function where(r) { return [r.city, r.country].filter(Boolean).join(', ') || 'Unknown'; }
  function sourceOf(r) {
    if (r.utm_source) return r.utm_source;
    var m = /^https?:\/\/(?:www\.)?([^/:]+)/.exec(r.referrer || r.first_referrer || '');
    return m ? m[1] : (r.first_utm_source || 'Direct');
  }

  /* ------------------------------------------------------------------
     Bar lists (HTML: label, value, thin bar)
     ------------------------------------------------------------------ */
  function bars(el, rows, opt) {
    opt = opt || {};
    clear(el);
    if (!rows || !rows.length) { el.appendChild(h('p', { class: 'empty' }, 'No data yet')); return; }
    var max = Math.max.apply(null, rows.map(function (r) { return Number(r.value) || 0; }).concat([1]));
    rows.forEach(function (r) {
      el.appendChild(h('div', { class: 'bar-row', title: r.label + ': ' + fmt.n(r.value) + (r.sub ? ' · ' + r.sub : '') },
        h('span', { class: 'name' }, r.label),
        h('span', { class: 'val' }, fmt.n(r.value), r.sub ? h('small', null, ' · ' + r.sub) : null),
        h('span', { class: 'track' }, h('span', { class: 'fill ' + (r.cls || opt.cls || ''), style: 'width:' + ((Number(r.value) || 0) / max * 100) + '%' }))
      ));
    });
  }

  /* ------------------------------------------------------------------
     Charts
     ------------------------------------------------------------------ */
  var css = getComputedStyle(document.documentElement);
  var C = {
    visitors: css.getPropertyValue('--c-visitors').trim(),
    work: css.getPropertyValue('--c-work').trim(),
    hire: css.getPropertyValue('--c-hire').trim(),
    surface: css.getPropertyValue('--surface').trim(),
    grid: '#232327', text: '#A6A6AE'
  };
  if (window.Chart) {
    Chart.defaults.color = C.text;
    Chart.defaults.font.family = "Manrope, system-ui, sans-serif";
    Chart.defaults.font.size = 12;
    Chart.defaults.plugins.legend.display = false;
    Chart.defaults.plugins.tooltip.backgroundColor = '#17171A';
    Chart.defaults.plugins.tooltip.borderColor = '#2A2A2E';
    Chart.defaults.plugins.tooltip.borderWidth = 1;
    Chart.defaults.plugins.tooltip.titleColor = '#fff';
    Chart.defaults.plugins.tooltip.bodyColor = '#fff';
    Chart.defaults.plugins.tooltip.padding = 10;
  }
  var charts = {};
  function axes(stacked) {
    return {
      x: { stacked: stacked, grid: { display: false }, border: { color: C.grid }, ticks: { maxRotation: 0, autoSkipPadding: 16 } },
      y: { stacked: stacked, beginAtZero: true, grid: { color: C.grid }, border: { display: false }, ticks: { precision: 0 } }
    };
  }
  function drawCharts(daily, hourly) {
    if (!window.Chart) return;
    var byHour = Array.isArray(hourly) && hourly.length > 0;
    var multiDay = byHour && hourly[0].hour.slice(0, 10) !== hourly[hourly.length - 1].hour.slice(0, 10);
    var labels = byHour
      ? hourly.map(function (d) { var t = new Date(d.hour + ':00'); return (multiDay ? t.toLocaleDateString('en-GB', { weekday: 'short' }) + ' ' : '') + d.hour.slice(11, 16); })
      : daily.map(function (d) { return new Date(d.day + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }); });
    if (byHour) daily = hourly;
    $('#ch-visitors-title').textContent = byHour ? 'Unique visitors per hour' : 'Unique visitors per day';
    $('#ch-signups-title').textContent = byHour ? 'Sign-ups per hour' : 'Sign-ups per day';
    var interaction = { mode: 'index', intersect: false };
    if (charts.v) charts.v.destroy();
    charts.v = new Chart($('#ch-visitors'), {
      type: 'line',
      data: { labels: labels, datasets: [{ label: 'Unique visitors', data: daily.map(function (d) { return d.visitors; }), borderColor: C.visitors, backgroundColor: 'rgba(140,92,245,.12)', fill: true, tension: .3, borderWidth: 2, pointRadius: daily.length > 20 ? 0 : 3, pointHoverRadius: 5, pointBackgroundColor: C.visitors }] },
      options: { maintainAspectRatio: false, interaction: interaction, scales: axes(false) }
    });
    if (charts.s) charts.s.destroy();
    charts.s = new Chart($('#ch-signups'), {
      type: 'bar',
      data: {
        labels: labels, datasets: [
          { label: 'Job seekers', data: daily.map(function (d) { return d.work; }), backgroundColor: C.work, borderColor: C.surface, borderWidth: { top: 2 }, borderRadius: 4, borderSkipped: 'bottom' },
          { label: 'Companies', data: daily.map(function (d) { return d.hire; }), backgroundColor: C.hire, borderColor: C.surface, borderWidth: { top: 2 }, borderRadius: 4, borderSkipped: 'bottom' }
        ]
      },
      options: { maintainAspectRatio: false, interaction: interaction, scales: axes(true), datasets: { bar: { maxBarThickness: 28 } } }
    });
  }

  /* ------------------------------------------------------------------
     Time of day (Cairo time)
     ------------------------------------------------------------------ */
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  function drawTimeOfDay(d) {
    var hrs = d.hours_of_day || [];
    var su = function (x) { return x.work + x.hire; };
    var argmax = function (arr, f) { var b = null; arr.forEach(function (x) { if (f(x) > 0 && (!b || f(x) > f(b))) b = x; }); return b; };
    var busiest = argmax(hrs, function (x) { return x.visitors; });
    var mostSu = argmax(hrs, su);
    // Best converting hour, ignoring hours with too few visitors to mean anything.
    var floor = Math.max(5, Math.round((d.visitors || 0) * 0.02));
    var bestConv = argmax(hrs.filter(function (x) { return x.visitors >= floor; }), function (x) { return su(x) / x.visitors; });
    var active = hrs.filter(function (x) { return x.visitors > 0; });
    var quiet = active.length ? active.reduce(function (a, b) { return b.visitors < a.visitors ? b : a; }) : null;
    var wd = d.weekdays || [];
    var bestDay = argmax(wd, function (x) { return x.visitors; });
    var postAt = busiest ? (busiest.h + 23) % 24 : null;

    var k = clear($('#time-kpis'));
    k.appendChild(kpi('Busiest hour', busiest ? fmt.hourSpan(busiest.h) : '–', busiest ? fmt.n(busiest.visitors) + ' visitors' : 'no visits yet', true));
    k.appendChild(kpi('Most sign-ups', mostSu ? fmt.hourSpan(mostSu.h) : '–', mostSu ? fmt.n(su(mostSu)) + ' sign-ups' : 'no sign-ups yet'));
    k.appendChild(kpi('Best converting hour', bestConv ? fmt.hourSpan(bestConv.h) : '–', bestConv ? fmt.pct(su(bestConv), bestConv.visitors) + ' of visitors signed up' : 'needs more visits'));
    k.appendChild(kpi('Post on Instagram at', postAt != null ? fmt.hour(postAt) : '–', postAt != null ? 'about an hour before the peak' : ''));
    k.appendChild(kpi('Busiest day', bestDay ? DAYS[bestDay.d] : '–', bestDay ? fmt.n(bestDay.visitors) + ' visitors' : ''));
    k.appendChild(kpi('Quietest active hour', quiet ? fmt.hourSpan(quiet.h) : '–', quiet ? fmt.n(quiet.visitors) + ' visitors' : ''));

    if (window.Chart) {
      var labels = hrs.map(function (x) { return fmt.hour(x.h); });
      var interaction = { mode: 'index', intersect: false };
      var tt = { callbacks: { title: function (items) { return fmt.hourSpan(hrs[items[0].dataIndex].h) + ' (Cairo)'; } } };
      if (charts.h) charts.h.destroy();
      charts.h = new Chart($('#ch-hours'), {
        type: 'bar',
        data: { labels: labels, datasets: [{ label: 'Unique visitors', data: hrs.map(function (x) { return x.visitors; }), backgroundColor: C.visitors, borderRadius: 4, borderSkipped: 'bottom', maxBarThickness: 22 }] },
        options: { maintainAspectRatio: false, interaction: interaction, scales: axes(false), plugins: { tooltip: tt } }
      });
      if (charts.hs) charts.hs.destroy();
      charts.hs = new Chart($('#ch-hours-su'), {
        type: 'bar',
        data: { labels: labels, datasets: [
          { label: 'Job seekers', data: hrs.map(function (x) { return x.work; }), backgroundColor: C.work, borderColor: C.surface, borderWidth: { top: 2 }, borderRadius: 4, borderSkipped: 'bottom', maxBarThickness: 22 },
          { label: 'Companies', data: hrs.map(function (x) { return x.hire; }), backgroundColor: C.hire, borderColor: C.surface, borderWidth: { top: 2 }, borderRadius: 4, borderSkipped: 'bottom', maxBarThickness: 22 }
        ] },
        options: { maintainAspectRatio: false, interaction: interaction, scales: axes(true), plugins: { tooltip: tt } }
      });
    }

    // Saturday-first week, the way most people in Egypt count it.
    var order = [6, 0, 1, 2, 3, 4, 5];
    bars($('#weekdays'), order.map(function (i) {
      var x = wd.filter(function (w) { return w.d === i; })[0] || { visitors: 0, signups: 0 };
      return { label: DAYS[i], value: x.visitors, sub: x.signups ? fmt.n(x.signups) + ' signed up' : '' };
    }));

    var tb = clear($('#hour-table tbody'));
    hrs.forEach(function (x) {
      tb.appendChild(h('tr', { class: busiest && x.h === busiest.h ? 'peak' : '' },
        h('td', null, fmt.hourSpan(x.h)),
        h('td', { class: 'num' }, fmt.n(x.visitors)),
        h('td', { class: 'num' }, fmt.n(x.visits)),
        h('td', { class: 'num' }, fmt.n(su(x))),
        h('td', { class: 'num muted' }, x.visitors ? fmt.pct(su(x), x.visitors) : '–'),
        h('td', { class: 'num' }, fmt.n(x.shares))));
    });
  }

  /* ------------------------------------------------------------------
     Overview
     ------------------------------------------------------------------ */
  function kpi(label, value, sub, accent) {
    return h('div', { class: 'kpi' + (accent ? ' accent' : '') }, h('span', { class: 'label' }, label), h('span', { class: 'value' }, value), sub ? h('span', { class: 'sub' }, sub) : null);
  }

  loaders.overview = async function () {
    var r = range();
    var res = await sb.rpc('admin_overview', { p_from: r.from, p_to: r.to });
    if (res.error) throw res.error;
    var d = res.data;
    setLive(d.live);

    var k = clear($('#kpis'));
    k.appendChild(kpi('Unique visitors', fmt.n(d.visitors), fmt.n(d.new_visitors) + ' new'));
    k.appendChild(kpi('Visits', fmt.n(d.sessions), fmt.n(d.pageviews) + ' page views'));
    k.appendChild(kpi('Sign-ups', fmt.n(d.signups), fmt.n(d.signups_work) + ' job seekers · ' + fmt.n(d.signups_hire) + ' companies', true));
    k.appendChild(kpi('Conversion', fmt.pct(d.signups, d.visitors), 'sign-ups ÷ unique visitors'));
    k.appendChild(kpi('Avg. time on site', fmt.dur(d.avg_seconds), d.bounce_rate + '% left without doing anything'));
    k.appendChild(kpi('Joined via invite', fmt.n(d.referred), fmt.pct(d.referred, d.signups) + ' of sign-ups'));
    k.appendChild(kpi('Pro unlocked', fmt.n(d.pro_unlocked), 'reached 5 invites'));
    k.appendChild(kpi('Live now', fmt.n(d.live), 'last 45 seconds'));

    drawCharts(d.daily || [], d.hourly);
    drawTimeOfDay(d);

    var f = d.funnel || {};
    bars($('#funnel'), [
      { label: 'Visited the site', value: f.visitors },
      { label: 'Started the form', value: f.form_start, sub: fmt.pct(f.form_start, f.visitors) },
      { label: 'Signed up', value: f.signup, sub: fmt.pct(f.signup, f.visitors), cls: 'work' },
      { label: 'Shared their link', value: f.share, sub: fmt.pct(f.share, f.signup) + ' of sign-ups', cls: 'hire' }
    ]);
    bars($('#cities'), (d.cities || []).map(function (c) { return { label: c.label + (c.country && c.country !== 'Egypt' ? ', ' + c.country : ''), value: c.visitors, sub: c.signups ? fmt.n(c.signups) + ' signed up' : '' }; }));
    bars($('#sources'), (d.sources || []).map(function (c) { return { label: c.label, value: c.visitors, sub: c.signups ? fmt.n(c.signups) + ' signed up' : '' }; }));
    bars($('#campaigns'), (d.campaigns || []).map(function (c) { return { label: c.label, value: c.visitors, sub: c.signups ? fmt.n(c.signups) + ' signed up' : '' }; }));
    bars($('#devices'), (d.devices || []).map(function (c) { return { label: c.label, value: c.visitors }; }));
    bars($('#browsers'), (d.browsers || []).map(function (c) { return { label: c.label, value: c.visitors }; }));
    bars($('#langs'), (d.langs || []).map(function (c) { return { label: c.label === 'ar' ? 'Arabic' : c.label === 'en' ? 'English' : c.label, value: c.visitors }; }));
    bars($('#scroll'), (d.scroll || []).map(function (c) { return { label: c.label + '% of the page', value: c.count }; }));
    bars($('#shares'), (d.shares || []).map(function (c) { return { label: { whatsapp: 'WhatsApp (main button)', copy: 'Copied link', native: 'Phone share sheet', uni: 'Uni & college groups', friends: 'Friends job hunting', coworkers: 'Coworkers', family: 'Family group', hr: 'HR friends', founders: 'Founders', seekers: 'People looking for work', linkedin: 'LinkedIn' }[c.label] || c.label, value: c.count }; }));

    var ev = {}; (d.events || []).forEach(function (e) { ev[e.label] = e.count; });
    var sec = {}; (d.sections || []).forEach(function (e) { sec[e.label] = e.count; });
    var mo = {}; (d.modes || []).forEach(function (e) { mo[e.label] = e.count; });
    bars($('#engagement'), [
      { label: 'Saw the Pro section', value: sec.pro || 0 },
      { label: 'Saw How it works', value: sec.how || 0 },
      { label: 'Saw the FAQ', value: sec.faq || 0 },
      { label: 'Switched to “I’m hiring”', value: mo.hire || 0, cls: 'hire' },
      { label: 'Switched to “I want to work”', value: mo.work || 0, cls: 'work' },
      { label: 'Opened a question', value: ev.faq_open || 0 },
      { label: 'Opened “My invites”', value: ev.my_invites || 0 },
      { label: 'Asked for their link again', value: ev.lookup_request || 0 }
    ]);
  };

  /* ------------------------------------------------------------------
     Live
     ------------------------------------------------------------------ */
  function setLive(n) { $('#live-count').textContent = fmt.n(n); }
  async function pollLive() {
    if ($('#app').hidden || current === 'live') return;
    var r = await sb.rpc('admin_live');
    if (!r.error) setLive((r.data.sessions || []).length);
  }
  setInterval(pollLive, 15000);

  /* ------------------------------------------------------------------
     3D globe (globe.gl). Map tab: hexagons / columns, weighted
     by visitors or sign-ups, animated invite arcs, live rings, city labels.
     Live tab: same globe with live visitors only.
     Drag to spin, scroll / pinch to zoom (hexagons get finer as you zoom).
     ------------------------------------------------------------------ */
  var globes = {};
  var countriesP = null;
  function loadCountries() {
    if (!countriesP) {
      // Natural Earth countries (the dataset globe.gl's own examples use; winding works with the hex grid).
      countriesP = fetch('https://cdn.jsdelivr.net/npm/globe.gl@2.34.4/example/datasets/ne_110m_admin_0_countries.geojson')
        .then(function (r) { return r.json(); })
        .then(function (geo) { return geo.features; })
        .catch(function () { return []; });
    }
    return countriesP;
  }
  var escHtml = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  };
  function tip(lines) {
    return '<div class="globe-tip"><b>' + escHtml(lines[0]) + '</b>' + lines.slice(1).map(function (l) { return '<div>' + escHtml(l) + '</div>'; }).join('') + '</div>';
  }
  var isEgypt = function (f) { return f.properties && f.properties.ADM0_A3 === 'EGY'; };

  // Sequential ramp for density: one hue (brand pink), dim → bright → near-white at the peak.
  var HEAT = [[0, [72, 6, 52, 0]], [0.06, [72, 6, 52, 0]], [0.18, [110, 8, 78, 0.55]], [0.45, [190, 10, 130, 0.85]], [0.75, [241, 7, 163, 0.95]], [1, [255, 196, 232, 1]]];
  function heatColor(t) {
    t = Math.max(0, Math.min(1, t || 0));
    for (var i = 1; i < HEAT.length; i++) {
      if (t <= HEAT[i][0]) {
        var a = HEAT[i - 1], b = HEAT[i], k = (t - a[0]) / (b[0] - a[0]);
        var c = a[1].map(function (v, j) { return v + (b[1][j] - v) * k; });
        return 'rgba(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ',' + c[3].toFixed(3) + ')';
      }
    }
    return 'rgb(255,196,232)';
  }
  function legendGradient() {
    return 'linear-gradient(90deg,' + [0.05, 0.25, 0.5, 0.75, 1].map(heatColor).join(',') + ')';
  }

  function makeGlobe(id) {
    if (id in globes) return globes[id];
    if (!window.Globe) return null;
    var el = document.getElementById(id);
    var g;
    try {
      try { g = Globe({ animateIn: true })(el); } catch (e) { g = new Globe(el, { animateIn: true }); }
    } catch (e) {
      // No WebGL (old device / disabled GPU): keep the rest of the page working.
      clear(el).appendChild(h('p', { class: 'empty', style: 'padding:20px' }, 'The 3D globe needs WebGL, which this browser has turned off. The areas table still works.'));
      globes[id] = null;
      return null;
    }
    g.__dots = 'rgba(166, 140, 255, .34)';
    g.backgroundColor('rgba(0,0,0,0)')
      .showAtmosphere(true).atmosphereColor('#8C5CF5').atmosphereAltitude(0.2)
      .hexPolygonResolution(3).hexPolygonMargin(0.4).hexPolygonUseDots(true).hexPolygonAltitude(0.004)
      .hexPolygonColor(function (f) { return isEgypt(f) ? '#F107A3' : g.__dots; })
      .hexPolygonLabel(function (f) { return tip([f.properties && (f.properties.ADMIN || f.properties.NAME)]); })
      // columns (and live points)
      .pointLat('lat').pointLng('lon').pointColor(function (d) { return d._c || C.visitors; })
      .pointRadius(function (d) { return d._r; }).pointAltitude(function (d) { return d._alt; })
      .pointsMerge(false).pointsTransitionDuration(700)
      .pointLabel(function (d) { return d._tip ? tip(d._tip) : areaTip(d); })
      .onPointClick(function (d) { flyTo(g, d.lat, d.lon, 0.35); })
      // hexagons
      .hexBinPointLat('lat').hexBinPointLng('lon').hexBinResolution(4).hexMargin(0.18).hexBinMerge(false)
      .hexTransitionDuration(700)
      .onHexClick(function (d) { flyTo(g, d.points[0].lat, d.points[0].lon, 0.35); })
      // labels
      .labelLat('lat').labelLng('lon').labelText(function (d) { return d._label; })
      .labelColor(function () { return 'rgba(255,255,255,.92)'; }).labelDotRadius(0.28).labelSize(function (d) { return d._size || 0.55; })
      .labelAltitude(0.015).labelResolution(2).labelIncludeDot(true)
      .labelLabel(function (d) { return areaTip(d); })
      // country outlines (used instead of the dot pattern when zoomed in close)
      .polygonCapColor(function () { return 'rgba(0,0,0,0)'; }).polygonSideColor(function () { return 'rgba(0,0,0,0)'; })
      .polygonStrokeColor(function (f) { return isEgypt(f) ? 'rgba(241, 7, 163, .85)' : 'rgba(166, 140, 255, .4)'; })
      .polygonAltitude(0.0015).polygonsTransitionDuration(0)
      // live
      .ringLat('lat').ringLng('lon')
      .ringColor(function () { return function (t) { return 'rgba(61, 220, 151, ' + (1 - t) + ')'; }; })
      .ringMaxRadius(3).ringPropagationSpeed(1.8).ringRepeatPeriod(1000)
      // invite arcs
      .arcStartLat('from_lat').arcStartLng('from_lon').arcEndLat('to_lat').arcEndLng('to_lon')
      .arcColor(function () { return ['rgba(140, 92, 245, .95)', 'rgba(241, 7, 163, .95)']; })
      .arcStroke(function (d) { return 0.35 + Math.sqrt(d.invites) * 0.25; })
      .arcDashLength(0.45).arcDashGap(0.25).arcDashAnimateTime(2200).arcAltitudeAutoScale(0.45)
      .arcLabel(function (d) { return tip([d.from_city + ' → ' + d.to_city, fmt.n(d.invites) + ' joined through an invite']); });

    var mat = g.globeMaterial();
    if (mat && mat.color) { mat.color.set('#0b0b0f'); if (mat.emissive) mat.emissive.set('#140a24'); mat.shininess = 0; }
    var ctl = g.controls();
    ctl.autoRotate = true; ctl.autoRotateSpeed = 0.35; ctl.enableDamping = true;
    ctl.minDistance = 101.2; ctl.maxDistance = 520; ctl.zoomSpeed = 0.8;
    el.addEventListener('pointerdown', function () { ctl.autoRotate = false; });

    var size = function () { g.width(el.clientWidth).height(el.clientHeight); };
    size();
    if (window.ResizeObserver) new ResizeObserver(size).observe(el);
    g.pointOfView(id === 'map' ? { lat: 28.6, lng: 31.0, altitude: 0.95 } : { lat: 27.5, lng: 30.8, altitude: 1.15 }, 0);
    loadCountries().then(function (f) { g.__countries = f; g.hexPolygonsData(f); });

    // Zoom-dependent detail (heat smoothing, hexagon size, labels) is applied after the camera settles.
    var zt;
    g.__alt = id === 'map' ? 0.95 : 1.15;
    // Watch the camera height (covers scroll, pinch and animated fly-tos, which don't fire control events).
    setInterval(function () {
      if (!el.offsetParent) return; // tab hidden
      var alt = g.pointOfView().altitude;
      if (Math.abs(alt - g.__alt) / g.__alt < 0.04) return;
      g.__alt = alt;
      clearTimeout(zt);
      zt = setTimeout(function () { if (g.__onZoom) g.__onZoom(g.__alt); }, 200);
    }, 300);

    globes[id] = g;
    return g;
  }
  // Hexagon size follows the zoom: H3 res 3 ≈ 60 km … res 6 ≈ 3 km across.
  function hexResFor(alt) { return alt > 1.4 ? 3 : alt > 0.6 ? 4 : alt > 0.25 ? 5 : 6; }
  function flyTo(g, lat, lng, altitude) { if (g) g.pointOfView({ lat: lat, lng: lng, altitude: altitude }, 1200); }

  function areaTip(d) {
    if (!d || d.visitors == null) return '';
    return tip([d.city + (d.country && d.country !== 'Egypt' ? ', ' + d.country : ''),
      fmt.n(d.visitors) + ' visitors · ' + fmt.n(d.sessions || 0) + ' visits',
      fmt.n(d.signups) + ' signed up · ' + fmt.pct(d.signups, d.visitors) + ' conversion']);
  }

  var liveTimer;
  loaders.live = async function () {
    clearInterval(liveTimer);
    await drawLive();
    liveTimer = setInterval(function () { if (current === 'live') drawLive().catch(oops); else clearInterval(liveTimer); }, 10000);
  };
  async function drawLive() {
    var r = await sb.rpc('admin_live');
    if (r.error) throw r.error;
    var sessions = r.data.sessions || [];
    setLive(sessions.length);
    var tb = clear($('#live-table tbody'));
    if (!sessions.length) tb.appendChild(h('tr', null, h('td', { colspan: 9, class: 'empty' }, 'Nobody on the site right now.')));
    sessions.forEach(function (s) {
      tb.appendChild(h('tr', null,
        h('td', null, where(s)),
        h('td', null, (s.device || '') + ' · ' + (s.os || '')),
        h('td', null, MODE[s.mode] || '–'),
        h('td', null, s.lang === 'ar' ? 'Arabic' : 'English'),
        h('td', null, fmt.dur((Date.now() - new Date(s.started_at)) / 1000)),
        h('td', { class: 'num' }, fmt.n(s.pageviews)),
        h('td', null, EVENT_LABEL[s.last_event] || s.last_event || '–'),
        h('td', null, sourceOf(s) + (s.ref_code ? ' · invite ' + s.ref_code : '')),
        h('td', null, s.signed_up ? h('span', { class: 'chip ok' }, 'Signed up') : s.returning ? h('span', { class: 'chip' }, 'Returning') : h('span', { class: 'chip' }, 'New'))
      ));
    });
    var feed = clear($('#feed'));
    (r.data.recent || []).forEach(function (e) { feed.appendChild(feedItem(e)); });

    var lg = makeGlobe('live-map');
    if (lg) {
      var here = sessions.filter(function (s) { return s.lat != null; });
      lg.labelsData([]);
      lg.ringsData(here);
      lg.pointsData(here.map(function (s) {
        return { lat: s.lat, lon: s.lon, _alt: 0.04, _r: 0.45, _c: '#3DDC97',
          _tip: [where(s), (s.device || '') + ' · ' + (s.browser || ''), (MODE[s.mode] || '') + ' · on site ' + fmt.dur((Date.now() - new Date(s.started_at)) / 1000)] };
      }));
    }
  }
  function feedItem(e) {
    return h('li', null, h('time', null, fmt.time(e.created_at)),
      h('span', null, h('span', { class: 'ev' }, EVENT_LABEL[e.name] || e.name), ' ',
        h('span', { class: 'det' }, [describe(e.name, e.props), e.city, e.device].filter(Boolean).join(' · '))));
  }

  /* ------------------------------------------------------------------
     Map
     ------------------------------------------------------------------ */
  var geo = { pts: [], live: [], arcs: [] };
  var mapState = { mode: 'hex', metric: 'visitors' };
  function metricOf(d) { return mapState.metric === 'signups' ? d.signups : d.visitors; }

  function drawGlobe() {
    var g = globes.map;
    if (!g) return;
    var pts = geo.pts.filter(function (p) { return metricOf(p) > 0; });
    var max = Math.max.apply(null, pts.map(metricOf).concat([1]));
    var mode = mapState.mode;
    var showArcs = $('#layer-arcs').checked, showLive = $('#layer-live').checked, showLabels = $('#layer-labels').checked;

    // Dim the country dots when the data layer should stand out.
    var dotC = mode === 'columns' ? 'rgba(166, 140, 255, .34)' : 'rgba(166, 140, 255, .16)';
    g.hexPolygonColor(function (f) { return isEgypt(f) ? (mode === 'columns' ? '#F107A3' : 'rgba(241, 7, 163, .45)') : dotC; });

    // Heat map
    var alt = g.__alt || 0.95;
    var close = alt < 0.45;
    var hf = Math.min(1, alt / 0.9); // keep 3D heights below the camera when zoomed in
    if (g.__countries && close !== g.__outlines) {
      g.__outlines = close;
      g.hexPolygonsData(close ? [] : g.__countries);
      g.polygonsData(close ? g.__countries : []);
    }

    // Hexagons (3D bins; height and colour = total in the bin)
    var bins = {};
    pts.forEach(function (p) { var k = Math.round(p.lat * 4) + ',' + Math.round(p.lon * 4); bins[k] = (bins[k] || 0) + metricOf(p); });
    var maxBin = Math.max.apply(null, Object.keys(bins).map(function (k) { return bins[k]; }).concat([1]));
    g.__res = hexResFor(alt);
    g.hexBinResolution(g.__res).hexBinPointWeight(function (d) { return metricOf(d); })
      .hexAltitude(function (d) { return (0.008 + 0.3 * Math.sqrt(d.sumWeight / maxBin)) * hf; })
      .hexTopColor(function (d) { return heatColor(0.25 + 0.75 * Math.sqrt(d.sumWeight / maxBin)); })
      .hexSideColor(function (d) { return heatColor(0.15 + 0.6 * Math.sqrt(d.sumWeight / maxBin)); })
      .hexLabel(function (d) {
        var v = d.points.reduce(function (a, p) { return a + p.visitors; }, 0), s = d.points.reduce(function (a, p) { return a + p.signups; }, 0);
        var names = d.points.map(function (p) { return p.city; }).filter(function (x, i, arr) { return arr.indexOf(x) === i; }).slice(0, 4).join(', ');
        return tip([names, fmt.n(v) + ' visitors', fmt.n(s) + ' signed up · ' + fmt.pct(s, v) + ' conversion']);
      });
    g.hexBinPointsData(mode === 'hex' ? pts : []);

    // Columns
    var cols = pts.map(function (p) {
      return Object.assign({}, p, { _alt: (0.012 + 0.38 * Math.sqrt(metricOf(p) / max)) * hf, _r: (0.22 + 0.45 * Math.sqrt(metricOf(p) / max)) * Math.max(0.15, hf),
        _c: mapState.metric === 'signups' ? C.work : C.visitors });
    });

    // Live visitors: rings + small green points
    var live = showLive ? geo.live.filter(function (s) { return s.lat != null; }) : [];
    var livePts = live.map(function (s) {
      return { lat: s.lat, lon: s.lon, _alt: 0.03 * hf, _r: 0.32 * Math.max(0.12, hf), _c: '#3DDC97',
        _tip: [where(s), (s.device || '') + ' · ' + (s.browser || ''), (MODE[s.mode] || '') + ' · on site ' + fmt.dur((Date.now() - new Date(s.started_at)) / 1000)] };
    });
    g.ringMaxRadius(3 * Math.max(0.1, hf)).ringsData(live);
    g.pointsData((mode === 'columns' ? cols : []).concat(livePts));

    // Labels for the top areas
    // Labels shrink as you zoom in (sizes are in degrees) and more areas get one.
    var labelSize = Math.max(0.03, Math.min(0.7, alt * 0.55));
    var topN = alt > 1 ? 5 : alt > 0.45 ? 9 : alt > 0.2 ? 16 : 40;
    // Greedy de-overlap: the busiest area in a spot keeps its label.
    var sep = labelSize * 4.5, top = [];
    pts.slice().sort(function (a, b) { return metricOf(b) - metricOf(a); }).forEach(function (p) {
      if (top.length >= topN) return;
      var clash = top.some(function (q) { return Math.abs(q.lat - p.lat) < sep * 0.5 && Math.abs(q.lon - p.lon) < sep * 1.6; });
      if (!clash) top.push(Object.assign({}, p, { _label: p.city + ' ' + fmt.n(metricOf(p)), _size: labelSize * (top.length < 3 ? 1.1 : 0.9) }));
    });
    g.labelDotRadius(labelSize * 0.45).labelAltitude(mode === 'columns' ? 0.02 : 0.012);
    g.labelsData(showLabels ? top : []);

    // Invite arcs (different places only; same-city invites are listed in the side panel)
    g.arcStroke(function (d) { return (0.35 + Math.sqrt(d.invites) * 0.25) * Math.max(0.08, hf); });
    g.arcsData(showArcs ? geo.arcs.filter(function (a) { return a.from_lat !== a.to_lat || a.from_lon !== a.to_lon; }) : []);

    g.__close = alt < 0.7;
    g.__lastLabelAlt = alt;

    // Legend
    var lg = $('#globe-legend');
    lg.hidden = mode === 'columns';
    $('#legend-title').textContent = mapState.metric === 'signups' ? 'Sign-ups' : 'Visitors';
    $('#legend-bar').style.background = legendGradient();
    $('#legend-max').textContent = fmt.n(mode === 'hex' ? maxBin : max);
  }

  function segInit(id, key) {
    $$('#' + id + ' button').forEach(function (b) {
      b.addEventListener('click', function () {
        $$('#' + id + ' button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
        mapState[key] = b.getAttribute('data-v');
        drawGlobe();
      });
    });
  }
  function onMapZoom(alt) {
    var g = globes.map;
    if (!g) return;
    if (hexResFor(alt) !== g.__res || (alt < 0.7) !== g.__close || g.__lastLabelAlt == null || Math.abs(Math.log(alt / g.__lastLabelAlt)) > 0.35) {
      drawGlobe();
    }
  }
  segInit('map-mode', 'mode');
  segInit('map-metric', 'metric');
  ['arcs', 'live', 'labels'].forEach(function (n) { $('#layer-' + n).addEventListener('change', drawGlobe); });
  $$('[data-fly]').forEach(function (b) {
    b.addEventListener('click', function () {
      var v = b.getAttribute('data-fly').split(',').map(Number);
      flyTo(globes.map, v[0], v[1], v[2]);
    });
  });

  loaders.map = async function () {
    var r = range();
    var res = await Promise.all([
      sb.rpc('admin_geo', { p_from: r.from, p_to: r.to }),
      sb.rpc('admin_live'),
      sb.rpc('admin_invite_arcs', { p_from: r.from, p_to: r.to })
    ]);
    if (res[0].error) throw res[0].error;
    var live = (res[1].data && res[1].data.sessions) || [];
    setLive(live.length);

    // Merge rows for the same place (the query groups by rounded coordinates + city).
    var byPlace = {};
    (res[0].data || []).forEach(function (p) {
      var k = p.lat + ',' + p.lon;
      if (!byPlace[k]) byPlace[k] = Object.assign({}, p);
      else { ['visitors', 'sessions', 'signups', 'live'].forEach(function (f) { byPlace[k][f] += p[f]; }); }
    });
    geo = { pts: Object.keys(byPlace).map(function (k) { return byPlace[k]; }), live: live, arcs: (res[2] && res[2].data) || [] };
    var mg = makeGlobe('map');
    if (mg) mg.__onZoom = onMapZoom;
    drawGlobe();
    renderGeoSide();
  };

  function renderGeoSide() {
    var pts = geo.pts;
    var byCity = {};
    pts.forEach(function (p) {
      var k = p.city + '|' + (p.country || '');
      byCity[k] = byCity[k] || { city: p.city, country: p.country, visitors: 0, signups: 0, sessions: 0, lat: p.lat, lon: p.lon };
      byCity[k].visitors += p.visitors; byCity[k].signups += p.signups; byCity[k].sessions += p.sessions;
    });
    var rows = Object.keys(byCity).map(function (k) { return byCity[k]; }).sort(function (a, b) { return b.visitors - a.visitors; });
    var total = rows.reduce(function (a, c) { return a + c.visitors; }, 0);
    var countries = {}; rows.forEach(function (c) { if (c.country) countries[c.country] = 1; });

    var st = clear($('#geo-stats'));
    var stat = function (label, value) { st.appendChild(h('div', { class: 'gstat' }, h('b', null, value), h('span', null, label))); };
    stat('countries', fmt.n(Object.keys(countries).length));
    stat('cities', fmt.n(rows.length));
    stat(rows[0] ? 'in ' + rows[0].city : 'top area', rows[0] ? fmt.pct(rows[0].visitors, total) : '–');

    var tb = clear($('#geo-table tbody'));
    if (!rows.length) tb.appendChild(h('tr', null, h('td', { colspan: 4, class: 'empty' }, 'No located visits in this range yet.')));
    var maxV = rows[0] ? rows[0].visitors : 1;
    rows.forEach(function (c) {
      tb.appendChild(h('tr', { style: 'cursor:pointer', title: 'Fly to ' + c.city, onclick: function () { flyTo(globes.map, c.lat, c.lon, 0.3); } },
        h('td', null, h('div', { class: 'area-name' }, c.city + (c.country && c.country !== 'Egypt' ? ', ' + c.country : '')),
          h('div', { class: 'area-bar' }, h('i', { style: 'width:' + (c.visitors / maxV * 100) + '%' }))),
        h('td', { class: 'num' }, fmt.n(c.visitors)),
        h('td', { class: 'num' }, fmt.n(c.signups)),
        h('td', { class: 'num muted' }, fmt.pct(c.signups, c.visitors))));
    });

    var inv = clear($('#geo-invites'));
    var arcs = geo.arcs.slice().sort(function (a, b) { return b.invites - a.invites; });
    if (!arcs.length) inv.appendChild(h('li', { class: 'empty' }, 'No invites with a known location yet.'));
    arcs.slice(0, 12).forEach(function (a) {
      var same = a.from_lat === a.to_lat && a.from_lon === a.to_lon;
      inv.appendChild(h('li', { onclick: function () { flyTo(globes.map, a.to_lat, a.to_lon, same ? 0.3 : 0.9); } },
        h('span', null, same ? 'Within ' + a.from_city : a.from_city + ' → ' + a.to_city),
        h('b', null, fmt.n(a.invites))));
    });
  }

  /* ------------------------------------------------------------------
     Sign-ups (full edit)
     ------------------------------------------------------------------ */
  var signups = [];
  async function fetchSignups() {
    var res = await sb.from('signups').select('*').order('created_at', { ascending: false }).limit(10000);
    if (res.error) throw res.error;
    signups = res.data || [];
    return signups;
  }
  function refCounts() {
    var seen = {}, counts = {};
    signups.forEach(function (s) {
      if (!s.referred_by) return;
      var k = s.referred_by + '|' + s.phone;
      if (seen[k]) return; seen[k] = 1;
      counts[s.referred_by] = (counts[s.referred_by] || 0) + 1;
    });
    return counts;
  }
  var byCode = function () { var m = {}; signups.forEach(function (s) { m[s.ref_code] = s; }); return m; };
  var who = function (s) { return s ? (s.type === 'employer' ? (s.company || s.name) : s.name) : ''; };
  var statusLabel = { new: 'New', contacted: 'Contacted', onboarded: 'Onboarded', not_a_fit: 'Not a fit' };

  loaders.signups = async function () { await fetchSignups(); renderSignups(); };
  function filteredSignups() {
    var q = $('#su-search').value.trim().toLowerCase();
    var t = $('#su-type').value, st = $('#su-status').value, pro = $('#su-pro').value;
    return signups.filter(function (s) {
      if (t && s.type !== t) return false;
      if (st && s.status !== st) return false;
      if (pro === 'yes' && !s.pro_unlocked_at) return false;
      if (pro === 'no' && s.pro_unlocked_at) return false;
      if (!q) return true;
      return [s.name, s.company, s.phone, s.email, s.ref_code, s.city, s.role, s.hiring_for, s.notes].join(' ').toLowerCase().indexOf(q) > -1;
    });
  }
  function renderSignups() {
    var counts = refCounts(), codes = byCode();
    var rows = filteredSignups();
    $('#su-count').textContent = fmt.n(rows.length) + ' of ' + fmt.n(signups.length);
    var tb = clear($('#su-table tbody'));
    if (!rows.length) tb.appendChild(h('tr', null, h('td', { colspan: 11, class: 'empty' }, signups.length ? 'No matches.' : 'No sign-ups yet.')));
    rows.forEach(function (s) {
      var emp = s.type === 'employer';
      tb.appendChild(h('tr', { onclick: function () { openEditor(s); } },
        h('td', { title: fmt.exact(s.created_at) }, fmt.exact(s.created_at)),
        h('td', null, h('span', { class: 'chip ' + (emp ? 'hire' : 'work') }, emp ? 'Company' : 'Job seeker')),
        h('td', null, emp ? h('span', null, h('b', null, s.company || ''), ' · ', s.name) : s.name),
        h('td', { class: 'mono' }, s.phone),
        h('td', null, s.email || ''),
        h('td', null, s.city || ''),
        h('td', null, emp ? (s.hiring_for || '') + (s.volume ? ' · ' + s.volume + '/mo' : '') : (s.role || '') + (s.employed ? ' · employed' : '')),
        h('td', { class: 'num' }, fmt.n(counts[s.ref_code] || 0)),
        h('td', null, s.referred_by ? (who(codes[s.referred_by]) || s.referred_by) : ''),
        h('td', null, s.pro_unlocked_at ? h('span', { class: 'chip pro' }, 'PRO') : ''),
        h('td', null, h('span', { class: 'chip s-' + s.status }, statusLabel[s.status] || s.status))
      ));
    });
  }
  ['#su-search', '#su-type', '#su-status', '#su-pro'].forEach(function (id) { $(id).addEventListener('input', renderSignups); });
  $('#su-export').addEventListener('click', function () {
    var counts = refCounts();
    csv(filteredSignups().map(function (s) { return Object.assign({}, s, { referrals: counts[s.ref_code] || 0 }); }),
      ['created_at', 'type', 'status', 'name', 'company', 'phone', 'email', 'city', 'role', 'employed', 'hiring_for', 'volume', 'company_size', 'lang', 'ref_code', 'referrals', 'referred_by', 'pro_unlocked_at', 'utm_source', 'utm_campaign', 'notes'], 'wantd-signups');
  });

  // Editor
  function fillSelect(sel, list) { clear(sel); list.forEach(function (x) { sel.appendChild(h('option', { value: x }, x)); }); }
  fillSelect($('#ed-city'), CITIES); fillSelect($('#ed-role'), ROLES); fillSelect($('#ed-hiring'), ROLES);
  var editing = null;
  var ed = $('#editor');
  function syncTypeFields() {
    var emp = $('#ed-type').value === 'employer';
    $$('.emp', ed).forEach(function (el) { el.hidden = !emp; });
    $$('.cand', ed).forEach(function (el) { el.hidden = emp; });
  }
  $('#ed-type').addEventListener('change', syncTypeFields);

  function openEditor(s) {
    editing = s || null;
    s = s || { type: 'candidate', status: 'new', lang: 'en', city: 'Cairo', role: ROLES[0], hiring_for: ROLES[0], volume: '1–2', company_size: '1–10' };
    $('#ed-title').textContent = editing ? 'Edit ' + (who(s) || 'sign-up') : 'Add sign-up';
    var set = function (id, v) { $(id).value = v == null ? '' : v; };
    set('#ed-type', s.type); set('#ed-status', s.status || 'new'); set('#ed-company', s.company);
    set('#ed-name', s.name); set('#ed-phone', s.phone); set('#ed-email', s.email);
    set('#ed-city', s.city || 'Cairo'); set('#ed-lang', s.lang || 'en'); set('#ed-role', s.role || ROLES[0]);
    set('#ed-employed', String(!!s.employed)); set('#ed-hiring', s.hiring_for || ROLES[0]);
    set('#ed-volume', s.volume || '1–2'); set('#ed-size', s.company_size || '1–10');
    set('#ed-ref', s.ref_code); set('#ed-by', s.referred_by); set('#ed-notes', s.notes);
    $('#ed-pro').checked = !!s.pro_unlocked_at;
    $('#ed-error').hidden = true;
    syncTypeFields();

    var meta = clear($('#ed-meta'));
    var row = function (k, v) { if (v == null || v === '') return; meta.appendChild(h('dt', null, k)); meta.appendChild(h('dd', null, v)); };
    if (editing) {
      var counts = refCounts();
      var refs = signups.filter(function (x) { return x.referred_by === s.ref_code; });
      row('Joined', fmt.exact(s.created_at) + ' (Cairo time)');
      row('Invites', fmt.n(counts[s.ref_code] || 0) + ' of ' + GOAL + (refs.length ? ': ' + refs.map(who).join(', ') : ''));
      row('Pro unlocked', s.pro_unlocked_at ? fmt.dt(s.pro_unlocked_at) : '');
      row('Invite link', SITE + '?ref=' + s.ref_code);
      row('Private progress link', SITE + '?me=' + s.me_token);
      row('Source', [s.utm_source, s.utm_medium, s.utm_campaign].filter(Boolean).join(' / ') || (s.referrer || 'Direct'));
      if (s.visitor_id) {
        meta.appendChild(h('dt', null, 'Visitor'));
        meta.appendChild(h('dd', null, h('button', { class: 'link', type: 'button', onclick: function () { openVisitor(s.visitor_id); } }, 'Open their site activity →')));
      }
      row('ID', s.id);
    }
    $('#ed-delete').hidden = !editing;
    $('#ed-resend').hidden = !editing || !s.email;
    $('#ed-wa').hidden = !editing;
    if (editing) $('#ed-wa').href = 'https://wa.me/20' + String(s.phone).replace(/^0/, '');
    ed.showModal();
  }
  $('#su-add').addEventListener('click', function () { openEditor(null); });
  // Enter in a field shouldn't close the drawer without saving; only ✕ does.
  $('#ed-form').addEventListener('submit', function (ev) {
    if (!ev.submitter || ev.submitter.value !== 'cancel') { ev.preventDefault(); $('#ed-save').click(); }
  });

  function edFail(msg) { var e = $('#ed-error'); e.textContent = msg; e.hidden = false; }
  $('#ed-save').addEventListener('click', async function () {
    var v = function (id) { return $(id).value.trim(); };
    var type = v('#ed-type');
    var patch = {
      type: type, status: v('#ed-status'), name: v('#ed-name'), phone: v('#ed-phone').replace(/\s/g, ''),
      email: v('#ed-email').toLowerCase() || null, city: v('#ed-city'), lang: v('#ed-lang'),
      company: v('#ed-company') || null, role: v('#ed-role') || null, employed: v('#ed-employed') === 'true',
      hiring_for: v('#ed-hiring') || null, volume: v('#ed-volume') || null, company_size: v('#ed-size') || null,
      ref_code: (v('#ed-ref') || '').toUpperCase() || newCode(),
      referred_by: (v('#ed-by') || '').toUpperCase() || null,
      notes: v('#ed-notes') || null
    };
    if (patch.name.length < 2) return edFail('Name needs at least 2 characters.');
    if (!/^01[0125]\d{8}$/.test(patch.phone)) return edFail('Phone must be an Egyptian mobile like 01012345678.');
    if (type === 'employer' && !patch.company) return edFail('Add the company name.');
    if (patch.referred_by && patch.referred_by === patch.ref_code) return edFail('Someone can’t invite themselves.');
    var pro = $('#ed-pro').checked;
    patch.pro_unlocked_at = pro ? ((editing && editing.pro_unlocked_at) || new Date().toISOString()) : null;

    var btn = this; btn.disabled = true;
    var res = editing
      ? await sb.from('signups').update(patch).eq('id', editing.id)
      : await sb.from('signups').insert(Object.assign(patch, { me_token: newToken() }));
    btn.disabled = false;
    if (res.error) return edFail(res.error.code === '23505' ? 'That phone number (for this type) or invite code is already used.' : res.error.message);
    ed.close();
    toast(editing ? 'Saved' : 'Added');
    reload();
  });
  $('#ed-delete').addEventListener('click', async function () {
    if (!editing || !confirm('Delete ' + who(editing) + '? This can’t be undone.')) return;
    var res = await sb.from('signups').delete().eq('id', editing.id);
    if (res.error) return edFail(res.error.message);
    ed.close(); toast('Deleted'); reload();
  });
  $('#ed-resend').addEventListener('click', async function () {
    if (!editing || !editing.email) return;
    try {
      await fetch(FN_URL + '?action=resend', { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ email: editing.email, lang: editing.lang || 'en' }) });
      toast('Invite email sent (max once per 10 minutes)');
    } catch (e) { oops(e); }
  });

  /* ------------------------------------------------------------------
     Referrals
     ------------------------------------------------------------------ */
  loaders.referrals = async function () {
    await fetchSignups();
    var counts = refCounts(), codes = byCode();
    var referred = signups.filter(function (s) { return s.referred_by && codes[s.referred_by]; });
    var people = Object.keys(counts).filter(function (c) { return codes[c]; }).map(function (c) { return { s: codes[c], n: counts[c] }; })
      .sort(function (a, b) { return b.n - a.n; });
    var k = clear($('#ref-kpis'));
    k.appendChild(kpi('Joined via an invite', fmt.n(referred.length), fmt.pct(referred.length, signups.length) + ' of all sign-ups', true));
    k.appendChild(kpi('People who invited someone', fmt.n(people.length)));
    k.appendChild(kpi('Pro unlocked', fmt.n(signups.filter(function (s) { return s.pro_unlocked_at; }).length)));
    k.appendChild(kpi('Close to Pro', fmt.n(people.filter(function (p) { return p.n >= 3 && p.n < GOAL; }).length), '3–4 invites'));
    k.appendChild(kpi('Top inviter', people[0] ? who(people[0].s) : '–', people[0] ? fmt.n(people[0].n) + ' sign-ups' : ''));

    var tb = clear($('#ref-table tbody'));
    if (!people.length) tb.appendChild(h('tr', null, h('td', { colspan: 8, class: 'empty' }, 'Nobody has joined through an invite link yet.')));
    people.forEach(function (p, i) {
      var s = p.s, emp = s.type === 'employer';
      var refs = signups.filter(function (x) { return x.referred_by === s.ref_code; });
      var dots = h('span', { class: 'progress', title: p.n + ' of ' + GOAL }); for (var d = 0; d < GOAL; d++) dots.appendChild(h('i', { class: d < p.n ? 'on' : '' }));
      var names = refs.slice(0, 4).map(who).join(', ') + (refs.length > 4 ? ' +' + (refs.length - 4) : '');
      var proBtn = h('button', {
        class: 'btn ghost', type: 'button', onclick: async function (ev) {
          ev.stopPropagation();
          var r = await sb.from('signups').update({ pro_unlocked_at: s.pro_unlocked_at ? null : new Date().toISOString() }).eq('id', s.id);
          if (r.error) return oops(r.error);
          toast(s.pro_unlocked_at ? 'Pro removed' : 'Pro unlocked'); reload();
        }
      }, s.pro_unlocked_at ? 'Remove Pro' : 'Give Pro');
      tb.appendChild(h('tr', null,
        h('td', null, String(i + 1)),
        h('td', null, h('button', { class: 'link', type: 'button', onclick: function () { openEditor(s); } }, who(s))),
        h('td', null, h('span', { class: 'chip ' + (emp ? 'hire' : 'work') }, emp ? 'Company' : 'Job seeker')),
        h('td', { class: 'mono' }, s.ref_code),
        h('td', null, dots, ' ', h('b', null, String(p.n))),
        h('td', { title: refs.map(who).join(', ') }, names),
        h('td', null, s.pro_unlocked_at ? h('span', { class: 'chip pro' }, 'PRO') : ''),
        h('td', null, proBtn)
      ));
    });
  };

  /* ------------------------------------------------------------------
     Visitors
     ------------------------------------------------------------------ */
  var visitors = [];
  loaders.visitors = async function () {
    var r = range();
    var res = await Promise.all([
      sb.from('visitors').select('*, sessions(count)').gte('last_seen', r.from).order('last_seen', { ascending: false }).limit(2000),
      signups.length ? Promise.resolve() : fetchSignups()
    ]);
    if (res[0].error) throw res[0].error;
    visitors = res[0].data || [];
    renderVisitors();
  };
  function visits(v) { return (v.sessions && v.sessions[0] && v.sessions[0].count) || 0; }
  function filteredVisitors() {
    var q = $('#vi-search').value.trim().toLowerCase(), f = $('#vi-filter').value;
    return visitors.filter(function (v) {
      if (f === 'signed' && !v.signup_id) return false;
      if (f === 'not' && v.signup_id) return false;
      if (f === 'returning' && visits(v) < 2) return false;
      if (!q) return true;
      return [v.city, v.region, v.country, v.device, v.os, v.browser, v.first_utm_source, v.first_utm_campaign, v.first_referrer].join(' ').toLowerCase().indexOf(q) > -1;
    });
  }
  function renderVisitors() {
    var rows = filteredVisitors();
    var ids = {}; signups.forEach(function (s) { ids[s.id] = s; });
    $('#vi-count').textContent = fmt.n(rows.length) + ' visitors';
    var tb = clear($('#vi-table tbody'));
    if (!rows.length) tb.appendChild(h('tr', null, h('td', { colspan: 9, class: 'empty' }, 'No visitors in this range.')));
    rows.slice(0, 1000).forEach(function (v) {
      var s = v.signup_id && ids[v.signup_id];
      tb.appendChild(h('tr', { onclick: function () { openVisitor(v.id); } },
        h('td', { title: fmt.exact(v.last_seen) }, fmt.ago(v.last_seen)), h('td', null, fmt.exact(v.first_seen)), h('td', null, where(v)),
        h('td', null, (v.device || '') + ' · ' + (v.os || '')), h('td', null, v.browser || ''), h('td', null, v.lang === 'ar' ? 'Arabic' : 'English'),
        h('td', { class: 'num' }, fmt.n(visits(v))), h('td', null, sourceOf(v)),
        h('td', null, s ? h('span', { class: 'chip ok' }, who(s)) : v.signup_id ? h('span', { class: 'chip ok' }, 'Yes') : '')
      ));
    });
  }
  ['#vi-search', '#vi-filter'].forEach(function (id) { $(id).addEventListener('input', renderVisitors); });
  $('#vi-export').addEventListener('click', function () {
    csv(filteredVisitors().map(function (v) { return Object.assign({}, v, { visits: visits(v), sessions: undefined }); }),
      ['id', 'first_seen', 'last_seen', 'visits', 'city', 'region', 'country', 'device', 'os', 'browser', 'lang', 'first_utm_source', 'first_utm_campaign', 'first_referrer', 'signup_id'], 'wantd-visitors');
  });

  var vd = $('#visitor'), viewingVisitor = null;
  $$('[data-close]', vd).forEach(function (b) { b.addEventListener('click', function () { vd.close(); }); });
  async function openVisitor(id) {
    viewingVisitor = id;
    if (ed.open) ed.close();
    var res = await Promise.all([
      sb.from('visitors').select('*, sessions(count)').eq('id', id).maybeSingle(),
      sb.from('events').select('created_at, name, props, sessions(city, device)').eq('visitor_id', id).order('created_at', { ascending: false }).limit(400)
    ]);
    if (res[0].error) return oops(res[0].error);
    var v = res[0].data;
    var meta = clear($('#vi-meta'));
    var row = function (k, val) { if (val == null || val === '') return; meta.appendChild(h('dt', null, k)); meta.appendChild(h('dd', null, val)); };
    if (!v) { row('Visitor', 'Not found (maybe deleted).'); }
    else {
      row('Location', where(v) + (v.region ? ' (' + v.region + ')' : ''));
      row('Device', [v.device, v.os, v.browser].filter(Boolean).join(' · '));
      row('Language', v.lang === 'ar' ? 'Arabic' : 'English');
      row('First seen', fmt.exact(v.first_seen));
      row('Last seen', fmt.exact(v.last_seen) + ' (' + fmt.ago(v.last_seen) + ')');
      row('Visits', fmt.n(visits(v)));
      row('First source', sourceOf(v) + (v.first_utm_campaign ? ' / ' + v.first_utm_campaign : ''));
      var s = signups.filter(function (x) { return x.id === v.signup_id; })[0];
      if (s) { meta.appendChild(h('dt', null, 'Signed up as')); meta.appendChild(h('dd', null, h('button', { class: 'link', type: 'button', onclick: function () { vd.close(); openEditor(s); } }, who(s) + ' →'))); }
      row('ID', v.id);
    }
    var feed = clear($('#vi-feed'));
    (res[1].data || []).forEach(function (e) {
      feed.appendChild(h('li', null, h('time', null, fmt.exact(e.created_at)),
        h('span', null, h('span', { class: 'ev' }, EVENT_LABEL[e.name] || e.name), ' ', h('span', { class: 'det' }, describe(e.name, e.props)))));
    });
    if (!feed.firstChild) feed.appendChild(h('li', { class: 'empty' }, 'No activity recorded.'));
    vd.showModal();
  }
  $('#vi-delete').addEventListener('click', async function () {
    if (!viewingVisitor || !confirm('Delete this visitor and all their analytics? Their sign-up (if any) is kept.')) return;
    var r = await sb.from('visitors').delete().eq('id', viewingVisitor);
    if (r.error) return oops(r.error);
    vd.close(); toast('Visitor deleted'); reload();
  });

  /* ------------------------------------------------------------------
     Activity
     ------------------------------------------------------------------ */
  var events = [];
  loaders.activity = async function () {
    var r = range();
    var res = await sb.from('events').select('id, created_at, name, props, visitor_id, sessions(city, country, device, browser)')
      .gte('created_at', r.from).lt('created_at', r.to).order('created_at', { ascending: false }).limit(2000);
    if (res.error) throw res.error;
    events = res.data || [];
    var sel = $('#ev-name'), keep = sel.value;
    var names = {}; events.forEach(function (e) { names[e.name] = (names[e.name] || 0) + 1; });
    clear(sel).appendChild(h('option', { value: '' }, 'All events (' + fmt.n(events.length) + ')'));
    Object.keys(names).sort(function (a, b) { return names[b] - names[a]; }).forEach(function (n) {
      sel.appendChild(h('option', { value: n }, (EVENT_LABEL[n] || n) + ' (' + fmt.n(names[n]) + ')'));
    });
    sel.value = names[keep] ? keep : '';
    renderEvents();
  };
  function filteredEvents() { var n = $('#ev-name').value; return events.filter(function (e) { return !n || e.name === n; }); }
  function renderEvents() {
    var rows = filteredEvents();
    $('#ev-count').textContent = fmt.n(rows.length) + ' events' + (events.length >= 2000 ? ' (latest 2,000)' : '');
    var tb = clear($('#ev-table tbody'));
    if (!rows.length) tb.appendChild(h('tr', null, h('td', { colspan: 7, class: 'empty' }, 'No activity in this range.')));
    rows.slice(0, 1000).forEach(function (e) {
      var s = e.sessions || {};
      tb.appendChild(h('tr', null,
        h('td', null, fmt.exact(e.created_at)), h('td', null, h('b', null, EVENT_LABEL[e.name] || e.name)),
        h('td', null, describe(e.name, e.props)), h('td', null, where(s)), h('td', null, [s.device, s.browser].filter(Boolean).join(' · ')),
        h('td', null, h('button', { class: 'link', type: 'button', onclick: function () { openVisitor(e.visitor_id); } }, 'View →')),
        h('td', null, h('button', {
          class: 'link', type: 'button', title: 'Delete event', onclick: async function () {
            var r = await sb.from('events').delete().eq('id', e.id);
            if (r.error) return oops(r.error);
            events = events.filter(function (x) { return x.id !== e.id; }); renderEvents();
          }
        }, '✕'))
      ));
    });
  }
  $('#ev-name').addEventListener('change', renderEvents);
  $('#ev-export').addEventListener('click', function () {
    csv(filteredEvents().map(function (e) { var s = e.sessions || {}; return { created_at: e.created_at, event: e.name, details: describe(e.name, e.props), props: e.props, city: s.city, country: s.country, device: s.device, browser: s.browser, visitor_id: e.visitor_id }; }),
      ['created_at', 'event', 'details', 'props', 'city', 'country', 'device', 'browser', 'visitor_id'], 'wantd-activity');
  });

  /* ------------------------------------------------------------------
     Settings
     ------------------------------------------------------------------ */
  loaders.settings = async function () {
    var r = await sb.from('admins').select('*').order('added_at');
    if (r.error) throw r.error;
    var ul = clear($('#admins'));
    var me = $('#who').textContent.toLowerCase();
    (r.data || []).forEach(function (a) {
      ul.appendChild(h('li', null, h('span', null, a.email, a.email.toLowerCase() === me ? h('span', { class: 'muted' }, ' (you)') : null),
        a.email.toLowerCase() === me ? null : h('button', {
          class: 'btn danger', type: 'button', onclick: async function () {
            if (!confirm('Remove ' + a.email + ' as admin?')) return;
            var d = await sb.from('admins').delete().eq('email', a.email);
            if (d.error) return oops(d.error);
            reload();
          }
        }, 'Remove')));
    });
    var nt = false; try { nt = localStorage.getItem('wantd-notrack') === '1'; } catch (e) {}
    $('#notrack').checked = nt;
  };
  $('#admin-add').addEventListener('submit', async function (ev) {
    ev.preventDefault();
    var email = $('#admin-email').value.trim().toLowerCase();
    var r = await sb.from('admins').insert({ email: email });
    if (r.error) return oops(r.error);
    $('#admin-email').value = ''; toast('Admin added. Create their user in Supabase → Authentication.'); reload();
  });
  $('#notrack').addEventListener('change', function () {
    try { if (this.checked) localStorage.setItem('wantd-notrack', '1'); else localStorage.removeItem('wantd-notrack'); } catch (e) {}
    toast(this.checked ? 'Your visits from this browser won’t be counted' : 'Your visits will be counted');
  });
  $('#purge').addEventListener('submit', async function (ev) {
    ev.preventDefault();
    var d = new Date($('#purge-date').value + 'T00:00:00').toISOString();
    if (!confirm('Delete all analytics before ' + $('#purge-date').value + '? Sign-ups are kept.')) return;
    var a = await sb.from('events').delete().lt('created_at', d);
    var b = await sb.from('sessions').delete().lt('last_seen_at', d);
    var c = await sb.from('visitors').delete().lt('last_seen', d).is('signup_id', null);
    var err = a.error || b.error || c.error;
    if (err) return oops(err);
    toast('Old analytics deleted');
  });

  /* ------------------------------------------------------------------
     Start
     ------------------------------------------------------------------ */
  function start() {
    var hash = location.hash.replace('#', '');
    go(loaders[hash] ? hash : 'overview');
    pollLive();
    // Keep your own admin browsing out of the stats by default.
    try { if (localStorage.getItem('wantd-notrack') === null) localStorage.setItem('wantd-notrack', '1'); } catch (e) {}
  }
  setInterval(function () { if (!$('#app').hidden && current === 'overview' && document.visibilityState === 'visible') reload(); }, 60000);

  boot().catch(function (e) { oops(e); showLogin(); });
})();

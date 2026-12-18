/* Lil Kitchen · Semsem cards — staff scanner + admin. Talks to Lil Kitchen's own Supabase project. */
(function () {
  'use strict';
  var cfg = window.LIL_CONFIG || {};
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var STAFF_DOMAIN = 'staff.lilkitchen.wantdeg.com';
  var LEVEL_AT = [1, 5, 10, 20, 35];

  if (!cfg.SUPABASE_URL || !cfg.SUPABASE_ANON_KEY || !window.supabase) { $('#setup').hidden = false; return; }
  var sb = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY, { auth: { storageKey: 'lk-auth', persistSession: true } });
  var me = null, settings = null, current = null, scanner = null, customers = [];

  var ERR = {
    signin: 'Please sign in again.', no_access: 'This account has no access. Ask the admin.', admins_only: 'Only admins can do this.',
    bad_phone: 'Mobile must be an Egyptian number like 01012345678.', bad_name: 'Write a name (2–60 letters).',
    phone_taken: 'Another customer already has this mobile.', not_found: 'Customer not found.', bad_orders: 'Orders must be 0–9999.',
    bad_login: 'Username: 3–30 letters, numbers, dot, dash or underscore.', login_taken: 'This username is taken.',
    short_password: 'Password must be at least 8 characters.', not_yourself: 'You can’t do this to your own account.',
    wallet_limit: 'The wallet card service hit its monthly limit. Tell Stampet.', wallet_key_missing: 'Wallet cards are not set up yet. Tell Stampet.', create_failed: 'Could not make this account. Try another username.',
    wallet_error: 'The wallet card service did not answer. Try again.', server: 'Something went wrong. Try again.',
    'Invalid login credentials': 'Wrong username or password.'
  };
  var say = function (e) { var k = (e && (e.message || e)) || 'server'; return ERR[k] || k; };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var when = function (t) { if (!t) return '—'; var d = new Date(t); return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) + ' ' + d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }); };
  function toast(t) { var el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(function () { el.classList.remove('on'); }, 2600); }
  function busy(btn, on) { if (btn) btn.disabled = on; }
  function qrSvg(text, cell) { var q = qrcode(0, 'M'); q.addData(text); q.make(); return q.createSvgTag({ cellSize: cell || 6, margin: 2, scalable: true }); }

  async function fn(action, body) {
    var s = (await sb.auth.getSession()).data.session;
    var r = await fetch(cfg.SUPABASE_URL + '/functions/v1/' + (cfg.FUNCTION || 'lil') + '?action=' + action, {
      method: 'POST',
      headers: { apikey: cfg.SUPABASE_ANON_KEY, Authorization: 'Bearer ' + (s ? s.access_token : cfg.SUPABASE_ANON_KEY), 'Content-Type': 'application/json' },
      body: JSON.stringify(body || {})
    });
    var j = await r.json().catch(function () { return {}; });
    if (!r.ok || j.error && j.ok !== false) throw new Error(j.error || 'server');
    return j;
  }

  /* ---------------- Sign in ---------------- */
  $('#loginForm').addEventListener('submit', async function (e) {
    e.preventDefault();
    var f = e.target, b = f.querySelector('button'), l = f.login.value.trim().toLowerCase();
    var email = l.indexOf('@') > -1 ? l : l + '@' + STAFF_DOMAIN;
    busy(b, true); $('#loginMsg').textContent = '';
    var r = await sb.auth.signInWithPassword({ email: email, password: f.password.value });
    busy(b, false);
    if (r.error) { $('#loginMsg').textContent = say(r.error.message); return; }
    f.reset(); start();
  });
  $('#out').addEventListener('click', async function () { stopCam(); await sb.auth.signOut(); location.reload(); });

  async function start() {
    var s = (await sb.auth.getSession()).data.session;
    if (!s) { $('#login').hidden = false; return; }
    try { var r = await fn('me'); me = r; settings = r.settings; }
    catch (e) { await sb.auth.signOut(); $('#login').hidden = false; $('#loginMsg').textContent = say(e); return; }
    $('#login').hidden = true; $('#out').hidden = false;
    $('#who').textContent = me.name + ' · ' + (me.role === 'admin' ? 'Admin' : 'Staff');
    var tabs = [['scan', 'Scan'], ['new', 'New customer']];
    if (me.role === 'admin') tabs = tabs.concat([['overview', 'Overview'], ['customers', 'Customers'], ['visits', 'Orders log'], ['staff', 'Staff'], ['settings', 'Card texts'], ['poster', 'Join poster']]);
    var nav = $('#tabs'); nav.hidden = false;
    nav.innerHTML = tabs.map(function (t) { return '<button data-v="' + t[0] + '">' + t[1] + '</button>'; }).join('');
    nav.onclick = function (e) { var v = e.target.dataset && e.target.dataset.v; if (v) show(v); };
    show(location.hash.slice(1) && tabs.some(function (t) { return t[0] === location.hash.slice(1); }) ? location.hash.slice(1) : 'scan');
  }

  function show(v) {
    if (v !== 'scan') stopCam();
    document.querySelectorAll('.view').forEach(function (s) { s.hidden = s.id !== 'v-' + v; });
    document.querySelectorAll('#tabs button').forEach(function (b) { b.classList.toggle('on', b.dataset.v === v); });
    history.replaceState(null, '', '#' + v);
    ({ overview: loadOverview, customers: loadCustomers, visits: loadVisits, staff: loadStaff, settings: loadSettings, poster: loadPoster })[v] && ({ overview: loadOverview, customers: loadCustomers, visits: loadVisits, staff: loadStaff, settings: loadSettings, poster: loadPoster })[v]();
  }

  /* ---------------- Scan ---------------- */
  $('#camBtn').addEventListener('click', function () { scanner ? stopCam() : startCam(); });
  function startCam() {
    if (!window.Html5Qrcode) { toast('Scanner did not load. Use the search box.'); return; }
    $('#reader').classList.add('on'); $('#cust').hidden = true; $('#results').innerHTML = '';
    scanner = new Html5Qrcode('reader', { formatsToSupport: [0], verbose: false });
    $('#camBtn').textContent = '✕ Stop camera';
    $('#reader').scrollIntoView({ behavior: 'smooth', block: 'start' });
    scanner.start({ facingMode: 'environment' }, { fps: 12, qrbox: function (w, h) { var s = Math.floor(Math.min(w, h) * 0.7); return { width: s, height: s }; } }, function (text) {
      stopCam(); if (navigator.vibrate) navigator.vibrate(80); find(text);
    }).catch(function (e) { console.warn('camera', e); stopCam(); toast('Camera blocked. Allow the camera, or type the code.'); });
  }
  function stopCam() {
    if (!scanner) return;
    var s = scanner; scanner = null;
    var done = function () { try { s.clear(); } catch (e) {} $('#reader').classList.remove('on'); };
    try { Promise.resolve(s.isScanning ? s.stop() : null).catch(function () {}).then(done); } catch (e) { done(); }
    $('#camBtn').textContent = '📷 Scan customer card';
  }
  $('#findForm').addEventListener('submit', function (e) { e.preventDefault(); find(e.target.q.value); });

  async function find(q) {
    q = String(q || '').trim(); if (!q) return;
    $('#results').innerHTML = '<p class="msg ok">Looking…</p>'; $('#cust').hidden = true;
    try {
      var r = await fn('lookup', { q: q });
      if (!r.results.length) { $('#results').innerHTML = '<p class="msg">No customer found. Add them from “New customer”.</p>'; return; }
      if (r.results.length === 1) { $('#results').innerHTML = ''; showCustomer(r.results[0]); return; }
      $('#results').innerHTML = r.results.map(function (c, i) {
        return '<button class="pick" data-i="' + i + '"><b>' + esc(c.name) + '</b> <small>' + esc(c.phone) + ' · ' + c.orders + ' orders</small></button>';
      }).join('');
      $('#results').onclick = function (e) { var b = e.target.closest('.pick'); if (b) { $('#results').innerHTML = ''; showCustomer(r.results[+b.dataset.i]); } };
    } catch (e) { $('#results').innerHTML = '<p class="msg">' + esc(say(e)) + '</p>'; }
  }

  function levelBar(c) {
    var i = c.level - 1, from = i < 0 ? 0 : LEVEL_AT[i], to = LEVEL_AT[i + 1];
    if (c.orders === 0) { from = 0; to = 1; }
    var pct = to ? Math.min(100, Math.round((c.orders - from) / (to - from) * 100)) : 100;
    return '<div class="bar"><i style="width:' + pct + '%"></i></div>';
  }

  function showCustomer(c, note) {
    current = c;
    var el = $('#cust'); el.hidden = false;
    var next = c.next_name ? esc(c.next_left) + ' more to <b>' + esc(c.next_name) + '</b>' : 'Top level reached';
    el.innerHTML =
      '<div class="cust-head"><div><h2>' + esc(c.name) + '</h2><div class="sub">' + esc(c.phone) + ' · ' + esc(c.code) + '</div>' +
      '<div class="sub">Last order: ' + when(c.last_visit_at) + '</div></div>' +
      '<div class="count">' + c.orders + '<small>orders</small></div></div>' +
      '<div class="level">' + esc(settings.character) + ': <b>' + esc(c.orders ? c.level_name : 'not awake yet') + '</b> · ' + next + levelBar(c) + '</div>' +
      (c.pass_ok === false ? '<div class="note warn">This card on the phone is behind. An admin can press “Update card”.</div>' : '') +
      '<button class="primary addbtn" id="addBtn">+1 order</button>' + (note || '') +
      (c.secrets && c.secrets.length ? '<details><summary>Secret orders they can ask for</summary><ul class="secrets">' + c.secrets.map(function (s) { return '<li><b>' + esc(s.name) + '</b>: ' + esc(s.order) + '</li>'; }).join('') + '</ul></details>' : '');
    $('#addBtn').onclick = function () { addVisit(false); };
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  async function addVisit(force) {
    var b = $('#addBtn'); busy(b, true); b.textContent = 'Adding…';
    try {
      var r = await fn('visit', { id: current.id, force: !!force });
      if (r.ok === false && r.error === 'cooldown') {
        var n = '<div class="note warn">An order was added ' + r.minutes_ago + ' min ago. Wait ' + r.cooldown + ' min between orders for the same card.' +
          (me.role === 'admin' ? '<br><button type="button" class="small" id="forceBtn" style="margin-top:8px">Add anyway (admin)</button>' : '') + '</div>';
        showCustomer(r.customer, n);
        if ($('#forceBtn')) $('#forceBtn').onclick = function () { addVisit(true); };
        return;
      }
      var c = r.customer, lv = settings.levels[c.level - 1];
      var note = r.level_up
        ? '<div class="note up">🎉 <b>' + esc(settings.character) + ' levelled up: ' + esc(c.level_name) + '!</b><br>Tell them their new secret order: <b>' + esc(lv.secret) + '</b> — ' + esc(lv.order) + '</div>'
        : '<div class="note ok">✓ Added. Order ' + c.orders + '.' + (c.next_name ? ' ' + c.next_left + ' more to ' + esc(c.next_name) + '.' : '') + '</div>';
      if (!r.pushed) note += '<div class="note warn">Saved, but the phone card did not update yet. An admin can press “Update card”.</div>';
      note += '<button class="ghost big" type="button" id="nextBtn" style="margin-top:12px">Scan next customer</button>';
      showCustomer(c, note);
      $('#nextBtn').onclick = function () { $('#cust').hidden = true; $('#findForm').reset(); window.scrollTo(0, 0); startCam(); };
    } catch (e) { toast(say(e)); b.textContent = '+1 order'; busy(b, false); }
  }

  /* ---------------- New customer ---------------- */
  $('#newForm').addEventListener('submit', async function (e) {
    e.preventDefault();
    var f = e.target, b = f.querySelector('button'); busy(b, true); $('#newMsg').textContent = '';
    try {
      var r = await fn('customer_create', { name: f.name.value, phone: f.phone.value });
      var c = r.customer; f.reset();
      cardOut($('#newOut'), c, r.existed);
    } catch (err) { $('#newMsg').textContent = say(err); }
    busy(b, false);
  });
  function cardOut(el, c, existed) {
    el.hidden = false;
    var url = c.share_url || '';
    var wa = 'https://wa.me/2' + c.phone + '?text=' + encodeURIComponent('Your ' + settings.character + ' card from Lil Kitchen 🧡 Add it to your wallet: ' + url);
    el.innerHTML = (existed ? '<div class="note warn">' + esc(c.name) + ' already has a card. Here it is again.</div>' : '<div class="note ok">✓ Card made for ' + esc(c.name) + '.</div>') +
      (url ? '<p>Let them scan this with their phone camera, then tap “Add to Wallet”:</p><div class="qr">' + qrSvg(url, 6) + '</div>' +
        '<div class="btns"><a class="button primary" target="_blank" rel="noopener" href="' + esc(wa) + '">Send on WhatsApp</a><button type="button" id="copyBtn">Copy link</button></div>'
        : '<div class="note warn">The wallet card was not made. Try again in a minute.</div>');
    if ($('#copyBtn', el)) $('#copyBtn', el).onclick = function () { navigator.clipboard.writeText(url).then(function () { toast('Link copied'); }); };
  }

  /* ---------------- Admin: overview ---------------- */
  async function loadOverview() {
    var el = $('#v-overview'); el.innerHTML = '<div class="card">Loading…</div>';
    var r = await sb.rpc('lk_stats');
    if (r.error) { el.innerHTML = '<div class="card msg">' + esc(r.error.message) + '</div>'; return; }
    var s = r.data;
    var tile = function (v, t) { return '<div class="tile"><b>' + v + '</b><span>' + t + '</span></div>'; };
    // last 30 days, filling empty days
    var map = {}; (s.by_day || []).forEach(function (d) { map[d.d] = d.v; });
    var days = [], now = new Date();
    for (var i = 29; i >= 0; i--) { var d = new Date(now); d.setDate(now.getDate() - i); var k = d.toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' }); days.push({ k: k, v: +map[k] || 0 }); }
    var max = Math.max.apply(null, days.map(function (d) { return d.v; }).concat([1]));
    // customers per level
    var lv = [0, 0, 0, 0, 0, 0];
    Object.keys(s.by_orders || {}).forEach(function (o) { var n = +o, i = 0; LEVEL_AT.forEach(function (a, k) { if (n >= a) i = k + 1; }); lv[i] += s.by_orders[o]; });
    var lmax = Math.max.apply(null, lv.concat([1]));
    var names = ['Not awake (0)'].concat(settings.levels.map(function (l) { return l.name + ' (' + l.at + '+)'; }));
    var smax = Math.max.apply(null, (s.by_staff || []).map(function (x) { return x.v; }).concat([1]));
    el.innerHTML =
      '<div class="tiles">' + tile(s.customers, 'customers') + tile(s.customers_today, 'new today') + tile(s.visits_today, 'orders today') +
      tile(s.visits_week, 'orders last 7 days') + tile(s.returning, 'came back (2+ orders)') + tile(s.visits_all, 'orders all time') + '</div>' +
      (s.pass_failed ? '<div class="card note warn">' + s.pass_failed + ' card(s) on phones are behind. Open Customers and press “Update card”.</div>' : '') +
      '<div class="card"><h3>Orders per day (last 30 days)</h3><div class="chart">' +
      days.map(function (d) { return '<div title="' + d.k + ': ' + d.v + ' orders" style="height:' + (d.v / max * 100) + '%"></div>'; }).join('') +
      '</div><div class="axis"><span>' + days[0].k.slice(5) + '</span><span>today</span></div></div>' +
      '<div class="card"><h3>Customers at each ' + esc(settings.character) + ' level</h3>' +
      lv.map(function (n, i) { return '<div class="hbar"><span>' + esc(names[i]) + '</span><i style="width:' + (n / lmax * 100) + '%"></i><em>' + n + '</em></div>'; }).join('') + '</div>' +
      '<div class="card"><h3>Orders added per staff (last 7 days)</h3>' +
      ((s.by_staff || []).length ? s.by_staff.map(function (x) { return '<div class="hbar"><span>' + esc(x.name) + '</span><i style="width:' + (x.v / smax * 100) + '%"></i><em>' + x.v + '</em></div>'; }).join('') : '<p class="sub">No orders yet.</p>') + '</div>';
  }

  /* ---------------- Admin: customers ---------------- */
  async function loadCustomers() {
    $('#cTable').innerHTML = 'Loading…';
    var all = [], from = 0;
    while (true) {
      var r = await sb.from('lk_customers').select('*').order('created_at', { ascending: false }).range(from, from + 999);
      if (r.error) { $('#cTable').innerHTML = '<p class="msg">' + esc(r.error.message) + '</p>'; return; }
      all = all.concat(r.data); if (r.data.length < 1000) break; from += 1000;
    }
    customers = all; drawCustomers();
  }
  function levelName(n) { var i = -1; LEVEL_AT.forEach(function (a, k) { if (n >= a) i = k; }); return i < 0 ? '—' : settings.levels[i].name; }
  function drawCustomers() {
    var q = $('#cSearch').value.trim().toLowerCase();
    var rows = customers.filter(function (c) { return !q || (c.name + ' ' + c.phone + ' ' + c.code).toLowerCase().indexOf(q) > -1; });
    $('#cTable').innerHTML = '<p class="sub">' + rows.length + ' of ' + customers.length + ' customers</p><table><thead><tr><th>Name</th><th>Mobile</th><th>Orders</th><th>Level</th><th>Last order</th><th>Joined</th><th>Card</th></tr></thead><tbody>' +
      rows.slice(0, 500).map(function (c) {
        return '<tr class="click" data-id="' + c.id + '"><td><b>' + esc(c.name) + '</b><br><small>' + esc(c.code) + '</small></td><td>' + esc(c.phone) + '</td><td>' + c.orders + '</td><td>' + esc(levelName(c.orders)) +
          '</td><td>' + when(c.last_visit_at) + '</td><td>' + when(c.created_at) + (c.source === 'join' ? ' <span class="tag">self</span>' : '') + '</td><td>' + (c.pass_ok ? '<span class="tag ok">ok</span>' : '<span class="tag bad">behind</span>') + '</td></tr>';
      }).join('') + '</tbody></table>' + (rows.length > 500 ? '<p class="sub">Showing the first 500. Search to narrow.</p>' : '');
  }
  $('#cSearch').addEventListener('input', drawCustomers);
  $('#cTable').addEventListener('click', function (e) { var tr = e.target.closest('tr[data-id]'); if (tr) editCustomer(customers.find(function (c) { return c.id === tr.dataset.id; })); });
  $('#cCsv').addEventListener('click', function () {
    var head = ['name', 'phone', 'code', 'orders', 'level', 'last_order', 'joined', 'source', 'card_link'];
    var q = function (v) { v = String(v == null ? '' : v); if (/^[=+\-@]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };
    var lines = [head.join(',')].concat(customers.map(function (c) { return [c.name, c.phone, c.code, c.orders, levelName(c.orders), c.last_visit_at, c.created_at, c.source, c.share_url].map(q).join(','); }));
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + lines.join('\n')], { type: 'text/csv' }));
    a.download = 'lilkitchen-customers-' + new Date().toISOString().slice(0, 10) + '.csv'; a.click();
  });

  function dialog(html, wire) { var d = $('#dlg'); $('#dlgBody').innerHTML = html; wire($('#dlgBody'), d); d.showModal(); }
  function editCustomer(c) {
    dialog('<h2>' + esc(c.name) + '</h2><p class="sub">' + esc(c.code) + ' · joined ' + when(c.created_at) + '</p>' +
      '<label>Name<input name="name" value="' + esc(c.name) + '"></label><label>Mobile<input name="phone" value="' + esc(c.phone) + '"></label>' +
      '<label>Orders (changing this updates the card)<input name="orders" type="number" min="0" max="9999" value="' + c.orders + '"></label>' +
      '<p class="msg" id="eMsg"></p><div class="btns"><button type="button" class="primary" id="eSave">Save</button><button type="button" id="eSync">Update card</button></div>' +
      '<div class="btns" style="margin-top:8px">' + (c.share_url ? '<a class="button" target="_blank" rel="noopener" href="' + esc(c.share_url) + '">Open card link</a>' : '') +
      '<button type="button" class="danger" id="eDel">Delete</button></div><button style="width:100%;margin-top:8px" class="ghost">Close</button>',
      function (f, d) {
        var run = async function (btn, action, body, okText) {
          busy(btn, true); $('#eMsg').textContent = '';
          try { var r = await fn(action, body); toast(r.pushed === false ? 'Saved, but the phone card did not update.' : okText); d.close(); loadCustomers(); }
          catch (e) { $('#eMsg').textContent = say(e); busy(btn, false); }
        };
        $('#eSave', f).onclick = function () { run(this, 'customer_update', { id: c.id, name: f.name.value, phone: f.phone.value, orders: +f.orders.value }, 'Saved'); };
        $('#eSync', f).onclick = function () { run(this, 'resync', { id: c.id }, 'Card updated'); };
        $('#eDel', f).onclick = function () { if (confirm('Delete ' + c.name + '? Their wallet card stops working.')) run(this, 'customer_delete', { id: c.id }, 'Deleted'); };
      });
  }

  /* ---------------- Admin: orders log ---------------- */
  async function loadVisits() {
    $('#vTable').innerHTML = 'Loading…';
    var r = await sb.from('lk_visits').select('id, created_at, staff_name, delta, orders_after, undone, note, lk_customers(name, code)').order('id', { ascending: false }).limit(300);
    if (r.error) { $('#vTable').innerHTML = '<p class="msg">' + esc(r.error.message) + '</p>'; return; }
    $('#vTable').innerHTML = '<p class="sub">Last 300 changes</p><table><thead><tr><th>When</th><th>Customer</th><th>By</th><th>Change</th><th>Orders after</th><th></th></tr></thead><tbody>' +
      r.data.map(function (v) {
        var c = v.lk_customers || {};
        return '<tr class="' + (v.undone ? 'undone' : '') + '"><td>' + when(v.created_at) + '</td><td>' + esc(c.name || '(deleted)') + '</td><td>' + esc(v.staff_name || '—') + '</td><td>' + (v.delta > 0 ? '+' : '') + v.delta +
          '</td><td>' + v.orders_after + '</td><td>' + (!v.undone && c.name ? '<button class="small" data-undo="' + v.id + '">Undo</button>' : (v.undone ? 'undone' : '')) + '</td></tr>';
      }).join('') + '</tbody></table>';
  }
  $('#vTable').addEventListener('click', async function (e) {
    var b = e.target.closest('[data-undo]'); if (!b || !confirm('Undo this change?')) return;
    busy(b, true);
    try { await fn('visit_undo', { visit_id: +b.dataset.undo }); toast('Undone'); loadVisits(); } catch (err) { toast(say(err)); busy(b, false); }
  });

  /* ---------------- Admin: staff ---------------- */
  async function loadStaff() {
    $('#sTable').innerHTML = 'Loading…';
    var r = await sb.from('lk_members').select('*').order('created_at');
    if (r.error) { $('#sTable').innerHTML = '<p class="msg">' + esc(r.error.message) + '</p>'; return; }
    $('#sTable').innerHTML = '<table><thead><tr><th>Name</th><th>Username</th><th>Role</th><th>Active</th><th></th></tr></thead><tbody>' +
      r.data.map(function (m) {
        var self = m.user_id === (me && me.id);
        return '<tr data-u="' + m.user_id + '"><td><b>' + esc(m.name) + '</b></td><td>' + esc(m.login) + '</td><td><select data-role ' + (self ? 'disabled' : '') + '><option value="staff"' + (m.role === 'staff' ? ' selected' : '') + '>Staff</option><option value="admin"' + (m.role === 'admin' ? ' selected' : '') + '>Admin</option></select></td>' +
          '<td><input type="checkbox" data-active ' + (m.active ? 'checked' : '') + (self ? ' disabled' : '') + '></td><td><button class="small" data-pw>New password</button> ' + (self ? '' : '<button class="small danger" data-del>Delete</button>') + '</td></tr>';
      }).join('') + '</tbody></table>';
  }
  async function staffAct(body, ok) { try { await fn('staff_update', body); toast(ok); } catch (e) { toast(say(e)); } loadStaff(); }
  $('#sTable').addEventListener('change', function (e) {
    var tr = e.target.closest('tr[data-u]'); if (!tr) return;
    if (e.target.matches('[data-role]')) staffAct({ user_id: tr.dataset.u, role: e.target.value }, 'Role changed');
    if (e.target.matches('[data-active]')) staffAct({ user_id: tr.dataset.u, active: e.target.checked }, e.target.checked ? 'Account on' : 'Account off');
  });
  $('#sTable').addEventListener('click', async function (e) {
    var tr = e.target.closest('tr[data-u]'); if (!tr) return;
    if (e.target.matches('[data-pw]')) { var p = prompt('New password (8+ characters):'); if (p) staffAct({ user_id: tr.dataset.u, password: p }, 'Password changed'); }
    if (e.target.matches('[data-del]') && confirm('Delete this account?')) { try { await fn('staff_delete', { user_id: tr.dataset.u }); toast('Deleted'); } catch (err) { toast(say(err)); } loadStaff(); }
  });
  $('#staffForm').addEventListener('submit', async function (e) {
    e.preventDefault();
    var f = e.target, b = f.querySelector('button'); busy(b, true); $('#staffMsg').textContent = ''; $('#staffMsg').className = 'msg';
    try {
      await fn('staff_create', { name: f.name.value, login: f.login.value, password: f.password.value, role: f.role.value });
      $('#staffMsg').className = 'msg ok'; $('#staffMsg').textContent = 'Added. They sign in here with username “' + f.login.value.trim().toLowerCase() + '”.';
      f.reset(); loadStaff();
    } catch (err) { $('#staffMsg').textContent = say(err); }
    busy(b, false);
  });

  /* ---------------- Admin: card texts ---------------- */
  function loadSettings() {
    var s = settings, f = $('#setForm');
    var inp = function (n, l, v, ta) { return '<label>' + l + (ta ? '<textarea name="' + n + '">' + esc(v) + '</textarea>' : '<input name="' + n + '" value="' + esc(v) + '">') + '</label>'; };
    f.innerHTML = '<h2>Card texts</h2><p class="sub">Changes show on each card the next time it updates (next order), or press “Update all cards”. Level order counts are fixed to the card pictures.</p>' +
      '<fieldset><legend>General</legend>' + inp('character', 'Character name', s.character) +
      '<label>Minutes between two orders on one card<input name="cooldown_min" type="number" min="0" max="720" value="' + s.cooldown_min + '"></label>' +
      '<label class="check"><input type="checkbox" name="join_open" ' + (s.join_open ? 'checked' : '') + '> Customers can make their own card from the join poster</label>' +
      inp('welcome', 'Message on a new card', s.welcome, 1) + inp('how', 'How it works (back of card)', s.how, 1) +
      inp('instagram', 'Instagram link', s.instagram) + inp('order_url', 'Order online link', s.order_url) + inp('hotline', 'Hotline', s.hotline) + '</fieldset>' +
      s.levels.map(function (l, i) {
        var p = 'l' + i + '_';
        return '<fieldset><legend>Level ' + (i + 1) + ' · at ' + l.at + ' order' + (l.at > 1 ? 's' : '') + '</legend><div class="grid2">' + inp(p + 'name', 'Level name', l.name) + inp(p + 'place', 'Teaser (“… and I hit the street”)', l.place) +
          inp(p + 'secret', 'Secret order name', l.secret) + inp(p + 'order', 'Secret order', l.order) + '</div>' + inp(p + 'msg', 'Message when they reach it', l.msg, 1) + inp(p + 'back', 'Secret message (back of card)', l.back, 1) + '</fieldset>';
      }).join('') +
      '<div class="btns"><button class="primary">Save</button><button type="button" id="syncAll">Update all cards</button></div><p class="msg" id="setMsg"></p>';
    f.onsubmit = async function (e) {
      e.preventDefault();
      var d = { character: f.character.value, cooldown_min: +f.cooldown_min.value, join_open: f.join_open.checked, welcome: f.welcome.value, how: f.how.value, instagram: f.instagram.value, order_url: f.order_url.value, hotline: f.hotline.value };
      d.levels = s.levels.map(function (l, i) { var p = 'l' + i + '_'; return { name: f[p + 'name'].value, place: f[p + 'place'].value, secret: f[p + 'secret'].value, order: f[p + 'order'].value, msg: f[p + 'msg'].value, back: f[p + 'back'].value }; });
      var b = f.querySelector('button.primary'); busy(b, true);
      try { var r = await fn('settings_save', { data: d }); settings = r.data; toast('Saved'); loadSettings(); }
      catch (err) { $('#setMsg').textContent = say(err); busy(b, false); }
    };
    $('#syncAll').onclick = async function () {
      if (!confirm('Update every customer’s card on their phone now? This can take a few minutes.')) return;
      var b = this; busy(b, true);
      var r = await sb.from('lk_customers').select('id').not('serial', 'is', null);
      var ids = (r.data || []).map(function (x) { return x.id; }), bad = 0;
      for (var i = 0; i < ids.length; i++) {
        b.textContent = 'Updating ' + (i + 1) + ' / ' + ids.length;
        try { var x = await fn('resync', { id: ids[i] }); if (!x.pushed) bad++; } catch (e) { bad++; if (/wallet_limit|wallet_key_missing/.test(e.message)) { toast(say(e)); break; } }
      }
      b.textContent = 'Update all cards'; busy(b, false);
      toast(bad ? bad + ' card(s) did not update.' : 'All cards updated');
    };
  }

  /* ---------------- Admin: join poster ---------------- */
  function loadPoster() {
    var url = location.origin + '/join/';
    $('#poster').innerHTML = '<div class="poster"><img class="mark" src="img/wordmark.png" alt="Lil Kitchen"><h1>Get your ' + esc(settings.character) + ' card</h1>' +
      '<p>Scan, add it to your phone wallet, and watch ' + esc(settings.character) + ' grow with every order.</p><div class="qr">' + qrSvg(url, 10) + '</div>' +
      '<p><b>Every new look opens a secret order.</b></p><p class="sub">' + esc(url.replace(/^https?:\/\//, '')) + '</p>' +
      (settings.join_open ? '' : '<p class="msg no-print">Self sign-up is OFF in Card texts. Turn it on before printing.</p>') + '</div>';
  }

  sb.auth.onAuthStateChange(function (ev) { if (ev === 'SIGNED_OUT' && me) location.reload(); });
  start();
})();

/* Lil Kitchen · Semsem cards — staff scanner + admin. Talks to Lil Kitchen's own Supabase project. */
(function () {
  'use strict';
  var cfg = window.LIL_CONFIG || {};
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var STAFF_DOMAIN = 'staff.lilkitchen.wantdeg.com';
  var LEVEL_AT = [1, 5, 10, 20, 35];

  if (!cfg.SUPABASE_URL || !cfg.SUPABASE_ANON_KEY || !window.supabase) { $('#setup').hidden = false; return; }
  var sb = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY, { auth: { storageKey: 'lk-auth', persistSession: true } });
  var me = null, settings = null, current = null, scanner = null, customers = [], menu = [], pick = {}, range = 30;

  var ERR = {
    signin: 'Please sign in again.', no_access: 'This account has no access. Ask the admin.', admins_only: 'Only admins can do this.',
    bad_phone: 'Mobile must be an Egyptian number like 01012345678.', bad_name: 'Write a name (2–60 letters).',
    phone_taken: 'Another customer already has this mobile.', not_found: 'Customer not found.', bad_orders: 'Orders must be 0–9999.',
    bad_login: 'Username: 3–30 letters, numbers, dot, dash or underscore.', login_taken: 'This username is taken.',
    short_password: 'Password must be at least 8 characters.', bad_amount: 'Check the amount.', bad_item: 'Every item needs a name.', bad_price: 'Check the prices.',
    foodics_not_ready: 'Foodics is not set up yet (see the steps below).', foodics_not_connected: 'Connect Foodics first.', foodics_error: 'Foodics did not answer. Try again.', duplicate: 'This order was already counted.', not_yourself: 'You can’t do this to your own account.',
    wallet_limit: 'The wallet card service hit its monthly limit. Tell Stampet.', wallet_key_missing: 'Wallet cards are not set up yet. Tell Stampet.', create_failed: 'Could not make this account. Try another username.',
    wallet_error: 'The wallet card service did not answer. Try again.', server: 'Something went wrong. Try again.',
    'Invalid login credentials': 'Wrong username or password.'
  };
  var say = function (e) { var k = (e && (e.message || e)) || 'server'; return ERR[k] || k; };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var egp = function (n) { return n == null ? '—' : 'EGP ' + Math.round(+n).toLocaleString('en-US'); };
  var num = function (n) { return (+n || 0).toLocaleString('en-US'); };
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
    if (me.role === 'admin') tabs = tabs.concat([['overview', 'Dashboard'], ['customers', 'Customers'], ['visits', 'Orders log'], ['menu', 'Menu & rewards'], ['staff', 'Staff'], ['settings', 'Card texts'], ['foodics', 'Foodics'], ['poster', 'Join poster']]);
    loadMenu();
    var nav = $('#tabs'); nav.hidden = false;
    nav.innerHTML = tabs.map(function (t) { return '<button data-v="' + t[0] + '">' + t[1] + '</button>'; }).join('');
    nav.onclick = function (e) { var v = e.target.dataset && e.target.dataset.v; if (v) show(v); };
    var h = location.hash.slice(1);
    if (/^foodics=/.test(h)) { var fm = decodeURIComponent(h.split('=')[1]); toast(fm === 'connected' ? 'Foodics connected' : 'Foodics did not connect (' + fm + ')'); h = 'foodics'; }
    show(h && tabs.some(function (t) { return t[0] === h; }) ? h : (me.role === 'admin' ? 'overview' : 'scan'));
  }

  function show(v) {
    if (v !== 'scan') stopCam();
    document.querySelectorAll('.view').forEach(function (s) { s.hidden = s.id !== 'v-' + v; });
    document.querySelectorAll('#tabs button').forEach(function (b) { b.classList.toggle('on', b.dataset.v === v); });
    history.replaceState(null, '', '#' + v);
    var L = { overview: loadOverview, customers: loadCustomers, visits: loadVisits, menu: loadMenuTab, staff: loadStaff, settings: loadSettings, foodics: loadFoodics, poster: loadPoster };
    if (L[v]) L[v]();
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

  async function loadMenu() {
    var r = await sb.from('lk_menu').select('id, name, category, price, active, sort, foodics_id').order('category').order('sort').order('name');
    menu = r.data || [];
  }
  function pickerHtml() {
    var act = menu.filter(function (m) { return m.active; });
    if (settings.ask_items === 'off' || !act.length) return '';
    var cats = {}; act.forEach(function (m) { (cats[m.category] = cats[m.category] || []).push(m); });
    return '<div class="picker"><div class="pick-head"><b>What did they order?</b> <span class="sub">optional · tap “−” to remove one</span> <button type="button" class="small ghost" id="pickClear">Clear</button></div>' +
      Object.keys(cats).map(function (c) {
        return '<div class="pick-cat">' + esc(c) + '</div><div class="chips">' + cats[c].map(function (m) {
          return '<span class="chipw"><button type="button" class="chip" data-mid="' + m.id + '">' + esc(m.name) + '<i></i></button><button type="button" class="minus" data-minus="' + m.id + '" aria-label="Remove one" hidden>−</button></span>';
        }).join('') + '</div>';
      }).join('') +
      '<label class="amt">Bill total (EGP)<input id="amount" inputmode="decimal" placeholder="auto from items"></label></div>';
  }
  function wirePicker() {
    pick = {};
    var box = $('#cust .picker'); if (!box) return;
    var paint = function () {
      box.querySelectorAll('.chip').forEach(function (b) { var q = pick[b.dataset.mid] || 0; b.classList.toggle('on', q > 0); b.querySelector('i').textContent = q ? '×' + q : ''; b.nextElementSibling.hidden = !q; });
      var sum = 0, all = true; Object.keys(pick).forEach(function (id) { var m = menu.find(function (x) { return x.id === id; }); if (m && m.price != null) sum += m.price * pick[id]; else all = false; });
      $('#amount').placeholder = Object.keys(pick).length && all ? String(sum) : 'auto from items';
    };
    box.onclick = function (e) {
      var mi = e.target.closest('[data-minus]');
      if (mi) { var id = mi.dataset.minus; if (pick[id] > 1) pick[id]--; else delete pick[id]; paint(); return; }
      var b = e.target.closest('.chip'); if (b) { pick[b.dataset.mid] = (pick[b.dataset.mid] || 0) + 1; paint(); }
      if (e.target.id === 'pickClear') { pick = {}; paint(); }
    };
    box.oncontextmenu = function (e) { var b = e.target.closest('.chip'); if (b) { e.preventDefault(); if (pick[b.dataset.mid] > 1) pick[b.dataset.mid]--; else delete pick[b.dataset.mid]; paint(); } };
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
      (note ? '' : pickerHtml()) +
      '<button class="primary addbtn" id="addBtn">+1 order</button>' + (note || '') +
      (c.secrets && c.secrets.length ? '<details><summary>Secret orders they can ask for</summary><ul class="secrets">' + c.secrets.map(function (s) { return '<li><b>' + esc(s.name) + '</b>: ' + esc(s.order) + '</li>'; }).join('') + '</ul></details>' : '');
    $('#addBtn').onclick = function () { addVisit(false); };
    wirePicker();
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  async function addVisit(force) {
    var b = $('#addBtn'); busy(b, true); b.textContent = 'Adding…';
    try {
      var items = Object.keys(pick).map(function (id) { return { menu_id: id, qty: pick[id] }; });
      var amt = $('#amount') ? $('#amount').value.trim() : '';
      var r = await fn('visit', { id: current.id, force: !!force, items: items, amount: amt });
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
      if (r.bonus) note += '<div class="note ok">⚡ Bonus +' + r.bonus + ': ' + esc((r.bonus_why || []).join(', ')) + '</div>';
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

  /* ---------------- Admin: dashboard ---------------- */
  // Tooltip for every chart bar and dot (hover on desktop, tap on phones).
  var tip = document.createElement('div'); tip.id = 'tip'; document.body.appendChild(tip);
  document.addEventListener('pointermove', function (e) {
    var el = e.target.closest && e.target.closest('[data-tip]');
    if (!el) { tip.style.opacity = 0; return; }
    tip.innerHTML = el.dataset.tip; tip.style.opacity = 1;
    var x = Math.min(e.clientX + 12, innerWidth - tip.offsetWidth - 8), y = e.clientY - tip.offsetHeight - 12;
    tip.style.left = x + 'px'; tip.style.top = (y < 8 ? e.clientY + 16 : y) + 'px';
  });

  function delta(cur, prev) {
    cur = +cur || 0; prev = +prev || 0;
    if (!prev) return cur ? '<span class="d up">new</span>' : '';
    var p = Math.round((cur - prev) / prev * 100);
    return '<span class="d ' + (p >= 0 ? 'up' : 'down') + '">' + (p >= 0 ? '▲ ' : '▼ ') + Math.abs(p) + '%</span>';
  }
  function kpi(label, value, d, help) { return '<div class="tile"><span>' + label + '</span><b>' + value + '</b>' + (d || '') + (help ? '<small>' + help + '</small>' : '') + '</div>'; }
  function bars(rows, key, fmt, label) {
    var max = Math.max.apply(null, rows.map(function (r) { return +r[key] || 0; }).concat([1]));
    var total = rows.reduce(function (a, r) { return a + (+r[key] || 0); }, 0);
    return '<div class="chart">' + rows.map(function (r) {
      var v = +r[key] || 0;
      return '<div class="col" data-tip="<b>' + esc(label(r)) + '</b><br>' + esc(fmt(v)) + '"><i style="height:' + (v / max * 100) + '%"></i></div>';
    }).join('') + '</div><div class="axis"><span>' + esc(label(rows[0] || {})) + '</span><span>' + (total ? 'max ' + esc(fmt(max)) : 'no data yet') + '</span><span>' + esc(label(rows[rows.length - 1] || {})) + '</span></div>';
  }
  function dayLabel(r) { if (!r.d) return ''; var d = new Date(r.d + 'T12:00:00'); return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }); }
  function wa(c, text) { return 'https://wa.me/2' + c.phone + '?text=' + encodeURIComponent(text); }

  async function loadOverview() {
    var el = $('#v-overview');
    if (!el.innerHTML) el.innerHTML = '<div class="card">Loading…</div>';
    var res = await Promise.all([sb.rpc('lk_dash', { p_days: range }), sb.from('lk_customers').select('id, name, phone, code, orders, last_visit_at, created_at, share_url, pass_ok, source').limit(5000)]);
    if (res[0].error) { el.innerHTML = '<div class="card msg">' + esc(res[0].error.message) + ' — run schema-2-menu.sql in Supabase.</div>'; return; }
    var s = res[0].data, k = s.k, all = res[1].data || [];
    customers = all;
    var repeat = k.active ? Math.round(k.returning_active / k.active * 100) : 0;
    // People to message
    var close = all.filter(function (c) { var i = LEVEL_AT.findIndex(function (a) { return c.orders < a; }); return i > -1 && LEVEL_AT[i] - c.orders === 1 && c.orders > 0; })
      .sort(function (a, b) { return new Date(b.last_visit_at || 0) - new Date(a.last_visit_at || 0); }).slice(0, 8);
    var cold = all.filter(function (c) { return c.orders >= 2 && c.last_visit_at && (Date.now() - new Date(c.last_visit_at)) > 21 * 864e5; })
      .sort(function (a, b) { return b.orders - a.orders; }).slice(0, 8);
    var lv = [0, 0, 0, 0, 0, 0];
    Object.keys(s.by_orders || {}).forEach(function (o) { var n = +o, i = 0; LEVEL_AT.forEach(function (a, j) { if (n >= a) i = j + 1; }); lv[i] += s.by_orders[o]; });
    var lmax = Math.max.apply(null, lv.concat([1]));
    var names = ['Not awake (0)'].concat(settings.levels.map(function (l) { return l.name + ' (' + l.at + '+)'; }));
    var hours = []; for (var h = 9; h <= 26; h++) hours.push({ h: h % 24, n: (s.by_hour || {})[h % 24] || 0 });
    var smax = Math.max.apply(null, (s.by_staff || []).map(function (x) { return x.orders; }).concat([1]));
    var share = k.pos_revenue ? Math.round(k.pos_card_revenue / k.pos_revenue * 100) : null;
    var person = function (c, sub, msg) {
      return '<div class="person"><button type="button" class="linky" data-prof="' + c.id + '"><b>' + esc(c.name) + '</b><small>' + sub + '</small></button>' +
        '<a class="button small" target="_blank" rel="noopener" href="' + esc(wa(c, msg)) + '">WhatsApp</a></div>';
    };
    var nextName = function (c) { var i = LEVEL_AT.findIndex(function (a) { return c.orders < a; }); return settings.levels[i] ? settings.levels[i].name : ''; };

    el.innerHTML =
      '<div class="dash-head"><h2>Dashboard</h2><div class="seg">' + [7, 30, 90].map(function (d) { return '<button data-range="' + d + '" class="' + (d === range ? 'on' : '') + '">' + d + ' days</button>'; }).join('') + '</div></div>' +
      (s.pass_failed ? '<div class="note warn">' + s.pass_failed + ' card(s) on phones are behind. Open Customers → the customer → “Update card”.</div>' : '') +
      '<div class="tiles">' +
        kpi('Card orders', num(k.orders), delta(k.orders, k.orders_prev)) +
        kpi('Card holders spent', egp(k.revenue), delta(k.revenue, k.revenue_prev), k.orders_with_amount < k.orders ? 'amount on ' + k.orders_with_amount + ' of ' + k.orders + ' orders' : '') +
        kpi('Average bill', egp(k.ticket), delta(k.ticket, k.ticket_prev)) +
        kpi('Customers who ordered', num(k.active), delta(k.active, k.active_prev)) +
        kpi('New card holders', num(k.new_customers), delta(k.new_customers, k.new_prev)) +
        kpi('Came back', repeat + '%', '', 'of customers who ordered have 2+ orders') +
        (share !== null ? kpi('Card share of Foodics sales', share + '%', '', egp(k.pos_card_revenue) + ' of ' + egp(k.pos_revenue)) : '') +
      '</div>' +
      '<div class="grid-2">' +
        '<div class="card"><h3>Orders per day</h3>' + bars(s.by_day, 'orders', function (v) { return v + ' orders'; }, dayLabel) + '</div>' +
        '<div class="card"><h3>Card holders’ spend per day</h3>' + bars(s.by_day, 'revenue', egp, dayLabel) + '</div>' +
      '</div>' +
      '<div class="grid-2">' +
        '<div class="card"><h3>🔥 One order from levelling up</h3><p class="sub">Nudge them now: one more order unlocks a new look and secret order.</p>' +
          (close.length ? close.map(function (c) { return person(c, c.orders + ' orders · next: ' + esc(nextName(c)), 'Hi ' + c.name.split(' ')[0] + '! ' + settings.character + ' is ONE order away from ' + nextName(c) + ' 👀 Your next order unlocks a new secret order at Lil Kitchen.'); }).join('') : '<p class="sub">Nobody right now.</p>') + '</div>' +
        '<div class="card"><h3>🧊 Going cold</h3><p class="sub">2+ orders but nothing in 3 weeks.</p>' +
          (cold.length ? cold.map(function (c) { return person(c, c.orders + ' orders · last ' + when(c.last_visit_at), 'Hi ' + c.name.split(' ')[0] + ', ' + settings.character + ' misses you 🥲 He is stuck at ' + c.orders + ' orders. Come by Lil Kitchen and wake him up!'); }).join('') : '<p class="sub">Nobody right now.</p>') + '</div>' +
      '</div>' +
      '<div class="card"><h3>What card holders order</h3>' +
        ((s.top_items || []).length ? '<div class="tablewrap"><table><thead><tr><th>Item</th><th>Sold</th><th>Sales</th><th>Buyers</th><th data-tip="Share of the people who bought this item that have 2 or more orders">Came back</th></tr></thead><tbody>' +
          s.top_items.map(function (x) { var m = Math.max.apply(null, s.top_items.map(function (y) { return +y.qty; })); return '<tr><td><b>' + esc(x.name) + '</b><div class="minibar"><i style="width:' + (x.qty / m * 100) + '%"></i></div></td><td>' + num(x.qty) + '</td><td>' + egp(x.revenue) + '</td><td>' + num(x.buyers) + '</td><td>' + (x.repeat_pct == null ? '—' : x.repeat_pct + '%') + '</td></tr>'; }).join('') + '</tbody></table></div>'
          : '<p class="sub">No items yet. Add the menu in “Menu & rewards”, then staff tick what was ordered (or connect Foodics).</p>') + '</div>' +
      '<div class="grid-2">' +
        '<div class="card"><h3>Busiest hours</h3>' + bars(hours, 'n', function (v) { return v + ' orders'; }, function (r) { return r.h == null ? '' : (r.h % 12 || 12) + (r.h < 12 ? ' am' : ' pm'); }) + '</div>' +
        '<div class="card"><h3>Customers at each ' + esc(settings.character) + ' level</h3>' +
          lv.map(function (n, i) { return '<div class="hbar" data-tip="' + esc(names[i]) + ': ' + n + ' customers"><span>' + esc(names[i]) + '</span><i style="width:' + (n / lmax * 100) + '%"></i><em>' + n + '</em></div>'; }).join('') + '</div>' +
      '</div>' +
      '<div class="grid-2">' +
        '<div class="card"><h3>Orders added by</h3>' + ((s.by_staff || []).length ? s.by_staff.map(function (x) { return '<div class="hbar" data-tip="' + esc(x.name) + ': ' + x.orders + ' orders, ' + egp(x.revenue) + '"><span>' + esc(x.name) + '</span><i style="width:' + (x.orders / smax * 100) + '%"></i><em>' + x.orders + '</em></div>'; }).join('') : '<p class="sub">No orders yet.</p>') + '</div>' +
        '<div class="card"><h3>All time</h3><div class="tiles tight">' + kpi('Card holders', num(k.customers)) + kpi('Card orders', num(k.orders_all)) + kpi('Card holders spent', egp(k.revenue_all)) + kpi('Have 2+ orders', num(k.returning_all)) + '</div></div>' +
      '</div>';
    el.querySelectorAll('[data-range]').forEach(function (b) { b.onclick = function () { range = +b.dataset.range; loadOverview(); }; });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-prof]'); if (!b) return;
    var c = customers.find(function (x) { return x.id === b.dataset.prof; }); if (c) profile(c);
  });

  /* ---------------- Customer profile ---------------- */
  async function profile(c) {
    var d = $('#dlg'); d.classList.add('wide');
    $('#dlgBody').innerHTML = '<p>Loading…</p>'; if (!d.open) d.showModal();
    var r = await sb.from('lk_visits').select('id, created_at, staff_name, delta, bonus, amount, source, branch, undone, note, lk_visit_items(name, qty, price)').eq('customer_id', c.id).order('id', { ascending: false }).limit(200);
    var v = (r.data || []).filter(function (x) { return !x.undone; });
    var real = v.filter(function (x) { return x.source !== 'admin'; });
    var spend = real.reduce(function (a, x) { return a + (+x.amount || 0); }, 0), withAmt = real.filter(function (x) { return x.amount != null; }).length;
    var fav = {}; real.forEach(function (x) { (x.lk_visit_items || []).forEach(function (i) { fav[i.name] = (fav[i.name] || 0) + i.qty; }); });
    var favs = Object.keys(fav).sort(function (a, b) { return fav[b] - fav[a]; }).slice(0, 4);
    var gaps = []; for (var i = 0; i < real.length - 1; i++) gaps.push((new Date(real[i].created_at) - new Date(real[i + 1].created_at)) / 864e5);
    var every = gaps.length ? Math.round(gaps.reduce(function (a, b) { return a + b; }, 0) / gaps.length) : null;
    var lvl = levelName(c.orders);
    $('#dlgBody').innerHTML =
      '<div class="cust-head"><div><h2>' + esc(c.name) + '</h2><div class="sub">' + esc(c.phone) + ' · ' + esc(c.code) + ' · joined ' + when(c.created_at) + (c.source === 'join' ? ' (self)' : '') + '</div></div><div class="count">' + c.orders + '<small>' + esc(lvl) + '</small></div></div>' +
      '<div class="tiles tight">' + kpi('Spent', egp(spend), '', withAmt < real.length ? 'amount on ' + withAmt + ' of ' + real.length : '') + kpi('Average bill', withAmt ? egp(spend / withAmt) : '—') +
        kpi('Comes every', every ? every + ' days' : '—') + kpi('Last order', when(c.last_visit_at)) + '</div>' +
      (favs.length ? '<p><b>Favourites:</b> ' + favs.map(function (n) { return esc(n) + ' ×' + fav[n]; }).join(' · ') + '</p>' : '') +
      '<div class="btns"><button type="button" id="pEdit">Edit</button><button type="button" id="pSync">Update card</button>' +
        '<a class="button" target="_blank" rel="noopener" href="' + esc(wa(c, 'Hi ' + c.name.split(' ')[0] + '! ')) + '">WhatsApp</a>' + (c.share_url ? '<a class="button" target="_blank" rel="noopener" href="' + esc(c.share_url) + '">Card link</a>' : '') + '</div>' +
      '<h3>History</h3><div class="history">' + ((r.data || []).length ? r.data.map(function (x) {
        var items = (x.lk_visit_items || []).map(function (i) { return esc(i.name) + (i.qty > 1 ? ' ×' + i.qty : ''); }).join(', ');
        return '<div class="hrow' + (x.undone ? ' undone' : '') + '"><div><b>' + (x.delta > 0 ? '+' : '') + x.delta + '</b>' + (x.bonus ? ' <span class="tag ok">bonus ' + x.bonus + '</span>' : '') + ' <small>' + when(x.created_at) + ' · ' + esc(x.staff_name || x.source) + (x.branch ? ' · ' + esc(x.branch) : '') + '</small>' +
          (items ? '<div class="sub">' + items + '</div>' : '') + (x.note ? '<div class="sub">' + esc(x.note) + '</div>' : '') + '</div><div>' + (x.amount != null ? egp(x.amount) : '') + '</div></div>';
      }).join('') : '<p class="sub">No orders yet.</p>') + '</div>' +
      '<button style="width:100%;margin-top:10px" class="ghost">Close</button>';
    $('#pEdit').onclick = function () { d.classList.remove('wide'); editCustomer(c); };
    $('#pSync').onclick = async function () { busy(this, true); try { var x = await fn('resync', { id: c.id }); toast(x.pushed ? 'Card updated' : 'The card did not update. Try again later.'); } catch (e) { toast(say(e)); } busy(this, false); };
  }
  $('#dlg').addEventListener('close', function () { $('#dlg').classList.remove('wide'); });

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
  $('#cTable').addEventListener('click', function (e) { var tr = e.target.closest('tr[data-id]'); if (tr) profile(customers.find(function (c) { return c.id === tr.dataset.id; })); });
  $('#cCsv').addEventListener('click', function () {
    var head = ['name', 'phone', 'code', 'orders', 'level', 'last_order', 'joined', 'source', 'card_link'];
    var q = function (v) { v = String(v == null ? '' : v); if (/^[=+\-@]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };
    var lines = [head.join(',')].concat(customers.map(function (c) { return [c.name, c.phone, c.code, c.orders, levelName(c.orders), c.last_visit_at, c.created_at, c.source, c.share_url].map(q).join(','); }));
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + lines.join('\n')], { type: 'text/csv' }));
    a.download = 'lilkitchen-customers-' + new Date().toISOString().slice(0, 10) + '.csv'; a.click();
  });

  function dialog(html, wire) { var d = $('#dlg'); d.classList.remove('wide'); $('#dlgBody').innerHTML = html; wire($('#dlgBody'), d); if (!d.open) d.showModal(); }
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
    var r = await sb.from('lk_visits').select('id, created_at, staff_name, delta, bonus, orders_after, amount, source, undone, note, lk_customers(name, code), lk_visit_items(name, qty)').order('id', { ascending: false }).limit(300);
    if (r.error) { $('#vTable').innerHTML = '<p class="msg">' + esc(r.error.message) + '</p>'; return; }
    $('#vTable').innerHTML = '<p class="sub">Last 300 changes</p><table><thead><tr><th>When</th><th>Customer</th><th>By</th><th>Change</th><th>Bill</th><th>Items</th><th>Orders after</th><th></th></tr></thead><tbody>' +
      r.data.map(function (v) {
        var c = v.lk_customers || {};
        return '<tr class="' + (v.undone ? 'undone' : '') + '"><td>' + when(v.created_at) + '</td><td>' + esc(c.name || '(deleted)') + '</td><td>' + esc(v.staff_name || '—') + '</td><td>' + (v.delta > 0 ? '+' : '') + v.delta + (v.bonus ? ' <span class="tag ok">bonus</span>' : '') +
          '</td><td>' + (v.amount != null ? egp(v.amount) : '—') + '</td><td class="wrap">' + esc((v.lk_visit_items || []).map(function (i) { return i.name + (i.qty > 1 ? ' ×' + i.qty : ''); }).join(', ')) +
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


  /* ---------------- Admin: menu & item rewards ---------------- */
  async function loadMenuTab() {
    await loadMenu();
    var el = $('#v-menu'), rows = menu.slice();
    var draw = function () {
      var rules = (settings.rules || []).map(function (r) { return JSON.parse(JSON.stringify(r)); });
      el.innerHTML =
        '<div class="card"><h2>Menu</h2><p class="sub">Staff tap these when they add an order, so you see what card holders buy and can reward items.' +
          (menu.some(function (m) { return m.foodics_id; }) ? ' Items marked Foodics come from Foodics.' : '') + '</p>' +
          '<label class="check"><input type="checkbox" id="askItems" ' + (settings.ask_items !== 'off' ? 'checked' : '') + '> Show the menu on the staff screen when adding an order</label>' +
          '<div class="tablewrap"><table class="edit"><thead><tr><th>Item</th><th>Category</th><th>Price</th><th>On</th><th></th></tr></thead><tbody>' +
          rows.map(function (m, i) {
            return '<tr data-i="' + i + '"><td><input data-k="name" value="' + esc(m.name) + '"></td><td><input data-k="category" value="' + esc(m.category) + '" list="cats"></td>' +
              '<td><input data-k="price" inputmode="decimal" value="' + (m.price == null ? '' : m.price) + '"></td><td><input type="checkbox" data-k="active" ' + (m.active ? 'checked' : '') + '></td>' +
              '<td>' + (m.foodics_id ? '<span class="tag">Foodics</span>' : '') + ' <button type="button" class="small danger" data-del="' + i + '">✕</button></td></tr>';
          }).join('') + '</tbody></table></div>' +
          '<datalist id="cats">' + Array.from(new Set(rows.map(function (m) { return m.category; }))).map(function (c) { return '<option value="' + esc(c) + '">'; }).join('') + '</datalist>' +
          '<div class="btns" style="margin-top:10px"><button type="button" id="mAdd">+ Add item</button><button type="button" id="mPaste">Paste a list</button><button type="button" class="primary" id="mSave">Save menu</button></div><p class="msg" id="mMsg"></p></div>' +

        '<div class="card"><h2>Item rewards</h2><p class="sub">Push the items you want to sell. Bonuses move ' + esc(settings.character) + ' forward faster and show on the back of the card.</p>' +
          (rules.length ? '' : '<p class="sub">No item rewards yet. Ideas: “The Hulk counts double”, “Try 4 different sandwiches → +3”.</p>') +
          '<div id="rules">' + rules.map(function (r, i) { return ruleHtml(r, i); }).join('') + '</div>' +
          '<div class="btns"><button type="button" id="rAddX">+ “This item counts extra”</button><button type="button" id="rAddC">+ “Try different items” challenge</button></div>' +
          '<div class="btns" style="margin-top:8px"><button type="button" class="primary" id="rSave">Save rewards</button></div><p class="msg" id="rMsg"></p></div>';

      var readRows = function () {
        el.querySelectorAll('table.edit tbody tr').forEach(function (tr) {
          var m = rows[+tr.dataset.i];
          tr.querySelectorAll('[data-k]').forEach(function (inp) { m[inp.dataset.k] = inp.type === 'checkbox' ? inp.checked : inp.value; });
        });
      };
      var readRules = function () {
        return Array.prototype.map.call(el.querySelectorAll('.rule'), function (box) {
          return {
            id: box.dataset.id, kind: box.dataset.kind, label: box.querySelector('[data-r=label]').value,
            bonus: +box.querySelector('[data-r=bonus]').value, need: box.querySelector('[data-r=need]') ? +box.querySelector('[data-r=need]').value : 1,
            active: box.querySelector('[data-r=active]').checked,
            items: Array.prototype.map.call(box.querySelectorAll('[data-item]:checked'), function (x) { return x.dataset.item; })
          };
        });
      };
      $('#mAdd').onclick = function () { readRows(); rows.push({ name: '', category: rows.length ? rows[rows.length - 1].category : 'Sandwiches', price: '', active: true }); draw(); };
      $('#mPaste').onclick = function () {
        var txt = prompt('One item per line:  Name, Category, Price\ne.g.  The Hulk, Sandwiches, 185'); if (!txt) return;
        readRows();
        txt.split('\n').forEach(function (line) { var p = line.split(/[,\t;]/).map(function (x) { return x.trim(); }); if (p[0]) rows.push({ name: p[0], category: p[1] || 'Other', price: (p[2] || '').replace(/[^\d.]/g, ''), active: true }); });
        draw();
      };
      el.querySelectorAll('[data-del]').forEach(function (b) {
        b.onclick = async function () {
          readRows(); var m = rows[+b.dataset.del];
          if (m.id) { if (!confirm('Delete ' + m.name + '? Past orders keep the name.')) return; try { await fn('menu_delete', { id: m.id }); } catch (e) { toast(say(e)); return; } }
          rows.splice(+b.dataset.del, 1); draw();
        };
      });
      $('#mSave').onclick = async function () {
        readRows(); var b = this; busy(b, true); $('#mMsg').textContent = '';
        try {
          await fn('menu_save', { items: rows.filter(function (m) { return String(m.name).trim(); }).map(function (m, i) { return { id: m.id, name: m.name, category: m.category, price: m.price, active: m.active, sort: i }; }) });
          var ask = $('#askItems').checked ? 'optional' : 'off';
          if (ask !== settings.ask_items) { var s2 = await fn('settings_save', { data: Object.assign({}, settings, { ask_items: ask }) }); settings = s2.data; }
          toast('Menu saved'); loadMenuTab();
        } catch (e) { $('#mMsg').textContent = say(e); busy(b, false); }
      };
      var addRule = function (kind) {
        settings.rules = readRules().concat([{ id: 'r' + Date.now().toString(36), kind: kind, label: kind === 'extra' ? 'Counts double' : 'Try 4 different', items: [], need: 4, bonus: kind === 'extra' ? 1 : 3, active: true }]);
        draw();
      };
      $('#rAddX').onclick = function () { addRule('extra'); };
      $('#rAddC').onclick = function () { addRule('collect'); };
      el.querySelectorAll('[data-rdel]').forEach(function (b) { b.onclick = function () { var r = readRules(); r.splice(+b.dataset.rdel, 1); settings.rules = r; draw(); }; });
      $('#rSave').onclick = async function () {
        var b = this, r = readRules(); $('#rMsg').textContent = '';
        if (r.some(function (x) { return !x.items.length; })) { $('#rMsg').textContent = 'Tick at least one item in every reward.'; return; }
        if (r.some(function (x) { return x.kind === 'collect' && x.need > x.items.length; })) { $('#rMsg').textContent = 'A challenge needs at least as many items ticked as “different items to try”.'; return; }
        busy(b, true);
        try { var s2 = await fn('settings_save', { data: Object.assign({}, settings, { rules: r }) }); settings = s2.data; toast('Rewards saved. Cards show them after the next order.'); draw(); }
        catch (e) { $('#rMsg').textContent = say(e); busy(b, false); }
      };
    };
    draw();
  }
  function ruleHtml(r, i) {
    var act = menu.filter(function (m) { return m.active || r.items.indexOf(m.id) > -1; });
    var cats = {}; act.forEach(function (m) { (cats[m.category] = cats[m.category] || []).push(m); });
    return '<div class="rule" data-id="' + esc(r.id) + '" data-kind="' + r.kind + '"><div class="rule-head"><b>' + (r.kind === 'extra' ? '⚡ Counts extra' : '🎯 Try different items') + '</b>' +
      '<label class="check"><input type="checkbox" data-r="active" ' + (r.active !== false ? 'checked' : '') + '> On</label><button type="button" class="small danger" data-rdel="' + i + '">Remove</button></div>' +
      '<div class="grid2"><label>Name on the card<input data-r="label" maxlength="40" value="' + esc(r.label) + '"></label>' +
      (r.kind === 'collect' ? '<label>Different items to try<input data-r="need" type="number" min="1" max="30" value="' + r.need + '"></label>' : '<input type="hidden" data-r="need" value="1">') +
      '<label>' + (r.kind === 'extra' ? 'Extra orders each time' : 'Bonus orders when done (once)') + '<input data-r="bonus" type="number" min="1" max="10" value="' + r.bonus + '"></label></div>' +
      '<div class="sub">' + (r.kind === 'extra' ? 'Ordering any of these adds the extra:' : 'Count these items:') + '</div>' +
      (act.length ? Object.keys(cats).map(function (c) { return '<div class="pick-cat">' + esc(c) + '</div><div class="chips">' + cats[c].map(function (m) {
        return '<label class="chip check"><input type="checkbox" data-item="' + m.id + '" ' + (r.items.indexOf(m.id) > -1 ? 'checked' : '') + '> ' + esc(m.name) + '</label>'; }).join('') + '</div>'; }).join('')
        : '<p class="msg">Add and save the menu first.</p>') + '</div>';
  }

  /* ---------------- Admin: Foodics ---------------- */
  async function loadFoodics() {
    var el = $('#v-foodics'); el.innerHTML = '<div class="card">Loading…</div>';
    var s;
    try { s = await fn('foodics_status'); } catch (e) { el.innerHTML = '<div class="card msg">' + esc(say(e)) + ' — run schema-2-menu.sql and redeploy the function.</div>'; return; }
    var copy = function (label, val) { return '<label>' + label + '<div class="row"><input readonly value="' + esc(val) + '"><button type="button" class="small" data-copy="' + esc(val) + '">Copy</button></div></label>'; };
    var email = 'Hello Foodics team,\n\nWe are Stampet, a digital loyalty card (Apple/Google Wallet) for restaurants in Egypt. Our client Lil Kitchen uses Foodics and we would like to connect.\n\n' +
      'Please create a developer app and a sandbox account for us.\n\nIntegration scope: loyalty (earn progress on closed orders with a customer phone, read menu/products, order items for reports).\n' +
      'Scopes: general.read, orders.list, orders.get, customers.list\nRedirect URL: ' + s.redirect_url + '\nWebhook URL: ' + s.webhook_url + '\nWebhook events: order.created, order.updated, customer.order.created, customer.order.updated, menu.updated\n\nThank you,\nStampet';
    el.innerHTML = '<div class="card"><h2>Foodics</h2>' +
      (s.connected
        ? '<div class="note ok">✓ Connected' + (s.business ? ' to <b>' + esc(s.business) + '</b>' : '') + ' (' + s.env + ') since ' + when(s.connected_at) + '.<br>Last order event: ' + when(s.last_event_at) + ' · Last menu sync: ' + when(s.last_sync_at) + '</div>' +
          '<p>Every closed Foodics order with a card holder’s mobile counts on their card automatically, with the items and bill. Returned or voided orders are taken back.</p>' +
          '<div class="btns"><button type="button" class="primary" id="fSync">Sync menu from Foodics</button><button type="button" class="danger" id="fOff">Disconnect</button></div>'
        : s.ready
          ? '<p>Foodics keys are set (' + s.env + '). Connect Lil Kitchen’s Foodics account:</p><button type="button" class="primary big" id="fGo">Connect Foodics</button>'
          : '<p>When this is connected, Foodics orders count on the card by themselves (no scanning), and you see what every card holder orders.</p>' +
            '<ol class="steps"><li>Check that Lil Kitchen uses Foodics as their cashier.</li><li>Email <b>support@foodics.com</b> the message below to get a developer app.</li>' +
            '<li>When Foodics sends a Client ID and Client Secret, add them in Supabase → Edge Functions → Secrets as <code>FOODICS_CLIENT_ID</code> and <code>FOODICS_CLIENT_SECRET</code> (and <code>FOODICS_ENV</code> = <code>live</code> when going live).</li><li>Come back here and press Connect.</li></ol>' +
            '<label>Email to Foodics<textarea readonly rows="9">' + esc(email) + '</textarea></label><button type="button" data-copy="' + esc(email) + '">Copy email</button>') +
      '<h3>Links Foodics needs</h3>' + copy('Redirect URL', s.redirect_url) + copy('Webhook URL (keep private)', s.webhook_url) + '</div>';
    el.querySelectorAll('[data-copy]').forEach(function (b) { b.onclick = function () { navigator.clipboard.writeText(b.dataset.copy).then(function () { toast('Copied'); }); }; });
    if ($('#fGo')) $('#fGo').onclick = async function () { try { var r = await fn('foodics_start'); location.href = r.url; } catch (e) { toast(say(e)); } };
    if ($('#fSync')) $('#fSync').onclick = async function () { var b = this; busy(b, true); try { var r = await fn('foodics_sync_menu'); toast(r.items + ' menu items synced'); await loadMenu(); } catch (e) { toast(say(e)); } busy(b, false); loadFoodics(); };
    if ($('#fOff')) $('#fOff').onclick = async function () { if (!confirm('Disconnect Foodics? Orders stop counting automatically.')) return; try { await fn('foodics_disconnect'); loadFoodics(); } catch (e) { toast(say(e)); } };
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

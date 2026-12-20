/* Stampet · brand app at /b/<slug>/ : counter for staff (scan, find, new card, today) and admin (dashboard, customers, visits, rewards, messages, team, poster, settings). */
(function () {
  'use strict';
  var $ = ST.$, $$ = ST.$$, esc = ST.esc, icon = ST.icon, sb = ST.sb;
  var slug = (location.pathname.match(/^\/b\/([a-z0-9-]+)/) || [])[1] || '';
  var me = null, B = null, S = null, C = null, menu = [], branches = [], branch = localStorage.getItem('st-br-' + slug) || '', admin = false, scanner = null, view = '', refreshT = null;

  var NAV = [
    { id: 'scan', ic: 'scan', t: 'Scan' }, { id: 'find', ic: 'search', t: 'Find' }, { id: 'new', ic: 'plus', t: 'New card' }, { id: 'today', ic: 'today', t: 'Today' },
    { id: 'dash', ic: 'chart', t: 'Dashboard', a: 1 }, { id: 'customers', ic: 'users', t: 'Customers', a: 1 }, { id: 'visits', ic: 'list', t: 'Visits', a: 1 },
    { id: 'rewards', ic: 'gift', t: 'Rewards & menu', a: 1 }, { id: 'messages', ic: 'send', t: 'Messages', a: 1 }, { id: 'team', ic: 'badge', t: 'Team', a: 1 },
    { id: 'poster', ic: 'qr', t: 'Join poster', a: 1 }, { id: 'settings', ic: 'gear', t: 'Settings', a: 1 }
  ];

  /* ---------------- helpers ---------------- */
  function lvIdx(n) { var i = -1; S.levels.forEach(function (l, k) { if (n >= l.at) i = k; }); return i; }
  function lvOf(n) { var i = lvIdx(n), nx = S.levels[i + 1]; return { level: i + 1, name: i >= 0 ? S.levels[i].name : 'Waking up', next: nx, left: nx ? nx.at - n : 0, prev: i >= 0 ? S.levels[i].at : 0 }; }
  var avc = {};
  function av(level, look, mood) {
    var k = level + '|' + JSON.stringify(look || {}) + '|' + (mood || '');
    return avc[k] || (avc[k] = C.avatar(level, look || {}, mood || 'happy'));
  }
  function moodOf(c) { return C.mood(ST.days(c.last_visit_at), c.orders); }
  function phoneIntl(p) { return '2' + String(p || '').replace(/\D/g, ''); }
  function head(title, right) { return '<div class="page-head"><h1>' + esc(title) + '</h1>' + (right || '') + '</div>'; }
  function delta(a, b) {
    a = +a || 0; b = +b || 0; if (!b) return a ? '<span class="d up">new</span>' : '<span class="d">—</span>';
    var p = Math.round((a - b) / b * 100); return '<span class="d ' + (p >= 0 ? 'up' : 'down') + '">' + (p >= 0 ? '▲ ' : '▼ ') + Math.abs(p) + '% vs before</span>';
  }
  function stat(k, v, d, hero) { return '<div class="stat' + (hero ? ' hero' : '') + '"><span class="k">' + k + '</span><span class="v">' + v + '</span>' + (d || '') + '</div>'; }
  function csv(rows) { return rows.map(function (r) { return r.map(function (x) { x = String(x == null ? '' : x); return /[",\n]/.test(x) ? '"' + x.replace(/"/g, '""') + '"' : x; }).join(','); }).join('\n'); }
  function download(name, text, type) { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: type || 'text/plain' })); a.download = name; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000); }
  async function q(p) { var r = await p; if (r.error) throw r.error; return r.data; }

  /* ---------------- sign in ---------------- */
  async function boot() {
    if (!sb) { document.body.innerHTML = '<p style="padding:30px">Setup missing.</p>'; return; }
    var pub = null;
    try { pub = await ST.fn('brand_public', { slug: slug }, { anon: true }); } catch (e) { document.body.innerHTML = '<div class="empty" style="padding-top:20vh"><div class="big">🔍</div><h2>Brand not found</h2><p class="muted" style="margin-top:8px"><a href="/">Back to Stampet</a></p></div>'; return; }
    ST.paint(pub.brand.color, pub.brand.color2); $('#demo').innerHTML = ST.demoBar(pub.brand);
    C = await ST.loadChar(slug, pub.brand);
    document.title = pub.brand.name + ' · Stampet';
    var s = (await sb.auth.getSession()).data.session;
    if (!s) return showLogin(pub.brand);
    try { me = await ST.fn('me', { slug: slug }); }
    catch (e) { if (e.message === 'no_access') { await sb.auth.signOut(); return showLogin(pub.brand, ST.say(e)); } return showLogin(pub.brand, ST.say(e)); }
    start();
  }
  function showLogin(b, msg) {
    $('#login').hidden = false; $('#app').hidden = true;
    $('#loginBrand').textContent = b.name; $('#loginWho').innerHTML = av(Math.max(1, Math.ceil((C.levels || 3) / 2)), {}, 'happy'); $('#loginAva').innerHTML = av(1);
    if (msg) $('#loginMsg').textContent = msg;
  }
  $('#loginForm').addEventListener('submit', async function (e) {
    e.preventDefault();
    var f = e.target, l = f.login.value.trim().toLowerCase(), btn = f.querySelector('button');
    var email = l.indexOf('@') > 0 ? l : l + '@staff.' + slug + '.wantdeg.com';
    ST.busy(btn, true, 'Signing in…'); $('#loginMsg').textContent = '';
    var r = await sb.auth.signInWithPassword({ email: email, password: f.password.value });
    if (r.error) { ST.busy(btn, false); $('#loginMsg').textContent = ST.say(r.error); return; }
    try { me = await ST.fn('me', { slug: slug }); start(); }
    catch (er) { ST.busy(btn, false); await sb.auth.signOut(); $('#loginMsg').textContent = ST.say(er); }
  });

  /* ---------------- shell ---------------- */
  async function start() {
    B = me.brand; S = B.settings; admin = B.role !== 'staff';
    ST.paint(B.color, B.color2);
    $('#login').hidden = true; $('#app').hidden = false;
    var roleName = { owner: 'Owner', admin: 'Admin', staff: 'Staff' }[B.role];
    ['#sideAva', '#topAva'].forEach(function (s) { $(s).innerHTML = av(Math.max(1, lvIdx(9999) + 1)); });
    $('#sideName').textContent = $('#topName').textContent = B.name;
    $('#sideRole').textContent = $('#topWho').textContent = (B.me_name || '') + ' · ' + roleName;
    $('#hubLink').hidden = !me.super;
    $('#outBtn').innerHTML = icon('out') + 'Sign out';
    $('#topMore').innerHTML = icon('menu');
    var items = NAV.filter(function (n) { return admin || !n.a; });
    $('#sideNav').innerHTML = '<div class="group">Counter</div>' + items.map(function (n, i) {
      return (n.id === 'dash' ? '<div class="group">Manage</div>' : '') + '<a class="navlink" href="#' + n.id + '" data-v="' + n.id + '">' + icon(n.ic) + esc(n.t) + '</a>';
    }).join('');
    $('#tabbar').innerHTML = [['today', 'today', 'Today'], ['find', 'search', 'Find'], ['scan', 'scan', 'Scan'], ['new', 'plus', 'New'], ['more', admin ? 'more' : 'user', admin ? 'More' : 'Me']].map(function (t) {
      return '<button data-v="' + t[0] + '" class="' + (t[0] === 'scan' ? 'fab' : '') + '">' + icon(t[1]) + (t[0] === 'scan' ? '' : '<span>' + t[2] + '</span>') + '</button>';
    }).join('');
    $('#tabbar').onclick = function (e) { var b = e.target.closest('[data-v]'); if (!b) return; if (b.dataset.v === 'more') moreSheet(); else location.hash = b.dataset.v; };
    $('#topMore').onclick = moreSheet;
    $('#outBtn').onclick = signOut;
    try { menu = await q(sb.from('st_menu').select('*').eq('brand_id', B.id).order('sort')); } catch (e) { menu = []; }
    await loadBranches();
    window.addEventListener('hashchange', route);
    route();
  }
  async function loadBranches() {
    try { branches = (await q(sb.from('st_branches').select('*').eq('brand_id', B.id).order('sort'))).filter(function (x) { return x.active; }); } catch (e) { branches = []; }
    if (branch && !branches.some(function (x) { return x.id === branch; })) branch = '';
    if (branches.length === 1) branch = branches[0].id;
    var bn = branches.find(function (x) { return x.id === branch; });
    $$('.br-chip').forEach(function (x) { x.parentNode.removeChild(x); });
    if (branches.length < 2) return;
    var mk = function (cls) { var b = document.createElement('button'); b.className = 'br-chip ' + cls; b.innerHTML = '📍 ' + esc(bn ? bn.name : 'Pick branch'); b.onclick = function () { pickBranch(); }; return b; };
    $('.topbar').insertBefore(mk('btn soft sm'), $('#topMore'));
    $('.side-brand').after(mk('navlink'));
  }
  function pickBranch(then) {
    var s = ST.sheet('Which branch is this?', '<p class="muted" style="margin-bottom:12px">Visits on this device count for this branch. You can change it any time.</p><div class="list">' + branches.map(function (x) {
      return '<button class="item" data-b="' + x.id + '"><div class="ava sm">📍</div><span class="t grow">' + esc(x.name) + '</span>' + (x.id === branch ? '<span class="pill good">This one</span>' : '') + '</button>';
    }).join('') + '</div>');
    s.el.onclick = function (e) { var b = e.target.closest('[data-b]'); if (!b) return; branch = b.dataset.b; localStorage.setItem('st-br-' + slug, branch); s.close(); loadBranches(); ST.toast('Branch set', 'good'); if (then) then(); };
  }
  async function signOut() { stopCam(); await sb.auth.signOut(); location.reload(); }
  function moreSheet() {
    var items = NAV.filter(function (n) { return n.a && admin; });
    var s = ST.sheet(B.me_name || 'Menu', '<div class="list">' + items.map(function (n) { return '<a class="item" href="#' + n.id + '"><div class="ava sm">' + icon(n.ic) + '</div><span class="t grow">' + esc(n.t) + '</span>' + icon('next', 'faint') + '</a>'; }).join('') +
      (me.super ? '<a class="item" href="/"><div class="ava sm">' + icon('store') + '</div><span class="t grow">All brands</span></a>' : '') +
      '<button class="item" data-out><div class="ava sm">' + icon('out') + '</div><span class="t grow">Sign out</span></button></div>');
    s.el.querySelectorAll('.item svg.faint').forEach(function (x) { x.setAttribute('width', 18); });
    s.el.onclick = function (e) { if (e.target.closest('a.item')) s.close(); if (e.target.closest('[data-out]')) signOut(); };
  }
  function route() {
    var v = (location.hash || '').slice(1) || (admin && window.innerWidth >= 960 ? 'dash' : 'scan');
    var n = NAV.find(function (x) { return x.id === v; }); if (!n || (n.a && !admin)) v = 'scan';
    if (view === 'scan' && v !== 'scan') stopCam();
    clearInterval(refreshT); view = v; ST.closeSheets();
    $$('[data-v]').forEach(function (b) { b.classList.toggle('on', b.dataset.v === v); });
    $('#view').innerHTML = ''; window.scrollTo(0, 0);
    ({ scan: vScan, find: vFind, new: vNew, today: vToday, dash: vDash, customers: vCustomers, visits: vVisits, rewards: vRewards, messages: vMessages, team: vTeam, poster: vPoster, settings: vSettings })[v]();
  }

  /* ================================================================ counter: scan */
  function vScan() {
    $('#view').innerHTML = head('Scan a card') +
      '<div class="scanbox" id="sb"><div id="reader"></div><div class="frame" hidden><i></i><i></i><i></i><i></i></div><div class="laser"></div>' +
      '<div class="idle" id="idle"><div class="who">' + av(Math.max(1, Math.ceil((C.levels || 3) / 2))) + '</div><h3 style="color:#fff">Ready when you are</h3><p class="small" style="opacity:.75">Ask for the Wallet card and scan the QR.</p><button class="btn brand lg" id="camOn">' + icon('scan') + ' Start camera</button></div>' +
      '<div class="ctrl" hidden id="ctrl"><button class="btn sm" id="torch" hidden>' + icon('flash') + ' Light</button><button class="btn sm" id="camOff">' + icon('x') + ' Stop</button></div></div>' +
      '<div class="scan-hint"><p class="small muted">No camera? Type the card code or mobile.</p><form id="manual" class="row" style="max-width:520px;margin:10px auto 0"><input class="input grow" name="q" placeholder="Code like ' + esc(slug.replace(/[^a-z]/g, '').slice(0, 2).toUpperCase()) + '7KQ2MX or mobile" autocapitalize="characters"><button class="btn brand">Find</button></form></div>';
    $('#camOn').onclick = startCam; $('#camOff').onclick = stopCam;
    $('#manual').onsubmit = function (e) { e.preventDefault(); var v = e.target.q.value.trim(); if (v) findAndOpen(v); };
    if (sessionStorage.getItem('st-cam') === '1') startCam();
  }
  async function startCam() {
    if (!window.Html5Qrcode) { ST.toast('Scanner is still loading. Try again.'); return; }
    var box = $('#sb'); if (!box) return;
    $('#idle').hidden = true; $('#ctrl').hidden = false; box.querySelector('.frame').hidden = false;
    try {
      scanner = new Html5Qrcode('reader', { formatsToSupport: [0], verbose: false });
      await scanner.start({ facingMode: 'environment' }, { fps: 12, qrbox: function (w, h) { var s = Math.floor(Math.min(w, h) * .68); return { width: s, height: s }; }, aspectRatio: 1 }, onScan, function () { /* keep looking */ });
      box.classList.add('live'); sessionStorage.setItem('st-cam', '1');
      try {
        var caps = scanner.getRunningTrackCapabilities && scanner.getRunningTrackCapabilities();
        if (caps && caps.torch) { var tb = $('#torch'); tb.hidden = false; var on = false; tb.onclick = function () { on = !on; tb.classList.toggle('on', on); scanner.applyVideoConstraints({ advanced: [{ torch: on }] }); }; }
      } catch (e) { /* no torch */ }
    } catch (e) {
      stopCam(); ST.toast('Camera blocked. Allow the camera, or type the code.', 'bad');
    }
  }
  function stopCam() {
    var box = $('#sb'); sessionStorage.removeItem('st-cam');
    if (scanner) { var s = scanner; scanner = null; try { if (s.isScanning) s.stop().then(function () { s.clear(); }).catch(function () {}); } catch (e) { /* already stopped */ } }
    if (box) { box.classList.remove('live'); $('#idle').hidden = false; $('#ctrl').hidden = true; box.querySelector('.frame').hidden = true; }
  }
  var lastScan = '', lastAt = 0;
  async function onScan(text) {
    if (text === lastScan && Date.now() - lastAt < 4000) return;
    lastScan = text; lastAt = Date.now(); ST.buzz(30);
    try { scanner && scanner.pause(true); } catch (e) { /* not running */ }
    await findAndOpen(text, function () { try { scanner && scanner.resume(); } catch (e) { /* stopped */ } });
  }
  async function findAndOpen(qv, onclose) {
    try {
      var r = await ST.fn('lookup', { slug: slug, q: qv });
      if (!r.results.length) { ST.toast('No card found for “' + qv.slice(0, 20) + '”', 'bad'); if (onclose) onclose(); return; }
      if (r.results.length === 1) return openCustomer(r.results[0], onclose);
      var s = ST.sheet('Pick the customer', resultsList(r.results), { onclose: onclose });
      s.el.onclick = function (e) { var b = e.target.closest('[data-i]'); if (b) { s.close(); openCustomer(r.results[+b.dataset.i]); } };
    } catch (e) { ST.toast(ST.say(e), 'bad'); if (onclose) onclose(); }
  }
  function resultsList(rows) {
    return '<div class="list">' + rows.map(function (c, i) {
      return '<button class="item" data-i="' + i + '"><div class="ava">' + av(c.level, c.look) + '</div><div class="grow"><div class="t">' + esc(c.name) + '</div><div class="s">' + esc(c.phone) + ' · ' + esc(c.code) + '</div></div>' +
        '<div style="text-align:right"><div class="t num">' + c.orders + '</div><div class="s">' + esc(c.level_name) + '</div></div></button>';
    }).join('') + '</div>';
  }

  /* ================================================================ counter: customer sheet */
  function openCustomer(c, onclose) {
    var count = 1, pick = {}, amount = '';
    var s = ST.sheet(c.name, '', { onclose: onclose });
    function body() {
      var md = moodOf(c), pc = c.next_at ? Math.round((c.orders - c.prev_at) / Math.max(1, c.next_at - c.prev_at) * 100) : 100;
      var ready = (c.treats || []).filter(function (t) { return !t.redeemed; });
      var h = '<div class="cust-head"><div class="ava lg">' + av(c.level, c.look, md.id) + '</div><div class="grow"><div class="row wrap" style="gap:6px"><span class="pill brand">Lv ' + c.level + ' · ' + esc(c.level_name) + '</span><span class="pill">' + esc(md.label) + '</span>' + (c.pass_ok === false ? '<span class="pill warn">Card not synced</span>' : '') + '</div>' +
        '<p class="small muted" style="margin-top:6px">' + esc(c.code) + ' · ' + esc(c.phone) + ' · last ' + ST.ago(c.last_visit_at) + '</p></div><div class="center"><div style="font:800 30px var(--head)" class="num">' + c.orders + '</div><div class="tiny faint">visits</div></div></div>' +
        (c.next_name ? '<div style="margin-top:14px"><div class="meter"><i style="width:' + Math.max(3, pc) + '%"></i></div><p class="small muted" style="margin-top:6px"><b style="color:var(--ink)">' + c.next_left + '</b> more to <b style="color:var(--ink)">' + esc(c.next_name) + '</b></p></div>' : '<p class="small" style="margin-top:12px">' + icon('crown') + ' Top level reached</p>');
      h += '<div class="counter-card"><div class="row between"><b>Visits to add</b><div class="stepper"><button data-c="-1" aria-label="Less">−</button><b class="num" id="cnt">' + count + '</b><button data-c="1" aria-label="More">+</button></div></div>';
      if (menu.length && S.ask_items !== 'off') {
        var cats = {}; menu.filter(function (m) { return m.active; }).forEach(function (m) { (cats[m.category] = cats[m.category] || []).push(m); });
        h += '<div class="hr"></div><b>What did they get?</b> <span class="small faint">optional</span>';
        Object.keys(cats).forEach(function (k) {
          h += '<div class="cat">' + esc(k) + '</div><div class="chips">' + cats[k].map(function (m) {
            var n = pick[m.id] || 0;
            return '<span class="chip' + (n ? ' on' : '') + '"><button data-add="' + m.id + '">' + esc(m.name) + (n ? '<span class="q">' + n + '</span>' : '') + '</button>' + (n ? '<button class="minus" data-sub="' + m.id + '" aria-label="Remove one">−</button>' : '') + '</span>';
          }).join('') + '</div>';
        });
      }
      var auto = Object.keys(pick).reduce(function (a, id) { var m = menu.find(function (x) { return x.id === id; }); return m && m.price != null ? a + m.price * pick[id] : a; }, 0);
      h += '<div class="hr"></div><label class="field"><span>Bill (EGP) <span class="faint">optional</span></span><input id="amt" inputmode="decimal" placeholder="' + (auto ? auto : 'e.g. 250') + '" value="' + esc(amount) + '"></label>';
      h += '<div class="sp"></div><button class="btn brand lg block" id="addV">' + icon('plus') + ' Add ' + count + (count === 1 ? ' visit' : ' visits') + '</button></div>';
      if (ready.length) h += '<div class="counter-card"><b>' + icon('gift') + ' Treats ready</b>' + ready.map(function (t) {
        return '<div class="treat-row"><div class="grow"><div style="font-weight:650">' + esc(t.name) + '</div><div class="small muted">' + esc(t.order) + '</div></div><button class="btn soft sm" data-give="' + t.level + '">Give</button></div>';
      }).join('') + '</div>';
      h += '<div class="row wrap" style="margin-top:14px">' +
        (c.share_url ? '<a class="btn ghost sm" target="_blank" rel="noopener" href="https://wa.me/' + phoneIntl(c.phone) + '?text=' + encodeURIComponent('Your ' + B.name + ' card: ' + c.share_url) + '">' + icon('whatsapp') + ' Send card</a>' : '') +
        (c.share_url ? '<button class="btn ghost sm" data-qr>' + icon('qr') + ' Show card QR</button>' : '') +
        (admin ? '<button class="btn ghost sm" data-prof>' + icon('user') + ' Profile</button>' : '') + '</div>';
      s.body.innerHTML = h;
      s.body.querySelectorAll('.counter-card b svg, p svg').forEach(function (x) { x.setAttribute('style', 'width:17px;height:17px;vertical-align:-3px'); });
      var a = $('#amt', s.body); a.oninput = function () { amount = a.value; };
    }
    s.body.onclick = async function (e) {
      var t = e.target.closest('button'); if (!t) return;
      if (t.dataset.c) { count = Math.min(5, Math.max(1, count + +t.dataset.c)); body(); return; }
      if (t.dataset.add) { pick[t.dataset.add] = (pick[t.dataset.add] || 0) + 1; ST.buzz(6); body(); return; }
      if (t.dataset.sub) { pick[t.dataset.sub]--; if (!pick[t.dataset.sub]) delete pick[t.dataset.sub]; body(); return; }
      if (t.id === 'addV') return addVisit(false, t);
      if (t.dataset.give) return give(+t.dataset.give, t);
      if (t.dataset.prof !== undefined) { s.close(); return openProfile(c.code); }
      if (t.dataset.qr !== undefined) return cardQr(c);
    };
    async function addVisit(force, btn) {
      if (branches.length > 1 && !branch) return pickBranch(function () { addVisit(force, btn); });
      ST.busy(btn, true, 'Adding…');
      var items = Object.keys(pick).map(function (id) { return { menu_id: id, qty: pick[id] }; });
      try {
        var r = await ST.fn('visit', { slug: slug, id: c.id, count: count, items: items, amount: amount, force: force, branch_id: branch || null });
        if (r.ok === false && r.error === 'cooldown') {
          ST.busy(btn, false);
          var w = ST.sheet('Already counted?', '<p class="muted">This card got a visit <b>' + r.minutes_ago + ' min ago</b>. Visits need ' + r.cooldown + ' min between them, so the same order isn’t counted twice.</p><div class="sp2"></div>' +
            (admin ? '<button class="btn brand block" data-f>Count it anyway</button><div class="sp"></div>' : '<p class="small faint">Only an admin can count it anyway.</p><div class="sp"></div>') + '<button class="btn ghost block" data-x>OK</button>');
          w.el.onclick = function (ev) { if (ev.target.closest('[data-x]')) w.close(); if (ev.target.closest('[data-f]')) { w.close(); addVisit(true, $('#addV', s.body)); } };
          return;
        }
        done(r);
      } catch (er) { ST.busy(btn, false); ST.toast(ST.say(er), 'bad'); }
    }
    function done(r) {
      var n = r.customer; c = n; ST.buzz([20, 40, 20]);
      if (r.level_up) ST.confetti();
      var t = r.level_up && n.treats[n.level - 1];
      s.body.innerHTML = '<div class="success"><div class="big">' + icon('check') + '</div><h2>+' + (count + (r.bonus || 0)) + (count + (r.bonus || 0) === 1 ? ' visit' : ' visits') + '</h2><p class="muted" style="margin-top:4px">' + esc(n.name) + ' now has <b>' + n.orders + '</b>.' + (n.next_name ? ' ' + n.next_left + ' more to ' + esc(n.next_name) + '.' : '') + '</p>' +
        (r.bonus ? '<p class="pill brand" style="margin-top:10px">Bonus +' + r.bonus + ': ' + esc(r.bonus_why.join(', ')) + '</p>' : '') +
        (r.level_up ? '<div class="lvup"><div class="ava lg">' + av(n.level, n.look, 'thriving') + '</div><div><b style="font:800 19px var(--head)">Level up! ' + esc(n.level_name) + '</b><p class="small" style="opacity:.9;margin-top:4px">' + (t ? 'Give them: <b>' + esc(t.name) + '</b> · ' + esc(t.order) : '') + '</p></div></div>' : '') +
        (r.pushed ? '' : '<p class="pill warn" style="margin-top:12px">The Wallet card will update on the next sync.</p>') +
        '<div class="sp2"></div><div class="row">' + (t ? '<button class="btn soft grow" data-give="' + n.level + '">Give treat now</button>' : '') + '<button class="btn brand grow" data-ok>Done</button></div></div>';
      s.body.querySelector('[data-ok]').onclick = function () { s.close(); };
    }
    async function give(level, btn) {
      ST.busy(btn, true, '…');
      try { var r = await ST.fn('redeem', { slug: slug, id: c.id, level: level }); c = r.customer; ST.toast('Treat given', 'good'); s.close(); }
      catch (e) { ST.busy(btn, false); ST.toast(ST.say(e), 'bad'); }
    }
    body();
  }
  function cardQr(c) {
    ST.sheet('Scan to add the card', '<p class="muted center">The customer scans this with their phone camera, then taps “Add”.</p><div class="qr qr-big" style="margin-top:14px">' +
      ST.qr(c.share_url, { color: B.color2, eye: B.color, logo: ST.qrLogo(av(c.level, c.look)), logoBg: B.color }) + '</div>');
  }

  /* ================================================================ counter: find */
  function vFind() {
    $('#view').innerHTML = head('Find a customer') + '<div class="search">' + icon('search') + '<input class="input" id="fq" placeholder="Name, mobile or card code" autocomplete="off"></div><div class="sp"></div><div id="fr"></div>';
    var t, inp = $('#fq'); inp.focus();
    inp.oninput = function () {
      clearTimeout(t); var v = inp.value.trim();
      if (v.length < 2) { $('#fr').innerHTML = ''; return; }
      $('#fr').innerHTML = '<div class="skel" style="height:70px"></div>';
      t = setTimeout(async function () {
        try {
          var r = await ST.fn('lookup', { slug: slug, q: v });
          if (inp.value.trim() !== v) return;
          $('#fr').innerHTML = r.results.length ? resultsList(r.results) : '<div class="empty"><div class="big">🤷</div>No one found. <a href="#new" class="link">Make a new card</a></div>';
          $('#fr').onclick = function (e) { var b = e.target.closest('[data-i]'); if (b) openCustomer(r.results[+b.dataset.i]); };
        } catch (e) { $('#fr').innerHTML = '<p class="muted">' + esc(ST.say(e)) + '</p>'; }
      }, 280);
    };
  }

  /* ================================================================ counter: new card */
  function vNew() {
    $('#view').innerHTML = head('New card') + '<div class="grid" style="grid-template-columns:minmax(0,560px)"><form class="card col" id="nf" style="gap:14px">' +
      '<div class="row"><div class="ava lg">' + av(Math.max(1, Math.ceil((C.levels || 3) / 2))) + '</div><p class="muted">Make a Wallet card for a customer. They scan the QR to add it to their phone.</p></div>' +
      '<label class="field"><span>Name</span><input name="name" required maxlength="60" autocomplete="off"></label>' +
      '<label class="field"><span>Mobile</span><input name="phone" type="tel" inputmode="tel" required placeholder="01x xxxx xxxx" autocomplete="off"></label>' +
      '<button class="btn brand lg block">' + icon('plus') + ' Make card</button></form><div id="nr"></div></div>' +
      '<p class="small muted" style="margin-top:16px">Or let customers sign up themselves: <a class="link" href="/b/' + slug + '/join" target="_blank">' + location.host + '/b/' + slug + '/join</a></p>';
    $('#nf').onsubmit = async function (e) {
      e.preventDefault(); var f = e.target, btn = f.querySelector('button');
      ST.busy(btn, true, 'Making the card…');
      try {
        var r = await ST.fn('customer_create', { slug: slug, name: f.name.value, phone: f.phone.value });
        var c = r.customer; ST.busy(btn, false); f.reset();
        if (!r.existed) ST.confetti();
        $('#nr').innerHTML = '<div class="card center"><span class="pill ' + (r.existed ? 'warn' : 'good') + '">' + (r.existed ? 'This mobile already has a card' : 'Card ready') + '</span><h2 style="margin-top:10px">' + esc(c.name) + '</h2>' +
          '<p class="muted small">Scan with the phone camera, then tap “Add”.</p>' +
          (c.share_url ? '<div class="qr qr-big" style="margin-top:12px">' + ST.qr(c.share_url, { color: B.color2, eye: B.color, logo: ST.qrLogo(av(Math.max(1, Math.ceil((C.levels || 3) / 2)))), logoBg: B.color }) + '</div>' : '') +
          '<div class="row wrap" style="justify-content:center;margin-top:12px">' +
          (c.share_url ? '<a class="btn ghost sm" target="_blank" rel="noopener" href="https://wa.me/' + phoneIntl(c.phone) + '?text=' + encodeURIComponent('Your ' + B.name + ' card: ' + c.share_url + (r.char_url ? '\nMeet ' + B.char_name + ': ' + r.char_url : '')) + '">' + icon('whatsapp') + ' Send on WhatsApp</a>' : '') +
          '<button class="btn brand sm" id="firstV">' + icon('plus') + ' Add first visit</button></div></div>';
        $('#firstV').onclick = function () { openCustomer(c); };
      } catch (er) { ST.busy(btn, false); ST.toast(ST.say(er), 'bad'); }
    };
  }

  /* ================================================================ counter: today */
  function vToday() {
    $('#view').innerHTML = head('Today', '<button class="btn ghost sm" id="rf">' + icon('refresh') + ' Refresh</button>') + '<div id="td"><div class="skel" style="height:120px"></div></div>';
    $('#rf').onclick = load;
    async function load() {
      try {
        var r = await ST.fn('today', { slug: slug });
        $('#td').innerHTML = '<div class="grid g4">' + stat('Visits today', ST.num(r.visits), '<span class="d">' + r.mine + ' by you</span>', true) + stat('New cards', ST.num(r.new_customers)) + stat('Treats given', ST.num(r.redeems)) + stat('Sales', r.sales ? ST.egp(r.sales) : '—') + '</div>' +
          '<div class="section-title"><h2>Live</h2><span class="small faint">updates every minute</span></div>' +
          (r.feed.length ? '<div class="list">' + r.feed.map(function (v) {
            var l = lvOf(v.orders || 0);
            return '<div class="item"><div class="ava">' + av(l.level) + '</div><div class="grow"><div class="t">' + esc(v.who || 'Customer') + '</div><div class="s">+' + v.delta + (v.bonus ? ' (bonus ' + v.bonus + ')' : '') + ' · by ' + esc(v.by || '—') + '</div></div><span class="small faint">' + ST.ago(v.at) + '</span></div>';
          }).join('') + '</div>' : '<div class="card empty"><div class="big">☕</div>No visits yet today. The first scan shows up here.</div>');
      } catch (e) { $('#td').innerHTML = '<p class="muted">' + esc(ST.say(e)) + '</p>'; }
    }
    load(); refreshT = setInterval(function () { if (!document.hidden) load(); }, 60000);
  }

  /* ================================================================ admin: dashboard */
  var range = 30;
  function vDash() {
    $('#view').innerHTML = head('Dashboard', '<div class="seg" id="rg">' + [7, 30, 90].map(function (d) { return '<button data-d="' + d + '" class="' + (d === range ? 'on' : '') + '">' + d + ' days</button>'; }).join('') + '</div>') + '<div id="db"><div class="grid g4">' + '<div class="skel" style="height:100px"></div>'.repeat(4) + '</div></div>';
    $('#rg').onclick = function (e) { var b = e.target.closest('[data-d]'); if (b) { range = +b.dataset.d; vDash(); } };
    load();
    async function load() {
      var d;
      try { d = await q(sb.rpc('st_dash', { p_brand: B.id, p_days: range })); } catch (e) { $('#db').innerHTML = '<p class="muted">' + esc(ST.say(e)) + '</p>'; return; }
      var k = d.k, ret = k.active ? Math.round(k.returning_active / k.active * 100) : 0;
      var h = (d.pass_failed ? '<div class="card tint row" style="margin-bottom:14px"><span class="pill warn">' + d.pass_failed + ' cards not synced</span><span class="grow small muted">Their Wallet card missed an update.</span><button class="btn soft sm" id="fixAll">' + icon('refresh') + ' Sync them</button></div>' : '');
      h += '<div class="grid g4">' + stat('Visits', ST.num(k.orders), delta(k.orders, k.orders_prev), true) + stat('Sales', k.revenue ? ST.egp(k.revenue) : '—', delta(k.revenue, k.revenue_prev)) +
        stat('Customers who came', ST.num(k.active), delta(k.active, k.active_prev)) + stat('New cards', ST.num(k.new_customers), delta(k.new_customers, k.new_prev)) +
        stat('Came back', ret + '%', '<span class="d">of customers who came had 2+ visits</span>') + stat('Average bill', k.ticket ? ST.egp(k.ticket) : '—', k.ticket ? delta(k.ticket, k.ticket_prev) : '') +
        stat('Treats given', ST.num(k.redeems)) + stat('Opened their character', ST.num(k.pages_opened), '<span class="d">of ' + ST.num(k.customers) + ' cards</span>') +
        stat('Friends invited', ST.num(k.invited || 0), '<span class="d">' + ST.num(k.invited_came || 0) + ' came in</span>') + stat('Fed their character', ST.num(k.fed_recently || 0), '<span class="d">today or yesterday</span>') + '</div>';
      var mx = Math.max.apply(null, d.by_day.map(function (x) { return x.orders; }).concat([1]));
      h += '<div class="grid" style="grid-template-columns:minmax(0,2fr) minmax(0,1fr);margin-top:14px" id="dg1"><div class="card"><div class="row between"><h3>Visits per day</h3><span class="small faint">hover a bar</span></div><div class="bars">' + d.by_day.map(function (x) {
        var dt = new Date(x.d + 'T12:00:00'); return '<div class="b' + (x.orders ? '' : ' zero') + '" style="height:' + (x.orders / mx * 100) + '%" data-tip="' + dt.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) + ': ' + x.orders + ' visits' + (x.revenue ? ' · ' + ST.egp(x.revenue) : '') + (x.new ? ' · ' + x.new + ' new' : '') + '"></div>';
      }).join('') + '</div><div class="axis"><span>' + new Date(d.by_day[0].d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) + '</span><span>Today</span></div></div>';
      var hm = 0; for (var i = 0; i < 24; i++) hm = Math.max(hm, d.by_hour[i] || 0);
      h += '<div class="card"><h3>Busy hours</h3><div class="hours" style="margin-top:14px">' + Array.from({ length: 24 }, function (_, i) { var n = d.by_hour[i] || 0; return '<i style="opacity:' + (n ? .18 + .82 * n / hm : .07) + '" data-tip="' + (i % 12 || 12) + (i < 12 ? 'am' : 'pm') + ': ' + n + '"></i>'; }).join('') + '</div><div class="axis"><span>12am</span><span>6am</span><span>12pm</span><span>6pm</span><span>11pm</span></div>';
      var busiest = Object.keys(d.by_hour).sort(function (a, b) { return d.by_hour[b] - d.by_hour[a]; })[0];
      h += (busiest !== undefined ? '<p class="small muted" style="margin-top:12px">Busiest at <b style="color:var(--ink)">' + (busiest % 12 || 12) + (busiest < 12 ? 'am' : 'pm') + '</b>.</p>' : '') + '</div></div>';
      // levels
      var per = S.levels.map(function () { return 0; }), zero = 0;
      Object.keys(d.by_orders).forEach(function (o) { var i = lvIdx(+o); if (i < 0) zero += d.by_orders[o]; else per[i] += d.by_orders[o]; });
      var pm = Math.max.apply(null, per.concat([zero, 1]));
      h += '<div class="grid g2" style="margin-top:14px" id="dg2"><div class="card"><h3>Where customers are</h3><div style="margin-top:10px">' +
        '<div class="hbar"><span class="small">Not visited yet</span><div class="meter"><i style="width:' + zero / pm * 100 + '%;background:var(--ink3)"></i></div><b class="num small">' + zero + '</b></div>' +
        S.levels.map(function (l, i) { return '<div class="hbar"><span class="small ellipsis">' + (i + 1) + '. ' + esc(l.name) + '</span><div class="meter"><i style="width:' + per[i] / pm * 100 + '%"></i></div><b class="num small">' + per[i] + '</b></div>'; }).join('') + '</div></div>';
      var tm = Math.max.apply(null, d.top_items.map(function (x) { return +x.qty; }).concat([1]));
      h += '<div class="card"><h3>Top items</h3>' + (d.top_items.length ? '<div style="margin-top:10px">' + d.top_items.slice(0, 8).map(function (x) {
        return '<div class="hbar"><span class="small ellipsis">' + esc(x.name) + '</span><div class="meter"><i style="width:' + x.qty / tm * 100 + '%"></i></div><b class="num small">' + x.qty + '</b></div>';
      }).join('') + '</div><p class="tiny faint" style="margin-top:8px">From items picked at the counter.</p>' : '<p class="small muted">Pick items at the counter to see what sells.</p>') + '</div></div>';
      var bb = d.by_branch || [];
      if (bb.length > 1 || (bb.length === 1 && bb[0].name !== 'No branch')) {
        var bm = Math.max.apply(null, bb.map(function (x) { return x.orders; }).concat([1]));
        h += '<div class="card" style="margin-top:14px"><h3>Branches</h3><div style="margin-top:10px">' + bb.map(function (x) { return '<div class="hbar"><span class="small ellipsis">' + esc(x.name) + '</span><div class="meter"><i style="width:' + x.orders / bm * 100 + '%"></i></div><b class="num small">' + x.orders + (x.revenue ? ' · ' + ST.egp(x.revenue) : '') + '</b></div>'; }).join('') + '</div></div>';
      }
      var sm = Math.max.apply(null, d.by_staff.map(function (x) { return x.orders; }).concat([1]));
      h += '<div class="card" style="margin-top:14px"><h3>Team</h3>' + (d.by_staff.length ? '<div style="margin-top:10px">' + d.by_staff.map(function (x) {
        return '<div class="hbar"><span class="small ellipsis">' + esc(x.name) + '</span><div class="meter"><i style="width:' + x.orders / sm * 100 + '%"></i></div><b class="num small">' + x.orders + '</b></div>';
      }).join('') + '</div>' : '<p class="small muted">No visits in this time.</p>') + '</div>';
      h += '<p class="tiny faint" style="margin-top:14px">All time: ' + ST.num(k.customers) + ' cards · ' + ST.num(k.orders_all) + ' visits' + (k.revenue_all ? ' · ' + ST.egp(k.revenue_all) : '') + ' · ' + ST.num(k.returning_all) + ' came back at least once.</p>';
      $('#db').innerHTML = h;
      if (window.innerWidth < 760) { ['#dg1', '#dg2'].forEach(function (s) { $(s).style.gridTemplateColumns = '1fr'; }); }
      var fx = $('#fixAll'); if (fx) fx.onclick = async function () {
        ST.busy(fx, true, 'Syncing…');
        var bad = await q(sb.from('st_customers').select('id').eq('brand_id', B.id).eq('pass_ok', false).limit(300));
        var ok = 0; for (var i = 0; i < bad.length; i++) { try { var r = await ST.fn('resync', { slug: slug, id: bad[i].id }); if (r.pushed) ok++; } catch (e) { /* keep going */ } }
        ST.toast(ok + ' of ' + bad.length + ' synced', ok === bad.length ? 'good' : ''); vDash();
      };
    }
  }

  /* ================================================================ admin: customers */
  var seg = 'all';
  function vCustomers() {
    $('#view').innerHTML = head('Customers', '<button class="btn ghost sm" id="exp">' + icon('copy') + ' Export CSV</button><a class="btn brand sm" href="#new">' + icon('plus') + ' New card</a>') +
      '<div class="search">' + icon('search') + '<input class="input" id="cq" placeholder="Search name, mobile or code"></div><div class="sp"></div>' +
      '<div class="seg-scroll"><div class="seg" id="sg"></div></div><div class="sp"></div><div id="cl"><div class="skel" style="height:200px"></div></div>';
    var all = [];
    var SEG = [
      ['all', 'All', function () { return true; }],
      ['new', 'New', function (c) { return ST.days(c.created_at) < 14; }],
      ['regular', 'Regulars', function (c) { return c.orders >= 3 && ST.days(c.last_visit_at) < 30; }],
      ['risk', 'Slipping away', function (c) { var d = ST.days(c.last_visit_at); return c.orders > 0 && d >= 21 && d < 60; }],
      ['lost', 'Gone quiet', function (c) { return c.orders > 0 && ST.days(c.last_visit_at) >= 60; }],
      ['none', 'Never came', function (c) { return !c.orders; }],
      ['nopin', 'Not opened character', function (c) { return !c.pin_set; }]
    ];
    function draw() {
      var qv = $('#cq').value.trim().toLowerCase(), f = SEG.find(function (s) { return s[0] === seg; })[2];
      $('#sg').innerHTML = SEG.map(function (s) { return '<button data-s="' + s[0] + '" class="' + (s[0] === seg ? 'on' : '') + '">' + s[1] + ' <span class="faint">' + all.filter(s[2]).length + '</span></button>'; }).join('');
      var rows = all.filter(f).filter(function (c) { return !qv || (c.name + ' ' + c.phone + ' ' + c.code).toLowerCase().indexOf(qv) >= 0; });
      $('#cl').innerHTML = rows.length ? '<div class="list">' + rows.slice(0, 300).map(function (c) {
        var l = lvOf(c.orders);
        return '<button class="item" data-code="' + esc(c.code) + '"><div class="ava">' + av(l.level, c.look) + '</div><div class="grow" style="min-width:0"><div class="t ellipsis">' + esc(c.name) + (c.pass_ok ? '' : ' <span class="pill warn">not synced</span>') + '</div><div class="s ellipsis">' + esc(c.phone) + ' · ' + esc(l.name) + '</div></div>' +
          '<div style="text-align:right;flex:none"><div class="t num">' + c.orders + '</div><div class="s">' + ST.ago(c.last_visit_at) + '</div></div></button>';
      }).join('') + '</div>' + (rows.length > 300 ? '<p class="small faint center" style="margin-top:10px">Showing 300 of ' + rows.length + '. Search to narrow down.</p>' : '') : '<div class="card empty"><div class="big">🫥</div>No customers here.</div>';
    }
    $('#sg').onclick = function (e) { var b = e.target.closest('[data-s]'); if (b) { seg = b.dataset.s; draw(); } };
    $('#cq').oninput = draw;
    $('#cl').onclick = function (e) { var b = e.target.closest('[data-code]'); if (b) openProfile(b.dataset.code, function () { vCustomers(); }); };
    $('#exp').onclick = function () {
      download(slug + '-customers.csv', csv([['Name', 'Mobile', 'Code', 'Visits', 'Level', 'Joined', 'Last visit']].concat(all.map(function (c) { return [c.name, c.phone, c.code, c.orders, lvOf(c.orders).name, c.created_at, c.last_visit_at]; }))), 'text/csv');
    };
    q(sb.from('st_customers').select('id, code, name, phone, orders, created_at, last_visit_at, pass_ok, pin_set, look').eq('brand_id', B.id).order('last_visit_at', { ascending: false, nullsFirst: false }).limit(5000))
      .then(function (r) { all = r; draw(); }).catch(function (e) { $('#cl').innerHTML = '<p class="muted">' + esc(ST.say(e)) + '</p>'; });
  }

  async function openProfile(code, after) {
    var s = ST.sheet('Customer', '<div class="skel" style="height:200px"></div>', { wide: true, onclose: function () { if (changed && after) after(); } });
    var changed = false, c;
    async function load() {
      try { c = (await ST.fn('lookup', { slug: slug, q: code })).results[0]; } catch (e) { s.body.innerHTML = esc(ST.say(e)); return; }
      if (!c) { s.body.innerHTML = '<p class="muted">Not found.</p>'; return; }
      var vs = await q(sb.from('st_visits').select('id, created_at, delta, bonus, amount, staff_name, source, undone, note, st_visit_items(name, qty)').eq('customer_id', c.id).order('id', { ascending: false }).limit(60));
      var md = moodOf(c), spent = vs.filter(function (v) { return !v.undone; }).reduce(function (a, v) { return a + (+v.amount || 0); }, 0);
      s.el.querySelector('.sheet-head h2').textContent = c.name;
      s.body.innerHTML = '<div class="cust-head"><div class="ava lg">' + av(c.level, c.look, md.id) + '</div><div class="grow"><div class="row wrap" style="gap:6px"><span class="pill brand">Lv ' + c.level + ' · ' + esc(c.level_name) + '</span><span class="pill">' + esc(md.label) + '</span>' +
        (c.pin_set ? '<span class="pill good">Character opened</span>' : '<span class="pill">No PIN yet</span>') + (c.pass_ok === false ? '<span class="pill warn">Card not synced</span>' : '') + '</div>' +
        '<p class="small muted" style="margin-top:6px">' + esc(c.code) + ' · joined ' + ST.when(c.created_at) + (c.look && c.look.nickname ? ' · calls it “' + esc(c.look.nickname) + '”' : '') + '</p></div></div>' +
        '<div class="grid g4" style="margin-top:14px">' + stat('Visits', c.orders) + stat('Last visit', ST.ago(c.last_visit_at)) + stat('Spent', spent ? ST.egp(spent) : '—') + stat('Treats', (c.treats.filter(function (t) { return t.redeemed; }).length) + ' / ' + c.treats.length) + '</div>' +
        '<div class="row wrap" style="margin-top:14px"><button class="btn brand sm" data-a="visit">' + icon('plus') + ' Add visit</button>' +
        (c.share_url ? '<a class="btn ghost sm" target="_blank" rel="noopener" href="https://wa.me/' + phoneIntl(c.phone) + '?text=' + encodeURIComponent('Your ' + B.name + ' card: ' + c.share_url) + '">' + icon('whatsapp') + ' Send card</a><button class="btn ghost sm" data-a="qr">' + icon('qr') + ' Card QR</button>' : '') +
        '<button class="btn ghost sm" data-a="char">' + icon('link') + ' Character link</button><button class="btn ghost sm" data-a="sync">' + icon('refresh') + ' Sync card</button>' +
        (c.pin_set ? '<button class="btn ghost sm" data-a="pin">' + icon('key') + ' Reset PIN</button>' : '') + '</div>' +
        '<div class="grid g2" style="margin-top:14px" id="pg"><form class="card col" id="ed" style="gap:12px"><h3>Edit</h3>' +
        '<label class="field"><span>Name</span><input name="name" value="' + esc(c.name) + '"></label><label class="field"><span>Mobile</span><input name="phone" value="' + esc(c.phone) + '"></label>' +
        '<label class="field"><span>Visits</span><input name="orders" type="number" min="0" max="9999" value="' + c.orders + '"><small>Changing this is logged and updates the Wallet card.</small></label>' +
        '<div class="row"><button class="btn brand grow">Save</button><button type="button" class="btn danger" data-a="del">' + icon('trash') + '</button></div></form>' +
        '<div class="card"><h3>Treats</h3>' + (c.treats.length ? c.treats.map(function (t) { return '<div class="treat-row"><div class="grow"><b>' + esc(t.name) + '</b><div class="small muted">' + esc(t.order) + '</div></div>' + (t.redeemed ? '<span class="pill">Given</span>' : '<button class="btn soft sm" data-give="' + t.level + '">Give</button>') + '</div>'; }).join('') : '<p class="small muted">Nothing unlocked yet.</p>') + '</div></div>' +
        '<div class="card" style="margin-top:14px"><h3>History</h3>' + (vs.length ? '<div class="scroll-x"><table class="table" style="margin-top:8px"><thead><tr><th>When</th><th>Visits</th><th>Items</th><th>Bill</th><th>By</th><th></th></tr></thead><tbody>' + vs.map(function (v) {
          return '<tr style="' + (v.undone ? 'opacity:.4;text-decoration:line-through' : '') + '"><td class="small">' + ST.when(v.created_at) + '</td><td class="num">' + (v.delta > 0 ? '+' : '') + v.delta + (v.bonus ? ' <span class="pill brand">+' + v.bonus + '</span>' : '') + '</td><td class="small">' + esc((v.st_visit_items || []).map(function (i) { return (i.qty > 1 ? i.qty + '× ' : '') + i.name; }).join(', ') || (v.note || '')) + '</td>' +
            '<td class="num small">' + (v.amount != null ? ST.egp(v.amount) : '—') + '</td><td class="small">' + esc(v.staff_name || v.source) + '</td><td>' + (!v.undone && v.source !== 'admin' ? '<button class="btn ghost sm icon" data-undo="' + v.id + '" title="Undo">' + icon('undo') + '</button>' : '') + '</td></tr>';
        }).join('') + '</tbody></table></div>' : '<p class="small muted">No visits yet.</p>') + '</div>';
      if (window.innerWidth < 760) $('#pg', s.body).style.gridTemplateColumns = '1fr';
      $('#ed', s.body).onsubmit = async function (e) {
        e.preventDefault(); var f = e.target, btn = f.querySelector('button');
        ST.busy(btn, true, 'Saving…');
        try { var r = await ST.fn('customer_update', { slug: slug, id: c.id, name: f.name.value, phone: f.phone.value, orders: +f.orders.value }); changed = true; ST.toast(r.pushed ? 'Saved and card updated' : 'Saved. Card sync failed.', r.pushed ? 'good' : 'bad'); load(); }
        catch (er) { ST.busy(btn, false); ST.toast(ST.say(er), 'bad'); }
      };
    }
    s.body.onclick = async function (e) {
      var b = e.target.closest('button'); if (!b || !c) return;
      var a = b.dataset.a;
      try {
        if (a === 'visit') { s.close(); openCustomer(c); }
        else if (a === 'qr') cardQr(c);
        else if (a === 'char') ST.copy(location.origin + '/c/' + c.token);
        else if (a === 'sync') { ST.busy(b, true, 'Syncing…'); var r = await ST.fn('resync', { slug: slug, id: c.id }); ST.toast(r.pushed ? 'Card updated' : 'Sync failed', r.pushed ? 'good' : 'bad'); changed = true; load(); }
        else if (a === 'pin') { if (await ST.confirm('Reset PIN?', c.name + ' will make a new PIN next time they open their character.', 'Reset')) { await ST.fn('pin_reset', { slug: slug, id: c.id }); ST.toast('PIN reset', 'good'); load(); } }
        else if (a === 'del') { if (await ST.confirm('Delete ' + c.name + '?', 'Their Wallet card stops working and their visits are deleted. This can’t be undone.', 'Delete', true)) { await ST.fn('customer_delete', { slug: slug, id: c.id }); changed = true; ST.toast('Deleted'); s.close(); } }
        else if (b.dataset.undo) { if (await ST.confirm('Undo this visit?', 'The visits go back down and the Wallet card updates.', 'Undo')) { await ST.fn('visit_undo', { slug: slug, visit_id: +b.dataset.undo }); changed = true; ST.toast('Visit undone', 'good'); load(); } }
        else if (b.dataset.give) { await ST.fn('redeem', { slug: slug, id: c.id, level: +b.dataset.give }); ST.toast('Treat given', 'good'); load(); }
      } catch (er) { ST.busy(b, false); ST.toast(ST.say(er), 'bad'); }
    };
    load();
  }

  /* ================================================================ admin: visits log */
  function vVisits() {
    var days = 7;
    $('#view').innerHTML = head('Visits', '<div class="seg" id="vr">' + [[1, 'Today'], [7, '7 days'], [30, '30 days']].map(function (d) { return '<button data-d="' + d[0] + '" class="' + (d[0] === days ? 'on' : '') + '">' + d[1] + '</button>'; }).join('') + '</div><button class="btn ghost sm" id="vx">' + icon('copy') + ' CSV</button>') + '<div id="vl"><div class="skel" style="height:200px"></div></div>';
    var rows = [];
    async function load() {
      var since = new Date(); since.setHours(0, 0, 0, 0); since.setDate(since.getDate() - (days - 1));
      try { rows = await q(sb.from('st_visits').select('id, created_at, delta, bonus, amount, staff_name, source, undone, note, customer_id, st_customers(name, code), st_visit_items(name, qty)').eq('brand_id', B.id).gte('created_at', since.toISOString()).order('id', { ascending: false }).limit(500)); }
      catch (e) { $('#vl').innerHTML = esc(ST.say(e)); return; }
      var live = rows.filter(function (v) { return !v.undone && v.source !== 'admin'; });
      $('#vl').innerHTML = '<div class="grid g3" style="margin-bottom:14px">' + stat('Visits', ST.num(live.reduce(function (a, v) { return a + v.delta; }, 0))) + stat('Scans', ST.num(live.length)) + stat('Sales', ST.egp(live.reduce(function (a, v) { return a + (+v.amount || 0); }, 0))) + '</div>' +
        (rows.length ? '<div class="card" style="padding:6px 8px"><div class="scroll-x"><table class="table"><thead><tr><th>When</th><th>Customer</th><th>Visits</th><th>Items</th><th>Bill</th><th>By</th><th></th></tr></thead><tbody>' + rows.map(function (v) {
          return '<tr style="' + (v.undone ? 'opacity:.4;text-decoration:line-through' : '') + '"><td class="small" style="white-space:nowrap">' + ST.when(v.created_at) + '</td><td><button class="link" data-code="' + esc(v.st_customers && v.st_customers.code) + '">' + esc(v.st_customers ? v.st_customers.name : '—') + '</button></td>' +
            '<td class="num">' + (v.delta > 0 ? '+' : '') + v.delta + (v.bonus ? ' <span class="pill brand">+' + v.bonus + '</span>' : '') + '</td><td class="small">' + esc((v.st_visit_items || []).map(function (i) { return (i.qty > 1 ? i.qty + '× ' : '') + i.name; }).join(', ') || v.note || '') + '</td>' +
            '<td class="num small">' + (v.amount != null ? ST.egp(v.amount) : '—') + '</td><td class="small">' + esc(v.staff_name || v.source) + '</td><td>' + (!v.undone && v.source !== 'admin' ? '<button class="btn ghost sm icon" data-undo="' + v.id + '" title="Undo">' + icon('undo') + '</button>' : '') + '</td></tr>';
        }).join('') + '</tbody></table></div></div>' : '<div class="card empty"><div class="big">🧾</div>No visits in this time.</div>');
    }
    $('#vr').onclick = function (e) { var b = e.target.closest('[data-d]'); if (b) { days = +b.dataset.d; $$('#vr button').forEach(function (x) { x.classList.toggle('on', x === b); }); load(); } };
    $('#vx').onclick = function () { download(slug + '-visits.csv', csv([['When', 'Customer', 'Code', 'Visits', 'Bonus', 'Items', 'Bill', 'By', 'Undone']].concat(rows.map(function (v) { return [v.created_at, v.st_customers && v.st_customers.name, v.st_customers && v.st_customers.code, v.delta, v.bonus, (v.st_visit_items || []).map(function (i) { return i.qty + 'x ' + i.name; }).join('; '), v.amount, v.staff_name || v.source, v.undone]; }))), 'text/csv'); };
    $('#vl').onclick = async function (e) {
      var c = e.target.closest('[data-code]'); if (c) return openProfile(c.dataset.code, load);
      var u = e.target.closest('[data-undo]'); if (!u) return;
      if (await ST.confirm('Undo this visit?', 'The visits go back down and the Wallet card updates.', 'Undo')) {
        try { await ST.fn('visit_undo', { slug: slug, visit_id: +u.dataset.undo }); ST.toast('Visit undone', 'good'); load(); } catch (er) { ST.toast(ST.say(er), 'bad'); }
      }
    };
    load();
  }

  /* ================================================================ admin: rewards, item rules, menu */
  var rtab = 'levels';
  function vRewards() {
    $('#view').innerHTML = head('Rewards & menu', '<div class="seg" id="rt">' + [['levels', 'Levels & treats'], ['rules', 'Item bonuses'], ['menu', 'Menu']].map(function (t) { return '<button data-t="' + t[0] + '" class="' + (t[0] === rtab ? 'on' : '') + '">' + t[1] + '</button>'; }).join('') + '</div>') + '<div id="rw"></div>';
    $('#rt').onclick = function (e) { var b = e.target.closest('[data-t]'); if (b) { rtab = b.dataset.t; vRewards(); } };
    ({ levels: rLevels, rules: rRules, menu: rMenu })[rtab]();
  }
  function rLevels() {
    var L = JSON.parse(JSON.stringify(S.levels));
    $('#rw').innerHTML = '<p class="muted" style="margin-bottom:14px">Each level is a new look for ' + esc(B.char_name) + ' and a treat. Visit counts are fixed because the card pictures are drawn for them.</p>' +
      L.map(function (l, i) {
        return '<div class="card lvl-editor" style="margin-bottom:12px" data-i="' + i + '"><div><div class="ava">' + av(i + 1) + '</div><p class="tiny faint center" style="margin-top:6px">visit ' + l.at + '</p></div><div class="grid g2">' +
          '<label class="field"><span>Level name</span><input data-k="name" value="' + esc(l.name) + '" maxlength="40"></label>' +
          '<label class="field"><span>Treat name</span><input data-k="secret" value="' + esc(l.secret) + '" maxlength="30"></label>' +
          '<label class="field" style="grid-column:1/-1"><span>What they get</span><input data-k="order" value="' + esc(l.order) + '" maxlength="200"></label>' +
          '<label class="field"><span>Phone alert when they reach it</span><input data-k="msg" value="' + esc(l.msg) + '" maxlength="200"></label>' +
          '<label class="field"><span>“… visits and ___” (countdown)</span><input data-k="place" value="' + esc(l.place) + '" maxlength="60"></label>' +
          '<label class="field" style="grid-column:1/-1"><span>Secret note (back of card)</span><textarea data-k="back" maxlength="400" rows="2">' + esc(l.back) + '</textarea></label></div></div>';
      }).join('') + '<button class="btn brand lg" id="svL">' + icon('check') + ' Save levels</button>';
    if (window.innerWidth < 600) $$('.lvl-editor').forEach(function (x) { x.style.gridTemplateColumns = '1fr'; });
    $('#rw').oninput = function (e) { var k = e.target.dataset.k, i = e.target.closest('[data-i]'); if (k && i) L[+i.dataset.i][k] = e.target.value; };
    $('#svL').onclick = async function () { var b = this; ST.busy(b, true, 'Saving…'); try { var r = await ST.fn('settings_save', { slug: slug, data: { levels: L } }); S = B.settings = r.data; ST.toast('Saved. Cards update on the next visit.', 'good'); } catch (e) { ST.toast(ST.say(e), 'bad'); } ST.busy(b, false); };
  }
  function rRules() {
    var R = JSON.parse(JSON.stringify(S.rules || []));
    function draw() {
      $('#rw').innerHTML = '<p class="muted" style="margin-bottom:14px">Give extra visits for certain items. <b>Extra</b>: every time they buy it. <b>Collect</b>: once, after trying several items.</p>' +
        (menu.length ? '' : '<div class="card tint" style="margin-bottom:14px">Add your menu first (Menu tab) to pick items here.</div>') +
        R.map(function (r, i) {
          return '<div class="card" style="margin-bottom:12px" data-i="' + i + '"><div class="row wrap"><input class="input grow" data-k="label" value="' + esc(r.label) + '" placeholder="Name, e.g. Try all sauces" maxlength="40" style="min-width:180px">' +
            '<div class="seg"><button data-kind="extra" class="' + (r.kind === 'extra' ? 'on' : '') + '">Extra</button><button data-kind="collect" class="' + (r.kind === 'collect' ? 'on' : '') + '">Collect</button></div>' +
            '<label class="switch" title="On"><input type="checkbox" data-k="active"' + (r.active ? ' checked' : '') + '><i></i></label><button class="btn danger sm icon" data-del>' + icon('trash') + '</button></div>' +
            '<div class="chips" style="margin-top:12px">' + menu.map(function (m) { var on = r.items.indexOf(m.id) >= 0; return '<span class="chip' + (on ? ' on' : '') + '"><button data-item="' + m.id + '">' + esc(m.name) + '</button></span>'; }).join('') + '</div>' +
            '<div class="row wrap" style="margin-top:12px">' + (r.kind === 'collect' ? '<label class="field" style="width:150px"><span>Items to try</span><input type="number" data-k="need" min="1" max="30" value="' + r.need + '"></label>' : '') +
            '<label class="field" style="width:150px"><span>Bonus visits</span><input type="number" data-k="bonus" min="1" max="10" value="' + r.bonus + '"></label></div></div>';
        }).join('') + '<div class="row"><button class="btn ghost" id="addR">' + icon('plus') + ' Add bonus</button><button class="btn brand" id="svR">' + icon('check') + ' Save</button></div>';
    }
    $('#rw').onclick = async function (e) {
      var w = e.target.closest('[data-i]'), i = w && +w.dataset.i, b = e.target.closest('button');
      if (!b) return;
      if (b.id === 'addR') { R.push({ id: '', kind: 'extra', label: '', items: [], need: 3, bonus: 1, active: true }); draw(); return; }
      if (b.id === 'svR') { ST.busy(b, true, 'Saving…'); try { var r = await ST.fn('settings_save', { slug: slug, data: { rules: R } }); S = B.settings = r.data; R = JSON.parse(JSON.stringify(S.rules)); ST.toast('Saved', 'good'); draw(); } catch (er) { ST.busy(b, false); ST.toast(ST.say(er), 'bad'); } return; }
      if (w == null) return;
      if (b.dataset.kind) { R[i].kind = b.dataset.kind; draw(); }
      if (b.dataset.item) { var k = R[i].items.indexOf(b.dataset.item); if (k >= 0) R[i].items.splice(k, 1); else R[i].items.push(b.dataset.item); draw(); }
      if (b.dataset.del !== undefined) { R.splice(i, 1); draw(); }
    };
    $('#rw').oninput = function (e) { var w = e.target.closest('[data-i]'), k = e.target.dataset.k; if (!w || !k) return; R[+w.dataset.i][k] = e.target.type === 'checkbox' ? e.target.checked : e.target.type === 'number' ? +e.target.value : e.target.value; };
    $('#rw').onchange = $('#rw').oninput;
    draw();
  }
  function rMenu() {
    var M = menu.map(function (m) { return Object.assign({}, m); });
    function draw() {
      $('#rw').innerHTML = '<p class="muted" style="margin-bottom:14px">Staff can tap items at the counter. You’ll see what sells and the bill fills in by itself.</p>' +
        '<div class="card" style="padding:8px"><div class="scroll-x"><table class="table"><thead><tr><th>Item</th><th>Category</th><th>Price (EGP)</th><th>On</th><th></th></tr></thead><tbody>' + M.map(function (m, i) {
          return '<tr data-i="' + i + '"><td><input class="input" data-k="name" value="' + esc(m.name) + '" style="height:40px;min-width:150px"></td><td><input class="input" data-k="category" value="' + esc(m.category || '') + '" style="height:40px;min-width:110px"></td>' +
            '<td><input class="input" data-k="price" inputmode="decimal" value="' + (m.price == null ? '' : m.price) + '" style="height:40px;width:110px"></td><td><label class="switch"><input type="checkbox" data-k="active"' + (m.active !== false ? ' checked' : '') + '><i></i></label></td>' +
            '<td><button class="btn ghost sm icon" data-del>' + icon('trash') + '</button></td></tr>';
        }).join('') + '</tbody></table></div>' + (M.length ? '' : '<div class="empty">No items yet.</div>') + '</div><div class="row" style="margin-top:14px"><button class="btn ghost" id="addM">' + icon('plus') + ' Add item</button><button class="btn brand" id="svM">' + icon('check') + ' Save menu</button></div>';
    }
    $('#rw').oninput = function (e) { var r = e.target.closest('[data-i]'), k = e.target.dataset.k; if (r && k) M[+r.dataset.i][k] = e.target.type === 'checkbox' ? e.target.checked : e.target.value; };
    $('#rw').onchange = $('#rw').oninput;
    $('#rw').onclick = async function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.id === 'addM') { M.push({ name: '', category: M.length ? M[M.length - 1].category : 'Menu', price: '', active: true }); draw(); var ins = $$('#rw input[data-k=name]'); ins[ins.length - 1].focus(); return; }
      if (b.dataset.del !== undefined) {
        var i = +b.closest('[data-i]').dataset.i, m = M[i];
        if (m.id) { if (!(await ST.confirm('Delete ' + (m.name || 'item') + '?', 'Past visits keep the item name.', 'Delete', true))) return; try { await ST.fn('menu_delete', { slug: slug, id: m.id }); } catch (er) { ST.toast(ST.say(er), 'bad'); return; } }
        M.splice(i, 1); menu = menu.filter(function (x) { return x.id !== m.id; }); draw(); return;
      }
      if (b.id === 'svM') {
        ST.busy(b, true, 'Saving…');
        try { await ST.fn('menu_save', { slug: slug, items: M.filter(function (m) { return String(m.name || '').trim(); }) }); menu = await q(sb.from('st_menu').select('*').eq('brand_id', B.id).order('sort')); M = menu.map(function (m) { return Object.assign({}, m); }); ST.toast('Menu saved', 'good'); draw(); }
        catch (er) { ST.busy(b, false); ST.toast(ST.say(er), 'bad'); }
      }
    };
    draw();
  }

  /* ================================================================ admin: messages */
  function vMessages() {
    var ideas = ['Double visits today only. Come say hi to ' + B.char_name + '!', B.char_name + ' misses you. Your next treat is closer than you think.', 'New on the menu this week. Show your card for a surprise.', 'Rainy day? ' + B.char_name + ' saved you a warm seat.'];
    $('#view').innerHTML = head('Messages') + '<div class="grid g2" id="mg"><div class="card col" style="gap:14px"><h3>Send to every card</h3><p class="small muted">It appears on their lock screen like a text message, from your Wallet card.</p>' +
      '<label class="field"><span>Message</span><textarea id="msg" maxlength="160" rows="3" placeholder="Write something short and fun"></textarea><small id="mc">0 / 160</small></label>' +
      '<div class="chips">' + ideas.map(function (t) { return '<span class="chip"><button data-idea="' + esc(t) + '">' + esc(t.slice(0, 34)) + '…</button></span>'; }).join('') + '</div>' +
      '<button class="btn brand lg" id="sendB">' + icon('send') + ' Send to all cards</button><p class="tiny faint">Tip: one message a week at most. More feels like spam.</p></div>' +
      '<div><div class="phone-mock"><div class="time" id="clock"></div><div class="date" id="date"></div><div class="notif"><div class="ic">' + av(Math.max(1, lvIdx(9999) + 1)) + '</div><div class="grow"><div class="row between"><b>' + esc(S.org_name || B.name) + '</b><span class="tiny" style="opacity:.6">now</span></div><p id="pv">Your message shows here.</p></div></div></div></div></div>' +
      '<div class="section-title"><h2>Sent</h2></div><div id="bl"><div class="skel" style="height:80px"></div></div>';
    if (window.innerWidth < 760) $('#mg').style.gridTemplateColumns = '1fr';
    var now = new Date(); $('#clock').textContent = now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }); $('#date').textContent = now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
    var ta = $('#msg');
    ta.oninput = function () { $('#pv').textContent = ta.value || 'Your message shows here.'; $('#mc').textContent = ta.value.length + ' / 160'; };
    $('#view').onclick = function (e) { var b = e.target.closest('[data-idea]'); if (b) { ta.value = b.dataset.idea; ta.oninput(); } };
    $('#sendB').onclick = async function () {
      var t = ta.value.trim(), b = this; if (t.length < 4) return ST.toast('Write a message first');
      if (!(await ST.confirm('Send to every card?', '“' + t + '”', 'Send'))) return;
      ST.busy(b, true, 'Sending…');
      try { var r = await ST.fn('blast', { slug: slug, message: t }); ST.toast('Sending to ' + r.total + ' cards', 'good'); ta.value = ''; ta.oninput(); setTimeout(hist, 1500); } catch (er) { ST.toast(ST.say(er), 'bad'); }
      ST.busy(b, false);
    };
    async function hist() {
      if (view !== 'messages' || !$('#bl')) return;
      try {
        var r = await q(sb.from('st_blasts').select('*').eq('brand_id', B.id).order('created_at', { ascending: false }).limit(30));
        if (!$('#bl')) return;
        $('#bl').innerHTML = r.length ? '<div class="list">' + r.map(function (x) {
          return '<div class="item"><div class="ava sm">' + icon('send') + '</div><div class="grow"><div class="t">' + esc(x.message) + '</div><div class="s">' + ST.when(x.created_at) + ' · by ' + esc(x.created_by || '—') + '</div></div>' +
            '<span class="pill ' + (x.status === 'done' ? (x.failed ? 'warn' : 'good') : 'brand') + '">' + (x.status === 'done' ? x.sent + ' sent' + (x.failed ? ', ' + x.failed + ' failed' : '') : x.sent + ' / ' + x.total) + '</span></div>';
        }).join('') + '</div>' : '<div class="card empty">Nothing sent yet.</div>';
        if (r.some(function (x) { return x.status !== 'done'; }) && view === 'messages') setTimeout(hist, 4000);
      } catch (e) { $('#bl').innerHTML = esc(ST.say(e)); }
    }
    hist();
  }

  /* ================================================================ admin: team */
  function vTeam() {
    $('#view').innerHTML = head('Team', '<button class="btn brand sm" id="addS">' + icon('plus') + ' Add person</button>') + '<div id="tl"><div class="skel" style="height:120px"></div></div>' +
      '<p class="small muted" style="margin-top:14px"><b>Staff</b> can scan, find, add cards and give treats. <b>Admins</b> also see the dashboard and change settings.</p>';
    var rows = [];
    async function load() {
      try { rows = await q(sb.from('st_members').select('*').eq('brand_id', B.id).order('role')); } catch (e) { $('#tl').innerHTML = esc(ST.say(e)); return; }
      $('#tl').innerHTML = '<div class="list">' + rows.map(function (m, i) {
        return '<button class="item" data-i="' + i + '"><div class="ava">' + esc(ST.initials(m.name)) + '</div><div class="grow"><div class="t">' + esc(m.name) + (m.user_id === me.id ? ' <span class="faint">(you)</span>' : '') + '</div><div class="s">' + esc(m.login) + '</div></div>' +
          '<span class="pill ' + (m.role === 'staff' ? '' : 'brand') + '">' + m.role + '</span>' + (m.active ? '' : '<span class="pill bad">off</span>') + '</button>';
      }).join('') + '</div>';
    }
    function form(m) {
      var s = ST.sheet(m ? m.name : 'Add a person', '<form class="col" style="gap:14px">' +
        '<label class="field"><span>Name</span><input name="name" required value="' + esc(m ? m.name : '') + '"></label>' +
        (m ? '<p class="small muted">Signs in with <b>' + esc(m.login) + '</b></p>' : '<label class="field"><span>Username</span><input name="login" required autocapitalize="off" placeholder="e.g. sara"><small>Or an email for owners and managers.</small></label>') +
        '<label class="field"><span>' + (m ? 'New password (optional)' : 'Password') + '</span><input name="password" type="text" autocomplete="new-password" ' + (m ? '' : 'required') + ' minlength="8" placeholder="8+ characters"></label>' +
        '<label class="field"><span>Role</span><select name="role"><option value="staff">Staff</option><option value="admin">Admin</option>' + (B.role === 'owner' ? '<option value="owner">Owner</option>' : '') + '</select></label>' +
        (m ? '<label class="row between"><span>Can sign in</span><span class="switch"><input type="checkbox" name="active"' + (m.active ? ' checked' : '') + '><i></i></span></label>' : '') +
        '<div class="row">' + (m && m.user_id !== me.id ? '<button type="button" class="btn danger" data-del>' + icon('trash') + '</button>' : '') + '<button class="btn brand grow">Save</button></div></form>');
      var f = s.el.querySelector('form'); f.role.value = m ? m.role : 'staff';
      f.onsubmit = async function (e) {
        e.preventDefault(); var b = f.querySelector('.btn.brand'); ST.busy(b, true, 'Saving…');
        try {
          if (m) await ST.fn('staff_update', { slug: slug, user_id: m.user_id, name: f.name.value, role: f.role.value, active: f.active.checked, password: f.password.value || undefined });
          else await ST.fn('staff_create', { slug: slug, name: f.name.value, login: f.login.value, password: f.password.value, role: f.role.value });
          ST.toast('Saved', 'good'); s.close(); load();
          if (!m) ST.sheet('Share the sign-in', '<p class="muted">Send this to ' + esc(f.name.value) + ':</p><div class="card tint" style="margin-top:12px"><p>Page: <b>' + location.origin + '/b/' + slug + '/</b><br>Username: <b>' + esc(f.login.value) + '</b><br>Password: <b>' + esc(f.password.value) + '</b></p></div>');
        } catch (er) { ST.busy(b, false); ST.toast(ST.say(er), 'bad'); }
      };
      var d = s.el.querySelector('[data-del]');
      if (d) d.onclick = async function () { if (await ST.confirm('Remove ' + m.name + '?', 'They can no longer sign in here.', 'Remove', true)) { try { await ST.fn('staff_delete', { slug: slug, user_id: m.user_id }); s.close(); load(); } catch (er) { ST.toast(ST.say(er), 'bad'); } } };
    }
    $('#addS').onclick = function () { form(null); };
    $('#tl').onclick = function (e) { var b = e.target.closest('[data-i]'); if (b) form(rows[+b.dataset.i]); };
    load();
  }

  /* ================================================================ admin: join poster */
  function vPoster() {
    var url = location.origin + '/b/' + slug + '/join';
    var qr = ST.qr(url, { color: B.color2, eye: B.color, logo: ST.qrLogo(av(Math.max(1, Math.ceil((C.levels || 3) / 2)))), logoBg: B.color });
    $('#view').innerHTML = head('Join poster', '<button class="btn ghost sm" id="cp">' + icon('copy') + ' Copy link</button><button class="btn ghost sm" id="dl">' + icon('qr') + ' QR file</button><button class="btn brand sm" id="pr">' + icon('print') + ' Print</button>') +
      '<p class="muted" style="margin-bottom:16px">Put it by the till. Customers scan, type their name, mobile and a PIN, and the card goes into their Wallet.</p>' +
      '<div class="poster printable"><div class="bn">' + esc(B.name) + '</div><h2>Adopt ' + esc(B.char_name) + '</h2><p style="opacity:.9">Free card. Every visit, ' + esc(B.char_name) + ' grows.</p><div class="who">' + av(Math.min(C.levels || 3, Math.max(2, Math.ceil((C.levels || 3) * .6)))) + '</div>' +
      '<div class="qr">' + qr + '</div><div class="steps"><span>1 · Scan</span><span>2 · Add to Wallet</span><span>3 · Show at the till</span></div></div>';
    $('#cp').onclick = function () { ST.copy(url); };
    $('#pr').onclick = function () { window.print(); };
    $('#dl').onclick = function () { download(slug + '-join-qr.svg', qr.replace('<svg ', '<svg width="1200" height="1200" '), 'image/svg+xml'); };
  }

  /* ================================================================ admin: settings */
  function vSettings() {
    var s = S;
    $('#view').innerHTML = head('Settings') + '<form class="grid g2" id="sf" style="align-items:start"><div class="card col" style="gap:14px"><h3>Card</h3>' +
      '<label class="field"><span>Name on the card</span><input name="org_name" maxlength="40" value="' + esc(s.org_name) + '"></label>' +
      '<label class="field"><span>Welcome alert</span><input name="welcome" maxlength="200" value="' + esc(s.welcome) + '"></label>' +
      '<label class="field"><span>How it works (back of card)</span><textarea name="how" maxlength="250" rows="3">' + esc(s.how) + '</textarea></label>' +
      '<label class="field"><span>Instagram link</span><input name="instagram" value="' + esc(s.instagram) + '" placeholder="https://instagram.com/…"></label>' +
      '<label class="field"><span>Order online link</span><input name="order_url" value="' + esc(s.order_url) + '"></label>' +
      '<label class="field"><span>Hotline</span><input name="hotline" value="' + esc(s.hotline) + '"></label></div>' +
      '<div class="card col" style="gap:14px"><h3>Counter</h3>' +
      '<label class="field"><span>Minutes between visits</span><input name="cooldown_min" type="number" min="0" max="720" value="' + s.cooldown_min + '"><small>Stops one order being counted twice. 0 = off.</small></label>' +
      '<label class="row between"><span><b>Ask what they ordered</b><br><span class="small muted">Shows the menu at the counter</span></span><span class="switch"><input type="checkbox" name="ask_items"' + (s.ask_items !== 'off' ? ' checked' : '') + '><i></i></span></label>' +
      '<label class="field"><span>Friend invite bonus (visits each)</span><input name="referral_bonus" type="number" min="0" max="10" value="' + (s.referral_bonus == null ? 2 : s.referral_bonus) + '"><small>When a friend joins with a customer’s link and visits, both get this. 0 = off.</small></label>' +
      '<label class="row between"><span><b>Self sign-up open</b><br><span class="small muted">The join page and poster</span></span><span class="switch"><input type="checkbox" name="join_open"' + (s.join_open ? ' checked' : '') + '><i></i></span></label>' +
      '<button class="btn brand lg">' + icon('check') + ' Save settings</button></div></form><div id="sup"></div>';
    if (window.innerWidth < 760) $('#sf').style.gridTemplateColumns = '1fr';
    $('#sf').onsubmit = async function (e) {
      e.preventDefault(); var f = e.target, b = f.querySelector('.btn.brand'); ST.busy(b, true, 'Saving…');
      try {
        var r = await ST.fn('settings_save', { slug: slug, data: { org_name: f.org_name.value, welcome: f.welcome.value, how: f.how.value, instagram: f.instagram.value, order_url: f.order_url.value, hotline: f.hotline.value, cooldown_min: +f.cooldown_min.value, referral_bonus: +f.referral_bonus.value, ask_items: f.ask_items.checked ? 'optional' : 'off', join_open: f.join_open.checked } });
        S = B.settings = r.data; ST.toast('Saved', 'good');
      } catch (er) { ST.toast(ST.say(er), 'bad'); }
      ST.busy(b, false);
    };
    branchEditor();
    if (!me.super) return;
    var st = S.strips || { mode: 'none', count: 0 };
    $('#sup').innerHTML = '<div class="section-title"><h2>Stampet only</h2></div><form class="card grid g2" id="bf">' +
      '<label class="field"><span>Brand name</span><input name="name" value="' + esc(B.name) + '"></label><label class="field"><span>Character name</span><input name="char_name" value="' + esc(B.char_name) + '"></label>' +
      '<label class="field"><span>Main colour</span><input name="color" type="color" value="' + esc(B.color) + '" style="padding:4px"></label><label class="field"><span>Dark colour</span><input name="color2" type="color" value="' + esc(B.color2) + '" style="padding:4px"></label>' +
      '<label class="field"><span>Card pictures</span><select name="mode"><option value="none">None</option><option value="order">One per visit</option><option value="level">One per level</option></select></label><label class="field"><span>How many pictures</span><input name="count" type="number" min="0" max="200" value="' + st.count + '"></label>' +
      '<label class="row between" style="grid-column:1/-1"><span><b>Demo brand</b><br><span class="small muted">Shows “Demo by Stampet · not affiliated” on public pages</span></span><span class="switch"><input type="checkbox" name="demo"' + (B.demo ? ' checked' : '') + '><i></i></span></label>' +
      '<button class="btn" style="grid-column:1/-1">Save brand</button></form>';
    var bf = $('#bf'); bf.mode.value = st.mode;
    bf.onsubmit = async function (e) {
      e.preventDefault(); var b = bf.querySelector('button'); ST.busy(b, true, 'Saving…');
      try { await ST.fn('brand_update', { slug: slug, name: bf.name.value, char_name: bf.char_name.value, color: bf.color.value, color2: bf.color2.value, demo: bf.demo.checked, strips: { mode: bf.mode.value, count: +bf.count.value } }); ST.toast('Saved. Reloading…', 'good'); setTimeout(function () { location.reload(); }, 700); }
      catch (er) { ST.busy(b, false); ST.toast(ST.say(er), 'bad'); }
    };
  }

  function branchEditor() {
    var L = branches.map(function (x) { return { id: x.id, name: x.name, active: true }; });
    var box = document.createElement('div'); $('#view').insertBefore(box, $('#sup'));
    function draw() {
      box.innerHTML = '<div class="section-title"><h2>Branches</h2></div><div class="card"><p class="small muted" style="margin-bottom:12px">Add branches to see visits per branch. Customers collect branches for the Explorer badge. Only one shop? Leave this empty.</p>' +
        L.map(function (x, i) { return '<div class="row" style="margin-bottom:8px" data-i="' + i + '"><input class="input grow" value="' + esc(x.name) + '" placeholder="e.g. Zamalek"><button class="btn ghost sm icon" data-del>' + icon('trash') + '</button></div>'; }).join('') +
        '<div class="row" style="margin-top:12px"><button class="btn ghost" id="addB">' + icon('plus') + ' Add branch</button><button class="btn brand" id="svB">' + icon('check') + ' Save branches</button></div></div>';
    }
    box.oninput = function (e) { var r = e.target.closest('[data-i]'); if (r) L[+r.dataset.i].name = e.target.value; };
    box.onclick = async function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.id === 'addB') { L.push({ name: '', active: true }); draw(); return; }
      if (b.dataset.del !== undefined) {
        var i = +b.closest('[data-i]').dataset.i, x = L[i];
        if (x.id) { if (!(await ST.confirm('Delete ' + (x.name || 'branch') + '?', 'Past visits stay, without a branch.', 'Delete', true))) return; try { await ST.fn('branch_delete', { slug: slug, id: x.id }); } catch (er) { return ST.toast(ST.say(er), 'bad'); } }
        L.splice(i, 1); draw(); return;
      }
      if (b.id === 'svB') {
        ST.busy(b, true, 'Saving…');
        try { await ST.fn('branches_save', { slug: slug, branches: L.filter(function (x) { return x.name.trim(); }) }); await loadBranches(); L = branches.map(function (x) { return { id: x.id, name: x.name, active: true }; }); ST.toast('Branches saved', 'good'); draw(); }
        catch (er) { ST.busy(b, false); ST.toast(ST.say(er), 'bad'); }
      }
    };
    draw();
  }

  sb && sb.auth.onAuthStateChange(function (ev) { if (ev === 'SIGNED_OUT' && me) location.reload(); });
  boot();
})();

/* Stampet · customer character page: /c/<token>. PIN first, then the character plays, grows and gets dressed up. */
(function () {
  'use strict';
  var $ = ST.$, esc = ST.esc, icon = ST.icon;
  var m = location.pathname.match(/^\/c\/([a-f0-9]{32})/);
  var token = m && m[1], KEY = 'st-c-' + token, LVKEY = 'st-lv-' + token;
  var C = null, D = null, brand = null, look = {}, mood = null, timers = [];

  function show(id) { ['loading', 'lock', 'home'].forEach(function (s) { $('#' + s).hidden = s !== id; }); }
  function fail(t) { show('lock'); $('#lockWho').innerHTML = ''; $('#lockTitle').textContent = 'Card not found'; $('#lockText').textContent = t || 'Open this page from the link on the back of your Wallet card.'; $('#dots').hidden = true; $('#pad').hidden = true; }
  function setBrand(b) {
    brand = b; ST.paint(b.color, b.color2);
    $('#brandName').textContent = b.name; document.title = b.char_name + ' · ' + b.name;
    $('#demo').innerHTML = ST.demoBar(b);
  }

  /* ---------------- PIN ---------------- */
  var pin = '', first = '', mode = 'enter';
  function lockScreen(st) {
    show('lock');
    $('#lockWho').innerHTML = C.avatar(st.level, st.look || {}, 'happy');
    $('#dots').hidden = false; $('#pad').hidden = false;
    mode = st.pin_set ? 'enter' : 'new';
    title(st.first);
    if (st.locked_min) { $('#lockErr').textContent = 'Too many tries. Try again in ' + st.locked_min + ' min.'; }
    var keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'];
    $('#pad').innerHTML = keys.map(function (k) {
      if (!k) return '<span></span>';
      return '<button class="' + (k === '⌫' ? 'ghosted' : 'glass') + '" data-k="' + k + '" aria-label="' + (k === '⌫' ? 'Delete' : k) + '">' + (k === '⌫' ? 'Delete' : k) + '</button>';
    }).join('');
    $('#pad').onclick = function (e) { var b = e.target.closest('[data-k]'); if (b) key(b.dataset.k); };
  }
  function title(name) {
    var t = { enter: ['Hi ' + name + '!', 'Enter your 4-digit PIN to see ' + brand.char_name + '.'], new: ['Make a PIN', 'Pick 4 numbers. You’ll use them every time you visit ' + brand.char_name + '.'], confirm: ['Once more', 'Type the same 4 numbers again.'] }[mode];
    $('#lockTitle').textContent = t[0]; $('#lockText').textContent = t[1];
  }
  function dots() { ST.$$('#dots i').forEach(function (d, i) { d.classList.toggle('on', i < pin.length); }); }
  function shake(msg) { var d = $('#dots'); d.classList.remove('shake'); void d.offsetWidth; d.classList.add('shake'); ST.buzz([40, 40, 40]); $('#lockErr').textContent = msg || ''; pin = ''; dots(); }
  document.addEventListener('keydown', function (e) { if (!$('#lock').hidden && /^[0-9]$/.test(e.key)) key(e.key); else if (!$('#lock').hidden && e.key === 'Backspace') key('⌫'); });
  async function key(k) {
    if (k === '⌫') { pin = pin.slice(0, -1); dots(); return; }
    if (pin.length >= 4) return;
    pin += k; dots(); ST.buzz(8); $('#lockErr').textContent = '';
    if (pin.length < 4) return;
    if (mode === 'new') { first = pin; pin = ''; mode = 'confirm'; setTimeout(function () { dots(); title(); }, 150); return; }
    if (mode === 'confirm' && pin !== first) { mode = 'new'; title(); shake('Those didn’t match. Start again.'); return; }
    try {
      var r = await ST.fn('char_pin', { token: token, pin: pin }, { anon: true });
      localStorage.setItem(KEY, r.session); home(r.data);
    } catch (e) { shake(ST.say(e)); }
  }

  /* ---------------- home ---------------- */
  function home(data) {
    D = data; look = Object.assign({}, data.me.look || {}); setBrand(data.brand);
    show('home'); $('#outBtn').hidden = false; $('#outBtn').innerHTML = icon('lock');
    var me = D.me;
    mood = C.mood(ST.days(me.last_visit_at), me.orders);
    drawScene();
    $('#hi').textContent = (look.nickname || brand.char_name) + (me.level ? ' · ' + me.level_name : ' is waking up');
    $('#moodLine').textContent = 'Hi ' + me.first + '! ' + mood.line;
    nextCard(); treats(); notes(); history();
    $('#custBtn').innerHTML = icon('wand') + ' Dress up';
    $('#treatBtn').innerHTML = icon('gift') + ' My treats';
    $('#custBtn').onclick = customise;
    $('#treatBtn').onclick = function () { $('#treats').scrollIntoView({ behavior: 'smooth', block: 'start' }); };
    var f = 'Card ' + esc(me.code);
    if (D.brand.instagram) f += ' · <a href="' + esc(D.brand.instagram) + '" target="_blank" rel="noopener">Instagram</a>';
    if (D.brand.order_url) f += ' · <a href="' + esc(D.brand.order_url) + '" target="_blank" rel="noopener">Order online</a>';
    $('#foot').innerHTML = f + '<br>Made with Stampet';
    play();
    celebrate();
  }

  function drawScene() {
    $('#scene').innerHTML = C.scene(D.me.level, look, mood.id);
    var h = $('#scene .hero'); if (h && /sad|lonely|sleepy/.test(mood.id)) h.classList.add('sad');
    $('#tags').innerHTML = '<span class="pill">' + (D.me.level ? 'Lv ' + D.me.level : 'Lv 0') + '</span><span class="pill">' + esc(mood.label) + '</span>';
  }

  var bubbleT, taps = 0;
  function say(t, ms) {
    var b = $('#bubble'); b.textContent = t; b.classList.add('on');
    clearTimeout(bubbleT); bubbleT = setTimeout(function () { b.classList.remove('on'); }, ms || 3200);
  }
  function act(name) {
    var h = $('#scene .hero'); if (!h) return;
    var keep = h.classList.contains('sad');
    h.classList.remove('hop', 'wiggle', 'spin', 'squish', 'sad'); void h.getBBox();
    h.classList.add(name);
    setTimeout(function () { h.classList.remove(name); if (keep) h.classList.add('sad'); }, 950);
  }
  function fx(x, y, list) {
    var st = $('#stage');
    for (var i = 0; i < 6; i++) {
      var s = document.createElement('span'); s.className = 'fx'; s.textContent = list[i % list.length];
      s.style.left = x + 'px'; s.style.top = y + 'px'; s.style.setProperty('--dx', (Math.random() * 120 - 60) + 'px'); s.style.setProperty('--rot', (Math.random() * 80 - 40) + 'deg');
      s.style.animationDelay = (i * 60) + 'ms'; st.appendChild(s); setTimeout(function (n) { n.remove(); }.bind(null, s), 1700);
    }
  }
  function nextLine() {
    var me = D.me;
    if (!me.orders) return 'Your first visit wakes me up!';
    if (me.next_name) return me.next_left + (me.next_left === 1 ? ' more visit' : ' more visits') + ' and I become ' + me.next_name + '!';
    return 'Max level. You legend.';
  }
  function play() {
    timers.forEach(clearInterval); timers = [];
    setTimeout(function () { say(mood.line, 4200); }, 700);
    var k = 0;
    timers.push(setInterval(function () {
      if (document.hidden) return;
      k++;
      var acts = ['hop', 'wiggle', 'squish', 'hop', 'wiggle', 'spin'];
      act(acts[Math.floor(Math.random() * (k % 4 ? 5 : 6))]);
      if (k % 2 === 0) say(k % 4 === 0 ? nextLine() : C.lines[Math.floor(Math.random() * C.lines.length)]);
    }, 4200));
    var st = $('#stage');
    st.onclick = function (e) {
      var r = st.getBoundingClientRect(); taps++;
      $('#tapHint').style.opacity = 0;
      act(taps % 7 === 0 ? 'spin' : taps % 2 ? 'hop' : 'squish');
      fx(e.clientX - r.left, e.clientY - r.top, taps % 3 ? ['💖', '✨', '💕'] : ['⭐', '✨', '🎉']);
      ST.buzz(12);
      say(taps === 10 ? 'Hehe, that tickles!' : taps === 25 ? 'Okay okay, I love you too 😳' : C.lines[Math.floor(Math.random() * C.lines.length)], 2000);
    };
  }

  function nextCard() {
    var me = D.me, el = $('#nextCard');
    if (!me.next_name) {
      el.innerHTML = '<div><h3>' + icon('crown', '') + ' Top level!</h3><p class="muted small" style="margin-top:8px">You reached ' + esc(me.level_name) + '. ' + esc(brand.char_name) + ' could not be prouder.</p></div><div class="ghost-form" style="background:var(--brand)"><div style="width:100%;height:100%;filter:none">' + C.avatar(me.level, look, 'happy') + '</div></div>';
      el.querySelector('h3 svg').setAttribute('style', 'width:20px;height:20px;vertical-align:-3px;color:var(--deep)');
      return;
    }
    var span = Math.max(1, me.next_at - me.prev_at), done = Math.max(0, me.orders - me.prev_at), pc = Math.min(100, Math.round(done / span * 100));
    el.innerHTML = '<div><span class="pill brand">Next form</span><h3 style="margin-top:10px">' + esc(me.next_name) + '</h3><div class="meter"><i style="width:0"></i></div>' +
      '<p class="small muted"><b class="num" style="color:var(--ink)">' + me.next_left + '</b> ' + (me.next_left === 1 ? 'visit' : 'visits') + ' to go · ' + me.orders + ' so far</p></div>' +
      '<div class="ghost-form" title="Coming soon">' + C.avatar(me.level + 1, {}, 'happy') + '<b>?</b></div>';
    setTimeout(function () { var i = el.querySelector('.meter i'); if (i) i.style.width = Math.max(4, pc) + '%'; }, 200);
  }

  function treats() {
    var me = D.me, out = '<div class="row between"><h3>Treats</h3><span class="pill brand">' + D.levels.filter(function (l) { return l.secret; }).length + ' of ' + D.levels.length + ' unlocked</span></div><div>';
    D.levels.forEach(function (l) {
      var open = !!l.secret;
      out += '<div class="treat' + (open ? '' : ' locked') + '"><div class="ic">' + icon(open ? (l.redeemed ? 'check' : 'gift') : 'lock') + '</div><div class="grow">' +
        '<div class="t" style="font-weight:700">' + (open ? esc(l.secret) : 'Secret treat') + '</div>' +
        '<div class="small muted">' + (open ? esc(l.order) : 'Opens at ' + esc(l.name) + ' · visit ' + l.at) + '</div></div>' +
        (open ? (l.redeemed ? '<span class="pill">Enjoyed</span>' : '<span class="pill good">Ready</span>') : '<span class="pill">Lv ' + l.level + '</span>') + '</div>';
    });
    $('#treats').innerHTML = out + '</div><p class="tiny faint" style="margin-top:12px">Show your card at the counter to get a ready treat.</p>';
  }

  function notes() {
    var open = D.levels.filter(function (l) { return l.back; }).reverse();
    $('#notes').innerHTML = '<h3>Notes from ' + esc(brand.char_name) + '</h3>' + (open.length ? open.map(function (l) {
      return '<div class="note"><small>' + esc(l.name) + '</small>' + esc(l.back) + '</div>';
    }).join('') : '<p class="muted small">Your first visit unlocks a secret note.</p>');
  }

  function history() {
    var h = D.history;
    $('#history').innerHTML = '<div class="row between"><h3>Visits</h3><span class="pill">' + ST.num(D.me.orders) + ' total</span></div>' + (h.length ? '<div class="col" style="gap:0">' + h.map(function (v) {
      return '<div class="row" style="padding:10px 0;border-bottom:1px solid var(--line2)"><div class="grow"><div style="font-weight:650">+' + v.delta + (v.delta === 1 ? ' visit' : ' visits') + (v.bonus ? ' <span class="pill brand">+' + v.bonus + ' bonus</span>' : '') + '</div>' +
        (v.items && v.items.length ? '<div class="small muted ellipsis">' + esc(v.items.join(', ')) + '</div>' : '') + '</div><span class="small faint">' + ST.ago(v.at) + '</span></div>';
    }).join('') + '</div>' : '<p class="muted small">No visits yet. Show your Wallet card at the counter.</p>');
  }

  function celebrate() {
    var lv = D.me.level, seen = +localStorage.getItem(LVKEY);
    localStorage.setItem(LVKEY, lv);
    if (!localStorage.getItem(LVKEY + '-init')) { localStorage.setItem(LVKEY + '-init', '1'); return; }
    if (!(lv > seen)) return;
    var news = [].concat(C.outfits || [], C.accessories || [], C.stages || []).filter(function (x) { return x.min > seen && x.min <= lv; });
    setTimeout(function () {
      ST.confetti();
      var s = ST.sheet('Level up!', '<div class="preview">' + C.scene(lv, look, 'thriving') + '</div><h2>' + esc(brand.char_name) + ' is now ' + esc(D.me.level_name) + '</h2>' +
        '<p class="muted" style="margin-top:6px">A new treat is ready at the counter.</p>' +
        (news.length ? '<p class="small" style="margin-top:12px"><b>New to wear:</b> ' + news.map(function (x) { return esc(x.name); }).join(', ') + '</p>' : '') +
        '<div class="sp"></div><button class="btn brand block" data-go>' + icon('wand') + ' Dress up</button>');
      s.el.querySelector('[data-go]').onclick = function () { s.close(); customise(); };
    }, 900);
  }

  /* ---------------- dress up ---------------- */
  function customise() {
    var lv = D.me.level, draft = JSON.parse(JSON.stringify(look)), tab = 'outfit';
    draft.acc = draft.acc || [];
    var tabs = [['outfit', 'shirt', 'Colours'], ['acc', 'crown', 'Accessories'], ['stage', 'image', 'Stage'], ['name', 'tag', 'Name']];
    var s = ST.sheet('Dress up ' + brand.char_name, '<div class="preview" id="pv"></div><div class="tabs" id="tb"></div><div id="op"></div><div class="sp"></div><div class="row"><button class="btn ghost" id="rs">Reset</button><button class="btn brand grow" id="sv">' + icon('check') + ' Save look</button></div>');
    var el = s.el;
    function pv() { el.querySelector('#pv').innerHTML = C.scene(lv, draft, mood.id); }
    function lockTag(min) { return '<span class="lk">' + icon('lock') + 'Lv ' + min + '</span>'; }
    function render() {
      el.querySelector('#tb').innerHTML = tabs.map(function (t) { return '<button data-t="' + t[0] + '" class="' + (t[0] === tab ? 'on' : '') + '">' + icon(t[1]) + t[2] + '</button>'; }).join('');
      var o = '';
      if (tab === 'outfit') o = '<div class="opts">' + (C.outfits || []).map(function (x) {
        var locked = x.min > lv, on = (draft.outfit || '') === x.id || (!draft.outfit && x === C.outfits[0]);
        return '<button class="opt' + (on ? ' on' : '') + (locked ? ' locked' : '') + '" data-o="' + esc(x.id) + '" data-min="' + x.min + '"><div class="pic">' + C.avatar(Math.max(lv, 1), Object.assign({}, draft, { outfit: x.id }), 'happy') + '</div>' + esc(x.name) + (locked ? lockTag(x.min) : '') + '</button>';
      }).join('') + '</div>';
      if (tab === 'acc') o = '<p class="small muted" style="margin-bottom:10px">Pick up to ' + (C.maxAcc || 3) + '. One per spot.</p><div class="opts">' + (C.accessories || []).map(function (x) {
        var locked = x.min > lv, on = draft.acc.indexOf(x.id) >= 0;
        return '<button class="opt' + (on ? ' on' : '') + (locked ? ' locked' : '') + '" data-a="' + esc(x.id) + '" data-min="' + x.min + '"><div class="pic">' + C.avatar(Math.max(lv, 1), Object.assign({}, draft, { acc: [x.id] }), 'happy') + '</div>' + esc(x.name) + (locked ? lockTag(x.min) : '') + '</button>';
      }).join('') + '</div>';
      if (tab === 'stage') o = '<div class="opts">' + (C.stages || []).map(function (x) {
        var locked = x.min > lv, cur = draft.stage || C.defaultStage(lv), on = cur === x.id;
        return '<button class="opt' + (on ? ' on' : '') + (locked ? ' locked' : '') + '" data-s="' + esc(x.id) + '" data-min="' + x.min + '"><div class="pic">' + C.scene(lv, Object.assign({}, draft, { stage: x.id }), mood.id) + '</div>' + esc(x.name) + (locked ? lockTag(x.min) : '') + '</button>';
      }).join('') + '</div>';
      if (tab === 'name') {
        var ideas = [brand.char_name, 'Lil ' + brand.char_name, 'Captain ' + D.me.first, brand.char_name + ' Jr', 'Snack'];
        o = '<label class="field"><span>Nickname</span><input id="nn" maxlength="16" placeholder="' + esc(brand.char_name) + '" value="' + esc(draft.nickname || '') + '"></label>' +
          '<div class="row wrap" style="margin-top:12px">' + ideas.map(function (n) { return '<button class="pill brand" style="border:0;cursor:pointer" data-n="' + esc(n) + '">' + esc(n) + '</button>'; }).join('') + '</div>';
      }
      el.querySelector('#op').innerHTML = o;
      var nn = el.querySelector('#nn'); if (nn) nn.oninput = function () { draft.nickname = nn.value; };
    }
    el.querySelector('#tb').onclick = function (e) { var b = e.target.closest('[data-t]'); if (b) { tab = b.dataset.t; render(); } };
    el.querySelector('#op').onclick = function (e) {
      var b = e.target.closest('.opt, [data-n]'); if (!b) return;
      if (b.dataset.n) { draft.nickname = b.dataset.n; render(); return; }
      if (+b.dataset.min > lv) { ST.toast('Opens at level ' + b.dataset.min + '. Keep visiting!'); ST.buzz(30); return; }
      if (b.dataset.o !== undefined) draft.outfit = b.dataset.o;
      if (b.dataset.s !== undefined) draft.stage = b.dataset.s;
      if (b.dataset.a !== undefined) {
        var id = b.dataset.a, i = draft.acc.indexOf(id);
        if (i >= 0) draft.acc.splice(i, 1);
        else {
          var slot = (C.accessories.find(function (x) { return x.id === id; }) || {}).slot;
          draft.acc = draft.acc.filter(function (a) { var x = C.accessories.find(function (y) { return y.id === a; }); return !x || x.slot !== slot; });
          if (draft.acc.length >= (C.maxAcc || 3)) draft.acc.shift();
          draft.acc.push(id);
        }
      }
      ST.buzz(8); pv(); render();
    };
    el.querySelector('#rs').onclick = function () { draft = { acc: [] }; pv(); render(); };
    el.querySelector('#sv').onclick = async function () {
      var btn = this; ST.busy(btn, true, 'Saving…');
      try {
        var r = await ST.fn('char_save', { token: token, session: localStorage.getItem(KEY), look: draft }, { anon: true });
        look = r.look; D.me.look = look; s.close(); drawScene();
        $('#hi').textContent = (look.nickname || brand.char_name) + (D.me.level ? ' · ' + D.me.level_name : ' is waking up');
        setTimeout(function () { act('spin'); say('Do I look good? 😎'); }, 350);
        ST.toast('New look saved', 'good');
      } catch (e) { ST.busy(btn, false); ST.toast(ST.say(e), 'bad'); if (e.message === 'session') location.reload(); }
    };
    pv(); render();
  }

  $('#outBtn').onclick = function () { localStorage.removeItem(KEY); location.reload(); };

  /* ---------------- start ---------------- */
  async function start() {
    if (!token) return fail();
    var sess = localStorage.getItem(KEY);
    if (sess) {
      try {
        var r = await ST.fn('char_get', { token: token, session: sess }, { anon: true });
        C = await ST.loadChar(r.data.brand.slug, r.data.brand); return home(r.data);
      } catch (e) { if (e.message !== 'session') return fail(ST.say(e)); localStorage.removeItem(KEY); }
    }
    try {
      var st = await ST.fn('char_status', { token: token }, { anon: true });
      setBrand(st.brand); C = await ST.loadChar(st.brand.slug, st.brand); lockScreen(st);
    } catch (e) { fail(e.message === 'not_found' ? null : ST.say(e)); }
  }
  start();
})();

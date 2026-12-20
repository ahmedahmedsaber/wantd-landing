/* Stampet · customer character page: /c/<token>.
   PIN first. Then the character lives here: tap it, throw it, feed it, make it dance, dress it up,
   collect badges, invite friends and share it to an Instagram story. */
(function () {
  'use strict';
  var $ = ST.$, $$ = ST.$$, esc = ST.esc, icon = ST.icon;
  var m = location.pathname.match(/^\/c\/([a-f0-9]{32})/);
  var token = m && m[1], KEY = 'st-c-' + token, LVKEY = 'st-lv-' + token, BKEY = 'st-b-' + token, SEEN = 'st-seen-' + token;
  var C = null, D = null, brand = null, look = {}, mood = null, sleeping = false, busy = false, lastTouch = Date.now(), timers = [];

  function show(id) { ['loading', 'lock', 'home'].forEach(function (s) { $('#' + s).hidden = s !== id; }); }
  function fail(t) { show('lock'); $('#lockWho').innerHTML = ''; $('#lockTitle').textContent = 'Card not found'; $('#lockText').textContent = t || 'Open this page from the link on the back of your Wallet card.'; $('#dots').hidden = true; $('#pad').hidden = true; }
  function setBrand(b) {
    brand = b; ST.paint(b.color, b.color2);
    $('#brandName').textContent = b.name; document.title = b.char_name + ' · ' + b.name;
    $('#demo').innerHTML = ST.demoBar(b);
  }
  var nick = function () { return look.nickname || brand.char_name; };
  var rnd = function (a) { return a[Math.floor(Math.random() * a.length)]; };

  /* ================================================================ PIN */
  var pin = '', first = '', mode = 'enter';
  function lockScreen(st) {
    show('lock');
    $('#lockWho').innerHTML = C.avatar(st.level, st.look || {}, 'happy');
    $('#dots').hidden = false; $('#pad').hidden = false;
    mode = st.pin_set ? 'enter' : 'new';
    title(st.first);
    if (st.locked_min) $('#lockErr').textContent = 'Too many tries. Try again in ' + st.locked_min + ' min.';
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
  function dots() { $$('#dots i').forEach(function (d, i) { d.classList.toggle('on', i < pin.length); }); }
  function shake(msg) { var d = $('#dots'); d.classList.remove('shake'); void d.offsetWidth; d.classList.add('shake'); ST.buzz([40, 40, 40]); ST.sfx('sad'); $('#lockErr').textContent = msg || ''; pin = ''; dots(); }
  document.addEventListener('keydown', function (e) { if (!$('#lock').hidden && /^[0-9]$/.test(e.key)) key(e.key); else if (!$('#lock').hidden && e.key === 'Backspace') key('⌫'); });
  async function key(k) {
    if (k === '⌫') { pin = pin.slice(0, -1); dots(); return; }
    if (pin.length >= 4) return;
    pin += k; dots(); ST.buzz(8); ST.sfx('click'); $('#lockErr').textContent = '';
    if (pin.length < 4) return;
    if (mode === 'new') { first = pin; pin = ''; mode = 'confirm'; setTimeout(function () { dots(); title(); }, 150); return; }
    if (mode === 'confirm' && pin !== first) { mode = 'new'; title(); shake('Those didn’t match. Start again.'); return; }
    try {
      var r = await ST.fn('char_pin', { token: token, pin: pin }, { anon: true });
      localStorage.setItem(KEY, r.session); ST.sfx('sparkle'); home(r.data);
    } catch (e) { shake(ST.say(e)); }
  }

  /* ================================================================ unlocks, badges, effects */
  var FX = [
    { id: '', name: 'None', e: [], min: 0 },
    { id: 'sparkle', name: 'Sparkles', e: ['✨'], min: 1 },
    { id: 'bubbles', name: 'Bubbles', e: ['🫧'], min: 2 },
    { id: 'notes', name: 'Music', e: ['🎵', '🎶'], min: 3 },
    { id: 'hearts', name: 'Hearts', e: ['💕', '💖'], min: 99, badge: 'streak3' },
    { id: 'stars', name: 'Stars', e: ['⭐', '🌟'], min: 99, badge: 'regular' },
    { id: 'snow', name: 'Snow', e: ['❄️'], min: 5 },
    { id: 'fire', name: 'Fire', e: ['🔥'], min: 99, badge: 'streak7' },
    { id: 'rainbow', name: 'Rainbow', e: ['🌈', '☁️'], min: 99, badge: 'friend' },
    { id: 'confetti', name: 'Party', e: ['🎊', '🎉'], min: 99, badge: 'squad' },
    { id: 'gold', name: 'Golden', e: ['👑', '💛', '✨'], min: 99, badge: 'pioneer' }
  ];
  var EPIC = { streak7: 1, friend: 1, regular: 1, night: 1, early: 1 }, LEGEND = { pioneer: 1, legend: 1, squad: 1, top10: 1 };
  function has(id) {
    if (!D) return false;
    if (id === 'pioneer') return D.badges.some(function (b) { return b.earned && /^(first|pioneer)_/.test(b.id); });
    return D.badges.some(function (b) { return b.id === id && b.earned; });
  }
  function badgeInfo(id) {
    if (id === 'pioneer') return { icon: '🚀', name: 'First 10 to a level' };
    return D.badges.find(function (b) { return b.id === id; }) || { icon: '🏅', name: id };
  }
  function lv() { return D ? D.me.level : 0; }
  function unlocked(it) { return (it.min < 99 && lv() >= it.min) || (!!it.badge && has(it.badge)); }
  function lockText(it) {
    var p = [];
    if (it.min < 99) p.push('Lv ' + it.min);
    if (it.badge) { var b = badgeInfo(it.badge); p.push(b.icon + ' ' + b.name); }
    return p.join(' or ');
  }
  function rarity(it) {
    if (it.min >= 99 || it.badge) return LEGEND[it.badge] ? 3 : EPIC[it.badge] ? 2 : 1;
    var r = it.min / Math.max(1, D.levels.length);
    return r <= .2 ? 0 : r <= .5 ? 1 : r <= .8 ? 2 : 3;
  }
  var RAR = ['Common', 'Rare', 'Epic', 'Legendary'];
  function allItems() {
    return [].concat((C.outfits || []).map(function (x) { return ['outfit', x]; }), (C.accessories || []).map(function (x) { return ['acc', x]; }),
      FX.slice(1).map(function (x) { return ['fx', x]; }), (C.stages || []).map(function (x) { return ['stage', x]; }));
  }
  function seen() { try { return JSON.parse(localStorage.getItem(SEEN)) || null; } catch (e) { return null; } }
  function unseenCount() {
    var s = seen(); if (!s) return 0;
    return allItems().filter(function (p) { return unlocked(p[1]) && s.indexOf(p[0] + ':' + p[1].id) < 0; }).length;
  }
  function markSeen() { localStorage.setItem(SEEN, JSON.stringify(allItems().filter(function (p) { return unlocked(p[1]); }).map(function (p) { return p[0] + ':' + p[1].id; }))); }

  // Floating effect particles behind/around the character.
  var auraT = null;
  function aura(box, fxId) {
    var f = FX.find(function (x) { return x.id === fxId; });
    clearInterval(box._t); box.innerHTML = '';
    if (!f || !f.e.length) return;
    var spawn = function () {
      if (document.hidden || !box.isConnected) return;
      var i = document.createElement('i'); i.textContent = rnd(f.e);
      i.style.left = (12 + Math.random() * 76) + '%'; i.style.fontSize = (14 + Math.random() * 16) + 'px';
      i.style.animationDuration = (2.4 + Math.random() * 1.8) + 's'; i.style.setProperty('--r', (Math.random() * 90 - 45) + 'deg');
      box.appendChild(i); setTimeout(function () { i.remove(); }, 4400);
    };
    for (var k = 0; k < 4; k++) setTimeout(spawn, k * 200);
    box._t = setInterval(spawn, 480);
  }

  /* ================================================================ the stage: draw + physics */
  var P = { x: 0, y: 0, vx: 0, vy: 0, rot: 0, raf: 0, active: false, held: false, hard: false, lean: 0, leanTo: 0, walk: 0 };
  var toss = null;
  function scaleOf() { var mtx = toss && toss.parentNode.getScreenCTM && toss.parentNode.getScreenCTM(); return mtx ? mtx.a : 1; }
  function applyToss() { if (!toss) return; var k = scaleOf() || 1; var c = toss._c || [0, 0]; toss.setAttribute('transform', 'translate(' + (P.x / k) + ' ' + (P.y / k) + ') rotate(' + (P.rot + P.lean) + ' ' + c[0] + ' ' + c[1] + ')'); }
  var leanRaf = 0;
  function leanTo(v) {
    P.leanTo = Math.max(-14, Math.min(14, v)); if (leanRaf) return;
    (function go() {
      if (P.held || P.active) { P.lean = 0; leanRaf = 0; return; }
      P.lean += (P.leanTo - P.lean) * .14; applyToss();
      if (Math.abs(P.leanTo - P.lean) > .05) leanRaf = requestAnimationFrame(go); else leanRaf = 0;
    })();
  }
  function lookAt(clientX) { var c = heroCenter(), st = $('#stage').getBoundingClientRect(); leanTo(((clientX - st.left) - c.x) / st.width * 30); }
  function hero() { return $('#scene .hero'); }
  function draw(face) {
    var md = face || (sleeping ? 'sleepy' : mood.id);
    $('#scene').innerHTML = C.scene(D.me.level, look, md);
    var h = hero();
    if (h) {
      toss = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      h.parentNode.insertBefore(toss, h); toss.appendChild(h);
      var bb = h.getBBox(); toss._c = [bb.x + bb.width / 2, bb.y + bb.height * .6];
      if (sleeping) h.classList.add('nap'); else if (/sad|lonely|sleepy/.test(mood.id)) h.classList.add('sad');
      if (P.held || P.active) h.classList.add('held');
    }
    applyToss();
    $('#tags').innerHTML = '<span class="pill">Lv ' + D.me.level + '</span><span class="pill">' + (sleeping ? '😴 Napping' : esc(mood.label)) + '</span>';
  }
  var faceT = null;
  function face(md, ms) { if (!C.faces || P.active || P.held) return; clearTimeout(faceT); draw(md); faceT = setTimeout(function () { if (!P.active && !P.held) draw(); }, ms || 1500); }

  var bubbleT;
  function say(t, ms) {
    var b = $('#bubble'); b.textContent = t; b.classList.add('on');
    clearTimeout(bubbleT); bubbleT = setTimeout(function () { b.classList.remove('on'); }, ms || 3000);
  }
  function act(name, ms) {
    var h = hero(); if (!h || P.held || P.active) return;
    var keep = h.classList.contains('sad');
    h.classList.remove('hop', 'wiggle', 'spin', 'squish', 'sad', 'chomp', 'dance', 'land', 'flip', 'giggle', 'yawn', 'peek', 'hug'); void h.getBBox();
    h.classList.add(name);
    setTimeout(function () { h.classList.remove(name); if (keep) h.classList.add('sad'); }, ms || 950);
  }
  function burst(x, y, list, n) {
    var st = $('#stage');
    for (var i = 0; i < (n || 6); i++) {
      var s = document.createElement('span'); s.className = 'fx'; s.textContent = list[i % list.length];
      s.style.left = x + 'px'; s.style.top = y + 'px'; s.style.setProperty('--dx', (Math.random() * 120 - 60) + 'px'); s.style.setProperty('--rot', (Math.random() * 80 - 40) + 'deg');
      s.style.animationDelay = (i * 60) + 'ms'; st.appendChild(s); setTimeout(function (n2) { n2.remove(); }, 1700, s);
    }
  }
  function heroCenter() {
    var st = $('#stage').getBoundingClientRect(), h = hero(), r = h ? h.getBoundingClientRect() : st;
    return { x: r.left - st.left + r.width / 2, y: r.top - st.top + r.height * .3, top: r.top - st.top, r: r };
  }
  function touch() { lastTouch = Date.now(); if (sleeping) wake(); }

  function bounds() { var st = $('#stage').getBoundingClientRect(); return { x: st.width * .36, up: st.height * .62 }; }
  function step() {
    var b = bounds(), h = hero();
    P.vy += 1.15; P.x += P.vx; P.y += P.vy; P.rot += (P.vx * 1.4 - P.rot) * .2;
    if (Math.abs(P.x) > b.x) { P.x = Math.sign(P.x) * b.x; P.vx = -P.vx * .6; ST.sfx('pop'); }
    if (P.y < -b.up) { P.y = -b.up; P.vy = Math.abs(P.vy) * .3; }
    if (P.y > 0) {
      P.y = 0;
      if (P.vy > 4) {
        P.vy = -P.vy * .42; P.vx *= .8; ST.sfx('boing'); ST.buzz(12);
        if (h) { h.classList.remove('held', 'land'); void h.getBBox(); h.classList.add('land'); setTimeout(function () { h.classList.remove('land'); }, 450); }
      } else { P.vy = 0; P.vx *= .8; }
    }
    applyToss();
    if (P.y === 0 && P.vy === 0 && Math.abs(P.vx) < .3) { P.active = false; settle(); return; }
    P.raf = requestAnimationFrame(step);
  }
  function settle() {
    P.vx = 0; P.rot = 0; applyToss();
    var h = hero(); if (h) h.classList.remove('held');
    if (P.hard) { P.hard = false; face('okay', 2200); burst(heroCenter().x, heroCenter().top, ['💫', '⭐', '💫'], 5); say(rnd(['Whoa… the room is spinning 💫', 'Again! AGAIN!', 'I can see sounds 😵‍💫', 'Ten out of ten landing.'])); }
    // Walk back to the middle.
    var from = P.x, t0 = performance.now();
    (function back(t) {
      if (P.held || P.active) return;
      var k = Math.min(1, (t - t0) / 700); P.x = from * (1 - (1 - Math.pow(1 - k, 3))); applyToss();
      if (k < 1) requestAnimationFrame(back);
    })(t0);
  }

  function bindStage() {
    var st = $('#stage'), start = null, last = null, can = false;
    st.onpointerdown = function (e) {
      touch(); motionAsk();
      if (game.on) { steer(e.clientX); start = { game: 1 }; try { st.setPointerCapture(e.pointerId); } catch (er) { /* ok */ } return; }
      var r = hero() ? hero().getBoundingClientRect() : null;
      can = !!r && e.clientX > r.left - 24 && e.clientX < r.right + 24 && e.clientY > r.top - 24 && e.clientY < r.bottom + 24;
      start = { x: e.clientX, y: e.clientY, px: P.x, py: P.y }; last = { x: e.clientX, y: e.clientY, t: performance.now(), vx: 0, vy: 0 };
      try { st.setPointerCapture(e.pointerId); } catch (er) { /* ok */ }
      clearTimeout(hugT); hugged = false;
      if (can) hugT = setTimeout(function () { if (start && !P.held) { hugged = true; hug(); } }, 520);
    };
    st.onpointermove = function (e) {
      if (game.on) { if (start) steer(e.clientX); return; }
      if (!start || !can) { if (!P.held && !P.active && !P.walk) lookAt(e.clientX); if (!start) return; }
      var dx = e.clientX - start.x, dy = e.clientY - start.y;
      if (Math.hypot(dx, dy) > 8) clearTimeout(hugT);
      if (!P.held && can && Math.hypot(dx, dy) > 8) {
        P.held = true; P.lean = 0; P.walk = 0; cancelAnimationFrame(P.raf); P.active = false;
        var h = hero(); if (h) h.classList.add('held');
        $('#tapHint').style.opacity = 0; say(rnd(['Hey! Put me down!', 'Wheee?', 'I’m flying!']), 1400);
      }
      if (!P.held) return;
      var now = performance.now(), dt = Math.max(8, now - last.t), b = bounds();
      last.vx = last.vx * .5 + ((e.clientX - last.x) / dt * 16) * .5; last.vy = last.vy * .5 + ((e.clientY - last.y) / dt * 16) * .5;
      last.x = e.clientX; last.y = e.clientY; last.t = now;
      P.x = Math.max(-b.x, Math.min(b.x, start.px + dx)); P.y = Math.max(-b.up, Math.min(0, start.py + dy)); P.rot = Math.max(-28, Math.min(28, last.vx * 2));
      applyToss();
    };
    st.onpointerup = st.onpointercancel = function (e) {
      if (!start) return;
      if (start.game) { start = null; return; }
      clearTimeout(hugT); if (hugged) { hugged = false; start = null; hugEnd(); return; }
      var moved = Math.hypot(e.clientX - start.x, e.clientY - start.y); start = null;
      if (P.held) {
        P.held = false; P.vx = Math.max(-38, Math.min(38, last.vx)); P.vy = Math.max(-42, Math.min(30, last.vy));
        P.hard = Math.hypot(P.vx, P.vy) > 24; P.active = true; ST.sfx('whoosh');
        if (P.hard) say(rnd(['WHEEEEE!', 'AAAAAH!', 'To infinity!']), 1200);
        P.raf = requestAnimationFrame(step); return;
      }
      if (moved < 10 && e.type === 'pointerup') { if (can) tap(e); else walkTo(e); }
    };
  }

  var taps = 0, hugT = 0, hugged = false, lastTap = 0, recent = [];
  function tap(e) {
    var r = $('#stage').getBoundingClientRect(), now = Date.now(); taps++;
    recent = recent.filter(function (t) { return now - t < 1600; }); recent.push(now);
    if (recent.length >= 5) { recent = []; lastTap = 0; return tickle(); }
    if (now - lastTap < 320) { lastTap = 0; return flip(); }
    lastTap = now;
    $('#tapHint').style.opacity = 0;
    act(taps % 7 === 0 ? 'spin' : taps % 2 ? 'hop' : 'squish'); ST.sfx(taps % 2 ? 'pop' : 'boing'); ST.buzz(10);
    burst(e.clientX - r.left, e.clientY - r.top, taps % 3 ? ['💖', '✨', '💕'] : ['⭐', '✨', '🎉']);
    face('thriving', 1400);
    say(taps === 10 ? 'Hehe, that tickles!' : taps === 25 ? 'Okay okay, I love you too 😳' : taps === 50 ? 'You have tapped me 50 times. Legend.' : rnd(C.lines), 1800);
  }

  function flip() {
    act('flip', 1000); ST.sfx('whoosh'); ST.buzz([10, 40, 20]); face('thriving', 1300);
    setTimeout(function () { var c = heroCenter(); burst(c.x, c.top + 30, ['✨', '⭐', '💥'], 6); ST.sfx('boing'); }, 650);
    say(rnd(['Backflip! 🤸', 'Did you see THAT?', 'Ten out of ten. Obviously.', 'Olympics, call me.']), 1800);
  }
  function tickle() {
    act('giggle', 1500); ST.sfx('boing'); ST.buzz([8, 30, 8, 30, 8, 30, 8]); face('thriving', 1700);
    var c = heroCenter(); burst(c.x, c.top, ['😂', '🤣', '😆', '💦'], 8);
    say(rnd(['HAHAHA stop it! 🤣', 'Not the tickles!! 😆', 'I’m ticklish there!', 'HEHEHE okay okay you win']), 2000);
  }
  var hugI = 0;
  function hug() {
    var h = hero(); if (!h) return; h.classList.add('hug'); ST.sfx('sparkle'); ST.buzz([20, 80, 20]); face('thriving', 2200);
    say(rnd(['Awww 🥹 a hug!', 'Best. Customer. Ever. 💕', 'I needed that 🥺', 'Warm hugs = extra flavour']), 2200);
    clearInterval(hugI); hugI = setInterval(function () { var c = heroCenter(); burst(c.x + (Math.random() * 60 - 30), c.top + 10, ['💗', '💕', '💖'], 2); }, 260);
  }
  function hugEnd() { clearInterval(hugI); var h = hero(); if (h) h.classList.remove('hug'); act('hop'); ST.sfx('pop'); }
  // Tap the floor: it hops over there.
  function walkTo(e) {
    if (P.active || P.held) return;
    var st = $('#stage').getBoundingClientRect(), b = { x: st.width * .27 };
    var to = Math.max(-b.x, Math.min(b.x, e.clientX - st.left - st.width / 2)), from = P.x, d = to - from;
    if (Math.abs(d) < 14) return tap(e);
    var hops = Math.max(1, Math.round(Math.abs(d) / 60)), dur = hops * 260, t0 = performance.now();
    P.walk = 1; leanTo(Math.sign(d) * 8); ST.sfx('pop');
    var mk = document.createElement('span'); mk.className = 'spot'; mk.style.left = (e.clientX - st.left) + 'px'; mk.style.top = (e.clientY - st.top) + 'px'; $('#stage').appendChild(mk); setTimeout(function () { mk.remove(); }, 700);
    (function go(t) {
      if (P.held || P.active) { P.walk = 0; return; }
      var k = Math.min(1, (t - t0) / dur); P.x = from + d * k; P.y = -Math.abs(Math.sin(k * hops * Math.PI)) * 16; applyToss();
      if (k < 1) return requestAnimationFrame(go);
      P.y = 0; P.walk = 0; applyToss(); leanTo(0); act('squish', 500);
      if (Math.random() < .5) say(rnd(['Here?', 'Nice spot.', 'Boing boing!', 'Was that a dare?']), 1500);
    })(t0);
  }

  // Shake the phone: dizzy.
  var asked = false, lastShake = 0;
  function motionAsk() {
    if (asked) return; asked = true;
    var go = function () { window.addEventListener('devicemotion', onMotion); window.addEventListener('deviceorientation', onTilt); };
    if (window.DeviceMotionEvent && typeof DeviceMotionEvent.requestPermission === 'function') DeviceMotionEvent.requestPermission().then(function (s) { if (s === 'granted') go(); }).catch(function () {});
    else go();
  }
  function onTilt(e) { if (e.gamma == null || game.on || P.held || P.active || P.walk || $('#home').hidden) return; leanTo(e.gamma / 3); }
  function onMotion(e) {
    var a = e.accelerationIncludingGravity || e.acceleration; if (!a || !D) return;
    var g = Math.hypot(a.x || 0, a.y || 0, a.z || 0);
    if (g > 26 && Date.now() - lastShake > 2500 && !$('#home').hidden) {
      lastShake = Date.now(); touch(); act('spin'); face('okay', 2000); ST.sfx('whoosh');
      burst(heroCenter().x, heroCenter().top, ['💫', '🌀', '💫'], 6); say(rnd(['STOP SHAKING ME 😵‍💫', 'Earthquake?!', 'My scoop is wobbling!']));
    }
  }

  /* ================================================================ actions */
  function sleep() {
    if (sleeping) return; sleeping = true; draw(C.faces ? 'sleepy' : null); ST.sfx('snore'); say('Zzz… five more minutes…', 2600);
    if (game.on) { sleeping = false; return; }
    clearInterval(sleep.t); sleep.t = setInterval(function () { if (!sleeping) return clearInterval(sleep.t); var c = heroCenter(); burst(c.x + 20, c.top, ['💤', 'z', 'Z'], 3); }, 1800);
  }
  function wake() { sleeping = false; clearInterval(sleep.t); draw(); setTimeout(function () { act('hop'); }, 30); say(rnd(['Huh?! I’m awake! I was NOT sleeping.', 'Five more minut… oh hi!']), 2200); }
  function dance() {
    var h = hero(); if (!h || P.active) return; touch();
    h.classList.add('dance'); face('thriving', 3600); say('💃 Dance party!', 2600);
    var n = 0, t = setInterval(function () { ST.sfx('beat'); var c = heroCenter(); burst(c.x + (Math.random() * 80 - 40), c.top + 20, ['🎵', '🎶', '✨'], 2); if (++n > 7) { clearInterval(t); var hh = hero(); if (hh) hh.classList.remove('dance'); } }, 450);
  }
  function wave() { touch(); act('wiggle'); ST.sfx('pop'); var c = heroCenter(); burst(c.x + 30, c.top, ['👋', '👋', '✨'], 4); face('thriving', 1500); say('Hiii ' + D.me.first + '! 👋', 2000); }
  function silly() { touch(); act('spin'); ST.sfx('boing'); face('okay', 1800); var c = heroCenter(); burst(c.x, c.top, ['🤪', '💫', '🙃'], 5); say(rnd(['I’m a professional athlete.', 'Did you see that? Nobody saw that.', 'I meant to do that.', 'Bleh 😜'])); }
  async function feed() {
    touch(); if (busy) return;
    var t = C.treat || '🍬';
    if (D.feed.fed_today) { act('wiggle'); ST.sfx('sad'); say('I’m full! ' + t + ' Come back tomorrow to keep your 🔥 streak.', 2600); return; }
    busy = true;
    var st = $('#stage'), c = heroCenter(), s = document.createElement('div');
    s.className = 'snack'; s.textContent = t; s.style.left = (c.x - 20) + 'px'; s.style.top = '-50px'; st.appendChild(s);
    requestAnimationFrame(function () { s.style.transform = 'translateY(' + (c.top + 70) + 'px) rotate(200deg)'; });
    ST.sfx('whoosh');
    try {
      var r = await ST.fn('char_feed', { token: token, session: localStorage.getItem(KEY) }, { anon: true });
      setTimeout(function () {
        s.style.opacity = 0; setTimeout(function () { s.remove(); }, 200);
        act('chomp', 1000); ST.sfx('chomp'); ST.buzz([10, 60, 10]); face('thriving', 2000);
        burst(heroCenter().x, heroCenter().top, ['❤️', '💖', '✨'], 7);
        D.feed = r.feed;
        say('Yum! ❤️ ' + r.feed.hearts + (r.feed.streak > 1 ? ' · 🔥 ' + r.feed.streak + '-day streak!' : ' · come back tomorrow for a streak 🔥'), 3200);
        chips(); actions();
        if (r.feed.streak === 3 || r.feed.streak === 7) refresh();
        busy = false;
      }, 600);
    } catch (e) { s.remove(); busy = false; ST.toast(ST.say(e), 'bad'); if (e.message === 'session') location.reload(); }
  }
  /* ================================================================ Catch! mini-game */
  var game = { on: false };
  var GKEY = 'st-game-' + token;
  function best() { return +localStorage.getItem(GKEY) || 0; }
  function steer(clientX) { var st = $('#stage').getBoundingClientRect(), b = { x: st.width * .3 }; game.to = Math.max(-b.x, Math.min(b.x, clientX - st.left - st.width / 2)); }
  function catchGame() {
    if (game.on || P.active) return; touch();
    var st = $('#stage'), t = C.treat || '🍬', LEN = 20000;
    $('#tapHint').style.opacity = 0; $('#bubble').classList.remove('on'); $('#stage').scrollIntoView({ behavior: 'smooth', block: 'center' });
    game = { on: true, score: 0, to: P.x, items: [], t0: 0, last: 0 };
    var hud = document.createElement('div'); hud.className = 'hud'; st.appendChild(hud);
    var cd = document.createElement('div'); cd.className = 'count'; st.appendChild(cd);
    var n = 3; cd.textContent = n; ST.sfx('click');
    var ci = setInterval(function () {
      n--; if (n > 0) { cd.textContent = n; ST.sfx('click'); return; }
      clearInterval(ci); cd.textContent = 'GO!'; ST.sfx('levelup'); setTimeout(function () { cd.remove(); }, 500);
      game.t0 = performance.now(); game.last = game.t0; requestAnimationFrame(loop);
    }, 650);
    hud.innerHTML = t + ' 0 · 20s';
    function spawn(now) {
      var w = st.clientWidth, el = document.createElement('span'), r = Math.random(), el2 = (now - game.t0) / LEN;
      var kind = r < .12 + el2 * .12 ? 'bad' : r > .93 ? 'star' : 'good';
      el.className = 'fall'; el.textContent = kind === 'bad' ? rnd(['🧅', '🌶️', '💣']) : kind === 'star' ? '⭐' : t;
      var it = { el: el, kind: kind, x: w / 2 + (Math.random() * 2 - 1) * w * .32, y: -40, v: 2.6 + Math.random() * 1.6 + el2 * 3.4 };
      el.style.left = it.x + 'px'; st.appendChild(el); game.items.push(it);
    }
    function loop(now) {
      if (!game.on) return;
      var left = LEN - (now - game.t0);
      if (left <= 0) return end();
      if (now - game.last > Math.max(300, 680 - (now - game.t0) / 50)) { game.last = now; spawn(now); }
      P.x += (game.to - P.x) * .25; P.lean = Math.max(-14, Math.min(14, (game.to - P.x) * .3)); applyToss();
      var h = heroCenter(), hw = h.r.width * .42, top = h.top + h.r.height * .15, bottom = h.top + h.r.height * .7;
      game.items = game.items.filter(function (it) {
        it.y += it.v; it.el.style.transform = 'translate(-50%,' + it.y + 'px) rotate(' + (it.y * 2) + 'deg)';
        if (it.y > top && it.y < bottom && Math.abs(it.x - h.x) < hw) {
          it.el.remove();
          if (it.kind === 'bad') { game.score = Math.max(0, game.score - 2); ST.sfx('sad'); ST.buzz(60); act('wiggle', 600); if (C.faces) face('sad', 700); burst(it.x, it.y, ['💥', '😖'], 3); }
          else { var add = it.kind === 'star' ? 3 : 1; game.score += add; ST.sfx(it.kind === 'star' ? 'sparkle' : 'chomp'); ST.buzz(8); act('chomp', 400); burst(it.x, it.y, ['+' + add, '✨'], 2); }
          return false;
        }
        if (it.y > st.clientHeight) { it.el.remove(); return false; }
        return true;
      });
      hud.innerHTML = t + ' ' + game.score + ' · ' + Math.ceil(left / 1000) + 's';
      requestAnimationFrame(loop);
    }
    function end() {
      game.on = false; game.items.forEach(function (it) { it.el.remove(); }); hud.remove(); P.lean = 0; settle();
      var b0 = best(), rec = game.score > b0; if (rec) localStorage.setItem(GKEY, game.score);
      ST.sfx(rec ? 'levelup' : 'sparkle'); if (rec) ST.confetti(); act(rec ? 'flip' : 'hop', 1000);
      say(rec ? 'NEW RECORD! ' + game.score + ' 🏆' : game.score + '! ' + rnd(['Not bad!', 'So full 😋', 'Again?']), 3000);
      var s2 = ST.sheet(rec ? 'New record!' : 'Time’s up!', '<div style="text-align:center"><div style="font-size:54px">' + (rec ? '🏆' : t) + '</div><h2 style="margin:6px 0 2px">' + game.score + ' caught</h2>' +
        '<p class="muted">' + (rec ? 'New personal best!' : 'Your best: ' + b0) + '</p>' +
        '<div style="display:flex;gap:10px;margin-top:16px"><button class="btn soft block" data-g="x">Done</button><button class="btn brand block" data-g="again">Play again</button></div></div>');
      s2.el.onclick = function (e) { var b = e.target.closest('[data-g]'); if (!b) return; s2.close(); if (b.dataset.g === 'again') setTimeout(catchGame, 300); };
    }
  }

  function actions() {
    var f = D.feed, t = C.treat || '🍬';
    $('#acts').innerHTML = '<button class="feed' + (f.fed_today ? ' done' : '') + '" data-a="feed">' + t + '<span>' + (f.fed_today ? 'Fed today ✓' : 'Feed ' + esc(nick())) + '</span></button>' +
      [['catch', '🎮', 'Catch' + (best() ? ' · ' + best() : '')], ['dance', '💃', 'Dance'], ['wave', '👋', 'Wave'], ['silly', '🤪', 'Silly'], ['nap', '😴', 'Nap'], ['story', '📸', 'Story']].map(function (a) { return '<button data-a="' + a[0] + '">' + a[1] + '<span>' + a[2] + '</span></button>'; }).join('');
    $('#acts').onclick = function (e) {
      var b = e.target.closest('[data-a]'); if (!b) return; motionAsk();
      ({ feed: feed, catch: catchGame, wave: wave, dance: dance, silly: silly, nap: function () { touch(); sleep(); lastTouch = Date.now() - 1e9; }, story: story })[b.dataset.a]();
    };
  }

  /* ================================================================ home */
  function norm(d) {
    d.feed = d.feed || { fed_today: false, streak: 0, best: 0, hearts: 0 };
    ['badges', 'tried', 'branches', 'friends', 'levels', 'history'].forEach(function (k) { if (!Array.isArray(d[k])) d[k] = []; });
    return d;
  }
  function home(data) {
    D = norm(data); look = Object.assign({}, data.me.look || {}); setBrand(data.brand);
    show('home'); $('#outBtn').hidden = false; $('#outBtn').innerHTML = icon('lock'); $('#sndBtn').hidden = false; sndIcon();
    mood = C.mood(ST.days(D.me.last_visit_at), D.me.orders);
    draw(); bindStage(); aura($('#aura'), look.fx); actions();
    render();
    play(); celebrate();
    setTimeout(syncWallet, 3000);
  }
  function render() {
    var me = D.me;
    $('#hi').textContent = nick() + (me.level ? ' · ' + me.level_name : ' is waking up');
    $('#moodLine').textContent = 'Hi ' + me.first + '! ' + mood.line;
    chips(); nextCard(); invite(); badges(); quest(); branches(); treats(); notes(); history();
    $('#custBtn').innerHTML = icon('wand') + ' Dress up'; $('#custBtn').classList.toggle('dotnew', unseenCount() > 0);
    $('#storyBtn').innerHTML = '📸 Share to story';
    $('#custBtn').onclick = wardrobe; $('#storyBtn').onclick = story;
    var f = 'Card ' + esc(me.code);
    if (D.brand.instagram) f += ' · <a href="' + esc(D.brand.instagram) + '" target="_blank" rel="noopener">Instagram</a>';
    if (D.brand.order_url) f += ' · <a href="' + esc(D.brand.order_url) + '" target="_blank" rel="noopener">Order online</a>';
    $('#foot').innerHTML = f + '<br>Made with Stampet';
  }
  async function refresh() {
    try { var r = await ST.fn('char_get', { token: token, session: localStorage.getItem(KEY) }, { anon: true }); D = norm(r.data); render(); newBadges(); } catch (e) { /* keep what we have */ }
  }
  function chips() {
    var f = D.feed, earned = D.badges.filter(function (b) { return b.earned; }).length, tried = D.tried.filter(function (t) { return t.tried; }).length;
    var c = ['<span>' + (f.streak ? '🔥 ' + f.streak + '-day streak' : '🔥 Start a streak') + '</span>', '<span>❤️ ' + f.hearts + '</span>', '<span>🏅 ' + earned + ' badges</span>'];
    if (D.me.rank) c.push('<span>🏆 #' + D.me.rank + ' of ' + ST.num(D.me.customers) + '</span>');
    if (D.me.level_rank) c.push('<span>🚀 #' + D.me.level_rank + ' to ' + esc(D.me.level_name) + '</span>');
    if (D.friends.length) c.push('<span>👯 ' + D.friends.length + ' friends</span>');
    if (D.tried.length) c.push('<span>😋 ' + tried + '/' + D.tried.length + ' tried</span>');
    $('#chips').innerHTML = c.join('');
  }
  var lines = function () {
    var me = D.me;
    if (!me.orders) return 'Your first visit wakes me up!';
    if (me.next_name) return me.next_left + (me.next_left === 1 ? ' more visit' : ' more visits') + ' and I become ' + me.next_name + '!';
    return 'Max level. You legend.';
  };
  function play() {
    timers.forEach(clearInterval); timers = [];
    setTimeout(function () { say(mood.line, 4000); }, 700);
    var k = 0;
    timers.push(setInterval(function () {
      if (document.hidden || P.held || P.active) return;
      if (!sleeping && Date.now() - lastTouch > 35000) { sleep(); return; }
      if (sleeping) return;
      if (game.on || P.walk || Date.now() - lastTouch < 3000) return;
      k++; antic(k);
    }, 4500));
  }

  function antic(k) {
    var c = heroCenter(), idle = Date.now() - lastTouch;
    if (idle > 20000 && k % 3 === 0) { act('peek', 1200); say(rnd(['Psst… ' + D.me.first + '? Tap me 👉👈', 'Hellooo? Anyone there?', 'I’m bored. Throw me!']), 2400); return; }
    var list = [
      function () { leanTo(-12); setTimeout(function () { leanTo(12); }, 700); setTimeout(function () { leanTo(0); }, 1400); if (k % 2) say('👀', 1200); },
      function () { act('yawn', 1400); if (C.faces) face('sleepy', 1200); say('*yaaawn* 🥱', 1400); },
      function () { act('wiggle'); burst(c.x + 30, c.top, ['🎵', '🎶'], 3); say(rnd(['🎵 la la la', '🎶 hmm hmm']), 1600); },
      function () { act('hop'); },
      function () { act('squish'); say(rnd(C.lines), 2200); },
      function () { var r = $('#stage').getBoundingClientRect(); walkTo({ clientX: r.left + r.width * (.2 + Math.random() * .6), clientY: r.top + r.height * .8 }); },
      function () { act('spin'); },
      function () { say(lines(), 3000); },
    ];
    rnd(list)();
  }
  function nextCard() {
    var me = D.me, el = $('#nextCard');
    if (!me.next_name) {
      el.innerHTML = '<div><h3>👑 Top level!</h3><p class="muted small" style="margin-top:8px">You reached ' + esc(me.level_name) + (me.level_rank ? ', #' + me.level_rank + ' ever to get here' : '') + '.</p></div><div class="ghost-form" style="background:var(--brand)"><div style="width:100%;height:100%">' + C.avatar(me.level, look, 'happy') + '</div></div>';
      return;
    }
    var span = Math.max(1, me.next_at - me.prev_at), done = Math.max(0, me.orders - me.prev_at), pc = Math.min(100, Math.round(done / span * 100));
    el.innerHTML = '<div><span class="pill brand">Next form</span><h3 style="margin-top:10px">' + esc(me.next_name) + '</h3><div class="meter"><i style="width:0"></i></div>' +
      '<p class="small muted"><b class="num" style="color:var(--ink)">' + me.next_left + '</b> ' + (me.next_left === 1 ? 'visit' : 'visits') + ' to go · ' + me.orders + ' so far</p></div>' +
      '<div class="ghost-form" title="Coming soon">' + C.avatar(me.level + 1, {}, 'happy') + '<b>?</b></div>';
    setTimeout(function () { var i = el.querySelector('.meter i'); if (i) i.style.width = Math.max(4, pc) + '%'; }, 200);
  }

  function invite() {
    var bonus = D.brand.referral_bonus | 0;
    var fr = D.friends.map(function (f) {
      return '<div class="friend"><div class="ava">' + C.avatar(Math.max(1, f.level), f.look, 'happy') + '</div>' + esc(f.first) + '<small>' + (f.came ? '✓ +' + bonus + ' for you' : 'joined · first visit soon') + '</small></div>';
    }).join('');
    $('#invite').innerHTML = '<div class="row between"><h3>Your friends</h3><span class="pill brand">' + D.friends.length + ' invited</span></div>' +
      '<div class="invite-hero"><b>' + (bonus ? 'You both get +' + bonus + ' visits' : 'Show off ' + esc(nick())) + '</b><span class="small">' + (bonus ? 'When a friend joins with your link and makes their first visit. No limit.' : 'Send your link to friends.') + '</span></div>' +
      '<div class="friends"><button class="friend add" data-inv style="border:0;background:none;cursor:pointer"><div class="ava">+</div>Invite<small>a friend</small></button>' + fr + '</div>' +
      '<div class="row3"><button class="btn brand" data-s="story">📸 Story</button><button class="btn soft" data-s="wa">' + icon('whatsapp') + ' WhatsApp</button><button class="btn ghost" data-s="copy">' + icon('link') + ' Copy</button></div>';
    $('#invite').onclick = function (e) {
      var b = e.target.closest('[data-s], [data-inv]'); if (!b) return;
      if (b.dataset.inv !== undefined) return inviteSheet();
      ({ story: story, wa: shareWa, copy: function () { ST.copy(refLink()); } })[b.dataset.s]();
    };
  }
  function refLink() { return location.origin + '/b/' + brand.slug + '/join?ref=' + D.me.code; }
  function inviteText() { var bn = D.brand.referral_bonus | 0; return 'Get your own ' + brand.char_name + ' from ' + brand.name + '! It grows every visit.' + (bn ? ' We both get +' + bn + ' visits:' : '') + ' ' + refLink(); }
  function shareWa() { window.open('https://wa.me/?text=' + encodeURIComponent(inviteText()), '_blank'); }
  function inviteSheet() {
    var s = ST.sheet('Invite a friend', '<div class="center"><div style="width:140px;height:140px;margin:0 auto">' + C.avatar(Math.max(1, D.me.level), look, 'thriving') + '</div>' +
      '<p class="muted" style="margin:6px 0 14px">' + esc(nick()) + ' wants a friend. ' + ((D.brand.referral_bonus | 0) ? 'When they join with your link and visit, you both get +' + D.brand.referral_bonus + ' visits.' : '') + '</p></div>' +
      '<div class="col"><button class="btn brand lg block" data-s="share">' + icon('send') + ' Send my link</button><button class="btn soft block" data-s="wa">' + icon('whatsapp') + ' WhatsApp</button><button class="btn ghost block" data-s="story">📸 Share to story</button><button class="btn ghost block" data-s="copy">' + icon('link') + ' Copy link</button></div>');
    s.el.onclick = function (e) {
      var b = e.target.closest('[data-s]'); if (!b) return;
      if (b.dataset.s === 'share') { if (navigator.share) navigator.share({ text: inviteText() }).catch(function () {}); else ST.copy(refLink()); }
      if (b.dataset.s === 'wa') shareWa();
      if (b.dataset.s === 'copy') ST.copy(refLink());
      if (b.dataset.s === 'story') { s.close(); story(); }
    };
  }

  function badges() {
    var list = D.badges.slice().sort(function (a, b) { return (b.earned ? 1 : 0) - (a.earned ? 1 : 0); });
    var n = list.filter(function (b) { return b.earned; }).length;
    $('#badges').innerHTML = '<div class="row between"><h3>Badges</h3><span class="pill brand">' + n + ' of ' + list.length + '</span></div><div class="stickers">' + list.map(function (b, i) {
      var gold = /^(first|pioneer)_|legend|top10/.test(b.id);
      return '<button class="sticker' + (b.earned ? '' : ' locked') + (b.earned && gold ? ' gold' : '') + '" data-i="' + D.badges.indexOf(b) + '" style="--t:' + ((i * 37) % 14 - 7) + 'deg"><b>' + (b.earned ? b.icon : '?') + '</b>' + esc(b.name) + '</button>';
    }).join('') + '</div>';
    $('#badges').onclick = function (e) {
      var b = e.target.closest('[data-i]'); if (!b) return; var x = D.badges[+b.dataset.i];
      ST.sfx(x.earned ? 'sparkle' : 'click');
      ST.toast((x.earned ? x.icon + ' ' + x.name + ': ' : '🔒 ') + x.desc);
    };
  }
  function quest() {
    var t = D.tried; $('#quest').hidden = !t.length; if (!t.length) return;
    var n = t.filter(function (x) { return x.tried; }).length;
    $('#quest').innerHTML = '<div class="row between"><h3>Taste quest</h3><span class="pill brand">' + n + ' of ' + t.length + '</span></div><div class="meter" style="margin-top:12px"><i style="width:' + Math.max(3, n / t.length * 100) + '%"></i></div>' +
      '<div class="quest">' + t.map(function (x) { return '<span class="' + (x.tried ? '' : 'no') + '">' + (x.tried ? '✓ ' : '? ') + esc(x.name) + '</span>'; }).join('') + '</div>' +
      '<p class="tiny faint" style="margin-top:10px">Try new things to earn the Taster and Menu master badges.</p>';
  }
  function branches() {
    var b = D.branches; $('#branches').hidden = b.length < 2; if (b.length < 2) return;
    var n = b.filter(function (x) { return x.visited; }).length;
    $('#branches').innerHTML = '<div class="row between"><h3>Branch hunt</h3><span class="pill brand">' + n + ' of ' + b.length + '</span></div>' + b.map(function (x) {
      return '<div class="treat"><div class="ic">' + (x.visited ? '📍' : '❔') + '</div><div class="grow"><b>' + esc(x.name) + '</b><div class="small muted">' + (x.visited ? 'Visited' : 'Not yet. Visit to collect it') + '</div></div>' + (x.visited ? '<span class="pill good">✓</span>' : '') + '</div>';
    }).join('') + '<p class="tiny faint" style="margin-top:10px">Visit every branch for the Explorer badge.</p>';
  }
  function treats() {
    var out = '<div class="row between"><h3>Treats</h3><span class="pill brand">' + D.levels.filter(function (l) { return l.secret; }).length + ' of ' + D.levels.length + ' unlocked</span></div><div>';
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
      return '<div class="note"><small>' + esc(l.name) + (l.rank ? ' · you were #' + l.rank : '') + '</small>' + esc(l.back) + '</div>';
    }).join('') : '<p class="muted small">Your first visit unlocks a secret note.</p>');
  }
  function history() {
    var h = D.history;
    $('#history').innerHTML = '<div class="row between"><h3>Visits</h3><span class="pill">' + ST.num(D.me.orders) + ' total</span></div>' + (h.length ? '<div class="col" style="gap:0">' + h.map(function (v) {
      var what = v.source === 'referral' ? '🤝 ' + esc(v.note || 'Friend invite') : (v.items && v.items.length ? esc(v.items.join(', ')) : '');
      return '<div class="row" style="padding:10px 0;border-bottom:1px solid var(--line2)"><div class="grow"><div style="font-weight:650">+' + v.delta + (v.delta === 1 ? ' visit' : ' visits') + (v.bonus ? ' <span class="pill brand">+' + v.bonus + ' bonus</span>' : '') + '</div>' +
        ((what || v.branch) ? '<div class="small muted ellipsis">' + [v.branch ? '📍 ' + esc(v.branch) : '', what].filter(Boolean).join(' · ') + '</div>' : '') + '</div><span class="small faint">' + ST.ago(v.at) + '</span></div>';
    }).join('') + '</div>' : '<p class="muted small">No visits yet. Show your Wallet card at the counter.</p>');
  }

  /* ================================================================ level-up reveal + new badges */
  function celebrate() {
    var level = D.me.level, seenLv = +localStorage.getItem(LVKEY);
    localStorage.setItem(LVKEY, level);
    if (!seen()) markSeen();
    if (!localStorage.getItem(LVKEY + '-init')) { localStorage.setItem(LVKEY + '-init', '1'); localStorage.setItem(BKEY, JSON.stringify(D.badges.filter(function (b) { return b.earned; }).map(function (b) { return b.id; }))); return; }
    if (level > seenLv) setTimeout(function () { reveal(level, seenLv); }, 600);
    else newBadges();
  }
  function newBadges() {
    var had; try { had = JSON.parse(localStorage.getItem(BKEY)) || []; } catch (e) { had = []; }
    var fresh = D.badges.filter(function (b) { return b.earned && had.indexOf(b.id) < 0; });
    localStorage.setItem(BKEY, JSON.stringify(D.badges.filter(function (b) { return b.earned; }).map(function (b) { return b.id; })));
    fresh.forEach(function (b, i) { setTimeout(function () { ST.sfx('sparkle'); ST.toast('New badge! ' + b.icon + ' ' + b.name, 'good'); }, 900 + i * 3000); });
    if (fresh.length) $('#custBtn').classList.toggle('dotnew', unseenCount() > 0);
  }
  function reveal(level, from) {
    var news = allItems().filter(function (p) { return p[1].min > from && p[1].min <= level && p[1].min < 99; }).map(function (p) { return p[1].name; });
    var more = news.length > 6 ? news.length - 6 : 0; news = news.slice(0, 6); if (more) news.push('+' + more + ' more in the wardrobe');
    var jump = from > 0 && level - from > 1 ? ' (+' + (level - from) + ' levels!)' : '';
    var ov = document.createElement('div'); ov.className = 'reveal';
    ov.innerHTML = '<button class="rv-x" data-r="x" aria-label="Close">×</button><div class="rays"></div><div class="flash"></div><p id="rvTop">Something is happening to ' + esc(nick()) + '…</p><div class="form shadow" id="rvForm">' + C.avatar(level, look, 'thriving') + '</div>' +
      '<h1 id="rvTitle" style="opacity:0">' + esc(D.me.level_name) + '!</h1><p id="rvSub" style="opacity:0">' + esc(nick()) + ' evolved. A new treat is ready at the counter.</p>' +
      (news.length ? '<div class="unlocks" id="rvNew" style="opacity:0">' + news.map(function (n) { return '<span>' + (n.charAt(0) === '+' ? '' : '✨ ') + esc(n) + '</span>'; }).join('') + '</div>' : '') +
      '<div class="btns"><button class="btn white lg block" data-r="story">📸 Share to story</button><button class="btn glass block" data-r="dress" style="color:#fff">' + icon('wand') + ' Try the new look</button><button class="link" data-r="x" style="color:rgba(255,255,255,.7)">Later</button></div>';
    document.body.appendChild(ov);
    requestAnimationFrame(function () { ov.classList.add('on'); });
    var f = ov.querySelector('#rvForm');
    setTimeout(function () { f.classList.add('shake'); ST.sfx('whoosh'); ST.buzz([30, 60, 30, 60, 30]); }, 700);
    setTimeout(function () {
      ov.querySelector('.flash').style.opacity = 1; ST.sfx('levelup');
      setTimeout(function () {
        f.classList.remove('shake', 'shadow'); f.classList.add('pop'); ov.querySelector('.flash').style.opacity = 0; ov.classList.add('shown');
        ['#rvTitle', '#rvSub', '#rvNew'].forEach(function (s) { var el = ov.querySelector(s); if (el) { el.style.transition = 'opacity .5s'; el.style.opacity = 1; } });
        ov.querySelector('#rvTop').textContent = 'Level ' + level + jump + (D.me.level_rank ? ' · #' + D.me.level_rank + ' ever to get here' : '');
        ST.confetti(); ST.buzz([40, 30, 80]);
      }, 380);
    }, 2600);
    ov.onclick = function (e) {
      var b = e.target.closest('[data-r]'); if (!b) return;
      ov.classList.remove('on'); setTimeout(function () { ov.remove(); }, 400);
      if (b.dataset.r === 'story') story(); if (b.dataset.r === 'dress') wardrobe();
      setTimeout(newBadges, 600);
    };
  }

  /* ================================================================ Wallet card picture (1125 x 432) */
  function custom(lk) { lk = lk || {}; return !!(lk.outfit || lk.stage || (lk.acc && lk.acc.length)); }
  async function stripPng(lk) {
    if (!C.strip || !D || D.me.level < 1) return null;
    try {
      var img = await ST.svgImage(C.strip(D.me.level, lk), 1125, 432, await ST.fontsCss(C.fonts));
      var cv = document.createElement('canvas'); cv.width = 1125; cv.height = 432; cv.getContext('2d').drawImage(img, 0, 0, 1125, 432);
      return cv.toDataURL('image/png');
    } catch (e) { return null; }
  }
  // After a level-up the card shows the plain picture; redraw it with the saved look.
  var syncing = false;
  async function syncWallet() {
    if (syncing || !C.strip || !custom(look) || D.me.strip_level === D.me.level) return;
    syncing = true;
    var png = await stripPng(look);
    try { if (png) { var r = await ST.fn('char_save', { token: token, session: localStorage.getItem(KEY), look: look, strip: png, quiet: true }, { anon: true }); if (r.strip_level) D.me.strip_level = r.strip_level; } } catch (e) { /* try next time */ }
    syncing = false;
  }

  /* ================================================================ story picture (1080 x 1920) */
  function rr(x, c, y, w, h, r) { x.beginPath(); x.moveTo(c + r, y); x.arcTo(c + w, y, c + w, y + h, r); x.arcTo(c + w, y + h, c, y + h, r); x.arcTo(c, y + h, c, y, r); x.arcTo(c, y, c + w, y, r); x.closePath(); }
  function fit(x, t, max, size, weight, fam) { var s = size; do { x.font = weight + ' ' + s + 'px ' + fam; s -= 4; } while (x.measureText(t).width > max && s > 30); }
  var EMO = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif', HEAD = '"Bricolage Grotesque", Inter, sans-serif', BODY = 'Inter, sans-serif';
  async function storyCanvas() {
    try { await Promise.all([document.fonts.load('800 80px "Bricolage Grotesque"'), document.fonts.load('700 40px Inter')]); } catch (e) { /* fallback fonts */ }
    var W = 1080, H = 1920, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    var x = cv.getContext('2d'), cs = getComputedStyle(document.documentElement), c1 = brand.color, c2 = brand.color2 || '#1B1622';
    var g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, cs.getPropertyValue('--soft2').trim() || c1); g.addColorStop(.18, c1); g.addColorStop(1, c2);
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.fillStyle = 'rgba(255,255,255,.13)'; for (var yy = 20; yy < 900; yy += 40) for (var xx = 20; xx < W; xx += 40) { x.beginPath(); x.arc(xx, yy, 2.6, 0, 7); x.fill(); }
    x.textAlign = 'center'; x.fillStyle = '#fff';
    x.font = '700 38px ' + BODY; x.globalAlpha = .85; x.fillText(brand.name.toUpperCase(), W / 2, 130); x.globalAlpha = 1;
    x.font = '700 54px ' + HEAD; x.fillText('Meet my', W / 2, 240);
    fit(x, nick(), 940, 150, 800, HEAD); x.fillText(nick(), W / 2, 380);
    // the character on its stage
    var svg = C.scene(D.me.level, look, 'thriving'), vb = ST.viewBox(svg), sw = 940, sh = Math.round(sw * vb.h / vb.w), sx = 70, sy = 450;
    try {
      var img = await ST.svgImage(svg, sw * 2, sh * 2, await ST.fontsCss(C.fonts));
      x.save(); x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowBlur = 60; x.shadowOffsetY = 24; rr(x, sx - 14, sy - 14, sw + 28, sh + 28, 64); x.fillStyle = '#fff'; x.fill(); x.restore();
      x.save(); rr(x, sx, sy, sw, sh, 52); x.clip(); x.drawImage(img, sx, sy, sw, sh); x.restore();
    } catch (e) { /* draw without the scene */ }
    var fx = FX.find(function (f) { return f.id === look.fx; });
    if (fx && fx.e.length) { x.font = '64px ' + EMO; for (var k = 0; k < 9; k++) { var a = k / 9 * Math.PI * 2; x.fillText(fx.e[k % fx.e.length], W / 2 + Math.cos(a) * 520, sy + sh / 2 + Math.sin(a) * (sh / 2 + 70)); } }
    var y = sy + sh + 110;
    var pill = 'Lv ' + D.me.level + ' · ' + D.me.level_name; x.font = '800 46px ' + HEAD; var pw = x.measureText(pill).width + 80;
    rr(x, W / 2 - pw / 2, y - 62, pw, 90, 45); x.fillStyle = '#fff'; x.fill(); x.fillStyle = '#1B1622'; x.fillText(pill, W / 2, y);
    y += 140;
    var earned = D.badges.filter(function (b) { return b.earned; });
    var stats = [[ST.num(D.me.orders), 'visits'], [earned.length, 'badges'], [D.feed.streak ? '🔥' + D.feed.streak : '❤️' + D.feed.hearts, D.feed.streak ? 'day streak' : 'hearts']];
    stats.forEach(function (s2, i) {
      var cx = W / 2 + (i - 1) * 320; x.fillStyle = '#fff'; x.font = '800 78px ' + HEAD + ',' + EMO; x.fillText(String(s2[0]), cx, y); x.font = '600 32px ' + BODY; x.globalAlpha = .8; x.fillText(s2[1], cx, y + 48); x.globalAlpha = 1;
    });
    y += 120;
    earned.slice(0, 6).forEach(function (b, i, arr) {
      var cx = W / 2 + (i - (arr.length - 1) / 2) * 130; x.beginPath(); x.arc(cx, y + 50, 54, 0, 7); x.fillStyle = '#fff'; x.fill(); x.font = '60px ' + EMO; x.fillText(b.icon, cx, y + 72);
    });
    var by = 1610; rr(x, 90, by, W - 180, 200, 50); x.fillStyle = 'rgba(255,255,255,.16)'; x.fill(); x.strokeStyle = 'rgba(255,255,255,.5)'; x.setLineDash([14, 12]); x.lineWidth = 4; x.stroke(); x.setLineDash([]);
    x.fillStyle = '#fff'; fit(x, 'Get your own ' + brand.char_name + ' 👇', W - 260, 56, 800, HEAD + ',' + EMO); x.fillText('Get your own ' + brand.char_name + ' 👇', W / 2, by + 88);
    x.font = '600 34px ' + BODY; x.globalAlpha = .85; x.fillText((D.brand.referral_bonus | 0) ? 'Tap my link · we both get +' + D.brand.referral_bonus + ' visits' : 'Tap my link to join', W / 2, by + 146); x.globalAlpha = 1;
    if (brand.demo) { x.font = '600 24px ' + BODY; x.globalAlpha = .6; x.fillText('Demo by Stampet · not affiliated with ' + brand.name, W / 2, 1880); x.globalAlpha = 1; }
    return cv;
  }
  async function story() {
    touch();
    var s = ST.sheet('Share to your story', '<div class="skel" style="width:62%;aspect-ratio:9/16;margin:0 auto;border-radius:18px"></div>');
    var cv = await storyCanvas(), blob = await new Promise(function (r) { cv.toBlob(r, 'image/png'); });
    var file = new File([blob], brand.slug + '-' + (look.nickname || brand.char_name).toLowerCase().replace(/\W+/g, '-') + '.png', { type: 'image/png' }), url = URL.createObjectURL(blob);
    var canFile = !!(navigator.canShare && navigator.canShare({ files: [file] }));
    s.body.innerHTML = '<img class="story-prev" src="' + url + '" alt="Your story picture">' +
      '<p class="steps-mini"><b>1.</b> Tap Share, pick <b>Instagram → Story</b>.<br><b>2.</b> Add the <b>Link</b> sticker and paste. Your invite link is copied when you tap Share.<br><b>3.</b> Post it and tag your friends 🎉</p>' +
      '<div class="col"><button class="btn brand lg block" data-x="share">📸 ' + (canFile ? 'Share' : 'Save picture') + '</button>' + (canFile ? '<button class="btn ghost block" data-x="save">Save picture</button>' : '') + '<button class="btn ghost block" data-x="copy">' + icon('link') + ' Copy my link</button></div>';
    s.el.onclick = function (e) {
      var b = e.target.closest('[data-x]'); if (!b) return;
      if (b.dataset.x === 'copy') return ST.copy(refLink());
      if (navigator.clipboard) navigator.clipboard.writeText(refLink()).catch(function () {});
      if (b.dataset.x === 'share' && canFile) { navigator.share({ files: [file] }).then(function () { ST.sfx('sparkle'); }).catch(function () {}); return; }
      var a = document.createElement('a'); a.href = url; a.download = file.name; a.click(); ST.toast('Saved. Your link is copied too.', 'good');
    };
  }

  /* ================================================================ wardrobe */
  function wardrobe() {
    touch();
    var level = D.me.level, draft = JSON.parse(JSON.stringify(look)), tab = 'outfit', s0 = seen() || [];
    draft.acc = draft.acc || [];
    var TABS = [['outfit', 'palette', 'Colours', C.outfits || []], ['acc', 'crown', 'Wear', C.accessories || []], ['fx', 'sparkle', 'Effects', FX], ['stage', 'image', 'Stage', C.stages || []], ['name', 'tag', 'Name', []]];
    var items = allItems(), have = items.filter(function (p) { return unlocked(p[1]); }).length;
    var s = ST.sheet('Wardrobe', '<div class="preview" id="pv"><div id="pvs"></div><div class="aura" id="pva"></div></div>' +
      '<div class="wardhead"><div class="grow"><b>Collected ' + have + ' / ' + items.length + '</b><div class="meter" style="margin-top:6px;height:8px"><i style="width:' + (have / items.length * 100) + '%"></i></div></div><button class="btn soft sm" id="dice">🎲 Shuffle</button></div>' +
      '<div class="tabs" id="tb"></div><div id="op"></div><div class="sp"></div><div class="row"><button class="btn ghost" id="rs">Reset</button><button class="btn brand grow" id="sv">' + icon('check') + ' Save look</button></div>', { onclose: function () { markSeen(); $('#custBtn').classList.toggle('dotnew', false); } });
    var el = s.el;
    function pv(twirl) {
      el.querySelector('#pvs').innerHTML = C.scene(level, draft, 'thriving');
      aura(el.querySelector('#pva'), draft.fx);
      if (twirl) { var p = el.querySelector('#pv'); p.classList.remove('twirl'); void p.offsetWidth; p.classList.add('twirl'); }
    }
    function tile(kind, x) {
      var ok = unlocked(x), r = rarity(x), isNew = ok && s0.indexOf(kind + ':' + x.id) < 0 && seen();
      var on = kind === 'outfit' ? (draft.outfit || '') === x.id : kind === 'acc' ? draft.acc.indexOf(x.id) >= 0 : kind === 'fx' ? (draft.fx || '') === x.id : (draft.stage || C.defaultStage(level)) === x.id;
      var pic = kind === 'outfit' ? C.avatar(Math.max(level, 1), Object.assign({}, draft, { outfit: x.id }), 'happy')
        : kind === 'acc' ? C.avatar(Math.max(level, 1), Object.assign({}, draft, { acc: [x.id] }), 'happy')
        : kind === 'fx' ? '<span class="fxpic">' + (x.e.length ? x.e.join('') : '🚫') + '</span>'
        : C.scene(level, Object.assign({}, draft, { stage: x.id }), 'happy');
      return '<button class="opt r' + r + (on ? ' on' : '') + (ok ? '' : ' locked') + '" data-k="' + kind + '" data-id="' + esc(x.id) + '">' + (isNew ? '<span class="new">NEW</span>' : '') +
        '<div class="pic">' + pic + '</div>' + (r ? '<span class="rar">' + RAR[r] + '</span>' : '') + esc(x.name) + (ok ? '' : '<span class="lk">' + icon('lock') + esc(lockText(x)) + '</span>') + '</button>';
    }
    function render() {
      el.querySelector('#tb').innerHTML = TABS.map(function (t) { return '<button data-t="' + t[0] + '" class="' + (t[0] === tab ? 'on' : '') + '">' + icon(t[1]) + t[2] + '</button>'; }).join('');
      var t = TABS.find(function (x) { return x[0] === tab; }), o;
      if (tab === 'name') {
        var ideas = [brand.char_name, 'Lil ' + brand.char_name, 'Captain ' + D.me.first, brand.char_name + ' Jr', 'Sir ' + brand.char_name, 'Snack'];
        o = '<label class="field"><span>Nickname</span><input id="nn" maxlength="16" placeholder="' + esc(brand.char_name) + '" value="' + esc(draft.nickname || '') + '"></label>' +
          '<div class="row wrap" style="margin-top:12px">' + ideas.map(function (n) { return '<button class="pill brand" style="border:0;cursor:pointer" data-n="' + esc(n) + '">' + esc(n) + '</button>'; }).join('') + '</div>';
      } else {
        var list = t[3].slice().sort(function (a, b) { return (unlocked(b) ? 1 : 0) - (unlocked(a) ? 1 : 0); });
        o = (tab === 'acc' ? '<p class="small muted" style="margin-bottom:10px">Up to ' + (C.maxAcc || 3) + ' at once. One per spot.</p>' : '') + '<div class="opts">' + list.map(function (x) { return tile(tab, x); }).join('') + '</div>';
      }
      el.querySelector('#op').innerHTML = o;
      var nn = el.querySelector('#nn'); if (nn) nn.oninput = function () { draft.nickname = nn.value; };
    }
    function pick(kind, id) {
      if (kind === 'outfit') draft.outfit = id;
      if (kind === 'stage') draft.stage = id;
      if (kind === 'fx') draft.fx = id;
      if (kind === 'acc') {
        var i = draft.acc.indexOf(id);
        if (i >= 0) draft.acc.splice(i, 1);
        else {
          var slot = (C.accessories.find(function (x) { return x.id === id; }) || {}).slot;
          draft.acc = draft.acc.filter(function (a) { var x = C.accessories.find(function (y) { return y.id === a; }); return !x || x.slot !== slot; });
          if (draft.acc.length >= (C.maxAcc || 3)) draft.acc.shift();
          draft.acc.push(id);
        }
      }
    }
    el.querySelector('#tb').onclick = function (e) { var b = e.target.closest('[data-t]'); if (b) { tab = b.dataset.t; ST.sfx('click'); render(); } };
    el.querySelector('#op').onclick = function (e) {
      var b = e.target.closest('.opt, [data-n]'); if (!b) return;
      if (b.dataset.n) { draft.nickname = b.dataset.n; ST.sfx('pop'); render(); return; }
      var all = TABS.find(function (t) { return t[0] === b.dataset.k; })[3], it = all.find(function (x) { return x.id === b.dataset.id; });
      if (!unlocked(it)) { ST.toast('🔒 Unlock with: ' + lockText(it)); ST.sfx('sad'); ST.buzz(30); return; }
      pick(b.dataset.k, b.dataset.id); ST.buzz(8); ST.sfx('sparkle'); pv(true); render();
    };
    el.querySelector('#dice').onclick = function () {
      var n = 0, ok = function (arr) { return arr.filter(unlocked); };
      var roll = setInterval(function () {
        var o = ok(C.outfits || []), a = ok(C.accessories || []), f = ok(FX), st = ok(C.stages || []);
        if (o.length) draft.outfit = rnd(o).id; if (st.length) draft.stage = rnd(st).id; if (f.length) draft.fx = rnd(f).id;
        draft.acc = []; a.slice().sort(function () { return Math.random() - .5; }).forEach(function (x) { if (draft.acc.length < 2 && Math.random() > .4) pick('acc', x.id); });
        ST.sfx('click'); pv(false);
        if (++n > 8) { clearInterval(roll); ST.sfx('sparkle'); pv(true); render(); }
      }, 110);
    };
    el.querySelector('#rs').onclick = function () { draft = { acc: [], nickname: draft.nickname }; pv(true); render(); };
    el.querySelector('#sv').onclick = async function () {
      var btn = this; ST.busy(btn, true, 'Saving…');
      try {
        var png = custom(draft) ? await stripPng(draft) : null;
        var r = await ST.fn('char_save', { token: token, session: localStorage.getItem(KEY), look: draft, strip: png }, { anon: true });
        if (r.strip_level) D.me.strip_level = r.strip_level;
        look = r.look; D.me.look = look; s.close(); draw(); aura($('#aura'), look.fx); render(); actions();
        setTimeout(function () { act('spin'); ST.sfx('sparkle'); say(rnd(['Do I look good? 😎', 'Fresh fit unlocked.', 'Runway ready 💅', 'Take a picture! 📸'])); }, 350);
        ST.toast(r.wallet ? 'Saved! Your Wallet card is updating ✨' : 'New look saved', 'good');
      } catch (e) { ST.busy(btn, false); ST.toast(ST.say(e), 'bad'); if (e.message === 'session') location.reload(); }
    };
    pv(false); render();
  }

  /* ================================================================ start */
  function sndIcon() { $('#sndBtn').textContent = ST.muted() ? '🔇' : '🔊'; }
  $('#sndBtn').onclick = function () { localStorage.setItem('st-mute', ST.muted() ? '0' : '1'); sndIcon(); ST.sfx('pop'); };
  $('#outBtn').onclick = function () { localStorage.removeItem(KEY); location.reload(); };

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

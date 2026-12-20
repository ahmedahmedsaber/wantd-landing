/* Stampet · customer sign-up: /b/<slug>/join */
(function () {
  'use strict';
  var $ = ST.$, esc = ST.esc;
  var slug = (location.pathname.match(/^\/b\/([a-z0-9-]+)/) || [])[1];
  var B = null, C = null, ref = (new URLSearchParams(location.search).get('ref') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12);

  var pins = ST.$$('#pins input');
  pins.forEach(function (p, i) {
    p.addEventListener('input', function () { p.value = p.value.replace(/\D/g, '').slice(-1); if (p.value && pins[i + 1]) pins[i + 1].focus(); });
    p.addEventListener('keydown', function (e) { if (e.key === 'Backspace' && !p.value && pins[i - 1]) pins[i - 1].focus(); });
    p.addEventListener('paste', function (e) {
      var t = (e.clipboardData.getData('text') || '').replace(/\D/g, '').slice(0, 4); if (!t) return; e.preventDefault();
      t.split('').forEach(function (d, k) { pins[k].value = d; }); pins[Math.min(3, t.length)].focus();
    });
  });

  async function start() {
    if (!slug) return;
    try {
      var r = await ST.fn('brand_public', { slug: slug }, { anon: true });
      B = r.brand; ST.paint(B.color, B.color2);
      document.title = 'Get your ' + B.char_name + ' card · ' + B.name;
      $('#demo').innerHTML = ST.demoBar(B);
      $('#bn').textContent = B.name;
      C = await ST.loadChar(slug, B);
      $('#who').innerHTML = C.avatar(Math.max(1, Math.ceil((C.levels || 3) * .4)), {}, 'happy');
      $('#say').textContent = 'Hi! I’m ' + B.char_name + '. Take me home?';
      $('#h1').textContent = 'Adopt ' + B.char_name;
      $('#sub').textContent = 'A free card for your phone’s Wallet. Every visit, ' + B.char_name + ' grows and you unlock treats.';
      var L = r.levels, n = L.length, pick = n > 2 ? [0, Math.floor((n - 1) / 2), n - 1] : L.map(function (_, i) { return i; });
      $('#forms').innerHTML = pick.map(function (i, k) {
        return (k ? '<span class="arrow">' + ST.icon('next') + '</span>' : '') + '<div><div class="pic' + (k ? ' sil' : '') + '">' + C.avatar(i + 1, {}, 'happy') + '</div>' + (k ? (k === pick.length - 1 ? '???' : 'Visit ' + L[i].at) : esc(L[i].name)) + '</div>';
      }).join('');
      if (ref) {
        try {
          var f = await ST.fn('ref_info', { slug: slug, ref: ref }, { anon: true });
          if (f.ok) {
            $('#who').innerHTML = '<div style="display:flex;justify-content:center;align-items:flex-end;gap:0;height:100%"><div style="width:58%;height:88%">' + C.avatar(Math.max(1, f.level), f.look, 'happy') + '</div><div style="width:50%;height:70%">' + C.avatar(1, {}, 'happy') + '</div></div>';
            $('#who').style.width = '260px';
            $('#say').textContent = f.first + '’s ' + B.char_name + ' wants a friend!';
            $('#h1').textContent = f.first + ' invited you';
            $('#sub').textContent = f.bonus ? 'Get your own ' + B.char_name + '. After your first visit, you and ' + f.first + ' both get +' + f.bonus + ' visits.' : 'Get your own ' + B.char_name + '. It grows every visit.';
          } else ref = '';
        } catch (e) { ref = ''; }
      }
      if (!B.join_open) { $('#f').innerHTML = '<p class="muted center">Sign-ups are closed right now. Ask at the counter.</p>'; }
    } catch (e) {
      $('#h1').textContent = 'Not found'; $('#sub').textContent = 'This page does not exist.'; $('#formCard').hidden = true; $('#say').hidden = true;
    }
  }

  $('#f').addEventListener('submit', async function (e) {
    e.preventDefault();
    var f = e.target, pin = pins.map(function (p) { return p.value; }).join(''), btn = $('#go');
    $('#err').textContent = '';
    if (f.name.value.trim().length < 2) return void ($('#err').textContent = 'Write your name.');
    if (pin.length !== 4) return void ($('#err').textContent = 'Make a 4-number PIN.');
    ST.busy(btn, true, 'Making your card…');
    try {
      var r = await ST.fn('join', { slug: slug, name: f.name.value, phone: f.phone.value, pin: pin, website: f.website.value, ref: ref }, { anon: true });
      done(r);
    } catch (er) { ST.busy(btn, false); $('#err').textContent = ST.say(er); }
  });

  function done(r) {
    $('#formCard').hidden = true;
    var d = $('#done'); d.hidden = false;
    $('#say').textContent = r.existed ? 'You’re back! I missed you.' : 'Yay! We’re a team now.';
    $('#h1').textContent = r.existed ? 'You already have a card' : 'Your card is ready';
    if (!r.existed) ST.confetti();
    d.innerHTML = '<h2>' + (r.existed ? 'Welcome back' : 'Add it to your Wallet') + '</h2><p class="muted" style="margin-top:6px">Tap below, then “Add”. Show the card at the counter every visit.</p>' +
      (r.url ? '<a class="btn brand lg block" href="' + esc(r.url) + '">' + ST.icon('plus') + ' Add to Wallet</a>' : '') +
      (r.char_url && !r.existed ? '<a class="btn ghost block" href="' + esc(r.char_url) + '">' + ST.icon('sparkle') + ' Meet ' + esc(B.char_name) + '</a><p class="tiny faint" style="margin-top:10px">The link is also on the back of your card. Use your PIN to open it.</p>' : '');
  }
  start();
})();

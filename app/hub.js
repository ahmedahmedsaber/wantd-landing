/* Stampet hub at wantdeg.com: every brand in one place. The Stampet team sees all brands; brand owners see theirs. */
(function () {
  'use strict';
  var $ = ST.$, esc = ST.esc, icon = ST.icon, sb = ST.sb, me = null, rows = [];

  async function boot() {
    var s = sb && (await sb.auth.getSession()).data.session;
    if (!s) { $('#login').hidden = false; return; }
    try { me = await ST.fn('me', {}); } catch (e) { $('#login').hidden = false; $('#lm').textContent = ST.say(e); await sb.auth.signOut(); return; }
    $('#login').hidden = true; $('#hub').hidden = false; $('#out').hidden = false; $('#out').innerHTML = icon('out') + ' Sign out';
    var h = new Date().getHours();
    $('#hi').textContent = (h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening') + (me.name ? ', ' + me.name.split(' ')[0] : '');
    load();
  }

  async function load() {
    if (me.super) {
      try { rows = await sb.rpc('st_hub').then(function (r) { if (r.error) throw r.error; return r.data; }); }
      catch (e) { rows = []; ST.toast(ST.say(e), 'bad'); }
    } else rows = me.brands.map(function (b) { return Object.assign({}, b, { spark: [] }); });
    var t = rows.reduce(function (a, b) { a.c += +b.customers || 0; a.o += +b.orders_7d || 0; a.r += +b.revenue_30d || 0; a.n += +b.new_7d || 0; return a; }, { c: 0, o: 0, r: 0, n: 0 });
    $('#sub').textContent = rows.length + (rows.length === 1 ? ' brand' : ' brands') + (me.super ? ' · Stampet team' : '');
    $('#kpis').innerHTML = me.super ? [['Brands', rows.length], ['Cards', ST.num(t.c)], ['Visits this week', ST.num(t.o)], ['New cards this week', ST.num(t.n)]].map(function (k) { return '<div class="kpi"><div class="k">' + k[0] + '</div><div class="v">' + k[1] + '</div></div>'; }).join('') : '';
    draw();
  }

  async function draw() {
    var qv = ($('#fq').value || '').toLowerCase();
    var list = rows.filter(function (b) { return !qv || (b.name + ' ' + b.slug).toLowerCase().indexOf(qv) >= 0; });
    $('#tiles').innerHTML = list.map(function (b) {
      var sp = b.spark || [], mx = Math.max.apply(null, sp.concat([1]));
      return '<a class="tile" href="/b/' + esc(b.slug) + '/" style="--c:' + esc(b.color) + ';--c2:' + esc(b.color2 || '#1B1622') + '">' +
        '<div class="art"><div class="badges">' + (b.demo ? '<span class="pill">Demo</span>' : '<span class="pill">Live</span>') + (b.active === false ? '<span class="pill">Paused</span>' : '') + '</div><div class="who" data-slug="' + esc(b.slug) + '"></div></div>' +
        '<div class="body"><div><h3>' + esc(b.name) + '</h3><p class="small faint">' + esc(b.char_name) + ' · /b/' + esc(b.slug) + (b.last_order_at ? ' · last visit ' + ST.ago(b.last_order_at) : '') + '</p></div>' +
        (me.super ? '<div class="nums"><div><b>' + ST.num(b.customers) + '</b><span>cards</span></div><div><b>' + ST.num(b.orders_7d) + '</b><span>visits 7d</span></div><div><b>' + ST.num(b.team) + '</b><span>team</span></div></div>' +
          '<div class="spark" title="Visits, last 14 days">' + sp.map(function (n) { return '<i class="' + (n ? '' : 'z') + '" style="height:' + (n ? Math.max(8, n / mx * 100) : 6) + '%"></i>'; }).join('') + '</div>' : '') +
        '<div class="acts"><span class="btn light">Open</span><button class="btn ghost" data-join="' + esc(b.slug) + '" title="Copy join link">' + icon('link') + '</button><button class="btn ghost" data-open="' + esc(b.slug) + '" title="Open join page">' + icon('qr') + '</button></div></div></a>';
    }).join('') + (me.super ? '<button class="tile add" id="addB"><div class="plus">' + icon('plus') + '</div><b style="color:#fff">New brand</b><span class="small">Starts as a demo</span></button>' : '');
    var add = $('#addB'); if (add) add.onclick = newBrand;
    for (var i = 0; i < list.length; i++) {
      var b = list[i], C = await ST.loadChar(b.slug, b), el = document.querySelector('.who[data-slug="' + b.slug + '"]');
      if (el) el.innerHTML = C.avatar(Math.max(1, C.levels || 3), {}, "happy");
    }
  }
  $('#fq').oninput = draw;
  $('#tiles').addEventListener('click', function (e) {
    var j = e.target.closest('[data-join]'), o = e.target.closest('[data-open]');
    if (j) { e.preventDefault(); ST.copy(location.origin + '/b/' + j.dataset.join + '/join'); }
    if (o) { e.preventDefault(); window.open('/b/' + o.dataset.open + '/join', '_blank'); }
  });

  function newBrand() {
    var s = ST.sheet('New brand', '<form class="col" style="gap:14px">' +
      '<label class="field"><span>Brand name</span><input name="name" required placeholder="e.g. Sugar Rush Bakery"></label>' +
      '<label class="field"><span>Address</span><input name="slug" required pattern="[a-z0-9-]{2,30}" placeholder="sugarrush"><small>wantdeg.com/b/<b id="sl">sugarrush</b></small></label>' +
      '<label class="field"><span>Character name</span><input name="char_name" required placeholder="e.g. Crumb"></label>' +
      '<div class="grid g2"><label class="field"><span>Main colour</span><input name="color" type="color" value="#6C4CF1" style="padding:4px"></label><label class="field"><span>Dark colour</span><input name="color2" type="color" value="#1B1622" style="padding:4px"></label></div>' +
      '<label class="field"><span>Copy levels from</span><select name="template"><option value="">Start empty</option>' + rows.map(function (b) { return '<option value="' + esc(b.slug) + '">' + esc(b.name) + '</option>'; }).join('') + '</select></label>' +
      '<label class="row between"><span><b>Demo</b><br><span class="small muted">Adds “not affiliated” on public pages</span></span><span class="switch"><input type="checkbox" name="demo" checked><i></i></span></label>' +
      '<p class="small muted">The character drawing and card pictures go in <b>brands/&lt;address&gt;/</b> in the site files. Until then it uses a simple friendly blob.</p>' +
      '<button class="btn brand lg block">Create brand</button></form>');
    var f = s.el.querySelector('form');
    f.name.oninput = function () { if (!f.slug.dataset.touched) { f.slug.value = f.name.value.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30); s.el.querySelector('#sl').textContent = f.slug.value; } };
    f.slug.oninput = function () { f.slug.dataset.touched = 1; s.el.querySelector('#sl').textContent = f.slug.value; };
    f.onsubmit = async function (e) {
      e.preventDefault(); var b = f.querySelector('.btn.brand'); ST.busy(b, true, 'Creating…');
      try {
        await ST.fn('brand_create', { name: f.name.value, slug: f.slug.value, char_name: f.char_name.value, color: f.color.value, color2: f.color2.value, template: f.template.value, demo: f.demo.checked });
        ST.toast('Brand created', 'good'); s.close(); load();
      } catch (er) { ST.busy(b, false); ST.toast(ST.say(er), 'bad'); }
    };
  }

  $('#lf').onsubmit = async function (e) {
    e.preventDefault(); var f = e.target, b = f.querySelector('button'); ST.busy(b, true, 'Signing in…'); $('#lm').textContent = '';
    var r = await sb.auth.signInWithPassword({ email: f.email.value.trim(), password: f.password.value });
    if (r.error) { ST.busy(b, false); $('#lm').textContent = ST.say(r.error); return; }
    ST.busy(b, false); boot();
  };
  $('#out').onclick = async function () { await sb.auth.signOut(); location.reload(); };
  boot();
})();

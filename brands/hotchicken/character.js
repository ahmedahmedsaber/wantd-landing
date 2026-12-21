/* The Hot Chicken Company · Nash. Character module for Stampet (window.ST_CHAR), made from the proposal. Demo, not affiliated. */
(function () {
let _id = 0; const uid = p => p + (++_id);

const lg = (stops, x2 = 0, y2 = 1) => { const id = uid('lg'); return { id, url: `url(#${id})`, def: `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map((c, i) => `<stop offset="${i / (stops.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient>` }; };
const rg = (stops, cx = .5, cy = .5, r = .5) => { const id = uid('rg'); return { id, url: `url(#${id})`, def: `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([c, o, off]) => `<stop offset="${off}" stop-color="${c}" stop-opacity="${o}"/>`).join('')}</radialGradient>` }; };
const FILTERS = `<filter id="desat"><feColorMatrix type="saturate" values="0.3"/></filter><filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter><filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>`;
const star4 = (x, y, r, c, o = 1) => `<path d="M${x} ${y - r} Q${x + r * .18} ${y - r * .18} ${x + r} ${y} Q${x + r * .18} ${y + r * .18} ${x} ${y + r} Q${x - r * .18} ${y + r * .18} ${x - r} ${y} Q${x - r * .18} ${y - r * .18} ${x} ${y - r}Z" fill="${c}" opacity="${o}"/>`;
const heart = (x, y, r, c) => `<path d="M${x} ${y + r * .9} C${x - r * 1.6} ${y - r * .2} ${x - r * .8} ${y - r * 1.4} ${x} ${y - r * .45} C${x + r * .8} ${y - r * 1.4} ${x + r * 1.6} ${y - r * .2} ${x} ${y + r * .9}Z" fill="${c}"/>`;
const octa = (x, y, r) => { let p = ''; for (let i = 0; i < 16; i++) { const a = Math.PI / 8 * i - Math.PI / 2, rr = i % 2 ? r * .72 : r; p += (i ? 'L' : 'M') + (x + rr * Math.cos(a)).toFixed(2) + ' ' + (y + rr * Math.sin(a)).toFixed(2); } return p + 'Z'; };
const octaSq = (x, y, r) => `M${x} ${y - r} L${x + r * .7071} ${y - r * .7071} L${x + r} ${y} L${x + r * .7071} ${y + r * .7071} L${x} ${y + r} L${x - r * .7071} ${y + r * .7071} L${x - r} ${y} L${x - r * .7071} ${y - r * .7071}Z`;
// 8-point Damascene star (two squares)
const dstar = (x, y, r, attrs) => `<rect x="${x - r * .7071}" y="${y - r * .7071}" width="${r * 1.4142}" height="${r * 1.4142}" ${attrs}/><rect x="${x - r * .7071}" y="${y - r * .7071}" width="${r * 1.4142}" height="${r * 1.4142}" transform="rotate(45 ${x} ${y})" ${attrs}/>`;

function qr(seed) {
  const n = 25; let s = seed * 7919 + 13; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280; let r = '';
  const f = (x, y) => `<rect x="${x}" y="${y}" width="7" height="7"/><rect x="${x + 1}" y="${y + 1}" width="5" height="5" fill="#fff"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3"/>`;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const inF = (x < 8 && y < 8) || (x > 16 && y < 8) || (x < 8 && y > 16); if (!inF && rnd() > .52) r += `<rect x="${x}" y="${y}" width="1.02" height="1.02"/>`; }
  return `<svg viewBox="0 0 25 25" shape-rendering="crispEdges">${r}${f(0, 0)}${f(18, 0)}${f(0, 18)}</svg>`;
}
const ICONS = {
  signal: '<svg width="17" height="11" viewBox="0 0 17 11"><rect x="0" y="7" width="3" height="4" rx="1" fill="currentColor"/><rect x="4.5" y="5" width="3" height="6" rx="1" fill="currentColor"/><rect x="9" y="2.5" width="3" height="8.5" rx="1" fill="currentColor"/><rect x="13.5" y="0" width="3" height="11" rx="1" fill="currentColor"/></svg>',
  wifi: '<svg width="15" height="11" viewBox="0 0 15 11"><path d="M7.5 2.2c2.2 0 4.2.8 5.7 2.2l1.1-1.1C12.5 1.6 10.1.6 7.5.6S2.5 1.6.7 3.3l1.1 1.1c1.5-1.4 3.5-2.2 5.7-2.2zm0 3.1c1.3 0 2.5.5 3.5 1.3l1.1-1.1C10.9 4.4 9.3 3.7 7.5 3.7S4.1 4.4 2.9 5.5L4 6.6c1-.8 2.2-1.3 3.5-1.3zm0 3.1c-.6 0-1.1.2-1.4.6L7.5 10.4 8.9 9c-.3-.4-.8-.6-1.4-.6z" fill="currentColor"/></svg>',
  batt: '<svg width="26" height="12" viewBox="0 0 26 12"><rect x=".5" y=".5" width="22" height="11" rx="3.5" fill="none" stroke="currentColor" opacity=".4"/><rect x="2" y="2" width="17" height="8" rx="2" fill="currentColor"/></svg>',
  torch: '<svg width="14" height="20" viewBox="0 0 14 20"><path d="M2 1h10v4l-2 3v11H4V8L2 5z" fill="none" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>',
  cam: '<svg width="20" height="16" viewBox="0 0 20 16"><path d="M2 4h4l1.5-2h5L14 4h4v10H2z" fill="none" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/><circle cx="10" cy="9" r="3" fill="none" stroke="#fff" stroke-width="1.6"/></svg>'
};
const sbar = dark => `<div class="sbar ${dark ? 'dark' : ''}"><span>9:41</span><span class="ic">${ICONS.signal}${ICONS.wifi}${ICONS.batt}</span></div>`;
const fld = (f, c) => `<div class="fld ${f.r ? 'r' : ''}"><span class="l" style="color:${c.lc}">${f.l}</span><span class="v">${f.v}</span></div>`;
function card(c) {
  return `<div class="card" style="background:${c.bg};color:${c.fg}"><div class="ctop"><div class="logo"><span class="lic">${c.icon}</span>${c.org}</div><div class="hdr">${fld({ ...c.header, r: 1 }, c)}</div></div>
  <div class="strip">${c.strip}</div>${(c.rows || []).map(r => `<div class="frow">${r.map(f => fld(f, c)).join('')}</div>`).join('')}
  ${c.qr ? `<div class="bc"><div class="qr">${qr(c.seed || 3)}</div><div class="alt">${c.alt || ''}</div></div>` : `<div style="height:14px"></div>`}</div>`;
}
const banner = b => `<div class="banner ${b.rtl ? 'rtl' : ''}"><div class="nic">${b.icon}</div><div class="ntx"><div class="nt">${b.t}<span>${b.time || 'now'}</span></div><div class="nb">${b.b}</div></div></div>`;
function phone(s) {
  let inner = '';
  if (s.type === 'pass') inner = `<div class="wallet"><div class="wnav"><span class="done">Done</span><span class="more"><span></span><span></span><span></span></span></div>${card(s.card)}${s.hint ? `<div class="whint">${s.hint}</div>` : ''}</div>${sbar()}${s.banner ? banner(s.banner) : ''}`;
  else if (s.type === 'lock') inner = `<div class="lock" style="background:${s.wall}">${s.art || ''}<div class="ldate">${s.date || 'Sunday 6 December'}</div><div class="ltime">${s.time || '9:41'}</div><div class="lnotifs">${(s.notifs || []).map(banner).join('')}</div><div class="lbtns"><span>${ICONS.torch}</span><span>${ICONS.cam}</span></div></div>${sbar()}`;
  else if (s.type === 'back') inner = `<div class="back"><div class="bnav">Done</div><div class="bhead"><span class="lic">${s.icon}</span><h5>${s.title}</h5><p>${s.sub || ''}</p></div>
    ${s.groups.map(g => `${g.h ? `<div class="bsec">${g.h}</div>` : ''}<div class="bgrp">${g.rows.map(r => r.toggle ? `<div class="brow toggle">${r.toggle}<span class="tg"></span></div>` : `<div class="brow">${r.l ? `<div class="l">${r.l}</div>` : ''}<div class="v ${r.link ? 'link' : ''}">${r.v}</div></div>`).join('')}</div>`).join('')}</div>${sbar(true)}`;
  return `<div class="shot"><div class="phone"><div class="screen">${inner}<div class="island"></div><div class="home" style="${s.type === 'back' ? 'background:#000' : ''}"></div></div></div>${s.cap ? `<div class="cap"><b>${s.step}</b>${s.cap}</div>` : ''}</div>`;
}


/* ======================= THE HOT CHICKEN COMPANY · NASH ======================= */
/* Brand notes (thehotchickencompany.net, @thehotchickencompany): burgundy #871520, hot red #FF0612, logo red, white and soft pink, red grid tiles. Bebas Neue + DM Sans. Heat ladder: Original, Mild, Nashville, Super Nashville, Burnsy. */
const INK = '#4A0A12';
const F = { red: '#EE2A24', hot: '#FF0612', pink: '#EE2A24', pinkS: '#F2707A', burg: '#871520', burgD: '#5E0D16', night: '#1A0A0A', blush: '#FFF1F2', blushD: '#F6D0D3', rose: '#F7A8AE', cream: '#FFF8F0', paper: '#FFFDFB', gold: '#FFC52E', goldD: '#D9971A', orange: '#FF8A1F', orangeD: '#E2581F', chick: '#FFD84D', warm: '#FFAE3B', crust: '#F26A2E', crust2: '#E8432B', crust3: '#D92A22', crust4: '#B81D24', char: '#3A1012', lava: '#FF8A1F', belly: '#FFF1DC', beak: '#FF9F1C', beakD: '#D97400', shell: '#FFF8F0', hay: '#E9C46A', hayD: '#C99A3A', green: '#7FB24A', greenD: '#4E8A2E', blue: '#4AA3DF', ice: '#BFE6FA', bun: '#F2B45A', bunD: '#D98E2B', fry: '#FFD23F', steel: '#C9D3DE', grey: '#8E97A8', honey: '#FFB627' };
const SENDER = '[Your name / studio]';
const place = (g, x, k, fl) => `<g transform="translate(${x - 100 * k} ${fl + 3 - 192 * k}) scale(${k})">${g}</g>`;
const scG = (s, sc) => `<g transform="translate(100 192) scale(${sc}) translate(-100 -192)">${s}</g>`;
let INKC = INK;
const st = (w = 3.2) => INKC === 'none' ? '' : `stroke="${INKC}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const LN = () => INKC === 'none' ? F.burg : INKC;

const HDEFS = `<svg width="0" height="0" style="position:absolute"><defs>
<filter id="kclay" x="-25%" y="-25%" width="150%" height="150%"><feGaussianBlur in="SourceAlpha" stdDeviation="5" result="b"/><feSpecularLighting in="b" surfaceScale="6" specularConstant=".8" specularExponent="20" lighting-color="#fff" result="sp"><fePointLight x="40" y="-40" z="170"/></feSpecularLighting><feComposite in="sp" in2="SourceAlpha" operator="in" result="sp2"/><feDiffuseLighting in="b" surfaceScale="5" diffuseConstant="1.15" lighting-color="#fff" result="df"><feDistantLight azimuth="225" elevation="50"/></feDiffuseLighting><feComposite in="SourceGraphic" in2="df" operator="arithmetic" k1="1" k2="0" k3="0" k4="0" result="lit"/><feComposite in="lit" in2="sp2" operator="arithmetic" k1="0" k2="1" k3=".5" k4="0" result="out"/><feComposite in="out" in2="SourceAlpha" operator="in"/></filter>
<filter id="hsticker" x="-25%" y="-25%" width="150%" height="150%"><feMorphology in="SourceAlpha" operator="dilate" radius="7" result="d"/><feFlood flood-color="#fff"/><feComposite in2="d" operator="in" result="w"/><feMorphology in="SourceAlpha" operator="dilate" radius="10" result="d2"/><feFlood flood-color="${F.pink}"/><feComposite in2="d2" operator="in" result="k"/><feOffset in="k" dx="4" dy="5" result="o"/><feMerge><feMergeNode in="o"/><feMergeNode in="k"/><feMergeNode in="w"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="hglow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<pattern id="htile" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0 L0 0 L0 40" fill="none" stroke="#fff" stroke-width="2" opacity=".16"/></pattern>
</defs></svg>`;

/* ---------------- bits ---------------- */
const spark = (x, y, r, c = F.gold) => `<path d="M${x} ${y - r} L${x + r * .25} ${y - r * .25} L${x + r} ${y} L${x + r * .25} ${y + r * .25} L${x} ${y + r} L${x - r * .25} ${y + r * .25} L${x - r} ${y} L${x - r * .25} ${y - r * .25}Z" fill="${c}" ${st(1.4)}/>`;
const hrt = (x, y, r, c = F.pink) => `<path d="M${x} ${y + r * .9} C${x - r * 1.6} ${y - r * .2} ${x - r * .8} ${y - r * 1.4} ${x} ${y - r * .45} C${x + r * .8} ${y - r * 1.4} ${x + r * 1.6} ${y - r * .2} ${x} ${y + r * .9}Z" fill="${c}" ${st(1.4)}/>`;
const steam = (x, y, c = '#fff', w = 3.4) => `<path d="M${x} ${y} q-6 -8 0 -16 q6 -8 0 -16" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" opacity=".9"/>`;

/* faces */
function bface(cx, cy, mood = 'happy', k = 1, o = {}) {
  const ex = (o.ex || 16) * k; let s = ''; const ck = o.cheek || F.pinkS;
  const eye = (x) => `<ellipse cx="${x}" cy="${cy}" rx="${5.6 * k}" ry="${7 * k}" fill="${INK}"/><circle cx="${x + 1.8 * k}" cy="${cy - 2.4 * k}" r="${2 * k}" fill="#fff"/>`;
  const cheeks = (op = .6) => `<ellipse cx="${cx - ex - 7 * k}" cy="${cy + 10 * k}" rx="${5.4 * k}" ry="${3.2 * k}" fill="${ck}" opacity="${op}"/><ellipse cx="${cx + ex + 7 * k}" cy="${cy + 10 * k}" rx="${5.4 * k}" ry="${3.2 * k}" fill="${ck}" opacity="${op}"/>`;
  if (mood === 'sleepy') return cheeks() + `<path d="M${cx - ex - 6 * k} ${cy} Q${cx - ex} ${cy + 5 * k} ${cx - ex + 6 * k} ${cy} M${cx + ex - 6 * k} ${cy} Q${cx + ex} ${cy + 5 * k} ${cx + ex + 6 * k} ${cy}" stroke="${INK}" stroke-width="${2.8 * k}" fill="none" stroke-linecap="round"/><ellipse cx="${cx}" cy="${cy + 12 * k}" rx="${3 * k}" ry="${3.6 * k}" fill="${INK}"/>`;
  if (mood === 'okay') return cheeks(.35) + `<path d="M${cx - ex - 6 * k} ${cy - 1 * k} L${cx - ex + 6 * k} ${cy - 1 * k} M${cx + ex - 6 * k} ${cy - 1 * k} L${cx + ex + 6 * k} ${cy - 1 * k}" stroke="${INK}" stroke-width="${2.6 * k}" stroke-linecap="round"/><path d="M${cx - ex - 4.5 * k} ${cy} Q${cx - ex} ${cy + 6 * k} ${cx - ex + 4.5 * k} ${cy}Z M${cx + ex - 4.5 * k} ${cy} Q${cx + ex} ${cy + 6 * k} ${cx + ex + 4.5 * k} ${cy}Z" fill="${INK}"/><path d="M${cx - 5 * k} ${cy + 12 * k} L${cx + 5 * k} ${cy + 12 * k}" stroke="${INK}" stroke-width="${2.6 * k}" stroke-linecap="round"/>`;
  if (mood === 'sad') return `<path d="M${cx - ex - 6 * k} ${cy + 2 * k} Q${cx - ex} ${cy - 3 * k} ${cx - ex + 6 * k} ${cy + 2 * k} M${cx + ex - 6 * k} ${cy + 2 * k} Q${cx + ex} ${cy - 3 * k} ${cx + ex + 6 * k} ${cy + 2 * k}" stroke="${INK}" stroke-width="${2.8 * k}" fill="none" stroke-linecap="round"/><path d="M${cx - 6 * k} ${cy + 15 * k} Q${cx} ${cy + 9 * k} ${cx + 6 * k} ${cy + 15 * k}" stroke="${INK}" stroke-width="${2.8 * k}" fill="none" stroke-linecap="round"/><path d="M${cx - ex - 2 * k} ${cy + 6 * k} q${-2 * k} ${6 * k} 0 ${8 * k} q${2 * k} ${-2 * k} 0 ${-8 * k}Z" fill="#8EC5F0"/>`;
  s += cheeks() + eye(cx - ex) + eye(cx + ex);
  if (o.lashes) s += `<path d="M${cx - ex - 5 * k} ${cy - 6 * k} l${-4 * k} ${-3 * k} M${cx + ex + 5 * k} ${cy - 6 * k} l${4 * k} ${-3 * k}" stroke="${INK}" stroke-width="${2 * k}" stroke-linecap="round"/>`;
  if (mood === 'thriving') s += `<path d="M${cx - 8 * k} ${cy + 8 * k} L${cx + 8 * k} ${cy + 8 * k} Q${cx + 7 * k} ${cy + 19 * k} ${cx} ${cy + 19 * k} Q${cx - 7 * k} ${cy + 19 * k} ${cx - 8 * k} ${cy + 8 * k}Z" fill="${INK}"/><path d="M${cx - 4 * k} ${cy + 16 * k} Q${cx} ${cy + 12 * k} ${cx + 4 * k} ${cy + 16 * k}" fill="#FF8FA8"/>`;
  else s += `<path d="M${cx - 6 * k} ${cy + 9 * k} Q${cx - 3 * k} ${cy + 14 * k} ${cx} ${cy + 10 * k} Q${cx + 3 * k} ${cy + 14 * k} ${cx + 6 * k} ${cy + 9 * k}" stroke="${INK}" stroke-width="${2.6 * k}" fill="none" stroke-linecap="round"/>`;
  return s;
}
const feet = (xl, xr, y, c = '#fff') => [xl, xr].map(x => `<path d="M${x} ${y - 12} L${x} ${y - 5}" stroke="${LN()}" stroke-width="4" stroke-linecap="round"/><path d="M${x - 10} ${y + 2} Q${x - 11} ${y - 8} ${x} ${y - 8} Q${x + 12} ${y - 8} ${x + 12} ${y + 2}Z" fill="${c}" ${st(2.4)}/>`).join('');
const arm = (x1, y1, x2, y2, cx, cy, h = '#fff') => `<path d="M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}" stroke="${LN()}" stroke-width="4.2" fill="none" stroke-linecap="round"/><circle cx="${x2}" cy="${y2}" r="6.4" fill="${h}" ${st(2.2)}/>`;
const shadow = (rx = 48) => `<ellipse cx="100" cy="190" rx="${rx}" ry="6.5" fill="#000" opacity=".13"/>`;

const bT = (x, y, size, c = '#fff', t = '', anchor = 'middle', extra = '') => `<text x="${x}" y="${y}" font-family="Bebas Neue" font-size="${size}" fill="${c}" text-anchor="${anchor}" ${extra}>${t}</text>`;
const mirror = g => `<g transform="translate(200 0) scale(-1 1)">${g}</g>`;
/* a flame: base at (x,y), grows upward */
const flame = (x, y, k = 1, c1 = F.red, c2 = F.orange, c3 = F.gold, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${k})"><path d="M-16 0 C-30 -16 -12 -26 -17 -46 C-3 -38 0 -26 -2 -18 C4 -30 13 -40 8 -60 C28 -42 30 -16 16 0Z" fill="${c1}" ${st(2.6)}/><path d="M-8 0 C-15 -10 -6 -16 -7 -28 C2 -21 2 -14 2 -10 C6 -17 10 -24 8 -34 C18 -22 17 -8 10 0Z" fill="${c2}"/>${c3 ? `<path d="M-3 0 C-7 -6 0 -9 0 -16 C6 -10 6 -4 3 0Z" fill="${c3}"/>` : ''}</g>`;

/* chicken faces: eyes (or shades) and a beak */
function cface(cx, cy, mood = 'happy', k = 1, o = {}) {
  const ex = (o.ex || 15) * k; let s = '';
  const eye = x => `<ellipse cx="${x}" cy="${cy}" rx="${5.6 * k}" ry="${7 * k}" fill="${o.glow ? '#fff' : INK}"/><circle cx="${x + 1.8 * k}" cy="${cy - 2.4 * k}" r="${2 * k}" fill="${o.glow ? F.gold : '#fff'}"/>`;
  const cheeks = `<ellipse cx="${cx - ex - 8 * k}" cy="${cy + 11 * k}" rx="${5.4 * k}" ry="${3.2 * k}" fill="${o.cheek || F.pinkS}" opacity=".6"/><ellipse cx="${cx + ex + 8 * k}" cy="${cy + 11 * k}" rx="${5.4 * k}" ry="${3.2 * k}" fill="${o.cheek || F.pinkS}" opacity=".6"/>`;
  if (!o.noCheek) s += cheeks;
  if (o.shades) s += `<g transform="translate(${cx} ${cy - 1 * k}) scale(${k})"><path d="M-36 -10 L-5 -10 L-8 8 Q-22 12 -33 5Z" fill="#fff" ${st(2.6)}/><path d="M36 -10 L5 -10 L8 8 Q22 12 33 5Z" fill="#fff" ${st(2.6)}/><path d="M-30 -8 L-22 -8 L-28 7 L-33 4Z M-16 -8 L-9 -8 L-11 7 L-19 9Z M30 -8 L22 -8 L17 9 L25 8Z M15 -8 L8 -8 L9 6 L11 8Z" fill="${F.red}"/><path d="M-5 -8 L5 -8" stroke="${LN()}" stroke-width="3.4"/><path d="M-36 -9 L-46 -14 M36 -9 L46 -14" stroke="${LN()}" stroke-width="3" stroke-linecap="round"/></g>`;
  else if (mood === 'sleepy') s += `<path d="M${cx - ex - 6 * k} ${cy} Q${cx - ex} ${cy + 5 * k} ${cx - ex + 6 * k} ${cy} M${cx + ex - 6 * k} ${cy} Q${cx + ex} ${cy + 5 * k} ${cx + ex + 6 * k} ${cy}" stroke="${INK}" stroke-width="${2.8 * k}" fill="none" stroke-linecap="round"/>`;
  else if (mood === 'okay') s += `<path d="M${cx - ex - 6 * k} ${cy - 1 * k} L${cx - ex + 6 * k} ${cy - 1 * k} M${cx + ex - 6 * k} ${cy - 1 * k} L${cx + ex + 6 * k} ${cy - 1 * k}" stroke="${INK}" stroke-width="${2.6 * k}" stroke-linecap="round"/><path d="M${cx - ex - 4.5 * k} ${cy} Q${cx - ex} ${cy + 6 * k} ${cx - ex + 4.5 * k} ${cy}Z M${cx + ex - 4.5 * k} ${cy} Q${cx + ex} ${cy + 6 * k} ${cx + ex + 4.5 * k} ${cy}Z" fill="${INK}"/>`;
  else if (mood === 'sad') s += `<path d="M${cx - ex - 6 * k} ${cy + 2 * k} Q${cx - ex} ${cy - 3 * k} ${cx - ex + 6 * k} ${cy + 2 * k} M${cx + ex - 6 * k} ${cy + 2 * k} Q${cx + ex} ${cy - 3 * k} ${cx + ex + 6 * k} ${cy + 2 * k}" stroke="${INK}" stroke-width="${2.8 * k}" fill="none" stroke-linecap="round"/>`;
  else s += eye(cx - ex) + eye(cx + ex);
  if (o.lashes && !o.shades) s += `<path d="M${cx - ex - 5 * k} ${cy - 6 * k} l${-4 * k} ${-3 * k} M${cx + ex + 5 * k} ${cy - 6 * k} l${4 * k} ${-3 * k}" stroke="${INK}" stroke-width="${2 * k}" stroke-linecap="round"/>`;
  const by = cy + 7 * k;
  if (mood === 'thriving') s += `<path d="M${cx - 7 * k} ${by + 6 * k} L${cx + 7 * k} ${by + 6 * k} L${cx} ${by + 17 * k}Z" fill="${F.beakD}" ${st(2)}/><path d="M${cx - 3 * k} ${by + 8 * k} L${cx + 3 * k} ${by + 8 * k} L${cx} ${by + 13 * k}Z" fill="#FF6B6B"/><path d="M${cx - 10 * k} ${by + 6 * k} Q${cx} ${by - 4 * k} ${cx + 10 * k} ${by + 6 * k}Z" fill="${F.beak}" ${st(2.2)}/>`;
  else s += `<path d="M${cx - 10 * k} ${by + 2 * k} Q${cx} ${by - 6 * k} ${cx + 10 * k} ${by + 2 * k} L${cx} ${by + (mood === 'sad' ? 10 : 13) * k}Z" fill="${F.beak}" ${st(2.2)}/>`;
  return s;
}
const legs = (xl = 88, xr = 112, y = 188, top = 174) => [xl, xr].map(x => `<path d="M${x} ${top} L${x} ${y} M${x} ${y} L${x - 10} ${y + 5} M${x} ${y} L${x} ${y + 6} M${x} ${y} L${x + 10} ${y + 5}" stroke="${F.beak}" stroke-width="5" fill="none" stroke-linecap="round"/>`).join('');
/* a feathered wing, left side, shoulder at (56,122). pose: 'down' | 'up' | 'hold' */
const WING = 'M56 116 C34 120 24 146 36 166 C42 162 46 158 49 153 C51 160 56 163 61 163 C65 148 65 130 56 116Z';
const wing = (side, pose, col, big = 1) => { const rot = pose === 'up' ? 96 : pose === 'hold' ? 58 : 0; const g = `<g transform="rotate(${rot} 56 122) translate(56 122) scale(${big}) translate(-56 -122)"><path d="${WING}" fill="${col}" ${st(2.8)}/><path d="M48 132 Q44 144 46 152 M55 132 Q53 146 55 156" stroke="${LN()}" stroke-width="1.8" fill="none" opacity=".45"/></g>`; return side === 'r' ? mirror(g) : g; };
const tailFeathers = (cols, n = 3) => Array.from({ length: n }, (_, i) => `<path d="M60 150 C26 150 8 124 16 96 C30 110 46 120 64 128Z" fill="${cols[i % cols.length]}" ${st(2.6)} transform="rotate(${(i - (n - 1) / 2) * 24 + 8} 60 148)"/>`).join('');
const ROO = 'M100 52 C126 52 140 72 137 96 C156 108 162 136 153 158 C144 178 124 185 100 185 C76 185 56 178 47 158 C38 136 44 108 63 96 C60 72 74 52 100 52Z';
const TEEN = 'M100 68 C124 68 136 86 134 106 C150 116 156 140 149 160 C141 178 122 185 100 185 C78 185 59 178 51 160 C44 140 50 116 66 106 C64 86 76 68 100 68Z';
const HEAT = [
  { n: 'Original', tag: 'No heat, all flavor', bg: '#FFF1F2', fg: '#871520', lc: '#B8404A' },
  { n: 'Mild', tag: 'A gentle warm-up', bg: '#F9B9BE', fg: '#5E0D16', lc: '#A22834' },
  { n: 'Nashville', tag: 'The classic kick', bg: '#EE2A24', fg: '#FFFFFF', lc: '#FFD9D6' },
  { n: 'Super Nashville', tag: 'Serious heat', bg: '#871520', fg: '#FFFFFF', lc: '#F6B6BB' },
  { n: 'Burnsy', tag: 'For the brave only', bg: '#1A0A0A', fg: '#FFFFFF', lc: '#FF9A3D' }
];
const BODYC = [null, F.shell, F.chick, F.chick, F.warm, F.crust, F.crust2, F.crust3, F.crust4, F.char, F.gold];

/* things Nash can hold in his right wing (near 172,128) */
const HOLD = {
  sando: () => `<g transform="translate(176 128)"><path d="M-22 4 L22 4 Q24 16 12 17 L-12 17 Q-24 16 -22 4Z" fill="${F.bun}" ${st(2.2)}/><path d="M-25 -2 Q-12 8 0 0 Q12 8 25 -2 L24 6 L-24 6Z" fill="${F.green}" ${st(1.8)}/><path d="M-26 -10 Q-14 -18 0 -12 Q14 -18 26 -10 L24 0 Q10 6 0 0 Q-10 6 -24 0Z" fill="${F.crust2}" ${st(2.2)}/><path d="M-22 -10 Q-22 -32 0 -32 Q22 -32 22 -10Z" fill="${F.bun}" ${st(2.2)}/><path d="M-12 -22 Q-8 -28 0 -28" stroke="#fff" stroke-width="2.4" fill="none" opacity=".6" stroke-linecap="round"/></g>`,
  tender: () => `<g transform="translate(176 122) rotate(18)"><path d="M-8 -30 Q10 -34 12 -14 Q16 6 6 24 Q-4 30 -10 18 Q-16 0 -14 -16 Q-14 -26 -8 -30Z" fill="${F.crust2}" ${st(2.4)}/><path d="M-4 -20 q4 4 0 8 M2 -4 q4 4 0 8 M-4 8 q4 4 0 8" stroke="${F.gold}" stroke-width="2" fill="none"/></g>`,
  gift: () => `<g transform="translate(176 126)"><rect x="-16" y="-10" width="32" height="26" rx="2" fill="#fff" ${st(2.2)}/><rect x="-18" y="-16" width="36" height="9" rx="2" fill="${F.blushD}" ${st(2)}/><rect x="-3.4" y="-16" width="6.8" height="32" fill="${F.greenD}"/><path d="M0 -16 Q-12 -30 -14 -18 Q-8 -14 0 -16 Q12 -30 14 -18 Q8 -14 0 -16Z" fill="${F.greenD}" ${st(1.8)}/></g>`,
  lantern: () => `<g transform="translate(176 116)"><path d="M0 -24 L0 -15" stroke="${LN()}" stroke-width="2"/><path d="M-9 -15 L9 -15 L12 -6 L-12 -6Z" fill="${F.gold}" ${st(2)}/><path d="M-12 -6 L12 -6 L9 20 L-9 20Z" fill="#FFF3C4" ${st(2)}/><path d="M-4 -4 L-3 18 M4 -4 L3 18" stroke="${F.goldD}" stroke-width="1.6"/><path d="M-11 20 L11 20 L8 27 L-8 27Z" fill="${F.gold}" ${st(2)}/></g>`,
  soda: () => `<g transform="translate(176 122)"><path d="M3 -28 L12 -52" stroke="${F.red}" stroke-width="4.4" stroke-linecap="round"/><path d="M-14 -26 L14 -26 L10 20 L-10 20Z" fill="#fff" ${st(2.2)}/><path d="M-13 -12 L13 -12 L12 0 L-12 0Z" fill="${F.red}"/><path d="M-16 -32 L16 -32 L14 -26 L-14 -26Z" fill="${F.blushD}" ${st(2)}/></g>`,
  flag: () => `<g transform="translate(174 120)"><path d="M0 22 L0 -44" stroke="${LN()}" stroke-width="3.4" stroke-linecap="round"/><path d="M0 -44 L34 -38 L26 -28 L34 -18 L0 -22Z" fill="${F.red}" ${st(2.2)}/><path d="M6 -36 L22 -33 M6 -29 L20 -27" stroke="#fff" stroke-width="2.4"/></g>`,
  medal: () => `<g transform="translate(176 120)"><path d="M-8 -30 L0 -8 L8 -30" stroke="${F.red}" stroke-width="6" fill="none"/><circle cx="0" cy="2" r="14" fill="${F.gold}" ${st(2.2)}/><path d="M0 -6 l2.6 5.4 6 .8 -4.4 4.2 1 6 -5.2 -2.8 -5.2 2.8 1 -6 -4.4 -4.2 6 -.8Z" fill="#fff"/></g>`,
  scissors: () => `<g transform="translate(176 120) rotate(-20)"><path d="M-3 0 L8 -34 M3 0 L-8 -34" stroke="${F.grey}" stroke-width="3.4" stroke-linecap="round"/><circle cx="-7" cy="8" r="7" fill="none" stroke="${F.red}" stroke-width="3.4"/><circle cx="7" cy="8" r="7" fill="none" stroke="${F.red}" stroke-width="3.4"/></g>`
};
const HACC = {
  santa: (y = 0) => `<g transform="translate(0 ${y})"><path d="M68 62 Q74 16 114 18 Q146 22 158 54 Q150 46 138 50 Q134 62 136 66Z" fill="${F.red}" ${st(2.8)}/><rect x="62" y="56" width="80" height="14" rx="7" fill="#fff" ${st(2.4)}/><circle cx="159" cy="56" r="9" fill="#fff" ${st(2.2)}/></g>`,
  crown: (y = 0) => `<g transform="translate(0 ${y})"><path d="M72 58 L68 26 L86 42 L100 18 L114 42 L132 26 L128 58 Q100 50 72 58Z" fill="${F.gold}" ${st(2.8)}/>${[[86, 50], [100, 46], [114, 50]].map(([x, yy], i) => `<circle cx="${x}" cy="${yy}" r="3.6" fill="${i === 1 ? F.red : '#fff'}" ${st(1.4)}/>`).join('')}</g>`,
  bun: (y = 0) => `<g transform="translate(0 ${y})"><path d="M66 64 Q64 30 100 30 Q136 30 134 64 Q100 54 66 64Z" fill="${F.bun}" ${st(2.8)}/><path d="M76 48 Q82 38 96 36" stroke="#fff" stroke-width="3.4" fill="none" opacity=".6" stroke-linecap="round"/>${[[92, 44], [108, 40], [118, 50]].map(([x, yy]) => `<ellipse cx="${x}" cy="${yy}" rx="3" ry="1.8" fill="#fff"/>`).join('')}</g>`,
  band: (y = 0) => `<g transform="translate(0 ${y})"><path d="M64 70 Q100 56 136 70 L136 80 Q100 66 64 80Z" fill="#fff" ${st(2.4)}/><circle cx="100" cy="68" r="6" fill="${F.red}" ${st(1.6)}/><path d="M136 74 L152 66 L150 78 L158 84 L138 82Z" fill="#fff" ${st(2.2)}/></g>`,
  sunhat: (y = 0) => `<g transform="translate(0 ${y})"><ellipse cx="100" cy="62" rx="66" ry="11" fill="#FFE9A8" ${st(2.6)}/><path d="M66 62 Q68 28 100 28 Q132 28 134 62Z" fill="#FFE9A8" ${st(2.6)}/><path d="M67 54 Q100 46 133 54" stroke="${F.red}" stroke-width="6" fill="none"/></g>`,
  scarf: () => `<path d="M62 106 Q100 122 138 106 L140 118 Q100 136 60 118Z" fill="${F.greenD}" ${st(2.4)}/><path d="M118 122 L126 150 L142 146 L134 118Z" fill="${F.greenD}" ${st(2.4)}/><path d="M76 116 L78 126 M96 120 L96 130" stroke="#fff" stroke-width="3"/>`
};

/* ---------------- NASH: ten forms ---------------- */
function nash(p, mood = 'happy', o = {}) {
  const prev = INKC; if (o.flat) INKC = 'none'; else if (o.ink) INKC = o.ink;
  const sc = o.sc ?? [.62, .68, .72, .8, .88, .95, 1, 1.02, 1.04, 1.08][p - 1];
  let s = ''; const thr = mood === 'thriving', sad = mood === 'sad', loud = thr && !o.quiet;
  const body = o.body || (sad ? ['', '#E9E4DC', '#E6DCB0', '#E6DCB0', '#D9C4A0', '#C9A08E', '#C0938A', '#B58A86', '#A57E80', '#6A5658', '#D9CFA8'][p] : BODYC[p]);
  const shadowRx = [0, 36, 38, 40, 46, 50, 54, 54, 56, 56, 40][p];
  if (!o.noShadow) s += `<ellipse cx="100" cy="${p === 10 ? 194 : 191}" rx="${shadowRx}" ry="${p === 10 ? 5 : 6.5}" fill="#000" opacity="${p === 10 ? .1 : .14}"/>`;
  if (p === 1) { // the egg
    s += `<path d="M44 186 Q60 168 82 178 Q100 166 118 178 Q140 168 156 186 Q100 196 44 186Z" fill="${F.hay}" ${st(2.4)}/><path d="M60 184 L70 176 M96 186 L100 174 M130 184 L138 176" stroke="${F.hayD}" stroke-width="2.4" stroke-linecap="round"/>`;
    s += `<path d="M100 74 C126 74 144 110 144 138 C144 166 126 184 100 184 C74 184 56 166 56 138 C56 110 74 74 100 74Z" fill="${body}" ${st()}/><path d="M72 112 Q78 92 92 86" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    s += [[78, 160, 4], [124, 104, 3.4], [128, 158, 3], [96, 96, 2.6], [70, 138, 2.6]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${F.red}" opacity=".55"/>`).join('');
    s += `<path d="M57 128 L72 118 L84 130 L98 116 L112 130 L126 118 L143 128 L144 142 L126 132 L112 144 L98 130 L84 144 L72 132 L56 142Z" fill="${INK}"/>`;
    if (mood === 'sleepy' || sad) s += `<path d="M82 131 q5 4 10 0 M108 131 q5 4 10 0" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
    else s += [87, 113].map(x => `<ellipse cx="${x}" cy="130" rx="5" ry="${mood === 'okay' ? 3 : 6}" fill="#fff"/><circle cx="${x + 1}" cy="131" r="2.4" fill="${INK}"/>`).join('');
    if (loud) s += `<g stroke="${F.red}" stroke-width="3" stroke-linecap="round"><path d="M44 110 L34 104 M42 126 L30 126 M156 110 L166 104 M158 126 L170 126"/></g>`;
    if (sad) s += `<path d="M150 96 l5 9 l-10 0Z M158 78 l4 7 l-8 0Z" fill="${F.ice}" ${st(1.6)}/>`;
  } else if (p === 2) { // hatchling
    s += `<circle cx="100" cy="120" r="40" fill="${body}" ${st()}/>`;
    s += thr ? `<path d="M62 124 C42 112 40 96 50 86 C58 96 66 106 70 116Z" fill="${body}" ${st(2.6)}/>` + mirror(`<path d="M62 124 C42 112 40 96 50 86 C58 96 66 106 70 116Z" fill="${body}" ${st(2.6)}/>`) : `<path d="M62 128 C44 128 38 142 44 152 C54 148 62 142 68 134Z" fill="${body}" ${st(2.6)}/>` + mirror(`<path d="M62 128 C44 128 38 142 44 152 C54 148 62 142 68 134Z" fill="${body}" ${st(2.6)}/>`);
    s += cface(100, 116, mood, .95);
    s += `<path d="M54 146 L66 134 L78 148 L90 134 L102 148 L114 134 L126 148 L138 134 L146 146 C146 172 126 186 100 186 C74 186 54 172 54 146Z" fill="${F.shell}" ${st()}/>` + [[74, 168, 3.4], [124, 164, 3], [100, 176, 2.6]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${F.red}" opacity=".55"/>`).join('');
    s += `<g transform="rotate(-14 100 84)"><path d="M70 92 L80 82 L90 92 L100 80 L110 92 L120 82 L130 92 C130 70 116 60 100 60 C84 60 70 70 70 92Z" fill="${F.shell}" ${st()}/><circle cx="110" cy="72" r="2.8" fill="${F.red}" opacity=".55"/></g>`;
    if (sad) s += `<path d="M152 92 l5 9 l-10 0Z" fill="${F.ice}" ${st(1.6)}/>`;
    if (loud) s += spark(40, 70, 7) + spark(164, 78, 6, F.red);
  } else if (p === 3) { // chick
    s += legs(90, 110, 188, 176);
    s += `<path d="M92 96 Q88 80 96 78 M100 94 Q100 74 106 74 M108 96 Q114 82 120 84" stroke="${F.warm}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    s += `<circle cx="100" cy="138" r="44" fill="${body}" ${st()}/><path d="M68 124 Q72 106 88 100" stroke="#fff" stroke-width="4.4" fill="none" opacity=".6" stroke-linecap="round"/>`;
    const w = `<path d="M60 136 C40 136 34 152 42 164 C54 160 62 152 66 142Z" fill="${sad ? body : F.warm}" ${st(2.6)}/>`, wu = `<path d="M60 138 C38 128 34 110 44 98 C54 108 62 120 68 130Z" fill="${F.warm}" ${st(2.6)}/>`;
    s += (thr ? wu + mirror(wu) : w + mirror(w)) + cface(100, 132, mood, 1);
    if (sad) s += `<path d="M152 100 l5 9 l-10 0Z M160 82 l4 7 l-8 0Z" fill="${F.ice}" ${st(1.6)}/>`;
    if (mood === 'sleepy') s += `<text x="146" y="92" font-family="Caveat" font-weight="700" font-size="26" fill="${F.burg}">zz</text>`;
    if (loud) s += spark(36, 90, 7) + spark(166, 84, 6, F.red);
  } else {
    const teen = p === 4, fy = teen ? 100 : 88;           // face centre
    const flameTail = p >= 7, flameWing = p >= 8, shades = p >= 5 && !o.noShades && mood !== 'sleepy' && mood !== 'sad';
    const wcol = o.wing || (sad ? body : [0, 0, 0, 0, F.orange, F.crust2, F.crust3, F.crust4, F.crust4, '#5A1A1C', F.orange][p]);
    const pose = o.hold ? 'hold' : (thr && !flameWing ? 'up' : 'down');
    if (p === 10 && !o.pure) s += Array.from({ length: 9 }, (_, i) => { const a = (-150 + i * 37.5) * Math.PI / 180; return flame(100 + Math.cos(a) * 92, 104 + Math.sin(a) * 86, .46, F.orange, F.gold, '#fff', -150 + i * 37.5 + 90); }).join('');
    // tail
    if (!sad && flameTail) s += [[-34, 1.5], [-8, 1.75], [18, 1.4]].map(([r, k], i) => flame(60, 152, k * (p >= 9 ? 1.1 : 1), i === 1 ? F.red : F.orange, i === 1 ? F.orange : F.gold, i === 1 ? F.gold : '#fff', r - 62)).join('');
    else s += tailFeathers(sad ? [body] : teen ? [F.orange] : [F.burg, F.red, F.burgD], teen ? 2 : p === 6 ? 5 : 3);
    // flame wings
    if (flameWing && !sad) s += [[40, 132, -58, 1.7], [30, 150, -84, 1.25]].map(([x, y, r, k]) => flame(x, y, k * (p === 10 ? 1.25 : 1), p === 10 ? F.gold : F.red, p === 10 ? '#FFF3C4' : F.orange, p === 10 ? '#fff' : F.gold, r)).join('') + mirror([[40, 132, -58, 1.7], [30, 150, -84, 1.25]].map(([x, y, r, k]) => flame(x, y, k * (p === 10 ? 1.25 : 1), p === 10 ? F.gold : F.red, p === 10 ? '#FFF3C4' : F.orange, p === 10 ? '#fff' : F.gold, r)).join(''));
    s += legs(88, 112, 188, 174);
    if (!flameWing || sad) s += wing('l', pose === 'hold' ? 'down' : pose, wcol, p === 6 ? 1.12 : 1);
    // comb
    const cy0 = teen ? 72 : 58;
    if (sad) s += `<path d="M88 ${cy0} Q86 ${cy0 - 12} 94 ${cy0 - 10} Q96 ${cy0 - 18} 102 ${cy0 - 12} Q110 ${cy0 - 16} 112 ${cy0}Z" fill="#B89A9C" ${st(2.4)}/><path d="M102 ${cy0 - 16} q-6 -8 0 -14 q6 -6 0 -14" stroke="${F.grey}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>`;
    else if (teen || mood === 'okay' || mood === 'sleepy') s += `<path d="M84 ${cy0 + 2} Q80 ${cy0 - 14} 91 ${cy0 - 11} Q92 ${cy0 - 24} 100 ${cy0 - 16} Q108 ${cy0 - 24} 110 ${cy0 - 11} Q120 ${cy0 - 14} 116 ${cy0 + 2}Z" fill="${F.red}" ${st(2.6)}/>`;
    else s += flame(100, cy0 + 4, [0, 0, 0, 0, 0, .78, .95, 1.12, 1.25, 1.45, 1.5][p] * (thr ? 1.12 : 1), p === 10 ? F.orange : F.red, p === 10 ? F.gold : F.orange, p === 10 ? '#fff' : F.gold);
    if (p >= 9 && !sad) s += [[-52, .8], [52, .8]].map(([r, k]) => flame(100 + r * .5, 70, k, p === 10 ? F.orange : F.red, p === 10 ? F.gold : F.orange, F.gold, r)).join('');
    // body
    s += `<path d="${teen ? TEEN : ROO}" fill="${body}" ${st()}/>`;
    if (p < 9) s += `<ellipse cx="100" cy="148" rx="${teen ? 28 : 31}" ry="${teen ? 26 : 28}" fill="${sad ? '#EFE8DE' : F.belly}"/>` + [[88, 140], [100, 146], [112, 140], [94, 156], [106, 156]].map(([x, y]) => `<path d="M${x - 5} ${y - 3} Q${x} ${y + 4} ${x + 5} ${y - 3}" stroke="${F.hayD}" stroke-width="1.8" fill="none" opacity=".5" stroke-linecap="round"/>`).join('');
    if (p === 9 && !sad) s += [['M70 112 L80 124 L72 138 L84 150 L78 164', 1], ['M130 110 L122 126 L132 140 L124 156', 1], ['M100 122 L94 136 L104 148 L98 162 L106 174', 1.2], ['M58 140 L66 150', .8], ['M142 138 L136 150 L142 160', .8]].map(([d, w]) => `<path d="${d}" stroke="${F.red}" stroke-width="${6 * w}" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".7"/><path d="${d}" stroke="${F.gold}" stroke-width="${2.4 * w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
    if (p === 10) s += `<ellipse cx="100" cy="146" rx="30" ry="28" fill="#FFF7D6"/><ellipse cx="100" cy="150" rx="18" ry="16" fill="#fff"/>`;
    s += `<path d="${teen ? 'M70 100 Q72 82 86 76' : 'M70 86 Q72 68 86 62'}" stroke="#fff" stroke-width="4.4" fill="none" opacity="${p === 9 ? .25 : .5}" stroke-linecap="round"/>`;
    s += `<path d="${teen ? TEEN : ROO}" fill="none" ${st()}/>`;
    // wattle + face
    if (!teen) s += `<path d="M94 ${fy + 16} Q88 ${fy + 32} 97 ${fy + 34} Q102 ${fy + 28} 100 ${fy + 18} Q98 ${fy + 28} 103 ${fy + 34} Q112 ${fy + 32} 106 ${fy + 16}Z" fill="${sad ? '#B89A9C' : F.red}" ${st(2.2)}/>`;
    s += cface(100, fy, mood, teen ? .95 : 1, { shades: shades, glow: p >= 9 && !shades, cheek: p >= 9 ? F.orange : F.pinkS, noCheek: shades, lashes: o.lashes });
    if (teen && !sad && !o.quiet) s += `<path d="M138 82 q-6 10 0 14 q6 -4 0 -14Z" fill="${F.blue}" ${st(1.6)}/>`;
    if (p === 7 && !sad && !o.hold && !o.noBreath) s += `<g transform="translate(112 ${fy + 12}) rotate(-8)"><path d="M0 0 C20 -22 44 -8 60 -30 C64 -10 86 -14 92 -34 C100 -6 84 16 60 12 C40 22 20 14 0 0Z" fill="${F.red}" ${st(2.6)}/><path d="M10 0 C26 -12 44 -2 58 -14 C62 -2 74 -4 80 -14 C82 0 70 8 58 6 C42 12 24 8 10 0Z" fill="${F.orange}"/><path d="M22 0 C34 -5 46 0 56 -4 C58 2 46 6 22 0Z" fill="${F.gold}"/></g>`;
    if (sad) s += `<path d="M150 70 l5 9 l-10 0Z M160 52 l4 7 l-8 0Z M42 78 l4 7 l-8 0Z" fill="${F.ice}" ${st(1.6)}/><g stroke="${F.blue}" stroke-width="2.4" stroke-linecap="round"><path d="M36 120 l-8 -3 M36 132 l-9 2 M164 120 l8 -3 M164 132 l9 2"/></g>`;
    if (mood === 'sleepy') s += `<text x="146" y="60" font-family="Caveat" font-weight="700" font-size="28" fill="${F.burg}">zz</text>`;
    if (!flameWing || sad) s += wing('r', pose, wcol, p === 6 ? 1.12 : 1);
    if (p === 10 && !o.pure) s += HACC.crown(-6 - (thr ? 6 : 0) - 62);
    if (o.acc) o.acc.forEach(a => { s += HACC[a] ? HACC[a](teen ? 14 : 0) : ''; });
    if (o.hold && HOLD[o.hold]) s += HOLD[o.hold]();
    if (loud) s += spark(26, 60, 8) + spark(178, 46, 6, F.red);
    if (p >= 8 && !sad && !o.quiet) s += [[30, 96], [170, 90], [46, 64]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="${F.gold}"/>`).join('');
  }
  INKC = prev;
  return scG(s, sc);
}
const PH = [
  { n: 'The Egg', t: 'Something is in there', p: 1, bg: 'nest', tag: 'In the nest', heat: 0, power: 'Wobbles' },
  { n: 'Hatchling', t: 'Cracks out of the shell', p: 2, bg: 'coop', tag: 'Under the heat lamp', heat: 0, power: 'First peep' },
  { n: 'Chick', t: 'Fluffy, fast and hungry', p: 3, bg: 'yard', tag: 'Loose in the White Yard', heat: 1, power: 'Can run' },
  { n: 'Warm-Up', t: 'First comb, first sweat', p: 4, bg: 'dredge', tag: 'At the breading station', heat: 1, power: 'Grows a comb' },
  { n: 'Nash', t: 'Gets the shades and the flame', p: 5, bg: 'fryer', tag: 'On the fry line', heat: 2, power: 'Flame comb lights' },
  { n: 'Big Nash', t: 'Full rooster, full tail', p: 6, bg: 'counter', tag: 'Running the counter', heat: 2, power: 'The crow' },
  { n: 'Fire Breather', t: 'Breathes fire, tail ignites', p: 7, bg: 'lab', tag: 'In the spice lab', heat: 3, power: 'Fire breath' },
  { n: 'Blaze Wing', t: 'Wings of pure flame', p: 8, bg: 'night', tag: 'Out at 3 am', heat: 3, power: 'Flame wings' },
  { n: 'Burnsy', t: 'Charred, cracked, glowing', p: 9, bg: 'volcano', tag: 'Inside the heat', heat: 4, power: 'Lava skin' },
  { n: 'The Hot Chicken', t: 'Golden, crowned, white-hot', p: 10, bg: 'throne', tag: 'The legend himself', heat: 4, power: 'Ring of fire' }
];
const phaseChar = (i, mood = 'happy', extra = {}) => nash(PH[i].p, mood, extra);
const silo = (g, op = .82) => `<g style="filter:brightness(0)" opacity="${op}">${g}</g>`;
const MOODN = { thriving: 'On Fire', happy: 'Hot', okay: 'Warm', sleepy: 'Cooling', sad: 'Cold' };
const INC = [1, 2, 2, 2, 3, 3, 4, 4, 5, 6];
const VIS = []; { let v = 0; for (let ph = 0; ph < 10; ph++) for (let l = 0; l < 5; l++) { v += (ph === 0 && l === 0) ? 1 : INC[ph]; VIS.push(v); } }
const REW = { 1: 'Welcome · a free dip', 5: 'Free Fries', 10: 'Free Curly Fries', 15: 'Free Chicken PopCorn', 20: 'Free Nashville Stick', 25: 'Free Classic Roll', 30: 'Free Loaded Fries', 35: 'Free Double Tender', 40: 'Free The HCC sandwich', 45: 'Free Triple Tender', 50: 'Appetizers platter + a free sando every week for a month' };
const EXTRA = { 6: '🐣 Evolves: Hatchling', 11: '🐥 Evolves: Chick', 13: '🥒 Squad: Dill', 16: '🌶️ Evolves: Warm-Up', 18: '🍞 Bri appears', 21: '😎 Evolves: Nash', 23: '🍟 Squad: Curly', 26: '🐓 Evolves: Big Nash', 28: '💍 The date', 31: '🔥 Evolves: Fire Breather', 33: '🍞 Squad: Toasty', 36: '🔥 Evolves: Blaze Wing', 38: '🍿 Baby Pop', 41: '🌋 Evolves: Burnsy', 43: '🧨 Squad: Dyna', 44: '🍿 Baby Corn', 46: '👑 Evolves: The Hot Chicken', 48: '✨ White-hot skin' };
const FILL_EXTRA = ['Sticker', 'New pose', 'Badge', 'Double-heat day', 'Scene item', 'Secret sauce', 'Skip-the-line', 'New crow'];

/* ---------------- family ---------------- */
function bri(mood = 'happy', sc = .9, o = {}) { // Bri the hen, in a brioche beret
  let s = `<ellipse cx="100" cy="191" rx="48" ry="6" fill="#000" opacity=".14"/>` + mirror(tailFeathers(['#E9B872', '#F6D9A8'], 2)) + legs(88, 112, 188, 174);
  s += wing('l', mood === 'thriving' ? 'up' : 'down', '#E9B872');
  s += `<path d="${TEEN}" fill="#F6D9A8" ${st()}/><ellipse cx="100" cy="150" rx="27" ry="24" fill="#FFF6E6"/><path d="M70 100 Q72 82 86 76" stroke="#fff" stroke-width="4.4" fill="none" opacity=".6" stroke-linecap="round"/><path d="${TEEN}" fill="none" ${st()}/>`;
  s += cface(100, 102, mood, .95, { lashes: true }) + HACC.bun(12) + wing('r', o.hold ? 'hold' : 'down', '#E9B872');
  s += `<g transform="translate(132 84) rotate(20)"><path d="M0 0 L-13 -9 L-13 9Z M0 0 L13 -9 L13 9Z" fill="${F.red}" ${st(2)}/><circle r="4" fill="${F.hot}" ${st(1.6)}/></g>`;
  if (o.hold && HOLD[o.hold]) s += HOLD[o.hold]();
  if (mood === 'thriving') s += hrt(36, 86, 7, F.red) + spark(166, 70, 6);
  return scG(s, sc);
}
function pop(mood = 'happy', sc = .5) { // Pop: a popcorn-fluffy white chick
  let s = `<ellipse cx="100" cy="191" rx="40" ry="6" fill="#000" opacity=".14"/>` + legs(90, 110, 188, 176);
  s += `<path d="M100 92 Q116 84 126 98 Q144 98 144 116 Q158 128 148 146 Q152 166 132 172 Q120 186 100 180 Q80 186 68 172 Q48 166 52 146 Q42 128 56 116 Q56 98 74 98 Q84 84 100 92Z" fill="#FFFBF0" ${st()}/>`;
  s += [[70, 112, F.gold], [130, 114, F.gold], [100, 100, F.crust]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="3" fill="${c}" opacity=".7"/>`).join('');
  s += cface(100, 132, mood, 1) + `<path d="M60 140 C44 140 38 154 44 164 C54 160 62 154 66 146Z" fill="#FFF1C9" ${st(2.6)}/>` + mirror(`<path d="M60 140 C44 140 38 154 44 164 C54 160 62 154 66 146Z" fill="#FFF1C9" ${st(2.6)}/>`);
  return scG(s, sc);
}
const corn = (mood = 'happy', sc = .5) => scG(nash(3, mood, { sc: 1, quiet: true, noShadow: false }) + `<g transform="translate(0 40) scale(1)"><path d="M70 62 L80 52 L90 62 L100 50 L110 62 L120 52 L130 62 C130 42 116 32 100 32 C84 32 70 42 70 62Z" fill="${F.shell}" ${st()}/><circle cx="110" cy="44" r="2.8" fill="${F.red}" opacity=".55"/></g>`, sc);

/* ---------------- squad ---------------- */
const limbs = (y = 190, ay = 124, w = 40) => feet(88, 112, y) + arm(100 - w, ay, 100 - w - 16, ay + 16, 100 - w - 14, ay, '#fff') + arm(100 + w, ay, 100 + w + 16, ay + 16, 100 + w + 14, ay, '#fff');
function dill(mood = 'happy', sc = .85) { // the pickle
  let s = shadow(34) + limbs(190, 126, 33);
  s += `<path d="M100 40 C126 40 138 66 136 110 C134 152 124 182 100 182 C76 182 66 152 64 110 C62 66 74 40 100 40Z" fill="${F.green}" ${st()}/><path d="M78 70 Q80 54 92 50" stroke="#fff" stroke-width="4.4" fill="none" opacity=".5" stroke-linecap="round"/>`;
  s += [[78, 94], [122, 82], [118, 150], [82, 158], [100, 66], [126, 122], [74, 128]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="3.4" ry="2.6" fill="${F.greenD}"/>`).join('');
  s += `<path d="M96 40 Q96 28 106 26" stroke="${F.greenD}" stroke-width="5" fill="none" stroke-linecap="round"/>` + bface(100, 112, mood, .95, { cheek: '#B8E27A' });
  if (mood === 'thriving') s += spark(42, 70, 7) + spark(160, 60, 6, F.red);
  return scG(s, sc);
}
function curly(stage = 1, mood = 'happy', sc = .85) { // the curly fry
  let s = shadow(38) + feet(90, 110, 190);
  const coil = (y, rx) => `<ellipse cx="100" cy="${y}" rx="${rx}" ry="13" fill="none" stroke="${LN()}" stroke-width="17"/><ellipse cx="100" cy="${y}" rx="${rx}" ry="13" fill="none" stroke="${F.orange}" stroke-width="11.5"/><path d="M${100 - rx + 4} ${y - 6} Q100 ${y - 17} ${100 + rx - 4} ${y - 6}" stroke="${F.fry}" stroke-width="3.4" fill="none" stroke-linecap="round" opacity=".8"/>`;
  const n = stage === 0 ? 2 : stage === 1 ? 4 : 5;
  for (let i = 0; i < n; i++) s += coil(170 - i * 21, 30 - i * 1.5);
  const hy = 170 - n * 21 - 10;
  s += `<circle cx="100" cy="${hy}" r="31" fill="${F.orange}" ${st()}/><path d="M80 ${hy - 14} Q86 ${hy - 24} 98 ${hy - 25}" stroke="#fff" stroke-width="4" fill="none" opacity=".55" stroke-linecap="round"/>` + [[80, hy + 14], [122, hy - 12], [112, hy + 20]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.8" fill="${F.crust3}"/>`).join('') + bface(100, hy - 2, mood, .85, { cheek: F.crust });
  if (stage === 2) s += `<path d="M70 ${hy - 20} Q72 ${hy - 40} 100 ${hy - 38} Q128 ${hy - 40} 130 ${hy - 20} Q124 ${hy - 10} 116 ${hy - 22} Q108 ${hy - 10} 100 ${hy - 24} Q90 ${hy - 10} 82 ${hy - 22} Q76 ${hy - 12} 70 ${hy - 20}Z" fill="${F.gold}" ${st(2.6)}/>` + spark(44, 60, 7) + spark(160, 70, 6, F.red);
  return scG(s, sc);
}
function toasty(mood = 'happy', sc = .85) { // the toast
  let s = shadow(44) + limbs(190, 130, 44);
  s += `<path d="M52 92 Q40 60 70 56 Q100 46 130 56 Q160 60 148 92 L148 172 Q148 182 138 182 L62 182 Q52 182 52 172Z" fill="${F.bunD}" ${st()}/><path d="M62 96 Q54 70 76 68 Q100 60 124 68 Q146 70 138 96 L138 166 Q138 172 132 172 L68 172 Q62 172 62 166Z" fill="#FFE2A8"/>`;
  s += `<path d="M84 56 L118 52 L122 66 L88 70Z" fill="${F.fry}" ${st(2.2)}/><path d="M92 58 L104 57" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>` + bface(100, 122, mood, 1, { cheek: F.crust });
  if (mood === 'thriving') s += spark(34, 70, 7) + spark(168, 60, 6, F.red);
  return scG(s, sc);
}
function dyna(stage = 1, mood = 'happy', sc = .85) { // the Dynamite dip
  let s = shadow(42) + limbs(190, 140, 40);
  if (stage > 0) s += flame(100, 96, stage === 2 ? 1.5 : 1.05);
  s += `<path d="M54 100 L146 100 L134 182 Q100 190 66 182Z" fill="#fff" ${st()}/><ellipse cx="100" cy="100" rx="46" ry="11" fill="${stage === 0 ? '#FFD9B0' : F.orangeD}" ${st(2.8)}/><path d="M72 98 Q84 92 96 97" stroke="#fff" stroke-width="2.6" fill="none" opacity=".6" stroke-linecap="round"/>`;
  s += `<path d="M59 140 L141 140 L137 166 Q100 174 63 166Z" fill="${F.red}"/>` + bT(100, 162, 17, '#fff', 'DYNAMITE') + bface(100, 120, mood, .85, { cheek: F.orange });
  if (stage === 2) s += spark(38, 70, 7) + spark(164, 64, 6, F.red);
  return scG(s, sc);
}
function pep(stage = 1, mood = 'happy', sc = .85) { // a chili pepper
  const c = [F.green, F.red, F.crust4][stage]; let s = shadow(34) + limbs(190, 124, 32);
  if (stage === 2) s += flame(100, 54, 1.2);
  s += `<path d="M100 52 C130 52 142 84 136 122 C130 160 114 184 96 188 C102 172 86 172 74 148 C58 114 70 52 100 52Z" fill="${c}" ${st()}/><path d="M80 84 Q82 66 94 62" stroke="#fff" stroke-width="4.4" fill="none" opacity=".5" stroke-linecap="round"/>`;
  if (stage < 2) s += `<path d="M82 56 Q100 40 120 56 Q110 62 100 58 Q90 62 82 56Z" fill="${F.greenD}" ${st(2.4)}/><path d="M100 46 Q100 32 112 30" stroke="${F.greenD}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
  s += bface(102, 108, mood, .9, { cheek: stage ? F.orange : '#B8E27A' });
  return scG(s, sc);
}
function sando(stage = 1, mood = 'happy', sc = .85) { // the sandwich
  let s = shadow(50) + feet(86, 114, 190);
  const bunTop = y => `<path d="M44 ${y} Q44 ${y - 54} 100 ${y - 54} Q156 ${y - 54} 156 ${y}Z" fill="${F.bun}" ${st()}/><path d="M62 ${y - 26} Q72 ${y - 42} 92 ${y - 44}" stroke="#fff" stroke-width="4.4" fill="none" opacity=".6" stroke-linecap="round"/>`;
  const base = `<path d="M46 166 L154 166 Q156 184 140 184 L60 184 Q44 184 46 166Z" fill="${F.bun}" ${st()}/>`;
  if (stage === 0) s += base + bunTop(166) + bface(100, 142, mood, .9, { cheek: F.crust });
  else {
    const top = stage === 2 ? 96 : 122;
    s += base + `<path d="M38 158 Q56 172 72 160 Q88 172 100 160 Q112 172 128 160 Q144 172 162 158 L160 168 L40 168Z" fill="${F.green}" ${st(2.4)}/>`;
    s += `<path d="M36 148 Q40 132 60 136 Q80 124 100 134 Q120 124 140 136 Q160 132 164 148 Q160 162 140 158 Q120 166 100 158 Q80 166 60 158 Q40 162 36 148Z" fill="${F.crust2}" ${st()}/>`;
    if (stage === 2) s += `<path d="M40 130 L160 130 L160 138 Q150 150 140 138 Q130 148 120 138 L40 138Z" fill="${F.gold}" ${st(2.4)}/><path d="M36 122 Q40 106 60 110 Q80 98 100 108 Q120 98 140 110 Q160 106 164 122 Q160 136 140 132 Q120 140 100 132 Q80 140 60 132 Q40 136 36 122Z" fill="${F.crust3}" ${st()}/>`;
    s += bunTop(top) + bface(100, top - 22, mood, .9, { cheek: F.crust });
    if (stage === 2) s += `<path d="M100 ${top - 54} L100 ${top - 84}" stroke="${LN()}" stroke-width="3" stroke-linecap="round"/><path d="M100 ${top - 84} L124 ${top - 78} L100 ${top - 70}Z" fill="${F.red}" ${st(2)}/>` + spark(30, 70, 7) + spark(172, 60, 6, F.red);
  }
  return scG(s, sc);
}

/* ---------------- pets ---------------- */
function sting() { // the honey bee
  let s = shadow(40);
  s += `<ellipse cx="68" cy="84" rx="24" ry="32" fill="#EAF6FF" ${st(2.6)} transform="rotate(-28 68 84)"/><ellipse cx="132" cy="84" rx="24" ry="32" fill="#EAF6FF" ${st(2.6)} transform="rotate(28 132 84)"/>`;
  s += `<path d="M100 186 L92 170 L108 170Z" fill="${INK}"/><ellipse cx="100" cy="132" rx="46" ry="44" fill="${F.honey}" ${st()}/><clipPath id="stc"><ellipse cx="100" cy="132" rx="46" ry="44"/></clipPath><g clip-path="url(#stc)"><rect x="50" y="138" width="100" height="11" fill="${INK}"/><rect x="50" y="158" width="100" height="11" fill="${INK}"/></g><ellipse cx="100" cy="132" rx="46" ry="44" fill="none" ${st()}/>`;
  s += `<path d="M86 90 Q80 70 70 68 M114 90 Q120 70 130 68" stroke="${LN()}" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="70" cy="68" r="4.4" fill="${F.red}"/><circle cx="130" cy="68" r="4.4" fill="${F.red}"/>` + bface(100, 116, 'thriving', .9, { cheek: F.orange });
  s += `<g transform="translate(160 150)"><path d="M-9 -6 L9 -6 L7 12 L-7 12Z" fill="#fff" ${st(2)}/><ellipse cx="0" cy="-6" rx="9" ry="3" fill="${F.honey}" ${st(1.6)}/></g>`;
  return s;
}
function midnight() { // the night owl
  let s = shadow(44) + `<path d="M60 70 L52 42 L80 60Z M140 70 L148 42 L120 60Z" fill="#2B2F6B" ${st()}/>`;
  s += `<path d="M100 54 C140 54 154 90 152 130 C150 168 130 186 100 186 C70 186 50 168 48 130 C46 90 60 54 100 54Z" fill="#3A3F8A" ${st()}/><ellipse cx="100" cy="146" rx="30" ry="32" fill="#C9CDF5"/>` + [[90, 136], [110, 136], [100, 152], [88, 164], [112, 164]].map(([x, y]) => `<path d="M${x - 5} ${y - 3} Q${x} ${y + 4} ${x + 5} ${y - 3}" stroke="#3A3F8A" stroke-width="1.8" fill="none" opacity=".6"/>`).join('');
  s += `<path d="M50 120 C36 130 36 156 50 170 C56 150 56 134 50 120Z" fill="#2B2F6B" ${st(2.6)}/><path d="M150 120 C164 130 164 156 150 170 C144 150 144 134 150 120Z" fill="#2B2F6B" ${st(2.6)}/>`;
  s += [78, 122].map(x => `<circle cx="${x}" cy="96" r="20" fill="#fff" ${st(2.6)}/><circle cx="${x}" cy="96" r="12" fill="${F.gold}"/><circle cx="${x}" cy="96" r="7" fill="${INK}"/><circle cx="${x + 3}" cy="92" r="2.4" fill="#fff"/>`).join('') + `<path d="M92 108 L108 108 L100 122Z" fill="${F.beak}" ${st(2.2)}/>`;
  s += `<path d="M84 186 l-6 6 M84 186 l0 7 M84 186 l6 6 M116 186 l-6 6 M116 186 l0 7 M116 186 l6 6" stroke="${F.beak}" stroke-width="4" stroke-linecap="round"/><path d="M166 40 a14 14 0 1 0 10 22 a11 11 0 1 1 -10 -22Z" fill="${F.gold}" ${st(1.8)}/>` + spark(30, 60, 5, '#fff');
  return s;
}
function turbo() { // the delivery turtle
  let s = shadow(54);
  s += `<path d="M44 176 L44 188 M70 178 L70 190 M124 178 L124 190 M146 174 L146 188" stroke="${F.greenD}" stroke-width="13" stroke-linecap="round"/><path d="M36 168 L22 174" stroke="${F.greenD}" stroke-width="8" stroke-linecap="round"/>`;
  s += `<path d="M30 168 Q30 108 92 108 Q150 108 152 168Z" fill="${F.green}" ${st()}/><path d="M60 122 L72 146 L52 166 M72 146 L112 146 L128 166 M112 146 L122 120 M92 108 L92 146" stroke="${F.greenD}" stroke-width="3" fill="none"/>`;
  s += `<rect x="56" y="62" width="64" height="46" rx="5" fill="${F.red}" ${st()}/><rect x="56" y="62" width="64" height="12" rx="5" fill="${F.burg}"/>` + bT(88, 100, 20, '#fff', 'HOT') + `<path d="M52 108 L124 108" stroke="${LN()}" stroke-width="4" stroke-linecap="round"/>`;
  s += `<circle cx="162" cy="138" r="26" fill="#A8D272" ${st()}/><path d="M138 132 Q140 108 164 110 Q186 112 188 134Z" fill="${F.red}" ${st(2.6)}/><path d="M138 132 L192 136" stroke="${LN()}" stroke-width="3.4" stroke-linecap="round"/>` + bface(166, 142, 'thriving', .7, { ex: 10, cheek: F.orange });
  s += `<g stroke="${F.grey}" stroke-width="3" stroke-linecap="round"><path d="M4 120 L22 120 M0 136 L16 136 M6 152 L20 152"/></g>`;
  return s;
}
function ember() { // the baby dragon
  let s = shadow(44);
  s += `<path d="M58 160 C30 170 20 150 30 134 C34 150 46 150 60 146Z" fill="${F.crust3}" ${st(2.8)}/><path d="M28 134 l-8 -10 l12 2Z" fill="${F.gold}" ${st(1.8)}/>`;
  s += `<path d="M62 110 L34 78 L44 108 L28 104 L48 126Z" fill="${F.orange}" ${st(2.6)}/>` + mirror(`<path d="M62 110 L34 78 L44 108 L28 104 L48 126Z" fill="${F.orange}" ${st(2.6)}/>`);
  s += `<path d="M82 180 L82 190 M118 180 L118 190" stroke="${F.crust4}" stroke-width="13" stroke-linecap="round"/>`;
  s += `<path d="M100 104 C132 104 146 132 142 156 C138 178 122 186 100 186 C78 186 62 178 58 156 C54 132 68 104 100 104Z" fill="${F.crust3}" ${st()}/><ellipse cx="100" cy="156" rx="24" ry="22" fill="${F.gold}"/><path d="M82 146 L118 146 M80 158 L120 158 M84 170 L116 170" stroke="${F.goldD}" stroke-width="2" opacity=".6"/>`;
  s += `<path d="M72 60 L66 36 L86 52Z M128 60 L134 36 L114 52Z" fill="${F.gold}" ${st(2.4)}/><path d="M100 46 C132 46 148 66 146 88 C144 110 126 122 100 122 C74 122 56 110 54 88 C52 66 68 46 100 46Z" fill="${F.crust3}" ${st()}/><path d="M72 70 Q76 56 88 54" stroke="#fff" stroke-width="4" fill="none" opacity=".5" stroke-linecap="round"/>`;
  s += bface(100, 82, 'thriving', 1, { cheek: F.gold }) + `<circle cx="92" cy="98" r="1.8" fill="${INK}"/><circle cx="108" cy="98" r="1.8" fill="${INK}"/>`;
  s += flame(162, 96, .62, F.red, F.orange, F.gold, 78);
  return s;
}

/* ---------------- scenes ---------------- */
function xpBar(W, H, xp) { let s = `<rect x="0" y="${H - 11}" width="${W}" height="11" fill="rgba(26,10,10,.72)"/>`; const on = Math.round(xp * 16); for (let i = 0; i < 16; i++) s += `<path d="M${9 + i * 15.8} ${H - 1.5} c-5 -3 -1 -5 -2 -8 c3 1 3 3 3 4 c1 -1 2 -2 1 -4 c4 3 3 6 -2 8Z" fill="${i < on ? (i > 11 ? F.gold : i > 5 ? F.orange : F.red) : 'rgba(255,255,255,.22)'}"/>`; return s; }
function sceneBg(type, W = 256, H = 112) {
  const fl = H - 14; let s = '';
  const wall = (a, b) => { const g = lg([a, b]); return `<defs>${g.def}</defs><rect width="${W}" height="${H}" fill="${g.url}"/>`; };
  const floor = (c, d) => `<rect y="${fl}" width="${W}" height="14" fill="${c}"/>${Array.from({ length: 10 }, (_, i) => `<rect x="${i * 26}" y="${fl}" width="13" height="14" fill="${d}" opacity=".6"/>`).join('')}<path d="M0 ${fl} L${W} ${fl}" stroke="${INK}" stroke-width="1.2"/>`;
  const tiles = (bg = '#fff', ln = F.red, op = .5) => `<rect width="${W}" height="${H}" fill="${bg}"/>` + Array.from({ length: 13 }, (_, i) => `<path d="M${i * 21 + 2} 0 L${i * 21 + 2} ${fl}" stroke="${ln}" stroke-width="1.2" opacity="${op}"/>`).join('') + [20, 41, 62, 83].map(y => `<path d="M0 ${y} L${W} ${y}" stroke="${ln}" stroke-width="1.2" opacity="${op}"/>`).join('');
  const sign = (x, y, t, size = 18, c = '#fff', bg = F.red) => `<rect x="${x - t.length * size * .21 - 7}" y="${y - size * .86}" width="${t.length * size * .42 + 14}" height="${size * 1.12}" rx="3" fill="${bg}" stroke="${INK}" stroke-width="1.2"/>` + bT(x, y, size, c, t);
  const fl2 = (x, y, k = .4, a = F.red, b = F.orange, c = F.gold) => { const p = INKC; INKC = 'none'; const r = flame(x, y, k, a, b, c); INKC = p; return r; };
  if (type === 'nest') s += wall('#FFF3DC', '#FFE2B4') + `<rect x="22" y="14" width="50" height="40" rx="3" fill="#BFE6FA" stroke="${INK}" stroke-width="1.4"/><path d="M47 14 L47 54 M22 34 L72 34" stroke="#fff" stroke-width="2.4"/><circle cx="60" cy="24" r="5" fill="${F.gold}"/>` + Array.from({ length: 7 }, (_, i) => `<path d="M${150 + i * 16} 0 L${150 + i * 16} ${fl}" stroke="#E9C98A" stroke-width="1.4" opacity=".7"/>`).join('') + `<g transform="translate(214 ${fl})"><path d="M-30 0 Q-34 -22 0 -22 Q34 -22 30 0Z" fill="${F.hay}" stroke="${INK}" stroke-width="1.2"/>${[-12, 2, 14].map((x, i) => `<ellipse cx="${x}" cy="${-22 - (i % 2) * 2}" rx="7" ry="9" fill="${F.shell}" stroke="${INK}" stroke-width="1"/>`).join('')}</g>` + floor(F.hay, F.hayD);
  if (type === 'coop') s += wall('#F6C9A0', '#E9A86C') + Array.from({ length: 9 }, (_, i) => `<path d="M${i * 32} 0 L${i * 32} ${fl}" stroke="#B9763E" stroke-width="1.4" opacity=".55"/>`).join('') + `<path d="M128 0 L128 12" stroke="${INK}" stroke-width="1.6"/><path d="M112 12 L144 12 L138 24 L118 24Z" fill="${F.red}" stroke="${INK}" stroke-width="1.2"/><path d="M118 24 L84 ${fl} L172 ${fl} L138 24Z" fill="#FFE39A" opacity=".45"/>` + `<g transform="translate(34 ${fl})"><rect x="-22" y="-30" width="44" height="30" rx="3" fill="${F.red}" stroke="${INK}" stroke-width="1.2"/>${bT(0, -9, 15, '#fff', 'FEED')}</g>` + `<g transform="translate(222 ${fl})"><path d="M-20 0 L-16 -26 L16 -26 L20 0Z" fill="${F.steel}" stroke="${INK}" stroke-width="1.2"/><ellipse cx="0" cy="-26" rx="16" ry="4" fill="${F.blue}" stroke="${INK}" stroke-width="1"/></g>` + floor(F.hay, F.hayD);
  if (type === 'yard') s += tiles() + sign(128, 24, 'THE HOT CHICKEN CO.', 15, '#fff', F.burg) + [26, 232].map(x => `<g transform="translate(${x} ${fl})"><rect x="-10" y="-18" width="20" height="18" rx="2" fill="${F.burg}" stroke="${INK}" stroke-width="1"/><path d="M0 -18 Q-16 -40 -8 -52 Q0 -40 0 -18 Q0 -44 10 -54 Q16 -38 0 -18Z" fill="${F.greenD}" stroke="${INK}" stroke-width="1"/></g>`).join('') + floor('#fff', F.red);
  if (type === 'dredge') s += wall('#FFF1F2', '#FBD3D6') + `<path d="M150 22 L246 22" stroke="${F.grey}" stroke-width="3"/>` + [[164, F.red], [184, F.orange], [204, F.gold], [224, F.burg]].map(([x, c]) => `<rect x="${x - 6}" y="8" width="12" height="14" rx="2" fill="${c}" stroke="${INK}" stroke-width="1"/>`).join('') + `<g transform="translate(206 ${fl})"><rect x="-50" y="-20" width="100" height="20" fill="${F.steel}" stroke="${INK}" stroke-width="1.2"/><path d="M-40 -20 L-34 -36 L-2 -36 L4 -20Z" fill="#fff" stroke="${INK}" stroke-width="1.2"/><ellipse cx="-18" cy="-36" rx="16" ry="4" fill="#FFF8F0" stroke="${INK}" stroke-width="1"/><path d="M10 -20 L16 -36 L42 -36 L48 -20Z" fill="#fff" stroke="${INK}" stroke-width="1.2"/><ellipse cx="29" cy="-36" rx="13" ry="4" fill="${F.orangeD}" stroke="${INK}" stroke-width="1"/></g>` + [[168, 40], [190, 50], [178, 30], [40, 60], [58, 44], [30, 36]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${3 + i % 3}" fill="#fff" opacity=".85"/>`).join('') + `<text x="18" y="26" font-family="Caveat" font-weight="700" font-size="16" fill="${F.red}">hand-breaded</text>` + floor('#F6D0D3', '#fff');
  if (type === 'fryer') s += tiles('#EEF2F6', F.grey, .45) + `<g transform="translate(206 ${fl})"><rect x="-42" y="-18" width="84" height="18" fill="#3A2A2A"/>${[-26, -10, 6, 22].map(x => fl2(x, -18, .3)).join('')}<path d="M-38 -60 L38 -60 L34 -30 L-34 -30Z" fill="${F.steel}" stroke="${INK}" stroke-width="1.4"/><ellipse cx="0" cy="-60" rx="38" ry="7" fill="#F2B84B" stroke="${INK}" stroke-width="1.2"/>${[[-18, -62], [2, -58], [18, -63]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="6" ry="3.4" fill="${F.crust}" stroke="${INK}" stroke-width=".8"/>`).join('')}<path d="M-38 -50 L-50 -50 M38 -50 L50 -50" stroke="${INK}" stroke-width="3" stroke-linecap="round"/></g>` + steam(190, 22, '#fff', 3) + steam(216, 28, '#fff', 3) + sign(44, 26, 'FRY LINE', 14) + floor('#B9C7D6', '#A3B4C6');
  if (type === 'counter') s += wall('#F2544E', F.red) + `<rect width="${W}" height="${H}" fill="url(#htile)"/>` + `<g transform="translate(186 30)"><rect x="-62" y="-22" width="124" height="40" rx="4" fill="${F.night}" stroke="${INK}" stroke-width="1.4"/>${HEAT.map((h, i) => `<circle cx="${-46 + i * 23}" cy="-6" r="7" fill="${['#FFF1F2', '#F9B9BE', F.red, F.burg, '#000'][i]}" stroke="#fff" stroke-width="1.2"/>`).join('')}${bT(0, 13, 10, '#fff', 'PICK YOUR HEAT', 'middle', 'letter-spacing="1.5"')}</g>` + `<rect x="0" y="${fl - 22}" width="${W}" height="22" fill="#fff" stroke="${INK}" stroke-width="1.2"/><rect x="0" y="${fl - 26}" width="${W}" height="5" fill="${F.burg}" stroke="${INK}" stroke-width="1"/>` + [30, 226].map(x => `<g transform="translate(${x} ${fl - 26}) scale(.55)"><path d="M-22 4 L22 4 Q24 16 12 17 L-12 17 Q-24 16 -22 4Z" fill="${F.bun}" stroke="${INK}" stroke-width="2"/><path d="M-26 -10 Q0 -20 26 -10 L24 4 L-24 4Z" fill="${F.crust2}" stroke="${INK}" stroke-width="2"/><path d="M-22 -10 Q-22 -32 0 -32 Q22 -32 22 -10Z" fill="${F.bun}" stroke="${INK}" stroke-width="2"/></g>`).join('') + floor('#fff', F.red);
  if (type === 'lab') s += wall(F.burg, F.burgD) + `<rect width="${W}" height="${H}" fill="url(#htile)"/>` + `<path d="M140 34 L250 34" stroke="${F.gold}" stroke-width="3"/>` + ['#FFF1F2', '#F9B9BE', F.red, F.orangeD, '#000'].map((c, i) => `<g transform="translate(${154 + i * 21} 34)"><rect x="-3" y="-28" width="6" height="7" fill="${F.gold}" stroke="${INK}" stroke-width=".8"/><path d="M-7 -21 L7 -21 L8 0 L-8 0Z" fill="${c}" stroke="${INK}" stroke-width="1"/></g>`).join('') + [18, 34, 50].map((x, i) => `<path d="M${x} 0 L${x} ${10 + i * 4}" stroke="${F.gold}" stroke-width="1"/><path d="M${x} ${10 + i * 4} q-7 10 -2 22 q8 -8 2 -22Z" fill="${F.red}" stroke="${INK}" stroke-width="1"/>`).join('') + `<g transform="translate(212 ${fl})"><rect x="-36" y="-14" width="72" height="14" fill="${F.steel}" stroke="${INK}" stroke-width="1.2"/><path d="M-16 -14 L-10 -34 L10 -34 L16 -14Z" fill="#fff" fill-opacity=".5" stroke="${INK}" stroke-width="1.2"/><path d="M-13 -20 L13 -20 L16 -14 L-16 -14Z" fill="${F.orangeD}"/></g>` + floor('#3A1012', F.burg);
  if (type === 'night') { const g = lg(['#0D0A1E', '#2A1230']); s += `<defs>${g.def}</defs><rect width="${W}" height="${H}" fill="${g.url}"/><path d="M222 12 a13 13 0 1 0 10 20 a10 10 0 1 1 -10 -20Z" fill="${F.gold}"/>` + Array.from({ length: 12 }, (_, i) => `<circle cx="${(i * 47 + 12) % W}" cy="${6 + (i * 13) % 34}" r="1.1" fill="#fff" opacity=".8"/>`).join('') + [[0, 46, 40], [44, 56, 30], [190, 52, 34], [226, 62, 30]].map(([x, h, w]) => `<rect x="${x}" y="${fl - h}" width="${w}" height="${h}" fill="#1B1430"/>${[0, 1, 2].map(r => [0, 1].map(c => `<rect x="${x + 6 + c * 13}" y="${fl - h + 7 + r * 13}" width="7" height="7" fill="${(r + c + x) % 3 ? '#FFE39A' : '#2B2444'}" opacity=".8"/>`).join('')).join('')}`).join('') + `<g filter="url(#hglow)"><rect x="14" y="12" width="80" height="30" rx="5" fill="none" stroke="${F.hot}" stroke-width="2.4"/>${bT(54, 36, 26, '#FF6A70', 'OPEN 24/7')}</g>` + `<rect y="${fl}" width="${W}" height="14" fill="#15101F"/>` + Array.from({ length: 6 }, (_, i) => `<rect x="${12 + i * 44}" y="${fl + 6}" width="20" height="2.4" fill="${F.gold}" opacity=".7"/>`).join(''); }
  if (type === 'volcano') { const g = lg(['#1A0A0A', '#5E0D16']); s += `<defs>${g.def}</defs><rect width="${W}" height="${H}" fill="${g.url}"/>` + `<path d="M0 ${fl} L30 40 L52 62 L76 28 L104 ${fl}Z M160 ${fl} L190 34 L212 58 L236 30 L${W} 70 L${W} ${fl}Z" fill="#2A0C0E" stroke="${INK}" stroke-width="1"/><path d="M76 28 L70 44 L80 52 L76 70 M190 34 L196 50 L188 62" stroke="${F.orange}" stroke-width="2.4" fill="none" stroke-linecap="round"/>` + [[30, 18], [100, 12], [150, 22], [220, 12], [60, 8], [180, 6]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${1.4 + i % 2}" fill="${i % 2 ? F.gold : F.orange}" opacity=".85"/>`).join('') + `<rect y="${fl}" width="${W}" height="14" fill="${F.orangeD}"/><path d="M0 ${fl} Q16 ${fl - 5} 32 ${fl} T64 ${fl} T96 ${fl} T128 ${fl} T160 ${fl} T192 ${fl} T224 ${fl} T256 ${fl} L256 ${fl + 5} L0 ${fl + 5}Z" fill="${F.gold}"/>` + [20, 236].map(x => fl2(x, fl, .5)).join(''); }
  if (type === 'throne') { const g = lg([F.burg, F.night]); s += `<defs>${g.def}</defs><rect width="${W}" height="${H}" fill="${g.url}"/>` + Array.from({ length: 12 }, (_, i) => `<path d="M128 ${fl - 30} L${128 + Math.cos(i * Math.PI / 6) * 220} ${fl - 30 + Math.sin(i * Math.PI / 6) * 220} L${128 + Math.cos(i * Math.PI / 6 + .16) * 220} ${fl - 30 + Math.sin(i * Math.PI / 6 + .16) * 220}Z" fill="${F.gold}" opacity=".13"/>`).join('') + Array.from({ length: 20 }, (_, i) => `<rect x="${(i * 41) % W}" y="${(i * 23) % (fl - 10)}" width="3" height="6" fill="${[F.gold, F.red, '#fff', F.orange][i % 4]}" transform="rotate(${i * 33} ${(i * 41) % W} ${(i * 23) % (fl - 10)})"/>`).join('') + [24, 232].map(x => `<rect x="${x - 4}" y="${fl - 40}" width="8" height="40" fill="${F.goldD}" stroke="${INK}" stroke-width="1"/>${fl2(x, fl - 40, .42)}`).join('') + `<rect y="${fl}" width="${W}" height="14" fill="${F.goldD}"/><path d="M0 ${fl} L${W} ${fl}" stroke="${INK}" stroke-width="1.2"/>`; }
  if (type === 'xmas') s += wall(F.red, F.burg) + Array.from({ length: 22 }, (_, i) => `<circle cx="${(i * 37) % W}" cy="${(i * 29) % (fl - 8)}" r="${1.4 + i % 3 * .6}" fill="#fff" opacity=".9"/>`).join('') + [[30, 1], [64, .7], [198, .75], [230, 1]].map(([x, k]) => `<g transform="translate(${x} ${fl}) scale(${k})"><rect x="-3" y="-10" width="6" height="10" fill="#8A5636"/><path d="M0 -70 L-18 -44 L-9 -44 L-24 -24 L-12 -24 L-28 -8 L28 -8 L12 -24 L24 -24 L9 -44 L18 -44Z" fill="#2F6B4A" stroke="${INK}" stroke-width="1.2"/>${[[-8, -18, F.red], [8, -30, F.gold], [-4, -40, '#fff'], [12, -14, F.red]].map(([a, b, c]) => `<circle cx="${a}" cy="${b}" r="2.6" fill="${c}"/>`).join('')}<path d="M0 -78 l2.4 5.6 6 .4 -4.6 4 1.4 6 -5.2 -3.2 -5.2 3.2 1.4 -6 -4.6 -4 6 -.4Z" fill="${F.gold}"/></g>`).join('') + `<path d="M0 ${fl} Q40 ${fl - 12} 90 ${fl - 2} Q150 ${fl - 14} 200 ${fl - 3} Q230 ${fl - 10} ${W} ${fl - 2} L${W} ${H} L0 ${H}Z" fill="#fff" stroke="${INK}" stroke-width="1"/>`;
  if (type === 'ramadan') { const g = lg(['#1A0A2A', '#5E0D16']); s += `<defs>${g.def}</defs><rect width="${W}" height="${H}" fill="${g.url}"/><path d="M214 14 a14 14 0 1 0 12 22 a11 11 0 1 1 -12 -22Z" fill="${F.gold}"/>` + [30, 70, 110, 150].map((x, i) => `<path d="M${x} 0 L${x} ${16 + i % 2 * 8}" stroke="${F.gold}" stroke-width="1"/><path d="M${x - 5} ${16 + i % 2 * 8} L${x + 5} ${16 + i % 2 * 8} L${x + 6} ${26 + i % 2 * 8} L${x - 6} ${26 + i % 2 * 8}Z" fill="${[F.gold, F.red, F.orange, F.rose][i]}" stroke="${INK}" stroke-width="1"/>`).join('') + Array.from({ length: 10 }, (_, i) => `<circle cx="${(i * 53) % W}" cy="${40 + (i * 17) % 30}" r="1.2" fill="#fff"/>`).join('') + `<text x="176" y="66" font-family="Caveat" font-weight="700" font-size="16" fill="${F.gold}" text-anchor="middle" opacity=".9">suhoor is served</text>` + `<rect y="${fl}" width="${W}" height="14" fill="#12060A"/>`; }
  if (type === 'summer') { const g = lg(['#8FD6F2', '#D6F1FA']); s += `<defs>${g.def}</defs><rect width="${W}" height="${H}" fill="${g.url}"/><circle cx="214" cy="24" r="14" fill="${F.gold}"/><rect y="${fl - 20}" width="${W}" height="20" fill="#4FB3D9" opacity=".8"/>` + `<g transform="translate(46 ${fl})"><path d="M0 0 L8 -70" stroke="${INK}" stroke-width="2.4"/><path d="M-34 -52 Q10 -96 54 -64 Q30 -66 10 -70 Q-12 -66 -34 -52Z" fill="#fff" stroke="${INK}" stroke-width="1.4"/><path d="M-34 -52 Q-14 -76 8 -86 Q-4 -70 -12 -62Z M30 -82 Q46 -74 54 -64 Q40 -66 28 -68Z" fill="${F.red}"/></g>` + floor('#F6E2B8', '#E9CF98'); }
  if (type === 'burnsy') s += `<rect width="${W}" height="${H}" fill="${F.night}"/>` + Array.from({ length: 14 }, (_, i) => `<path d="M${i * 24 - 20} 0 L${i * 24 - 8} 0 L${i * 24 - 20} 12 L${i * 24 - 32} 12Z" fill="${F.gold}"/>`).join('') + `<rect y="12" width="${W}" height="1.6" fill="${F.gold}"/>` + `<g filter="url(#hglow)">${bT(172, 46, 26, F.hot, 'BURNSY WEEK')}</g>` + bT(172, 60, 10, '#fff', 'FOR THE BRAVE ONLY', 'middle', 'letter-spacing="2"') + [18, 46, 210, 238].map((x, i) => fl2(x, fl, .5 + i % 2 * .16)).join('') + `<rect y="${fl}" width="${W}" height="14" fill="#2A0C0E"/><path d="M0 ${fl} L${W} ${fl}" stroke="${F.red}" stroke-width="1.6"/>`;
  if (type === 'match') s += wall('#1F3A2A', '#2F6B4A') + `<g transform="translate(204 24)"><rect x="-44" y="-16" width="88" height="30" rx="4" fill="${F.night}" stroke="${INK}" stroke-width="1.2"/>${bT(0, 8, 22, F.gold, '2  :  1')}</g>` + [[20, 16], [60, 30], [128, 12], [240, 52]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="#FFF3C4" opacity=".85"/><circle cx="${x}" cy="${y}" r="12" fill="#FFF3C4" opacity=".18"/>`).join('') + `<g transform="translate(38 ${fl})"><path d="M-30 0 L-30 -40 L30 -40 L30 0" stroke="#fff" stroke-width="3" fill="none"/><path d="M-30 -30 L30 -30 M-30 -20 L30 -20 M-30 -10 L30 -10 M-15 -40 L-15 0 M0 -40 L0 0 M15 -40 L15 0" stroke="#fff" stroke-width=".8" opacity=".6"/></g><circle cx="190" cy="${fl - 9}" r="9" fill="#fff" stroke="${INK}" stroke-width="1.2"/><path d="M190 ${fl - 13} l4 3 l-1.6 5 l-4.8 0 l-1.6 -5Z" fill="${INK}"/>` + floor('#3E8A5A', '#4A9A68');
  if (type === 'opening') s += tiles('#FFF1F2', F.red, .35) + `<rect x="20" y="20" width="216" height="${fl - 20}" fill="#fff" stroke="${INK}" stroke-width="1.4"/>` + Array.from({ length: 9 }, (_, i) => `<path d="M${20 + i * 24} 20 L${44 + i * 24} 20 L${44 + i * 24} 34 Q${32 + i * 24} 42 ${20 + i * 24} 34Z" fill="${i % 2 ? '#fff' : F.red}" stroke="${INK}" stroke-width="1"/>`).join('') + bT(128, 15, 13, F.burg, 'NEW BRANCH · NOW OPEN') + [[34, 86], [170, 222]].map(([a, b]) => `<rect x="${a}" y="46" width="${b - a}" height="${fl - 46}" fill="#FFE4E6" stroke="${INK}" stroke-width="1.2"/>`).join('') + `<path d="M20 70 Q128 86 236 70" stroke="${F.gold}" stroke-width="5" fill="none"/>` + floor('#fff', F.red);
  return s;
}
/* the next form, blacked out: the reason to order again */
const nextBadge = (g, x = 226, y = 6, dark = false) => `<g transform="translate(${x - 24} ${y})"><rect width="46" height="54" rx="7" fill="${dark ? '#fff' : F.night}" fill-opacity="${dark ? .92 : .86}" stroke="${F.gold}" stroke-width="1.6"/>${bT(23, 11.5, 8.4, dark ? F.burg : F.gold, 'NEXT FORM', 'middle', 'letter-spacing=".6"')}<g transform="translate(4.5 13) scale(.185)"><g style="filter:brightness(${dark ? 0 : 0}) ${dark ? '' : 'invert(1)'}" opacity="${dark ? .88 : .92}">${g}</g></g><circle cx="37" cy="45" r="6.4" fill="${F.gold}"/>${bT(37, 48.6, 10, F.night, '?')}</g>`;
function bScene(char, type, o = {}) {
  const W = 256, H = o.h || 112, fl = H - 14, k = o.k || .5;
  let s = `<defs>${FILTERS}</defs>` + sceneBg(type, W, H) + (o.back || '');
  s += place(char, 128 + (o.dx || 0), k, fl) + (o.front ? o.front(fl, k) : '');
  if (o.next !== undefined) s += nextBadge(nash(o.next, 'happy', { sc: 1, quiet: true, noShadow: true }), o.nx || 226, 5, ['night', 'volcano', 'lab', 'throne', 'burnsy', 'ramadan'].includes(type));
  if (o.xp !== undefined) s += xpBar(W, H, o.xp);
  return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
}
const phaseScene = (i, mood = 'happy', o = {}) => bScene(phaseChar(i, mood, o.co || {}), PH[i].bg, { k: i < 3 ? .6 : i < 6 ? .52 : .46, dx: [0, 0, 0, 0, -10, -46, 0, 26, 0, 0][i], ...(o.tease && i < 9 ? { next: i + 2, nx: i === 6 ? 30 : 226 } : {}), ...o });

const IC = `<svg viewBox="0 0 80 80"><rect width="80" height="80" fill="${F.red}"/><path d="M40 68 C18 68 14 48 26 36 C26 44 32 46 34 40 C34 26 42 20 40 8 C58 20 66 36 60 52 C58 62 50 68 40 68Z" fill="#fff"/><path d="M22 46 L38 46 L36 56 Q28 58 23 54Z M58 46 L42 46 L44 56 Q52 58 57 54Z" fill="${F.red}"/><path d="M38 48 L42 48" stroke="${F.red}" stroke-width="2.4"/></svg>`;
const ORG = (fg = '#fff') => `<svg viewBox="0 0 190 44" width="140" height="32" style="display:block">${bT(2, 26, 19, fg, 'THE HOT CHICKEN', 'start', 'letter-spacing=".6"')}${bT(2, 41, 12, fg, 'COMPANY · NASHVILLE FRIED', 'start', 'letter-spacing="1.4" opacity=".8"')}</svg>`;

/* ---------------- Stampet wrapper (generated from the proposal) ---------------- */
{
  const CFG = {"char": "Nash", "treat": "🍗", "color": "#EE2A24", "color2": "#4A0A12", "fonts": [{"family": "Bebas Neue", "weight": 400, "url": "/brands/hotchicken/fonts/bebasneue400.woff", "fmt": "woff"}, {"family": "Caveat", "weight": 700, "url": "/brands/hotchicken/fonts/caveat700.woff", "fmt": "woff"}], "extraBgs": ["nest", "coop", "yard", "dredge", "fryer", "counter", "lab", "night", "volcano", "throne", "xmas", "ramadan", "summer", "burnsy", "match", "opening"], "bgNames": {}, "defs": "HDEFS", "acc": "HACC", "lines": ["Hi hi!", "Tap me again!", "One more visit and I level up 👀", "Don’t forget about me!", "Wheee!", "Best customer ever.", "I was literally just thinking about you."]};
  const FONT = document.createElement('style');
  FONT.textContent = CFG.fonts.map(f => "@font-face{font-family:'" + f.family + "';font-weight:" + f.weight + ";src:url(" + f.url + ") format('" + f.fmt + "')}").join('');
  document.head.appendChild(FONT);
  const PL = PH[0] ? PH : PH.slice(1), OFF = PH[0] ? 0 : 1;
  const N = PL.length, phaseOf = lv => Math.min(N, Math.max(1, lv || 1));
  const BADGES = ['early', 'night', 'friend', 'streak3', 'regular', 'squad', 'streak7', 'top10', 'pioneer', 'legend'];
  const pretty = s => String(s).replace(/[_-]+/g, ' ').replace(/([a-z])([A-Z0-9])/g, '$1 $2').replace(/^./, c => c.toUpperCase());
  // colour variants: an SVG hue filter over the whole character
  const HUES = [['', 0, 'Phase colours'], ['sunset', 30, 'Sunset'], ['lime', 95, 'Lime'], ['mint', 150, 'Mint'], ['ocean', 195, 'Ocean'], ['grape', 250, 'Grape'], ['berry', 310, 'Berry'], ['gold', 'gold', 'Gold'], ['ghost', 'mono', 'Ghost']];
  const fid = h => 'sthue-' + h[0];
  const HUE_DEFS = HUES.slice(1).map(h => `<filter id="${fid(h)}" color-interpolation-filters="sRGB">${h[1] === 'gold' ? '<feColorMatrix type="matrix" values=".55 .5 .2 0 .08  .45 .45 .15 0 .05  .2 .25 .1 0 0  0 0 0 1 0"/>' : h[1] === 'mono' ? '<feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncR type="linear" slope=".9" intercept=".12"/><feFuncG type="linear" slope=".92" intercept=".14"/><feFuncB type="linear" slope=".95" intercept=".2"/></feComponentTransfer>' : `<feColorMatrix type="hueRotate" values="${h[1]}"/>`}</filter>`).join('');
  const rot = (hex, deg) => {
    const n = parseInt(hex.slice(1), 16), r = (n >> 16 & 255) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255, a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
    const m = [.213 + c * .787 - s * .213, .715 - c * .715 - s * .715, .072 - c * .072 + s * .928, .213 - c * .213 + s * .143, .715 + c * .285 + s * .14, .072 - c * .072 - s * .283, .213 - c * .213 - s * .787, .715 - c * .715 + s * .715, .072 + c * .928 + s * .072];
    const f = v => Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, '0');
    return '#' + f(m[0] * r + m[1] * g + m[2] * b) + f(m[3] * r + m[4] * g + m[5] * b) + f(m[6] * r + m[7] * g + m[8] * b);
  };
  const OUTFITS = HUES.map((h, i) => ({
    id: h[0], name: h[2], min: i === 0 ? 0 : Math.min(N, 1 + Math.ceil(i * (N - 1) / (HUES.length - 1))),
    badge: h[0] === 'gold' ? 'top10' : h[0] === 'ghost' ? 'night' : h[0] === 'berry' ? 'friend' : undefined,
    colors: h[1] === 'gold' ? ['#E8B84A', '#9A6A1A'] : h[1] === 'mono' ? ['#E6E9EE', '#9AA3AF'] : [rot(CFG.color, h[1] || 0), rot(CFG.color2, h[1] || 0)],
  }));
  const OUT = {}; HUES.slice(1).forEach(h => { OUT[h[0]] = fid(h); });
  // stages: every phase background, then the extra scenes the proposal drew
  const bgs = []; PL.forEach((p, i) => { if (p.bg && !bgs.find(b => b.id === p.bg)) bgs.push({ id: p.bg, min: i + 1 }); });
  const extra = CFG.extraBgs.filter(t => !bgs.find(b => b.id === t));
  const STAGES = bgs.map((b, i) => ({ id: b.id, name: CFG.bgNames[b.id] || pretty(b.id), min: i === 0 ? 0 : b.min }))
    .concat(extra.map((t, i) => ({ id: t, name: CFG.bgNames[t] || pretty(t), min: Math.min(N, 2 + Math.floor(i * (N - 2) / Math.max(1, extra.length))), badge: BADGES[i % BADGES.length] })));
  // accessories: whatever the character drawing really supports
  const ACCD = CFG.acc ? eval(CFG.acc) : {}, HOLDD = typeof HOLD !== 'undefined' ? HOLD : {};
  const lenOf = o => { try { return phaseChar(N - 1 + OFF, 'happy', { quiet: true, ...o }).length; } catch (e) { return -1; } };
  const base = lenOf({});
  const accKeys = Object.keys(ACCD).filter(k => { const l = lenOf({ acc: [k] }); return l > 0 && Math.abs(l - base) > 40; });
  const holdKeys = Object.keys(HOLDD).filter(k => { const l = lenOf({ hold: k }); return l > 0 && Math.abs(l - base) > 40; });
  const NAMES = { g3d: '3D glasses', tophat: 'Top hat', paperhat: 'Paper hat', bowtie: 'Bow tie', mushcap: 'Mushroom cap', sunhat: 'Sun hat', fez: 'Tarboush', lantern: 'Fanous', jack: 'Pumpkin', headphones: 'Headphones', beanie: 'Beanie' };
  const slotOf = k => /hat|cap|crown|beanie|bow$|halo|horn|ears|helmet|band|fez|witch|chef|party|propeller|hood|tiara|bandana/i.test(k) ? 'head' : /shade|glass|monocle|g3d|mask|goggle/i.test(k) ? 'face' : /tie|scarf|chain|necklace|collar|medal|bib/i.test(k) ? 'neck' : k;
  const all = accKeys.map(k => ({ k, slot: slotOf(k) })).concat(holdKeys.map(k => ({ k, slot: 'hand', hold: 1 })));
  const ACCS = all.map((a, i) => ({ id: a.k, name: NAMES[a.k] || pretty(a.k), slot: a.slot, min: Math.min(N, 2 + Math.floor(i * (N - 2) / Math.max(1, all.length))), badge: i % 4 === 3 ? BADGES[(i >> 2) % BADGES.length] : undefined }));
  const MOODL = typeof MOODN !== 'undefined' ? MOODN : { thriving: 'Thriving', happy: 'Happy', okay: 'Okay', sleepy: 'Sleepy', sad: 'Sad' };
  const nm = CFG.char;
  const MOODS = {
    thriving: { label: MOODL.thriving, line: 'You’re back!! Best day ever.' },
    happy: { label: MOODL.happy, line: 'Hey! So good to see you.' },
    okay: { label: MOODL.okay, line: 'Missing you a little… come by soon?' },
    sleepy: { label: MOODL.sleepy, line: 'It’s been a while. I’m getting sleepy.' },
    sad: { label: MOODL.sad, line: 'I waited and waited… one visit fixes everything.' },
  };
  const DEFS_INNER = (CFG.defs ? eval(CFG.defs) : '').replace(/^<svg[^>]*><defs>/, '').replace(/<\/defs><\/svg>$/, '') + FILTERS + HUE_DEFS;
  const svg = (vb, inner, cls = '') => `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" class="${cls}" preserveAspectRatio="xMidYMid meet"><defs>${DEFS_INNER}</defs>${inner}</svg>`;
  const body = (lv, look = {}, mood = 'happy') => {
    const o = { quiet: true, noShadow: true }, a = Array.isArray(look.acc) ? look.acc : [];
    const acc = a.filter(k => accKeys.includes(k)), hold = a.find(k => holdKeys.includes(k));
    if (acc.length) o.acc = acc; if (hold) o.hold = hold;
    let g; try { g = phaseChar(phaseOf(lv) - 1 + OFF, mood, o); } catch (e) { g = phaseChar(phaseOf(lv) - 1 + OFF, 'happy', {}); }
    return OUT[look.outfit] ? `<g filter="url(#${OUT[look.outfit]})">${g}</g>` : g;
  };
  const bgOf = (lv, look) => (look && STAGES.find(s => s.id === look.stage)) ? look.stage : PL[phaseOf(lv) - 1].bg;
  window.ST_CHAR = {
    name: nm, color: CFG.color, levels: N, treat: CFG.treat, faces: true,
    fonts: CFG.fonts.map(f => ({ family: f.family, weight: f.weight, url: f.url })),
    stages: STAGES, outfits: OUTFITS, accessories: ACCS, maxAcc: 3,
    lines: CFG.lines,
    mood(days, orders) {
      if (!orders) return { id: 'happy', ...MOODS.happy, line: 'I’m brand new! Your first visit wakes me up.' };
      const id = days < 7 ? 'thriving' : days < 10 ? 'happy' : days < 21 ? 'okay' : days < 30 ? 'sleepy' : 'sad';
      return { id, ...MOODS[id] };
    },
    defaultStage: lv => PL[phaseOf(lv) - 1].bg,
    phaseName: lv => PL[phaseOf(lv) - 1].n,
    avatar(lv, look, mood) { return svg('-12 -46 224 246', body(lv, look, mood)); },
    scene(lv, look = {}, mood = 'happy', o = {}) {
      const W = 256, H = o.h || 170, fl = H - 14, k = o.k || .66;
      const hero = `<g transform="translate(${128 - 100 * k} ${fl + 3 - 192 * k}) scale(${k})"><g class="hero">${body(lv, look, mood)}</g></g>`;
      return svg(`0 0 ${W} ${H}`, sceneBg(bgOf(lv, look), W, H) + `<ellipse cx="128" cy="${fl + 2}" rx="${46 * k}" ry="${5 * k}" fill="#000" opacity=".14" class="hero-shadow"/>` + hero, 'scene');
    },
    strip(lv, look = {}) { return svg('0 0 256 98', sceneBg(bgOf(lv, look), 256, 98) + `<g transform="translate(${128 - 100 * .46} ${84 + 3 - 192 * .46}) scale(.46)">${body(lv, look, 'thriving')}</g>`); },
    icon() { return typeof IC !== 'undefined' ? IC : ''; },
    wordmark() { try { return typeof ORG === 'function' ? ORG('#fff') : ''; } catch (e) { return ''; } },
    meta() {
      return {
        levels: PL.map((p, i) => ({ name: p.n, t: p.t || p.ch || '', tag: p.tag || '', at: typeof VIS !== 'undefined' ? VIS[i * 5] : i * 3 + 1, reward: p.rw ? p.rw[1] : typeof REW !== 'undefined' ? (REW[i === 0 ? 1 : i * 5] || '') : '' })),
        accs: ACCS.length, stages: STAGES.length, ink: typeof INK !== 'undefined' ? INK : null,
      };
    },
  };
}
})();

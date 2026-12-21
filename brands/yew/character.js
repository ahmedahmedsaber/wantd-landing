/* Yew · Crumb. Character module for Stampet (window.ST_CHAR), made from the proposal. Demo, not affiliated. */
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


/* =====================================================================
   YEW · Crumb · Wallet Pet proposal (independent concept)
   ===================================================================== */
document.body.className = 'iy';
const INK = '#141210';
const B = { black: '#141210', paper: '#FBF7F0', cream: '#F1E7D6', kraft: '#D8B88C', kraftD: '#A9825A', amb: '#E8912D', ambD: '#A85E12', ambL: '#F8D9A6', grn: '#2F5038', grnL: '#5C8A5F', grnD: '#1E3626', wilt: '#A3A052', wiltL: '#C9C47A', berry: '#D43D2E', wood: '#9A6842', woodD: '#6B4329', woodL: '#C79A6B', pink: '#F2A39A', night: '#17202E', brick: '#B5553A', sky: '#CFE4EA', gold: '#F2C14E', moss: '#FFF8EA', grey: '#8F8A82' };
const SENDER = '[Your name / studio]';
const place = (g, x, k, fl) => `<g transform="translate(${x - 100 * k} ${fl + 3 - 192 * k}) scale(${k})">${g}</g>`;
const st = (w = 3) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const BDEFS = `<svg width="0" height="0" style="position:absolute"><defs>
<filter id="ystick" x="-25%" y="-25%" width="150%" height="150%"><feMorphology in="SourceAlpha" operator="dilate" radius="6" result="d"/><feFlood flood-color="#fff"/><feComposite in2="d" operator="in" result="w"/><feMorphology in="SourceAlpha" operator="dilate" radius="8" result="d2"/><feFlood flood-color="${B.black}"/><feComposite in2="d2" operator="in" result="k"/><feOffset in="k" dx="4" dy="5" result="o"/><feMerge><feMergeNode in="o"/><feMergeNode in="k"/><feMergeNode in="w"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<pattern id="ybrick" width="24" height="12" patternUnits="userSpaceOnUse"><path d="M0 0 H24 M0 6 H24 M6 0 V6 M18 6 V12" stroke="#8E3F2A" stroke-width="1" fill="none"/></pattern>
<pattern id="ygrid" width="90" height="90" patternUnits="userSpaceOnUse"><g opacity=".09" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"><path d="M22 60 V36 M22 48 L12 36 M22 44 L32 32 M22 36 L17 24 M22 36 L28 22"/><path d="M62 22 q8 -10 16 0 q-8 6 -16 0Z"/></g></pattern>
</defs></svg>`;
const spark = (x, y, r, c = B.amb) => `<path d="M${x} ${y - r} L${x + r * .25} ${y - r * .25} L${x + r} ${y} L${x + r * .25} ${y + r * .25} L${x} ${y + r} L${x - r * .25} ${y + r * .25} L${x - r} ${y} L${x - r * .25} ${y - r * .25}Z" fill="${c}" ${st(1.4)}/>`;
const T = (x, y, size, c, t, anchor = 'middle', extra = '') => `<text x="${x}" y="${y}" font-family="DMSerif" font-size="${size}" fill="${c}" text-anchor="${anchor}" ${extra}>${t}</text>`;
const bT = (x, y, size, c, t, anchor = 'middle', extra = '') => `<text x="${x}" y="${y}" font-family="Montserrat" font-weight="800" font-size="${size}" fill="${c}" text-anchor="${anchor}" ${extra}>${t}</text>`;
const mk = (x, y, size, c, t, anchor = 'middle', extra = '') => `<text x="${x}" y="${y}" font-family="Caveat" font-weight="700" font-size="${size}" fill="${c}" text-anchor="${anchor}" ${extra}>${t}</text>`;
const twig = (x, y, k, c) => `<g transform="translate(${x} ${y}) scale(${k})" fill="none" stroke="${c}" stroke-width="2.6" stroke-linecap="round"><path d="M0 22 V2 M0 12 L-8 2 M0 9 L8 -1 M0 2 L-4 -8 M0 2 L5 -9 M-8 2 L-12 -3 M8 -1 L13 -3"/></g>`;

/* ---------------- menu items (tiny icons, centred) ---------------- */
function it(name, x, y, k = 1) {
  let s = '';
  if (name === 'croissant') s = `<path d="M-11 5 Q-11 -9 0 -9 Q11 -9 11 5 Q6 0 0 0 Q-6 0 -11 5Z" fill="${B.amb}" ${st(1.8)}/><path d="M-5 -7 L-4 -1 M0 -9 L0 0 M5 -7 L4 -1" stroke="${B.ambD}" stroke-width="1.5" fill="none" stroke-linecap="round"/>`;
  if (name === 'cup') s = `<path d="M-6.5 -7 L6.5 -7 L5 10 L-5 10Z" fill="${B.kraft}" ${st(1.8)}/><rect x="-7.5" y="-10.5" width="15" height="4" rx="1.5" fill="${INK}"/><path d="M-6 -1 L6 -1 L5.5 5 L-5.5 5Z" fill="${INK}"/>`;
  if (name === 'cookie') s = `<circle r="8.5" fill="#C98B4E" ${st(1.8)}/><circle cx="-3" cy="-2" r="1.6" fill="${B.woodD}"/><circle cx="3" cy="1" r="1.6" fill="${B.woodD}"/><circle cx="-1" cy="4" r="1.4" fill="${B.woodD}"/><circle cx="2.5" cy="-4" r="1.2" fill="${B.woodD}"/>`;
  if (name === 'roll') s = `<circle r="8.5" fill="#E7BE84" ${st(1.8)}/><path d="M0 0 Q3 -2 2 2 Q0 5 -3 3 Q-6 -1 -2 -4 Q3 -6 5 -1" fill="none" stroke="${B.woodD}" stroke-width="1.5" stroke-linecap="round"/>`;
  if (name === 'pizza') s = `<path d="M-9 -7 L9 -7 L0 10Z" fill="${B.gold}" ${st(1.8)}/><path d="M-9 -7 L9 -7" stroke="${B.wood}" stroke-width="3.2" stroke-linecap="round"/><circle cx="-2" cy="-2" r="1.8" fill="${B.berry}"/><circle cx="3" cy="-1" r="1.6" fill="${B.berry}"/><circle cx="0" cy="4" r="1.4" fill="${B.berry}"/>`;
  if (name === 'bean') s = `<ellipse rx="6" ry="8.5" fill="${B.woodD}" ${st(1.8)} transform="rotate(20)"/><path d="M-1 -6 Q3 0 -1 6" fill="none" stroke="${B.woodL}" stroke-width="1.5" stroke-linecap="round" transform="rotate(20)"/>`;
  if (name === 'tart') s = `<circle r="8.5" fill="${B.kraft}" ${st(1.8)}/><circle r="5.6" fill="#F6E3B8"/><circle cx="-2" cy="-1" r="2" fill="${B.berry}"/><circle cx="2.4" cy="1" r="2" fill="#6B3FA0"/><circle cx="-.5" cy="3" r="1.6" fill="${B.berry}"/>`;
  if (name === 'cake') s = `<path d="M-9 8 L-9 -2 L9 -8 L9 8Z" fill="#F6E3B8" ${st(1.8)}/><path d="M-9 -2 L9 -8 L9 -3 L-9 3Z" fill="${B.woodD}"/><circle cx="4" cy="-9" r="2.2" fill="${B.berry}" ${st(1)}/>`;
  if (name === 'pin') s = `<g transform="rotate(-35)"><rect x="-10" y="-3.5" width="20" height="7" rx="3" fill="${B.woodL}" ${st(1.8)}/><path d="M-15 0 H-10 M10 0 H15" ${st(3)}/></g>`;
  if (name === 'lantern') s = `<path d="M0 -14 V-8" ${st(1.2)}/><path d="M-4 -8 H4 L6 -3 L4 8 H-4 L-6 -3Z" fill="${B.gold}" ${st(1.6)}/><path d="M-6 -3 H6 M-2 -8 V8 M2 -8 V8" stroke="${B.ambD}" stroke-width="1" fill="none"/>`;
  if (name === 'bauble') s = `<path d="M0 -12 V-7" ${st(1.2)}/><circle r="7" fill="${B.berry}" ${st(1.6)}/><path d="M-3 -3 Q0 -6 3 -3" stroke="#fff" stroke-width="1.5" fill="none" stroke-linecap="round"/>`;
  return `<g transform="translate(${x} ${y}) scale(${k})">${s}</g>`;
}

/* ---------------- face: the one thing that never changes ---------------- */
function yface(cx, cy, k, mood, age = 5) {
  const e = 8.5 * k; let s = '';
  const eye = x => mood === 'sleepy' ? `<path d="M${x - 4 * k} ${cy} Q${x} ${cy + 4 * k} ${x + 4 * k} ${cy}" fill="none" ${st(2.2)}/>`
    : mood === 'thriving' ? `<path d="M${x - 4.5 * k} ${cy + 1.5 * k} Q${x} ${cy - 6 * k} ${x + 4.5 * k} ${cy + 1.5 * k}" fill="none" ${st(2.4)}/>`
      : `<ellipse cx="${x}" cy="${cy}" rx="${3.2 * k}" ry="${4.3 * k}" fill="${INK}"/><circle cx="${x + 1.1 * k}" cy="${cy - 1.6 * k}" r="${1.25 * k}" fill="#fff"/>`;
  s += `<ellipse cx="${cx - e - 4.5 * k}" cy="${cy + 6 * k}" rx="${3.6 * k}" ry="${2.3 * k}" fill="${B.pink}" opacity=".85"/><ellipse cx="${cx + e + 4.5 * k}" cy="${cy + 6 * k}" rx="${3.6 * k}" ry="${2.3 * k}" fill="${B.pink}" opacity=".85"/>`;
  s += eye(cx - e) + eye(cx + e);
  if (mood === 'sad') s += `<path d="M${cx - e - 4 * k} ${cy - 7 * k} L${cx - e + 3 * k} ${cy - 9 * k} M${cx + e + 4 * k} ${cy - 7 * k} L${cx + e - 3 * k} ${cy - 9 * k}" fill="none" ${st(1.8)}/>`;
  const my = cy + 7.5 * k;
  if (mood === 'thriving') s += `<path d="M${cx - 5 * k} ${my - 1 * k} Q${cx} ${my + 8 * k} ${cx + 5 * k} ${my - 1 * k}Z" fill="#7E1F1B" ${st(1.8)}/>`;
  else if (mood === 'hungry') s += `<ellipse cx="${cx}" cy="${my + 1 * k}" rx="${2.6 * k}" ry="${3.2 * k}" fill="#7E1F1B" ${st(1.6)}/><path d="M${cx + 3 * k} ${my + 3 * k} q${2 * k} ${4 * k} 0 ${6 * k} q${-2 * k} ${-2 * k} 0 ${-6 * k}Z" fill="#9FD3E8" ${st(1)}/>`;
  else if (mood === 'sad') s += `<path d="M${cx - 4 * k} ${my + 3 * k} Q${cx} ${my - 2 * k} ${cx + 4 * k} ${my + 3 * k}" fill="none" ${st(2)}/>`;
  else if (mood === 'sleepy') s += `<ellipse cx="${cx}" cy="${my + 1 * k}" rx="${2 * k}" ry="${1.6 * k}" fill="#7E1F1B" ${st(1.4)}/>`;
  else s += `<path d="M${cx - 4.5 * k} ${my} Q${cx} ${my + 5 * k} ${cx + 4.5 * k} ${my}" fill="none" ${st(2.2)}/>`;
  if (age >= 9) s += `<path d="M${cx - e - 5 * k} ${cy - 8 * k} q${5 * k} ${-5 * k} ${10 * k} 0 M${cx + e - 5 * k} ${cy - 8 * k} q${5 * k} ${-5 * k} ${10 * k} 0" fill="none" stroke="${B.moss}" stroke-width="${3.4 * k}" stroke-linecap="round"/>`;
  if (age >= 10) s += `<path d="M${cx - 11 * k} ${my + 5 * k} Q${cx - 13 * k} ${my + 26 * k} ${cx} ${my + 30 * k} Q${cx + 13 * k} ${my + 26 * k} ${cx + 11 * k} ${my + 5 * k} Q${cx} ${my + 11 * k} ${cx - 11 * k} ${my + 5 * k}Z" fill="${B.moss}" ${st(2)}/><circle cx="${cx - e}" cy="${cy}" r="${6.6 * k}" fill="rgba(255,255,255,.18)" ${st(1.6)}/><circle cx="${cx + e}" cy="${cy}" r="${6.6 * k}" fill="rgba(255,255,255,.18)" ${st(1.6)}/><path d="M${cx - e + 6.6 * k} ${cy} H${cx + e - 6.6 * k}" ${st(1.6)}/>`;
  else if (age >= 8) s += `<path d="M${cx} ${my - 2 * k} Q${cx - 6 * k} ${my - 5 * k} ${cx - 11 * k} ${my + 1 * k} Q${cx - 5 * k} ${my + 2 * k} ${cx} ${my - 2 * k} Q${cx + 5 * k} ${my + 2 * k} ${cx + 11 * k} ${my + 1 * k} Q${cx + 6 * k} ${my - 5 * k} ${cx} ${my - 2 * k}Z" fill="${B.moss}" ${st(1.6)}/>`;
  if (mood === 'sleepy') s += mk(cx + e + 16 * k, cy - 12 * k, 15 * k, INK, 'z') + mk(cx + e + 25 * k, cy - 22 * k, 11 * k, INK, 'z');
  return s;
}

/* ---------------- Crumb: one loaf, ten ages ---------------- */
const DOUGH = { pale: '#F3E3C3', light: '#EBC384', gold: '#DDA04E', crust: '#CC8A3A', dark: '#B87A2E', stale: '#D2C6AE' };
const SPEC = [null, null, null, null, [58, 50, 'light'], [66, 58, 'gold'], [76, 68, 'gold'], [86, 78, 'crust'], [96, 88, 'crust'], [106, 96, 'dark'], [122, 108, 'dark']];
function hat(t, cx, ty, k, c = B.berry) {
  let s = '';
  if (t === 'cap') s = `<path d="M-19 2 L-15 -13 L17 -13 L19 2Z" fill="#fff" ${st(2.4)}/><path d="M-15 -13 L2 -6 L17 -13" fill="none" ${st(1.6)}/>`;
  if (t === 'toque' || t === 'tall') { const e = t === 'tall' ? 9 : 0; s = `<path d="M-14 ${-6 - e} Q-25 ${-10 - e} -21 ${-21 - e} Q-19 ${-31 - e} -7 ${-28 - e} Q0 ${-37 - e} 7 ${-28 - e} Q19 ${-31 - e} 21 ${-21 - e} Q25 ${-10 - e} 14 ${-6 - e}Z" fill="#fff" ${st(2.4)}/><rect x="-15" y="${-8 - e}" width="30" height="${11 + e}" rx="2" fill="#fff" ${st(2.4)}/>`; }
  if (t === 'gold') s = hat('tall', 0, 0, 1) + `<rect x="-15" y="-4" width="30" height="5" fill="${B.gold}" ${st(1.4)}/>` + spark(0, -52, 7, B.gold);
  if (t === 'barista') s = `<path d="M-18 3 Q-18 -16 0 -16 Q18 -16 18 3Z" fill="${INK}" ${st(2.2)}/><path d="M12 2 H30" ${st(5)}/>${bT(0, -3, 6.5, '#fff', 'YEW')}`;
  if (t === 'santa') s = `<path d="M-17 0 Q-10 -30 16 -26 Q24 -20 24 -10 Q14 -16 14 0Z" fill="${B.berry}" ${st(2.4)}/><rect x="-19" y="-4" width="36" height="9" rx="4.5" fill="#fff" ${st(2.2)}/><circle cx="25" cy="-8" r="5" fill="#fff" ${st(2)}/>`;
  if (t === 'beanie') s = `<path d="M-17 0 Q-17 -22 0 -22 Q17 -22 17 0Z" fill="${c}" ${st(2.4)}/><rect x="-19" y="-5" width="38" height="9" rx="4.5" fill="#fff" ${st(2.2)}/><circle cx="0" cy="-25" r="5" fill="#fff" ${st(2)}/>`;
  if (t === 'flower') s = [0, 72, 144, 216, 288].map(a => `<circle cx="${Math.cos(a / 57.3) * 6}" cy="${-8 + Math.sin(a / 57.3) * 6}" r="4.6" fill="#F7B8C4" ${st(1.4)}/>`).join('') + `<circle cx="0" cy="-8" r="3.4" fill="${B.gold}" ${st(1.2)}/>`;
  return `<g transform="translate(${cx} ${ty}) scale(${k})">${s}</g>`;
}
const steam = (x, y) => `<path d="M${x} ${y} q-5 -6 0 -12 q5 -6 0 -12" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M${x} ${y} q-5 -6 0 -12 q5 -6 0 -12" fill="none" stroke="${B.grey}" stroke-width="2" stroke-linecap="round" opacity=".7"/>`;
function yew(p, mood = 'happy', o = {}) {
  let s = ''; const stale = mood === 'sad';
  if (!o.noShadow) s += `<ellipse cx="100" cy="191" rx="${p < 4 ? 34 : SPEC[p][0] * .5 + 8}" ry="5" fill="rgba(0,0,0,.14)"/>`;
  if (p === 1) {
    s += `<rect x="70" y="118" width="60" height="72" rx="10" fill="#E3F0F2" ${st(3.5)}/><path d="M72 158 Q80 150 90 156 Q100 162 110 154 Q120 150 128 158 L128 180 Q128 188 120 188 L80 188 Q72 188 72 180Z" fill="${stale ? DOUGH.stale : DOUGH.pale}" ${st(2)}/>`;
    s += [[82, 150, 3], [118, 146, 2.4], [100, 140, 2]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" ${st(1.4)}/>`).join('') + `<rect x="65" y="110" width="70" height="11" rx="5" fill="${B.kraft}" ${st(3)}/><path d="M78 128 V146" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`;
    return s + yface(100, 172, .92, mood, 1);
  }
  if (p === 2) {
    s += `<path d="M90 188 v5 M110 188 v5" ${st(4)}/><ellipse cx="100" cy="164" rx="30" ry="26" fill="${stale ? DOUGH.stale : DOUGH.pale}" ${st(3.5)}/><path d="M78 154 Q82 144 92 142" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>`;
    s += [[118, 150], [112, 144], [122, 158], [84, 178]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.4" fill="#fff"/>`).join('');
    return s + yface(100, 166, 1.05, mood, 2);
  }
  if (p === 3) {
    s += `<path d="M62 170 Q58 118 100 118 Q142 118 138 170Z" fill="${stale ? DOUGH.stale : DOUGH.pale}" ${st(3.5)}/><path d="M74 140 Q80 128 92 126" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>`;
    s += `<path d="M58 166 H142 Q140 192 100 192 Q60 192 58 166Z" fill="${B.kraft}" ${st(3.5)}/><path d="M64 174 H136 M68 182 H132" stroke="${B.kraftD}" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M124 166 q14 -4 16 12 l-12 4Z" fill="#fff" ${st(2.4)}/>`;
    return s + yface(100, 146, 1.15, mood, 3);
  }
  const [W, Hh, cn] = SPEC[p], by = 183, top = by - Hh, c = stale ? DOUGH.stale : DOUGH[cn], up = o.arms === 'up' || (mood === 'thriving' && !o.orn), hk = W / 66;
  if (p === 10 && !o.quiet) s += `<circle cx="100" cy="${top + Hh * .4}" r="${W * .82}" fill="${B.gold}" opacity=".25"/>`;
  s += `<path d="M${100 - W * .2} ${by - 4} V190 M${100 + W * .2} ${by - 4} V190" ${st(5)}/><ellipse cx="${100 - W * .2 - 2}" cy="191" rx="7" ry="3.5" fill="${INK}"/><ellipse cx="${100 + W * .2 + 2}" cy="191" rx="7" ry="3.5" fill="${INK}"/>`;
  let hands = '';
  for (const d of [-1, 1]) {
    const ay = by - Hh * .4, x1 = 100 + d * W * .46, hold = d > 0 && o.hold, x2 = 100 + d * (W * .5 + 13), y2 = o.orn ? by - 2 : ay + (up || hold ? -14 : 11), pa = `d="M${x1} ${ay} Q${x1 + d * 10} ${ay + 2} ${x2} ${y2}" fill="none" stroke-linecap="round"`;
    s += `<path ${pa} stroke="${INK}" stroke-width="9.5"/><path ${pa} stroke="${c}" stroke-width="4.5"/>`;
    hands += (hold ? it(o.hold, x2 + 4, y2 - 10, 1.15 * Math.max(1, hk * .85)) : '') + `<circle cx="${x2}" cy="${y2}" r="5.5" fill="${c}" ${st(2.4)}/>`;
  }
  s += `<rect x="${100 - W / 2}" y="${top}" width="${W}" height="${Hh}" rx="${W * .44}" ry="${Hh * .44}" fill="${c}" ${st(3.5)}/><path d="M${100 - W * .34} ${top + Hh * .3} Q${100 - W * .3} ${top + Hh * .14} ${100 - W * .14} ${top + Hh * .1}" fill="none" stroke="#fff" stroke-width="${3.5 * hk}" stroke-linecap="round" opacity=".55"/>`;
  s += `<path d="M${100 - W * .3} ${by - 5} Q100 ${by + 1} ${100 + W * .3} ${by - 5}" fill="none" stroke="${DOUGH.pale}" stroke-width="3" stroke-linecap="round" opacity=".6"/>`;
  if (p >= 7) s += `<path d="M${100 + W * .2} ${top + Hh * .16} q${W * .14} ${Hh * .04} ${W * .2} ${Hh * .2}" fill="none" stroke="${DOUGH.pale}" stroke-width="${3 * hk}" stroke-linecap="round"/>` + (p >= 9 ? `<path d="M${100 + W * .12} ${top + Hh * .1} q${W * .14} ${Hh * .02} ${W * .22} ${Hh * .14}" fill="none" stroke="${DOUGH.pale}" stroke-width="${2.6 * hk}" stroke-linecap="round"/>` : '');
  if (stale) s += `<path d="M${100 - W * .4} ${top + Hh * .5} l6 6 l-5 6 l6 7" fill="none" ${st(1.8)}/>`;
  const fk = Math.min(1.7, Math.max(.9, W / 60)), fy = top + Hh * (o.orn ? .4 : .52);
  s += yface(100, fy, fk, mood, p);
  if (o.season === 'summer') s += `<rect x="${100 - 15.5 * fk}" y="${fy - 6 * fk}" width="${13 * fk}" height="${10 * fk}" rx="${4 * fk}" fill="${INK}"/><rect x="${100 + 2.5 * fk}" y="${fy - 6 * fk}" width="${13 * fk}" height="${10 * fk}" rx="${4 * fk}" fill="${INK}"/><path d="M${100 - 3 * fk} ${fy - 2 * fk} h${6 * fk}" ${st(2)}/>`;
  const ht = o.path === 'barista' ? 'barista' : o.path === 'baker' ? 'toque' : o.season === 'xmas' ? 'santa' : o.season === 'winter' || o.season === 'autumn' ? 'beanie' : o.season === 'spring' ? 'flower' : [0, 0, 0, 0, '', 'cap', 'toque', 'toque', 'tall', 'tall', 'gold'][p];
  if (ht) s += hat(ht, 100, top + 5, hk, o.season === 'autumn' ? B.amb : B.berry);
  if (o.orn) { const bw = W + 34, n = Math.min(o.orn.length, Math.floor(bw / 21)); s += `<rect x="${100 - bw / 2}" y="${by - 4}" width="${bw}" height="7" rx="3" fill="${B.woodL}" ${st(2.4)}/>` + o.orn.slice(0, n).map((m, i) => it(m, 100 + (i - (n - 1) / 2) * 21, by - 13, .9)).join(''); }
  s += hands;
  if (mood === 'thriving' && !o.quiet) s += steam(100 - W * .5 - 14, top + 6) + steam(100 + W * .5 + 14, top + 12) + spark(100 + W * .5 + 20, top + Hh * .5, 5);
  if (o.season === 'autumn') s += `<path d="M${100 - W * .5 - 22} ${top + 20} q6 -8 12 0 q-6 7 -12 0Z" fill="${B.berry}" ${st(1.2)}/>`;
  return s;
}

/* ---------------- residents ---------------- */
function semsem(o = {}) { // sparrow
  let s = `<ellipse cx="100" cy="191" rx="34" ry="5" fill="rgba(0,0,0,.14)"/><path d="M84 178 v12 M116 178 v12 M78 190 h12 M110 190 h12" ${st(3)} fill="none"/>`;
  s += `<path d="M132 150 L166 138 L160 160Z" fill="#3A3632" ${st(3.5)}/><ellipse cx="100" cy="142" rx="42" ry="40" fill="#4A443F" ${st(3.5)}/><ellipse cx="100" cy="156" rx="26" ry="22" fill="${B.cream}"/>`;
  s += `<path d="M128 138 Q150 150 132 166 Q118 160 128 138Z" fill="#3A3632" ${st(3)}/><path d="M56 136 L40 142 L56 148Z" fill="${B.amb}" ${st(3)}/>`;
  s += [[-18, -30], [0, -34], [16, -28], [-6, -22], [24, -18]].map(([x, y]) => `<ellipse cx="${100 + x}" cy="${142 + y}" rx="2.2" ry="1.3" fill="${B.cream}"/>`).join('');
  return s + yface(92, 138, 1.25, o.mood || 'happy', 1);
}
function pecan(o = {}) { // squirrel
  let s = `<ellipse cx="100" cy="191" rx="40" ry="5" fill="rgba(0,0,0,.14)"/><path d="M128 186 Q178 180 168 124 Q160 90 128 104 Q150 116 142 146 Q138 166 120 176Z" fill="${B.amb}" ${st(3.5)}/><path d="M140 118 Q156 130 150 156" fill="none" stroke="${B.ambL}" stroke-width="5" stroke-linecap="round"/>`;
  s += `<path d="M72 104 L66 84 L84 96Z M118 104 L126 84 L108 96Z" fill="${B.amb}" ${st(3.5)}/><path d="M66 150 Q62 108 96 106 Q130 108 126 150 Q130 190 96 190 Q62 190 66 150Z" fill="${B.amb}" ${st(3.5)}/><ellipse cx="96" cy="164" rx="18" ry="20" fill="${B.cream}"/>`;
  s += `<ellipse cx="96" cy="160" rx="9" ry="12" fill="${B.woodD}" ${st(2.4)}/><path d="M92 152 v16 M100 152 v16" stroke="${B.wood}" stroke-width="1.6" fill="none"/><circle cx="82" cy="160" r="6" fill="${B.amb}" ${st(2.6)}/><circle cx="110" cy="160" r="6" fill="${B.amb}" ${st(2.6)}/>`;
  return s + yface(96, 128, 1.2, o.mood || 'happy', 1);
}
function nine(o = {}) { // owl
  let s = `<ellipse cx="100" cy="191" rx="38" ry="5" fill="rgba(0,0,0,.14)"/><path d="M62 150 Q56 96 100 96 Q144 96 138 150 Q140 190 100 190 Q60 190 62 150Z" fill="#3B4A6B" ${st(3.5)}/><path d="M66 104 L60 84 L82 98Z M134 104 L140 84 L118 98Z" fill="#3B4A6B" ${st(3.5)}/>`;
  s += `<ellipse cx="100" cy="160" rx="24" ry="24" fill="${B.cream}"/><path d="M88 152 q4 4 8 0 M104 152 q4 4 8 0 M96 164 q4 4 8 0 M86 168 q4 4 8 0 M106 168 q4 4 8 0" stroke="${B.kraftD}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;
  s += `<circle cx="84" cy="124" r="16" fill="#fff" ${st(3)}/><circle cx="116" cy="124" r="16" fill="#fff" ${st(3)}/><circle cx="85" cy="125" r="8" fill="${INK}"/><circle cx="115" cy="125" r="8" fill="${INK}"/><circle cx="88" cy="122" r="2.8" fill="#fff"/><circle cx="118" cy="122" r="2.8" fill="#fff"/><path d="M94 134 L100 144 L106 134Z" fill="${B.amb}" ${st(2.6)}/>`;
  s += `<path d="M84 190 v4 M92 190 v4 M108 190 v4 M116 190 v4" ${st(3)}/>`;
  return s + `<circle cx="150" cy="92" r="15" fill="${B.gold}" ${st(2.6)}/>${bT(150, 98, 15, INK, '9')}`;
}
function cruffin(o = {}) { // snail
  let s = `<ellipse cx="100" cy="191" rx="48" ry="5" fill="rgba(0,0,0,.14)"/><path d="M40 188 Q34 168 52 164 L52 150 Q46 132 58 128 M66 160 Q60 140 74 134" fill="none" ${st(3.5)}/><circle cx="59" cy="126" r="5" fill="${INK}"/><circle cx="76" cy="132" r="5" fill="${INK}"/>`;
  s += `<path d="M40 188 Q30 160 56 158 Q76 158 86 174 L156 174 Q168 176 168 188Z" fill="${B.cream}" ${st(3.5)}/>`;
  s += `<circle cx="116" cy="142" r="40" fill="${B.amb}" ${st(3.5)}/><path d="M116 142 Q126 136 124 148 Q118 160 104 154 Q90 142 102 126 Q120 110 138 126 Q152 146 138 166" fill="none" stroke="${B.ambD}" stroke-width="4" stroke-linecap="round"/><circle cx="96" cy="112" r="3" fill="#8CBF6B"/><circle cx="140" cy="118" r="3" fill="#8CBF6B"/><circle cx="118" cy="104" r="3" fill="#8CBF6B"/>`;
  return s + `<path d="M50 176 q5 5 10 0" fill="none" ${st(2.2)}/><ellipse cx="46" cy="172" rx="3" ry="2" fill="${B.pink}"/>`;
}
const mystery = () => `<ellipse cx="100" cy="191" rx="36" ry="5" fill="rgba(0,0,0,.14)"/><path d="M62 150 Q56 100 100 100 Q144 100 138 150 Q140 190 100 190 Q60 190 62 150Z" fill="#2A2622" ${st(3.5)} stroke-dasharray="7 7"/>${T(100, 164, 54, B.amb, '?')}`;

/* ---------------- data ---------------- */
const PH = [null,
  { n: 'The Starter', lv: '1–5', age: 'Day one', bg: 'sill', ch: 'A spoon of sourdough starter in a jar. Bubbly, tiny.', mo: 'First visit: the starter lands in the wallet', rw: [5, 'A cookie on us'] },
  { n: 'Dough Ball', lv: '6–10', age: 'Week 2', bg: 'sill', ch: 'Out of the jar. Soft, pale, dusted with flour.', mo: 'First knead: 3 visits in 2 weeks', rw: [10, 'Plain Croissant'] },
  { n: 'Proofing', lv: '11–15', age: 'Month 1', bg: 'counter', ch: 'Puffs up in a basket under a tea towel.', mo: 'Naming day: the customer names their loaf', rw: [15, 'Spanish Latte'] },
  { n: 'First Bake', lv: '16–20', age: 'Month 3', bg: 'counter', ch: 'Out of the oven: a small golden bun with arms and legs.', mo: 'First time in the oven at Madinaty', rw: [20, 'Cinnamon Roll'] },
  { n: 'Apprentice', lv: '21–25', age: 'Month 6', bg: 'terrace', ch: 'Deeper gold, a paper cap. Learning the counter.', mo: 'Choose a station: the Oven or the Bar', rw: [25, 'Pistachio Cruffin'] },
  { n: 'Baker', lv: '26–30', age: 'Year 1', bg: 'counter', ch: 'Earns the toque. Now has starter to share.', mo: 'First birthday, and a spoon of starter for a friend', rw: [30, 'V60 pour-over'] },
  { n: 'Head of the Oven', lv: '31–35', age: 'Year 2', bg: 'terrace', ch: 'A proper crust and the first score marks.', mo: 'Semsem the sparrow becomes a regular', rw: [35, 'Kouign Amann'] },
  { n: 'Master Baker', lv: '36–40', age: 'Year 3', bg: 'night', ch: 'Tall toque and a flour moustache.', mo: 'First gathering: bring 3 friends to the table', rw: [40, 'San Sebastian slice'] },
  { n: 'Old Crust', lv: '41–45', age: 'Year 5', bg: 'maadi', ch: 'Darker crust, bushy flour eyebrows.', mo: 'A seat at the counter with the customer’s name', rw: [45, '250 g of Blend 360'] },
  { n: 'The Mother Loaf', lv: '46–50', age: 'Forever', bg: 'party', ch: 'Flour beard, glasses, gold band. Every starter comes from here.', mo: 'Name on the Mother Loaf wall in store', rw: [50, 'Panama Geisha tasting for two'] }];
const MOODN = { thriving: 'Fresh out', happy: 'Warm', hungry: 'Peckish', sad: 'Going stale', sleepy: 'Resting' };
const phaseChar = (i, mood, o) => yew(i, mood, o);

/* ---------------- scenes ---------------- */
const R = (x, y, w, h, f, e = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${e}/>`;
function sceneBg(t, W, H) {
  const fl = H - 14, floor = (c, c2) => R(0, fl, W, 14, c) + R(0, fl, W, 2.5, c2);
  const lights = (y, c = B.gold) => `<path d="M0 ${y} Q64 ${y + 14} 128 ${y} Q192 ${y + 14} 256 ${y}" fill="none" stroke="${INK}" stroke-width="1"/>` + [20, 52, 84, 108, 148, 172, 204, 236].map(x => `<circle cx="${x}" cy="${y + 7}" r="2.8" fill="${c}"/>`).join('');
  const stars = c => [[20, 14], [58, 30], [96, 10], [160, 22], [200, 12], [238, 34], [30, 50], [226, 58]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.2" fill="${c}"/>`).join('');
  const bush = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x - r * .7}" cy="${y + r * .4}" r="${r * .7}" fill="${c}"/><circle cx="${x + r * .7}" cy="${y + r * .4}" r="${r * .7}" fill="${c}"/>`;
  let s = '';
  if (t === 'sill') s = R(0, 0, W, H, '#F1DFC2') + R(14, 10, 84, 62, B.woodD) + R(19, 15, 74, 52, '#BFE0EA') + R(54, 15, 4, 52, B.woodD) + R(19, 39, 74, 4, B.woodD) + `<circle cx="78" cy="28" r="7" fill="#FFE9A8"/>` + R(178, 30, 62, 5, B.woodD) + [186, 204, 222].map(x => `<g transform="translate(${x + 4} 20)">${it('cup', 0, 0, .9)}</g>`).join('') + floor(B.woodL, B.woodD);
  if (t === 'counter') s = R(0, 0, W, H, '#2B2521') + [[12, 30], [12, 56], [176, 30], [176, 56]].map(([x, y]) => R(x, y, 68, 4, B.woodL) + [0, 1, 2].map(i => `<ellipse cx="${x + 12 + i * 22}" cy="${y - 6}" rx="9" ry="6" fill="${i % 2 ? B.amb : B.kraft}" stroke="${INK}" stroke-width="1"/>`).join('')).join('') + [44, 212].map(x => `<path d="M${x} 0 V12" stroke="#000" stroke-width="1.2"/><path d="M${x - 9} 20 Q${x} 6 ${x + 9} 20Z" fill="${B.gold}"/>`).join('') + floor(B.woodL, B.woodD);
  if (t === 'terrace') s = R(0, 0, W, H, B.brick) + R(0, 0, W, H, 'url(#ybrick)') + R(0, 0, W, 18, B.black) + bT(40, 13, 9, '#fff', 'YEW', 'middle', 'letter-spacing="1.5"') + R(176, 30, 66, 50, '#3A2A1E') + R(180, 34, 58, 42, '#F6C873') + R(208, 34, 3, 42, '#3A2A1E') + R(12, 34, 58, 44, '#3A2A1E') + R(16, 38, 50, 36, '#F6C873') + floor('#CFC6B8', '#A39A8C');
  if (t === 'garden') s = R(0, 0, W, H, B.sky) + `<circle cx="216" cy="24" r="12" fill="#FFE9A8"/><path d="M0 ${fl} Q60 ${fl - 34} 128 ${fl - 14} Q200 ${fl - 40} 256 ${fl - 10} V${fl}Z" fill="#A9CFA0"/>` + bush(26, fl - 8, 12, '#7FB078') + bush(232, fl - 8, 10, '#7FB078') + floor('#6E9B5A', '#4F7A45');
  if (t === 'night') s = R(0, 0, W, H, B.night) + stars('#fff') + `<circle cx="222" cy="24" r="12" fill="#FFF2C4"/><circle cx="217" cy="21" r="10" fill="${B.night}"/>` + lights(8) + R(10, 46, 56, 30, B.black, `stroke="${B.gold}" stroke-width="1.5"`) + bT(38, 60, 9, B.gold, 'AFTER 9') + bT(38, 71, 8, '#fff', '50% OFF') + floor('#2A3346', '#111827');
  if (t === 'maadi') s = R(0, 0, W, H, '#DCEAD3') + bush(30, 44, 26, '#6E9B5A') + bush(226, 40, 28, '#5C8A5F') + R(26, 60, 7, fl - 60, B.woodD) + R(223, 60, 7, fl - 60, B.woodD) + R(52, 50, 40, fl - 50, '#F1E7D6') + R(60, 60, 9, 12, '#7FA6B5') + R(76, 60, 9, 12, '#7FA6B5') + R(166, 56, 34, fl - 56, '#E8D8BE') + R(176, 66, 9, 12, '#7FA6B5') + floor('#BFB8A6', '#8F887A');
  if (t === 'zayed') s = R(0, 0, W, H, '#F6CF95') + R(0, 0, W, 40, '#F9E3BE') + `<circle cx="40" cy="46" r="15" fill="#F2A65A"/>` + R(8, 58, 34, fl - 58, '#FBF7F0') + R(46, 44, 26, fl - 44, '#E9DDC8') + R(186, 40, 30, fl - 40, '#FBF7F0') + R(220, 56, 30, fl - 56, '#E9DDC8') + [14, 26, 52, 192, 204, 226].map(x => R(x, 66, 6, 8, '#9FB7C4') + R(x, 80, 6, 8, '#9FB7C4')).join('') + floor('#D9C9AE', '#A9997E');
  if (t === 'ramadan') s = R(0, 0, W, H, '#2B1F4A') + stars(B.gold) + `<circle cx="214" cy="26" r="13" fill="${B.gold}"/><circle cx="208" cy="22" r="11" fill="#2B1F4A"/>` + lights(6, '#F7B8C4') + it('lantern', 30, 40, 1.5) + it('lantern', 60, 30, 1.1) + it('lantern', 228, 62, 1.3) + floor('#1B1430', '#3C2D66');
  if (t === 'xmas') s = R(0, 0, W, H, '#1E3626') + [[18, 20], [46, 44], [70, 14], [190, 30], [214, 12], [240, 46], [28, 70], [232, 76], [176, 60]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="#fff"/>`).join('') + lights(6, B.berry) + floor('#fff', '#DCE6EA');
  if (t === 'party') s = R(0, 0, W, H, B.ambL) + `<path d="M0 6 Q128 26 256 6" fill="none" stroke="${INK}" stroke-width="1"/>` + [12, 40, 68, 96, 160, 188, 216, 244].map((x, i) => `<path d="M${x - 7} ${8 + (1 - Math.pow((x - 128) / 128, 2)) * 10} h14 l-7 13Z" fill="${[B.berry, B.grn, B.black, B.amb][i % 4]}"/>`).join('') + [[22, 50], [46, 70], [70, 44], [196, 48], [220, 72], [238, 44]].map(([x, y], i) => R(x, y, 5, 3, [B.berry, B.grn, '#fff'][i % 3], `transform="rotate(${i * 40} ${x} ${y})"`)).join('') + floor(B.woodL, B.woodD);
  if (t === 'autumn') s = R(0, 0, W, H, '#F4D6A8') + [[24, 26], [52, 56], [78, 20], [186, 40], [214, 18], [238, 62], [30, 78]].map(([x, y], i) => `<path d="M${x} ${y} q5 -7 10 0 q-5 6 -10 0Z" fill="${i % 2 ? '#D9822B' : B.berry}" transform="rotate(${i * 50} ${x} ${y})"/>`).join('') + floor('#B9793E', '#8A5527');
  if (t === 'grove') s = R(0, 0, W, H, B.sky) + `<path d="M0 ${fl} Q128 ${fl - 30} 256 ${fl} Z" fill="#A9CFA0"/>` + [[22, .9], [50, .6], [76, .45], [184, .5], [208, .7], [236, .95]].map(([x, k]) => R(x - 2 * k, fl - 26 * k, 4 * k, 26 * k, B.woodD) + bush(x, fl - 34 * k, 12 * k, B.grnL)).join('') + floor('#6E9B5A', '#4F7A45');
  if (t === 'office') s = R(0, 0, W, H, '#E9E4DC') + R(150, 14, 92, 48, '#fff', `stroke="${INK}" stroke-width="1.2"`) + bT(196, 34, 8, INK, 'TEAM BREAKFAST') + bT(196, 48, 7, B.ambD, '10:00 · FLOOR 3') + [[14, fl - 26, 46], [22, fl - 48, 34]].map(([x, y, w]) => R(x, y, w, 24, B.kraft, `stroke="${INK}" stroke-width="1.5"`) + R(x + w / 2 - 7, y + 8, 14, 7, INK)).join('') + floor('#CFC6B8', '#A39A8C');
  return s;
}
function xpBar(W, H, xp) { let s = `<rect x="0" y="${H - 9}" width="${W}" height="9" fill="rgba(0,0,0,.6)"/>`; for (let i = 0; i < 20; i++) s += `<rect x="${3 + i * 12.6}" y="${H - 7}" width="10.4" height="5" fill="${i < Math.round(xp * 20) ? B.amb : 'rgba(255,255,255,.28)'}"/>`; return s; }
function bScene(char, type, o = {}) {
  const W = 256, H = o.h || 112, fl = H - 14, k = o.k || .5;
  let s = `<defs><filter id="yglow" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="1.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>` + sceneBg(type, W, H) + (o.back ? o.back(fl, k) : '');
  s += place(char, 128 + (o.dx || 0), k, fl) + (o.front ? o.front(fl, k) : '');
  if (o.xp !== undefined) s += xpBar(W, H, o.xp);
  return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%">${s}</svg>`;
}
const phaseScene = (i, mood = 'happy', o = {}) => bScene(yew(i, mood, o.co || {}), PH[i].bg, { k: i < 4 ? .62 : .5, ...o });

const IC = `<svg viewBox="0 0 80 80"><rect width="80" height="80" fill="#fff"/>${twig(40, 22, 1.3, INK)}${bT(40, 71, 13, INK, 'YEW', 'middle', 'letter-spacing="2"')}</svg>`;

/* ---------------- Stampet wrapper (generated from the proposal) ---------------- */
{
  const CFG = {"char": "Crumb", "treat": "🥐", "color": "#141210", "color2": "#141210", "fonts": [{"family": "DMSerif", "weight": 400, "url": "/brands/yew/fonts/dmserif400.woff2", "fmt": "woff2"}, {"family": "Caveat", "weight": 600, "url": "/brands/yew/fonts/caveat600.woff2", "fmt": "woff2"}, {"family": "Caveat", "weight": 700, "url": "/brands/yew/fonts/caveat700.woff2", "fmt": "woff2"}, {"family": "Montserrat", "weight": 400, "url": "/brands/yew/fonts/montserrat400.woff2", "fmt": "woff2"}, {"family": "Montserrat", "weight": 500, "url": "/brands/yew/fonts/montserrat500.woff2", "fmt": "woff2"}, {"family": "Montserrat", "weight": 600, "url": "/brands/yew/fonts/montserrat600.woff2", "fmt": "woff2"}, {"family": "Montserrat", "weight": 700, "url": "/brands/yew/fonts/montserrat700.woff2", "fmt": "woff2"}, {"family": "Montserrat", "weight": 800, "url": "/brands/yew/fonts/montserrat800.woff2", "fmt": "woff2"}, {"family": "Montserrat", "weight": 900, "url": "/brands/yew/fonts/montserrat900.woff2", "fmt": "woff2"}], "extraBgs": [], "bgNames": {}, "defs": "BDEFS", "acc": null, "lines": ["Hi hi!", "Tap me again!", "One more visit and I level up 👀", "Don’t forget about me!", "Wheee!", "Best customer ever.", "I was literally just thinking about you."]};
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

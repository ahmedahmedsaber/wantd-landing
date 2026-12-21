/* Crepe 2000 · Kreebo. Character module for Stampet (window.ST_CHAR), made from the proposal. Demo, not affiliated. */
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
   CREPE 2000 · Kreebo the crepe · Wallet Pet proposal
   ===================================================================== */
document.body.className = 'cr';
const INK = '#1F2F5E';
const C = { navy: '#27417F', navyD: '#1B2E5C', aqua: '#6CC4CC', aquaL: '#9FD8DD', aquaD: '#3E9AA6', pink: '#E3A9B0', pinkD: '#C9727F', pinkL: '#F4D3D7', mint: '#B0DFB0', mintD: '#6FB57A', org: '#F26A3D', orgD: '#C9481F', yel: '#F2B705', yelL: '#FFD95A', cream: '#F4EBD6', paper: '#FBF3E6', crepe: '#F2C46B', crepeD: '#C98A3C', crepeL: '#FBE0A0', choc: '#5A3420', red: '#E0403A', green: '#7CB342', greenD: '#4E8A2A', chrome: '#C9D3DE', chromeD: '#8C9AAB', gold: '#FFC21A', goldD: '#C98E00', night: '#141B3A', purple: '#5B3F91' };
const SENDER = '[Your name / studio]';
const place = (g, x, k, fl) => `<g transform="translate(${x - 100 * k} ${fl + 3 - 192 * k}) scale(${k})">${g}</g>`;
const scG = (s, sc) => `<g transform="translate(100 192) scale(${sc}) translate(-100 -192)">${s}</g>`;
let INKC = INK;
const st = (w = 3.2) => INKC === 'none' ? '' : `stroke="${INKC}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const LN = () => INKC === 'none' ? C.navy : INKC;

const CDEFS = `<svg width="0" height="0" style="position:absolute"><defs>
<filter id="kclay" x="-25%" y="-25%" width="150%" height="150%"><feGaussianBlur in="SourceAlpha" stdDeviation="5" result="b"/><feSpecularLighting in="b" surfaceScale="6" specularConstant=".8" specularExponent="20" lighting-color="#fff" result="sp"><fePointLight x="40" y="-40" z="170"/></feSpecularLighting><feComposite in="sp" in2="SourceAlpha" operator="in" result="sp2"/><feDiffuseLighting in="b" surfaceScale="5" diffuseConstant="1.15" lighting-color="#fff" result="df"><feDistantLight azimuth="225" elevation="50"/></feDiffuseLighting><feComposite in="SourceGraphic" in2="df" operator="arithmetic" k1="1" k2="0" k3="0" k4="0" result="lit"/><feComposite in="lit" in2="sp2" operator="arithmetic" k1="0" k2="1" k3=".5" k4="0" result="out"/><feComposite in="out" in2="SourceAlpha" operator="in"/></filter>
<filter id="cstack" x="-30%" y="-30%" width="170%" height="170%">
 <feFlood flood-color="${C.aquaD}"/><feComposite in2="SourceAlpha" operator="in" result="a"/><feOffset in="a" dx="16" dy="14" result="a2"/>
 <feFlood flood-color="${C.pink}"/><feComposite in2="SourceAlpha" operator="in" result="b"/><feOffset in="b" dx="11" dy="10" result="b2"/>
 <feFlood flood-color="${C.org}"/><feComposite in2="SourceAlpha" operator="in" result="c"/><feOffset in="c" dx="6" dy="5" result="c2"/>
 <feMerge><feMergeNode in="a2"/><feMergeNode in="b2"/><feMergeNode in="c2"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="cneon" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<pattern id="cdots" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="3.5" cy="3.5" r="1.6" fill="${INK}" opacity=".2"/></pattern>
<pattern id="cdotsW" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="9" cy="9" r="2.4" fill="#fff" opacity=".28"/></pattern>
<pattern id="cscan" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="1.6" fill="#000" opacity=".22"/></pattern>
</defs></svg>`;

/* ---------------- bits ---------------- */
const spark = (x, y, r, c = C.yel) => `<path d="M${x} ${y - r} L${x + r * .25} ${y - r * .25} L${x + r} ${y} L${x + r * .25} ${y + r * .25} L${x} ${y + r} L${x - r * .25} ${y + r * .25} L${x - r} ${y} L${x - r * .25} ${y - r * .25}Z" fill="${c}" ${st(1.4)}/>`;
const hrt = (x, y, r, c = C.pink) => `<path d="M${x} ${y + r * .9} C${x - r * 1.6} ${y - r * .2} ${x - r * .8} ${y - r * 1.4} ${x} ${y - r * .45} C${x + r * .8} ${y - r * 1.4} ${x + r * 1.6} ${y - r * .2} ${x} ${y + r * .9}Z" fill="${c}" ${st(1.4)}/>`;
const flame = (x, y, h, w, c, extra = '') => `<path d="M${x} ${y} C${x - w} ${y - h * .3} ${x - w * .5} ${y - h * .7} ${x - w * .1} ${y - h} C${x} ${y - h * .7} ${x + w * .35} ${y - h * .62} ${x + w * .3} ${y - h * .85} C${x + w} ${y - h * .5} ${x + w * .9} ${y - h * .15} ${x} ${y}Z" fill="${c}" ${extra}/>`;
const steam = (x, y, c = '#fff') => `<path d="M${x} ${y} q-6 -8 0 -16 q6 -8 0 -16" stroke="${c}" stroke-width="3.4" fill="none" stroke-linecap="round" opacity=".9"/>`;
const bT = (x, y, size, c = INK, t = 'CREPE', anchor = 'middle', extra = '') => `<text x="${x}" y="${y}" font-family="Bowlby" font-size="${size}" fill="${c}" text-anchor="${anchor}" ${extra}>${t}</text>`;
/* the Arabic wordmark, approximated with stacked retro shadows */
const logoW = (x, y, size, o = {}) => { const d = size * .045; const sh = o.flat ? [] : [[C.aquaD, 4], [C.pink, 3], [C.org, 2], [C.navy, 1]]; return `<g font-family="Lalezar" font-size="${size}" text-anchor="middle">${sh.map(([c, i]) => `<text x="${x + d * i}" y="${y + d * i}" fill="${c}" stroke="${c}" stroke-width="${size * .07}" stroke-linejoin="round">كريب</text>`).join('')}<text x="${x}" y="${y}" fill="${o.fill || C.cream}" stroke="${o.stroke || C.navy}" stroke-width="${size * .07}" stroke-linejoin="round" paint-order="stroke">كريب</text></g>`; };

/* faces */
function cface(cx, cy, mood = 'happy', k = 1, o = {}) {
  const ex = (o.ex || 15) * k; let s = '';
  const eye = (x) => `<ellipse cx="${x}" cy="${cy}" rx="${6.6 * k}" ry="${7.8 * k}" fill="#fff" stroke="${INK}" stroke-width="${2.2 * k}"/><circle cx="${x + 1.2 * k}" cy="${cy + 1.4 * k}" r="${4.2 * k}" fill="${INK}"/><circle cx="${x + 2.6 * k}" cy="${cy - .8 * k}" r="${1.6 * k}" fill="#fff"/>`;
  if (mood !== 'sleepy' && mood !== 'sad') s += `<ellipse cx="${cx - ex - 6 * k}" cy="${cy + 11 * k}" rx="${5.4 * k}" ry="${3.2 * k}" fill="${C.pinkD}" opacity=".55"/><ellipse cx="${cx + ex + 6 * k}" cy="${cy + 11 * k}" rx="${5.4 * k}" ry="${3.2 * k}" fill="${C.pinkD}" opacity=".55"/>`;
  if (mood === 'sleepy') { // cold
    s += `<path d="M${cx - ex - 6 * k} ${cy} Q${cx - ex} ${cy + 4 * k} ${cx - ex + 6 * k} ${cy} M${cx + ex - 6 * k} ${cy} Q${cx + ex} ${cy + 4 * k} ${cx + ex + 6 * k} ${cy}" stroke="${INK}" stroke-width="${2.8 * k}" fill="none" stroke-linecap="round"/><ellipse cx="${cx - ex - 6 * k}" cy="${cy + 11 * k}" rx="${5.4 * k}" ry="${3.2 * k}" fill="#8EC5F0" opacity=".8"/><ellipse cx="${cx + ex + 6 * k}" cy="${cy + 11 * k}" rx="${5.4 * k}" ry="${3.2 * k}" fill="#8EC5F0" opacity=".8"/>`;
    s += `<path d="M${cx - 7 * k} ${cy + 12 * k} l${3.5 * k} ${-3 * k} l${3.5 * k} ${3 * k} l${3.5 * k} ${-3 * k} l${3.5 * k} ${3 * k}" stroke="${INK}" stroke-width="${2.4 * k}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    return s;
  }
  if (mood === 'okay') return s + `<path d="M${cx - ex - 7 * k} ${cy - 1 * k} L${cx - ex + 7 * k} ${cy - 1 * k} M${cx + ex - 7 * k} ${cy - 1 * k} L${cx + ex + 7 * k} ${cy - 1 * k}" stroke="${INK}" stroke-width="${2.6 * k}" stroke-linecap="round"/><path d="M${cx - ex - 5 * k} ${cy + 1 * k} Q${cx - ex} ${cy + 7 * k} ${cx - ex + 5 * k} ${cy + 1 * k}Z M${cx + ex - 5 * k} ${cy + 1 * k} Q${cx + ex} ${cy + 7 * k} ${cx + ex + 5 * k} ${cy + 1 * k}Z" fill="${INK}"/><path d="M${cx - 5 * k} ${cy + 13 * k} L${cx + 5 * k} ${cy + 13 * k}" stroke="${INK}" stroke-width="${2.6 * k}" stroke-linecap="round"/>`;
  s += eye(cx - ex) + eye(cx + ex);
  if (o.lashes) s += `<path d="M${cx - ex - 6 * k} ${cy - 6 * k} l${-4 * k} ${-3 * k} M${cx - ex - 3 * k} ${cy - 8 * k} l${-2 * k} ${-4 * k} M${cx + ex + 6 * k} ${cy - 6 * k} l${4 * k} ${-3 * k} M${cx + ex + 3 * k} ${cy - 8 * k} l${2 * k} ${-4 * k}" stroke="${INK}" stroke-width="${2 * k}" stroke-linecap="round"/>`;
  if (mood === 'thriving') s += `<path d="M${cx - 9 * k} ${cy + 10 * k} L${cx + 9 * k} ${cy + 10 * k} Q${cx + 8 * k} ${cy + 22 * k} ${cx} ${cy + 22 * k} Q${cx - 8 * k} ${cy + 22 * k} ${cx - 9 * k} ${cy + 10 * k}Z" fill="${INK}"/><path d="M${cx - 5 * k} ${cy + 19 * k} Q${cx} ${cy + 14 * k} ${cx + 5 * k} ${cy + 19 * k}" fill="#F0606E"/>`;
  else if (mood === 'happy') s += `<path d="M${cx - 7 * k} ${cy + 11 * k} Q${cx} ${cy + 18 * k} ${cx + 7 * k} ${cy + 11 * k}" stroke="${INK}" stroke-width="${2.8 * k}" fill="none" stroke-linecap="round"/>`;
  else if (mood === 'sad') s += `<path d="M${cx - 7 * k} ${cy + 17 * k} Q${cx} ${cy + 10 * k} ${cx + 7 * k} ${cy + 17 * k}" stroke="${INK}" stroke-width="${2.8 * k}" fill="none" stroke-linecap="round"/><path d="M${cx - ex - 10 * k} ${cy - 9 * k} L${cx - ex + 4 * k} ${cy - 12 * k} M${cx + ex + 10 * k} ${cy - 9 * k} L${cx + ex - 4 * k} ${cy - 12 * k}" stroke="${INK}" stroke-width="${2.6 * k}" stroke-linecap="round"/><path d="M${cx - ex - 4 * k} ${cy + 8 * k} q${-2 * k} ${6 * k} 0 ${8 * k} q${2 * k} ${-2 * k} 0 ${-8 * k}Z" fill="#8EC5F0"/>`;
  return s;
}
const sneakers = (xl, xr, y, c = '#fff', s2 = C.aqua) => [xl, xr].map(x => `<path d="M${x} ${y - 12} L${x} ${y - 6}" stroke="${LN()}" stroke-width="4" stroke-linecap="round"/><path d="M${x - 12} ${y + 2} Q${x - 13} ${y - 9} ${x - 3} ${y - 9} L${x + 4} ${y - 9} Q${x + 15} ${y - 5} ${x + 15} ${y + 2}Z" fill="${c}" ${st(2.4)}/><path d="M${x - 13} ${y + 1} L${x + 15} ${y + 1}" stroke="${s2}" stroke-width="3"/><path d="M${x - 4} ${y - 6} L${x + 6} ${y - 2}" stroke="${s2}" stroke-width="2.4"/>`).join('');
const tinyLegs = (xl, xr, y) => [xl, xr].map(x => `<path d="M${x} ${y - 10} L${x} ${y}" stroke="${LN()}" stroke-width="4" stroke-linecap="round"/><ellipse cx="${x + 2}" cy="${y}" rx="7" ry="4" fill="#fff" ${st(2)}/>`).join('');
const arm = (x1, y1, x2, y2, cx, cy) => `<path d="M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}" stroke="${LN()}" stroke-width="4.2" fill="none" stroke-linecap="round"/><circle cx="${x2}" cy="${y2}" r="6.4" fill="#fff" ${st(2.2)}/>`;

/* gadgets & props */
function flipPhone(x, y, k = 1, c = C.chrome, open = true, rot = 0) {
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${k})">${open ? `<rect x="-11" y="-38" width="22" height="30" rx="5" fill="${c}" stroke="${INK}" stroke-width="2.2"/><rect x="-7" y="-33" width="14" height="16" rx="1.5" fill="${C.aquaL}" stroke="${INK}" stroke-width="1.2"/><rect x="-4" y="-29" width="8" height="2" fill="${C.navy}"/><rect x="-4" y="-25" width="5" height="2" fill="${C.navy}"/>` : ''}<rect x="-11" y="-9" width="22" height="32" rx="5" fill="${c}" stroke="${INK}" stroke-width="2.2"/>${[0, 1, 2, 3].map(r => [-1, 0, 1].map(cc => `<rect x="${cc * 6 - 2.4}" y="${-3 + r * 6}" width="4.8" height="3.4" rx="1" fill="#fff" stroke="${INK}" stroke-width=".7"/>`).join('')).join('')}</g>`;
}
const cd = (x, y, r = 16) => `<g transform="translate(${x} ${y})"><circle r="${r}" fill="#E7EDF3" stroke="${INK}" stroke-width="2.2"/><path d="M${-r * .7} ${-r * .3} A${r * .76} ${r * .76} 0 0 1 ${r * .3} ${-r * .7}" stroke="${C.pink}" stroke-width="${r * .22}" fill="none"/><path d="M${r * .7} ${r * .3} A${r * .76} ${r * .76} 0 0 1 ${-r * .3} ${r * .7}" stroke="${C.aqua}" stroke-width="${r * .22}" fill="none"/><path d="M${r * .5} ${-r * .55} A${r * .76} ${r * .76} 0 0 1 ${r * .74} ${-r * .1}" stroke="${C.yel}" stroke-width="${r * .22}" fill="none"/><circle r="${r * .28}" fill="#fff" stroke="${INK}" stroke-width="1.6"/></g>`;
const octBox = (x, y, w = 40, c = C.aqua, minis = true, label = true) => { const h = w * .62, q = w * .22; return `<g transform="translate(${x} ${y})">${minis ? [-.28, 0, .28].map((dx, i) => `<rect x="${dx * w - w * .12}" y="${-h / 2 - w * .26}" width="${w * .24}" height="${w * .36}" rx="${w * .1}" fill="${C.crepe}" stroke="${INK}" stroke-width="1.6" transform="rotate(${(i - 1) * 12} ${dx * w} ${-h / 2})"/>`).join('') : ''}<path d="M${-w / 2 + q} ${-h / 2} L${w / 2 - q} ${-h / 2} L${w / 2} ${-h / 2 + q} L${w / 2} ${h / 2 - q} L${w / 2 - q} ${h / 2} L${-w / 2 + q} ${h / 2} L${-w / 2} ${h / 2 - q} L${-w / 2} ${-h / 2 + q}Z" fill="${c}" stroke="${INK}" stroke-width="2.2"/>${label ? '' : '<!--'}<text x="0" y="${w * .09}" font-family="Lalezar" font-size="${w * .26}" fill="#fff" text-anchor="middle">كريب</text>${label ? '' : '-->'}</g>`; };
const tv = (x, y, w = 60, screen = 'bars') => { const h = w * .78; return `<g transform="translate(${x} ${y})"><rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" rx="${w * .1}" fill="#8A6A4A" stroke="${INK}" stroke-width="1.8"/><rect x="${-w / 2 + w * .08}" y="${-h + w * .08}" width="${w * .66}" height="${h - w * .16}" rx="${w * .08}" fill="#222"/>${screen === 'bars' ? ['#fff', C.yel, C.aqua, C.mint, C.pink, C.red, C.navy].map((c, i) => `<rect x="${-w / 2 + w * .12 + i * w * .083}" y="${-h + w * .12}" width="${w * .083}" height="${h - w * .24}" fill="${c}"/>`).join('') : `<rect x="${-w / 2 + w * .12}" y="${-h + w * .12}" width="${w * .58}" height="${h - w * .24}" fill="${C.aquaL}"/>`}<circle cx="${w / 2 - w * .12}" cy="${-h + w * .2}" r="${w * .045}" fill="${C.yel}"/><circle cx="${w / 2 - w * .12}" cy="${-h + w * .36}" r="${w * .045}" fill="${C.yel}"/><path d="M${-w * .15} ${-h} L${-w * .3} ${-h - w * .25} M${w * .1} ${-h} L${w * .25} ${-h - w * .28}" stroke="${INK}" stroke-width="1.6"/></g>`; };

const HOLD = {
  phone: flipPhone(170, 132, .9, C.chrome, true, 14),
  chilli: `<g transform="translate(170 116) rotate(20)"><path d="M0 -18 C10 -16 12 0 6 14 C2 22 -4 22 -6 14 C-10 0 -10 -14 0 -18Z" fill="${C.red}" ${st(2.4)}/><path d="M0 -18 Q2 -26 8 -28" stroke="${C.greenD}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M-3 -10 Q-5 0 -2 8" stroke="#fff" stroke-width="2" opacity=".5" fill="none"/></g>`,
  cd: cd(172, 116, 17),
  box: octBox(170, 122, 44),
  mic: `<g transform="translate(168 118) rotate(18)"><rect x="-4" y="0" width="8" height="30" rx="3" fill="#333" ${st(2)}/><circle cx="0" cy="-6" r="10" fill="${C.chrome}" ${st(2.4)}/><path d="M-7 -10 L7 -10 M-8 -5 L8 -5 M-6 0 L6 0" stroke="${C.chromeD}" stroke-width="1.4"/></g>`,
  trophy: `<g transform="translate(170 116)"><path d="M-14 -20 L14 -20 L11 6 L-11 6Z" fill="${C.gold}" ${st(2.4)}/><path d="M-18 -16 Q-26 -8 -14 -2 M18 -16 Q26 -8 14 -2" stroke="${INK}" stroke-width="2.4" fill="none"/><rect x="-6" y="6" width="12" height="8" fill="${C.goldD}" ${st(2)}/><rect x="-12" y="14" width="24" height="6" rx="2" fill="${C.goldD}" ${st(2)}/>${bT(0, -4, 7.5, INK, '2000')}</g>`,
  remote: `<g transform="translate(170 120) rotate(18)"><rect x="-7" y="-20" width="14" height="40" rx="4" fill="#3A3A44" ${st(2.2)}/><circle cy="-12" r="3" fill="${C.red}"/>${[-4, 2, 8].map(y => `<rect x="-4" y="${y}" width="3" height="3" fill="#ccc"/><rect x="1" y="${y}" width="3" height="3" fill="#ccc"/>`).join('')}</g>`,
  fanous: `<g transform="translate(174 120)"><path d="M0 -26 L0 -18" stroke="${INK}" stroke-width="2.4"/><path d="M-10 -18 L10 -18 L13 -8 L9 12 L-9 12 L-13 -8Z" fill="${C.yel}" ${st(2.4)}/><path d="M-6 -10 L6 -10 L5 6 L-5 6Z" fill="#FFF3B0"/></g>`,
  icecream: `<g transform="translate(170 122)"><path d="M-9 -4 L9 -4 L0 20Z" fill="${C.crepeL}" ${st(2.2)}/><circle cy="-10" r="10" fill="${C.pink}" ${st(2.2)}/><circle cx="-3" cy="-13" r="2.4" fill="#fff" opacity=".7"/></g>`,
  book: `<g transform="translate(170 124) rotate(10)"><rect x="-14" y="-18" width="28" height="36" rx="2" fill="${C.org}" ${st(2.2)}/><rect x="-10" y="-12" width="20" height="8" fill="#fff"/></g>`,
  firework: `<g transform="translate(172 112)"><path d="M0 18 L0 -6" stroke="${INK}" stroke-width="2.4"/>${spark(0, -14, 12, C.yel)}</g>`
};
const KACC = {
  frosted: () => `<path d="M62 64 L58 40 L74 54 L76 28 L90 48 L100 22 L110 48 L124 28 L126 54 L142 40 L138 64 Q100 50 62 64Z" fill="#6B4425" ${st(2.6)}/><path d="M58 40 L63 47 M76 28 L77 38 M100 22 L102 34 M124 28 L122 38 M142 40 L137 47" stroke="${C.yelL}" stroke-width="6" stroke-linecap="round"/>`,
  bandana: (c = C.red) => `<path d="M56 62 Q100 38 144 62 L142 74 Q100 52 58 74Z" fill="${c}" ${st(2.4)}/>${[66, 82, 100, 118, 134].map((x, i) => `<circle cx="${x}" cy="${60 - Math.sin((i + .5) / 5 * Math.PI) * 9}" r="1.8" fill="#fff"/>`).join('')}<path d="M144 66 L164 58 L160 72Z M144 68 L160 80 L148 80Z" fill="${c}" ${st(2.2)}/>`,
  headphones: () => `<path d="M52 92 Q48 34 100 32 Q152 34 148 92" stroke="${C.chromeD}" stroke-width="7" fill="none"/><path d="M52 92 Q48 34 100 32 Q152 34 148 92" stroke="${INK}" stroke-width="1.6" fill="none"/><rect x="40" y="78" width="18" height="30" rx="8" fill="${C.pink}" ${st(2.6)}/><rect x="142" y="78" width="18" height="30" rx="8" fill="${C.pink}" ${st(2.6)}/>`,
  capB: (c = C.navy) => `<path d="M60 64 Q62 32 100 32 Q138 32 140 64Z" fill="${c}" ${st(2.6)}/><path d="M60 62 L34 56 Q38 48 62 52" fill="${c}" ${st(2.4)}/><circle cx="100" cy="34" r="3" fill="${C.aqua}"/>${bT(104, 56, 9, '#fff', '2K')}`,
  visor: (c = C.aqua) => `<path d="M58 60 Q100 46 142 60 L142 66 Q100 54 58 66Z" fill="${c}" ${st(2.4)}/><path d="M66 64 Q100 58 134 64 L146 78 Q100 66 54 78Z" fill="${C.org}" opacity=".9" ${st(2.2)}/>`,
  shades: () => `<g transform="translate(100 82)"><path d="M-40 -8 L-6 -8 L-8 6 Q-24 10 -38 4Z" fill="#141414" ${st(2.4)}/><path d="M40 -8 L6 -8 L8 6 Q24 10 38 4Z" fill="#141414" ${st(2.4)}/><path d="M-6 -6 L6 -6" stroke="${INK}" stroke-width="3"/><path d="M-32 -3 L-22 -3 M24 -3 L32 -3" stroke="${C.aqua}" stroke-width="2.4"/></g>`,
  g2000: () => `<g transform="translate(100 84)"><circle cx="-17" cy="-2" r="13" fill="#1A1A2A" stroke="${C.gold}" stroke-width="4"/><circle cx="17" cy="-2" r="13" fill="#1A1A2A" stroke="${C.gold}" stroke-width="4"/><circle cx="-21" cy="-6" r="3.4" fill="#fff" opacity=".7"/><circle cx="13" cy="-6" r="3.4" fill="#fff" opacity=".7"/><path d="M-4 -2 L4 -2" stroke="${C.gold}" stroke-width="3"/><text x="-38" y="6" font-family="Bowlby" font-size="20" fill="${C.gold}" stroke="${INK}" stroke-width="2" text-anchor="middle" paint-order="stroke">2</text><text x="38" y="6" font-family="Bowlby" font-size="20" fill="${C.gold}" stroke="${INK}" stroke-width="2" text-anchor="middle" paint-order="stroke">0</text></g>`,
  crown: () => `<path d="M74 52 L76 22 L88 36 L100 14 L112 36 L124 22 L126 52Z" fill="${C.gold}" ${st(2.6)}/>${[[88, 44, C.pink], [100, 40, C.aqua], [112, 44, C.pink]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="3.4" fill="${c}" ${st(1.4)}/>`).join('')}`,
  beanie: (c = C.org) => `<path d="M60 64 Q60 26 100 26 Q140 26 140 64Z" fill="${c}" ${st(2.8)}/><rect x="56" y="56" width="88" height="13" rx="5" fill="${C.orgD}" ${st(2.6)}/><circle cx="100" cy="24" r="9" fill="#fff" ${st(2.4)}/>`,
  sunhat: () => `<ellipse cx="100" cy="52" rx="62" ry="11" fill="#F6DB8A" ${st(2.6)}/><path d="M70 50 Q70 24 100 24 Q130 24 130 50Z" fill="#F6DB8A" ${st(2.6)}/><path d="M71 44 L129 44" stroke="${C.aqua}" stroke-width="6"/>`,
  scarf: (c = C.org) => `<path d="M48 110 Q100 126 152 110 L152 122 Q100 138 48 122Z" fill="${c}" ${st(2.6)}/><path d="M126 124 L132 150 L118 150 L114 126" fill="${c}" ${st(2.6)}/><path d="M58 117 L142 117" stroke="#fff" stroke-width="2.4" stroke-dasharray="6 6"/>`,
  bow: () => `<g transform="translate(132 50) rotate(20)"><path d="M0 0 L-15 -10 L-15 10Z M0 0 L15 -10 L15 10Z" fill="${C.pinkD}" ${st(2.4)}/><circle r="4.5" fill="${C.pinkD}" ${st(2)}/>${[[-9, -2], [9, 2], [-8, 4]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.4" fill="#fff"/>`).join('')}</g>`,
  party: () => `<path d="M100 8 L84 52 L116 52Z" fill="${C.pink}" ${st(2.4)}/><path d="M90 36 L110 36 M94 24 L106 24" stroke="${C.yel}" stroke-width="3"/><circle cx="100" cy="8" r="5" fill="${C.yel}" ${st(1.6)}/>`,
  backpack: () => `<path d="M52 120 L46 124 L44 160 L52 164" fill="${C.org}" ${st(2.4)}/><path d="M60 114 L74 150 M140 114 L126 150" stroke="${C.orgD}" stroke-width="5"/>`
};
const FILL = {
  plain: `<path d="M60 112 Q70 102 80 110 Q90 100 100 110 Q110 100 120 110 Q130 102 140 112 L140 116 L60 116Z" fill="${C.yelL}" ${st(2)}/>`,
  crispy: [[66, 104], [84, 100], [104, 102], [124, 100]].map(([x, y], i) => `<rect x="${x}" y="${y}" width="17" height="14" rx="6" fill="${['#D9902E', '#C77A22', '#E3A048', '#C77A22'][i]}" ${st(1.8)} transform="rotate(${(i - 1.5) * 10} ${x + 8} ${y + 7})"/>`).join('') + `<path d="M58 112 Q66 104 74 112 Q82 104 90 112 Q98 104 106 112 Q114 104 122 112 Q130 104 142 112 L142 116 L58 116Z" fill="${C.green}" ${st(1.8)}/>`,
  nash: `<path d="M58 112 Q66 104 74 112 Q82 104 90 112 Q98 104 106 112 Q114 104 122 112 Q130 104 142 112 L142 116 L58 116Z" fill="${C.green}" ${st(1.8)}/>` + [[68, 98], [92, 96], [116, 98]].map(([x, y]) => `<rect x="${x}" y="${y}" width="18" height="15" rx="6" fill="${C.red}" ${st(1.8)}/>`).join('') + `<path d="M70 112 q2 8 0 12 M118 112 q2 10 0 14" stroke="${C.red}" stroke-width="4" stroke-linecap="round"/>`,
  mix: [[64, 102, '#B5562A', 26, 9], [92, 98, '#D9902E', 16, 14], [110, 104, C.green, 10, 8], [124, 100, C.red, 12, 9], [84, 106, C.yel, 10, 8]].map(([x, y, c, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${c}" ${st(1.8)}/>`).join(''),
  fries: [...Array(7)].map((_, i) => `<rect x="${64 + i * 11}" y="${18 + (i * 7) % 14}" width="9" height="60" rx="2" fill="${C.yelL}" transform="rotate(${(i - 3) * 7} ${68 + i * 11} 90)" ${st(1.8)}/>`).join(''),
  choc: `<path d="M58 112 Q70 96 84 108 Q96 94 110 106 Q124 94 142 112 L142 116 L58 116Z" fill="${C.choc}" ${st(1.8)}/>` + [[74, 104], [100, 100], [126, 104]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="${C.pink}"/>`).join(''),
  all: `<path d="M58 112 Q66 102 74 112 Q82 102 90 112 Q98 102 106 112 Q114 102 122 112 Q130 102 142 112 L142 116 L58 116Z" fill="${C.green}" ${st(1.8)}/>` + [[66, 98, C.red], [86, 94, '#D9902E'], [106, 96, '#B5562A'], [124, 98, C.yel]].map(([x, y, c]) => `<rect x="${x}" y="${y}" width="16" height="15" rx="5" fill="${c}" ${st(1.8)}/>`).join('')
};

/* ---------------- Kreebo ---------------- */
const CREPE_TOP = 'M54 116 C44 82 62 46 100 44 C138 46 156 82 146 116Z';
const CREPE_SOG = 'M56 116 C50 92 60 58 100 56 C140 58 150 92 144 116 Q132 110 124 118 Q112 108 100 118 Q88 108 76 118 Q66 110 56 116Z';
const CONE = 'M48 110 L152 110 L126 176 Q100 184 74 176Z';
const coneDots = (c) => { let s = ''; for (let r = 0; r < 4; r++) { const y = 128 + r * 13, half = 52 - (y - 110) / 66 * 26 - 8; for (let x = 100 - half + (r % 2) * 7; x <= 100 + half; x += 14) s += `<path d="M${x - 3} ${y} q3 -5 6 0" stroke="${c}" stroke-width="2" fill="none" stroke-linecap="round"/>`; } return s; };
function crepeHead(o = {}, mood = 'happy') {
  const sad = mood === 'sad', cold = mood === 'sleepy';
  const fill = o.crepe || (sad ? '#E8D3A0' : (cold ? '#E9D7AE' : C.crepe));
  let s = `<path d="${sad ? CREPE_SOG : CREPE_TOP}" fill="${fill}" ${st()}/>`;
  s += [[74, 62, 5], [122, 58, 4], [132, 92, 5], [66, 96, 4], [100, 54, 3], [112, 104, 3]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y + (sad ? 10 : 0)}" rx="${r}" ry="${r * .7}" fill="${o.spots || C.crepeD}" opacity=".45"/>`).join('');
  s += `<path d="M66 ${sad ? 76 : 64} Q76 ${sad ? 66 : 54} 90 ${sad ? 64 : 52}" stroke="#fff" stroke-width="3.4" opacity=".55" fill="none" stroke-linecap="round"/>`;
  return s;
}
function kreebo(p, mood = 'happy', o = {}) {
  const prev = INKC; if (o.flat) INKC = 'none'; else if (o.ink) INKC = o.ink;
  const sc = o.sc ?? [.6, .7, .8, .88, .94, 1, 1, 1, 1.02, 1.06][p - 1];
  let s = ''; const sad = mood === 'sad', thr = mood === 'thriving' && !o.quiet;
  const pure = o.pure;
  if (!o.noShadow) s += `<ellipse cx="100" cy="190" rx="50" ry="6.5" fill="#000" opacity=".14"/>`;
  if (thr) s += steam(70, 40, C.org) + steam(130, 34, C.org) + steam(100, 26, C.pink);
  if (p === 1) { // the batter bowl
    s += `<path d="M58 70 L48 34" stroke="${C.chromeD}" stroke-width="4" stroke-linecap="round"/>${[0, 1, 2].map(i => `<ellipse cx="${46 - i}" cy="${26 - i * 2}" rx="${6 + i * 2}" ry="${12 - i}" fill="none" stroke="${C.chromeD}" stroke-width="2"/>`).join('')}`;
    s += tinyLegs(84, 116, 186);
    s += `<path d="M58 106 C58 80 142 80 142 106 Q132 92 120 104 Q110 88 100 102 Q88 86 76 104 Q68 92 58 106Z" fill="#FFF4D6" ${st(2.6)}/>`;
    s += `<path d="M36 104 L164 104 Q160 176 100 178 Q40 176 36 104Z" fill="${o.cone || C.aqua}" ${st()}/><path d="M36 104 L164 104" ${st(3.4)}/><path d="M48 120 Q100 128 152 120" stroke="#fff" stroke-width="4" opacity=".45" fill="none" stroke-linecap="round"/>${coneDots(C.navy)}`;
    s += cface(100, 140, mood, .9);
  } else if (p === 2) { // first flip: the flat crepe
    s += tinyLegs(86, 114, 186);
    s += arm(56, 132, 36, mood === 'thriving' ? 104 : 150, 44, 128) + arm(144, 132, 164, mood === 'thriving' ? 104 : 150, 156, 128);
    s += `<circle cx="100" cy="122" r="58" fill="${sad ? '#E8D3A0' : C.crepe}" ${st()}/><circle cx="100" cy="122" r="50" fill="none" stroke="${C.crepeD}" stroke-width="2" stroke-dasharray="3 9" opacity=".6"/>` + [[72, 92, 6], [130, 100, 5], [128, 150, 6], [70, 146, 5], [100, 80, 4]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .7}" fill="${C.crepeD}" opacity=".45"/>`).join('') + `<path d="M62 100 Q70 82 88 74" stroke="#fff" stroke-width="3.4" opacity=".55" fill="none" stroke-linecap="round"/>`;
    s += cface(100, 118, mood, 1.05);
  } else {
    const coneC = o.cone || (p === 10 && !pure ? C.chrome : C.aqua);
    const fill = o.fill || (pure ? 'plain' : ['', '', 'plain', 'crispy', 'nash', 'mix', 'fries', 'plain', 'crispy', 'all'][p - 1]);
    if (!pure && p === 7) s += `<g><rect x="46" y="182" width="108" height="9" rx="4.5" fill="${C.org}" ${st(2.4)}/><circle cx="62" cy="195" r="5" fill="${C.aqua}" ${st(1.8)}/><circle cx="138" cy="195" r="5" fill="${C.aqua}" ${st(1.8)}/></g>`;
    if (!pure && p === 9) s += `<path d="M54 116 Q34 150 40 184 L160 184 Q166 150 146 116Z" fill="${C.pink}" ${st(2.8)}/>${[[50, 150], [150, 146], [46, 172], [156, 170]].map(([x, y]) => spark(x, y, 5, '#fff')).join('')}`;
    if (!pure && p === 10) s += `<path d="M54 116 Q30 150 34 186 L166 186 Q170 150 146 116Z" fill="${C.navy}" ${st(2.8)}/><path d="M48 186 L56 140 M152 186 L144 140" stroke="${C.aqua}" stroke-width="2.4"/>`;
    if (o.acc && o.acc.includes('backpack')) s += KACC.backpack();
    if (!o.noFeet) s += sneakers(86, 114, (!pure && p === 7) ? 180 : 186, '#fff', o.shoe || C.aqua);
    const up = mood === 'thriving' && !o.hold && !(!pure && [3, 5, 6, 8, 9, 10].includes(p));
    if (!o.noArms) s += up ? arm(56, 128, 30, 96, 36, 122) : arm(56, 128, 36, 154, 40, 132);
    if (fill === 'fries') s += FILL.fries;
    s += crepeHead(o, mood);
    if (fill && fill !== 'fries' && !sad) s += FILL[fill];
    s += `<path d="${CONE}" fill="${coneC}" ${st()}/><path d="M48 110 L152 110 L148 121 L52 121Z" fill="${coneC === C.chrome ? '#fff' : C.aquaL}" ${st(2.4)}/>`;
    s += coneC === C.chrome ? `<path d="M64 130 L80 170 M86 128 L96 174" stroke="#fff" stroke-width="5" opacity=".8" stroke-linecap="round"/>${bT(112, 156, 15, C.navy, '2000')}` : coneDots(o.coneInk || C.navy);
    s += cface(100, 80, mood, 1, { lashes: o.lashes });
    if (sad) s += `<path d="M66 118 q-2 10 2 14 q4 -4 -2 -14Z M132 118 q-2 8 2 12 q4 -4 -2 -12Z" fill="#E8D3A0" ${st(1.6)}/>`;
    if (mood === 'sleepy' && !o.quiet) s += `<path d="M150 50 l8 0 M154 46 l0 8 M151 47 l6 6 M157 47 l-6 6" stroke="#6FB2E8" stroke-width="2"/><path d="M30 80 l-6 0 M38 96 l-8 2 M168 86 l6 0" stroke="#6FB2E8" stroke-width="2.4" stroke-linecap="round"/>`;
    const holding = o.hold || (!pure && [3, 5, 6, 8, 9, 10].includes(p));
    if (!o.noArms) s += holding ? arm(144, 128, 162, 122, 158, 140) : (up ? arm(144, 128, 170, 96, 164, 122) : arm(144, 128, 164, 154, 160, 132));
    if (!pure) {
      if (p === 3) s += HOLD.phone;
      if (p === 4) s += KACC.frosted();
      if (p === 5) s += KACC.bandana() + HOLD.chilli;
      if (p === 6) s += KACC.headphones() + HOLD.cd;
      if (p === 7) s += '';
      if (p === 8) s += KACC.visor() + HOLD.box;
      if (p === 9) s += KACC.shades() + HOLD.mic;
      if (p === 10) s += KACC.crown() + KACC.g2000() + HOLD.trophy;
    }
    if (o.hold && HOLD[o.hold]) s += HOLD[o.hold];
    if (o.acc) o.acc.forEach(a => { if (a !== 'backpack') s += KACC[a] ? KACC[a]() : ''; });
    if (sad && !o.quiet) s += `<g transform="translate(150 30)"><path d="M-22 6 Q-26 -8 -12 -8 Q-8 -20 6 -14 Q20 -16 20 -2 Q28 4 18 10Z" fill="#8A93A6" ${st(2)}/>${[-12, 0, 12].map(x => `<path d="M${x} 16 l-3 8" stroke="#6FB2E8" stroke-width="2.6" stroke-linecap="round"/>`).join('')}</g>`;
  }
  if (thr) s += spark(28, 74, 8) + spark(174, 64, 6, C.pink);
  INKC = prev;
  return scG(s, sc);
}
const headOnly = () => kreebo(3, 'happy', { pure: true, noShadow: true, noFeet: true, noArms: true, sc: 1, quiet: true });
const HEAD_VB = '40 36 120 150';

/* ---------------- family, squad, pets ---------------- */
const morjana = (mood = 'happy', sc = .92) => kreebo(3, mood, { pure: true, cone: C.pink, coneInk: C.pinkD, fill: 'choc', lashes: true, acc: ['bow'], sc, quiet: true, shoe: C.pink });
const mimi = (mood = 'happy', sc = .54) => kreebo(3, mood, { pure: true, cone: C.mint, coneInk: C.mintD, fill: 'choc', sc, quiet: true, shoe: C.mint });
const dodo = (mood = 'happy', sc = .56) => kreebo(3, mood, { pure: true, cone: C.yelL, coneInk: C.orgD, fill: 'crispy', acc: ['capB'], sc, quiet: true, shoe: C.org });
function tatos(mood = 'happy', sc = .85) {
  let s = `<ellipse cx="100" cy="190" rx="42" ry="6" fill="#000" opacity=".14"/>` + sneakers(88, 112, 186);
  s += [...Array(9)].map((_, i) => `<rect x="${64 + i * 8}" y="${54 + (i * 7) % 18}" width="9" height="60" rx="2" fill="${C.yelL}" transform="rotate(${(i - 4) * 4} ${68 + i * 8} 110)" ${st(2)}/>`).join('');
  s += `<path d="M58 98 L142 98 L130 176 L70 176Z" fill="${C.aqua}" ${st()}/><path d="M58 98 L142 98 L140 110 L60 110Z" fill="${C.aquaL}" ${st(2.4)}/>` + coneDots(C.navy).replace(/M(\d+\.?\d*) (\d+)/g, (m, x, y) => `M${x} ${+y + 4}`) + cface(100, 136, mood, .8);
  s += arm(60, 128, 42, 150, 46, 132) + arm(140, 128, 158, 150, 154, 132);
  return scG(s, sc);
}
function sogo(mood = 'happy', sc = .85) {
  let s = `<ellipse cx="100" cy="190" rx="38" ry="6" fill="#000" opacity=".14"/>` + sneakers(88, 112, 186, '#fff', C.red);
  s += `<path d="M78 70 Q100 50 122 70 L126 166 Q100 186 74 166Z" fill="#B5562A" ${st()}/><path d="M84 80 L84 160" stroke="#fff" stroke-width="4" opacity=".35" stroke-linecap="round"/>${[96, 118, 140].map(y => `<path d="M76 ${y} Q100 ${y + 8} 124 ${y}" stroke="#8A3A18" stroke-width="2.2" fill="none"/>`).join('')}<path d="M100 54 Q104 44 112 42" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  s += [[66, 110, C.green], [134, 128, C.red], [70, 150, C.yel]].map(([x, y, c]) => `<rect x="${x - 6}" y="${y - 5}" width="12" height="10" rx="3" fill="${c}" ${st(1.6)}/>`).join('') + cface(100, 104, mood, .76) + arm(76, 124, 58, 144, 62, 128) + arm(124, 124, 142, 144, 138, 128);
  return scG(s, sc);
}
function rolly(mood = 'happy', sc = .85) {
  let s = `<ellipse cx="100" cy="190" rx="40" ry="6" fill="#000" opacity=".14"/>` + sneakers(86, 114, 186);
  s += `<rect x="66" y="58" width="68" height="120" rx="30" fill="${C.crepe}" ${st()}/><ellipse cx="100" cy="66" rx="30" ry="11" fill="${C.crepeL}" ${st(2.4)}/><path d="M100 66 m-4 0 a4 3 0 1 1 8 0 a9 6 0 1 1 -18 0 a14 9 0 1 1 28 0" stroke="${C.crepeD}" stroke-width="2" fill="none"/>${[[78, 110], [120, 150], [82, 160], [118, 96]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="4" ry="2.8" fill="${C.crepeD}" opacity=".45"/>`).join('')}`;
  s += `<rect x="62" y="138" width="76" height="30" fill="${C.navy}" ${st(2.4)}/><text x="100" y="159" font-family="Lalezar" font-size="15" fill="#fff" text-anchor="middle">رول</text>` + cface(100, 108, mood, .78) + arm(66, 122, 48, 144, 52, 126) + arm(134, 122, 152, 144, 148, 126);
  return scG(s, sc);
}
function cheddar(mood = 'happy', sc = .85) {
  let s = `<ellipse cx="100" cy="190" rx="44" ry="6" fill="#000" opacity=".14"/>` + sneakers(86, 114, 186, '#fff', C.org);
  s += `<path d="M60 70 L140 70 L140 150 Q140 160 132 160 Q128 176 120 160 L72 160 Q60 160 60 148Z" fill="#F7B733" ${st()}/>${[[76, 86, 6], [126, 96, 5], [118, 144, 7], [74, 140, 4]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#E39A1A"/>`).join('')}<path d="M68 78 L94 78" stroke="#fff" stroke-width="3.4" opacity=".5" stroke-linecap="round"/>`;
  s += cface(100, 114, mood, .82) + arm(60, 118, 42, 140, 46, 122) + arm(140, 118, 158, 140, 154, 122);
  return scG(s, sc);
}
function potato(mood = 'sleepy', sc = .8) { return scG(`<ellipse cx="100" cy="190" rx="36" ry="6" fill="#000" opacity=".14"/>${tinyLegs(90, 110, 186)}<path d="M64 150 Q60 110 96 108 Q140 104 138 146 Q136 180 100 180 Q66 182 64 150Z" fill="#C99A5E" ${st()}/>${[[80, 128], [120, 160], [112, 120]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.4" fill="#8A6236"/>`).join('')}${cface(100, 142, mood, .75)}`, sc); }
function frepe(mood = 'happy', sc = .85) { return kreebo(4, mood, { pure: true, fill: 'fries', cone: C.org, coneInk: '#fff', sc, quiet: true, shoe: C.org }); }
function cono(stage = 0, mood = 'happy', sc = .85) {
  if (stage === 0) return scG(`<ellipse cx="100" cy="190" rx="34" ry="6" fill="#000" opacity=".14"/>${tinyLegs(90, 110, 186)}<path d="${CONE}" fill="${C.aqua}" ${st()}/><path d="M48 110 L152 110 L148 121 L52 121Z" fill="${C.aquaL}" ${st(2.4)}/>${cface(100, 144, mood, .8)}`, sc);
  return kreebo(stage === 1 ? 3 : 10, mood, stage === 1 ? { pure: true, sc, quiet: true } : { pure: true, fill: 'all', acc: ['crown'], sc, quiet: true });
}
function minis(n = 1, mood = 'happy', sc = .85) {
  if (n === 1) return scG(`<ellipse cx="100" cy="190" rx="26" ry="5" fill="#000" opacity=".14"/>${tinyLegs(92, 108, 186)}<rect x="74" y="104" width="52" height="76" rx="22" fill="${C.crepe}" ${st()}/>${cface(100, 138, mood, .62)}`, sc);
  const w = n === 6 ? 120 : 150;
  return scG(`<ellipse cx="100" cy="190" rx="${w / 2}" ry="6" fill="#000" opacity=".14"/>${tinyLegs(84, 116, 188)}${octBox(100, 150, w, n === 12 ? C.navy : C.aqua, true, false)}${cface(100, 150, mood, 1)}`, sc);
}
function cdHero(stage = 0, mood = 'happy', sc = .85) {
  const r = 52; const col = ['#EEF2F6', '#E7EDF3', C.gold][stage];
  let s = `<ellipse cx="100" cy="190" rx="44" ry="6" fill="#000" opacity=".14"/>` + sneakers(86, 114, 186, '#fff', stage === 2 ? C.gold : C.aqua);
  s += `<circle cx="100" cy="118" r="${r}" fill="${col}" ${st()}/>`;
  if (stage >= 1) s += `<path d="M${100 - r * .78} ${118 - r * .3} A${r * .84} ${r * .84} 0 0 1 ${100 + r * .3} ${118 - r * .78}" stroke="${stage === 2 ? '#FFF3B0' : C.pink}" stroke-width="10" fill="none" opacity=".9"/><path d="M${100 + r * .78} ${118 + r * .3} A${r * .84} ${r * .84} 0 0 1 ${100 - r * .3} ${118 + r * .78}" stroke="${stage === 2 ? '#FFF3B0' : C.aqua}" stroke-width="10" fill="none" opacity=".9"/>`;
  if (stage === 1) s += `<rect x="70" y="138" width="60" height="18" rx="3" fill="#fff" ${st(1.6)}/><text x="100" y="151" font-family="VT" font-size="13" fill="${INK}" text-anchor="middle">MIX 2000</text>`;
  s += `<circle cx="100" cy="118" r="7" fill="#fff" ${st(2)}/>` + cface(100, 100, mood, .82) + arm(50, 124, 32, 146, 36, 128) + arm(150, 124, 168, 146, 164, 128);
  if (stage === 2) s += `<g transform="translate(0 46)">${KACC.crown()}</g>`;
  return scG(s, sc);
}
function harrif(o = {}) { // jalapeño pet
  let s = `<ellipse cx="100" cy="190" rx="34" ry="6" fill="#000" opacity=".14"/>` + tinyLegs(90, 110, 186);
  s += `<path d="M100 72 C132 76 136 120 128 156 C122 182 78 182 72 156 C64 120 68 76 100 72Z" fill="${C.green}" ${st()}/><path d="M84 92 Q78 120 84 150" stroke="#fff" stroke-width="4" opacity=".4" fill="none" stroke-linecap="round"/><path d="M94 74 Q92 58 104 50 Q110 60 106 74Z" fill="${C.greenD}" ${st(2.4)}/>` + cface(100, 122, o.mood || 'happy', .8) + flame(128, 70, 26, 8, C.org) + flame(72, 76, 20, 6, C.org);
  return scG(s, o.sc || 1);
}
function bip(o = {}) { // pocket pet gadget
  let s = `<ellipse cx="100" cy="190" rx="40" ry="6" fill="#000" opacity=".12"/>` + tinyLegs(88, 112, 186);
  s += `<path d="M100 56 C142 56 152 100 150 132 C148 166 128 180 100 180 C72 180 52 166 50 132 C48 100 58 56 100 56Z" fill="${C.pink}" ${st()}/><path d="M68 80 Q74 66 90 62" stroke="#fff" stroke-width="4" opacity=".6" fill="none" stroke-linecap="round"/>`;
  s += `<rect x="70" y="86" width="60" height="50" rx="8" fill="#9BB57E" ${st(2.6)}/><g shape-rendering="crispEdges">${['..hhhh..', '.hCCCCh.', '.hkCCkh.', '.hCCCCh.', 'nnnnnnnn', '.naaaan.', '..nnnn..'].map((row, y) => [...row].map((ch, x) => ch === '.' ? '' : `<rect x="${84 + x * 4}" y="${94 + y * 4.6}" width="4.1" height="4.7" fill="${ch === 'C' || ch === 'a' ? '#5E7A44' : '#22301A'}"/>`).join('')).join('')}</g>`;
  s += [[80, 154], [100, 160], [120, 154]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="${C.aqua}" ${st(2)}/>`).join('') + `<path d="M100 56 L100 40" stroke="${INK}" stroke-width="2.4"/><circle cx="100" cy="36" r="6" fill="${C.yel}" ${st(2)}/>`;
  s += `<path d="M62 118 Q48 116 46 128" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  return scG(s, o.sc || 1);
}
function crab(o = {}) { // Kabooria, the Sahel crab
  const c = '#E8573F'; let s = `<ellipse cx="100" cy="190" rx="54" ry="6" fill="#000" opacity=".12"/>`;
  s += [-1, 1].map(d => [0, 1, 2].map(i => `<path d="M${100 + d * 34} ${156 + i * 6} L${100 + d * (56 + i * 4)} ${170 + i * 6} L${100 + d * (60 + i * 4)} ${186}" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`).join('')).join('');
  s += `<ellipse cx="100" cy="150" rx="50" ry="32" fill="${c}" ${st()}/><path d="M64 140 Q100 126 136 140" stroke="#fff" stroke-width="3" opacity=".35" fill="none"/>`;
  s += [-1, 1].map(d => `<path d="M${100 + d * 44} ${136} Q${100 + d * 64} ${118} ${100 + d * 60} ${100}" stroke="${INK}" stroke-width="3" fill="none"/><path d="M${100 + d * 60} ${100} m-12 -6 q12 -22 26 -4 q-8 2 -12 10 q-6 -8 -14 -6Z" fill="${c}" ${st(2.4)} transform="${d < 0 ? 'translate(0 0)' : ''}"/>`).join('');
  s += `<path d="M86 124 L84 108 M114 124 L116 108" stroke="${INK}" stroke-width="3"/><circle cx="84" cy="104" r="8" fill="#fff" ${st(2.2)}/><circle cx="116" cy="104" r="8" fill="#fff" ${st(2.2)}/><circle cx="85" cy="105" r="4" fill="${INK}"/><circle cx="117" cy="105" r="4" fill="${INK}"/><path d="M90 156 Q100 164 110 156" stroke="${INK}" stroke-width="2.8" fill="none" stroke-linecap="round"/>`;
  s += `<g transform="translate(100 86)"><ellipse rx="26" ry="5" fill="#F6DB8A" ${st(2)}/><path d="M-14 -2 Q-14 -18 0 -18 Q14 -18 14 -2Z" fill="#F6DB8A" ${st(2)}/><path d="M-13 -6 L13 -6" stroke="${C.aqua}" stroke-width="3"/></g>`;
  return scG(s, o.sc || 1);
}
function bisa(o = {}) { // sweet-tooth street cat
  const c = '#E3B27A'; let s = `<ellipse cx="100" cy="190" rx="42" ry="6" fill="#000" opacity=".12"/>`;
  s += `<path d="M138 170 Q174 160 162 120 Q158 110 150 116" stroke="${INK}" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M138 170 Q174 160 162 120 Q158 110 150 116" stroke="${c}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
  s += `<path d="M62 188 Q56 130 100 126 Q144 130 138 188Z" fill="${c}" ${st()}/><ellipse cx="100" cy="166" rx="20" ry="18" fill="#FFF1DE"/>`;
  s += `<path d="M58 94 L62 56 L86 76Z M142 94 L138 56 L114 76Z" fill="${c}" ${st(2.6)}/><path d="M64 70 L68 80 L76 76Z M136 70 L132 80 L124 76Z" fill="${C.pink}"/><ellipse cx="100" cy="100" rx="46" ry="38" fill="${c}" ${st()}/>${[[-1, 0], [1, 0]].map(([d]) => `<path d="M${100 + d * 20} 72 l${d * 4} 10 M${100 + d * 30} 76 l${d * 4} 8" stroke="#B57A3A" stroke-width="3" stroke-linecap="round"/>`).join('')}`;
  s += cface(100, 100, o.mood || 'happy', .78, { ex: 17 }) + `<path d="M58 112 L40 108 M58 118 L40 120 M142 112 L160 108 M142 118 L160 120" stroke="${INK}" stroke-width="1.6"/><path d="M96 106 L104 106 L100 110Z" fill="${C.pinkD}"/>`;
  s += `<path d="M92 150 Q100 140 108 150 L104 160 L96 160Z" fill="${C.choc}"/><circle cx="100" cy="148" r="3" fill="${C.pink}"/>`;
  return scG(s, o.sc || 1);
}

/* ---------------- phases ---------------- */
const PH = [
  { n: 'The Batter', t: 'Every legend starts runny', p: 1, bg: 'bowl', tag: 'A bowl of batter and a whisk' },
  { n: 'First Flip', t: 'Hits the pan for the first time', p: 2, bg: 'pan', tag: 'Round, flat and very proud' },
  { n: 'Rookie Roll', t: 'Gets the aqua cone and a flip phone', p: 3, bg: 'shop', tag: 'In the cone, in front of the phone wall' },
  { n: 'Crispy', t: 'Frosted tips, crispy chicken inside', p: 4, bg: 'fryer', tag: 'Fresh out of the fryer' },
  { n: 'Nashville', t: 'Bandana on, spicy level', p: 5, bg: 'nash', tag: 'Chilli in hand, sauce dripping' },
  { n: 'Mixtape', t: 'Headphones and a burned CD', p: 6, bg: 'mix', tag: 'Named after your Mixes' },
  { n: 'Frepe Skater', t: 'Fries on top, skateboard below', p: 7, bg: 'skate', tag: 'Your new FREPE, on a board' },
  { n: 'Mini Boss', t: 'Carries a Box of Minis', p: 8, bg: 'minis', tag: 'Visor on, box of minis in hand' },
  { n: 'Prime Time', t: 'Star of a 2000s TV show', p: 9, bg: 'tv', tag: 'Sparkly jacket and a microphone' },
  { n: 'Crepe 2000', t: 'Chrome cone and 2000 glasses', p: 10, bg: 'y2k', tag: 'The millennium party' }
];
const phaseChar = (i, mood = 'happy', extra = {}) => kreebo(PH[i].p, mood, extra);
const MOODN = { thriving: 'Loaded', happy: 'Hot', okay: 'Warm', sleepy: 'Cold', sad: 'Soggy' };
const INC = [1, 2, 2, 2, 3, 3, 4, 4, 5, 6];
const VIS = []; { let v = 0; for (let ph = 0; ph < 10; ph++) for (let l = 0; l < 5; l++) { v += (ph === 0 && l === 0) ? 1 : INC[ph]; VIS.push(v); } }
const REW = { 1: 'Welcome · free extra topping', 5: 'Free Fries', 10: 'Free Cheese Fries', 15: 'Free Fries Crepe Roll', 20: 'Free Chicken Crepe Roll', 25: 'Free Crispy crepe', 30: 'Free dessert crepe', 35: 'Free Mix of your choice', 40: 'Free Box of 6 Minis', 45: 'Free Box Dueto 2000', 50: 'Box of 12 Minis + a free crepe every week for a month' };
const EXTRA = { 13: '🍟 Squad: Tatos', 18: '🩷 Morjana appears', 23: '🌭 Squad: Sogo2', 28: '💍 The Dueto', 33: '🌯 Squad: Rolly', 36: '🍫 Mini Mimi', 38: '🧀 Squad: Cheddar', 41: '🧢 Mini Dodo', 43: '📦 Full family box', 47: '✨ Chrome cone' };
const FILL_EXTRA = ['Sticker', 'New pose', 'Ringtone', 'Double-XP day', 'Scene item', 'New outfit', 'Secret topping', 'Skip-the-line'];

/* ---------------- pixel Kreebo ---------------- */
const PIX = [
  '.....hhhhhh.....',
  '...hhCCCCCChh...',
  '..hCCCCCCCCCCh..',
  '..hCCCCCCCCCCh..',
  '.hCCwwCCCCwwCCh.',
  '.hCCwkCCCCwkCCh.',
  '.hCCCCCCCCCCCCh.',
  '.hCpCCCmmCCCpCh.',
  '.hCCCCCmmCCCCCh.',
  'nnnnnnnnnnnnnnnn',
  'nAAAAAAAAAAAAAAn',
  '.naadaaadaaadan.',
  '.naaaaaaaaaaaan.',
  '..naadaaadaaan..',
  '..naaaaaaaaaan..',
  '...nadaaadaan...',
  '....naaaaaan....',
  '.....nnnnnn.....',
  '.....w....w.....'
];
const PPAL = { h: INK, C: C.crepe, w: '#fff', k: INK, p: C.pinkD, m: INK, n: INK, a: C.aqua, A: C.aquaL, d: INK };
const LPAL = { h: '#22301A', C: '#7E9A60', w: '#B9CF9C', k: '#22301A', p: '#4E6A36', m: '#22301A', n: '#22301A', a: '#5E7A44', A: '#9BB57E', d: '#22301A' };
function pixelKreebo(px = 9, ox = 28, oy = 22, pal = PPAL) { let s = ''; PIX.forEach((row, y) => [...row].forEach((ch, x) => { if (pal[ch]) s += `<rect x="${ox + x * px}" y="${oy + y * px}" width="${px + .2}" height="${px + .2}" fill="${pal[ch]}"/>`; })); return `<g shape-rendering="crispEdges">${s}</g>`; }

/* ---------------- scenes ---------------- */
function xpBar(W, H, xp) { let s = `<rect x="0" y="${H - 9}" width="${W}" height="9" fill="rgba(0,0,0,.5)"/>`; for (let i = 0; i < 20; i++) s += `<rect x="${3 + i * 12.6}" y="${H - 7}" width="10.4" height="5" fill="${i < Math.round(xp * 20) ? C.yel : 'rgba(255,255,255,.25)'}"/>`; return s; }
function sceneBg(type, W = 256, H = 112) {
  const fl = H - 14; let s = '';
  const wall = (a, b) => { const g = lg([a, b]); return `<defs>${g.def}</defs><rect width="${W}" height="${H}" fill="${g.url}"/>`; };
  const floor = (c, d) => `<rect y="${fl}" width="${W}" height="14" fill="${c}"/>${Array.from({ length: 10 }, (_, i) => `<rect x="${i * 26}" y="${fl}" width="13" height="14" fill="${d}" opacity=".5"/>`).join('')}<path d="M0 ${fl} L${W} ${fl}" stroke="${INK}" stroke-width="1.2"/>`;
  const checker = (a = C.navy, b = C.aquaL) => `<rect y="${fl}" width="${W}" height="14" fill="${a}"/>${Array.from({ length: 22 }, (_, i) => `<rect x="${i * 12}" y="${fl + (i % 2) * 7}" width="12" height="7" fill="${b}"/>`).join('')}<path d="M0 ${fl} L${W} ${fl}" stroke="${INK}" stroke-width="1.4"/>`;
  const sign = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><rect x="-30" y="-15" width="60" height="26" rx="5" fill="${C.aquaL}" stroke="${INK}" stroke-width="1.4"/>${logoW(0, 6, 20)}</g>`;
  const mesh = (c = '#BFC7CF') => Array.from({ length: 20 }, (_, i) => `<path d="M${i * 14 - 60} 0 L${i * 14 + 40} ${fl}" stroke="${c}" stroke-width=".8"/><path d="M${i * 14 + 60} 0 L${i * 14 - 40} ${fl}" stroke="${c}" stroke-width=".8"/>`).join('');
  if (type === 'bowl') s += wall('#FFF6E4', '#FBE7C6') + Array.from({ length: 12 }, (_, i) => `<path d="M${i * 24} 0 L${i * 24} ${fl - 30}" stroke="#F0D9B4" stroke-width="1"/>`).join('') + `<rect x="0" y="${fl - 30}" width="${W}" height="30" fill="${C.aquaL}" stroke="${INK}" stroke-width="1.2"/><rect x="0" y="${fl - 34}" width="${W}" height="5" fill="#fff" stroke="${INK}" stroke-width="1"/>` + `<g transform="translate(36 ${fl - 34})"><path d="M-14 0 L-12 -30 L12 -30 L14 0Z" fill="#fff" stroke="${INK}" stroke-width="1.2"/><text x="0" y="-12" font-family="VT" font-size="8" text-anchor="middle" fill="${INK}">FLOUR</text></g>` + `<g transform="translate(220 ${fl - 34})">${[0, 1, 2].map(i => `<ellipse cx="${(i - 1) * 9}" cy="-6" rx="5" ry="6" fill="#FFF8EC" stroke="${INK}" stroke-width="1"/>`).join('')}</g>` + sign(200, 26, .9) + floor('#E9D3B0', '#D4B98E');
  if (type === 'pan') s += wall('#3A3F4A', '#22262E') + Array.from({ length: 6 }, (_, r) => Array.from({ length: 12 }, (_, c) => `<rect x="${c * 24 - (r % 2) * 12}" y="${r * 14}" width="22" height="12" fill="#4A505C" opacity=".6"/>`).join('')).join('') + `<rect x="20" y="${fl - 14}" width="216" height="14" fill="#1A1C22" stroke="${INK}"/>` + [64, 192].map(x => `<ellipse cx="${x}" cy="${fl - 16}" rx="34" ry="5" fill="#2A2D35" stroke="#5A606C"/>${[0, 1, 2, 3, 4].map(i => flame(x - 20 + i * 10, fl - 14, 10, 4, '#4FC3F7', 'opacity=".8"')).join('')}`).join('') + floor('#2A2D35', '#1A1C22');
  if (type === 'shop') { s += `<rect width="${W}" height="${H}" fill="#EEF2F4"/>` + mesh() + [[22, 26, -10, C.pink], [58, 46, 8, C.aqua], [196, 24, 12, C.yel], [236, 50, -8, C.mint], [30, 70, 6, C.org]].map(([x, y, r, c]) => flipPhone(x, y, .62, c, true, r)).join(''); s += `<g transform="translate(128 34)">${[22, 18, 14, 10].map((r, i) => `<circle r="${r}" fill="none" stroke="${[C.org, C.pink, C.aqua, C.yel][i]}" stroke-width="4"/>`).join('')}</g>` + `<rect y="${fl - 22}" width="${W}" height="22" fill="${C.navy}" stroke="${INK}"/><rect y="${fl - 26}" width="${W}" height="5" fill="${C.aquaL}" stroke="${INK}" stroke-width="1"/>` + checker(); }
  if (type === 'fryer') s += wall('#FFE8A3', '#FFD25A') + `<g transform="translate(40 ${fl})"><rect x="-26" y="-46" width="52" height="46" fill="#B9C3CF" stroke="${INK}" stroke-width="1.4"/><rect x="-22" y="-50" width="44" height="10" fill="#D9A23A" stroke="${INK}"/>${[[-14, -54], [0, -58], [12, -54], [-6, -62]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#FFF3C4" stroke="#C98E00" stroke-width=".8"/>`).join('')}</g>` + `<g transform="translate(218 ${fl})"><rect x="-26" y="-46" width="52" height="46" fill="#B9C3CF" stroke="${INK}" stroke-width="1.4"/><path d="M-16 -46 L-16 -72 L16 -72" stroke="${INK}" stroke-width="2" fill="none"/><rect x="-20" y="-44" width="40" height="14" fill="#D9A23A"/></g>` + [[90, 20], [170, 14], [130, 30]].map(([x, y]) => steam(x, y + 20, '#fff')).join('') + floor('#C7A26A', '#A8844E');
  if (type === 'nash') s += wall('#5A0F0A', C.red) + [20, 60, 100, 150, 196, 236].map((x, i) => flame(x, fl, 40 + (i % 3) * 14, 16, i % 2 ? C.org : C.yel, 'opacity=".55"')).join('') + `<text x="128" y="30" font-family="Bowlby" font-size="18" fill="${C.yel}" text-anchor="middle" stroke="${INK}" stroke-width="1" opacity=".9">HOT!</text>` + floor('#3A0A06', '#5A140C');
  if (type === 'mix') { s += wall('#3A2A6E', C.purple) + Array.from({ length: 4 }, (_, r) => `<rect x="10" y="${12 + r * 18}" width="60" height="2.6" fill="#2A1E52"/>${Array.from({ length: 7 }, (_, i) => `<rect x="${12 + i * 8}" y="${2 + r * 18}" width="6" height="10" fill="${[C.pink, C.aqua, C.yel, C.mint, C.org][(i + r) % 5]}" stroke="${INK}" stroke-width=".6"/>`).join('')}`).join(''); s += `<g transform="translate(212 ${fl - 2})"><rect x="-34" y="-30" width="68" height="30" rx="4" fill="#B9C3CF" stroke="${INK}" stroke-width="1.4"/><circle cx="-18" cy="-14" r="10" fill="#333" stroke="${INK}"/><circle cx="18" cy="-14" r="10" fill="#333" stroke="${INK}"/><circle cx="-18" cy="-14" r="4" fill="#777"/><circle cx="18" cy="-14" r="4" fill="#777"/><rect x="-8" y="-26" width="16" height="7" fill="${C.aquaL}"/><path d="M-24 -30 Q0 -44 24 -30" stroke="${INK}" stroke-width="2.4" fill="none"/></g>` + cd(196, 22, 12) + cd(226, 30, 9) + `<rect y="${fl}" width="${W}" height="14" fill="#241A4A"/><path d="M0 ${fl} L${W} ${fl}" stroke="${INK}"/>`; }
  if (type === 'skate') { s += wall(C.pink, '#FBC7A6') + `<circle cx="210" cy="34" r="20" fill="${C.yel}" opacity=".9"/>` + [[0, 50, 40], [44, 64, 30], [180, 58, 34], [222, 44, 34]].map(([x, h, w]) => `<rect x="${x}" y="${fl - h}" width="${w}" height="${h}" fill="#C88A9A"/>`).join('') + `<path d="M0 ${fl} L0 ${fl - 26} Q24 ${fl} 60 ${fl}Z" fill="#B9C3CF" stroke="${INK}" stroke-width="1.2"/><path d="M${W} ${fl} L${W} ${fl - 26} Q${W - 24} ${fl} ${W - 60} ${fl}Z" fill="#B9C3CF" stroke="${INK}" stroke-width="1.2"/>` + `<text x="128" y="40" font-family="Bowlby" font-size="22" fill="none" stroke="${C.navy}" stroke-width="1.4" text-anchor="middle" transform="rotate(-6 128 40)">2000</text>` + floor('#9AA4B2', '#7E8898'); }
  if (type === 'minis') s += wall(C.mint, '#D6F0D6') + [[22, fl, 36], [58, fl, 36], [40, fl - 22, 36], [212, fl, 40], [236, fl - 24, 30], [200, fl - 24, 30]].map(([x, y, w]) => octBox(x, y - w * .31, w, C.aqua, false)).join('') + sign(128, 24, .9) + floor('#8FC98F', '#6FB57A');
  if (type === 'tv') s += `<rect width="${W}" height="${H}" fill="#F2D7A6"/>` + Array.from({ length: 14 }, (_, i) => `<path d="M${i * 20} 0 L${i * 20} ${fl}" stroke="#E5C287" stroke-width="6"/>`).join('') + `<g transform="translate(40 ${fl})">${tv(0, -18, 54)}<rect x="-30" y="-18" width="60" height="18" fill="#7A4A26" stroke="${INK}"/></g><rect x="160" y="${fl - 30}" width="92" height="30" rx="8" fill="${C.aqua}" stroke="${INK}" stroke-width="1.2"/><rect x="164" y="${fl - 44}" width="84" height="18" rx="7" fill="${C.aquaD}" stroke="${INK}"/>` + `<g transform="translate(212 20)"><rect x="-26" y="-11" width="52" height="20" rx="4" fill="${C.red}" stroke="${INK}"/><text x="0" y="4" font-family="Bowlby" font-size="10" fill="#fff" text-anchor="middle">ON AIR</text></g>` + floor('#A0704A', '#86593A');
  if (type === 'y2k') { const g = lg([C.night, '#2A2A6E']); s += `<defs>${g.def}</defs><rect width="${W}" height="${H}" fill="${g.url}"/>` + [[40, 26, C.pink], [216, 22, C.aqua], [180, 50, C.yel], [70, 56, C.mint]].map(([x, y, c]) => Array.from({ length: 10 }, (_, i) => { const a = i / 10 * Math.PI * 2; return `<path d="M${x + Math.cos(a) * 5} ${y + Math.sin(a) * 5} L${x + Math.cos(a) * 14} ${y + Math.sin(a) * 14}" stroke="${c}" stroke-width="2" stroke-linecap="round"/>`; }).join('')).join('') + `<g filter="url(#cneon)"><text x="128" y="48" font-family="Bowlby" font-size="28" fill="none" stroke="${C.aquaL}" stroke-width="1.4" text-anchor="middle">2000</text></g>` + Array.from({ length: 24 }, (_, i) => `<rect x="${(i * 41) % W}" y="${(i * 23) % (fl - 10)}" width="3" height="6" fill="${[C.yel, C.pink, '#fff', C.aqua][i % 4]}" transform="rotate(${i * 33} ${(i * 41) % W} ${(i * 23) % (fl - 10)})"/>`).join('') + checker('#1A1A3A', '#3A3A7A'); }
  if (type === 'ramadan') { const g = lg(['#141B3A', '#3A2A6E']); s += `<defs>${g.def}</defs><rect width="${W}" height="${H}" fill="${g.url}"/><path d="M214 14 a14 14 0 1 0 12 22 a11 11 0 1 1 -12 -22Z" fill="${C.yel}"/>` + [30, 70, 110, 150].map((x, i) => `<path d="M${x} 0 L${x} ${16 + i % 2 * 8}" stroke="${C.yel}" stroke-width="1"/><path d="M${x - 5} ${16 + i % 2 * 8} L${x + 5} ${16 + i % 2 * 8} L${x + 6} ${26 + i % 2 * 8} L${x - 6} ${26 + i % 2 * 8}Z" fill="${[C.yel, C.pink, C.aqua, C.mint][i]}" stroke="${INK}" stroke-width="1"/>`).join('') + `<rect y="${fl}" width="${W}" height="14" fill="#1F1A44"/>`; }
  if (type === 'sahel') { const g = lg(['#7FD3F2', '#C9EEFA']); s += `<defs>${g.def}</defs><rect width="${W}" height="${H}" fill="${g.url}"/><circle cx="210" cy="24" r="14" fill="${C.yel}"/><rect y="${fl - 26}" width="${W}" height="14" fill="#2E9BD6"/><path d="M0 ${fl - 26} q16 -5 32 0 t32 0 t32 0 t32 0 t32 0 t32 0 t32 0 t32 0" fill="#fff" opacity=".7"/><rect y="${fl - 12}" width="${W}" height="${H - fl + 12}" fill="#F6E2B0"/><g transform="translate(40 ${fl})"><path d="M0 0 L4 -54" stroke="${INK}" stroke-width="2.4"/><path d="M-26 -44 Q4 -74 34 -44Z" fill="${C.aqua}" stroke="${INK}" stroke-width="1.4"/><path d="M-12 -46 Q4 -66 20 -46" fill="#fff" opacity=".9"/></g>`; }
  if (type === 'school') s += wall('#FFF6E4', '#FBE7C6') + `<rect x="20" y="10" width="140" height="62" rx="3" fill="#2E5A44" stroke="#8A5A2A" stroke-width="4"/><text x="90" y="34" font-family="VT" font-size="14" fill="#fff" text-anchor="middle">1 crepe + 1 crepe</text><text x="90" y="54" font-family="VT" font-size="14" fill="${C.yel}" text-anchor="middle">= Box Dueto</text>` + `<g transform="translate(214 40)"><rect x="-16" y="-24" width="32" height="44" rx="3" fill="${C.org}" stroke="${INK}"/><rect x="-12" y="-6" width="24" height="12" fill="#fff"/></g>` + floor('#C7A26A', '#A8844E');
  if (type === 'winter') s += wall('#E6EEF8', '#C9D8EA') + Array.from({ length: 30 }, (_, i) => `<circle cx="${(i * 47) % W}" cy="${(i * 19) % (fl - 6)}" r="${1.2 + i % 3 * .6}" fill="#fff"/>`).join('') + sign(204, 34, .9) + floor('#F4F1EA', '#DAD4C8');
  if (type === 'tbt') s += `<rect width="${W}" height="${H}" fill="${C.pink}"/>` + Array.from({ length: 10 }, (_, i) => `<path d="M${i * 30 - 20} 0 L${i * 30 + 10} ${fl}" stroke="#fff" stroke-width="10" opacity=".22"/>`).join('') + `<text x="12" y="24" font-family="Bowlby" font-size="15" fill="${C.navy}">#TBT</text><text x="244" y="24" font-family="Bowlby" font-size="15" fill="${C.navy}" text-anchor="end">2000</text>` + checker(C.navy, C.pink);
  return s;
}
function cScene(char, type, o = {}) {
  const W = 256, H = o.h || 112, fl = H - 14, k = o.k || .5;
  let s = `<defs>${FILTERS}</defs>` + sceneBg(type, W, H) + (o.back || '');
  s += place(char, 128 + (o.dx || 0), k, fl) + (o.front ? o.front(fl, k) : '');
  if (o.xp !== undefined) s += xpBar(W, H, o.xp);
  return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
}
const phaseScene = (i, mood = 'happy', o = {}) => cScene(phaseChar(i, mood, o.co || {}), PH[i].bg, { k: i < 2 ? .68 : .5, ...o });

const IC = `<svg viewBox="0 0 80 80"><rect width="80" height="80" fill="${C.aquaL}"/>${logoW(38, 50, 34)}</svg>`;
const ORG = () => `<svg viewBox="0 0 150 46" width="124" height="38" style="display:block">${logoW(46, 32, 34)}<text x="96" y="32" font-family="Bowlby" font-size="15" fill="#fff">2000</text></svg>`;

/* ---------------- Stampet wrapper (generated from the proposal) ---------------- */
{
  const CFG = {"char": "Kreebo", "treat": "🥞", "color": "#1F2F5E", "color2": "#1F2F5E", "fonts": [{"family": "Bowlby", "weight": 400, "url": "/brands/crepe2000/fonts/bowlby400.woff", "fmt": "woff"}, {"family": "Lalezar", "weight": 400, "url": "/brands/crepe2000/fonts/lalezar400.woff", "fmt": "woff"}], "extraBgs": ["bowl", "pan", "shop", "fryer", "nash", "mix", "skate", "minis", "tv", "y2k", "ramadan", "sahel", "school", "winter", "tbt"], "bgNames": {}, "defs": "CDEFS", "acc": "KACC", "lines": ["Hi hi!", "Tap me again!", "One more visit and I level up 👀", "Don’t forget about me!", "Wheee!", "Best customer ever.", "I was literally just thinking about you."]};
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

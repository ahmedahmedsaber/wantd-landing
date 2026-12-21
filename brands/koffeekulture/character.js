/* Koffee Kulture · Kanzy. Character module for Stampet (window.ST_CHAR), made from the proposal. Demo, not affiliated. */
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
   KOFFEE KULTURE · Kanzy the Koffee Kan · Wallet Pet proposal
   ===================================================================== */
document.body.className = 'kk';
const INK = '#2B1D18';
const KK = { green: '#22A447', greenD: '#167A33', greenL: '#8FD18F', cream: '#F7F1DC', paper: '#FBF4D8', maroon: '#7A1F3D', blue: '#CFE6F4', orange: '#F26B2A', red: '#E0322B', pink: '#FF7AA8', purple: '#7B3FA0', navy: '#2E5FB8', yellow: '#FFD23F', skin: '#F2C9A0' };
const SENDER = '[Your name / studio]';
const svgW = (g, vb = '-12 -14 224 210') => `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg"><defs>${FILTERS}</defs>${g}</svg>`;
const place = (g, x, k, fl) => `<g transform="translate(${x - 100 * k} ${fl + 3 - 192 * k}) scale(${k})">${g}</g>`;
const scG = (s, sc) => `<g transform="translate(100 192) scale(${sc}) translate(-100 -192)">${s}</g>`;
let INKC = INK, SW = 4;
const st = (w = SW) => INKC === 'none' ? '' : `stroke="${INKC}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

const KDEFS = `<svg width="0" height="0" style="position:absolute"><defs>
<filter id="kclay" x="-25%" y="-25%" width="150%" height="150%"><feGaussianBlur in="SourceAlpha" stdDeviation="5" result="b"/><feSpecularLighting in="b" surfaceScale="6" specularConstant=".8" specularExponent="20" lighting-color="#fff" result="sp"><fePointLight x="40" y="-40" z="170"/></feSpecularLighting><feComposite in="sp" in2="SourceAlpha" operator="in" result="sp2"/><feDiffuseLighting in="b" surfaceScale="5" diffuseConstant="1.15" lighting-color="#fff" result="df"><feDistantLight azimuth="225" elevation="50"/></feDiffuseLighting><feComposite in="SourceGraphic" in2="df" operator="arithmetic" k1="1" k2="0" k3="0" k4="0" result="lit"/><feComposite in="lit" in2="sp2" operator="arithmetic" k1="0" k2="1" k3=".5" k4="0" result="out"/><feComposite in="out" in2="SourceAlpha" operator="in"/></filter>
<filter id="ksticker" x="-25%" y="-25%" width="150%" height="150%"><feMorphology in="SourceAlpha" operator="dilate" radius="7" result="d"/><feFlood flood-color="#fff"/><feComposite in2="d" operator="in" result="w"/><feMorphology in="SourceAlpha" operator="dilate" radius="9.5" result="d2"/><feFlood flood-color="${INK}"/><feComposite in2="d2" operator="in" result="k"/><feOffset in="k" dy="6" result="o"/><feGaussianBlur in="o" stdDeviation="4" result="ob"/><feComponentTransfer in="ob" result="obs"><feFuncA type="linear" slope=".35"/></feComponentTransfer><feMerge><feMergeNode in="obs"/><feMergeNode in="k"/><feMergeNode in="w"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="kneon" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="3.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<pattern id="dotG" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="2.5" cy="2.5" r="1.9" fill="${KK.green}"/></pattern>
<pattern id="dotP" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="2.5" cy="2.5" r="1.7" fill="${KK.pink}"/></pattern>
<pattern id="dotP2" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="2" cy="2" r="1" fill="${KK.pink}"/></pattern>
</defs></svg>`;

/* ---------------- small drawing bits ---------------- */
const burst = (x, y, r, fill = KK.green, txt = 'KK', tc = KK.cream, pts = 12) => { let p = ''; for (let i = 0; i < pts * 2; i++) { const a = Math.PI / pts * i - Math.PI / 2, rr = i % 2 ? r * .74 : r; p += (i ? 'L' : 'M') + (x + rr * Math.cos(a)).toFixed(1) + ' ' + (y + rr * Math.sin(a)).toFixed(1); } return `<path d="${p}Z" fill="${fill}" ${st(Math.max(1.2, r / 9))}/>${txt ? `<text x="${x}" y="${y + r * .26}" text-anchor="middle" font-family="Futura" font-weight="700" font-size="${r * .72}" fill="${tc}">${txt}</text>` : ''}`; };
const spark = (x, y, r, c = KK.yellow) => `<path d="M${x} ${y - r} L${x + r * .25} ${y - r * .25} L${x + r} ${y} L${x + r * .25} ${y + r * .25} L${x} ${y + r} L${x - r * .25} ${y + r * .25} L${x - r} ${y} L${x - r * .25} ${y - r * .25}Z" fill="${c}" ${st(1.6)}/>`;
const hrt = (x, y, r, c = KK.pink) => `<path d="M${x} ${y + r * .9} C${x - r * 1.6} ${y - r * .2} ${x - r * .8} ${y - r * 1.4} ${x} ${y - r * .45} C${x + r * .8} ${y - r * 1.4} ${x + r * 1.6} ${y - r * .2} ${x} ${y + r * .9}Z" fill="${c}" ${st(1.6)}/>`;
const zz = (x, y, k = 1) => `<text x="${x}" y="${y}" font-family="Marker Felt" font-size="${16 * k}" fill="${INK}">z</text><text x="${x + 10 * k}" y="${y - 12 * k}" font-family="Marker Felt" font-size="${12 * k}" fill="${INK}">z</text>`;
function shoe(x, y, flip = 1) { return `<g transform="translate(${x} ${y}) scale(${flip} 1)"><path d="M-9 -7 Q-10 2 -6 3 L13 3 Q15 -1 10 -3 Q4 -4 2 -9 Q-4 -11 -9 -7Z" fill="#fff" ${st(3)}/><path d="M-6 0 L12 0" stroke="${INKC === 'none' ? '#BBB' : INKC}" stroke-width="1.6"/><path d="M-3 -5 Q3 -3 7 -4" stroke="${KK.green}" stroke-width="2.6" fill="none" stroke-linecap="round"/></g>`; }
const legs = (xl, xr, yt, yb = 184) => `<path d="M${xl} ${yt} Q${xl - 3} ${(yt + yb) / 2} ${xl - 2} ${yb}" fill="none" stroke="${INKC === 'none' ? '#3B2A22' : INKC}" stroke-width="4.5" stroke-linecap="round"/><path d="M${xr} ${yt} Q${xr + 3} ${(yt + yb) / 2} ${xr + 2} ${yb}" fill="none" stroke="${INKC === 'none' ? '#3B2A22' : INKC}" stroke-width="4.5" stroke-linecap="round"/>${shoe(xl - 4, yb + 3, -1)}${shoe(xr + 4, yb + 3, 1)}`;
const arm = (x1, y1, x2, y2, bend = 10) => `<path d="M${x1} ${y1} Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + bend} ${x2} ${y2}" fill="none" stroke="${INKC === 'none' ? '#3B2A22' : INKC}" stroke-width="4.5" stroke-linecap="round"/><circle cx="${x2}" cy="${y2}" r="5.5" fill="#fff" ${st(2.6)}/>`;

function kface(cx, cy, mood = 'happy', k = 1, o = {}) {
  const ex = 13 * k, ink = o.light ? KK.cream : INK; let s = '';
  const cheeks = `<ellipse cx="${cx - ex - 6 * k}" cy="${cy + 9 * k}" rx="${5 * k}" ry="${3 * k}" fill="${KK.pink}" opacity=".7"/><ellipse cx="${cx + ex + 6 * k}" cy="${cy + 9 * k}" rx="${5 * k}" ry="${3 * k}" fill="${KK.pink}" opacity=".7"/>`;
  if (mood === 'thriving') {
    s += `<path d="M${cx - ex - 5 * k} ${cy + 1 * k} Q${cx - ex} ${cy - 7 * k} ${cx - ex + 5 * k} ${cy + 1 * k} M${cx + ex - 5 * k} ${cy + 1 * k} Q${cx + ex} ${cy - 7 * k} ${cx + ex + 5 * k} ${cy + 1 * k}" stroke="${ink}" stroke-width="${3.2 * k}" fill="none" stroke-linecap="round"/>`;
    s += `<path d="M${cx - 8 * k} ${cy + 7 * k} Q${cx} ${cy + 7 * k} ${cx + 8 * k} ${cy + 7 * k} Q${cx + 7 * k} ${cy + 18 * k} ${cx} ${cy + 18 * k} Q${cx - 7 * k} ${cy + 18 * k} ${cx - 8 * k} ${cy + 7 * k}Z" fill="${INK}" stroke="${ink}" stroke-width="${1.5 * k}"/><path d="M${cx - 4 * k} ${cy + 15 * k} Q${cx} ${cy + 11 * k} ${cx + 4 * k} ${cy + 15 * k}" fill="#F07A86"/>` + cheeks;
  } else if (mood === 'sleepy') {
    s += `<path d="M${cx - ex - 5 * k} ${cy} Q${cx - ex} ${cy + 4 * k} ${cx - ex + 5 * k} ${cy} M${cx + ex - 5 * k} ${cy} Q${cx + ex} ${cy + 4 * k} ${cx + ex + 5 * k} ${cy}" stroke="${ink}" stroke-width="${3 * k}" fill="none" stroke-linecap="round"/><ellipse cx="${cx}" cy="${cy + 12 * k}" rx="${3.2 * k}" ry="${4 * k}" fill="${INK}" stroke="${ink}" stroke-width="${1.2 * k}"/>`;
  } else {
    const ry = mood === 'okay' ? 4.2 : 6.2, rx = mood === 'okay' ? 4 : 4.8;
    s += `<ellipse cx="${cx - ex}" cy="${cy}" rx="${rx * k}" ry="${ry * k}" fill="${INK}" ${o.light ? `stroke="${KK.cream}" stroke-width="${1.4 * k}"` : ''}/><ellipse cx="${cx + ex}" cy="${cy}" rx="${rx * k}" ry="${ry * k}" fill="${INK}" ${o.light ? `stroke="${KK.cream}" stroke-width="${1.4 * k}"` : ''}/>`;
    if (mood !== 'okay') s += `<circle cx="${cx - ex + 1.6 * k}" cy="${cy - 2.4 * k}" r="${1.8 * k}" fill="#fff"/><circle cx="${cx + ex + 1.6 * k}" cy="${cy - 2.4 * k}" r="${1.8 * k}" fill="#fff"/>`;
    if (mood === 'happy') s += `<path d="M${cx - 7 * k} ${cy + 9 * k} Q${cx} ${cy + 16 * k} ${cx + 7 * k} ${cy + 9 * k}" stroke="${ink}" stroke-width="${3 * k}" fill="none" stroke-linecap="round"/>` + cheeks;
    if (mood === 'okay') s += `<path d="M${cx - 6 * k} ${cy + 11 * k} L${cx + 6 * k} ${cy + 10 * k}" stroke="${ink}" stroke-width="${3 * k}" stroke-linecap="round"/>`;
    if (mood === 'sad') s += `<path d="M${cx - 7 * k} ${cy + 14 * k} Q${cx} ${cy + 8 * k} ${cx + 7 * k} ${cy + 14 * k}" stroke="${ink}" stroke-width="${3 * k}" fill="none" stroke-linecap="round"/><path d="M${cx - ex - 7 * k} ${cy - 11 * k} L${cx - ex + 4 * k} ${cy - 8 * k} M${cx + ex + 7 * k} ${cy - 11 * k} L${cx + ex - 4 * k} ${cy - 8 * k}" stroke="${ink}" stroke-width="${2.6 * k}" stroke-linecap="round"/><path d="M${cx + ex + 3 * k} ${cy + 6 * k} q${-3 * k} ${6 * k} 0 ${8 * k} q${3 * k} ${-2 * k} 0 ${-8 * k}Z" fill="#7CC4F0" ${st(1.2)}/>`;
  }
  return s;
}

/* ---------------- Kanzy ---------------- */
const LIQ = {
  koffee: [['#5A3220', .34], ['#B9875A', .78], ['#EBD9BB', 1]],
  matcha: [['#3E8A3A', .36], ['#8CC56A', .8], ['#EEF3DA', 1]],
  gold: [['#A8781E', .36], ['#E2B649', .8], ['#FFF0B8', 1]],
  dirty: [['#5A3220', .42], ['#86C064', 1]],
  pinky: [['#F27BA0', .45], ['#9ED07C', 1]],
  choko: [['#3B2014', .5], ['#7A4A2E', .9], ['#FFF6EA', 1]],
  karamel: [['#8A4E1E', .4], ['#D69A55', .85], ['#F6E2C0', 1]]
};
const MOODFILL = { thriving: 1, happy: .86, okay: .6, sleepy: .38, sad: .2 };

function kanBody(o = {}) {
  const x0 = 64, x1 = 136, y0 = 66, y1 = 168, f = o.fill ?? MOODFILL[o.mood || 'happy'];
  const id = uid('kc'); let s = '';
  const glass = o.flat ? KK.cream : '#EFF6F6';
  s += `<defs><clipPath id="${id}"><rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" rx="12"/></clipPath></defs>`;
  s += `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" rx="12" fill="${glass}" ${o.flat ? '' : 'fill-opacity=".85"'}/>`;
  const top = y1 - (y1 - y0 - 6) * f; const layers = LIQ[o.liq || 'koffee'];
  let g = ''; let prev = y1;
  layers.forEach(([c, t]) => { const yy = y1 - (y1 - top) * t; g += `<rect x="${x0}" y="${yy}" width="${x1 - x0}" height="${prev - yy + 1}" fill="${c}"/>`; prev = yy; });
  if (f > .45 && !o.flat) g += [[78, top + 14, 10], [104, top + 24, -8], [120, top + 8, 14]].map(([x, y, r]) => `<rect x="${x}" y="${y}" width="15" height="14" rx="3.5" fill="#fff" fill-opacity=".45" stroke="#fff" stroke-opacity=".8" stroke-width="1.2" transform="rotate(${r} ${x + 7} ${y + 7})"/>`).join('');
  if (o.overflow) g += `<path d="M${x0} ${top} Q${x0 + 10} ${top - 9} ${x0 + 20} ${top - 2} Q${x0 + 32} ${top - 12} ${x0 + 44} ${top - 2} Q${x0 + 58} ${top - 10} ${x1} ${top}Z" fill="${layers[layers.length - 1][0]}"/>`;
  s += `<g clip-path="url(#${id})">${g}</g>`;
  if (!o.flat) s += `<path d="M73 78 L73 156" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".6"/><path d="M73 162 L73 163" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".6"/>`;
  s += `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" rx="12" fill="none" ${st()}/>`;
  // lid
  const lidC = o.lid || '#D5DCE0';
  s += `<rect x="60" y="58" width="80" height="13" rx="5" fill="${lidC}" ${st(3.4)}/><path d="M66 64.5 L134 64.5" stroke="#fff" stroke-width="1.6" opacity=".7"/>`;
  s += `<path d="M92 58 Q92 47 101 47 Q110 47 110 58" fill="none" stroke="${INKC === 'none' ? '#9AA4AA' : INKC}" stroke-width="3.2"/><ellipse cx="101" cy="52" rx="4" ry="2.6" fill="${glass}" ${st(1.8)}/>`;
  // sticker
  if (!o.noLabel) s += o.label === 'burst' ? burst(118, 146, 15) : `<circle cx="118" cy="147" r="14.5" fill="${KK.green}" ${st(2.6)}/><text x="118" y="151.5" text-anchor="middle" font-family="Futura" font-weight="700" font-size="12.5" fill="${KK.cream}">KK</text>`;
  return s;
}

function kanzy(p, mood = 'happy', o = {}) {
  const prevInk = INKC; if (o.flat) INKC = 'none'; else if (o.ink) INKC = o.ink;
  const sc = o.sc ?? [.62, .74, .78, .9, 1, 1, 1, 1, 1, 1.05][p - 1];
  let s = '', back = '', front = '';
  if (!o.noShadow) s += `<ellipse cx="100" cy="190" rx="50" ry="6.5" fill="#000" opacity=".14"/>`;
  const acc = new Set(o.acc || []);
  const happyArms = mood === 'thriving';
  if (p <= 2) {
    // bean
    const fill = p === 1 ? '#9DB46A' : '#6B3B22', dark = p === 1 ? '#7E9650' : '#4A2716';
    s += legs(88, 112, 168, 182);
    s += arm(62, 128, happyArms ? 40 : 46, happyArms ? 100 : 146, happyArms ? -6 : 6) + arm(138, 128, happyArms ? 160 : 154, happyArms ? 100 : 146, happyArms ? -6 : 6);
    s += `<ellipse cx="100" cy="124" rx="42" ry="50" fill="${fill}" ${st()}/>`;
    s += `<path d="M122 82 Q104 104 118 128 Q132 150 112 170" fill="none" stroke="${dark}" stroke-width="5" stroke-linecap="round"/>`;
    s += `<ellipse cx="84" cy="96" rx="9" ry="14" fill="#fff" opacity=".22" transform="rotate(-20 84 96)"/>`;
    s += kface(94, 124, mood, 1, { light: p === 2 });
    if (p === 1) s += `<path d="M100 75 Q98 62 102 52" stroke="#3E8A3A" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M101 58 Q86 48 80 56 Q90 66 101 58Z" fill="#6DBE5A" ${st(2.6)}/><path d="M102 54 Q114 40 122 48 Q114 60 102 54Z" fill="#6DBE5A" ${st(2.6)}/>`;
    if (p === 2) s += `<path d="M66 80 Q74 66 100 66 Q124 66 132 78" fill="none"/><g transform="translate(100 82) rotate(-6)"><rect x="-30" y="-8" width="24" height="14" rx="6" fill="#1E1E24" ${st(2.6)}/><rect x="6" y="-8" width="24" height="14" rx="6" fill="#1E1E24" ${st(2.6)}/><path d="M-6 -2 L6 -2" stroke="${INK}" stroke-width="3"/><path d="M-24 -4 L-16 -4" stroke="#fff" stroke-width="2" opacity=".6"/></g>` + [0, 1, 2].map(i => `<path d="M${84 + i * 16} 56 q-6 -8 0 -16 q6 -8 0 -16" stroke="#B9A89A" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>`).join('');
  } else if (p === 3) {
    s += legs(88, 112, 166, 182);
    s += arm(70, 124, 46, 140, 8) + arm(130, 124, 156, 140, 8);
    s += `<path d="M64 82 L136 82 L128 166 Q100 172 72 166Z" fill="#EFF6F6" fill-opacity=".85" ${st()}/>`;
    s += `<path d="M69 124 L131 124 L128 162 Q100 168 72 162Z" fill="#3A1F12"/><path d="M69 124 L131 124 L130 134 L70 134Z" fill="#C68A4C"/>`;
    s += `<path d="M64 82 L136 82 L128 166 Q100 172 72 166Z" fill="none" ${st()}/><path d="M74 92 L78 150" stroke="#fff" stroke-width="4" opacity=".7" stroke-linecap="round"/>`;
    s += kface(100, 104, mood, .95);
    s += `<path d="M64 82 L136 82" stroke="${INKC === 'none' ? '#AAB' : INKC}" stroke-width="5" stroke-linecap="round"/>`;
  } else if (p === 4) {
    s += legs(88, 112, 166, 182);
    s += arm(70, 126, 46, 142, 8) + arm(130, 126, 156, 142, 8);
    const id = uid('cp');
    s += `<defs><clipPath id="${id}"><path d="M62 78 L138 78 L128 168 L72 168Z"/></clipPath></defs><path d="M62 78 L138 78 L128 168 L72 168Z" fill="#EFF6F6" fill-opacity=".8"/>`;
    s += `<g clip-path="url(#${id})"><rect x="60" y="${98 - (MOODFILL[mood] - .86) * 60}" width="80" height="80" fill="#C99A6A"/><rect x="60" y="140" width="80" height="40" fill="#6B3E22"/>${[[76, 104, 12], [104, 112, -10]].map(([x, y, r]) => `<rect x="${x}" y="${y}" width="15" height="14" rx="3.5" fill="#fff" fill-opacity=".45" stroke="#fff" stroke-width="1.2" transform="rotate(${r} ${x + 7} ${y + 7})"/>`).join('')}</g>`;
    s += `<path d="M62 78 L138 78 L128 168 L72 168Z" fill="none" ${st()}/><path d="M72 88 L78 156" stroke="#fff" stroke-width="4" opacity=".7" stroke-linecap="round"/>`;
    s += `<path d="M112 70 L126 22" stroke="${KK.green}" stroke-width="7" stroke-linecap="round"/><path d="M112 70 L126 22" stroke="${INKC === 'none' ? 'none' : INKC}" stroke-width="1.6" opacity=".5"/>`;
    s += `<path d="M58 80 Q60 56 100 54 Q140 56 142 80Z" fill="#F3F7F8" fill-opacity=".9" ${st(3.4)}/><rect x="56" y="76" width="88" height="8" rx="4" fill="#E2E8EA" ${st(3)}/>`;
    s += kface(100, 116, mood, .95);
    s += burst(116, 150, 13);
  } else {
    // the Kan (phases 5-10)
    if (acc.has('cape')) back += `<path d="M66 76 Q30 130 44 184 L156 184 Q170 130 134 76Z" fill="${KK.maroon}" ${st(3.4)}/><path d="M60 180 L140 180" stroke="${KK.yellow}" stroke-width="3"/>`;
    s += back;
    s += legs(86, 114, 166, 182);
    let lArm = arm(64, 120, happyArms ? 38 : 44, happyArms ? 92 : 140, happyArms ? -8 : 8), rArm = arm(136, 120, happyArms ? 162 : 156, happyArms ? 92 : 140, happyArms ? -8 : 8);
    if (acc.has('pitcher') || acc.has('vinyl') || acc.has('whisk') || acc.has('laptop') || acc.has('book') || acc.has('fanous') || acc.has('rose')) rArm = arm(136, 120, 158, 124, 6);
    if (acc.has('tote')) lArm = arm(64, 120, 46, 134, 6);
    s += kanBody({ ...o, mood });
    s += kface(100, 106, mood, 1);
    if (acc.has('apron')) s += `<path d="M70 124 L130 124 L132 166 Q100 170 68 166Z" fill="${KK.maroon}" ${st(3.2)}/><path d="M70 124 Q78 112 86 110 M130 124 Q122 112 114 110" stroke="${KK.maroon}" stroke-width="3" fill="none"/><rect x="88" y="136" width="24" height="16" rx="3" fill="${KK.maroon}" ${st(2.2)}/><text x="100" y="148" text-anchor="middle" font-family="Futura" font-weight="700" font-size="9.5" fill="${KK.cream}">KK</text>`;
    if (acc.has('shades')) s += `<g transform="translate(100 104)"><path d="M-30 -8 L-4 -8 L-6 6 Q-18 10 -28 4Z" fill="#141418" ${st(2.6)}/><path d="M30 -8 L4 -8 L6 6 Q18 10 28 4Z" fill="#141418" ${st(2.6)}/><path d="M-4 -6 L4 -6" stroke="${INK}" stroke-width="3"/><path d="M-24 -4 L-14 -4" stroke="#fff" stroke-width="2" opacity=".7"/><path d="M10 -4 L20 -4" stroke="#fff" stroke-width="2" opacity=".7"/></g>`;
    if (acc.has('headphones')) s += `<path d="M58 104 Q56 40 100 38 Q144 40 142 104" fill="none" stroke="${INK}" stroke-width="7"/><path d="M58 104 Q56 40 100 38 Q144 40 142 104" fill="none" stroke="${KK.pink}" stroke-width="3.4"/><rect x="48" y="90" width="18" height="30" rx="8" fill="${KK.pink}" ${st(3)}/><rect x="134" y="90" width="18" height="30" rx="8" fill="${KK.pink}" ${st(3)}/>`;
    if (acc.has('crown')) s += `<g transform="translate(100 40)">${burst(0, 0, 21, KK.yellow, 'KK', KK.maroon, 10)}</g>`;
    if (acc.has('bow')) s += `<g transform="translate(124 56)"><path d="M0 0 L-14 -9 L-14 9Z M0 0 L14 -9 L14 9Z" fill="${KK.pink}" ${st(2.6)}/><circle r="4" fill="${KK.pink}" ${st(2.4)}/></g>`;
    if (acc.has('beanie')) s += `<path d="M62 62 Q62 26 100 26 Q138 26 138 62Z" fill="${KK.red}" ${st(3.2)}/><rect x="58" y="56" width="84" height="12" rx="5" fill="#B81F2A" ${st(3)}/><circle cx="100" cy="24" r="8" fill="${KK.cream}" ${st(2.6)}/>`;
    if (acc.has('scarf')) s += `<path d="M62 120 Q100 132 138 120 L138 132 Q100 144 62 132Z" fill="${KK.red}" ${st(3)}/><path d="M120 130 L126 160 L114 160 L112 132" fill="${KK.red}" ${st(3)}/><path d="M70 124 L70 134 M84 128 L84 138 M98 130 L98 140" stroke="${KK.cream}" stroke-width="3"/>`;
    if (acc.has('float')) front += `<ellipse cx="100" cy="160" rx="56" ry="15" fill="none" stroke="${INK}" stroke-width="15"/><ellipse cx="100" cy="160" rx="56" ry="15" fill="none" stroke="${KK.pink}" stroke-width="10" stroke-dasharray="22 14"/><ellipse cx="100" cy="160" rx="56" ry="15" fill="none" stroke="#fff" stroke-width="10" stroke-dasharray="14 22" stroke-dashoffset="22"/>`;
    if (acc.has('sunhat')) s += `<ellipse cx="100" cy="60" rx="56" ry="10" fill="#F2D27A" ${st(3)}/><path d="M72 58 Q72 32 100 32 Q128 32 128 58Z" fill="#F2D27A" ${st(3)}/><path d="M73 52 L127 52" stroke="${KK.pink}" stroke-width="5"/>`;
    s += lArm + rArm;
    if (acc.has('pitcher')) s += `<g transform="translate(166 120)"><path d="M-9 -12 L9 -12 L11 14 L-11 14Z" fill="#DDE3E6" ${st(2.8)}/><path d="M-9 -12 L-15 -18" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="M11 -6 Q20 0 11 8" fill="none" stroke="${INK}" stroke-width="3"/></g><g transform="translate(36 150)"><path d="M-12 -6 L12 -6 Q12 10 0 10 Q-12 10 -12 -6Z" fill="#fff" ${st(2.6)}/><ellipse cx="0" cy="-6" rx="12" ry="3.5" fill="#C99A6A" ${st(2)}/><path d="M-3 -6 q3 -3 6 0 q-3 3 -6 0" fill="#fff"/></g>`;
    if (acc.has('tote')) s += `<g transform="translate(40 146)"><path d="M-6 -18 Q0 -30 6 -18" fill="none" stroke="${INK}" stroke-width="3"/><rect x="-16" y="-18" width="32" height="34" rx="3" fill="${KK.cream}" ${st(2.8)}/><text x="0" y="5" text-anchor="middle" font-family="Futura" font-weight="700" font-size="11" fill="${KK.green}">KK</text></g>`;
    if (acc.has('laptop')) s += `<g transform="translate(166 132) rotate(-8)"><rect x="-14" y="-20" width="30" height="22" rx="3" fill="#C9CED2" ${st(2.8)}/><rect x="-18" y="2" width="38" height="5" rx="2" fill="#AEB4B8" ${st(2.4)}/>${burst(1, -9, 6, KK.green, '', '', 8)}</g>`;
    if (acc.has('vinyl')) s += `<g transform="translate(168 120)"><circle r="17" fill="#18181C" ${st(2.6)}/><circle r="11" fill="none" stroke="#444" stroke-width="1"/><circle r="5.5" fill="${KK.pink}"/><circle r="1.4" fill="#18181C"/></g>`;
    if (acc.has('whisk')) s += `<g transform="translate(166 116) rotate(14)"><rect x="-3" y="2" width="6" height="22" rx="2" fill="#C9A26A" ${st(2.2)}/>${[-8, -4, 0, 4, 8].map(d => `<path d="M0 2 Q${d * 1.4} -14 ${d * .6} -24" stroke="#D8B884" stroke-width="2" fill="none"/>`).join('')}</g>`;
    if (acc.has('book')) s += `<g transform="translate(166 128) rotate(10)"><rect x="-14" y="-16" width="28" height="32" rx="2" fill="${KK.navy}" ${st(2.6)}/><rect x="-10" y="-12" width="20" height="5" fill="${KK.cream}"/></g>`;
    if (acc.has('fanous')) s += `<g transform="translate(166 132)"><path d="M0 -26 L0 -18" stroke="${INK}" stroke-width="2.4"/><path d="M-10 -18 L10 -18 L13 -8 L9 12 L-9 12 L-13 -8Z" fill="${KK.yellow}" ${st(2.6)}/><path d="M-6 -10 L6 -10 L5 6 L-5 6Z" fill="#FFF3B0"/><path d="M-11 16 L11 16" stroke="${INK}" stroke-width="3"/></g>`;
    if (acc.has('rose')) s += `<g transform="translate(166 120) rotate(12)"><path d="M0 0 L0 30" stroke="#3E8A3A" stroke-width="3"/><circle r="8" fill="${KK.red}" ${st(2.2)}/></g>`;
    if (acc.has('chain')) s += `<path d="M78 124 Q100 140 122 124" fill="none" stroke="${KK.yellow}" stroke-width="4" stroke-dasharray="3 2"/>${burst(100, 138, 7, KK.yellow, '', '', 8)}`;
    s += front;
  }
  if (mood === 'thriving' && !o.quiet) s += spark(36, 50, 8) + spark(168, 40, 6, KK.pink) + hrt(160, 70, 6) + spark(30, 98, 5, KK.green);
  if (mood === 'sleepy' && !o.quiet) s += zz(146, 54);
  if (mood === 'sad' && !o.quiet) s += `<path d="M146 46 q8 -14 18 -4 q8 -12 16 2 q8 2 2 12 l-38 0 q-8 -4 2 -10Z" fill="#B9C3CC" ${st(2.2)}/>`;
  INKC = prevInk;
  return scG(s, sc);
}

/* ---------------- the family & the klub ---------------- */
const mattie = (mood = 'happy', o = {}) => kanzy(5, mood, { liq: 'matcha', acc: ['bow'], quiet: true, ...o });
const miniKan = (liq, mood = 'happy', o = {}) => kanzy(5, mood, { liq, sc: .62, quiet: true, ...o });
function kroi(mood = 'happy', sc = .8) {
  let s = `<ellipse cx="100" cy="190" rx="44" ry="6" fill="#000" opacity=".14"/>` + legs(88, 112, 160, 182);
  const segs = [[-58, 132, 16, 22, -40], [-30, 118, 22, 30, -18], [0, 112, 26, 34, 0], [30, 118, 22, 30, 18], [58, 132, 16, 22, 40]];
  segs.forEach(([dx, cy, rx, ry, r]) => s += `<ellipse cx="${100 + dx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#E9A94B" transform="rotate(${r} ${100 + dx} ${cy})" ${st()}/>`);
  s += `<ellipse cx="100" cy="112" rx="26" ry="34" fill="#F0B95C" ${st()}/><path d="M86 90 Q100 84 114 90" stroke="#C98428" stroke-width="3" fill="none"/>` + kface(100, 116, mood, .85);
  return scG(s, sc);
}
function bagel(mood = 'happy', sc = .82) {
  let s = `<ellipse cx="100" cy="190" rx="46" ry="6" fill="#000" opacity=".14"/>` + legs(86, 114, 162, 182);
  s += `<circle cx="100" cy="118" r="50" fill="#D99A55" ${st()}/><path d="M56 104 Q100 76 144 104" stroke="#B87A3A" stroke-width="5" fill="none" opacity=".6"/><circle cx="100" cy="128" r="14" fill="${KK.paper}" ${st()}/>`;
  [[72, 92], [86, 80], [116, 82], [130, 96], [64, 128], [136, 130], [80, 152], [120, 154], [100, 74]].forEach(([x, y], i) => s += `<ellipse cx="${x}" cy="${y}" rx="2.6" ry="1.4" fill="#FFF6DE" transform="rotate(${i * 40} ${x} ${y})"/>`);
  s += kface(100, 102, mood, .85);
  return scG(s, sc);
}
function eggy(mood = 'happy', sc = .82) {
  let s = `<ellipse cx="100" cy="190" rx="48" ry="6" fill="#000" opacity=".14"/>` + legs(86, 114, 160, 182);
  s += `<path d="M48 130 Q40 92 74 86 Q90 64 120 78 Q156 80 154 116 Q166 150 130 160 Q100 176 72 160 Q40 156 48 130Z" fill="#FFFDF6" ${st()}/>`;
  s += `<circle cx="104" cy="118" r="28" fill="#FFC12E" ${st()}/><ellipse cx="94" cy="106" rx="8" ry="5" fill="#fff" opacity=".6"/>` + kface(104, 120, mood, .8);
  return scG(s, sc);
}
function stacks(mood = 'happy', sc = .82) {
  let s = `<ellipse cx="100" cy="190" rx="50" ry="6" fill="#000" opacity=".14"/>` + legs(86, 114, 168, 182);
  [150, 128, 106].forEach(y => s += `<ellipse cx="100" cy="${y}" rx="50" ry="15" fill="#E6A55A" ${st()}/><path d="M54 ${y - 2} Q100 ${y + 12} 146 ${y - 2}" stroke="#F6D398" stroke-width="3" fill="none"/>`);
  s += `<ellipse cx="100" cy="100" rx="46" ry="12" fill="#B4682A" ${st(3)}/><path d="M64 104 Q60 122 66 126 Q70 116 72 106 M128 104 Q134 120 130 130 Q124 118 122 106" fill="#B4682A" ${st(2.4)}/><rect x="90" y="84" width="20" height="13" rx="3" fill="#FFE27A" ${st(2.6)}/>` + kface(100, 132, mood, .8);
  return scG(s, sc);
}

/* ---------------- pets ---------------- */
function pup(o = {}) { // Karamel the dachshund
  let s = `<ellipse cx="100" cy="190" rx="56" ry="6" fill="#000" opacity=".14"/>`;
  s += `<path d="M44 150 Q30 136 40 126" stroke="${INK}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M44 150 Q30 136 40 126" stroke="#C98A4B" stroke-width="4.5" fill="none" stroke-linecap="round"/>`;
  s += [62, 80, 118, 136].map(x => `<rect x="${x - 6}" y="158" width="12" height="28" rx="5" fill="#B57438" ${st(3)}/>`).join('');
  s += `<rect x="44" y="128" width="104" height="44" rx="22" fill="#C98A4B" ${st()}/>`;
  s += `<path d="M120 128 L140 132" stroke="${KK.green}" stroke-width="6"/>${burst(136, 140, 6, KK.yellow, '', '', 8)}`;
  s += `<ellipse cx="150" cy="112" rx="26" ry="23" fill="#C98A4B" ${st()}/><ellipse cx="172" cy="122" rx="12" ry="9" fill="#E2B07A" ${st(3)}/><ellipse cx="182" cy="118" rx="4.5" ry="3.5" fill="${INK}"/>`;
  s += `<path d="M134 96 Q120 106 126 134 Q138 130 140 104Z" fill="#8A5326" ${st(3)}/>` + `<ellipse cx="156" cy="108" rx="3.6" ry="4.6" fill="${INK}"/><circle cx="157" cy="106" r="1.3" fill="#fff"/>`;
  if (o.fez) s += `<g transform="translate(152 88) rotate(-10)">${burst(0, 0, 10, KK.green, '', '', 8)}</g>`;
  return scG(s, o.sc || 1);
}
function parakeet(o = {}) { // Pistachio
  let s = `<ellipse cx="100" cy="190" rx="34" ry="6" fill="#000" opacity=".14"/>`;
  s += `<path d="M100 186 L100 168" stroke="#8A5326" stroke-width="5"/><path d="M66 168 L134 168" stroke="#8A5326" stroke-width="7" stroke-linecap="round"/>`;
  s += `<path d="M110 140 L132 186 L118 186Z" fill="#3E8A3A" ${st(3)}/>`;
  s += `<ellipse cx="100" cy="134" rx="32" ry="36" fill="#8CC56A" ${st()}/><path d="M108 120 Q134 132 124 158 Q108 150 108 120Z" fill="#5FA046" ${st(3)}/>`;
  s += `<circle cx="96" cy="96" r="24" fill="#CFE88A" ${st()}/><path d="M76 92 Q96 70 118 90" fill="#8CC56A"/><path d="M80 104 Q76 112 84 112" fill="none"/>`;
  s += `<path d="M110 100 Q124 104 112 114 Q106 108 110 100Z" fill="${KK.orange}" ${st(2.6)}/><ellipse cx="94" cy="96" rx="3.8" ry="4.8" fill="${INK}"/><circle cx="95" cy="94" r="1.3" fill="#fff"/><circle cx="84" cy="108" r="4" fill="${KK.pink}" opacity=".6"/>`;
  s += `<path d="M86 168 l-4 6 M92 168 l0 7 M108 168 l0 7 M114 168 l4 6" stroke="${KK.orange}" stroke-width="3" stroke-linecap="round"/>`;
  return scG(s, o.sc || 1);
}
function marsh(o = {}) { // Marsh the cat
  let s = `<ellipse cx="100" cy="190" rx="48" ry="6" fill="#000" opacity=".14"/>`;
  s += `<path d="M138 170 Q170 160 160 130" stroke="${INK}" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M138 170 Q170 160 160 130" stroke="#FFFDF6" stroke-width="7" fill="none" stroke-linecap="round"/>`;
  s += `<path d="M58 186 Q52 130 100 128 Q148 130 142 186Z" fill="#FFFDF6" ${st()}/><ellipse cx="80" cy="150" rx="10" ry="8" fill="#8A5A3C" opacity=".8"/><ellipse cx="124" cy="166" rx="8" ry="6" fill="#8A5A3C" opacity=".8"/>`;
  s += `<path d="M64 92 L66 56 L88 76Z M136 92 L134 56 L112 76Z" fill="#FFFDF6" ${st()}/><path d="M70 82 L70 64 L82 76Z M130 82 L130 64 L118 76Z" fill="${KK.pink}"/>`;
  s += `<ellipse cx="100" cy="102" rx="40" ry="32" fill="#FFFDF6" ${st()}/><ellipse cx="118" cy="88" rx="9" ry="7" fill="#8A5A3C" opacity=".8"/>`;
  s += kface(100, 102, o.mood || 'happy', .85) + `<path d="M60 108 L44 104 M60 114 L44 116 M140 108 L156 104 M140 114 L156 116" stroke="${INK}" stroke-width="2"/>`;
  if (o.mug) s += `<g transform="translate(100 170)"><rect x="-14" y="-14" width="28" height="22" rx="4" fill="${KK.red}" ${st(2.6)}/><circle cx="-5" cy="-16" r="4" fill="#fff" ${st(1.6)}/><circle cx="5" cy="-17" r="4" fill="#fff" ${st(1.6)}/></g>`;
  return scG(s, o.sc || 1);
}
function crab(o = {}) { // Telal the hermit crab in a mini Kan
  let s = `<ellipse cx="100" cy="190" rx="50" ry="6" fill="#000" opacity=".14"/>`;
  s += [56, 70, 130, 144].map((x, i) => `<path d="M${x} 164 Q${x + (i < 2 ? -10 : 10)} 176 ${x + (i < 2 ? -6 : 6)} 188" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/>`).join('');
  s += `<g transform="translate(118 60) scale(.62)">${kanBody({ fill: .7, mood: 'happy', liq: 'koffee' })}</g>`;
  s += `<ellipse cx="88" cy="160" rx="42" ry="22" fill="${KK.orange}" ${st()}/>`;
  s += `<path d="M48 150 Q28 138 34 118" stroke="${INK}" stroke-width="5" fill="none"/><path d="M28 112 Q22 100 34 96 Q46 98 40 112 L34 106Z" fill="${KK.orange}" ${st(3)}/>`;
  s += `<path d="M76 142 L72 120 M98 142 L102 120" stroke="${INK}" stroke-width="4"/><circle cx="72" cy="118" r="7" fill="#fff" ${st(2.6)}/><circle cx="102" cy="118" r="7" fill="#fff" ${st(2.6)}/><circle cx="73" cy="119" r="3.2" fill="${INK}"/><circle cx="103" cy="119" r="3.2" fill="${INK}"/>`;
  s += `<path d="M78 166 Q88 174 98 166" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  if (o.shades) s += `<path d="M62 114 L112 114" stroke="${INK}" stroke-width="3"/><rect x="62" y="112" width="18" height="11" rx="4" fill="#141418"/><rect x="93" y="112" width="18" height="11" rx="4" fill="#141418"/>`;
  return scG(s, o.sc || 1);
}

/* ---------------- phases ---------------- */
const PH = [
  { n: 'Lil Bean', kk: 'Born on the farm', p: 1, o: {}, bg: 'farm', tag: 'A raw green bean with a sprout' },
  { n: 'Roasty', kk: 'Fresh out the roaster', p: 2, o: {}, bg: 'roastery', tag: 'Roasted, toasted, wearing shades' },
  { n: 'Shotty', kk: 'Pulled as an espresso', p: 3, o: {}, bg: 'bar', tag: 'A tiny shot with a big attitude' },
  { n: 'Kup', kk: 'The classic iced cup', p: 4, o: {}, bg: 'counter', tag: 'The way everyone used to drink it' },
  { n: 'Koffee Kan', kk: 'Kulture shock: the Kan', p: 5, o: { label: 'burst' }, bg: 'cafe', tag: 'Becomes the iconic Koffee Kan' },
  { n: 'Matcha Maxxer', kk: 'Discovers matcha', p: 6, o: { liq: 'matcha', acc: ['whisk'] }, bg: 'matcha', tag: 'Green era. Whisk in hand' },
  { n: 'Barista', kk: 'Gets behind the bar', p: 7, o: { acc: ['apron', 'pitcher'] }, bg: 'bar', tag: 'Apron on, pouring latte art' },
  { n: 'Main Kharacter', kk: 'Work from KK', p: 8, o: { acc: ['shades', 'tote', 'laptop'] }, bg: 'work', tag: '30% vibe, 70% caffeine' },
  { n: 'DJ Kanzy', kk: 'Summer in Sahel', p: 9, o: { acc: ['headphones', 'vinyl', 'chain'] }, bg: 'sahel', tag: 'On the decks at the beach branch' },
  { n: 'Kulture Ikon', kk: 'Klub legend', p: 10, o: { liq: 'gold', acc: ['crown', 'cape'], lid: '#F2D27A', label: 'burst' }, bg: 'ikon', tag: 'A golden Kan with a crown' }
];
const phaseChar = (i, mood = 'happy', extra = {}) => kanzy(PH[i].p, mood, { ...PH[i].o, ...extra, acc: [...(PH[i].o.acc || []), ...(extra.acc || [])] });
const INC = [1, 2, 2, 2, 3, 3, 4, 4, 5, 6];
const VIS = []; { let v = 0; for (let ph = 0; ph < 10; ph++) for (let l = 0; l < 5; l++) { v += (ph === 0 && l === 0) ? 1 : INC[ph]; VIS.push(v); } }
const REW = {
  1: 'Welcome · free extra shot', 5: 'Free All Butter Kroissant', 10: 'Free Iced Latte', 15: 'Free Kinder Kookie', 20: 'Free KK Latte',
  25: 'Your own Koffee Kan, on us', 30: 'Free Iced Spanish Matcha', 35: 'Free Pistachio Kroissant', 40: 'Free KK Egg Plate', 45: 'Free Bomb KK Pancakes', 50: 'Golden Kard · free drink every week for a month'
};
const EXTRA = { 18: '🥐 Klub: Kroi joins', 23: 'Double-XP day', 31: '💚 Mattie appears', 33: '🥯 Klub: Big Bagel', 38: '🍳 Klub: Eggy', 41: '👶 Baby Dirty', 43: '🥞 Klub: Stacks', 44: '👶 Baby Pinky', 47: '✨ Golden lid' };
const FILL_EXTRA = ['Sticker', 'New pose', 'Badge', 'Double-XP day', 'Scene item', 'Outfit', 'Secret menu', 'Priority pickup'];

/* ---------------- scenes ---------------- */
function sceneBg(type, W = 256, H = 112) {
  const fl = H - 14; let s = '';
  const wall = (a, b) => { const g = lg([a, b]); return `<defs>${g.def}</defs><rect width="${W}" height="${H}" fill="${g.url}"/>`; };
  const tiles = (y, c1, c2) => { let t = `<rect x="0" y="${y}" width="${W}" height="${fl - y}" fill="${c1}"/>`; for (let x = 0; x < W; x += 12) t += `<path d="M${x} ${y} L${x} ${fl}" stroke="${c2}" stroke-width=".8"/>`; for (let yy = y; yy < fl; yy += 12) t += `<path d="M0 ${yy} L${W} ${yy}" stroke="${c2}" stroke-width=".8"/>`; return t; };
  const floor = (c = '#E9DCC4', d = '#D8C6A6') => `<rect y="${fl}" width="${W}" height="14" fill="${c}"/>${Array.from({ length: 14 }, (_, i) => `<circle cx="${(i * 37) % W}" cy="${fl + 4 + (i * 5) % 9}" r="${1 + i % 2}" fill="${d}"/>`).join('')}<path d="M0 ${fl} L${W} ${fl}" stroke="${INK}" stroke-width="1.4"/>`;
  const neon = (x, y, t, c = KK.pink, sz = 13) => `<text x="${x}" y="${y}" font-family="Marker Felt" font-size="${sz}" fill="none" stroke="${c}" stroke-width="3" opacity=".5" filter="url(#glow)" text-anchor="middle">${t}</text><text x="${x}" y="${y}" font-family="Marker Felt" font-size="${sz}" fill="#FFF0F6" stroke="${c}" stroke-width=".8" text-anchor="middle">${t}</text>`;
  const plant = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-9 0 L9 0 L7 -16 L-7 -16Z" fill="${KK.cream}" stroke="${INK}" stroke-width="1.4"/>${[[-14, -30, -30], [0, -40, 0], [14, -30, 30], [-6, -24, -15], [8, -26, 15]].map(([dx, dy, r]) => `<ellipse cx="${dx}" cy="${dy}" rx="7" ry="13" fill="#3E9A48" stroke="${INK}" stroke-width="1.2" transform="rotate(${r} ${dx} ${dy})"/>`).join('')}</g>`;
  if (type === 'farm') { s += wall('#CFEAF7', '#F4F0D6') + `<circle cx="210" cy="26" r="13" fill="${KK.yellow}" opacity=".9"/>` + [0, 1, 2].map(i => `<path d="M${-20 + i * 100} ${fl} Q${30 + i * 100} ${fl - 46} ${90 + i * 100} ${fl}" fill="${['#8FC77A', '#7AB866', '#9ED08A'][i]}"/>`).join('') + [30, 70, 180, 222].map(x => `<g transform="translate(${x} ${fl - 18})"><path d="M0 18 L0 -6" stroke="#5C3A22" stroke-width="2.4"/><ellipse cx="-6" cy="-4" rx="7" ry="4" fill="#3E8A3A"/><ellipse cx="6" cy="-10" rx="7" ry="4" fill="#3E8A3A"/><circle cx="-2" cy="4" r="2.6" fill="${KK.red}"/><circle cx="3" cy="2" r="2.6" fill="${KK.red}"/></g>`).join('') + floor('#C9A878', '#B08E5E'); }
  if (type === 'roastery') { s += wall('#F6E6CC', '#EBCFA6') + `<rect x="168" y="18" width="52" height="${fl - 18}" rx="6" fill="#8C3A2E" stroke="${INK}" stroke-width="1.6"/><circle cx="194" cy="52" r="15" fill="#3A2A24" stroke="${INK}" stroke-width="1.6"/><circle cx="194" cy="52" r="9" fill="#5A3A2A"/><rect x="186" y="6" width="16" height="14" fill="#B0B6BA" stroke="${INK}" stroke-width="1.4"/>` + [18, 52].map(x => `<g transform="translate(${x} ${fl})"><path d="M0 0 Q-4 -30 6 -36 L30 -36 Q40 -30 36 0Z" fill="#C9A66E" stroke="${INK}" stroke-width="1.4"/><text x="18" y="-14" text-anchor="middle" font-family="Futura" font-weight="700" font-size="8" fill="${KK.maroon}">KK</text></g>`).join('') + floor('#B98A5E', '#9C6E44'); }
  if (type === 'bar') { s += wall('#FBF7EC', '#F1EAD6') + tiles(58, '#2FA650', '#23863F') + `<rect x="150" y="30" width="70" height="${fl - 30 - 18}" rx="5" fill="#C9CED2" stroke="${INK}" stroke-width="1.6"/><rect x="158" y="40" width="54" height="16" rx="3" fill="#8E969B"/><path d="M170 56 L170 68 M200 56 L200 68" stroke="${INK}" stroke-width="3"/><rect x="0" y="${fl - 18}" width="${W}" height="18" fill="#E8E2D4" stroke="${INK}" stroke-width="1.4"/>` + neon(60, 34, 'KK', KK.pink, 22) + floor(); }
  if (type === 'counter') { s += wall('#FBF7EC', '#F3ECD8') + `<rect x="150" y="14" width="86" height="50" rx="4" fill="${KK.green}" stroke="${INK}" stroke-width="1.6"/>` + [0, 1, 2, 3].map(i => `<path d="M160 ${26 + i * 10} L${200 + (i % 2) * 18} ${26 + i * 10}" stroke="${KK.cream}" stroke-width="2.4" stroke-linecap="round"/>`).join('') + plant(30, fl, 1) + floor(); }
  if (type === 'cafe') { s += wall('#FBF7EC', '#F4EEDC') + tiles(64, '#2FA650', '#23863F') + `<path d="M186 64 L186 30 Q186 10 206 10 Q226 10 226 30 L226 64Z" fill="#DCEFF4" stroke="${INK}" stroke-width="1.6"/><path d="M196 20 L214 46" stroke="#fff" stroke-width="3" opacity=".7"/>` + neon(58, 44, 'KK???', KK.pink, 24) + plant(240, fl, .9) + floor(); }
  if (type === 'matcha') { s += wall('#EEF6DC', '#DCEDBF') + tiles(64, '#8CC56A', '#6FAA50') + `<rect x="150" y="24" width="90" height="5" fill="#C9A26A" stroke="${INK}" stroke-width="1.2"/>` + [160, 184, 208, 230].map((x, i) => i % 2 ? `<path d="M${x - 8} 24 Q${x} 34 ${x + 8} 24Z" fill="${KK.cream}" stroke="${INK}" stroke-width="1.2"/>` : `<g transform="translate(${x} 22)"><path d="M0 0 L0 -10" stroke="#C9A26A" stroke-width="3"/><path d="M-5 -10 Q0 -22 5 -10Z" fill="#D8B884" stroke="${INK}" stroke-width="1"/></g>`).join('') + neon(56, 44, 'MATCHA', '#6FD36F', 20) + floor('#E4EED0', '#C9DCAA'); }
  if (type === 'work') { s += wall('#F6F1E4', '#EDE5D0') + `<rect x="150" y="10" width="92" height="64" fill="#CFE6F4" stroke="${INK}" stroke-width="1.6"/>` + [[156, 34, 18], [178, 20, 22], [204, 30, 16], [222, 16, 18]].map(([x, y, w]) => `<rect x="${x}" y="${y}" width="${w}" height="${74 - y}" fill="#A9C4D6" stroke="#7E9CB2" stroke-width=".8"/>`).join('') + `<path d="M196 10 L196 74 M150 42 L242 42" stroke="${INK}" stroke-width="1.6"/><rect x="0" y="${fl - 22}" width="76" height="6" fill="#C9A26A" stroke="${INK}" stroke-width="1.2"/><path d="M10 ${fl - 16} L10 ${fl} M66 ${fl - 16} L66 ${fl}" stroke="${INK}" stroke-width="2"/>` + plant(36, fl - 22, .6) + floor(); }
  if (type === 'sahel') { const g = lg(['#FFB36B', '#FF7AA8', '#7B3FA0']); s += `<defs>${g.def}</defs><rect width="${W}" height="${H}" fill="${g.url}"/><circle cx="196" cy="${fl - 30}" r="22" fill="#FFE27A"/><rect y="${fl - 26}" width="${W}" height="14" fill="#3FA7D6"/><path d="M0 ${fl - 26} Q30 ${fl - 30} 60 ${fl - 26} T120 ${fl - 26} T180 ${fl - 26} T256 ${fl - 26}" stroke="#fff" stroke-width="1.4" fill="none" opacity=".7"/><rect y="${fl - 12}" width="${W}" height="${H - fl + 12}" fill="#F4D9A4"/><g transform="translate(36 ${fl})"><path d="M0 0 L4 -54" stroke="${INK}" stroke-width="2.4"/><path d="M-26 -44 Q4 -74 34 -44Z" fill="${KK.pink}" stroke="${INK}" stroke-width="1.4"/></g><g transform="translate(206 ${fl})"><rect x="-26" y="-20" width="52" height="20" rx="3" fill="#2A2A30" stroke="${INK}" stroke-width="1.4"/><circle cx="-12" cy="-14" r="6" fill="#444"/><circle cx="12" cy="-14" r="6" fill="#444"/></g>` + [30, 90, 150, 220].map((x, i) => `<path d="M${x} ${10 + i * 4} l3 -6 3 6" stroke="#fff" stroke-width="1.2" fill="none" opacity=".7"/>`).join(''); }
  if (type === 'ikon') { const g = lg(['#4A1026', KK.maroon]); s += `<defs>${g.def}</defs><rect width="${W}" height="${H}" fill="${g.url}"/>` + [40, 216].map(x => `<path d="M${x} 0 L${x - 30} ${fl} L${x + 30} ${fl}Z" fill="#FFF3C4" opacity=".14"/>`).join('') + `<g opacity=".9">${burst(128, 42, 36, 'none', '', '', 14).replace('fill="none"', `fill="none" stroke="${KK.yellow}"`)}</g>` + Array.from({ length: 26 }, (_, i) => `<rect x="${(i * 41) % W}" y="${(i * 23) % (fl - 10)}" width="3" height="6" fill="${[KK.yellow, KK.pink, KK.green, '#fff'][i % 4]}" transform="rotate(${i * 33} ${(i * 41) % W} ${(i * 23) % (fl - 10)})"/>`).join('') + `<rect y="${fl}" width="${W}" height="14" fill="#2A0A16"/><path d="M0 ${fl} L${W} ${fl}" stroke="${KK.yellow}" stroke-width="1.4"/>`; }
  if (type === 'winter') { s += wall('#E7F0F7', '#CFE0EC') + Array.from({ length: 30 }, (_, i) => `<circle cx="${(i * 47) % W}" cy="${(i * 19) % (fl - 6)}" r="${1.2 + i % 3 * .6}" fill="#fff"/>`).join('') + plant(226, fl, .9) + floor('#F4F1EA', '#DAD4C8'); }
  if (type === 'ramadan') { const g = lg(['#1A1640', '#3B2A6A']); s += `<defs>${g.def}</defs><rect width="${W}" height="${H}" fill="${g.url}"/><path d="M214 14 a14 14 0 1 0 12 22 a11 11 0 1 1 -12 -22Z" fill="${KK.yellow}"/>` + [30, 70, 110, 150].map((x, i) => `<path d="M${x} 0 L${x} ${16 + i % 2 * 8}" stroke="${KK.yellow}" stroke-width="1"/><path d="M${x - 5} ${16 + i % 2 * 8} L${x + 5} ${16 + i % 2 * 8} L${x + 6} ${26 + i % 2 * 8} L${x - 6} ${26 + i % 2 * 8}Z" fill="${KK.yellow}" stroke="${INK}" stroke-width="1"/>`).join('') + Array.from({ length: 14 }, (_, i) => `<circle cx="${(i * 53) % W}" cy="${(i * 17) % 60}" r="1" fill="#fff"/>`).join('') + `<rect y="${fl}" width="${W}" height="14" fill="#2A1E50"/>`; }
  if (type === 'valentine') { s += wall('#FFE3EC', '#FFC4D6') + Array.from({ length: 12 }, (_, i) => hrt((i * 47) % W, 10 + (i * 23) % 60, 4 + i % 3, ['#FF9CBD', '#FF7AA8', '#fff'][i % 3])).join('') + floor('#FFE9F0', '#F7C2D2'); }
  if (type === 'school') { s += wall('#F6F1E4', '#EDE5D0') + `<rect x="150" y="14" width="88" height="54" rx="3" fill="#2F5E46" stroke="${INK}" stroke-width="1.8"/><text x="194" y="38" text-anchor="middle" font-family="Chalkboard SE" font-size="11" fill="#fff">E = mc²</text><text x="194" y="56" text-anchor="middle" font-family="Chalkboard SE" font-size="9" fill="#fff">+ 1 Iced Latte</text>` + floor(); }
  return s;
}
function kkScene(char, type, o = {}) {
  const W = 256, H = o.h || 112, fl = H - 14, k = o.k || .5;
  let s = `<defs>${FILTERS}</defs>` + sceneBg(type, W, H) + (o.back || '');
  s += place(char, 128 + (o.dx || 0), k, fl) + (o.front ? o.front(fl, k) : '');
  if (o.xp !== undefined) s += `<rect x="0" y="${H - 4}" width="${W}" height="4" fill="rgba(0,0,0,.25)"/><rect x="0" y="${H - 4}" width="${W * o.xp}" height="4" fill="${KK.yellow}"/>`;
  return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
}
const phaseScene = (i, mood = 'happy', o = {}) => kkScene(phaseChar(i, mood, o.co || {}), PH[i].bg, o);

function kkLogo(color = KK.cream, k = 1) {
  const t = (x, y, s, w = 500) => `font-family="Futura" font-weight="${w}" font-size="${s}" fill="${color}" text-anchor="middle" x="${x}" y="${y}"`;
  return `<text ${t(38, 34, 32)}>K</text><text ${t(62, 34, 32)}>o</text><text ${t(37, 60, 32)} letter-spacing="-2">ff</text><text ${t(62, 60, 32)}>e</text><text ${t(62, 86, 32)}>e</text><text ${t(50, 101, 13)}>Kulture</text>`;
}
const kkIcon = (bg = KK.green) => `<svg viewBox="0 0 100 104"><rect width="100" height="104" fill="${bg}"/>${kkLogo()}</svg>`;
const IC = kkIcon();

/* ---------------- Stampet wrapper (generated from the proposal) ---------------- */
{
  const CFG = {"char": "Kanzy", "treat": "☕", "color": "#22A447", "color2": "#2B1D18", "fonts": [], "extraBgs": ["farm", "roastery", "bar", "counter", "cafe", "matcha", "work", "sahel", "ikon", "winter", "ramadan", "valentine", "school"], "bgNames": {}, "defs": "KDEFS", "acc": null, "lines": ["Hi hi!", "Tap me again!", "One more visit and I level up 👀", "Don’t forget about me!", "Wheee!", "Best customer ever.", "I was literally just thinking about you."]};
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

/* Fati’s · Dodo. Character module for Stampet (window.ST_CHAR), made from the proposal. Demo, not affiliated. */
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


/* ======================= FATI'S · DODO ======================= */
/* Brand notes (from @fatis.eg and fatis-eg.com): hot pink #DB3A71, blush #F8C6D6, blue #3D679F, cream #FFF9F3, burgundy type. Display font Shrikhand, body DM Sans. */
const INK = '#4E1029';
const F = { pink: '#DB3A71', pinkS: '#DE4E7F', pinkD: '#B8275A', pinkL: '#F29BB8', blush: '#F8C6D6', blushL: '#FCE6EE', burg: '#6B173B', wine: '#8A153E', night: '#2A0C1C', blue: '#3D679F', blueM: '#738BB6', blueL: '#AFC4DC', blueXL: '#DCE8F3', cream: '#FFF9F3', paper: '#FFF9F3', gold: '#F6C453', goldD: '#C9922A', dough: '#F8E6C0', doughD: '#E6CC98', fried: '#E3A65C', friedD: '#B9772F', glaze: '#FFF6E4', choc: '#5A3220', chocL: '#8A5636', lotus: '#C8894A', cookie: '#DDA965', mint: '#9ED9C2', green: '#6FA86A', greenD: '#3F7A4A', red: '#E24A4A', milk: '#FFE3EC' };
const SENDER = '[Your name / studio]';
const place = (g, x, k, fl) => `<g transform="translate(${x - 100 * k} ${fl + 3 - 192 * k}) scale(${k})">${g}</g>`;
const scG = (s, sc) => `<g transform="translate(100 192) scale(${sc}) translate(-100 -192)">${s}</g>`;
let INKC = INK;
const st = (w = 3.2) => INKC === 'none' ? '' : `stroke="${INKC}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const LN = () => INKC === 'none' ? F.burg : INKC;

const FDEFS = `<svg width="0" height="0" style="position:absolute"><defs>
<filter id="kclay" x="-25%" y="-25%" width="150%" height="150%"><feGaussianBlur in="SourceAlpha" stdDeviation="5" result="b"/><feSpecularLighting in="b" surfaceScale="6" specularConstant=".8" specularExponent="20" lighting-color="#fff" result="sp"><fePointLight x="40" y="-40" z="170"/></feSpecularLighting><feComposite in="sp" in2="SourceAlpha" operator="in" result="sp2"/><feDiffuseLighting in="b" surfaceScale="5" diffuseConstant="1.15" lighting-color="#fff" result="df"><feDistantLight azimuth="225" elevation="50"/></feDiffuseLighting><feComposite in="SourceGraphic" in2="df" operator="arithmetic" k1="1" k2="0" k3="0" k4="0" result="lit"/><feComposite in="lit" in2="sp2" operator="arithmetic" k1="0" k2="1" k3=".5" k4="0" result="out"/><feComposite in="out" in2="SourceAlpha" operator="in"/></filter>
<filter id="fsticker" x="-25%" y="-25%" width="150%" height="150%"><feMorphology in="SourceAlpha" operator="dilate" radius="7" result="d"/><feFlood flood-color="#fff"/><feComposite in2="d" operator="in" result="w"/><feMorphology in="SourceAlpha" operator="dilate" radius="10" result="d2"/><feFlood flood-color="${F.pink}"/><feComposite in2="d2" operator="in" result="k"/><feOffset in="k" dx="4" dy="5" result="o"/><feMerge><feMergeNode in="o"/><feMergeNode in="k"/><feMergeNode in="w"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="fglow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<pattern id="fdots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="5" cy="5" r="2.2" fill="#fff" opacity=".55"/><circle cx="16" cy="16" r="1.6" fill="#fff" opacity=".4"/></pattern>
<pattern id="frings" width="64" height="64" patternUnits="userSpaceOnUse"><g opacity=".13" fill="none" stroke="#fff" stroke-width="5"><circle cx="16" cy="16" r="9"/><circle cx="48" cy="48" r="9"/></g><g opacity=".2" fill="#fff"><circle cx="48" cy="14" r="2"/><circle cx="14" cy="50" r="2"/></g></pattern>
</defs></svg>`;

/* ---------------- bits ---------------- */
const spark = (x, y, r, c = F.gold) => `<path d="M${x} ${y - r} L${x + r * .25} ${y - r * .25} L${x + r} ${y} L${x + r * .25} ${y + r * .25} L${x} ${y + r} L${x - r * .25} ${y + r * .25} L${x - r} ${y} L${x - r * .25} ${y - r * .25}Z" fill="${c}" ${st(1.4)}/>`;
const hrt = (x, y, r, c = F.pink) => `<path d="M${x} ${y + r * .9} C${x - r * 1.6} ${y - r * .2} ${x - r * .8} ${y - r * 1.4} ${x} ${y - r * .45} C${x + r * .8} ${y - r * 1.4} ${x + r * 1.6} ${y - r * .2} ${x} ${y + r * .9}Z" fill="${c}" ${st(1.4)}/>`;
const steam = (x, y, c = '#fff', w = 3.4) => `<path d="M${x} ${y} q-6 -8 0 -16 q6 -8 0 -16" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" opacity=".9"/>`;
const sT = (x, y, size, c = '#fff', t = 'Fati’s', anchor = 'middle', extra = '') => `<text x="${x}" y="${y}" font-family="Shrikhand" font-size="${size}" fill="${c}" text-anchor="${anchor}" ${extra}>${t}</text>`;
const ring = (x, y, r, ic = F.pink, d = F.fried) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${d}" stroke="${INK}" stroke-width="${Math.max(1, r * .1)}"/><circle cx="${x}" cy="${y - r * .08}" r="${r * .8}" fill="${ic}"/><circle cx="${x}" cy="${y - r * .08}" r="${r * .26}" fill="${F.friedD}" stroke="${INK}" stroke-width="${Math.max(.8, r * .07)}"/>`;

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

/* things Dodo holds (right hand near 170,128) */
const HOLD = {
  box: () => `<g transform="translate(180 116)"><path d="M-7 -15 Q0 -27 7 -15" fill="none" ${st(2.2)}/><path d="M-20 -15 L20 -15 L18 -8 L-18 -8Z" fill="${F.blush}" ${st(2)}/><path d="M-18 -8 L18 -8 L16 16 L-16 16Z" fill="${F.pink}" ${st(2.2)}/>${[[-9, -1], [3, 3], [10, -2], [-3, 10], [9, 11], [-11, 9]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.7" fill="#fff"/>`).join('')}</g>`,
  cup: () => `<g transform="translate(180 114)"><path d="M4 -30 L11 -52" stroke="${F.blue}" stroke-width="4.4" stroke-linecap="round"/><path d="M-14 -24 L14 -24 L10 20 L-10 20Z" fill="${F.milk}" ${st(2.2)}/><path d="M-12.4 -6 L12.4 -6 L10 20 L-10 20Z" fill="${F.pinkS}" opacity=".85"/><path d="M-7 -16 l6 0 l0 6 l-6 0Z M3 -13 l5 0 l0 5 l-5 0Z" fill="#fff" opacity=".8"/><path d="M-16 -30 L16 -30 L14 -24 L-14 -24Z" fill="#fff" ${st(2)}/>${hrt(0, 7, 4.4, '#fff')}</g>`,
  whisk: () => `<g transform="translate(178 118) rotate(18)"><path d="M0 0 C-15 -10 -13 -36 0 -40 C13 -36 15 -10 0 0 M0 0 C-6 -12 -6 -32 0 -40 C6 -32 6 -12 0 0" fill="none" stroke="#8E97A8" stroke-width="2.4"/><rect x="-3.4" y="-2" width="6.8" height="26" rx="3.4" fill="${F.pink}" ${st(2)}/></g>`,
  balloon: () => `<g transform="translate(182 70)"><path d="M0 24 Q-7 40 -6 58" stroke="${LN()}" stroke-width="1.8" fill="none"/><ellipse cx="0" cy="0" rx="18" ry="22" fill="${F.blue}" ${st(2.2)}/><path d="M-4 21 L4 21 L0 27Z" fill="${F.blue}" ${st(1.6)}/><ellipse cx="-6" cy="-8" rx="4" ry="7" fill="#fff" opacity=".4" transform="rotate(20 -6 -8)"/></g>`,
  trophy: () => `<g transform="translate(182 106)"><path d="M-13 -12 Q-24 -10 -14 0 M13 -12 Q24 -10 14 0" stroke="${LN()}" stroke-width="2.4" fill="none"/><path d="M-14 -18 L14 -18 Q14 4 0 7 Q-14 4 -14 -18Z" fill="${F.gold}" ${st(2.2)}/><rect x="-3" y="7" width="6" height="8" fill="${F.goldD}"/><rect x="-11" y="15" width="22" height="7" rx="2" fill="${F.goldD}" ${st(2)}/><circle cx="0" cy="-7" r="5" fill="none" stroke="#fff" stroke-width="2.6"/></g>`,
  gift: () => `<g transform="translate(180 118)"><rect x="-16" y="-10" width="32" height="26" rx="2" fill="#fff" ${st(2.2)}/><rect x="-18" y="-16" width="36" height="9" rx="2" fill="${F.blush}" ${st(2)}/><rect x="-3.4" y="-16" width="6.8" height="32" fill="${F.pink}"/><path d="M0 -16 Q-12 -30 -14 -18 Q-8 -14 0 -16 Q12 -30 14 -18 Q8 -14 0 -16Z" fill="${F.pink}" ${st(1.8)}/></g>`,
  heart: () => `<g transform="translate(180 108)">${hrt(0, 0, 15, F.red)}<path d="M-7 -5 Q-4 -10 0 -6" stroke="#fff" stroke-width="2.4" fill="none" opacity=".7" stroke-linecap="round"/></g>`,
  lantern: () => `<g transform="translate(180 104)"><path d="M0 -24 L0 -15" stroke="${LN()}" stroke-width="2"/><path d="M-9 -15 L9 -15 L12 -6 L-12 -6Z" fill="${F.gold}" ${st(2)}/><path d="M-12 -6 L12 -6 L9 20 L-9 20Z" fill="#FFF3C4" ${st(2)}/><path d="M-4 -4 L-3 18 M4 -4 L3 18" stroke="${F.goldD}" stroke-width="1.6"/><path d="M-11 20 L11 20 L8 27 L-8 27Z" fill="${F.gold}" ${st(2)}/></g>`,
  soda: () => `<g transform="translate(180 112)"><path d="M3 -28 L12 -52" stroke="${F.pink}" stroke-width="4.4" stroke-linecap="round"/><path d="M-14 -26 L14 -26 L10 20 L-10 20Z" fill="#DFF3FA" ${st(2.2)}/><path d="M-12.6 -10 L12.6 -10 L10 20 L-10 20Z" fill="#FFB347" opacity=".9"/><circle cx="-4" cy="2" r="2" fill="#fff" opacity=".7"/><circle cx="4" cy="10" r="1.6" fill="#fff" opacity=".7"/><path d="M8 -30 A10 10 0 0 1 22 -22 L10 -22Z" fill="${F.gold}" ${st(1.8)}/></g>`,
  clip: () => `<g transform="translate(180 116) rotate(8)"><rect x="-15" y="-20" width="30" height="38" rx="3" fill="#fff" ${st(2.2)}/><rect x="-7" y="-25" width="14" height="8" rx="2" fill="${F.blue}" ${st(1.8)}/>${[-9, -1, 7].map((y, i) => `<path d="M-10 ${y} l3 3 l5 -6" stroke="${i < 2 ? F.pink : F.blueL}" stroke-width="2" fill="none"/><path d="M1 ${y} L10 ${y}" stroke="${F.blueL}" stroke-width="2"/>`).join('')}</g>`,
  scissors: () => `<g transform="translate(180 112) rotate(-20)"><path d="M-3 0 L8 -34 M3 0 L-8 -34" stroke="#8E97A8" stroke-width="3.4" stroke-linecap="round"/><circle cx="-7" cy="8" r="7" fill="none" stroke="${F.pink}" stroke-width="3.4"/><circle cx="7" cy="8" r="7" fill="none" stroke="${F.pink}" stroke-width="3.4"/></g>`,
  mug: () => `<g transform="translate(180 120)">${steam(-4, -18, F.pinkL, 2.6)}${steam(6, -16, F.pinkL, 2.6)}<path d="M12 -8 Q24 -6 22 4 Q20 12 11 10" fill="none" ${st(2.4)}/><path d="M-14 -14 L14 -14 L12 12 Q0 17 -12 12Z" fill="${F.pink}" ${st(2.2)}/><ellipse cx="0" cy="-14" rx="14" ry="4" fill="${F.choc}" ${st(1.8)}/>${[[-5, -15], [2, -16], [6, -13]].map(([x, y]) => `<rect x="${x - 2.4}" y="${y - 2}" width="4.8" height="4" rx="1.4" fill="#fff"/>`).join('')}</g>`
};
/* things Dodo wears (body is a circle, centre 100,124, radius 58) */
const FACC = {
  shades: () => `<g transform="translate(100 127)"><path d="M-38 -9 L-6 -9 L-8 7 Q-23 11 -36 5Z" fill="#1F1420" ${st(2.4)}/><path d="M38 -9 L6 -9 L8 7 Q23 11 36 5Z" fill="#1F1420" ${st(2.4)}/><path d="M-6 -7 L6 -7" stroke="${LN()}" stroke-width="3"/><path d="M-30 -4 L-20 -4 M20 -4 L30 -4" stroke="#fff" stroke-width="2.2" opacity=".6"/></g>`,
  chef: () => `<path d="M72 78 L72 58 Q52 52 58 34 Q64 18 82 26 Q90 8 106 16 Q124 8 130 26 Q150 24 148 42 Q146 54 130 58 L130 78 Q100 70 72 78Z" fill="#fff" ${st(2.8)}/><path d="M72 64 Q100 56 130 64" stroke="${F.blush}" stroke-width="4" fill="none"/>`,
  apron: () => `<path d="M72 150 Q100 144 128 150 L133 178 Q100 190 67 178Z" fill="#fff" ${st(2.6)}/>${hrt(100, 165, 7, F.pink)}`,
  party: () => `<g transform="rotate(-10 100 70)"><path d="M78 76 L102 16 L124 76 Q100 68 78 76Z" fill="${F.blue}" ${st(2.6)}/><path d="M86 56 L116 54 M93 38 L110 37" stroke="#fff" stroke-width="4" stroke-linecap="round"/><circle cx="102" cy="15" r="7" fill="${F.gold}" ${st(2)}/></g>`,
  crown: () => `<path d="M68 76 L64 42 L84 58 L100 32 L116 58 L136 42 L132 76 Q100 66 68 76Z" fill="${F.gold}" ${st(2.8)}/>${[[84, 68, F.pink], [100, 64, F.blue], [116, 68, F.pink]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="4" fill="${c}" ${st(1.4)}/>`).join('')}`,
  santa: () => `<path d="M64 84 Q70 34 112 34 Q146 36 158 70 Q150 62 138 66 Q134 80 136 84Z" fill="${F.red}" ${st(2.8)}/><rect x="58" y="76" width="84" height="15" rx="7.5" fill="#fff" ${st(2.4)}/><circle cx="159" cy="72" r="9" fill="#fff" ${st(2.2)}/>`,
  scarf: () => `<path d="M48 150 Q100 172 152 150 L154 164 Q100 186 46 164Z" fill="${F.blue}" ${st(2.4)}/><path d="M124 166 L136 196 L152 190 L142 162Z" fill="${F.blue}" ${st(2.4)}/><path d="M66 162 L70 174 M90 168 L92 180 M112 168 L112 180" stroke="#fff" stroke-width="3"/>`,
  sunhat: () => `<ellipse cx="100" cy="78" rx="70" ry="12" fill="#FFE9A8" ${st(2.6)}/><path d="M64 78 Q66 42 100 42 Q134 42 136 78Z" fill="#FFE9A8" ${st(2.6)}/><path d="M65 70 Q100 62 135 70" stroke="${F.blue}" stroke-width="6" fill="none"/>`,
  bow: () => `<g transform="translate(138 76) rotate(18)"><path d="M0 0 L-17 -11 L-17 11Z M0 0 L17 -11 L17 11Z" fill="${F.blue}" ${st(2.2)}/><circle r="5" fill="${F.blueM}" ${st(2)}/></g>`,
  goggles: () => `<path d="M44 122 Q100 108 156 122" stroke="${F.blue}" stroke-width="5" fill="none"/><circle cx="82" cy="128" r="15" fill="#DFF3FA" fill-opacity=".55" stroke="${F.blue}" stroke-width="4"/><circle cx="118" cy="128" r="15" fill="#DFF3FA" fill-opacity=".55" stroke="${F.blue}" stroke-width="4"/>`,
  hearts: () => `<path d="M58 92 Q100 44 142 92" stroke="${LN()}" stroke-width="3.4" fill="none"/>${hrt(78, 54, 11, F.red)}${hrt(122, 54, 11, F.red)}<path d="M78 66 L80 78 M122 66 L120 78" stroke="${LN()}" stroke-width="2.4"/>`,
  lotus: () => `<path d="M52 112 L64 98 L76 112 L88 98 L100 112 L112 98 L124 112 L136 98 L148 110" stroke="${F.lotus}" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><g transform="rotate(-14 104 66)"><rect x="80" y="50" width="48" height="26" rx="4" fill="${F.lotus}" ${st(2.6)}/><rect x="86" y="55" width="36" height="16" rx="2" fill="none" stroke="${F.friedD}" stroke-width="1.6"/><path d="M92 63 L116 63" stroke="${F.friedD}" stroke-width="2"/></g>${[[62, 86], [140, 92], [72, 140], [132, 146], [56, 128]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="${F.lotus}"/>`).join('')}`
};
const SPR = [[70, 92, 20], [126, 84, -30], [142, 106, 50], [58, 114, 70], [84, 78, -50], [116, 74, 30], [146, 132, 80], [54, 138, -20], [134, 150, 10], [68, 152, 40]];
const sprinkles = cols => SPR.map(([x, y, r], i) => `<rect x="${x - 5.5}" y="${y - 2}" width="11" height="4" rx="2" fill="${cols[i % cols.length]}" transform="rotate(${r} ${x} ${y})"/>`).join('');
const ICING = 'M48 150 A58 58 0 1 1 152 150 Q147 164 137 155 Q129 147 121 159 Q113 171 103 157 Q96 149 88 159 Q80 170 70 156 Q62 148 56 157 Q50 163 48 150Z';

/* ---------------- DODO ---------------- */
function dodo(p, mood = 'happy', o = {}) {
  const prev = INKC; if (o.flat) INKC = 'none'; else if (o.ink) INKC = o.ink;
  const sc = o.sc ?? [.6, .74, .84, .92, .98, 1, 1, 1, 1.02, 1.06][p - 1];
  let s = ''; const thr = mood === 'thriving' && !o.quiet, sad = mood === 'sad', pure = o.pure;
  if (!o.noShadow) s += shadow(p === 1 ? 40 : 50);
  if (p === 1) { // dough ball
    s += feet(88, 112, 188);
    s += arm(58, 148, 40, 164, 44, 150) + `<path d="M100 96 C132 96 148 118 146 144 C144 170 126 184 100 184 C74 184 56 170 54 144 C52 118 68 96 100 96Z" fill="${sad ? '#D9CDB8' : F.dough}" ${st()}/><path d="M68 126 Q72 108 88 104" stroke="#fff" stroke-width="4" opacity=".7" fill="none" stroke-linecap="round"/>`;
    s += [[36, 110], [162, 106], [150, 86], [48, 90]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${3 - i * .4}" fill="#fff" stroke="${F.doughD}" stroke-width="1"/>`).join('');
    s += bface(100, 140, mood, 1) + arm(142, 148, 160, 164, 156, 150);
  } else {
    const body = o.body || (sad ? '#CDB9A0' : p === 2 ? F.dough : F.fried);
    let icing = o.icing || (p < 4 ? null : p === 4 ? F.glaze : p === 10 ? F.gold : F.pink); if (sad && icing) icing = p === 4 ? '#EFE6D8' : '#D9A3B6';
    const geared = !pure && [5, 7, 8, 9, 10].includes(p);
    const thrUp = mood === 'thriving' && !o.hold && !geared;
    if (!pure && p === 10) s += `<path d="M52 104 Q22 146 30 188 L170 188 Q178 146 148 104Z" fill="${F.burg}" ${st(2.8)}/><path d="M46 188 L56 146 M154 188 L144 146" stroke="${F.gold}" stroke-width="2.4"/>`;
    if (!o.noFeet) s += feet(84, 116, 188);
    if (!o.noArms) s += thrUp ? arm(46, 130, 22, 100, 28, 126) : arm(46, 134, 28, 158, 32, 138);
    s += `<circle cx="100" cy="124" r="58" fill="${body}" ${st()}/>`;
    if (!icing) s += `<path d="M56 108 Q62 84 82 74" stroke="#fff" stroke-width="4.4" opacity="${p === 2 ? .8 : .4}" fill="none" stroke-linecap="round"/>`;
    if (icing) s += `<path d="${ICING}" fill="${icing}" ${p === 4 ? 'fill-opacity=".92"' : ''}/><path d="M48 150 Q50 163 56 157 Q62 148 70 156 Q80 170 88 159 Q96 149 103 157 Q113 171 121 159 Q129 147 137 155 Q147 164 152 150" fill="none" ${st(2.2)}/><path d="M58 104 Q64 84 82 76" stroke="#fff" stroke-width="4.4" opacity=".55" fill="none" stroke-linecap="round"/>`;
    if (icing && p >= 5 && !o.noSpr) s += sprinkles(o.spr || (p === 10 ? ['#fff', F.pink, F.blue] : icing === F.pink ? ['#fff', F.blue, F.gold, F.mint] : ['#fff', F.pink, F.gold]));
    if (icing) s += `<circle cx="100" cy="124" r="58" fill="none" ${st()}/>`;
    if (!pure && p === 6) s += FACC.lotus();
    if (p >= 3 && !(p === 6 && !pure)) s += `<ellipse cx="100" cy="94" rx="12" ry="9" fill="${sad ? '#A8937A' : F.friedD}" ${st(2.4)}/><path d="M91 92 Q100 86 109 92" stroke="${INK}" stroke-width="1.6" fill="none" opacity=".35"/>`;
    if (p === 2 && !pure) s += `<path d="M92 92 Q100 98 108 92" stroke="${F.doughD}" stroke-width="3" fill="none" stroke-linecap="round"/><g stroke="${F.pink}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M26 92 L26 66 M18 74 L26 66 L34 74"/><path d="M176 86 L176 60 M168 68 L176 60 L184 68"/></g>`;
    if (p === 3 && !pure) s += `<g font-family="Caveat" font-weight="700" font-size="21" fill="${F.pink}"><text x="8" y="72">sizzle!</text><text x="150" y="58">pop!</text></g>` + steam(60, 60, F.pinkL, 3) + steam(140, 64, F.pinkL, 3);
    if (p === 4 && !pure) s += spark(40, 80, 7, '#fff') + spark(164, 70, 9, '#fff') + spark(170, 150, 6, '#fff');
    if (!pure && p === 8) s += FACC.apron();
    const onIcing = icing && p >= 5 && p !== 10;
    s += bface(100, 128, mood, 1, { lashes: o.lashes, cheek: onIcing ? F.pinkD : F.pinkS });
    if (sad && !o.quiet) s += `<g transform="translate(150 44)"><path d="M-22 6 Q-26 -8 -12 -8 Q-8 -20 6 -14 Q20 -16 20 -2 Q28 4 18 10Z" fill="#8A93A6" ${st(2)}/>${[-12, 0, 12].map(x => `<path d="M${x} 16 l-3 8" stroke="#6FB2E8" stroke-width="2.6" stroke-linecap="round"/>`).join('')}</g>`;
    if (mood === 'sleepy' && !o.quiet) s += `<text x="150" y="66" font-family="Caveat" font-weight="700" font-size="28" fill="${F.blue}">zz</text>`;
    const holding = o.hold || geared;
    if (!o.noArms) s += holding ? arm(154, 134, 170, 128, 166, 144) : (thrUp ? arm(154, 130, 178, 100, 172, 126) : arm(154, 134, 172, 158, 168, 138));
    if (!pure) {
      if (p === 5) s += HOLD.box();
      if (p === 7) s += FACC.shades() + HOLD.cup();
      if (p === 8) s += FACC.chef() + HOLD.whisk();
      if (p === 9) s += FACC.party() + HOLD.balloon();
      if (p === 10) s += FACC.crown() + HOLD.trophy();
    }
    if (o.hold && HOLD[o.hold]) s += HOLD[o.hold]();
    if (o.acc) o.acc.forEach(a => { s += FACC[a] ? FACC[a]() : ''; });
  }
  if (thr) s += spark(24, 62, 8) + spark(180, 44, 6, F.blue) + hrt(34, 100, 6);
  INKC = prev;
  return scG(s, sc);
}
const headOnly = (icing = F.pink, spr) => dodo(5, 'happy', { pure: true, noShadow: true, noFeet: true, noArms: true, sc: 1, quiet: true, icing, spr });
const HEAD_VB = '36 60 128 128';

/* ---------------- family ---------------- */
function latti(stage = 1, mood = 'happy', sc = .92, o = {}) { // the plus-one: an iced pink latte
  const fill = stage === 0 ? null : stage === 2 ? '#F3D2B0' : F.pinkS;
  let s = shadow(40) + feet(88, 112, 188, F.blush) + arm(64, 130, 44, 152, 48, 132);
  s += `<path d="M112 70 L128 22" stroke="${F.blue}" stroke-width="7" stroke-linecap="round"/>`;
  s += `<path d="M60 84 L140 84 L128 180 Q100 188 72 180Z" fill="${stage === 0 ? '#EEF4FA' : F.milk}" ${st()}/>`;
  if (fill) s += `<path d="M63.6 112 Q82 104 100 112 Q118 120 136.4 112 L128 180 Q100 188 72 180Z" fill="${fill}" opacity=".9"/>` + [[74, 96], [112, 94], [92, 100]].map(([x, y]) => `<rect x="${x}" y="${y}" width="13" height="12" rx="3" fill="#fff" opacity=".85" transform="rotate(${x % 20 - 8} ${x} ${y})"/>`).join('');
  s += `<path d="M60 84 L140 84 L128 180 Q100 188 72 180Z" fill="none" ${st()}/>`;
  if (stage === 2) s += `<path d="M62 78 Q58 58 78 58 Q80 42 100 44 Q120 40 122 58 Q142 58 138 78Z" fill="#fff" ${st(2.6)}/><path d="M74 64 Q90 52 104 62 Q116 70 128 60" stroke="${F.lotus}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  else s += `<path d="M58 84 Q60 58 100 56 Q140 58 142 84Z" fill="#fff" fill-opacity=".8" ${st(2.6)}/>`;
  s += `<rect x="54" y="78" width="92" height="11" rx="5.5" fill="#fff" ${st(2.4)}/>`;
  s += bface(100, 136, mood, 1, { lashes: o.lashes !== false && stage > 0, cheek: stage === 1 ? F.pinkD : F.pinkS });
  if (o.bow) s += `<g transform="translate(-34 -8)">${FACC.bow()}</g>`;
  s += arm(136, 130, 156, 152, 152, 132);
  if (mood === 'thriving') s += spark(160, 60, 7) + hrt(36, 84, 6);
  return scG(s, sc);
}
const mini = (mood = 'happy', sc = .56) => scG(dodo(5, mood, { pure: true, icing: F.blueM, spr: ['#fff', F.pink, F.gold], sc: 1, quiet: true }) + `<g transform="translate(-36 -6)">${FACC.bow().replaceAll(F.blue, F.pink).replaceAll(F.blueM, F.pinkL)}</g>`, sc);
function dot(mood = 'happy', sc = .5) { // the donut hole
  let s = shadow(38) + feet(88, 112, 188) + arm(58, 144, 40, 162, 44, 146);
  s += `<circle cx="100" cy="138" r="46" fill="${F.fried}" ${st()}/>` + Array.from({ length: 16 }, (_, i) => `<circle cx="${62 + (i * 29) % 78}" cy="${100 + (i * 17) % 40}" r="${1.6 + i % 3 * .6}" fill="#fff" opacity=".9"/>`).join('');
  s += `<path d="M66 110 Q74 86 100 84 Q126 86 134 110 Q100 100 66 110Z" fill="${F.pink}" ${st(2.6)}/><path d="M66 108 L42 104 Q46 96 68 100" fill="${F.pink}" ${st(2.4)}/>`;
  s += bface(100, 140, mood, 1) + arm(142, 144, 160, 162, 156, 146);
  return scG(s, sc);
}
/* ---------------- squad ---------------- */
function chippy(stage = 1, mood = 'happy', sc = .85) { // chocolate chip cookie
  const c = stage === 0 ? F.dough : F.cookie; let s = shadow(48) + feet(86, 114, 188) + arm(48, 132, 30, 156, 34, 136);
  s += `<path d="M100 72 Q122 66 136 80 Q156 86 154 108 Q166 126 152 144 Q152 166 130 172 Q114 188 96 178 Q72 186 62 166 Q40 156 46 134 Q36 112 52 98 Q56 76 78 78 Q88 66 100 72Z" fill="${c}" ${st()}/>`;
  s += [[70, 100, 7], [128, 96, 8], [140, 136, 6], [66, 154, 7], [112, 164, 6], [98, 86, 5]].map(([x, y, r]) => `<path d="M${x - r} ${y} Q${x - r} ${y - r} ${x} ${y - r} Q${x + r} ${y - r * .6} ${x + r} ${y + r * .4} Q${x} ${y + r} ${x - r} ${y}Z" fill="${stage === 0 ? F.chocL : F.choc}"/>`).join('');
  s += bface(100, 126, mood, 1) + arm(152, 132, 170, 156, 166, 136);
  if (stage === 2) s += `<g transform="translate(0 -4)">${FACC.crown()}</g><g transform="translate(160 150) rotate(10)"><rect x="-16" y="-10" width="32" height="20" rx="4" fill="#fff" ${st(2)}/><text x="0" y="5" font-family="DM Sans" font-weight="700" font-size="12" fill="${F.pink}" text-anchor="middle">1 KG</text></g>`;
  return scG(s, sc);
}
function cado(mood = 'happy', sc = .85) { // a savoury Cut
  let s = shadow(50) + feet(84, 116, 188) + arm(46, 132, 28, 156, 32, 136);
  s += `<path d="M46 150 L154 150 Q156 180 134 182 L66 182 Q44 180 46 150Z" fill="${F.fried}" ${st()}/>`;
  s += `<path d="M40 150 Q50 138 60 148 Q70 158 82 146 Q94 136 104 148 Q114 158 126 146 Q138 136 148 146 Q156 152 160 146 L158 156 L42 156Z" fill="${F.green}" ${st(2.4)}/>`;
  s += `<path d="M44 136 L156 136 L154 148 L46 148Z" fill="${F.pinkL}" ${st(2.4)}/><path d="M52 134 L148 134 L132 150 L120 138 L104 152 L88 138 L72 150Z" fill="${F.gold}" ${st(2.2)}/>`;
  s += `<path d="M44 136 Q40 74 100 72 Q160 74 156 136Z" fill="${F.fried}" ${st()}/><path d="M58 108 Q62 88 82 82" stroke="#fff" stroke-width="4.4" opacity=".45" fill="none" stroke-linecap="round"/>` + [[84, 84], [112, 80], [130, 92], [100, 90]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="3.4" ry="2" fill="${F.glaze}" transform="rotate(${x} ${x} ${y})"/>`).join('');
  s += bface(100, 110, mood, 1) + arm(154, 132, 172, 156, 168, 136);
  return scG(s, sc);
}
function tilda(mood = 'happy', sc = .85) { // chocolate Matilda cup
  let s = shadow(42) + feet(88, 112, 188) + arm(62, 132, 42, 154, 46, 134);
  s += `<path d="M56 88 L144 88 L130 180 Q100 188 70 180Z" fill="#FFF4EC" ${st()}/><path d="M58.6 104 L141.4 104 L138 126 L62 126Z" fill="${F.choc}"/><path d="M62 126 L138 126 L134.6 148 L65.4 148Z" fill="${F.chocL}"/><path d="M65.4 148 L134.6 148 L130 180 Q100 188 70 180Z" fill="${F.choc}"/>`;
  s += `<path d="M56 88 L144 88 L130 180 Q100 188 70 180Z" fill="none" ${st()}/>`;
  s += `<path d="M52 90 Q52 62 100 60 Q148 62 148 90 Q142 104 134 94 Q126 86 118 98 Q110 110 100 96 Q92 86 84 98 Q76 108 68 94 Q60 86 52 90Z" fill="${F.choc}" ${st(2.6)}/><path d="M66 78 Q78 66 96 66" stroke="#fff" stroke-width="4" opacity=".35" fill="none" stroke-linecap="round"/>`;
  s += `<circle cx="112" cy="56" r="11" fill="${F.red}" ${st(2.2)}/><path d="M112 46 Q116 36 124 36" stroke="${F.greenD}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
  s += `<rect x="78" y="118" width="44" height="38" rx="19" fill="#FFF4EC" opacity=".92"/>` + bface(100, 132, mood, .8) + arm(138, 132, 158, 154, 154, 134);
  return scG(s, sc);
}
function swirl(stage = 1, mood = 'happy', sc = .85) { // soft serve
  let s = shadow(34) + feet(90, 110, 188) + (stage ? arm(62, 112, 42, 134, 46, 114) : arm(74, 140, 54, 156, 58, 140));
  s += `<path d="M68 124 L132 124 L110 184 L90 184Z" fill="#E9B872" ${st()}/><path d="M76 134 L112 176 M92 126 L120 158 M124 134 L88 176 M108 126 L80 158" stroke="${F.friedD}" stroke-width="1.8" opacity=".7"/><rect x="62" y="116" width="76" height="12" rx="6" fill="#E9B872" ${st(2.6)}/>`;
  if (stage) {
    s += `<path d="M56 118 Q46 96 70 90 Q62 70 86 66 Q84 48 104 46 Q98 34 110 26 Q122 44 116 50 Q134 54 128 70 Q150 74 138 92 Q156 100 144 118Z" fill="${F.blushL}" ${st()}/><path d="M70 90 Q100 100 138 92 M86 66 Q104 74 128 70" stroke="${F.pinkL}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    if (stage === 2) s += `<g transform="translate(100 40) rotate(-12)">${ring(0, 0, 17)}</g>` + [[74, 78, 30], [124, 84, -40], [96, 58, 70]].map(([x, y, r]) => `<rect x="${x - 5}" y="${y - 1.8}" width="10" height="3.6" rx="1.8" fill="${F.blue}" transform="rotate(${r} ${x} ${y})"/>`).join('');
    s += bface(100, 102, mood, .82) + arm(138, 112, 158, 134, 154, 114);
  } else s += bface(100, 150, mood, .7) + arm(126, 140, 146, 156, 142, 140);
  return scG(s, sc);
}
function boxy(stage = 0, mood = 'happy', sc = .85) { // the pink box
  let s = shadow(54) + feet(82, 118, 188) + arm(46, 140, 26, 160, 30, 142);
  if (stage > 0) s += `<path d="M44 104 L156 104 L166 62 L34 62Z" fill="${F.blush}" ${st()}/><path d="M48 96 L152 96" stroke="${F.pinkL}" stroke-width="3"/>`;
  if (stage === 2) s += [[66, F.pink], [100, F.blueM], [134, F.glaze]].map(([x, c]) => `<g transform="translate(${x} 104)">${ring(0, 0, 19, c)}</g>`).join('');
  s += `<path d="M44 104 L156 104 L152 182 L48 182Z" fill="${F.pink}" ${st()}/>` + [[60, 118], [82, 170], [140, 120], [124, 172], [56, 158], [146, 156], [100, 112]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#fff" opacity=".85"/>`).join('');
  if (stage === 0) s += `<path d="M40 104 L160 104 L156 90 L44 90Z" fill="${F.blush}" ${st()}/><path d="M84 90 Q100 62 116 90" fill="none" ${st(3)}/>`;
  s += bface(100, 140, mood, 1, { cheek: F.pinkD }) + arm(154, 140, 174, 160, 170, 142);
  if (stage === 2) s += spark(170, 70, 8) + spark(30, 84, 6, '#fff');
  return scG(s, sc);
}
/* ---------------- pets ---------------- */
function dagel() { // the hot dog dog, wearing a donut
  let s = `<ellipse cx="100" cy="190" rx="62" ry="6" fill="#000" opacity=".13"/>`;
  s += `<path d="M38 150 Q20 140 24 122" stroke="${F.chocL}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
  s += [52, 70, 124, 142].map(x => `<rect x="${x - 6}" y="160" width="12" height="28" rx="6" fill="${F.chocL}" ${st(2.4)}/>`).join('');
  s += `<rect x="34" y="128" width="124" height="44" rx="22" fill="${F.chocL}" ${st()}/>`;
  s += `<ellipse cx="100" cy="150" rx="27" ry="37" fill="${F.fried}" ${st(2.8)}/><path d="M76 150 Q76 116 100 116 Q124 116 124 150 Q119 160 112 151 Q106 144 100 153 Q94 162 88 151 Q82 144 76 150Z" fill="${F.pink}" ${st(2.2)}/>` + [[86, 134, 20], [102, 130, -30], [114, 140, 50]].map(([x, y, r]) => `<rect x="${x - 4}" y="${y - 1.6}" width="8" height="3.2" rx="1.6" fill="#fff" transform="rotate(${r} ${x} ${y})"/>`).join('');
  s += `<path d="M128 96 Q116 122 128 140 Q138 134 138 110Z" fill="${F.choc}" ${st(2.6)}/><ellipse cx="156" cy="112" rx="30" ry="26" fill="${F.chocL}" ${st()}/><ellipse cx="178" cy="120" rx="14" ry="11" fill="#B77A4E" ${st(2.4)}/><ellipse cx="186" cy="114" rx="5" ry="4" fill="${INK}"/>`;
  s += `<ellipse cx="152" cy="106" rx="4.4" ry="5.6" fill="${INK}"/><circle cx="153.6" cy="104" r="1.6" fill="#fff"/><path d="M172 124 Q178 130 184 124" stroke="${INK}" stroke-width="2.2" fill="none" stroke-linecap="round"/><ellipse cx="146" cy="120" rx="5" ry="3" fill="${F.pinkS}" opacity=".6"/>`;
  s += `<path d="M44 132 Q54 124 64 132 Q72 138 76 132" stroke="${F.gold}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  return s;
}
function tank() { // the taste-test shark
  let s = shadow(46) + `<path d="M62 176 L40 190 L70 190Z M138 176 L160 190 L130 190Z" fill="${F.blueM}" ${st(2.4)}/>`;
  s += `<path d="M100 56 L126 22 L128 66Z" fill="${F.blue}" ${st(2.8)}/><path d="M54 126 L22 142 L52 152Z M146 126 L178 142 L148 152Z" fill="${F.blue}" ${st(2.6)}/>`;
  s += `<path d="M100 48 C142 58 152 108 146 148 C142 176 122 186 100 186 C78 186 58 176 54 148 C48 108 58 58 100 48Z" fill="${F.blueM}" ${st()}/><path d="M100 104 C126 108 134 132 130 154 C126 176 114 182 100 182 C86 182 74 176 70 154 C66 132 74 108 100 104Z" fill="#fff"/>`;
  s += `<ellipse cx="82" cy="92" rx="5.6" ry="7" fill="${INK}"/><circle cx="83.8" cy="89.6" r="2" fill="#fff"/><ellipse cx="118" cy="92" rx="5.6" ry="7" fill="${INK}"/><circle cx="119.8" cy="89.6" r="2" fill="#fff"/><ellipse cx="70" cy="104" rx="5.4" ry="3.2" fill="${F.pinkS}" opacity=".7"/><ellipse cx="130" cy="104" rx="5.4" ry="3.2" fill="${F.pinkS}" opacity=".7"/>`;
  s += `<path d="M74 116 Q100 142 126 116Z" fill="${F.burg}" ${st(2.4)}/><path d="M78 117 L84 124 L90 117 L96 124 L102 117 L108 124 L114 117 L120 124 L122 117Z" fill="#fff"/>`;
  s += `<g transform="translate(100 150)"><path d="M0 0 L-13 -8 L-13 8Z M0 0 L13 -8 L13 8Z" fill="${F.pink}" ${st(2)}/><circle r="4" fill="${F.pinkL}" ${st(1.8)}/></g>`;
  s += `<g transform="translate(168 118) rotate(14)">${ring(0, 0, 14)}<path d="M4 -14 A14 14 0 0 1 14 2 L6 0Z" fill="#fff"/></g>`;
  return s;
}
function pinka() { // the P&K flamingo
  let s = `<ellipse cx="96" cy="190" rx="40" ry="6" fill="#000" opacity=".13"/>`;
  s += `<path d="M90 156 L90 188 M84 188 L98 188" stroke="${F.pinkD}" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M108 154 L122 168 L106 180" stroke="${F.pinkD}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
  s += `<path d="M120 126 C150 108 96 86 122 58" stroke="${INK}" stroke-width="17" fill="none" stroke-linecap="round"/><path d="M120 126 C150 108 96 86 122 58" stroke="${F.pinkL}" stroke-width="11.4" fill="none" stroke-linecap="round"/>`;
  s += `<ellipse cx="94" cy="134" rx="40" ry="30" fill="${F.pinkL}" ${st()}/><path d="M62 126 Q84 112 110 128 Q96 152 62 144Z" fill="${F.pink}" ${st(2.4)}/><path d="M54 134 L38 126 L46 144Z" fill="${F.pink}" ${st(2.2)}/>`;
  s += `<circle cx="124" cy="52" r="18" fill="${F.pinkL}" ${st()}/><path d="M138 48 L162 52 Q164 66 150 70 L140 60Z" fill="#fff" ${st(2.4)}/><path d="M154 51 L162 52 Q164 66 150 70 L152 60Z" fill="${INK}"/>`;
  s += `<ellipse cx="122" cy="48" rx="4.2" ry="5.4" fill="${INK}"/><circle cx="123.4" cy="46" r="1.5" fill="#fff"/><ellipse cx="116" cy="60" rx="4.4" ry="2.8" fill="${F.pinkD}" opacity=".5"/><path d="M116 38 l-5 -4 M122 35 l-1 -6" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>`;
  s += `<g transform="translate(166 110) scale(.9)"><path d="M3 -28 L-8 -52" stroke="${F.blue}" stroke-width="4.4" stroke-linecap="round"/><path d="M-14 -24 L14 -24 L10 20 L-10 20Z" fill="${F.milk}" ${st(2.2)}/><path d="M-12.4 -6 L12.4 -6 L10 20 L-10 20Z" fill="${F.pinkS}" opacity=".85"/><path d="M-16 -30 L16 -30 L14 -24 L-14 -24Z" fill="#fff" ${st(2)}/></g>`;
  return s;
}
function bunny() { // Sprinkle, the share bunny
  let s = shadow(44) + `<ellipse cx="80" cy="184" rx="14" ry="7" fill="#fff" ${st(2.4)}/><ellipse cx="120" cy="184" rx="14" ry="7" fill="#fff" ${st(2.4)}/>`;
  s += `<path d="M78 82 Q62 30 80 22 Q96 30 92 80Z M108 80 Q112 28 130 24 Q144 36 124 84Z" fill="#fff" ${st()}/><path d="M80 70 Q72 40 80 32 Q88 40 86 70Z M114 70 Q118 40 128 34 Q134 44 120 72Z" fill="${F.blush}"/>`;
  s += `<ellipse cx="100" cy="150" rx="40" ry="36" fill="#fff" ${st()}/><circle cx="100" cy="106" r="38" fill="#fff" ${st()}/>`;
  s += [[70, 96, 30, F.pink], [128, 92, -40, F.blue], [84, 78, 70, F.gold], [116, 80, 10, F.mint], [72, 158, -20, F.blue], [130, 160, 40, F.pink], [98, 176, 80, F.gold]].map(([x, y, r, c]) => `<rect x="${x - 4.5}" y="${y - 1.7}" width="9" height="3.4" rx="1.7" fill="${c}" transform="rotate(${r} ${x} ${y})"/>`).join('');
  s += bface(100, 106, 'happy', .86) + `<path d="M96 110 L104 110 L100 115Z" fill="${F.pink}"/>`;
  s += `<g transform="translate(100 150)">${ring(0, 0, 17, F.blueM)}</g><circle cx="80" cy="150" r="6.4" fill="#fff" ${st(2.2)}/><circle cx="120" cy="150" r="6.4" fill="#fff" ${st(2.2)}/>`;
  return s;
}

/* ---------------- phases, ladder, rewards ---------------- */
const PH = [
  { n: 'Dough Ball', t: 'Mixed in a home kitchen', p: 1, bg: 'home', tag: 'Where every story starts' },
  { n: 'Puffy', t: 'Proofed, soft and rising', p: 2, bg: 'proof', tag: 'Resting on the proofing rack' },
  { n: 'Fresh Fried', t: 'Golden, and now with a hole', p: 3, bg: 'fryer', tag: 'Straight out of the fryer' },
  { n: 'Classic Glazed', t: 'First coat of shine', p: 4, bg: 'glaze', tag: 'Under the glaze waterfall' },
  { n: 'Pink Sprinkle', t: 'Gets the pink and the box', p: 5, bg: 'box', tag: 'Inside your pink box' },
  { n: 'Lotus Loaded', t: 'Drizzled, crumbed and stacked', p: 6, bg: 'counter', tag: 'On the shop counter' },
  { n: 'The Plus-One', t: 'Shades on, P&K in hand', p: 7, bg: 'cafe', tag: 'At the P&K bar' },
  { n: 'The Baker', t: 'Chef hat, apron and whisk', p: 8, bg: 'bake', tag: 'Back in the kitchen' },
  { n: 'Birthday Star', t: 'Party hat and a balloon', p: 9, bg: 'party', tag: 'At a Fati’s celebration' },
  { n: 'Al Ostora', t: 'Golden, crowned, the legend', p: 10, bg: 'stage', tag: 'The legend of the box' }
];
const phaseChar = (i, mood = 'happy', extra = {}) => dodo(PH[i].p, mood, extra);
const MOODN = { thriving: 'Fresh', happy: 'Sweet', okay: 'Cooling', sleepy: 'Sleepy', sad: 'Stale' };
const INC = [1, 2, 2, 2, 3, 3, 4, 4, 5, 6];
const VIS = []; { let v = 0; for (let ph = 0; ph < 10; ph++) for (let l = 0; l < 5; l++) { v += (ph === 0 && l === 0) ? 1 : INC[ph]; VIS.push(v); } }
const REW = { 1: 'Welcome · a free mini donut', 5: 'Free Classic Glazed Donut', 10: 'Free Americano', 15: 'Free Chocolate Crunch Donut', 20: 'Free Chocolate Chip Cookie', 25: 'Free Iced PNK Spanish Latte', 30: 'Free Lotus Overdose Donut', 35: 'Free Faticado', 40: 'Free Share Box of 8 Minis', 45: 'Free Top Picks Bundle', 50: 'Mega Birthday Donut + a free donut every week for a month' };
const EXTRA = { 13: '🍪 Squad: Chippy', 18: '🥤 Latti appears', 23: '🥪 Squad: Cado', 28: '💍 The date', 33: '🍫 Squad: Tilda', 36: '🍩 Baby Mini', 38: '🍦 Squad: Swirl', 41: '⚪ Baby Dot', 43: '💗 The hole family', 47: '✨ Golden glaze' };
const FILL_EXTRA = ['Sticker', 'New pose', 'Badge', 'Double-XP day', 'Scene item', 'New topping', 'Secret flavour', 'Skip-the-line'];

/* ---------------- pixel Dodo ---------------- */
const PIX = [
  '....dddddddd....',
  '..ddppppppppdd..',
  '.dppwpppppuppwd.',
  '.dpppppddpppppd.',
  'dppupphhhhpppwpd',
  'dpppppphhppppppd',
  'dpwppppddpppuppd',
  'dppppppppppppppd',
  'dppkkppppppkkppd',
  'dppkkppppppkkppd',
  'dpcpppkmmkpppcpd',
  'dpbppbpppppbppbd',
  '.dbbbpbbbbbbpbd.',
  '.dbbbbbbbbbbbbd.',
  '..ddbbbbbbbbdd..',
  '....dddddddd....',
  '...ff......ff...'
];
PIX.forEach((r, i) => { if (r.length !== 16) console.error('PIX row', i, r.length); });
const PPAL = { d: INK, p: F.pink, b: F.fried, h: F.friedD, k: INK, w: '#fff', u: F.blue, c: F.pinkD, m: INK, f: '#fff' };
function pixelDodo(px = 10, ox = 20, oy = 26, pal = PPAL) { let s = ''; PIX.forEach((row, y) => [...row].forEach((ch, x) => { if (pal[ch]) s += `<rect x="${ox + x * px}" y="${oy + y * px}" width="${px + .4}" height="${px + .4}" fill="${pal[ch]}"/>`; })); return s; }

/* ---------------- scenes ---------------- */
function xpBar(W, H, xp) { let s = `<rect x="0" y="${H - 9}" width="${W}" height="9" fill="rgba(78,16,41,.55)"/>`; for (let i = 0; i < 20; i++) s += `<circle cx="${8.2 + i * 12.6}" cy="${H - 4.5}" r="3.4" fill="none" stroke="${i < Math.round(xp * 20) ? F.gold : 'rgba(255,255,255,.3)'}" stroke-width="2"/>`; return s; }
function sceneBg(type, W = 256, H = 112) {
  const fl = H - 14; let s = '';
  const wall = (a, b) => { const g = lg([a, b]); return `<defs>${g.def}</defs><rect width="${W}" height="${H}" fill="${g.url}"/>`; };
  const floor = (c, d) => `<rect y="${fl}" width="${W}" height="14" fill="${c}"/>${Array.from({ length: 10 }, (_, i) => `<rect x="${i * 26}" y="${fl}" width="13" height="14" fill="${d}" opacity=".6"/>`).join('')}<path d="M0 ${fl} L${W} ${fl}" stroke="${INK}" stroke-width="1.2"/>`;
  const sign = (x, y, size = 20, c = '#fff') => `<g filter="url(#fglow)">${sT(x, y, size, c)}</g>`;
  const dn = (x, y, r = 8, c = F.pink) => ring(x, y, r, c);
  if (type === 'home') s += wall('#FFF4E4', '#FFE6D0') + `<rect x="20" y="14" width="56" height="44" rx="4" fill="#CFE6F5" stroke="${INK}" stroke-width="1.4"/><path d="M48 14 L48 58 M20 36 L76 36" stroke="#fff" stroke-width="2.4"/><path d="M16 12 Q28 30 18 58 M80 12 Q68 30 78 58" stroke="${F.pink}" stroke-width="5" fill="none" stroke-linecap="round"/>` + `<g transform="translate(206 ${fl})"><rect x="-30" y="-50" width="60" height="50" rx="4" fill="#fff" stroke="${INK}" stroke-width="1.4"/><rect x="-22" y="-28" width="44" height="22" rx="3" fill="#3A2A34"/><path d="M-22 -34 L22 -34" stroke="${F.blueL}" stroke-width="2"/>${[-16, 0, 16].map(x => `<circle cx="${x}" cy="-42" r="3" fill="${F.pink}"/>`).join('')}<path d="M-12 -50 Q-12 -62 0 -62 Q12 -62 12 -50Z" fill="${F.blueM}" stroke="${INK}" stroke-width="1.2"/></g>` + `<g transform="translate(112 22)"><rect x="-26" y="12" width="52" height="4" fill="#C98A4B"/>${[-16, 0, 16].map((x, i) => `<rect x="${x - 6}" y="-2" width="12" height="14" rx="3" fill="${[F.blush, F.blueL, F.gold][i]}" stroke="${INK}" stroke-width="1"/>`).join('')}</g>` + floor('#F8C6D6', '#fff');
  if (type === 'proof') s += wall('#FFEFD2', '#FFDFB0') + `<circle cx="128" cy="6" r="40" fill="${F.gold}" opacity=".25"/><path d="M128 0 L128 10" stroke="${INK}" stroke-width="1.6"/><path d="M116 10 L140 10 L134 22 L122 22Z" fill="${F.pink}" stroke="${INK}" stroke-width="1.2"/>` + [36, 218].map(x => `<g transform="translate(${x} ${fl})"><path d="M-24 0 L-24 -74 M24 0 L24 -74" stroke="#8E97A8" stroke-width="3"/>${[-18, -40, -62].map(y => `<path d="M-24 ${y} L24 ${y}" stroke="#8E97A8" stroke-width="2.4"/>${[-13, 0, 13].map(dx => `<ellipse cx="${dx}" cy="${y - 6}" rx="6" ry="5" fill="${F.dough}" stroke="${INK}" stroke-width="1"/>`).join('')}`).join('')}</g>`).join('') + floor('#E9D2A8', '#DDBF8A');
  if (type === 'fryer') s += wall(F.blueXL, '#C9DAEA') + Array.from({ length: 9 }, (_, i) => `<path d="M${i * 32} 0 L${i * 32} ${fl}" stroke="#fff" stroke-width="1.4" opacity=".7"/>`).join('') + [28, 56].map(y => `<path d="M0 ${y} L${W} ${y}" stroke="#fff" stroke-width="1.4" opacity=".7"/>`).join('') + `<g transform="translate(204 ${fl})"><rect x="-40" y="-18" width="80" height="18" fill="#3A2A34"/>${[-22, -8, 6, 20].map(x => `<path d="M${x} -18 q4 -8 0 -14 q-4 6 0 14Z" fill="${F.gold}"/>`).join('')}<path d="M-36 -62 L36 -62 L32 -30 L-32 -30Z" fill="#C9D3DE" stroke="${INK}" stroke-width="1.4"/><ellipse cx="0" cy="-62" rx="36" ry="7" fill="#F2B84B" stroke="${INK}" stroke-width="1.2"/>${[[-16, -64], [4, -60], [18, -65]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#FFE39A"/>`).join('')}<path d="M-36 -52 L-48 -52 M36 -52 L48 -52" stroke="${INK}" stroke-width="3" stroke-linecap="round"/></g>` + steam(190, 20, '#fff', 3) + steam(214, 26, '#fff', 3) + floor('#B9C7D6', '#A3B4C6');
  if (type === 'glaze') s += wall(F.blushL, F.blush) + `<rect x="150" y="14" width="106" height="9" rx="4" fill="#C9D3DE" stroke="${INK}" stroke-width="1.2"/><path d="M158 23 L250 23 L250 60 Q238 70 226 58 Q214 48 204 62 Q194 74 182 60 Q170 48 158 62Z" fill="${F.glaze}" opacity=".95" stroke="${INK}" stroke-width="1"/>` + `<g transform="translate(204 ${fl})"><path d="M-48 -18 L48 -18" stroke="#8E97A8" stroke-width="3"/><path d="M-44 -18 L-44 0 M44 -18 L44 0" stroke="#8E97A8" stroke-width="3"/>${[-30, -10, 10, 30].map(x => dn(x, -25, 8, F.glaze)).join('')}</g>` + sign(52, 34, 22, F.pink) + floor('#F3B2C6', '#fff');
  if (type === 'box') s += `<rect width="${W}" height="${H}" fill="${F.pinkS}"/><rect width="${W}" height="${H}" fill="url(#fdots)"/><path d="M0 0 L${W} 0 L${W - 16} 22 L16 22Z" fill="${F.blush}" stroke="${INK}" stroke-width="1.2"/>` + sT(128, 62, 44, '#fff', 'Fati’s', 'middle', 'opacity=".28"') + [[30, F.blueM], [62, F.glaze], [196, F.choc], [228, F.gold]].map(([x, c]) => dn(x, fl - 13, 13, c)).join('') + `<rect y="${fl}" width="${W}" height="14" fill="${F.blushL}"/><path d="M0 ${fl} L${W} ${fl}" stroke="${INK}" stroke-width="1.2"/>`;
  if (type === 'counter') s += wall('#F29BB8', F.pink) + sign(128, 28, 24) + [44, 212].map(x => `<g transform="translate(${x} ${fl})"><rect x="-40" y="-52" width="80" height="52" rx="6" fill="#fff" fill-opacity=".35" stroke="${INK}" stroke-width="1.4"/><path d="M-40 -28 L40 -28" stroke="${INK}" stroke-width="1.2"/>${[-24, 0, 24].map((dx, i) => dn(dx, -38, 8, [F.pink, F.choc, F.blueM][i]) + dn(dx, -12, 8, [F.gold, F.pinkL, F.glaze][i])).join('')}</g>`).join('') + floor('#fff', F.blush);
  if (type === 'cafe') { s += `<rect width="${W}" height="${H}" fill="#7FA8C8"/>`; for (let x = 0; x < W; x += 16) for (let y = 0; y < fl; y += 16) s += `<rect x="${x + 1.5}" y="${y + 1.5}" width="13" height="13" rx="2" fill="#CFE2F0" opacity="${.5 + ((x + y) % 48) / 120}"/>`; s += Array.from({ length: 5 }, (_, i) => `<path d="M${i * 64} 0 L${i * 64} ${fl}" stroke="${F.red}" stroke-width="3"/>`).join('') + `<path d="M0 48 L${W} 48" stroke="${F.red}" stroke-width="3"/>` + `<rect x="0" y="${fl - 24}" width="${W}" height="24" fill="${F.pink}" stroke="${INK}" stroke-width="1.2"/><rect x="0" y="${fl - 28}" width="${W}" height="5" fill="#fff" stroke="${INK}" stroke-width="1"/>` + [28, 60, 206, 236].map((x, i) => `<g transform="translate(${x} ${fl - 28}) scale(.6)"><path d="M-10 -26 L10 -26 L7 0 L-7 0Z" fill="${F.milk}" stroke="${INK}" stroke-width="1.6"/><path d="M-9 -12 L9 -12 L7 0 L-7 0Z" fill="${[F.pinkS, '#C98A4B', F.pinkS, '#9CCB7A'][i]}"/><path d="M2 -26 L8 -42" stroke="${F.blue}" stroke-width="3"/></g>`).join('') + floor('#F8C6D6', '#fff'); }
  if (type === 'bake') s += wall('#F3F5F8', '#DDE3EA') + `<text x="18" y="26" font-family="Caveat" font-weight="700" font-size="16" fill="${F.pink}">baking w/ Fati</text><path d="M14 44 L96 44" stroke="#8E97A8" stroke-width="3"/>` + [[26, F.blush], [46, '#fff'], [66, F.blueL], [84, F.gold]].map(([x, c]) => `<rect x="${x - 6}" y="30" width="12" height="14" rx="3" fill="${c}" stroke="${INK}" stroke-width="1"/>`).join('') + `<g transform="translate(210 ${fl})"><rect x="-36" y="-62" width="72" height="62" rx="5" fill="#8E97A8" stroke="${INK}" stroke-width="1.4"/><rect x="-28" y="-44" width="56" height="34" rx="4" fill="#2A1A22"/><rect x="-24" y="-40" width="48" height="26" rx="3" fill="#F2B84B" opacity=".5"/>${[-16, 0, 16].map(x => dn(x, -26, 6, F.fried)).join('')}${[-22, -8, 6, 20].map(x => `<circle cx="${x}" cy="-54" r="2.6" fill="#fff"/>`).join('')}</g>` + `<rect x="0" y="${fl - 16}" width="150" height="16" fill="#C9D3DE" stroke="${INK}" stroke-width="1.2"/>` + floor('#B9C7D6', '#fff');
  if (type === 'party') s += wall(F.blueXL, F.blueL) + Array.from({ length: 12 }, (_, i) => `<path d="M${i * 22} 4 L${i * 22 + 11} 18 L${i * 22 + 22} 4Z" fill="${[F.pink, '#fff', F.gold, F.blue][i % 4]}" stroke="${INK}" stroke-width=".8"/>`).join('') + [[28, 54, F.pink], [50, 40, F.gold], [214, 44, F.pink], [236, 60, '#fff']].map(([x, y, c]) => `<path d="M${x} ${y + 14} Q${x - 4} ${y + 34} ${x + 2} ${fl}" stroke="${INK}" stroke-width="1" fill="none"/><ellipse cx="${x}" cy="${y}" rx="11" ry="14" fill="${c}" stroke="${INK}" stroke-width="1.2"/>`).join('') + [['H', 88], ['B', 128], ['D', 168]].map(([t, x]) => `${dn(x, 44, 15, F.pink)}<circle cx="${x}" cy="${42.8}" r="9" fill="${F.pink}"/><text x="${x}" y="48" font-family="Shrikhand" font-size="14" fill="#fff" text-anchor="middle">${t}</text>`).join('') + Array.from({ length: 16 }, (_, i) => `<rect x="${(i * 43) % W}" y="${24 + (i * 19) % (fl - 34)}" width="3" height="6" fill="${[F.pink, F.gold, F.blue, '#fff'][i % 4]}" transform="rotate(${i * 37} ${(i * 43) % W} ${24 + (i * 19) % (fl - 34)})"/>`).join('') + floor('#fff', F.blush);
  if (type === 'stage') { const g = lg([F.wine, F.night]); s += `<defs>${g.def}</defs><rect width="${W}" height="${H}" fill="${g.url}"/><rect width="${W}" height="${H}" fill="url(#frings)"/>` + [40, 216].map(x => `<path d="M${x} 0 L${x - 34} ${fl} L${x + 34} ${fl}Z" fill="#FFF3C4" opacity=".14"/>`).join('') + Array.from({ length: 22 }, (_, i) => `<rect x="${(i * 41) % W}" y="${(i * 23) % (fl - 10)}" width="3" height="6" fill="${[F.gold, F.pink, '#fff', F.blueL][i % 4]}" transform="rotate(${i * 33} ${(i * 41) % W} ${(i * 23) % (fl - 10)})"/>`).join('') + `<rect y="${fl}" width="${W}" height="14" fill="${F.goldD}"/><path d="M0 ${fl} L${W} ${fl}" stroke="${INK}" stroke-width="1.2"/>`; }
  if (type === 'xmas') s += wall('#F8C6D6', '#F29BB8') + Array.from({ length: 22 }, (_, i) => `<circle cx="${(i * 37) % W}" cy="${(i * 29) % (fl - 8)}" r="${1.4 + i % 3 * .6}" fill="#fff" opacity=".9"/>`).join('') + [[30, 1], [64, .7], [198, .75], [230, 1]].map(([x, k]) => `<g transform="translate(${x} ${fl}) scale(${k})"><rect x="-3" y="-10" width="6" height="10" fill="#8A5636"/><path d="M0 -70 L-18 -44 L-9 -44 L-24 -24 L-12 -24 L-28 -8 L28 -8 L12 -24 L24 -24 L9 -44 L18 -44Z" fill="#2F6B4A" stroke="${INK}" stroke-width="1.2"/>${[[-8, -18, F.pink], [8, -30, F.gold], [-4, -40, '#fff'], [12, -14, F.pink]].map(([a, b, c]) => `<circle cx="${a}" cy="${b}" r="2.6" fill="${c}"/>`).join('')}<path d="M0 -78 l2.4 5.6 6 .4 -4.6 4 1.4 6 -5.2 -3.2 -5.2 3.2 1.4 -6 -4.6 -4 6 -.4Z" fill="${F.gold}"/></g>`).join('') + `<path d="M0 ${fl} Q40 ${fl - 12} 90 ${fl - 2} Q150 ${fl - 14} 200 ${fl - 3} Q230 ${fl - 10} ${W} ${fl - 2} L${W} ${H} L0 ${H}Z" fill="#fff" stroke="${INK}" stroke-width="1"/>`;
  if (type === 'valentine') s += wall('#FFD9E5', '#F29BB8') + [[28, 30, 12], [60, 62, 7], [92, 22, 6], [176, 26, 8], [214, 56, 13], [240, 24, 6], [36, 78, 5], [196, 82, 5]].map(([x, y, r], i) => hrt(x, y, r, i % 2 ? '#fff' : F.red)).join('') + floor(F.pink, F.pinkD);
  if (type === 'ramadan') { const g = lg([F.night, '#5A1838']); s += `<defs>${g.def}</defs><rect width="${W}" height="${H}" fill="${g.url}"/><path d="M214 14 a14 14 0 1 0 12 22 a11 11 0 1 1 -12 -22Z" fill="${F.gold}"/>` + [30, 70, 110, 150].map((x, i) => `<path d="M${x} 0 L${x} ${16 + i % 2 * 8}" stroke="${F.gold}" stroke-width="1"/><path d="M${x - 5} ${16 + i % 2 * 8} L${x + 5} ${16 + i % 2 * 8} L${x + 6} ${26 + i % 2 * 8} L${x - 6} ${26 + i % 2 * 8}Z" fill="${[F.gold, F.pink, F.blueL, F.blush][i]}" stroke="${INK}" stroke-width="1"/>`).join('') + Array.from({ length: 10 }, (_, i) => spark((i * 53) % W, 40 + (i * 17) % 30, 2.4, '#fff')).join('') + `<rect y="${fl}" width="${W}" height="14" fill="#1C0812"/>`; }
  if (type === 'summer') { const g = lg(['#8FD6F2', '#D6F1FA']); s += `<defs>${g.def}</defs><rect width="${W}" height="${H}" fill="${g.url}"/><circle cx="214" cy="24" r="14" fill="${F.gold}"/><rect y="${fl - 20}" width="${W}" height="20" fill="#4FB3D9" opacity=".8"/>` + `<g transform="translate(46 ${fl})"><path d="M0 0 L8 -70" stroke="${INK}" stroke-width="2.4"/><path d="M-34 -52 Q10 -96 54 -64 Q30 -66 10 -70 Q-12 -66 -34 -52Z" fill="#fff" stroke="${INK}" stroke-width="1.4"/><path d="M-34 -52 Q-14 -76 8 -86 Q-4 -70 -12 -62Z M30 -82 Q46 -74 54 -64 Q40 -66 28 -68Z" fill="${F.blue}"/></g>` + floor('#F6E2B8', '#E9CF98'); }
  if (type === 'tuesday') s += wall(F.blueL, F.blueM) + `<g transform="translate(46 44)"><rect x="-28" y="-30" width="56" height="60" rx="5" fill="#fff" stroke="${INK}" stroke-width="1.4"/><rect x="-28" y="-30" width="56" height="16" rx="5" fill="${F.pink}"/><text x="0" y="-18" font-family="DM Sans" font-weight="700" font-size="9" fill="#fff" text-anchor="middle">TRIAL</text><text x="0" y="16" font-family="Shrikhand" font-size="24" fill="${F.blue}" text-anchor="middle">Tue</text></g>` + `<g transform="translate(212 ${fl})"><rect x="-34" y="-12" width="68" height="12" fill="#fff" stroke="${INK}" stroke-width="1.2"/>${[[-20, F.pink], [0, F.gold], [20, F.mint]].map(([x, c]) => `<path d="M${x - 4} -44 L${x + 4} -44 L${x + 4} -32 L${x + 10} -12 L${x - 10} -12 L${x - 4} -32Z" fill="#fff" fill-opacity=".6" stroke="${INK}" stroke-width="1.2"/><path d="M${x - 7} -22 L${x + 7} -22 L${x + 10} -12 L${x - 10} -12Z" fill="${c}"/>`).join('')}</g>` + `<text x="166" y="20" font-family="Caveat" font-weight="700" font-size="15" fill="#fff" text-anchor="middle">new flavour, first bite</text>` + floor('#fff', F.blueXL);
  if (type === 'opening') s += wall('#FFD9E5', F.blush) + `<rect x="20" y="20" width="216" height="${fl - 20}" fill="${F.pink}" stroke="${INK}" stroke-width="1.4"/>` + Array.from({ length: 9 }, (_, i) => `<path d="M${20 + i * 24} 20 L${44 + i * 24} 20 L${44 + i * 24} 34 Q${32 + i * 24} 42 ${20 + i * 24} 34Z" fill="${i % 2 ? '#fff' : F.blush}" stroke="${INK}" stroke-width="1"/>`).join('') + sT(128, 15, 14, F.wine) + [[34, 86], [166, 218]].map(([a, b]) => `<rect x="${a}" y="46" width="${b - a}" height="${fl - 46}" fill="#FFF4F8" stroke="${INK}" stroke-width="1.2"/>`).join('') + `<path d="M20 70 Q128 86 236 70" stroke="${F.red}" stroke-width="5" fill="none"/><path d="M118 76 L108 92 L128 84 L148 92 L138 76Z" fill="${F.red}" stroke="${INK}" stroke-width="1"/>` + floor('#fff', F.blush);
  return s;
}
function bScene(char, type, o = {}) {
  const W = 256, H = o.h || 112, fl = H - 14, k = o.k || .5;
  let s = `<defs>${FILTERS}</defs>` + sceneBg(type, W, H) + (o.back || '');
  s += place(char, 128 + (o.dx || 0), k, fl) + (o.front ? o.front(fl, k) : '');
  if (o.xp !== undefined) s += xpBar(W, H, o.xp);
  return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
}
const phaseScene = (i, mood = 'happy', o = {}) => bScene(phaseChar(i, mood, o.co || {}), PH[i].bg, { k: i < 2 ? .58 : .5, ...o });

const IC = `<svg viewBox="0 0 80 80"><rect width="80" height="80" fill="${F.pink}"/><circle cx="40" cy="40" r="20" fill="none" stroke="#fff" stroke-width="15"/><rect x="24" y="22" width="9" height="3.6" rx="1.8" fill="${F.pink}" transform="rotate(30 28 24)"/><rect x="50" y="26" width="9" height="3.6" rx="1.8" fill="${F.blue}" transform="rotate(-40 54 28)"/><rect x="46" y="54" width="9" height="3.6" rx="1.8" fill="${F.pink}" transform="rotate(20 50 56)"/><rect x="22" y="50" width="9" height="3.6" rx="1.8" fill="${F.blue}" transform="rotate(-20 26 52)"/></svg>`;
const ORG = (fg = '#fff') => `<svg viewBox="0 0 150 44" width="120" height="35" style="display:block">${sT(4, 33, 32, fg, 'Fati’s', 'start')}</svg>`;

/* ---------------- Stampet wrapper (generated from the proposal) ---------------- */
{
  const CFG = {"char": "Dodo", "treat": "🍩", "color": "#DB3A71", "color2": "#4E1029", "fonts": [{"family": "Shrikhand", "weight": 400, "url": "/brands/fatis/fonts/shrikhand400.woff", "fmt": "woff"}, {"family": "DM Sans", "weight": 400, "url": "/brands/fatis/fonts/dmsans400.woff", "fmt": "woff"}, {"family": "DM Sans", "weight": 500, "url": "/brands/fatis/fonts/dmsans500.woff", "fmt": "woff"}, {"family": "DM Sans", "weight": 700, "url": "/brands/fatis/fonts/dmsans700.woff", "fmt": "woff"}, {"family": "Caveat", "weight": 700, "url": "/brands/fatis/fonts/caveat700.woff", "fmt": "woff"}], "extraBgs": ["home", "proof", "fryer", "glaze", "box", "counter", "cafe", "bake", "party", "stage", "xmas", "valentine", "ramadan", "summer", "tuesday", "opening"], "bgNames": {}, "defs": "FDEFS", "acc": "FACC", "lines": ["Hi hi!", "Tap me again!", "One more visit and I level up 👀", "Don’t forget about me!", "Wheee!", "Best customer ever.", "I was literally just thinking about you."]};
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

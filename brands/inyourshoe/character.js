/* In Your Shoe · Izzy. Character module for Stampet (window.ST_CHAR), made from the proposal. Demo, not affiliated. */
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
   IN YOUR SHOE · Izzy · Wallet Pet proposal
   ===================================================================== */
document.body.className = 'iy';
const INK = '#0E0E0E';
const B = { black: '#0E0E0E', paper: '#F5F2ED', cream: '#EFE6D8', org: '#FF9203', orgD: '#C96F00', orgL: '#FFD9A0', red: '#B5302A', redD: '#7E1F1B', navy: '#1F2A44', blue: '#3F6FB5', denim: '#7C9CC4', denimD: '#4F6E99', teal: '#1E7F7A', green: '#3E7A4E', olive: '#7A7A3E', brown: '#7A4A2E', leather: '#5A3320', grey: '#8F8F8F', greyL: '#D9D6D0', greyD: '#4A4A4A', pink: '#F2A9B4', pinkD: '#D9647A', yellow: '#F2C14E', lilac: '#B9A6E0', mint: '#A9DCC6', white: '#FFFFFF', gold: '#F2C14E', night: '#141A2A' };
const SKIN = ['#E8B88E', '#C68E63', '#8A5A3C', '#F4D5B7'];
const HAIRC = ['#1E1512', '#5A3320', '#C2542D', '#B9B4AE'];
const SENDER = '[Your name / studio]';
const place = (g, x, k, fl) => `<g transform="translate(${x - 100 * k} ${fl + 3 - 192 * k}) scale(${k})">${g}</g>`;
const scG = (s, sc) => `<g transform="translate(100 192) scale(${sc}) translate(-100 -192)">${s}</g>`;
let INKC = INK;
const st = (w = 3) => `stroke="${INKC}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

const BDEFS = `<svg width="0" height="0" style="position:absolute"><defs>
<filter id="kclay" x="-25%" y="-25%" width="150%" height="150%"><feGaussianBlur in="SourceAlpha" stdDeviation="5" result="b"/><feSpecularLighting in="b" surfaceScale="6" specularConstant=".8" specularExponent="20" lighting-color="#fff" result="sp"><fePointLight x="40" y="-40" z="170"/></feSpecularLighting><feComposite in="sp" in2="SourceAlpha" operator="in" result="sp2"/><feDiffuseLighting in="b" surfaceScale="5" diffuseConstant="1.15" lighting-color="#fff" result="df"><feDistantLight azimuth="225" elevation="50"/></feDiffuseLighting><feComposite in="SourceGraphic" in2="df" operator="arithmetic" k1="1" k2="0" k3="0" k4="0" result="lit"/><feComposite in="lit" in2="sp2" operator="arithmetic" k1="0" k2="1" k3=".5" k4="0" result="out"/><feComposite in="out" in2="SourceAlpha" operator="in"/></filter>
<filter id="bsticker" x="-25%" y="-25%" width="150%" height="150%"><feMorphology in="SourceAlpha" operator="dilate" radius="7" result="d"/><feFlood flood-color="#fff"/><feComposite in2="d" operator="in" result="w"/><feMorphology in="SourceAlpha" operator="dilate" radius="9" result="d2"/><feFlood flood-color="${B.black}"/><feComposite in2="d2" operator="in" result="k"/><feOffset in="k" dx="5" dy="6" result="o"/><feMerge><feMergeNode in="o"/><feMergeNode in="k"/><feMergeNode in="w"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="bglow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="duo"><feColorMatrix type="matrix" values=".33 .5 .17 0 0 .33 .5 .17 0 0 .33 .5 .17 0 0 0 0 0 1 0"/><feComponentTransfer><feFuncR type="discrete" tableValues=".055 1 1 .96"/><feFuncG type="discrete" tableValues=".055 .573 .573 .95"/><feFuncB type="discrete" tableValues=".055 .012 .012 .93"/></feComponentTransfer></filter>
<pattern id="bdots" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.4" fill="${INK}" opacity=".35"/></pattern>
<pattern id="pjdots" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="4" cy="4" r="2.2" fill="#fff"/><circle cx="11" cy="11" r="2.2" fill="${B.org}"/></pattern>
<pattern id="chk" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="6" height="12" fill="#fff" opacity=".22"/><rect width="12" height="6" fill="#fff" opacity=".22"/></pattern>
<pattern id="bgrid" width="56" height="56" patternUnits="userSpaceOnUse"><g opacity=".1" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round"><path d="M10 8 L20 8 L20 24 Q20 27 24 28 Q30 30 29 34 Q28 37 22 37 L14 37 Q10 37 10 32Z"/><path d="M38 34 L48 34 L48 50 Q48 53 52 54 Q58 56 57 60 L38 60Z" transform="translate(-4 -14) rotate(14 46 46)"/></g></pattern>
</defs></svg>`;

/* ---------------- bits ---------------- */
const spark = (x, y, r, c = B.org) => `<path d="M${x} ${y - r} L${x + r * .25} ${y - r * .25} L${x + r} ${y} L${x + r * .25} ${y + r * .25} L${x} ${y + r} L${x - r * .25} ${y + r * .25} L${x - r} ${y} L${x - r * .25} ${y - r * .25}Z" fill="${c}" ${st(1.4)}/>`;
const hrt = (x, y, r, c = B.pinkD) => `<path d="M${x} ${y + r * .9} C${x - r * 1.6} ${y - r * .2} ${x - r * .8} ${y - r * 1.4} ${x} ${y - r * .45} C${x + r * .8} ${y - r * 1.4} ${x + r * 1.6} ${y - r * .2} ${x} ${y + r * .9}Z" fill="${c}" ${st(1.4)}/>`;
const iT = (x, y, size, c = B.black, t = 'IN YOUR SHOE', anchor = 'middle', extra = '') => `<text x="${x}" y="${y}" font-family="Montserrat" font-weight="900" font-size="${size}" fill="${c}" text-anchor="${anchor}" ${extra}>${t}</text>`;
const mk = (x, y, size, c, t, anchor = 'middle', extra = '') => `<text x="${x}" y="${y}" font-family="Marker" font-size="${size}" fill="${c}" text-anchor="${anchor}" ${extra}>${t}</text>`;

/* faces */
function bface(cx, cy, mood = 'happy', k = 1, o = {}) {
  const ex = (o.ex || 15) * k; let s = '';
  const eye = (x) => `<ellipse cx="${x}" cy="${cy}" rx="${5.2 * k}" ry="${6.6 * k}" fill="${INK}"/><circle cx="${x + 1.8 * k}" cy="${cy - 2.4 * k}" r="${1.9 * k}" fill="#fff"/>`;
  const cheeks = (c = '#F0707E', op = .42) => `<ellipse cx="${cx - ex - 7 * k}" cy="${cy + 11 * k}" rx="${6 * k}" ry="${3.4 * k}" fill="${c}" opacity="${op}"/><ellipse cx="${cx + ex + 7 * k}" cy="${cy + 11 * k}" rx="${6 * k}" ry="${3.4 * k}" fill="${c}" opacity="${op}"/>`;
  const brows = (dy = 0, tilt = 0) => `<path d="M${cx - ex - 6 * k} ${cy - 12 * k + dy + tilt} L${cx - ex + 5 * k} ${cy - 13 * k + dy - tilt} M${cx + ex - 5 * k} ${cy - 13 * k + dy - tilt} L${cx + ex + 6 * k} ${cy - 12 * k + dy + tilt}" stroke="${INK}" stroke-width="${2.4 * k}" stroke-linecap="round"/>`;
  if (mood === 'sleepy') return cheeks() + `<path d="M${cx - ex - 6 * k} ${cy} Q${cx - ex} ${cy + 5 * k} ${cx - ex + 6 * k} ${cy} M${cx + ex - 6 * k} ${cy} Q${cx + ex} ${cy + 5 * k} ${cx + ex + 6 * k} ${cy}" stroke="${INK}" stroke-width="${2.8 * k}" fill="none" stroke-linecap="round"/><ellipse cx="${cx}" cy="${cy + 14 * k}" rx="${3.4 * k}" ry="${4 * k}" fill="${INK}"/>`;
  if (mood === 'okay') return cheeks('#F0707E', .25) + brows(1, 0) + `<path d="M${cx - ex - 4.5 * k} ${cy - 2 * k} Q${cx - ex} ${cy + 6 * k} ${cx - ex + 4.5 * k} ${cy - 2 * k}Z M${cx + ex - 4.5 * k} ${cy - 2 * k} Q${cx + ex} ${cy + 6 * k} ${cx + ex + 4.5 * k} ${cy - 2 * k}Z" fill="${INK}"/><path d="M${cx - 6 * k} ${cy + 14 * k} L${cx + 6 * k} ${cy + 14 * k}" stroke="${INK}" stroke-width="${2.6 * k}" stroke-linecap="round"/>`;
  if (mood === 'sad') return brows(0, -2.5 * k) + `<path d="M${cx - ex - 6 * k} ${cy + 2 * k} Q${cx - ex} ${cy - 3 * k} ${cx - ex + 6 * k} ${cy + 2 * k} M${cx + ex - 6 * k} ${cy + 2 * k} Q${cx + ex} ${cy - 3 * k} ${cx + ex + 6 * k} ${cy + 2 * k}" stroke="${INK}" stroke-width="${2.8 * k}" fill="none" stroke-linecap="round"/><path d="M${cx - 6 * k} ${cy + 17 * k} Q${cx} ${cy + 11 * k} ${cx + 6 * k} ${cy + 17 * k}" stroke="${INK}" stroke-width="${2.8 * k}" fill="none" stroke-linecap="round"/><path d="M${cx - ex - 2 * k} ${cy + 6 * k} q${-2 * k} ${6 * k} 0 ${8 * k} q${2 * k} ${-2 * k} 0 ${-8 * k}Z" fill="#8EC5F0"/>`;
  s += cheeks() + (o.shades ? '' : brows() + eye(cx - ex) + eye(cx + ex));
  if (o.lashes && !o.shades) s += `<path d="M${cx - ex - 5 * k} ${cy - 5 * k} l${-4 * k} ${-3 * k} M${cx + ex + 5 * k} ${cy - 5 * k} l${4 * k} ${-3 * k}" stroke="${INK}" stroke-width="${2 * k}" stroke-linecap="round"/>`;
  if (mood === 'thriving') s += `<path d="M${cx - 8 * k} ${cy + 9 * k} L${cx + 8 * k} ${cy + 9 * k} Q${cx + 7 * k} ${cy + 20 * k} ${cx} ${cy + 20 * k} Q${cx - 7 * k} ${cy + 20 * k} ${cx - 8 * k} ${cy + 9 * k}Z" fill="${INK}"/><path d="M${cx - 4 * k} ${cy + 17 * k} Q${cx} ${cy + 13 * k} ${cx + 4 * k} ${cy + 17 * k}" fill="#F0606E"/>`;
  else s += `<path d="M${cx - 7 * k} ${cy + 11 * k} Q${cx} ${cy + 18 * k} ${cx + 7 * k} ${cy + 11 * k}" stroke="${INK}" stroke-width="${2.6 * k}" fill="none" stroke-linecap="round"/>`;
  return s;
}

/* ---------------- props ---------------- */
const sockP = 'M-9 -24 L9 -24 L9 4 Q9 9 15 11 Q24 14 22 22 Q20 27 9 27 L-3 27 Q-11 27 -10 14Z';
const sock = (x, y, k = 1, c = B.org, c2 = '#fff', pat = 'stripes', rot = 0) => { const id = uid('sk'); let p = ''; if (pat === 'stripes') p = [-10, -3, 4].map(yy => `<rect x="-12" y="${yy}" width="24" height="3.4" fill="${c2}"/>`).join(''); if (pat === 'dots') p = [[-3, -8], [4, -1], [-4, 6], [8, 18], [0, 20], [16, 20]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="2.4" fill="${c2}"/>`).join(''); if (pat === 'block') p = `<rect x="-12" y="-4" width="40" height="34" fill="${c2}"/>`; if (pat === 'argyle') p = [[0, -8], [0, 6], [12, 19]].map(([a, b]) => `<path d="M${a} ${b - 7} L${a + 6} ${b} L${a} ${b + 7} L${a - 6} ${b}Z" fill="${c2}"/>`).join(''); if (pat === 'smile') p = `<circle cx="0" cy="0" r="7" fill="${c2}"/><circle cx="-2.5" cy="-2" r="1.2" fill="${INK}"/><circle cx="2.5" cy="-2" r="1.2" fill="${INK}"/><path d="M-3.5 1.5 Q0 5 3.5 1.5" stroke="${INK}" stroke-width="1.3" fill="none"/>`; if (pat === 'check') p = `<rect x="-12" y="-26" width="40" height="56" fill="url(#chk)"/>`; if (pat === 'fluffy') p = Array.from({ length: 12 }, (_, i) => `<circle cx="${-6 + (i * 7) % 26}" cy="${-14 + (i * 11) % 38}" r="2" fill="${c2}" opacity=".7"/>`).join('');
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${k})"><clipPath id="${id}"><path d="${sockP}"/></clipPath><path d="${sockP}" fill="${c}"/><g clip-path="url(#${id})">${p}<rect x="-12" y="-26" width="24" height="7" fill="${c2}"/><path d="M12 14 Q22 12 26 22 L26 30 L10 30Z" fill="${c2}" opacity=".85"/></g><path d="${sockP}" fill="none" ${st(2.2)}/></g>`; };
const shopBag = (x, y, k = 1, c = B.black) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-9 -14 Q-9 -28 0 -28 Q9 -28 9 -14" fill="none" ${st(2.4)}/><path d="M-16 -14 L16 -14 L18 20 L-18 20Z" fill="${c}" ${st(2.4)}/>${iT(0, 8, 11, B.org, 'IYS')}</g>`;
const HOLD = {
  bag: () => shopBag(158, 158, 1),
  bag2: () => shopBag(158, 158, 1, B.org).replace(`fill="${B.org}" text`, `fill="${B.black}" text`),
  mug: () => `<g transform="translate(160 132)"><path d="M10 -6 q10 0 10 8 q0 8 -10 8" fill="none" ${st(2.6)}/><path d="M-11 -10 L11 -10 L9 12 L-9 12Z" fill="#fff" ${st(2.4)}/><path d="M-4 -16 q-4 -6 0 -10 M4 -16 q-4 -6 0 -10" stroke="${B.grey}" stroke-width="2" fill="none" stroke-linecap="round"/></g>`,
  phone: () => `<g transform="translate(160 122) rotate(12)"><rect x="-8" y="-15" width="16" height="30" rx="3" fill="${B.black}" ${st(2)}/><circle cx="0" cy="-8" r="3" fill="${B.greyD}"/></g>`,
  skate: () => `<g transform="translate(166 136) rotate(8)"><rect x="-7" y="-48" width="14" height="96" rx="7" fill="${B.org}" ${st(2.4)}/><path d="M-4 -30 L4 -30 M-4 30 L4 30" stroke="${INK}" stroke-width="2"/><circle cx="-9" cy="-30" r="4" fill="#fff" ${st(1.8)}/><circle cx="-9" cy="30" r="4" fill="#fff" ${st(1.8)}/>${iT(0, 4, 7, B.black, 'IYS', 'middle', 'transform="rotate(-90 0 2)"')}</g>`,
  handbag: () => `<g transform="translate(160 156)"><path d="M-10 -8 Q-10 -24 0 -24 Q10 -24 10 -8" fill="none" ${st(2.6)}/><path d="M-16 -8 L16 -8 Q20 14 12 16 L-12 16 Q-20 14 -16 -8Z" fill="${B.blue}" ${st(2.4)}/><circle cx="0" cy="2" r="2.6" fill="${B.gold}"/></g>`,
  lantern: () => `<g transform="translate(160 150)"><path d="M0 -26 L0 -16" stroke="${INK}" stroke-width="2"/><path d="M-9 -16 L9 -16 L12 12 L-12 12Z" fill="${B.yellow}" ${st(2.2)}/><path d="M-6 -12 L6 -12 L8 8 L-8 8Z" fill="#FFF3C4"/><path d="M-10 12 L10 12 L7 18 L-7 18Z" fill="${B.orgD}" ${st(2)}/></g>`,
  sockUp: () => sock(162, 96, 1, B.org, '#fff', 'stripes', 12),
  towel: () => `<g transform="translate(162 146)"><rect x="-12" y="-18" width="24" height="44" rx="4" fill="${B.teal}" ${st(2.4)}/>${[-10, 0, 10].map(y => `<rect x="-12" y="${y}" width="24" height="4" fill="${B.yellow}"/>`).join('')}</g>`,
  ball: () => `<g transform="translate(160 150)"><circle r="14" fill="#fff" ${st(2.4)}/><path d="M0 -6 L6 -2 L4 5 L-4 5 L-6 -2Z" fill="${INK}"/></g>`,
  blanket: () => `<g transform="translate(160 150)"><path d="M-14 -20 L14 -20 L16 22 L-16 22Z" fill="${B.pink}" ${st(2.4)}/>${[[-6, -8], [6, 0], [-4, 10], [8, 14]].map(([a, b]) => hrt(a, b, 3.4, B.red)).join('')}</g>`,
  trophy: () => `<g transform="translate(160 134)"><path d="M-10 -18 L10 -18 L8 0 Q0 8 -8 0Z" fill="${B.gold}" ${st(2.4)}/><path d="M-10 -14 q-8 0 -6 8 M10 -14 q8 0 6 8" fill="none" ${st(2.2)}/><rect x="-7" y="6" width="14" height="6" fill="${B.orgD}" ${st(2)}/></g>`
};

/* ---------------- the human ---------------- */
const bodyP = (w, hem) => `M${100 - w} 110 Q${100 - w} 100 ${100 - w + 10} 100 L${100 + w - 10} 100 Q${100 + w} 100 ${100 + w} 110 L${100 + w - 1} ${hem} Q100 ${hem + 5} ${100 - w + 1} ${hem}Z`;
const ARM = { down: [[9, 20], [7, 40]], wave: [[20, 0], [26, -28]], hip: [[17, 18], [2, 30]], hold: [[14, 18], [24, 28]], up: [[14, -12], [10, -40]], peace: [[20, 4], [22, -20]] };
function limb(side, pose, w, sleeve, long, skin, aw) {
  const sx = 100 + side * (w - 3), sy = 112, [[ex, ey], [hx, hy]] = ARM[pose] || ARM.down;
  const e = [sx + side * ex, sy + ey], h = [sx + side * hx, sy + hy];
  const seg = (a, b, c, ww) => `<path d="M${a[0]} ${a[1]} L${b[0]} ${b[1]}" stroke="${c}" stroke-width="${ww}" stroke-linecap="round"/>`;
  let s = seg(e, h, INKC, aw + (long ? 5 : 3)) + seg([sx, sy], e, INKC, aw + 5);
  s += seg(e, h, long ? sleeve : skin, aw - (long ? 0 : 2)) + seg([sx, sy], e, sleeve, aw);
  s += `<circle cx="${h[0]}" cy="${h[1]}" r="7" fill="${skin}" ${st(2.4)}/>`;
  if (pose === 'peace') s += `<path d="M${h[0] - 3} ${h[1] - 5} l-3 -11 M${h[0] + 3} ${h[1] - 5} l3 -11" stroke="${INKC}" stroke-width="6.4" stroke-linecap="round"/><path d="M${h[0] - 3} ${h[1] - 5} l-3 -11 M${h[0] + 3} ${h[1] - 5} l3 -11" stroke="${skin}" stroke-width="3" stroke-linecap="round"/>`;
  return s;
}
function hairBack(style, c) {
  if (style === 'long') return `<path d="M58 66 Q52 18 100 22 Q148 18 142 66 L148 120 Q132 130 124 112 L76 112 Q68 130 52 120Z" fill="${c}" ${st(2.8)}/>`;
  if (style === 'bob') return `<path d="M58 66 Q52 20 100 22 Q148 20 142 66 L144 98 Q134 106 126 96 L74 96 Q66 106 56 98Z" fill="${c}" ${st(2.8)}/>`;
  return '';
}
function hairFront(style, c) {
  const fr = `<path d="M61 68 Q56 26 100 26 Q144 26 139 68 Q130 46 108 42 Q98 56 61 68Z" fill="${c}" ${st(2.8)}/>`;
  if (style === 'curly') return `<path d="M62 62 Q60 28 100 28 Q140 28 138 62 Q120 46 100 48 Q80 46 62 62Z" fill="${c}"/>` + [[64, 58, 9], [136, 58, 9], [70, 44, 13], [130, 44, 13], [84, 34, 14], [116, 34, 14], [100, 30, 15]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${st(2.6)}/>`).join('') + `<path d="M66 54 Q82 40 100 42 Q118 40 134 54 L128 44 L100 34 L72 44Z" fill="${c}"/>`;
  if (style === 'long' || style === 'bob') return fr;
  if (style === 'bun') return `<circle cx="100" cy="20" r="14" fill="${c}" ${st(2.8)}/>` + fr;
  if (style === 'puffs') return `<circle cx="62" cy="38" r="15" fill="${c}" ${st(2.8)}/><circle cx="138" cy="38" r="15" fill="${c}" ${st(2.8)}/>` + fr;
  if (style === 'short') return `<path d="M61 64 Q56 24 100 24 Q144 24 139 64 Q132 46 100 44 Q68 46 61 64Z" fill="${c}" ${st(2.8)}/>`;
  if (style === 'tuft') return `<path d="M100 32 q-12 -14 2 -20 q12 2 4 14" fill="none" stroke="${INKC}" stroke-width="8" stroke-linecap="round"/><path d="M100 32 q-12 -14 2 -20 q12 2 4 14" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round"/>`;
  if (style === 'spiky') return `<path d="M60 64 L62 34 L72 44 L78 22 L90 38 L100 16 L110 38 L122 22 L128 44 L138 34 L140 64 Q130 48 100 46 Q70 48 60 64Z" fill="${c}" ${st(2.8)}/>`;
  return '';
}
const HAT = {
  cap: (c = B.black, c2 = B.org) => `<path d="M60 56 Q60 22 100 22 Q140 22 140 56Z" fill="${c}" ${st(2.8)}/><path d="M60 56 L150 56 Q160 57 158 64 L60 64Z" fill="${c2}" ${st(2.6)}/><circle cx="100" cy="23" r="3.4" fill="${c2}" ${st(1.6)}/>${iT(100, 48, 10, c2 === B.black ? '#fff' : c2, 'IYS')}`,
  beanie: (c = B.org, c2 = B.black) => `<path d="M60 52 Q60 18 100 18 Q140 18 140 52Z" fill="${c}" ${st(2.8)}/><rect x="56" y="46" width="88" height="15" rx="6" fill="${c2}" ${st(2.6)}/><circle cx="100" cy="14" r="8" fill="#fff" ${st(2.4)}/>`,
  bucket: (c = B.cream, c2 = B.black) => `<path d="M64 54 Q64 22 100 22 Q136 22 136 54Z" fill="${c}" ${st(2.8)}/><path d="M64 52 L136 52 L154 68 L46 68Z" fill="${c}" ${st(2.8)}/><path d="M66 50 L134 50" stroke="${c2}" stroke-width="4"/>`,
  shades: () => `<path d="M68 66 L98 66 L96 80 Q84 86 72 80Z M102 66 L132 66 L128 80 Q116 86 104 80Z" fill="${INK}" ${st(2)}/><path d="M98 69 L102 69 M68 68 L60 64 M132 68 L140 64" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/><path d="M74 70 l8 0 M108 70 l8 0" stroke="#fff" stroke-width="2" opacity=".6" stroke-linecap="round"/>`,
  glasses: () => `<circle cx="85" cy="73" r="11" fill="#fff" fill-opacity=".25" ${st(2.4)}/><circle cx="115" cy="73" r="11" fill="#fff" fill-opacity=".25" ${st(2.4)}/><path d="M96 73 L104 73" ${st(2.4)}/>`,
  headphones: (c = B.org) => `<path d="M58 70 Q56 16 100 16 Q144 16 142 70" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M58 70 Q56 16 100 16 Q144 16 142 70" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round"/><rect x="50" y="60" width="14" height="26" rx="6" fill="${c}" ${st(2.4)}/><rect x="136" y="60" width="14" height="26" rx="6" fill="${c}" ${st(2.4)}/>`,
  band: (c = B.yellow) => `<path d="M60 52 Q100 30 140 52 L140 44 Q100 22 60 44Z" fill="${c}" ${st(2.4)}/>`,
  sunhat: (c = B.yellow) => `<path d="M66 52 Q66 22 100 22 Q134 22 134 52Z" fill="${c}" ${st(2.8)}/><ellipse cx="100" cy="54" rx="58" ry="9" fill="${c}" ${st(2.8)}/><path d="M67 48 L133 48" stroke="${B.red}" stroke-width="5"/>`,
  santa: () => `<path d="M60 54 Q62 18 104 20 Q140 22 152 50 L138 54Z" fill="${B.red}" ${st(2.8)}/><rect x="56" y="48" width="88" height="14" rx="7" fill="#fff" ${st(2.6)}/><circle cx="152" cy="50" r="8" fill="#fff" ${st(2.4)}/>`,
  paci: () => `<circle cx="100" cy="90" r="9" fill="${B.org}" ${st(2.2)}/><circle cx="100" cy="90" r="3.6" fill="#fff" ${st(1.6)}/>`,
  bow: () => `<path d="M100 30 L82 20 L84 40Z M100 30 L118 20 L116 40Z" fill="${B.pinkD}" ${st(2.2)}/><circle cx="100" cy="30" r="4.4" fill="${B.pinkD}" ${st(2)}/>`,
  grey: () => `<path d="M80 36 q8 -8 18 -3 M106 31 q10 -3 16 7" fill="none" stroke="#E6E2DC" stroke-width="4.6" stroke-linecap="round"/>`,
  chain: () => `<path d="M84 104 Q100 124 116 104" fill="none" stroke="${B.gold}" stroke-width="3.4" stroke-linecap="round"/><circle cx="100" cy="116" r="4.6" fill="${B.gold}" ${st(1.6)}/>`,
  scarf: (c = B.org) => `<path d="M72 98 Q100 112 128 98 L130 108 Q100 122 70 108Z" fill="${c}" ${st(2.4)}/><path d="M112 108 L120 132 L108 134 L104 112Z" fill="${c}" ${st(2.4)}/>`
};
function human(o = {}) {
  const skin = o.skin || SKIN[0], hc = o.hairC || HAIRC[0], hs = o.hair || 'curly';
  const top = o.top || { t: 'tee', c: '#fff' }, bot = o.bot || { t: 'pants', c: B.navy }, sh = o.shoes || { t: 'sneaker', c: '#fff' }, sk = o.socks;
  const wide = ['hoodie', 'jacket', 'leather', 'polo', 'coat', 'varsity', 'crew', 'jersey', 'cardigan'].includes(top.t);
  const w = wide ? 35 : 28, hem = wide ? 154 : 150, long = top.t !== 'tee' && top.t !== 'jersey';
  const acc = o.acc || [], mood = o.mood || 'happy';
  let s = o.noShadow ? '' : `<ellipse cx="100" cy="191" rx="46" ry="6" fill="#000" opacity=".14"/>`;
  const HB = hairBack(hs, hc);
  if (top.t === 'hoodie') s += `<path d="M60 100 Q54 62 100 60 Q146 62 140 100Z" fill="${top.c}" ${st(2.8)}/>`;
  /* legs */
  const fx = bot.t === 'wide' ? [80, 120] : [87, 113];
  if (bot.t === 'shorts' || bot.t === 'skirt') {
    s += [87, 113].map(x => `<rect x="${x - 8}" y="150" width="16" height="32" fill="${skin}" ${st(2.6)}/>`).join('');
    if (sk) s += [87, 113].map(x => { const id = uid('sc'); return `<clipPath id="${id}"><rect x="${x - 8}" y="${sk.y || 164}" width="16" height="20"/></clipPath><rect x="${x - 8}" y="${sk.y || 164}" width="16" height="20" fill="${sk.c}"/><g clip-path="url(#${id})">${[0, 6, 12].map(d => `<rect x="${x - 8}" y="${(sk.y || 164) + 3 + d}" width="16" height="2.6" fill="${sk.c2 || '#fff'}"/>`).join('')}</g><rect x="${x - 8}" y="${sk.y || 164}" width="16" height="20" fill="none" ${st(2.6)}/>`; }).join('');
    s += bot.t === 'skirt' ? `<path d="M74 144 L126 144 L134 168 L66 168Z" fill="${bot.c}" ${st(2.8)}/>` : `<path d="M74 144 L126 144 L128 166 L102 166 L100 158 L98 166 L72 166Z" fill="${bot.c}" ${st(2.8)}/>`;
  } else if (bot.t === 'wide') {
    s += `<path d="M76 144 L124 144 L136 184 L103 184 L100 158 L97 184 L64 184Z" fill="${bot.c}" ${st(2.8)}/>` + (bot.p ? `<path d="M76 144 L124 144 L136 184 L103 184 L100 158 L97 184 L64 184Z" fill="url(#${bot.p})"/>` : '') + (bot.seam ? `<path d="M72 150 L67 182 M128 150 L133 182" stroke="${bot.seam}" stroke-width="3"/>` : '');
  } else {
    s += `<path d="M76 144 L124 144 L124 184 L103 184 L100 158 L97 184 L76 184Z" fill="${bot.c}" ${st(2.8)}/>` + (bot.p ? `<path d="M76 144 L124 144 L124 184 L103 184 L100 158 L97 184 L76 184Z" fill="url(#${bot.p})"/>` : '');
  }
  /* shoes */
  const shoe = (x, d) => { const P = `M${x - 12} 191 Q${x - 14} 180 ${x - 3} 180 L${x + 5} 180 Q${x + 13} 181 ${x + 13} 191Z`; if (sh.t === 'none') return `<path d="${P}" fill="${sk ? sk.c : '#fff'}" ${st(2.6)}/><path d="M${x + 4} 181 Q${x + 12} 183 ${x + 12} 190" stroke="${sk ? (sk.c2 || '#fff') : B.greyL}" stroke-width="4" fill="none"/>`; if (sh.t === 'slipper') return `<path d="${P}" fill="${sh.c}" ${st(2.6)}/>` + [-6, 0, 6].map(a => `<circle cx="${x + a}" cy="181" r="4.4" fill="#fff" ${st(1.6)}/>`).join(''); if (sh.t === 'loafer') return `<path d="${P}" fill="${sh.c}" ${st(2.6)}/><path d="M${x - 4} 183 L${x + 6} 183" stroke="${B.gold}" stroke-width="2.4"/>`; return `<path d="${P}" fill="${sh.c}" ${st(2.6)}/><path d="M${x - 12} 188 L${x + 13} 188" stroke="${INKC}" stroke-width="2"/><path d="M${x - 4} 183 l6 0" stroke="${sh.c2 || B.org}" stroke-width="3" stroke-linecap="round"/>`; };
  s += shoe(fx[0], -1) + shoe(fx[1], 1);
  /* back arm first when holding */
  const sleeve = top.t === 'varsity' ? top.c2 : top.c, aw = wide ? 15 : 13;
  const pl = o.poseL || 'down', pr = o.poseR || (o.hold ? 'hold' : 'down');
  if (top.t === 'coat') s += `<path d="${bodyP(w, 172)}" fill="${top.c}" ${st(2.8)}/>`;
  /* torso */
  const BP = bodyP(w, hem), cid = uid('tp');
  s += `<clipPath id="${cid}"><path d="${BP}"/></clipPath>`;
  if (top.t === 'tee') s += `<path d="${BP}" fill="${top.c}" ${st(2.8)}/>` + (top.txt ? iT(100, 132, 11, top.c2 || B.black, top.txt) : '') + (top.star ? spark(100, 128, 9, top.c2 || B.org) : '');
  if (top.t === 'pj') s += `<path d="${BP}" fill="${top.c}" ${st(2.8)}/><path d="${BP}" fill="url(#pjdots)"/><path d="M100 102 L100 ${hem}" stroke="${INKC}" stroke-width="2"/>${[116, 130, 144].map(y => `<circle cx="104" cy="${y}" r="2" fill="#fff" ${st(1)}/>`).join('')}<path d="M88 100 L100 112 L112 100" fill="${top.c}" ${st(2.4)}/>`;
  if (top.t === 'hoodie' || top.t === 'crew') s += `<path d="${BP}" fill="${top.c}" ${st(2.8)}/>` + (top.t === 'hoodie' ? `<path d="M82 132 L118 132 L122 150 L78 150Z" fill="${top.c}" ${st(2.2)}/><path d="M92 102 L92 122 M108 102 L108 122" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>` : `<path d="M86 100 Q100 110 114 100" fill="none" ${st(2.4)}/>`) + (top.txt ? iT(100, top.t === 'hoodie' ? 126 : 132, top.ts || 12, top.c2 || '#fff', top.txt) : '') + `<path d="M${100 - w + 2} ${hem - 5} Q100 ${hem} ${100 + w - 2} ${hem - 5}" fill="none" stroke="${INKC}" stroke-width="1.6" opacity=".5"/>`;
  if (top.t === 'polo') s += `<path d="${BP}" fill="${top.c}"/><g clip-path="url(#${cid})">${[108, 122, 136, 150].map(y => `<rect x="60" y="${y}" width="80" height="7" fill="${top.c2}"/>`).join('')}</g><path d="${BP}" fill="none" ${st(2.8)}/><path d="M84 100 L100 116 L116 100 L110 98 L100 106 L90 98Z" fill="#fff" ${st(2.2)}/>`;
  if (top.t === 'jersey') s += `<path d="${BP}" fill="${top.c}"/><g clip-path="url(#${cid})">${[76, 92, 108, 124].map(x => `<rect x="${x - 2}" y="98" width="4" height="70" fill="${top.c2}"/>`).join('')}</g><path d="${BP}" fill="none" ${st(2.8)}/><path d="M88 100 L100 112 L112 100" fill="none" ${st(2.4)}/>${iT(100, 140, 22, '#fff', top.txt || '18', 'middle', `stroke="${INK}" stroke-width="1" paint-order="stroke"`)}`;
  if (['jacket', 'leather', 'coat', 'cardigan'].includes(top.t)) { const hm = top.t === 'coat' ? 172 : hem; s += `<path d="${bodyP(w, hm)}" fill="${top.c}" ${st(2.8)}/><path d="M88 100 L112 100 L110 ${hm + 2} L90 ${hm + 2}Z" fill="${top.in || '#fff'}" ${st(2.2)}/>` + (top.intxt ? iT(100, 130, 8, top.c2 || B.black, top.intxt) : '') + (top.t === 'cardigan' ? [118, 132, 146].map(y => `<circle cx="114" cy="${y}" r="2.2" fill="${B.gold}" ${st(1)}/>`).join('') : `<path d="M88 100 L80 104 L90 124Z M112 100 L120 104 L110 124Z" fill="${top.lap || top.c}" ${st(2.2)}/>`) + (top.t === 'jacket' ? `<rect x="${100 - w + 6}" y="128" width="16" height="16" rx="2" fill="${top.c}" ${st(2)}/><rect x="${100 + w - 22}" y="128" width="16" height="16" rx="2" fill="${top.c}" ${st(2)}/>` : '') + (top.t === 'leather' ? `<path d="M${100 - w + 6} 116 L${100 - w + 6} 146 M${100 + w - 6} 116 L${100 + w - 6} 146" stroke="#fff" stroke-width="2.4" opacity=".28" stroke-linecap="round"/><path d="M${100 + w - 18} 132 l10 -3" stroke="${B.greyL}" stroke-width="2.4" stroke-linecap="round"/>` : '') + (top.p ? `<path d="${bodyP(w, hm)}" fill="url(#${top.p})" clip-path="url(#${cid})"/><path d="M88 100 L112 100 L110 ${hm + 2} L90 ${hm + 2}Z" fill="${top.in || '#fff'}" ${st(2.2)}/>` : ''); }
  if (top.t === 'varsity') s += `<path d="${BP}" fill="${top.c}" ${st(2.8)}/><path d="M100 102 L100 ${hem}" stroke="${INKC}" stroke-width="2"/><path d="M${100 - w + 1} ${hem - 8} L${100 + w - 1} ${hem - 8}" stroke="${top.c2}" stroke-width="5"/><path d="M84 100 Q100 112 116 100" fill="none" stroke="${top.c2}" stroke-width="5"/><path d="M84 100 Q100 112 116 100" fill="none" ${st(1.6)}/>${[118, 132].map(y => `<circle cx="100" cy="${y}" r="2.2" fill="#fff" ${st(1)}/>`).join('')}<circle cx="82" cy="124" r="9" fill="${top.c2}" ${st(1.8)}/>${iT(82, 128.5, 12, top.c, 'I')}`;
  /* arms */
  s += limb(-1, pl, w, sleeve, long, skin, aw) + limb(1, pr, w, sleeve, long, skin, aw);
  if (!long) { /* short sleeve cuffs already via sleeve colour */ }
  if (o.hold && HOLD[o.hold]) s += HOLD[o.hold]();
  if (acc.includes('chain')) s += HAT.chain();
  if (acc.includes('scarf')) s += HAT.scarf(o.scarfC);
  /* head */
  let hd = `<circle cx="61" cy="72" r="7" fill="${skin}" ${st(2.6)}/><circle cx="139" cy="72" r="7" fill="${skin}" ${st(2.6)}/>`;
  hd += `<ellipse cx="100" cy="66" rx="39" ry="37" fill="${skin}" ${st(2.8)}/>`;
  const hasHat = acc.some(a => ['cap', 'beanie', 'bucket', 'sunhat', 'santa'].includes(a));
  hd += hasHat && hs === 'curly' ? [[62, 60, 9], [138, 60, 9]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${hc}" ${st(2.6)}/>`).join('') : hairFront(hs, hc);
  hd += bface(100, 74, mood, .9, { ex: 14, lashes: o.lashes, shades: acc.includes('shades') });
  acc.forEach(a => { if (HAT[a] && a !== 'chain' && a !== 'scarf') hd += HAT[a](...(o.accC && o.accC[a] || [])); });
  if (mood === 'sleepy') hd += mk(150, 44, 16, B.grey, 'z') + mk(162, 30, 22, B.grey, 'z');
  if (mood === 'thriving' && !o.quiet) hd += spark(152, 40, 9) + spark(44, 52, 6);
  const bs = o.bs || 1, hsc = o.hsc || 1, HT = `transform="translate(100 ${190 - 90 * bs}) scale(${hsc}) translate(-100 -100)"`;
  s = `<g ${HT}>${HB}</g><g transform="translate(100 190) scale(${bs}) translate(-100 -190)">${s}</g><g ${HT}>${hd}</g>`;
  return o.sc ? scG(s, o.sc) : s;
}

/* Izzy's ten life stages */
const FIT = [null,
  { top: { t: 'crew', c: B.orgL }, bot: { t: 'shorts', c: B.orgL }, socks: { c: B.org, c2: '#fff', y: 158 }, shoes: { t: 'none' }, acc: ['paci'], poseR: 'wave', poseL: 'wave' },
  { top: { t: 'pj', c: B.navy }, bot: { t: 'pants', c: B.navy, p: 'pjdots' }, shoes: { t: 'slipper', c: B.pink }, hold: 'blanket' },
  { top: { t: 'crew', c: B.green, txt: 'KID', c2: '#fff', ts: 11 }, bot: { t: 'shorts', c: B.denim }, socks: { c: B.red, c2: B.yellow }, shoes: { t: 'sneaker', c: '#fff' }, hold: 'ball' },
  { top: { t: 'tee', c: B.black, txt: 'IYS', c2: B.org }, bot: { t: 'shorts', c: B.cream }, socks: { c: '#fff', c2: B.org }, shoes: { t: 'sneaker', c: '#fff' }, acc: ['cap'], hold: 'skate' },
  { top: { t: 'hoodie', c: B.red, txt: 'CAIRO', c2: B.yellow, ts: 10 }, bot: { t: 'wide', c: B.greyD }, shoes: { t: 'sneaker', c: '#fff' }, acc: ['headphones'], poseR: 'peace' },
  { top: { t: 'polo', c: B.orgL, c2: B.org }, bot: { t: 'wide', c: B.denim, seam: B.denimD }, shoes: { t: 'sneaker', c: '#fff' }, acc: ['bucket'], hold: 'phone' },
  { top: { t: 'jacket', c: B.blue, in: '#fff', intxt: 'IYS' }, bot: { t: 'wide', c: B.cream, seam: '#CDBFAE' }, shoes: { t: 'sneaker', c: B.black, c2: '#fff' }, acc: ['beanie'], hold: 'bag' },
  { top: { t: 'leather', c: B.leather, in: B.black, lap: '#6E4028' }, bot: { t: 'wide', c: B.black }, shoes: { t: 'loafer', c: B.black }, acc: ['shades'], poseR: 'hip' },
  { top: { t: 'coat', c: B.navy, in: B.cream, p: 'chk' }, bot: { t: 'wide', c: B.greyD }, shoes: { t: 'loafer', c: B.brown }, acc: ['glasses'], hold: 'handbag' },
  { top: { t: 'varsity', c: B.org, c2: B.black }, bot: { t: 'wide', c: B.black, seam: B.org }, shoes: { t: 'sneaker', c: '#fff', c2: B.org }, acc: ['shades', 'chain', 'grey'], poseR: 'peace', poseL: 'hip' }
];
const AGE = [null, [.56, .9], [.64, .9], [.74, .92], [.84, .95], [.92, .97], [1, 1], [1, 1], [1, 1], [1, 1], [1, 1]];
const LOOK = { m: { hair: 'curly', hairC: HAIRC[0], skin: SKIN[1] }, f: { hair: 'long', hairC: HAIRC[1], skin: SKIN[0], lashes: true } };
const HAIRAGE = { m: [null, 'tuft', 'short', 'curly', 'curly', 'curly'], f: [null, 'tuft', 'puffs', 'puffs', 'bob', 'long'] };
function izzy(p, mood = 'happy', o = {}) { const g = o.g || 'm', f = FIT[p], lk = LOOK[g]; let acc = o.acc || f.acc || []; if (p === 1 && g === 'f' && !o.acc) acc = [...acc, 'bow']; return human({ ...lk, hair: HAIRAGE[g][p] || lk.hair, bs: AGE[p][0], hsc: AGE[p][1], ...f, mood, ...o, acc }); }

/* the crew */
const nour = (mood = 'happy', sc = 1, o = {}) => human({ ...LOOK.f, top: { t: 'leather', c: '#6B2A2A', in: '#fff', lap: '#7E3636' }, bot: { t: 'wide', c: B.denim, seam: B.denimD }, shoes: { t: 'loafer', c: B.black }, hold: 'phone', mood, sc, ...o });
const zizo = (mood = 'happy', sc = 1, o = {}) => human({ skin: SKIN[2], hair: 'spiky', hairC: HAIRC[0], top: { t: 'jersey', c: '#fff', c2: B.red, txt: '10' }, bot: { t: 'shorts', c: B.black }, socks: { c: B.yellow, c2: B.black }, shoes: { t: 'sneaker', c: '#fff', c2: B.red }, acc: ['cap'], accC: { cap: [B.red, B.black] }, hold: 'skate', mood, sc, ...o });
const junior = (mood = 'happy', sc = .7, o = {}) => human({ skin: SKIN[3], hair: 'curly', hairC: HAIRC[2], top: { t: 'crew', c: B.navy, txt: 'KID', c2: '#fff', ts: 11 }, bot: { t: 'pants', c: B.brown }, shoes: { t: 'sneaker', c: '#fff' }, hold: 'ball', mood, sc, ...o });
const teta = (mood = 'happy', sc = .92, o = {}) => human({ skin: SKIN[0], hair: 'bun', hairC: HAIRC[3], top: { t: 'cardigan', c: B.teal, in: B.cream }, bot: { t: 'skirt', c: B.brown }, socks: { c: B.teal, c2: B.pink, y: 166 }, shoes: { t: 'slipper', c: B.pinkD }, acc: ['glasses'], hold: 'mug', mood, sc, ...o });

/* ---------------- pets ---------------- */
function sharab(o = {}) { // the sock that started it all
  const c = o.c || B.org, c2 = o.c2 || '#fff', P = 'M66 44 L124 44 L124 124 Q124 136 138 140 Q164 146 160 170 Q156 186 124 186 L84 186 Q62 186 64 150Z', id = uid('sh');
  let s = `<ellipse cx="112" cy="191" rx="52" ry="6" fill="#000" opacity=".14"/><clipPath id="${id}"><path d="${P}"/></clipPath><path d="${P}" fill="${c}"/><g clip-path="url(#${id})"><rect x="60" y="40" width="70" height="20" fill="${c2}"/>${[118, 132].map(y => `<rect x="60" y="${y}" width="70" height="8" fill="${c2}"/>`).join('')}<path d="M130 150 Q160 144 170 172 L170 192 L124 192Z" fill="${c2}"/><path d="M60 160 Q76 158 84 190 L58 190Z" fill="${c2}" opacity=".9"/></g><path d="${P}" fill="none" ${st(3)}/>${[72, 80, 88, 96, 104, 112, 118].map(x => `<path d="M${x} 46 L${x} 58" stroke="${INK}" stroke-width="1.4" opacity=".35"/>`).join('')}`;
  s += bface(95, 86, o.mood || 'happy', .9, { ex: 13 });
  s += `<path d="M64 108 Q46 112 42 96" fill="none" ${st(4)}/><circle cx="42" cy="96" r="6" fill="${c2}" ${st(2.2)}/><path d="M124 108 Q142 104 146 88" fill="none" ${st(4)}/><circle cx="146" cy="88" r="6" fill="${c2}" ${st(2.2)}/>`;
  return o.sc ? scG(s, o.sc) : s;
}
function cat(o = {}) { // Meshmesh, the street cat
  const c = '#E8963C', d = '#B86A1E';
  let s = `<ellipse cx="100" cy="191" rx="50" ry="6" fill="#000" opacity=".14"/><path d="M140 170 Q176 168 170 130 Q168 118 158 122" fill="none" stroke="${INK}" stroke-width="15" stroke-linecap="round"/><path d="M140 170 Q176 168 170 130 Q168 118 158 122" fill="none" stroke="${c}" stroke-width="9.5" stroke-linecap="round"/>`;
  s += `<path d="M62 188 Q52 132 100 128 Q148 132 138 188Z" fill="${c}" ${st(3)}/><path d="M84 188 Q84 150 100 150 Q116 150 116 188Z" fill="#FFF3E0"/>${[142, 156].map(y => `<path d="M60 ${y} l12 3 M140 ${y} l-12 3" stroke="${d}" stroke-width="4" stroke-linecap="round"/>`).join('')}`;
  s += `<path d="M60 70 L58 34 L86 54Z M140 70 L142 34 L114 54Z" fill="${c}" ${st(3)}/><path d="M64 48 L78 56 L66 60Z M136 48 L122 56 L134 60Z" fill="${B.pink}"/><ellipse cx="100" cy="92" rx="46" ry="40" fill="${c}" ${st(3)}/>${[-10, 0, 10].map(x => `<path d="M${100 + x} 54 L${100 + x} 66" stroke="${d}" stroke-width="4" stroke-linecap="round"/>`).join('')}`;
  s += bface(100, 92, o.mood || 'happy', .9, { ex: 16 }) + `<path d="M96 100 L104 100 L100 105Z" fill="${B.pinkD}"/><path d="M58 96 l-16 -4 M58 104 l-16 4 M142 96 l16 -4 M142 104 l16 4" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>`;
  s += `<path d="M74 188 Q74 176 84 176 Q94 176 94 188Z M106 188 Q106 176 116 176 Q126 176 126 188Z" fill="#FFF3E0" ${st(2.6)}/>`;
  return o.sc ? scG(s, o.sc) : s;
}
function fishie(o = {}) { // Fishie, in a bowl
  let s = `<ellipse cx="100" cy="191" rx="50" ry="6" fill="#000" opacity=".14"/><path d="M52 78 Q30 130 60 176 Q100 196 140 176 Q170 130 148 78Z" fill="#DFF3FA" ${st(3)}/><path d="M46 100 Q100 88 154 100 Q164 140 140 174 Q100 192 60 174 Q36 140 46 100Z" fill="#8FD3EE" opacity=".8"/><rect x="48" y="68" width="104" height="12" rx="6" fill="#fff" ${st(3)}/>`;
  s += `<path d="M128 138 L152 122 L150 156Z" fill="${B.orgD}" ${st(2.6)}/><ellipse cx="100" cy="138" rx="34" ry="24" fill="${B.org}" ${st(3)}/><path d="M92 116 Q104 104 114 118Z" fill="${B.orgD}" ${st(2.4)}/>` + bface(92, 134, o.mood || 'happy', .7, { ex: 11 });
  s += [[66, 112, 4], [136, 104, 3], [72, 96, 2.4]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#fff" stroke-width="1.8"/>`).join('') + `<path d="M62 172 q4 -14 0 -22 M70 174 q6 -10 2 -18" stroke="${B.green}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  return o.sc ? scG(s, o.sc) : s;
}
function crunch(o = {}) { // Crunch, the cereal box
  let s = `<ellipse cx="100" cy="191" rx="48" ry="6" fill="#000" opacity=".14"/><path d="M84 186 L84 176 M116 186 L116 176" ${st(4)}/><path d="M72 190 Q72 182 84 182 Q94 182 94 190Z M106 190 Q106 182 116 182 Q128 182 128 190Z" fill="#fff" ${st(2.4)}/>`;
  s += `<path d="M62 56 L138 56 L142 176 L58 176Z" fill="${B.red}" ${st(3)}/><path d="M62 56 L72 42 L128 42 L138 56Z" fill="${B.redD}" ${st(3)}/><rect x="66" y="64" width="68" height="24" rx="4" fill="${B.yellow}" ${st(2.2)}/>${iT(100, 82, 15, B.black, 'CRUNCH')}`;
  s += `<path d="M70 150 Q100 136 130 150 Q128 170 100 172 Q72 170 70 150Z" fill="#fff" ${st(2.4)}/>` + [[82, 152, B.org], [96, 148, B.pinkD], [110, 152, B.teal], [120, 156, B.yellow], [90, 160, B.lilac]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="5" fill="none" stroke="${c}" stroke-width="3.4"/>`).join('');
  s += bface(100, 110, o.mood || 'thriving', .85, { ex: 15 }) + `<path d="M58 112 Q40 110 38 92" fill="none" ${st(4)}/><circle cx="38" cy="92" r="6" fill="#fff" ${st(2.2)}/><path d="M142 112 Q158 116 164 100" fill="none" ${st(4)}/><path d="M164 100 L170 70" ${st(3)}/><ellipse cx="172" cy="62" rx="7" ry="10" fill="${B.greyL}" ${st(2.2)}/>`;
  return o.sc ? scG(s, o.sc) : s;
}
function mystery() { return `<ellipse cx="100" cy="191" rx="46" ry="6" fill="#000" opacity=".1"/><path d="M60 70 L58 34 L86 54Z M140 70 L142 34 L114 54Z M62 188 Q52 132 100 128 Q148 132 138 188Z" fill="${B.greyL}" stroke="${B.grey}" stroke-width="3" stroke-dasharray="7 7" stroke-linejoin="round"/><ellipse cx="100" cy="92" rx="46" ry="40" fill="${B.greyL}" stroke="${B.grey}" stroke-width="3" stroke-dasharray="7 7"/>${iT(100, 112, 54, B.grey, '?')}`; }

/* alt heroes */
function hoody(mood = 'happy', sc = .9, c = B.red) { let s = `<ellipse cx="100" cy="191" rx="52" ry="6" fill="#000" opacity=".14"/><path d="M40 96 L20 150 L40 158 L56 122Z M160 96 L180 150 L160 158 L144 122Z" fill="${c}" ${st(3)}/><path d="M46 92 Q46 78 60 78 L140 78 Q154 78 154 92 L150 186 L50 186Z" fill="${c}" ${st(3)}/><path d="M58 84 Q52 26 100 24 Q148 26 142 84 Q100 100 58 84Z" fill="${c}" ${st(3)}/><ellipse cx="100" cy="62" rx="30" ry="28" fill="${B.black}" ${st(2.4)}/><path d="M72 150 L128 150 L134 176 L66 176Z" fill="${c}" ${st(2.4)}/><path d="M88 88 L88 118 M112 88 L112 118" stroke="#fff" stroke-width="3" stroke-linecap="round"/>${iT(100, 140, 14, B.yellow, 'IYS')}`; s += bface(100, 60, mood, .8, { ex: 12 }).replaceAll(`fill="${INK}"`, 'fill="#fff"').replaceAll(`stroke="${INK}"`, 'stroke="#fff"'); return scG(s, sc); }
function boxy(mood = 'happy', sc = .9) { let s = `<ellipse cx="100" cy="191" rx="54" ry="6" fill="#000" opacity=".14"/><path d="M82 186 L82 176 M118 186 L118 176" ${st(4)}/><path d="M70 190 Q70 182 82 182 Q92 182 92 190Z M108 190 Q108 182 118 182 Q130 182 130 190Z" fill="#fff" ${st(2.4)}/><path d="M44 84 L156 84 L152 178 L48 178Z" fill="#D7A86E" ${st(3)}/><path d="M44 84 L30 64 L88 60 L100 84Z M156 84 L170 64 L112 60 L100 84Z" fill="#E6BE8A" ${st(3)}/><rect x="92" y="84" width="16" height="94" fill="${B.org}" opacity=".9"/><rect x="112" y="140" width="34" height="26" fill="#fff" ${st(2)}/>${iT(129, 157, 9, B.black, 'IYS')}`; s += bface(88, 116, mood, .9, { ex: 16 }) + `<path d="M46 124 Q30 128 28 112" fill="none" ${st(4)}/><circle cx="28" cy="112" r="6" fill="#fff" ${st(2.2)}/><path d="M154 124 Q170 120 172 104" fill="none" ${st(4)}/><circle cx="172" cy="104" r="6" fill="#fff" ${st(2.2)}/>`; return scG(s, sc); }

/* ---------------- data ---------------- */
const PH = [
  { n: 'Baby Socks', age: 'Age 0', t: 'Born in a onesie and loud socks', bg: 'bedroom', tag: 'In the nursery, by the sock drawer' },
  { n: 'Pjoys Toddler', age: 'Age 3', t: 'Pyjamas, slippers and a blanket', bg: 'couch', tag: 'Past bedtime on the couch' },
  { n: 'Playground Kid', age: 'Age 7', t: 'First sneakers, scraped knees', bg: 'playground', tag: 'At the playground' },
  { n: 'Skate Tween', age: 'Age 11', t: 'First cap, first board', bg: 'skate', tag: 'At the skate spot' },
  { n: 'Hoodie Teen', age: 'Age 15', t: 'Oversized hoodie, headphones on', bg: 'street', tag: 'Out on a Cairo street' },
  { n: 'Campus Era', age: 'Age 19', t: 'Rugby polo, wide legs, festivals', bg: 'festival', tag: 'Front row at a festival' },
  { n: 'First Paycheck', age: 'Age 23', t: 'Worker jacket and a first real haul', bg: 'store', tag: 'Outside your store' },
  { n: 'Leather Effect', age: 'Age 27', t: 'Leather jacket and shades', bg: 'night', tag: 'A rooftop at night' },
  { n: 'The Boss', age: 'Age 32', t: 'Check coat, glasses, big plans', bg: 'shoot', tag: 'Running a campaign shoot' },
  { n: 'The Icon', age: 'Age 40', t: 'A silver streak and the orange varsity', bg: 'billboard', tag: 'Up on the billboard' }
];
const phaseChar = (i, mood = 'happy', extra = {}) => izzy(i + 1, mood, extra);
const MOODN = { thriving: 'Drippin’', happy: 'Fresh', okay: 'Meh', sleepy: 'Sleeping on it', sad: 'Out of style' };
const XPL = l => l === 1 ? 0 : Math.round(1.2 * l * l / 5) * 5;
const REW = { 1: 'Welcome · 10% off the first order', 5: 'Free Core Short Socks', 10: 'Free Neck Socks, your pick', 15: 'Free Fluffy Socks', 20: 'Free same-day delivery × 3', 25: 'Free Pack of 6 Neck Socks', 30: 'Free Fluffy Blanket', 35: 'Free Pjoys set', 40: 'Free Boxy Tee', 45: 'Free Oversized Hoodie', 50: 'Free Leather Jacket + first access to every drop' };
const EXTRA = { 3: '👣 First steps', 4: '🧶 Crew: Teta', 8: '🗣️ First word: “socks”', 12: '🎒 First day of school', 13: '🛹 Crew: Zizo', 17: '🩹 First skate fall', 21: '🔀 Choose your path', 23: '🤳 Crew: Nour', 28: '🎓 Graduation day', 32: '💸 First paycheck', 33: '⚽ Crew: Junior', 38: '🔑 Moves out', 43: '🖼️ The crew photo', 47: '🏙️ The billboard', 49: '👶 Generation 2' };
const FILL_EXTRA = ['Sticker', 'New pose', 'Badge', 'Double-XP day', 'Scene item', 'New hairstyle', 'Early drop access', 'Free gift wrap', 'Secret colourway'];

/* ---------------- pixel ---------------- */
const PIX = ['....hhhhhhhh....', '...hhhhhhhhhh...', '..hhhhhhhhhhhh..', '..hhsssssssshh..', '..hssssssssssh..', '..hssksssskssh..', '..hssssssssssh..', '...spssssssps...', '....ssskksss....', '.....ssssss.....', '...oooooooooo...', '..oooooooooooo..', '.ooooowwwwooooo.', '.oo.oooooooo.oo.', '.ss.oooooooo.ss.', '....dddddddd....', '....ddd..ddd....', '....ddd..ddd....', '....ddd..ddd....', '...www....www...'];
const PPAL = { h: '#1E1512', s: SKIN[1], k: INK, p: '#E87A7A', o: B.org, w: '#fff', d: '#2A2A2A' };
function pixelIzzy(px = 9, ox = 28, oy = 8, pal = PPAL) { let s = ''; PIX.forEach((row, y) => [...row].forEach((ch, x) => { if (pal[ch]) s += `<rect x="${ox + x * px}" y="${oy + y * px}" width="${px + .4}" height="${px + .4}" fill="${pal[ch]}"/>`; })); return s; }

/* ---------------- scenes ---------------- */
function xpBar(W, H, xp) { let s = `<rect x="0" y="${H - 9}" width="${W}" height="9" fill="rgba(0,0,0,.6)"/>`; for (let i = 0; i < 20; i++) s += `<rect x="${3 + i * 12.6}" y="${H - 7}" width="10.4" height="5" fill="${i < Math.round(xp * 20) ? B.org : 'rgba(255,255,255,.28)'}"/>`; return s; }
function sceneBg(type, W = 256, H = 112) {
  const fl = H - 14; let s = '';
  const wall = (a, b) => { const g = lg([a, b]); return `<defs>${g.def}</defs><rect width="${W}" height="${H}" fill="${g.url}"/>`; };
  const floor = (c, d) => `<rect y="${fl}" width="${W}" height="14" fill="${c}"/>${Array.from({ length: 10 }, (_, i) => `<rect x="${i * 26}" y="${fl}" width="13" height="14" fill="${d}" opacity=".5"/>`).join('')}<path d="M0 ${fl} L${W} ${fl}" stroke="${INK}" stroke-width="1.2"/>`;
  const sign = (x, y, k = 1, bg = B.black, fg = '#fff') => `<g transform="translate(${x} ${y}) scale(${k})"><rect x="-46" y="-10" width="92" height="20" fill="${bg}" stroke="${INK}" stroke-width="1.2"/>${iT(0, 4, 10, fg)}</g>`;
  const rack = (x, cols) => `<g transform="translate(${x} ${fl})"><path d="M-22 0 L-22 -52 L22 -52 L22 0" fill="none" stroke="${INK}" stroke-width="2"/>${cols.map((c, i) => `<path d="M${-16 + i * 11} -52 l0 4 l-6 5 l0 24 l12 0 l0 -24 l-6 -5" fill="${c}" stroke="${INK}" stroke-width="1"/>`).join('')}</g>`;
  const skyline = (c, y = fl) => [[0, 30], [22, 46], [44, 24], [70, 52], [96, 34], [124, 44], [150, 28], [176, 56], [204, 36], [230, 48]].map(([x, h], i) => `<rect x="${x}" y="${y - h}" width="${24}" height="${h}" fill="${c}"/>${Array.from({ length: Math.floor(h / 12) }, (_, j) => `<rect x="${x + 5}" y="${y - h + 5 + j * 11}" width="4" height="5" fill="${B.yellow}" opacity="${(i + j) % 3 ? .75 : .15}"/><rect x="${x + 14}" y="${y - h + 5 + j * 11}" width="4" height="5" fill="${B.yellow}" opacity="${(i * 2 + j) % 3 ? .15 : .75}"/>`).join('')}`).join('');
  if (type === 'bedroom') s += wall('#F2E6D4', '#E8D6BC') + `<rect x="18" y="14" width="46" height="34" fill="${B.org}" stroke="${INK}" stroke-width="1.4"/>${mk(41, 30, 8, B.black, 'socks')}${mk(41, 41, 8, B.black, 'first.')}` + `<g transform="translate(206 ${fl})"><rect x="-36" y="-54" width="72" height="54" fill="#B98A5E" stroke="${INK}" stroke-width="1.4"/>${[-50, -33, -16].map(y => `<rect x="-31" y="${y}" width="62" height="14" fill="#D7A86E" stroke="${INK}" stroke-width="1"/><circle cx="0" cy="${y + 7}" r="2" fill="${INK}"/>`).join('')}${sock(-18, -60, .42, B.red, '#fff', 'stripes', -20)}${sock(2, -62, .42, B.teal, B.yellow, 'dots', 10)}${sock(20, -60, .42, B.lilac, '#fff', 'argyle', 24)}</g>` + floor('#C9A878', '#B08E60');
  if (type === 'couch') s += wall('#2A2F4A', '#1C2036') + `<rect x="150" y="16" width="70" height="40" fill="#8FD3EE" opacity=".9" stroke="${INK}" stroke-width="1.6"/><path d="M150 56 L130 ${fl} L240 ${fl} L220 56Z" fill="#8FD3EE" opacity=".1"/>` + `<g transform="translate(60 ${fl})"><rect x="-50" y="-40" width="100" height="40" rx="8" fill="${B.orgD}" stroke="${INK}" stroke-width="1.4"/><rect x="-56" y="-26" width="16" height="26" rx="5" fill="${B.org}" stroke="${INK}" stroke-width="1.4"/><rect x="40" y="-26" width="16" height="26" rx="5" fill="${B.org}" stroke="${INK}" stroke-width="1.4"/><rect x="-40" y="-18" width="80" height="12" rx="4" fill="${B.org}" stroke="${INK}" stroke-width="1.2"/></g>` + [[20, 16], [36, 28], [110, 14]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6" fill="#fff"/>`).join('') + floor('#4A3A5A', '#3A2C48');
  if (type === 'street') { const g = lg(['#FFD9A0', '#FFF1DC']); s += `<defs>${g.def}</defs><rect width="${W}" height="${H}" fill="${g.url}"/><circle cx="216" cy="24" r="13" fill="${B.org}"/>` + [[0, 66, '#D9B48A'], [58, 82, '#C99A6E'], [176, 74, '#D9B48A']].map(([x, h, c]) => `<rect x="${x}" y="${fl - h}" width="60" height="${h}" fill="${c}" stroke="${INK}" stroke-width="1.2"/>${[0, 1].map(r => [0, 1].map(k => `<rect x="${x + 9 + k * 26}" y="${fl - h + 10 + r * 26}" width="14" height="16" fill="#5A7A8A" stroke="${INK}" stroke-width="1"/><rect x="${x + 6 + k * 26}" y="${fl - h + 26 + r * 26}" width="20" height="4" fill="${B.greyD}"/>`).join('')).join('')}`).join('') + `<path d="M120 20 Q150 30 176 22" stroke="${INK}" stroke-width="1" fill="none"/>${[[128, B.red], [140, '#fff'], [152, B.blue], [164, B.yellow]].map(([x, c], i) => `<rect x="${x}" y="${23 + (i % 2) * 2}" width="8" height="10" fill="${c}" stroke="${INK}" stroke-width=".8"/>`).join('')}` + floor('#8A8478', '#6E6A60'); }
  if (type === 'playground') { const g = lg(['#9FDCF2', '#E6F7F2']); s += `<defs>${g.def}</defs><rect width="${W}" height="${H}" fill="${g.url}"/><circle cx="34" cy="24" r="13" fill="${B.yellow}"/><path d="M0 ${fl - 20} Q64 ${fl - 36} 128 ${fl - 22} T256 ${fl - 26} L256 ${fl} L0 ${fl}Z" fill="#8CC97A"/><g transform="translate(198 ${fl})"><path d="M-30 0 L-18 -62 L18 -62 L30 0 M-18 -62 L18 -62" fill="none" stroke="${B.red}" stroke-width="4" stroke-linejoin="round"/><path d="M-8 -62 L-8 -22 M8 -62 L8 -22" stroke="${INK}" stroke-width="1.4"/><rect x="-11" y="-24" width="22" height="5" fill="${B.org}" stroke="${INK}" stroke-width="1"/></g><g transform="translate(60 ${fl})"><path d="M-20 0 L-20 -44 L-6 -44 L-6 0" fill="none" stroke="${B.blue}" stroke-width="4"/><path d="M-6 -42 Q20 -34 36 0" fill="none" stroke="${B.yellow}" stroke-width="9" stroke-linecap="round"/>${[-10, -22, -34].map(y => `<path d="M-20 ${y} L-6 ${y}" stroke="${B.blue}" stroke-width="3"/>`).join('')}</g>` + floor('#C9A878', '#B89464'); }
  if (type === 'skate') s += wall('#BFE3F0', '#E6F4F2') + `<rect x="0" y="${fl - 44}" width="${W}" height="44" fill="#CFC8BC" stroke="${INK}" stroke-width="1.2"/>${mk(50, fl - 14, 22, B.org, 'IYS', 'middle', 'transform="rotate(-6 50 80)"')}${mk(206, fl - 20, 13, B.pinkD, 'unbothered')}<path d="M180 ${fl} Q250 ${fl} 256 ${fl - 40} L256 ${fl}Z" fill="#B9B2A6" stroke="${INK}" stroke-width="1.2"/>` + spark(120, 22, 6, B.yellow) + floor('#9A948A', '#86807A');
  if (type === 'store') s += wall('#EFEAE2', '#E2DBD0') + `<rect x="14" y="26" width="228" height="${fl - 26}" fill="#fff" stroke="${INK}" stroke-width="1.6"/><rect x="14" y="10" width="228" height="20" fill="${B.black}"/>${iT(20, 24, 9.5, '#fff', 'IN YOUR SHOE', 'start')}<rect x="14" y="30" width="228" height="3" fill="${B.org}"/>` + rack(52, [B.red, B.navy, B.org, B.green]) + rack(206, [B.black, B.cream, B.blue, B.pinkD]) + floor('#D9D2C6', '#C9C2B6');
  if (type === 'fitting') s += wall('#EFE6D8', '#E2D4BE') + [28, 228].map(x => `<path d="M${x - 24} 8 L${x + 24} 8 L${x + 20} ${fl} L${x - 20} ${fl}Z" fill="${B.org}" stroke="${INK}" stroke-width="1.2"/>${[-12, 0, 12].map(d => `<path d="M${x + d} 8 L${x + d * .8} ${fl}" stroke="${B.orgD}" stroke-width="2"/>`).join('')}`).join('') + `<path d="M0 8 L${W} 8" stroke="${INK}" stroke-width="3"/><rect x="170" y="20" width="30" height="${fl - 26}" rx="3" fill="#DFF3FA" stroke="${INK}" stroke-width="1.6"/><path d="M176 30 L190 26 M176 42 L186 39" stroke="#fff" stroke-width="2.4"/>` + floor('#C9A878', '#B08E60');
  if (type === 'night') { const g = lg(['#141A2A', '#3A2A4A']); s += `<defs>${g.def}</defs><rect width="${W}" height="${H}" fill="${g.url}"/><path d="M210 14 a12 12 0 1 0 10 19 a9.5 9.5 0 1 1 -10 -19Z" fill="${B.yellow}"/>` + skyline('#0A0E1A', fl - 6) + `<path d="M0 12 Q60 26 128 12 Q196 26 256 12" stroke="#666" stroke-width="1" fill="none"/>` + Array.from({ length: 11 }, (_, i) => `<circle cx="${12 + i * 23}" cy="${16 + Math.abs((i % 6) - 3) * 2.4}" r="2.6" fill="${[B.org, B.yellow, '#fff'][i % 3]}" filter="url(#bglow)"/>`).join('') + `<rect y="${fl - 6}" width="${W}" height="6" fill="#2A2A3A"/>` + floor('#3A3A4A', '#2A2A3A'); }
  if (type === 'festival') { const g = lg(['#3A1E6A', '#B5302A']); s += `<defs>${g.def}</defs><rect width="${W}" height="${H}" fill="${g.url}"/>` + [30, 128, 226].map((x, i) => `<path d="M${x} 0 L${x - 30} ${fl} L${x + 30} ${fl}Z" fill="${[B.yellow, B.pink, B.org][i]}" opacity=".16"/>`).join('') + `<rect x="8" y="16" width="84" height="22" fill="${B.black}" stroke="${B.org}" stroke-width="2"/>${iT(50, 31, 9.5, B.org, 'IYS FESTIVAL')}` + Array.from({ length: 13 }, (_, i) => `<path d="M${i * 20} 0 L${i * 20 + 10} 12 L${i * 20 + 20} 0Z" fill="${[B.yellow, '#fff', B.org, B.pink][i % 4]}"/>`).join('') + Array.from({ length: 14 }, (_, i) => `<circle cx="${8 + i * 19}" cy="${fl - 4}" r="7" fill="#1A0E2A"/>`).join('') + floor('#2A1638', '#1A0E2A'); }
  if (type === 'shoot') s += `<rect width="${W}" height="${H}" fill="${B.red}"/><path d="M40 0 L216 0 L236 ${fl} L20 ${fl}Z" fill="#C8423A"/>` + [[26, 1], [230, -1]].map(([x, d]) => `<g transform="translate(${x} ${fl})"><path d="M0 0 L0 -62 M-10 0 L0 -12 L10 0" stroke="${INK}" stroke-width="2" fill="none"/><path d="M${-14 * d} -84 L${14 * d} -74 L${14 * d} -50 L${-14 * d} -40Z" fill="#fff" stroke="${INK}" stroke-width="1.4"/></g>`).join('') + `<g transform="translate(60 ${fl - 8})"><rect x="-12" y="-9" width="24" height="16" rx="2" fill="${B.black}"/><circle cx="0" cy="-1" r="5" fill="${B.greyD}" stroke="#fff" stroke-width="1"/><path d="M0 7 L-8 16 M0 7 L8 16" stroke="${INK}" stroke-width="2"/></g>` + floor('#7E1F1B', '#6A1A16');
  if (type === 'billboard') { s += `<rect width="${W}" height="${H}" fill="${B.black}"/><rect width="${W}" height="${H}" fill="url(#bgrid)"/>` + [36, 220].map(x => `<path d="M${x} 0 L${x - 40} ${fl} L${x + 40} ${fl}Z" fill="${B.org}" opacity=".2"/>`).join('') + `<rect x="150" y="12" width="96" height="52" fill="${B.org}" stroke="#fff" stroke-width="2"/>${iT(198, 34, 9, B.black, 'THE MAIN')}${iT(198, 46, 9, B.black, 'CHARACTER')}${mk(198, 58, 8, '#fff', 'that’s you')}<path d="M190 64 L190 ${fl} M206 64 L206 ${fl}" stroke="#fff" stroke-width="2"/>` + Array.from({ length: 20 }, (_, i) => `<rect x="${(i * 41) % 150}" y="${(i * 23) % (fl - 10)}" width="3" height="6" fill="${[B.org, B.yellow, '#fff'][i % 3]}" transform="rotate(${i * 33} ${(i * 41) % 150} ${(i * 23) % (fl - 10)})"/>`).join('') + `<rect y="${fl}" width="${W}" height="14" fill="${B.org}"/><path d="M0 ${fl} L${W} ${fl}" stroke="#fff" stroke-width="1.2"/>`; }
  if (type === 'winter') s += wall('#3A2A22', '#2A1E18') + `<rect x="20" y="14" width="60" height="48" fill="#1F2A44" stroke="#fff" stroke-width="3"/><path d="M50 14 L50 62 M20 38 L80 38" stroke="#fff" stroke-width="2"/>${[[30, 24], [62, 30], [40, 50], [70, 52]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6" fill="#fff"/>`).join('')}` + `<g transform="translate(212 ${fl})"><rect x="-26" y="-44" width="52" height="44" fill="#6A2A1E" stroke="${INK}" stroke-width="1.4"/><rect x="-18" y="-30" width="36" height="30" fill="#1A0E0A"/><path d="M-10 0 Q-12 -18 0 -26 Q12 -18 10 0Z" fill="${B.org}"/><path d="M-5 0 Q-6 -10 0 -14 Q6 -10 5 0Z" fill="${B.yellow}"/></g>` + `<ellipse cx="128" cy="${fl + 3}" rx="70" ry="7" fill="${B.pink}" opacity=".85"/>` + floor('#7A4A2E', '#6A3E26');
  if (type === 'beach') { const g = lg(['#7FD3F2', '#D6F3FA']); s += `<defs>${g.def}</defs><rect width="${W}" height="${H}" fill="${g.url}"/><circle cx="214" cy="24" r="14" fill="${B.yellow}"/><rect y="${fl - 24}" width="${W}" height="24" fill="#3FA9D9"/><path d="M0 ${fl - 16} q16 -6 32 0 t32 0 t32 0 t32 0 t32 0 t32 0 t32 0 t32 0" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/><g transform="translate(46 ${fl})"><path d="M0 0 L0 -58" stroke="${INK}" stroke-width="2"/><path d="M-34 -52 Q0 -84 34 -52Z" fill="${B.org}" stroke="${INK}" stroke-width="1.4"/><path d="M-12 -52 Q0 -80 12 -52" fill="#fff" stroke="${INK}" stroke-width="1"/></g>` + floor('#EAD9B8', '#D6C29A'); }
  if (type === 'ramadan') { const g = lg(['#141A2A', '#2A2450']); s += `<defs>${g.def}</defs><rect width="${W}" height="${H}" fill="${g.url}"/><path d="M214 14 a14 14 0 1 0 12 22 a11 11 0 1 1 -12 -22Z" fill="${B.yellow}"/>` + [20, 52, 84, 176].map((x, i) => `<path d="M${x} 0 L${x} ${16 + i % 2 * 8}" stroke="${B.yellow}" stroke-width="1"/><path d="M${x - 5} ${16 + i % 2 * 8} L${x + 5} ${16 + i % 2 * 8} L${x + 6} ${26 + i % 2 * 8} L${x - 6} ${26 + i % 2 * 8}Z" fill="${[B.yellow, B.pink, B.org, B.mint][i]}" stroke="${INK}" stroke-width="1"/>`).join('') + Array.from({ length: 13 }, (_, i) => `<path d="M${i * 20} 0 L${i * 20 + 10} 9 L${i * 20 + 20} 0Z" fill="${[B.red, B.blue, B.yellow][i % 3]}" opacity=".9"/>`).join('') + `<rect y="${fl}" width="${W}" height="14" fill="#0A0E1A"/>`; }
  if (type === 'bf') { const g = lg(['#5A2A9A', '#2A1250']); s += `<defs>${g.def}</defs><rect width="${W}" height="${H}" fill="${g.url}"/>` + [30, 226].map(x => `<path d="M${x - 26} 8 L${x + 26} 8 L${x + 20} ${fl} L${x - 20} ${fl}Z" fill="${B.lilac}" stroke="${INK}" stroke-width="1.2"/>`).join('') + `<path d="M0 8 L${W} 8" stroke="#fff" stroke-width="3"/>${iT(112, 30, 11, '#fff', 'BLACK FRIDAY')}${mk(112, 46, 13, B.org, 'fitting room')}` + [[76, 66, '-50%'], [128, 72, '-30%']].map(([x, y, t]) => `<g transform="translate(${x} ${y}) rotate(-8)"><rect x="-16" y="-9" width="32" height="18" fill="${B.org}" stroke="${INK}" stroke-width="1.2"/>${iT(0, 4, 9, B.black, t)}</g>`).join('') + floor('#2A1250', '#1E0C3A'); }
  if (type === 'garage') s += wall('#BFE3F0', '#E6F4F2') + `<rect x="30" y="20" width="196" height="${fl - 20}" fill="#D9D6D0" stroke="${INK}" stroke-width="1.6"/>${[30, 42, 54, 66].map(y => `<path d="M30 ${y} L226 ${y}" stroke="${B.grey}" stroke-width="1"/>`).join('')}<g transform="translate(192 18) rotate(-3)"><rect x="-50" y="-12" width="100" height="26" fill="${B.yellow}" stroke="${INK}" stroke-width="1.6"/>${iT(0, 7, 14, B.red, 'GARAGE SALE')}</g>` + rack(60, [B.red, B.teal, B.org, B.pinkD]) + `<g transform="translate(200 ${fl})"><rect x="-22" y="-26" width="44" height="26" fill="#D7A86E" stroke="${INK}" stroke-width="1.4"/>${sock(-8, -34, .4, B.org, '#fff', 'stripes', -14)}${sock(8, -34, .4, B.teal, '#fff', 'dots', 16)}</g>` + floor('#8A8478', '#6E6A60');
  return s;
}
function bScene(char, type, o = {}) {
  const W = 256, H = o.h || 112, fl = H - 14, k = o.k || .5;
  let s = `<defs>${FILTERS}</defs>` + sceneBg(type, W, H) + (o.back ? o.back(fl, k) : '');
  s += place(char, 128 + (o.dx || 0), k, fl) + (o.front ? o.front(fl, k) : '');
  if (o.xp !== undefined) s += xpBar(W, H, o.xp);
  return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
}
const PDX = [0, 20, -10, 0, 6, 14, 0, 0, 0, -50];
const phaseScene = (i, mood = 'happy', o = {}) => bScene(phaseChar(i, mood, o.co || {}), PH[i].bg, { k: .5, dx: PDX[i], ...o });

const IC = `<svg viewBox="0 0 80 80"><rect width="80" height="80" fill="${B.black}"/>${iT(40, 49, 26, '#fff', 'IYS')}<rect x="14" y="58" width="52" height="5" fill="${B.org}"/></svg>`;
const ORG = (fg = '#fff') => `<svg viewBox="0 0 170 44" width="136" height="35" style="display:block">${iT(0, 30, 19, fg, 'IN YOUR SHOE', 'start', 'letter-spacing="-.02em"')}</svg>`;

/* ---------------- Stampet wrapper (generated from the proposal) ---------------- */
{
  const CFG = {"char": "Izzy", "treat": "👟", "color": "#0E0E0E", "color2": "#0E0E0E", "fonts": [{"family": "Montserrat", "weight": 400, "url": "/brands/inyourshoe/fonts/montserrat400.woff2", "fmt": "woff2"}, {"family": "Montserrat", "weight": 500, "url": "/brands/inyourshoe/fonts/montserrat500.woff2", "fmt": "woff2"}, {"family": "Montserrat", "weight": 600, "url": "/brands/inyourshoe/fonts/montserrat600.woff2", "fmt": "woff2"}, {"family": "Montserrat", "weight": 700, "url": "/brands/inyourshoe/fonts/montserrat700.woff2", "fmt": "woff2"}, {"family": "Montserrat", "weight": 800, "url": "/brands/inyourshoe/fonts/montserrat800.woff2", "fmt": "woff2"}, {"family": "Montserrat", "weight": 900, "url": "/brands/inyourshoe/fonts/montserrat900.woff2", "fmt": "woff2"}, {"family": "Marker", "weight": 400, "url": "/brands/inyourshoe/fonts/marker400.woff2", "fmt": "woff2"}], "extraBgs": ["bedroom", "couch", "street", "playground", "skate", "store", "fitting", "night", "festival", "shoot", "billboard", "winter", "beach", "ramadan", "bf", "garage"], "bgNames": {}, "defs": "BDEFS", "acc": null, "lines": ["Hi hi!", "Tap me again!", "One more visit and I level up 👀", "Don’t forget about me!", "Wheee!", "Best customer ever.", "I was literally just thinking about you."]};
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

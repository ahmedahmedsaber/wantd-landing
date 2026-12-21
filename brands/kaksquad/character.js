/* KAK Squad · Kako. Character module for Stampet (window.ST_CHAR), made from the proposal. Demo, not affiliated. */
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
   KAK SQUAD · Kako the chick · Wallet Pet proposal
   ===================================================================== */
document.body.className = 'ks';
const INK = '#1E1614';
const K = { red: '#E8231A', redB: '#FF2E17', redD: '#B3170F', redX: '#7A0E08', org: '#F7A23E', orgL: '#FFC46E', orgD: '#D9782A', toe: '#F26A21', yel: '#FFD54F', yelD: '#F2B705', cream: '#FFF7EC', paper: '#FFF1DE', mask: '#E8311E', beak: '#E8311E', beakD: '#B5261A', gold: '#FFC21A', goldD: '#C98E00', brioche: '#E3A458', cheese: '#FFE07A', green: '#6DB33F', greenD: '#3F7F2A', blue: '#2F6FDB', night: '#1B1036', pink: '#FF6F91', neonP: '#FF3DA8', neonC: '#3DF5FF' };
const SENDER = '[Your name / studio]';
const place = (g, x, k, fl) => `<g transform="translate(${x - 100 * k} ${fl + 3 - 192 * k}) scale(${k})">${g}</g>`;
const scG = (s, sc) => `<g transform="translate(100 192) scale(${sc}) translate(-100 -192)">${s}</g>`;
let INKC = INK;
const st = (w = 3.2) => INKC === 'none' ? '' : `stroke="${INKC}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const LN = () => INKC === 'none' ? K.redD : INKC;

const KDEFS = `<svg width="0" height="0" style="position:absolute"><defs>
<filter id="kclay" x="-25%" y="-25%" width="150%" height="150%"><feGaussianBlur in="SourceAlpha" stdDeviation="5" result="b"/><feSpecularLighting in="b" surfaceScale="6" specularConstant=".8" specularExponent="20" lighting-color="#fff" result="sp"><fePointLight x="40" y="-40" z="170"/></feSpecularLighting><feComposite in="sp" in2="SourceAlpha" operator="in" result="sp2"/><feDiffuseLighting in="b" surfaceScale="5" diffuseConstant="1.15" lighting-color="#fff" result="df"><feDistantLight azimuth="225" elevation="50"/></feDiffuseLighting><feComposite in="SourceGraphic" in2="df" operator="arithmetic" k1="1" k2="0" k3="0" k4="0" result="lit"/><feComposite in="lit" in2="sp2" operator="arithmetic" k1="0" k2="1" k3=".5" k4="0" result="out"/><feComposite in="out" in2="SourceAlpha" operator="in"/></filter>
<filter id="ksticker" x="-25%" y="-25%" width="150%" height="150%"><feMorphology in="SourceAlpha" operator="dilate" radius="7" result="d"/><feFlood flood-color="#fff"/><feComposite in2="d" operator="in" result="w"/><feMorphology in="SourceAlpha" operator="dilate" radius="10" result="d2"/><feFlood flood-color="${K.red}"/><feComposite in2="d2" operator="in" result="k"/><feOffset in="k" dx="4" dy="5" result="o"/><feMerge><feMergeNode in="o"/><feMergeNode in="k"/><feMergeNode in="w"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="kneon" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<pattern id="kdots" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="3.5" cy="3.5" r="1.6" fill="${INK}" opacity=".22"/></pattern>
<pattern id="kdotsW" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="8" cy="8" r="2.2" fill="#fff" opacity=".13"/></pattern>
</defs></svg>`;

/* ---------------- bits ---------------- */
const spark = (x, y, r, c = K.yel) => `<path d="M${x} ${y - r} L${x + r * .25} ${y - r * .25} L${x + r} ${y} L${x + r * .25} ${y + r * .25} L${x} ${y + r} L${x - r * .25} ${y + r * .25} L${x - r} ${y} L${x - r * .25} ${y - r * .25}Z" fill="${c}" ${st(1.4)}/>`;
const hrt = (x, y, r, c = K.pink) => `<path d="M${x} ${y + r * .9} C${x - r * 1.6} ${y - r * .2} ${x - r * .8} ${y - r * 1.4} ${x} ${y - r * .45} C${x + r * .8} ${y - r * 1.4} ${x + r * 1.6} ${y - r * .2} ${x} ${y + r * .9}Z" fill="${c}" ${st(1.4)}/>`;
const flame = (x, y, h, w, c, extra = '') => `<path d="M${x} ${y} C${x - w} ${y - h * .3} ${x - w * .5} ${y - h * .7} ${x - w * .1} ${y - h} C${x} ${y - h * .7} ${x + w * .35} ${y - h * .62} ${x + w * .3} ${y - h * .85} C${x + w} ${y - h * .5} ${x + w * .9} ${y - h * .15} ${x} ${y}Z" fill="${c}" ${extra}/>`;
const plaster = (x, y, r = 0, k = 1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})"><rect x="-11" y="-3.8" width="22" height="7.6" rx="2.4" fill="#fff" stroke="#B9AFA3" stroke-width="1" transform="rotate(45)"/><rect x="-11" y="-3.8" width="22" height="7.6" rx="2.4" fill="#fff" stroke="#B9AFA3" stroke-width="1" transform="rotate(-45)"/><rect x="-3" y="-3" width="6" height="6" fill="#EDE6DC" transform="rotate(45)"/></g>`;
const zz = (x, y) => `<text x="${x}" y="${y}" font-family="VT" font-size="22" fill="${K.red}">z</text><text x="${x + 10}" y="${y - 12}" font-family="VT" font-size="16" fill="${K.red}">z</text>`;
const kTxt = (x, y, size, c = INK, t = 'KAK', anchor = 'middle', extra = '') => `<text x="${x}" y="${y}" font-family="Krona" font-size="${size}" fill="${c}" text-anchor="${anchor}" ${extra}>${t}</text>`;

/* generic face for crew and pets: determined but cute */
function kface(cx, cy, mood = 'happy', k = 1) {
  const ex = 11 * k; let s = '';
  const brows = (steep = 3) => `<path d="M${cx - ex - 6 * k} ${cy - 11 * k} L${cx - ex + 5 * k} ${cy - (11 - steep) * k} M${cx + ex + 6 * k} ${cy - 11 * k} L${cx + ex - 5 * k} ${cy - (11 - steep) * k}" stroke="${INK}" stroke-width="${3 * k}" stroke-linecap="round"/>`;
  if (mood === 'sleepy') return `<path d="M${cx - ex - 5 * k} ${cy} Q${cx - ex} ${cy + 4 * k} ${cx - ex + 5 * k} ${cy} M${cx + ex - 5 * k} ${cy} Q${cx + ex} ${cy + 4 * k} ${cx + ex + 5 * k} ${cy}" stroke="${INK}" stroke-width="${2.8 * k}" fill="none" stroke-linecap="round"/><ellipse cx="${cx}" cy="${cy + 10 * k}" rx="${3 * k}" ry="${3.4 * k}" fill="${INK}"/>`;
  s += `<ellipse cx="${cx - ex}" cy="${cy}" rx="${4 * k}" ry="${5.2 * k}" fill="${INK}"/><ellipse cx="${cx + ex}" cy="${cy}" rx="${4 * k}" ry="${5.2 * k}" fill="${INK}"/><circle cx="${cx - ex + 1.4 * k}" cy="${cy - 2 * k}" r="${1.5 * k}" fill="#fff"/><circle cx="${cx + ex + 1.4 * k}" cy="${cy - 2 * k}" r="${1.5 * k}" fill="#fff"/>`;
  if (mood === 'thriving') s += brows(4) + `<path d="M${cx - 8 * k} ${cy + 7 * k} L${cx + 8 * k} ${cy + 7 * k} Q${cx + 7 * k} ${cy + 18 * k} ${cx} ${cy + 18 * k} Q${cx - 7 * k} ${cy + 18 * k} ${cx - 8 * k} ${cy + 7 * k}Z" fill="${INK}"/><path d="M${cx - 4 * k} ${cy + 15 * k} Q${cx} ${cy + 11 * k} ${cx + 4 * k} ${cy + 15 * k}" fill="#F0606E"/>`;
  else if (mood === 'happy') s += brows(2.5) + `<path d="M${cx - 6 * k} ${cy + 8 * k} Q${cx} ${cy + 15 * k} ${cx + 6 * k} ${cy + 8 * k}" stroke="${INK}" stroke-width="${2.8 * k}" fill="none" stroke-linecap="round"/>`;
  else if (mood === 'okay') s += `<path d="M${cx - 5 * k} ${cy + 10 * k} L${cx + 5 * k} ${cy + 9 * k}" stroke="${INK}" stroke-width="${2.8 * k}" stroke-linecap="round"/>`;
  else if (mood === 'sad') s += brows(6) + `<path d="M${cx - 6 * k} ${cy + 13 * k} Q${cx} ${cy + 7 * k} ${cx + 6 * k} ${cy + 13 * k}" stroke="${INK}" stroke-width="${2.8 * k}" fill="none" stroke-linecap="round"/>`;
  return s;
}
const legs = (xl, xr, y, c = K.toe) => [xl, xr].map(x => `<path d="M${x} ${y - 8} L${x} ${y} M${x} ${y} L${x - 7} ${y + 6} M${x} ${y} L${x} ${y + 7} M${x} ${y} L${x + 7} ${y + 6}" stroke="${LN()}" stroke-width="6.4" stroke-linecap="round" fill="none"/><path d="M${x} ${y - 8} L${x} ${y} M${x} ${y} L${x - 7} ${y + 6} M${x} ${y} L${x} ${y + 7} M${x} ${y} L${x + 7} ${y + 6}" stroke="${c}" stroke-width="3.2" stroke-linecap="round" fill="none"/>`).join('');
const sneakers = (xl, xr, y, c = '#fff') => [xl, xr].map(x => `<path d="M${x - 12} ${y + 2} Q${x - 12} ${y - 8} ${x - 2} ${y - 8} L${x + 4} ${y - 8} Q${x + 14} ${y - 4} ${x + 14} ${y + 2}Z" fill="${c}" ${st(2.6)}/><path d="M${x - 12} ${y + 1} L${x + 14} ${y + 1}" stroke="${K.red}" stroke-width="2.4"/>`).join('');

/* ---------------- Kako ---------------- */
const BODY = 'M100 66 C138 66 156 104 155 134 C154 166 132 184 100 184 C68 184 46 166 45 134 C44 104 62 66 100 66Z';
const CREST = 'M86 74 C80 56 84 44 92 36 C92 50 96 60 100 68 C100 50 106 38 116 30 C112 46 110 58 110 70 C116 60 124 54 134 54 C126 62 120 70 116 78Z';
const CREST_SAD = 'M88 74 C78 66 66 66 58 74 C70 62 86 60 98 68 C96 58 90 50 80 46 C96 46 104 56 106 68 C114 62 124 62 132 68 C122 68 116 72 114 78Z';
const MASK = 'M52 112 Q56 94 80 96 Q95 98 100 106 Q105 98 120 96 Q144 94 148 112 Q150 132 128 136 Q110 138 100 128 Q90 138 72 136 Q50 132 52 112Z';
const WING_L = 'M52 126 C36 132 30 150 40 162 C48 156 54 146 57 136Z', WING_R = 'M148 126 C164 132 170 150 160 162 C152 156 146 146 143 136Z';
const WING_LU = 'M54 122 C40 112 32 96 36 80 C46 84 54 98 60 112Z', WING_RU = 'M146 122 C160 112 168 96 164 80 C154 84 146 98 140 112Z';
const WING_RH = 'M146 126 C162 120 174 128 172 140 C164 146 152 142 144 136Z';

const HOLD = {
  sandwich: `<g transform="translate(170 130)"><path d="M-22 -4 Q-22 -24 0 -24 Q22 -24 22 -4Z" fill="${K.brioche}" ${st(2.4)}/><path d="M-12 -16 Q-4 -21 6 -18" stroke="#fff" stroke-width="2.4" opacity=".6" fill="none" stroke-linecap="round"/><path d="M-24 -4 Q-16 2 -8 -3 Q0 2 8 -3 Q16 2 24 -4 L24 2 L-24 2Z" fill="#8BC34A" ${st(1.6)}/><rect x="-25" y="1" width="50" height="11" rx="5" fill="#C9752E" ${st(2.2)}/><rect x="-22" y="12" width="44" height="9" rx="4" fill="${K.brioche}" ${st(2.2)}/></g>`,
  dipper: `<g transform="translate(178 126) rotate(-22)"><rect x="-8" y="-44" width="16" height="54" rx="7" fill="#E2A04A" ${st(2.6)}/>${[[-3, -30], [3, -18], [-2, -6], [2, 2], [-4, -40]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6" fill="#B06A1E"/>`).join('')}<path d="M-6 -44 Q-10 -60 -2 -70 Q0 -58 4 -66 Q10 -56 6 -44Z" fill="#FFF1B8" ${st(2)}/></g>`,
  pepper: `<g transform="translate(168 134) rotate(20)"><path d="M0 -18 C10 -16 12 0 6 14 C2 22 -4 22 -6 14 C-10 0 -10 -14 0 -18Z" fill="#E8231A" ${st(2.4)}/><path d="M0 -18 Q2 -26 8 -28" stroke="${K.greenD}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M-3 -10 Q-5 0 -2 8" stroke="#fff" stroke-width="2" opacity=".5" fill="none"/></g>`,
  cup: `<g transform="translate(170 136)"><path d="M-14 -12 L14 -12 L11 12 L-11 12Z" fill="#fff" ${st(2.4)}/><path d="M-14 -12 L14 -12 L13 -5 L-13 -5Z" fill="#E9C49A"/><path d="M-14 -12 L14 -12" ${st(2.4)}/><rect x="-11" y="0" width="22" height="5" fill="${K.red}"/></g>`,
  trophy: `<g transform="translate(170 128)"><path d="M-14 -20 L14 -20 L11 6 L-11 6Z" fill="${K.gold}" ${st(2.4)}/><path d="M-14 -20 L14 -20" ${st(2.4)}/><path d="M-18 -16 Q-26 -8 -14 -2 M18 -16 Q26 -8 14 -2" stroke="${INK}" stroke-width="2.4" fill="none"/><rect x="-6" y="6" width="12" height="8" fill="${K.goldD}" ${st(2)}/><rect x="-12" y="14" width="24" height="6" rx="2" fill="${K.goldD}" ${st(2)}/>${kTxt(0, -4, 7, INK)}</g>`,
  ball: `<g transform="translate(170 140)"><circle r="14" fill="#fff" ${st(2.4)}/><path d="M0 -6 L6 -2 L4 5 L-4 5 L-6 -2Z" fill="${INK}"/><path d="M0 -6 L0 -14 M6 -2 L13 -5 M4 5 L9 11 M-4 5 L-9 11 M-6 -2 L-13 -5" stroke="${INK}" stroke-width="1.6"/></g>`
};
const KACC = {
  bandana: (c = K.red) => `<path d="M56 94 Q100 70 144 94 L142 104 Q100 82 58 104Z" fill="${c}" ${st(2.4)}/>${[66, 82, 100, 118, 134].map((x, i) => `<circle cx="${x}" cy="${92 - Math.sin((i + .5) / 5 * Math.PI) * 9}" r="1.8" fill="#fff"/>`).join('')}<path d="M58 98 L38 90 L42 104Z M58 100 L42 112 L54 112Z" fill="${c}" ${st(2.2)}/>`,
  bow: () => `<g transform="translate(130 80) rotate(20)"><path d="M0 0 L-15 -10 L-15 10Z M0 0 L15 -10 L15 10Z" fill="${K.pink}" ${st(2.4)}/><circle r="4.5" fill="${K.pink}" ${st(2)}/>${[[-9, -2], [9, 2], [-8, 4]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.4" fill="#fff"/>`).join('')}</g>`,
  goggles: () => `<path d="M50 90 Q100 74 150 90" stroke="#5A3A2A" stroke-width="7" fill="none"/><circle cx="84" cy="84" r="11" fill="#F6B04A" stroke="#7A7A7A" stroke-width="4"/><circle cx="116" cy="84" r="11" fill="#F6B04A" stroke="#7A7A7A" stroke-width="4"/><circle cx="80" cy="80" r="3" fill="#fff" opacity=".7"/><circle cx="112" cy="80" r="3" fill="#fff" opacity=".7"/>`,
  shades: () => `<g transform="translate(100 116)"><path d="M-46 -12 L-6 -12 L-9 8 Q-26 14 -42 6Z" fill="#141414" ${st(2.4)}/><path d="M46 -12 L6 -12 L9 8 Q26 14 42 6Z" fill="#141414" ${st(2.4)}/><path d="M-6 -10 L6 -10" stroke="${INK}" stroke-width="3.4"/><path d="M-36 -6 L-26 -6" stroke="#fff" stroke-width="2.4" opacity=".6"/></g>`,
  cap: (c = K.red) => `<path d="M60 84 Q62 56 100 56 Q138 56 140 84Z" fill="${c}" ${st(2.6)}/><path d="M60 84 L36 86 Q38 78 60 76" fill="${c}" ${st(2.4)}/>${kTxt(102, 78, 9, '#fff')}`,
  beanie: (c = K.red) => `<path d="M60 92 Q60 54 100 54 Q140 54 140 92Z" fill="${c}" ${st(2.8)}/><rect x="56" y="84" width="88" height="13" rx="5" fill="${K.redD}" ${st(2.6)}/><circle cx="100" cy="52" r="9" fill="#fff" ${st(2.4)}/>`,
  sunhat: () => `<ellipse cx="100" cy="74" rx="64" ry="11" fill="#F6DB8A" ${st(2.6)}/><path d="M70 72 Q70 46 100 46 Q130 46 130 72Z" fill="#F6DB8A" ${st(2.6)}/><path d="M71 66 L129 66" stroke="${K.red}" stroke-width="6"/>`,
  scarf: (c = K.red) => `<path d="M50 148 Q100 166 150 148 L150 160 Q100 178 50 160Z" fill="${c}" ${st(2.6)}/><path d="M126 162 L132 186 L118 186 L114 164" fill="${c}" ${st(2.6)}/><path d="M60 156 L140 156" stroke="#fff" stroke-width="2.4" stroke-dasharray="6 6"/>`,
  fanous: () => `<g transform="translate(176 132)"><path d="M0 -26 L0 -18" stroke="${INK}" stroke-width="2.4"/><path d="M-10 -18 L10 -18 L13 -8 L9 12 L-9 12 L-13 -8Z" fill="${K.yel}" ${st(2.4)}/><path d="M-6 -10 L6 -10 L5 6 L-5 6Z" fill="#FFF3B0"/></g>`,
  crown: () => `<path d="M76 74 L78 46 L90 60 L100 40 L110 60 L122 46 L124 74Z" fill="${K.gold}" ${st(2.6)}/>${[[90, 66, K.red], [100, 62, K.blue], [110, 66, K.red]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="3.4" fill="${c}" ${st(1.4)}/>`).join('')}`,
  headphones: () => `<path d="M48 116 Q46 60 100 58 Q154 60 152 116" stroke="${INK}" stroke-width="7" fill="none"/><rect x="38" y="104" width="18" height="30" rx="7" fill="${K.red}" ${st(2.6)}/><rect x="144" y="104" width="18" height="30" rx="7" fill="${K.red}" ${st(2.6)}/>`,
  medal: () => `<path d="M88 150 L100 168 L112 150" stroke="${K.red}" stroke-width="6" fill="none"/><circle cx="100" cy="172" r="9" fill="${K.gold}" ${st(2.2)}/>`
};

function kako(p, mood = 'happy', o = {}) {
  const prev = INKC; if (o.flat) INKC = 'none'; else if (o.ink) INKC = o.ink;
  const sc = o.sc ?? [.58, .66, .8, .9, .97, 1, 1, 1, 1.02, 1.06][p - 1];
  let s = ''; const sad = mood === 'sad';
  const pure = o.pure; // no phase gear
  if (!o.noShadow) s += `<ellipse cx="100" cy="190" rx="50" ry="6.5" fill="#000" opacity=".14"/>`;
  if (mood === 'thriving' && !o.quiet) s += flame(56, 176, 96, 30, '#FF8A1A', 'opacity=".9"') + flame(144, 176, 104, 30, '#FF8A1A', 'opacity=".9"') + flame(100, 150, 150, 40, '#FF5A1A', 'opacity=".55"') + flame(62, 176, 60, 18, K.yel) + flame(140, 176, 66, 18, K.yel);
  if (p === 1) { // the egg
    s += legs(86, 114, 184);
    s += `<path d="M100 72 C132 72 152 114 152 144 C152 172 130 186 100 186 C70 186 48 172 48 144 C48 114 68 72 100 72Z" fill="#FFF4DE" ${st()}/><ellipse cx="80" cy="100" rx="10" ry="16" fill="#fff" opacity=".8" transform="rotate(25 80 100)"/>`;
    s += `<path d="M58 132 Q100 112 142 132 Q144 150 100 154 Q56 150 58 132Z" fill="#2A1C16"/><path d="M56 132 L68 122 L78 134 L90 120 L100 134 L112 120 L122 134 L134 122 L144 132" fill="none" ${st(2.6)}/>`;
    const lk = mood === 'sleepy' || mood === 'okay';
    s += lk ? `<path d="M78 140 L92 140 M108 140 L122 140" stroke="#fff" stroke-width="3" stroke-linecap="round"/>` : `<ellipse cx="86" cy="140" rx="7" ry="6" fill="#fff"/><ellipse cx="114" cy="140" rx="7" ry="6" fill="#fff"/><circle cx="88" cy="141" r="3.4" fill="${INK}"/><circle cx="112" cy="141" r="3.4" fill="${INK}"/>`;
    s += `<path d="M76 130 L92 134 M124 130 L108 134" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>`;
    if (!o.noPlaster) s += plaster(126, 166, 10, .8);
    if (mood === 'thriving') s += `<path d="M38 120 L30 116 M40 140 L30 142 M162 120 L170 116 M160 140 L170 142" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`;
  } else {
    const body = o.body || (sad ? '#E9A966' : (p === 2 ? '#FFC45A' : K.org));
    const maskC = o.mask === false ? null : (o.mask || (p === 10 && !pure ? K.gold : (p >= 3 ? K.mask : null)));
    if (!pure && (p === 9 || p === 10)) s += `<path d="M62 100 Q30 140 34 186 L166 186 Q170 140 138 100Z" fill="${p === 10 ? K.gold : K.red}" ${st(2.8)}/><path d="M50 186 L60 140 M150 186 L140 140" stroke="${p === 10 ? K.goldD : K.redD}" stroke-width="2.4"/>`;
    if (!pure && p === 8) s += `<g transform="translate(140 96) rotate(14)"><rect x="-4" y="-20" width="34" height="54" rx="6" fill="#E9C49A" ${st(2.6)}/><rect x="-6" y="-28" width="38" height="11" rx="3" fill="${K.red}" ${st(2.4)}/><rect x="0" y="-2" width="26" height="16" fill="#fff" opacity=".85"/>${kTxt(13, 10, 7, INK)}</g>`;
    if (!o.noFeet) s += o.sneakers ? sneakers(84, 116, 184) : legs(84, 116, 182);
    const up = mood === 'thriving' && !o.hold && !(!pure && [4, 5, 6, 8].includes(p));
    if (!o.noWings) s += `<path d="${up ? WING_LU : WING_L}" fill="${body}" ${st(2.8)}/>`;
    s += `<path d="${BODY}" fill="${body}" ${st()}/>`;
    s += `<ellipse cx="100" cy="162" rx="32" ry="18" fill="${K.orgL}" opacity="${p === 2 ? .35 : .55}"/><path d="M58 150 l-6 4 M60 160 l-6 3 M142 150 l6 4 M140 160 l6 3" stroke="${LN()}" stroke-width="2" opacity=".5"/>`;
    if (!pure && p === 9) s += `<path d="M52 158 L148 158 L140 188 L60 188Z" fill="${K.red}" ${st(2.8)}/><rect x="48" y="152" width="104" height="11" rx="5" fill="#fff" ${st(2.6)}/>${kTxt(100, 182, 13, K.yel, 'KAK', 'middle', `stroke="${INK}" stroke-width=".8"`)}`;
    // crest
    if (p === 2) s += `<path d="M58 100 C60 74 80 62 100 62 C120 62 140 74 142 100 L132 92 L122 102 L112 90 L100 102 L88 90 L78 102 L68 92Z" fill="#FFF4DE" ${st(2.8)}/><path d="M96 62 Q94 50 100 44 Q104 54 104 62" fill="${body}" ${st(2.4)}/>`;
    else s += `<path d="${sad ? CREST_SAD : CREST}" fill="${o.crest || body}" ${st(2.8)}/><path d="M${sad ? '72 66 Q86 64 96 70' : '94 50 Q96 60 99 66 M112 42 Q108 56 108 66'}" stroke="${K.orgD}" stroke-width="2" fill="none" opacity=".7"/>`;
    // mask + eyes
    if (maskC) s += `<path d="${MASK}" fill="${maskC}" ${st(2.6)}/>`;
    const ew = maskC ? 15 : 12, eh = maskC ? 13.5 : 12;
    s += `<ellipse cx="80" cy="116" rx="${ew}" ry="${eh}" fill="#fff" ${st(2.2)}/><ellipse cx="120" cy="116" rx="${ew}" ry="${eh}" fill="#fff" ${st(2.2)}/>`;
    const lid = (mood === 'okay' || mood === 'sleepy');
    const px = mood === 'sleepy' ? 0 : 5, py = mood === 'sleepy' ? 6 : 3;
    s += `<circle cx="${80 + px}" cy="${116 + py}" r="6.5" fill="${INK}"/><circle cx="${120 - px}" cy="${116 + py}" r="6.5" fill="${INK}"/><circle cx="${82 + px}" cy="${113 + py}" r="2.2" fill="#fff"/><circle cx="${122 - px}" cy="${113 + py}" r="2.2" fill="#fff"/>`;
    if (lid) { const lc = maskC || body; s += `<path d="M${80 - ew - 1} 116 Q80 ${116 - eh - 4} ${80 + ew + 1} 116Z M${120 - ew - 1} 116 Q120 ${116 - eh - 4} ${120 + ew + 1} 116Z" fill="${lc}"/><path d="M${80 - ew} 116 L${80 + ew} 116 M${120 - ew} 116 L${120 + ew} 116" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`; }
    if (o.lashes) s += `<path d="M64 108 L58 104 M66 102 L62 96 M136 108 L142 104 M134 102 L138 96" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`;
    // brows
    const bw = maskC ? 5.5 : 4;
    const brow = { thriving: 'M60 94 L95 108 M140 94 L105 108', happy: 'M62 96 L95 106 M138 96 L105 106', okay: 'M64 100 L94 103 M136 100 L106 103', sleepy: 'M64 99 L94 103 M136 99 L106 103', sad: 'M60 92 L96 110 M140 92 L104 110' }[mood];
    if (!o.lashes) s += `<path d="${brow}" stroke="${INK}" stroke-width="${bw}" stroke-linecap="round"/>`;
    else s += `<path d="M66 96 Q80 92 94 98 M134 96 Q120 92 106 98" stroke="${INK}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`;
    // beak
    const open = mood === 'thriving' || mood === 'happy';
    if (open) s += `<path d="M86 142 L114 142 L100 ${mood === 'thriving' ? 166 : 160}Z" fill="#5A0F0A"/><ellipse cx="100" cy="${mood === 'thriving' ? 154 : 151}" rx="6" ry="4" fill="#F0606E"/><path d="M90 ${mood === 'thriving' ? 156 : 152} L110 ${mood === 'thriving' ? 156 : 152} L100 ${mood === 'thriving' ? 170 : 164}Z" fill="${K.beakD}" ${st(2.4)}/><path d="M82 134 Q100 129 118 134 L100 146Z" fill="${K.beak}" ${st(2.6)}/><path d="M89 136 L96 141" stroke="#FFE9C4" stroke-width="2.6" stroke-linecap="round"/>`;
    else s += `<path d="M84 134 Q100 130 116 134 L102 ${sad ? 156 : 160} Q100 ${sad ? 158 : 162} 98 ${sad ? 155 : 159}Z" fill="${K.beak}"/><path d="M100 132 Q110 132 116 134 L102 ${sad ? 156 : 160}Z" fill="${K.beakD}"/><path d="M84 134 Q100 130 116 134 L102 ${sad ? 156 : 160} Q100 ${sad ? 158 : 162} 98 ${sad ? 155 : 159}Z" fill="none" ${st(2.6)}/><path d="M92 139 L97 149" stroke="#FFE9C4" stroke-width="2.6" stroke-linecap="round"/>`;
    // plasters
    const plN = o.plasters ?? (p >= 3 && !pure ? (p >= 5 ? 2 : 1) : 0);
    if (plN >= 1 && p !== 7 && p !== 2) s += plaster(122, 84, 0, .9);
    if (plN >= 1 && p === 7) s += plaster(140, 108, 0, .8);
    if (plN >= 2 || sad) s += plaster(60, 146, 10, .9);
    if (sad) s += plaster(136, 160, -10, .8);
    // right wing (in front)
    if (!o.noWings) s += `<path d="${(o.hold || (!pure && [4, 5, 6, 8].includes(p))) ? WING_RH : (up ? WING_RU : WING_R)}" fill="${body}" ${st(2.8)}/>`;
    // phase gear
    if (!pure) {
      if (p === 4) s += HOLD.sandwich;
      if (p === 5) s += HOLD.dipper;
      if (p === 6) s += KACC.bandana() + HOLD.pepper;
      if (p === 7) s += KACC.goggles() + [[156, 50, 10], [170, 36, 8], [146, 34, 6]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#B9AFA8" opacity=".75"/>`).join('');
      if (p === 8) s += HOLD.cup;
      if (p === 9) s += KACC.medal().replace('172', '150').replace('M88 150 L100 168 L112 150', 'M90 128 L100 144 L110 128');
      if (p === 10) s += KACC.crown() + HOLD.trophy;
    }
    if (o.hold && HOLD[o.hold]) s += HOLD[o.hold];
    if (o.acc) o.acc.forEach(a => { s += KACC[a] ? KACC[a]() : ''; });
    if (mood === 'sleepy' && !o.quiet) s += `<text x="140" y="178" font-family="VT" font-size="24" fill="${K.red}">grrr</text><path d="M102 164 q-2 6 0 9 q2 -3 0 -9Z" fill="#8EC5F0"/>`;
    if (sad && !o.quiet) s += `<g transform="translate(150 54)"><path d="M-22 6 Q-26 -8 -12 -8 Q-8 -20 6 -14 Q20 -16 20 -2 Q28 4 18 10Z" fill="#5A5A66" ${st(2)}/><path d="M-2 10 L-8 22 L0 22 L-4 32" stroke="${K.yel}" stroke-width="3" fill="none" stroke-linejoin="round"/></g>`;
  }
  if (mood === 'thriving' && !o.quiet) s += spark(30, 70, 8) + spark(172, 62, 6, '#fff');
  INKC = prev;
  return scG(s, sc);
}
const kakoHead = () => kako(3, 'happy', { noShadow: true, noFeet: true, noWings: true, sc: 1, quiet: true });
const HEAD_VB = '40 26 122 150';

/* ---------------- family, crew, pets ---------------- */
const tenda = (mood = 'happy', sc = .92) => kako(3, mood, { pure: true, body: '#FFB45E', mask: K.pink, lashes: true, plasters: 0, acc: ['bow'], sc, quiet: true });
const pop = (mood = 'happy', sc = .5) => kako(2, mood, { pure: true, body: '#FFF0CC', sc, quiet: true });
const nugget = (mood = 'happy', sc = .54) => kako(3, mood, { pure: true, body: '#E3A04A', mask: false, plasters: 0, sc, quiet: true, sneakers: true });
function mozz(mood = 'happy', sc = .85) {
  let s = `<ellipse cx="100" cy="190" rx="40" ry="6" fill="#000" opacity=".14"/>` + legs(88, 112, 182);
  s += `<path d="M76 92 Q82 82 92 92 Q100 82 108 92 Q118 82 124 92 L124 164 Q124 182 100 182 Q76 182 76 164Z" fill="#E2A04A" ${st()}/>`;
  s += [[84, 120], [114, 110], [90, 160], [116, 150], [100, 172], [82, 142]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="#B06A1E"/>`).join('');
  s += `<path d="M82 92 Q80 70 92 62 Q96 76 100 66 Q104 76 108 60 Q120 70 118 92Z" fill="#FFF1B8" ${st(2.6)}/><path d="M100 66 Q98 50 104 42" stroke="#FFF1B8" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  s += `<path d="M76 132 Q60 128 56 140" stroke="${INK}" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M124 132 Q140 128 144 140" stroke="${INK}" stroke-width="3.4" fill="none" stroke-linecap="round"/>` + kface(100, 128, mood, .82);
  return scG(s, sc);
}
function toasty(mood = 'happy', sc = .85) {
  let s = `<ellipse cx="100" cy="190" rx="44" ry="6" fill="#000" opacity=".14"/>` + legs(84, 116, 182);
  s += `<path d="M56 182 L56 96 Q50 70 72 66 Q86 54 100 62 Q114 54 128 66 Q150 70 144 96 L144 182Z" fill="#B8742E" ${st()}/><path d="M64 176 L64 98 Q60 78 76 76 Q88 66 100 72 Q112 66 124 76 Q140 78 136 98 L136 176Z" fill="#F0C27A"/>`;
  s += [0, 1, 2].map(i => `<path d="M70 ${108 + i * 22} L130 ${100 + i * 22}" stroke="#A8642A" stroke-width="5" opacity=".55" stroke-linecap="round"/>`).join('');
  s += `<rect x="86" y="76" width="22" height="12" rx="3" fill="${K.cheese}" ${st(1.6)}/><path d="M56 140 Q40 136 38 150 M144 140 Q160 136 162 150" stroke="${INK}" stroke-width="3.4" fill="none" stroke-linecap="round"/>` + kface(100, 136, mood, .85);
  return scG(s, sc);
}
function slaw(mood = 'happy', sc = .85) {
  let s = `<ellipse cx="100" cy="190" rx="40" ry="6" fill="#000" opacity=".14"/>` + legs(88, 112, 182);
  s += [...Array(14)].map((_, i) => `<path d="M${66 + i * 5} 104 q${(i % 3 - 1) * 6} -16 ${(i % 2 ? 4 : -4)} -24" stroke="${['#9CCB5C', '#F4F1E4', '#F79A4A', '#C7E39A'][i % 4]}" stroke-width="5" stroke-linecap="round" fill="none"/>`).join('');
  s += `<path d="M62 102 L138 102 L128 180 L72 180Z" fill="#fff" ${st()}/><rect x="66" y="112" width="68" height="14" fill="${K.red}"/><path d="M62 102 L138 102" ${st()}/>` + kface(100, 150, mood, .8);
  s += `<path d="M64 130 Q48 132 46 146 M136 130 Q152 132 154 146" stroke="${INK}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`;
  return scG(s, sc);
}
function frisy(mood = 'happy', sc = .85, loaded = false) {
  let s = `<ellipse cx="100" cy="190" rx="42" ry="6" fill="#000" opacity=".14"/>` + legs(86, 114, 182);
  s += [...Array(9)].map((_, i) => `<rect x="${64 + i * 8}" y="${54 + (i * 7) % 18}" width="9" height="60" rx="2" fill="${K.yel}" transform="rotate(${(i - 4) * 4} ${68 + i * 8} 110)" ${st(2)}/>`).join('');
  if (loaded) s += `<path d="M60 92 Q80 78 100 88 Q120 76 140 92 L140 104 L60 104Z" fill="${K.cheese}" ${st(2)}/>` + [[72, 86], [96, 82], [122, 86]].map(([x, y]) => `<rect x="${x}" y="${y}" width="7" height="5" fill="#C9752E" ${st(1)}/>`).join('');
  s += `<path d="M58 98 L142 98 L134 182 L66 182Z" fill="${K.red}" ${st()}/><path d="M58 98 Q100 118 142 98" fill="${K.redD}" ${st(2.4)}/>` + kface(100, 146, mood, .82).replaceAll(INK, '#fff');
  s += `<path d="M60 132 Q44 132 42 146 M140 132 Q156 132 158 146" stroke="${INK}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`;
  return scG(s, sc);
}
function sauceJar(size = 1, mood = 'happy', sc = .85) { // 0 cup, 1 mega jar, 2 tower
  const h = [40, 70, 104][size], w = [28, 30, 32][size];
  let s = `<ellipse cx="100" cy="190" rx="${w + 10}" ry="6" fill="#000" opacity=".14"/>` + legs(90, 110, 182);
  s += `<rect x="${100 - w}" y="${176 - h}" width="${w * 2}" height="${h}" rx="${size ? 8 : 4}" fill="#E9C49A" ${st()}/><rect x="${100 - w - 3}" y="${168 - h}" width="${w * 2 + 6}" height="13" rx="4" fill="${K.red}" ${st(2.6)}/>`;
  if (size) s += `<rect x="${100 - w + 6}" y="${190 - h}" width="${w * 2 - 12}" height="22" fill="#fff" opacity=".9"/>` + kTxt(100, 206 - h, 9, INK);
  s += kface(100, 176 - h * .38, mood, .72);
  return scG(s, sc);
}
function potato(mood = 'sleepy', sc = .8) { return scG(`<ellipse cx="100" cy="190" rx="36" ry="6" fill="#000" opacity=".14"/>${legs(90, 110, 182)}<path d="M64 150 Q60 110 96 108 Q140 104 138 146 Q136 180 100 180 Q66 182 64 150Z" fill="#C99A5E" ${st()}/>${[[80, 128], [120, 160], [112, 120]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.4" fill="#8A6236"/>`).join('')}${kface(100, 146, mood, .8)}`, sc); }
function dough(sc = .8) { return scG(`<ellipse cx="100" cy="190" rx="38" ry="6" fill="#000" opacity=".14"/><path d="M58 182 Q50 132 100 128 Q150 132 142 182Z" fill="#F6E6C6" ${st()}/>${kface(100, 160, 'sleepy', .8)}`, sc); }
function chilli(o = {}) { // jalapeño pet
  let s = `<ellipse cx="100" cy="190" rx="34" ry="6" fill="#000" opacity=".14"/>` + legs(90, 110, 182, K.greenD);
  s += `<path d="M100 72 C132 76 136 120 128 156 C122 182 78 182 72 156 C64 120 68 76 100 72Z" fill="${K.green}" ${st()}/><path d="M84 92 Q78 120 84 150" stroke="#fff" stroke-width="4" opacity=".4" fill="none" stroke-linecap="round"/><path d="M94 74 Q92 58 104 50 Q110 60 106 74Z" fill="${K.greenD}" ${st(2.4)}/>` + kface(100, 128, o.mood || 'happy', .8) + flame(126, 70, 26, 8, '#FF8A1A') + flame(74, 76, 20, 6, '#FF8A1A');
  return scG(s, o.sc || 1);
}
function bee(o = {}) { // Buzz
  let s = `<ellipse cx="100" cy="190" rx="30" ry="6" fill="#000" opacity=".12"/><path d="M100 184 L100 160" stroke="${INK}" stroke-width="2" stroke-dasharray="3 4"/>`;
  s += `<ellipse cx="80" cy="88" rx="16" ry="24" fill="#DDF2FF" opacity=".9" ${st(2.2)} transform="rotate(-25 80 88)"/><ellipse cx="120" cy="88" rx="16" ry="24" fill="#DDF2FF" opacity=".9" ${st(2.2)} transform="rotate(25 120 88)"/>`;
  s += `<ellipse cx="100" cy="124" rx="40" ry="34" fill="${K.yel}" ${st()}/><path d="M72 104 Q100 98 128 104 L132 116 Q100 108 68 116Z M64 136 Q100 128 136 136 L134 146 Q100 138 66 146Z" fill="${INK}"/><path d="M138 128 L152 132 L138 138Z" fill="${INK}"/>`;
  s += `<path d="M88 92 Q82 74 74 70 M112 92 Q118 74 126 70" stroke="${INK}" stroke-width="2.6" fill="none"/><circle cx="74" cy="70" r="4" fill="${INK}"/><circle cx="126" cy="70" r="4" fill="${INK}"/>` + kface(100, 124, o.mood || 'happy', .78);
  s += `<g transform="translate(150 170)"><path d="M-12 -12 L12 -12 L10 12 L-10 12Z" fill="#F2B705" ${st(2.2)}/><rect x="-13" y="-16" width="26" height="6" rx="2" fill="${K.red}" ${st(1.6)}/></g>`;
  return scG(s, o.sc || 1);
}
function frog(o = {}) { // Pickles
  const c = '#8FC45A'; let s = `<ellipse cx="100" cy="190" rx="46" ry="6" fill="#000" opacity=".12"/>`;
  s += `<ellipse cx="70" cy="182" rx="16" ry="7" fill="${c}" ${st(2.6)}/><ellipse cx="130" cy="182" rx="16" ry="7" fill="${c}" ${st(2.6)}/><path d="M54 176 Q46 120 100 116 Q154 120 146 176Z" fill="${c}" ${st()}/><ellipse cx="100" cy="160" rx="28" ry="16" fill="#DDF0B8"/>`;
  s += `<circle cx="78" cy="110" r="16" fill="${c}" ${st()}/><circle cx="122" cy="110" r="16" fill="${c}" ${st()}/><circle cx="78" cy="110" r="9" fill="#fff"/><circle cx="122" cy="110" r="9" fill="#fff"/><circle cx="80" cy="112" r="5" fill="${INK}"/><circle cx="120" cy="112" r="5" fill="${INK}"/><path d="M80 140 Q100 152 120 140" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  s += `<g transform="translate(152 150) rotate(30)"><ellipse rx="9" ry="16" fill="#6E9F3A" ${st(2.2)}/>${[-8, 0, 8].map(y => `<circle cx="-3" cy="${y}" r="1.6" fill="#B9DB86"/>`).join('')}</g>`;
  return scG(s, o.sc || 1);
}
function owl(o = {}) { // Sahran
  const c = '#6B4FA0'; let s = `<ellipse cx="100" cy="190" rx="40" ry="6" fill="#000" opacity=".12"/>`;
  s += `<path d="M60 176 L140 176" stroke="#7A4A26" stroke-width="7" stroke-linecap="round"/>` + legs(88, 112, 172, K.orgD);
  s += `<path d="M58 170 Q50 110 66 80 L76 94 Q100 84 124 94 L134 80 Q150 110 142 170Z" fill="${c}" ${st()}/><ellipse cx="100" cy="146" rx="26" ry="22" fill="#B9A7E0"/>${[0, 1, 2].map(i => `<path d="M${88 + i * 10} ${140 + (i % 2) * 6} q4 4 8 0" stroke="${c}" stroke-width="2" fill="none"/>`).join('')}`;
  s += `<circle cx="84" cy="114" r="15" fill="#fff" ${st(2.4)}/><circle cx="116" cy="114" r="15" fill="#fff" ${st(2.4)}/><circle cx="86" cy="116" r="6" fill="${INK}"/><circle cx="114" cy="116" r="6" fill="${INK}"/><path d="M94 124 L106 124 L100 134Z" fill="${K.org}" ${st(2)}/><path d="M68 100 L96 106 M132 100 L104 106" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/>`;
  s += `<path d="M164 70 a14 14 0 1 0 12 22 a11 11 0 1 1 -12 -22Z" fill="${K.yel}" ${st(1.6)}/>`;
  return scG(s, o.sc || 1);
}

/* ---------------- phases ---------------- */
const PH = [
  { n: 'The Egg', t: 'Every legend starts cracked', p: 1, bg: 'nest', tag: 'One eye peeking out of the shell' },
  { n: 'Hatchling', t: 'Wears the shell as a helmet', p: 2, bg: 'kitchen', tag: 'Fresh out, shell still on' },
  { n: 'Rookie', t: 'Earns the red mask', p: 3, bg: 'alley', tag: 'The mask and the first plaster' },
  { n: 'Kaklassic', t: 'First sandwich, first fan', p: 4, bg: 'counter', tag: 'Holding a KAKLASSIC like a trophy' },
  { n: 'Dipper', t: 'Mozzarella sword', p: 5, bg: 'cheese', tag: 'Cheese pull at the ready' },
  { n: 'Red Kak', t: 'Thai chilli level heat', p: 6, bg: 'fire', tag: 'Bandana on, jalapeño in hand' },
  { n: 'Smokey', t: 'Smokehouse pilot', p: 7, bg: 'smoke', tag: 'Goggles up, smoke trail behind' },
  { n: 'Sauce Boss', t: 'Carries a Sauce Tower', p: 8, bg: 'factory', tag: 'Your in-house sauce factory' },
  { n: 'Bucket Captain', t: 'Wears the bucket', p: 9, bg: 'branch', tag: 'Cape, bucket armour, at your branch' },
  { n: 'KAK Legend', t: 'Gold everything', p: 10, bg: 'arena', tag: 'A crown, a cape and a trophy' }
];
const phaseChar = (i, mood = 'happy', extra = {}) => kako(PH[i].p, mood, extra);
const MOODN = { thriving: 'On fire', happy: 'Hyped', okay: 'Chill', sleepy: 'Hungry', sad: 'Hangry' };
const INC = [1, 2, 2, 2, 3, 3, 4, 4, 5, 6];
const VIS = []; { let v = 0; for (let ph = 0; ph < 10; ph++) for (let l = 0; l < 5; l++) { v += (ph === 0 && l === 0) ? 1 : INC[ph]; VIS.push(v); } }
const REW = { 1: 'Welcome · free Coleslaw', 5: 'Free Fries', 10: 'Free Cheese Fries', 15: 'Free Mac N’ Cheese', 20: 'Free Mega Sauce', 25: 'Free KAKLASSIC', 30: 'Free Small Mix Dippers Box', 35: 'Free Big Mix Dippers Box', 40: 'Free MAX Meal', 45: 'Free Duo 10 Tenders', 50: 'Squad Signature Bucket + a free sandwich every week for a month' };
const EXTRA = { 13: '🍞 Squad: Toasty', 18: '🐔 Tenda appears', 23: '🧀 Squad: Mozz', 28: '💍 Duo wedding', 33: '🍟 Squad: Frisy', 36: '🐣 Chick Pop', 38: '🥗 Squad: Slaw', 41: '🐥 Chick Nugget', 43: '🪣 Full Squad bucket', 47: '✨ Golden mask' };
const FILL_EXTRA = ['Sticker', 'New pose', 'Badge', 'Double-XP day', 'Scene item', 'New outfit', 'Secret sauce', 'Skip-the-line'];

/* ---------------- pixel chick ---------------- */
function pixelGrid() {
  const g = [];
  for (let y = 0; y < 16; y++) { g.push([]); for (let x = 0; x < 16; x++) { const dx = (x + .5 - 8) / 6.4, dy = (y + .5 - 9.4) / 6.2; g[y].push(dx * dx + dy * dy <= 1 ? 'o' : '.'); } }
  const inside = (x, y) => g[y] && g[y][x] && g[y][x] !== '.';
  const out = g.map((r, y) => r.map((c, x) => c === 'o' && (!inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1)) ? 'd' : c));
  for (let x = 3; x <= 12; x++) for (const y of [8, 9]) if (out[y][x] === 'o') out[y][x] = 'r';
  [[4, 8], [5, 8], [10, 8], [11, 8]].forEach(([x, y]) => out[y][x] = 'w'); [[5, 9], [10, 9]].forEach(([x, y]) => out[y][x] = 'k'); [[4, 9], [11, 9]].forEach(([x, y]) => out[y][x] = 'w');
  [[3, 7], [4, 7], [5, 7], [12, 7], [11, 7], [10, 7]].forEach(([x, y]) => out[y][x] = 'd');
  [[7, 10], [8, 10], [7, 11], [8, 11], [7, 12]].forEach(([x, y]) => out[y][x] = 'b');
  [[11, 5], [12, 6], [12, 4], [11, 6], [12, 5]].forEach(([x, y], i) => out[y][x] = i < 3 ? 'x' : out[y][x]);
  [[6, 1], [7, 2], [9, 0], [8, 1], [8, 2], [10, 2]].forEach(([x, y]) => out[y][x] = 'c');
  return out;
}
const PPAL = { d: INK, o: K.org, r: K.mask, w: '#fff', k: INK, b: K.beak, x: '#fff', c: K.org };
function pixelKako(px = 9, ox = 28, oy = 46) { let s = ''; pixelGrid().forEach((row, y) => row.forEach((ch, x) => { if (PPAL[ch]) s += `<rect x="${ox + x * px}" y="${oy + y * px}" width="${px + .2}" height="${px + .2}" fill="${PPAL[ch]}"/>`; })); s += [5, 10].map(x => `<rect x="${ox + x * px}" y="${oy + 16 * px}" width="${px}" height="${px * .8}" fill="${K.toe}"/>`).join(''); return `<g shape-rendering="crispEdges">${s}</g>`; }

/* ---------------- scenes ---------------- */
function xpBar(W, H, xp) { let s = `<rect x="0" y="${H - 9}" width="${W}" height="9" fill="rgba(0,0,0,.55)"/>`; for (let i = 0; i < 20; i++) s += `<rect x="${3 + i * 12.6}" y="${H - 7}" width="10.4" height="5" fill="${i < Math.round(xp * 20) ? K.yel : 'rgba(255,255,255,.22)'}"/>`; return s; }
function sceneBg(type, W = 256, H = 112) {
  const fl = H - 14; let s = '';
  const wall = (a, b) => { const g = lg([a, b]); return `<defs>${g.def}</defs><rect width="${W}" height="${H}" fill="${g.url}"/>`; };
  const checker = (a = K.red, b = '#fff') => `<rect y="${fl}" width="${W}" height="14" fill="${a}"/>${Array.from({ length: 22 }, (_, i) => `<rect x="${i * 12}" y="${fl + (i % 2) * 7}" width="12" height="7" fill="${b}"/>`).join('')}<path d="M0 ${fl} L${W} ${fl}" stroke="${INK}" stroke-width="1.4"/>`;
  const floor = (c, d) => `<rect y="${fl}" width="${W}" height="14" fill="${c}"/>${Array.from({ length: 10 }, (_, i) => `<rect x="${i * 26}" y="${fl}" width="13" height="14" fill="${d}" opacity=".5"/>`).join('')}<path d="M0 ${fl} L${W} ${fl}" stroke="${INK}" stroke-width="1.2"/>`;
  const sign = (x, y, k = 1, bg = K.red, fg = '#fff') => `<g transform="translate(${x} ${y}) scale(${k})"><rect x="-30" y="-13" width="60" height="22" rx="3" fill="${bg}" stroke="${INK}" stroke-width="1.4"/>${kTxt(0, 4, 13, fg)}<circle cx="24" cy="2" r="2" fill="${K.org}"/></g>`;
  const bucket = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-16 -30 L16 -30 L12 0 L-12 0Z" fill="${K.red}" stroke="${INK}" stroke-width="1.4"/><rect x="-18" y="-34" width="36" height="6" rx="2" fill="#fff" stroke="${INK}" stroke-width="1.2"/>${[-10, -4, 2, 8].map(dx => `<rect x="${dx}" y="-44" width="4" height="12" rx="1" fill="#C9752E" stroke="${INK}" stroke-width=".8"/>`).join('')}<circle cx="0" cy="-14" r="6" fill="${K.yel}"/></g>`;
  if (type === 'nest') s += wall('#6B3F22', '#3E2414') + [0, 1, 2, 3, 4].map(i => `<path d="M0 ${18 + i * 18} L${W} ${18 + i * 18}" stroke="#2A170C" stroke-width="1.2" opacity=".6"/>`).join('') + `<circle cx="200" cy="30" r="26" fill="#FFC46E" opacity=".35" filter="url(#glow)"/><path d="M200 0 L200 18" stroke="${INK}" stroke-width="1.4"/><path d="M192 18 L208 18 L204 28 L196 28Z" fill="${K.yel}" stroke="${INK}"/>` + sign(54, 34, .9) + `<path d="M40 ${fl + 2} Q128 ${fl - 34} 216 ${fl + 2}Z" fill="#E8C060" stroke="${INK}" stroke-width="1.4"/>` + Array.from({ length: 30 }, (_, i) => `<path d="M${50 + i * 5.5} ${fl - 6 - Math.sin(i / 29 * Math.PI) * 20} l${(i % 3 - 1) * 6} ${-6 - i % 4}" stroke="#C99A2E" stroke-width="1.4"/>`).join('') + floor('#C99A2E', '#A87A1E');
  if (type === 'kitchen') s += `<rect width="${W}" height="${H}" fill="#F4F4F2"/>` + Array.from({ length: 12 }, (_, i) => `<path d="M${i * 24} 0 L${i * 24} ${fl}" stroke="#DCDCDA" stroke-width="1"/>`).join('') + Array.from({ length: 5 }, (_, i) => `<path d="M0 ${i * 24} L${W} ${i * 24}" stroke="#DCDCDA" stroke-width="1"/>`).join('') + sign(196, 30, .9) + `<rect x="20" y="20" width="44" height="30" rx="3" fill="#2B2B2B" stroke="${INK}"/><path d="M26 30 L56 30 M26 38 L50 38" stroke="#fff" stroke-width="2" opacity=".7"/>` + floor('#C7CBD1', '#A9AFB8');
  if (type === 'alley') s += wall('#8E3A2A', '#6E2A1E') + Array.from({ length: 6 }, (_, r) => Array.from({ length: 12 }, (_, c) => `<rect x="${c * 24 - (r % 2) * 12}" y="${r * 14}" width="22" height="12" fill="#A0452F" opacity=".55"/>`).join('')).join('') + `<text x="128" y="52" font-family="Krona" font-size="26" fill="${K.yel}" text-anchor="middle" transform="rotate(-6 128 52)" stroke="${INK}" stroke-width="1.2" opacity=".9">KAK SQUAD</text>` + floor('#5A5A5E', '#46464A');
  if (type === 'counter') s += wall('#FFF1DE', '#FFE2C2') + `<rect x="150" y="10" width="92" height="52" rx="3" fill="#1E1614" stroke="${INK}"/>${kTxt(196, 24, 7, K.yel, 'MENU')}${['KAKLASSIC', 'RED KAK', 'KAK & CHEESE'].map((t, i) => `<text x="158" y="${36 + i * 9}" font-family="VT" font-size="10" fill="#fff">${t}</text><text x="234" y="${36 + i * 9}" font-family="VT" font-size="10" fill="${K.yel}" text-anchor="end">★</text>`).join('')}` + sign(50, 30, .9) + `<rect y="${fl - 26}" width="${W}" height="26" fill="${K.red}" stroke="${INK}" stroke-width="1.2"/><rect y="${fl - 30}" width="${W}" height="5" fill="#fff" stroke="${INK}" stroke-width="1"/>` + checker();
  if (type === 'cheese') s += wall('#FFE58A', '#FFCF4A') + [[30, 30, 10], [80, 56, 7], [200, 24, 12], [150, 60, 8], [236, 66, 6], [110, 20, 6]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#F2B705" stroke="#C98E00" stroke-width="1"/>`).join('') + Array.from({ length: 9 }, (_, i) => `<path d="M${i * 30} 0 Q${i * 30 + 6} ${14 + (i % 3) * 8} ${i * 30 + 2} ${24 + (i % 3) * 8}" stroke="#FFF6CC" stroke-width="5" fill="none" stroke-linecap="round"/>`).join('') + floor('#E2A04A', '#C98236');
  if (type === 'fire') s += wall('#5A0F0A', '#B3170F') + [20, 60, 100, 150, 196, 236].map((x, i) => flame(x, fl, 40 + (i % 3) * 14, 16, i % 2 ? '#FF8A1A' : K.yel, 'opacity=".55"')).join('') + [[40, 26], [214, 30]].map(([x, y]) => `<g transform="translate(${x} ${y}) rotate(25)"><path d="M0 -10 C6 -8 6 2 3 8 C1 12 -2 12 -3 8 C-5 0 -5 -8 0 -10Z" fill="${K.red}" stroke="${INK}" stroke-width="1"/><path d="M0 -10 Q1 -14 4 -15" stroke="${K.greenD}" stroke-width="2" fill="none"/></g>`).join('') + floor('#3A0A06', '#5A140C');
  if (type === 'smoke') s += wall('#4A3428', '#2A1C14') + [[40, 24, 18], [70, 16, 12], [190, 30, 20], [226, 18, 14], [130, 12, 10]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#9A8F88" opacity=".35"/>`).join('') + [0, 1, 2].map(i => `<rect x="${16 + i * 6}" y="${fl - 12 - i * 8}" width="60" height="8" rx="4" fill="#7A4A26" stroke="${INK}" stroke-width="1" transform="rotate(${i % 2 ? 4 : -4} 46 ${fl})"/>`).join('') + sign(200, 70, .8, '#1E1614', K.org) + floor('#3A2A20', '#2A1C14');
  if (type === 'factory') s += wall('#DDE3EA', '#B9C3CF') + [20, 64].map(x => `<g transform="translate(${x} ${fl - 4})"><rect x="0" y="-62" width="34" height="62" rx="4" fill="#E9C49A" stroke="${INK}" stroke-width="1.4"/><rect x="-3" y="-70" width="40" height="10" rx="3" fill="${K.red}" stroke="${INK}" stroke-width="1.2"/><rect x="5" y="-44" width="24" height="14" fill="#fff"/>${kTxt(17, -34, 6.5, INK)}</g>`).join('') + `<path d="M110 0 L110 20 Q110 30 120 30 L250 30" stroke="#8A96A6" stroke-width="7" fill="none"/><circle cx="160" cy="30" r="6" fill="${K.red}" stroke="${INK}"/>` + `<rect x="150" y="${fl - 14}" width="106" height="10" fill="#5A6474" stroke="${INK}"/>${[160, 184, 208, 232].map(x => `<circle cx="${x}" cy="${fl - 9}" r="3.4" fill="#2A303A"/>`).join('')}${[166, 206].map(x => `<rect x="${x}" y="${fl - 30}" width="16" height="16" rx="2" fill="#E9C49A" stroke="${INK}"/>`).join('')}` + floor('#9AA4B2', '#7E8898');
  if (type === 'branch') s += `<rect width="${W}" height="${H}" fill="#CFE4F2"/><rect x="0" y="6" width="${W}" height="${fl - 6}" fill="${K.red}" stroke="${INK}" stroke-width="1.4"/><rect x="0" y="6" width="${W}" height="24" fill="${K.redD}"/>${kTxt(128, 25, 15, '#fff', 'KAK SQUAD')}<circle cx="198" cy="24" r="2.6" fill="${K.org}"/>` + [[14, 40], [178, 40]].map(([x, y]) => `<rect x="${x}" y="${y}" width="64" height="${fl - y - 4}" fill="#BFE0F2" stroke="${INK}" stroke-width="1.2"/><path d="M${x + 8} ${y + 6} L${x + 20} ${y + 6}" stroke="#fff" stroke-width="3" opacity=".7"/>`).join('') + bucket(46, fl - 6, .9) + bucket(210, fl - 6, .9) + checker('#1E1614', '#3A302C');
  if (type === 'arena') { const g = lg(['#1B1036', '#3A1A5A']); s += `<defs>${g.def}</defs><rect width="${W}" height="${H}" fill="${g.url}"/>` + [40, 216].map(x => `<path d="M${x} 0 L${x - 34} ${fl} L${x + 34} ${fl}Z" fill="#FFF3C4" opacity=".16"/>`).join('') + Array.from({ length: 26 }, (_, i) => `<rect x="${(i * 41) % W}" y="${(i * 23) % (fl - 10)}" width="3" height="6" fill="${[K.yel, K.red, '#fff', K.org][i % 4]}" transform="rotate(${i * 33} ${(i * 41) % W} ${(i * 23) % (fl - 10)})"/>`).join('') + `<rect y="${fl}" width="${W}" height="14" fill="${K.goldD}"/><path d="M0 ${fl} L${W} ${fl}" stroke="${INK}" stroke-width="1.2"/>`; }
  if (type === 'ramadan') { const g = lg(['#1B1036', '#4A1E4A']); s += `<defs>${g.def}</defs><rect width="${W}" height="${H}" fill="${g.url}"/><path d="M214 14 a14 14 0 1 0 12 22 a11 11 0 1 1 -12 -22Z" fill="${K.yel}"/>` + [30, 70, 110, 150].map((x, i) => `<path d="M${x} 0 L${x} ${16 + i % 2 * 8}" stroke="${K.yel}" stroke-width="1"/><path d="M${x - 5} ${16 + i % 2 * 8} L${x + 5} ${16 + i % 2 * 8} L${x + 6} ${26 + i % 2 * 8} L${x - 6} ${26 + i % 2 * 8}Z" fill="${K.yel}" stroke="${INK}" stroke-width="1"/>`).join('') + `<rect y="${fl}" width="${W}" height="14" fill="#2A1238"/>`; }
  if (type === 'summer') { const g = lg(['#7FD3F2', '#C9EEFA']); s += `<defs>${g.def}</defs><rect width="${W}" height="${H}" fill="${g.url}"/><circle cx="210" cy="24" r="14" fill="${K.yel}"/><rect y="${fl - 26}" width="${W}" height="14" fill="#2E9BD6"/><rect y="${fl - 12}" width="${W}" height="${H - fl + 12}" fill="#F6E2B0"/><g transform="translate(40 ${fl})"><path d="M0 0 L4 -54" stroke="${INK}" stroke-width="2.4"/><path d="M-26 -44 Q4 -74 34 -44Z" fill="${K.red}" stroke="${INK}" stroke-width="1.4"/><path d="M-12 -46 Q4 -66 20 -46" fill="#fff" opacity=".9"/></g>`; }
  if (type === 'sahran') { const g = lg(['#0E0A24', '#2A1250']); s += `<defs>${g.def}</defs><rect width="${W}" height="${H}" fill="${g.url}"/>` + [[0, 40, 30], [34, 54, 24], [62, 30, 28], [200, 44, 26], [228, 26, 30]].map(([x, h, w]) => `<rect x="${x}" y="${fl - h}" width="${w}" height="${h}" fill="#1A1438"/>${Array.from({ length: 4 }, (_, i) => `<rect x="${x + 5 + (i % 2) * 10}" y="${fl - h + 6 + Math.floor(i / 2) * 12}" width="5" height="5" fill="${K.yel}" opacity=".6"/>`).join('')}`).join('') + `<g filter="url(#kneon)"><text x="140" y="44" font-family="Krona" font-size="20" fill="none" stroke="${K.neonP}" stroke-width="1.6" text-anchor="middle">SAHRAN</text></g><path d="M226 16 a10 10 0 1 0 9 16 a8 8 0 1 1 -9 -16Z" fill="#FFF3B0"/>` + `<rect y="${fl}" width="${W}" height="14" fill="#140E2C"/>`; }
  if (type === 'match') s += `<rect width="${W}" height="${H}" fill="#1B2A4A"/>` + [30, 226].map(x => `<rect x="${x - 2}" y="6" width="4" height="40" fill="#8A96A6"/><rect x="${x - 12}" y="2" width="24" height="10" rx="2" fill="#FFF7D6" filter="url(#glow)"/>`).join('') + `<rect y="46" width="${W}" height="${fl - 46}" fill="#2E8B3E"/>` + Array.from({ length: 8 }, (_, i) => `<rect x="${i * 32}" y="46" width="16" height="${fl - 46}" fill="#3A9A4A"/>`).join('') + `<rect x="96" y="30" width="64" height="30" fill="none" stroke="#fff" stroke-width="2.4"/><path d="M96 30 L104 38 L152 38 L160 30" stroke="#fff" stroke-width="1" fill="none" opacity=".6"/>` + `<rect y="${fl}" width="${W}" height="14" fill="#256E32"/>`;
  if (type === 'winter') s += wall('#E6EEF8', '#C9D8EA') + Array.from({ length: 30 }, (_, i) => `<circle cx="${(i * 47) % W}" cy="${(i * 19) % (fl - 6)}" r="${1.2 + i % 3 * .6}" fill="#fff"/>`).join('') + sign(200, 36, .9) + floor('#F4F1EA', '#DAD4C8');
  if (type === 'friday') s += `<rect width="${W}" height="${H}" fill="#141012"/>` + Array.from({ length: 10 }, (_, i) => `<path d="M${i * 30 - 20} 0 L${i * 30 + 10} ${fl}" stroke="${K.red}" stroke-width="10" opacity=".25"/>`).join('') + `<text x="12" y="22" font-family="Krona" font-size="13" fill="${K.yel}">KAK</text><text x="244" y="22" font-family="Krona" font-size="13" fill="${K.yel}" text-anchor="end">FRIDAY</text>` + checker('#1E1614', K.red);
  return s;
}
function kScene(char, type, o = {}) {
  const W = 256, H = o.h || 112, fl = H - 14, k = o.k || .5;
  let s = `<defs>${FILTERS}</defs>` + sceneBg(type, W, H) + (o.back || '');
  s += place(char, 128 + (o.dx || 0), k, fl) + (o.front ? o.front(fl, k) : '');
  if (o.xp !== undefined) s += xpBar(W, H, o.xp);
  return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
}
const phaseScene = (i, mood = 'happy', o = {}) => kScene(phaseChar(i, mood, o.co || {}), PH[i].bg, o);

const IC = `<svg viewBox="0 0 80 80"><rect width="80" height="80" fill="${K.red}"/><text x="40" y="47" font-family="Krona" font-size="20" fill="#fff" text-anchor="middle">KAK</text></svg>`;
const ORG = (fg = '#FFFFFF', dot = K.org) => `<svg viewBox="0 0 150 40" width="120" height="32" style="display:block"><text x="0" y="17" font-family="Krona" font-size="17" fill="${fg}">KAK</text><text x="0" y="35" font-family="Krona" font-size="10.5" fill="${fg}">SQUAD</text><circle cx="66" cy="32" r="2.6" fill="${dot}"/></svg>`;

/* ---------------- Stampet wrapper (generated from the proposal) ---------------- */
{
  const CFG = {"char": "Kako", "treat": "🍗", "color": "#E8231A", "color2": "#1E1614", "fonts": [{"family": "Krona", "weight": 400, "url": "/brands/kaksquad/fonts/krona400.woff", "fmt": "woff"}], "extraBgs": ["nest", "kitchen", "alley", "counter", "cheese", "fire", "smoke", "factory", "branch", "arena", "ramadan", "summer", "sahran", "match", "winter", "friday"], "bgNames": {}, "defs": "KDEFS", "acc": "KACC", "lines": ["Hi hi!", "Tap me again!", "One more visit and I level up 👀", "Don’t forget about me!", "Wheee!", "Best customer ever.", "I was literally just thinking about you."]};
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

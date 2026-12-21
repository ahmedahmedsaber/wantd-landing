/* Frío · Hapi. Character module for Stampet (window.ST_CHAR), made from the proposal. Demo, not affiliated. */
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


const MSLOGO = (h = 28) => { const c = h > 40, body = c ? '#FFFFFF' : '#4F78AE', face = c ? '#1F2A3C' : '#FFFFFF', word = c ? '#FFFFFF' : '#1F2A3C', n = 14, R = 41, rr = R * Math.sin(Math.PI / n) * 1.04; let d = ''; for (let i = 0; i <= n; i++) { const a = i * 2 * Math.PI / n - Math.PI / 2, x = (50 + R * Math.cos(a)).toFixed(2), y = (50 + R * Math.sin(a)).toFixed(2); d += i ? `A${rr.toFixed(2)} ${rr.toFixed(2)} 0 0 1 ${x} ${y}` : `M${x} ${y}`; }
return `<span style="display:flex;align-items:center;gap:${h * .14}px;flex:none"><svg viewBox="0 0 100 100" width="${h}" height="${h}" style="display:block;flex:none"><path d="${d}" fill="${body}"/><ellipse cx="38.5" cy="46.5" rx="4.8" ry="6.4" fill="${face}"/><ellipse cx="61.5" cy="46.5" rx="4.8" ry="6.4" fill="${face}"/><circle cx="40.2" cy="43.8" r="1.7" fill="${body}"/><circle cx="63.2" cy="43.8" r="1.7" fill="${body}"/><path d="M42 59.6Q50 68.6 58 59.6" fill="none" stroke="${face}" stroke-width="3.2" stroke-linecap="round"/>${c ? '<ellipse cx="29.5" cy="57" rx="4.4" ry="2.8" fill="#F2A9B4"/><ellipse cx="70.5" cy="57" rx="4.4" ry="2.8" fill="#F2A9B4"/>' : ''}</svg><span style="font:800 ${h * .62}px/1 'Baloo 2';letter-spacing:-.02em;color:${word};text-transform:none;padding-top:${h * .05}px">stampet</span></span>`; };
/* =====================================================================
   FRÍO · Hapi the hippo · Wallet Pet proposal
   ===================================================================== */
document.body.className = 'fr';
const INK = '#1F2A3C';
const F = { blue: '#82A7D3', blueD: '#4F78AE', blueL: '#C9D9EE', blueXL: '#E6EEF8', card: '#5F87BD', cream: '#F7F3EC', paper: '#FFFDF8', brick: '#B5523B', brickD: '#8E3B29', wood: '#C98B4E', woodD: '#9A6532', coffee: '#6B4226', coffeeL: '#A8774F', latte: '#D9B38C', matcha: '#8DB255', matchaD: '#5E8A34', biscoff: '#C77A3A', pink: '#E9A7B4', pinkD: '#C9727F', grey: '#A9A7A1', greyD: '#6E6C66', gold: '#E8B93B', goldD: '#B88A16', faience: '#2E8BB8', faienceD: '#164E73', lilac: '#D6B4D0', night: '#1B2438', green: '#6E9F4A', sea: '#3E93C9', sand: '#F2DFB4', red: '#D9503F' };
const SENDER = 'Stampet';
const place = (g, x, k, fl) => `<g transform="translate(${x - 100 * k} ${fl + 3 - 192 * k}) scale(${k})">${g}</g>`;
const scG = (s, sc) => `<g transform="translate(100 192) scale(${sc}) translate(-100 -192)">${s}</g>`;
let INKC = INK;
const st = (w = 3) => INKC === 'none' ? '' : `stroke="${INKC}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const LN = () => INKC === 'none' ? 'none' : INKC;
const mix = (hex, t, w = '#ffffff') => { const a = [1, 3, 5].map(i => parseInt(hex.substr(i, 2), 16)), b = [1, 3, 5].map(i => parseInt(w.substr(i, 2), 16)); return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * t).toString(16).padStart(2, '0')).join(''); };

const FDEFS = `<svg width="0" height="0" style="position:absolute"><defs>
<filter id="kclay" x="-25%" y="-25%" width="150%" height="150%"><feGaussianBlur in="SourceAlpha" stdDeviation="5" result="b"/><feSpecularLighting in="b" surfaceScale="6" specularConstant=".9" specularExponent="22" lighting-color="#fff" result="sp"><fePointLight x="40" y="-40" z="170"/></feSpecularLighting><feComposite in="sp" in2="SourceAlpha" operator="in" result="sp2"/><feDiffuseLighting in="b" surfaceScale="5" diffuseConstant="1.15" lighting-color="#fff" result="df"><feDistantLight azimuth="225" elevation="50"/></feDiffuseLighting><feComposite in="SourceGraphic" in2="df" operator="arithmetic" k1="1" k2="0" k3="0" k4="0" result="lit"/><feComposite in="lit" in2="sp2" operator="arithmetic" k1="0" k2="1" k3=".5" k4="0" result="out"/><feComposite in="out" in2="SourceAlpha" operator="in"/></filter>
<filter id="fneon" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<pattern id="fdotsW" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="11" cy="11" r="2" fill="#fff" opacity=".22"/></pattern>
<pattern id="ftile" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#F4EBDD"/><rect width="20" height="20" fill="#EAD9C2"/><rect x="20" y="20" width="20" height="20" fill="#EAD9C2"/><circle cx="20" cy="20" r="7" fill="${F.blue}"/><circle cx="20" cy="20" r="3" fill="#F4EBDD"/><path d="M0 0 L8 0 L0 8Z M40 0 L32 0 L40 8Z M0 40 L8 40 L0 32Z M40 40 L32 40 L40 32Z" fill="${F.brick}"/></pattern>
</defs></svg>`;

/* ---------------- bits ---------------- */
const spark = (x, y, r, c = F.gold) => `<path d="M${x} ${y - r} L${x + r * .25} ${y - r * .25} L${x + r} ${y} L${x + r * .25} ${y + r * .25} L${x} ${y + r} L${x - r * .25} ${y + r * .25} L${x - r} ${y} L${x - r * .25} ${y - r * .25}Z" fill="${c}" ${st(1.2)}/>`;
const hrt = (x, y, r, c = F.pink) => `<path d="M${x} ${y + r * .9} C${x - r * 1.6} ${y - r * .2} ${x - r * .8} ${y - r * 1.4} ${x} ${y - r * .45} C${x + r * .8} ${y - r * 1.4} ${x + r * 1.6} ${y - r * .2} ${x} ${y + r * .9}Z" fill="${c}" ${st(1.2)}/>`;
const steam = (x, y, c = '#fff') => `<path d="M${x} ${y} q-6 -8 0 -16 q6 -8 0 -16" stroke="${c}" stroke-width="3.2" fill="none" stroke-linecap="round" opacity=".9"/>`;
const oT = (x, y, size, c = INK, t = 'FRÍO', anchor = 'middle', extra = '') => `<text x="${x}" y="${y}" font-family="Oswald" font-weight="500" font-size="${size}" fill="${c}" text-anchor="${anchor}" letter-spacing="${size * .02}" ${extra}>${t}</text>`;
const sT = (x, y, size, c = INK, t = 'Love People', anchor = 'middle', extra = '') => `<text x="${x}" y="${y}" font-family="Caveat" font-weight="600" font-size="${size}" fill="${c}" text-anchor="${anchor}" ${extra}>${t}</text>`;
const serif = (x, y, size, c = INK, t = 'FRÍO', anchor = 'middle', extra = '') => `<text x="${x}" y="${y}" font-family="Bodoni" font-weight="500" font-size="${size}" fill="${c}" text-anchor="${anchor}" letter-spacing="${size * .12}" ${extra}>${t}</text>`;
/* the lying hippo from the posts */
const hippoMark = (x, y, w = 40, c = '#fff') => `<g transform="translate(${x - w / 2} ${y - w * .2}) scale(${w / 60})"><path d="M2 20 Q0 12 8 10 Q10 6 13 6 L14 2 Q16 1 17 4 L19 3 Q21 3 21 7 Q30 4 42 7 Q54 9 58 16 Q60 21 54 22 L6 23 Q2 23 2 20Z" fill="${c}"/></g>`;

/* cups and props */
const hotCup = (x, y, k = 1, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${k})"><path d="M-13 -16 L13 -16 L10 18 Q0 21 -10 18Z" fill="#fff" ${st(2.2)}/><rect x="-15" y="-21" width="30" height="7" rx="2.5" fill="#fff" ${st(2)}/>${oT(0, 6, 10, F.blue)}</g>`;
const icedCup = (x, y, k = 1, c = F.latte, top = null, rot = 0, label = true) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${k})"><path d="M8 -26 L16 -44" stroke="${F.blueD}" stroke-width="4" stroke-linecap="round"/><path d="M-14 -22 L14 -22 L11 20 Q0 23 -11 20Z" fill="${c}" ${st(2.2)}/><path d="M-12 -12 L12 -12" stroke="#fff" stroke-width="2" opacity=".5"/>${[[-6, -4], [4, 2], [-3, 10]].map(([a, b]) => `<rect x="${a}" y="${b}" width="6" height="6" rx="1.5" fill="#fff" opacity=".55"/>`).join('')}${top ? top : ''}<ellipse cx="0" cy="-22" rx="15" ry="3" fill="#fff" opacity=".6" ${st(1.6)}/>${label ? sT(0, 6, 9, '#fff', 'Love People') : ''}</g>`;
const crumble = `<path d="M-13 -22 Q-8 -30 -2 -25 Q3 -32 8 -25 Q13 -29 14 -22Z" fill="${F.biscoff}" ${st(1.6)}/>`;
const KIT = {
  kettle: `<g transform="translate(170 120)"><path d="M-12 -2 Q-14 -20 0 -20 Q14 -20 12 -2 L14 16 L-14 16Z" fill="#2E2E33" ${st(2.2)}/><path d="M12 6 Q28 4 30 -16 L34 -20" stroke="#2E2E33" stroke-width="4" fill="none" stroke-linecap="round"/><rect x="-4" y="-25" width="8" height="5" rx="2" fill="#555"/><path d="M-12 -12 Q-26 -6 -14 8" stroke="#2E2E33" stroke-width="4" fill="none"/>${steam(32, -24, '#C9D3DE')}</g>`,
  latte: icedCup(170, 116, 1.05),
  matcha: icedCup(170, 116, 1.05, F.matcha, crumble),
  croissant: `<g transform="translate(170 126) rotate(-12)"><path d="M-22 6 Q-20 -14 0 -16 Q20 -14 22 6 Q12 -2 0 0 Q-12 -2 -22 6Z" fill="${F.wood}" ${st(2.2)}/><path d="M-8 -14 L-4 -1 M8 -14 L4 -1 M-16 -6 L-10 2 M16 -6 L10 2" stroke="${F.woodD}" stroke-width="2"/></g>`,
  book: `<g transform="translate(168 128) rotate(-8)"><rect x="-16" y="-20" width="32" height="40" rx="2" fill="${F.brick}" ${st(2.2)}/><rect x="-11" y="-12" width="22" height="8" fill="#F4EBDD"/><path d="M-16 16 L16 16" stroke="#F4EBDD" stroke-width="3"/></g>`,
  portafilter: `<g transform="translate(166 122) rotate(-20)"><rect x="-4" y="6" width="8" height="30" rx="3" fill="#2E2E33" ${st(1.8)}/><path d="M-16 -6 L16 -6 L12 8 L-12 8Z" fill="#C9D3DE" ${st(2.2)}/><ellipse cx="0" cy="-6" rx="16" ry="4" fill="${F.coffee}" ${st(1.6)}/></g>`,
  trophy: `<g transform="translate(170 116)"><path d="M-14 -20 L14 -20 L11 6 L-11 6Z" fill="${F.gold}" ${st(2.2)}/><path d="M-18 -16 Q-26 -8 -14 -2 M18 -16 Q26 -8 14 -2" stroke="${INK}" stroke-width="2.2" fill="none"/><rect x="-6" y="6" width="12" height="8" fill="${F.goldD}" ${st(1.8)}/><rect x="-12" y="14" width="24" height="6" rx="2" fill="${F.goldD}" ${st(1.8)}/>${hippoMark(0, -8, 18, '#fff')}</g>`,
  hot: hotCup(170, 122, 1.1),
  sahlab: `<g transform="translate(170 122) scale(1.1)"><path d="M-13 -16 L13 -16 L10 18 Q0 21 -10 18Z" fill="#fff" ${st(2.2)}/><path d="M-13 -16 Q-8 -24 -2 -19 Q3 -26 8 -19 Q13 -23 13 -16Z" fill="${F.biscoff}" ${st(1.6)}/>${oT(0, 6, 10, F.blue)}${steam(-4, -24, '#C9D3DE')}</g>`,
  fanous: `<g transform="translate(172 120)"><path d="M0 -26 L0 -18" stroke="${INK}" stroke-width="2.2"/><path d="M-10 -18 L10 -18 L13 -8 L9 12 L-9 12 L-13 -8Z" fill="${F.gold}" ${st(2.2)}/><path d="M-6 -10 L6 -10 L5 6 L-5 6Z" fill="#FFF3B0"/></g>`,
  heart: `<g transform="translate(170 118)">${hrt(0, 0, 13, F.pink)}</g>`,
  gift: `<g transform="translate(170 124)"><rect x="-15" y="-12" width="30" height="26" rx="3" fill="${F.red}" ${st(2.2)}/><rect x="-17" y="-18" width="34" height="8" rx="2" fill="${F.red}" ${st(2)}/><path d="M0 -18 L0 14" stroke="${F.gold}" stroke-width="5"/><path d="M0 -18 Q-12 -30 -10 -20 M0 -18 Q12 -30 10 -20" stroke="${F.gold}" stroke-width="3" fill="none"/></g>`
};
const KACC = {
  chef: () => `<path d="M70 58 Q60 34 78 32 Q82 16 100 20 Q118 16 122 32 Q140 34 130 58Z" fill="#fff" ${st(2.4)}/><rect x="70" y="52" width="60" height="12" rx="4" fill="#fff" ${st(2.4)}/>`,
  glasses: () => `<g><circle cx="86" cy="80" r="11" fill="#fff" fill-opacity=".25" stroke="${INK}" stroke-width="2.6"/><circle cx="114" cy="80" r="11" fill="#fff" fill-opacity=".25" stroke="${INK}" stroke-width="2.6"/><path d="M97 80 L103 80" stroke="${INK}" stroke-width="2.6"/></g>`,
  sunhat: () => `<ellipse cx="100" cy="56" rx="58" ry="10" fill="${F.sand}" ${st(2.4)}/><path d="M72 54 Q72 28 100 28 Q128 28 128 54Z" fill="${F.sand}" ${st(2.4)}/><path d="M73 48 L127 48" stroke="${F.blue}" stroke-width="6"/>`,
  shades: () => `<g transform="translate(100 80)"><path d="M-30 -8 L-4 -8 L-6 6 Q-18 10 -28 4Z" fill="#141414" ${st(2.2)}/><path d="M30 -8 L4 -8 L6 6 Q18 10 28 4Z" fill="#141414" ${st(2.2)}/><path d="M-4 -6 L4 -6" stroke="${INK}" stroke-width="2.6"/></g>`,
  crown: () => `<path d="M78 50 L80 22 L91 36 L100 16 L109 36 L120 22 L122 50Z" fill="${F.gold}" ${st(2.4)}/>${[[90, 44, F.blue], [100, 40, F.pink], [110, 44, F.blue]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="3.2" fill="${c}" ${st(1.2)}/>`).join('')}`,
  beanie: (c = F.blueD) => `<path d="M64 62 Q64 26 100 26 Q136 26 136 62Z" fill="${c}" ${st(2.6)}/><rect x="60" y="54" width="80" height="13" rx="5" fill="${mix(c, .3, '#000000')}" ${st(2.4)}/><circle cx="100" cy="24" r="9" fill="#fff" ${st(2.2)}/>`,
  santa: () => `<path d="M64 60 Q70 22 104 22 Q126 22 140 44 L134 50 Q122 34 108 36 Q128 46 136 60Z" fill="${F.red}" ${st(2.4)}/><rect x="60" y="54" width="80" height="13" rx="6" fill="#fff" ${st(2.4)}/><circle cx="140" cy="46" r="8" fill="#fff" ${st(2)}/>`,
  scarf: (c = F.red) => `<path d="M54 128 Q100 142 146 128 L146 140 Q100 154 54 140Z" fill="${c}" ${st(2.4)}/><path d="M122 140 L128 166 L114 166 L110 142" fill="${c}" ${st(2.4)}/><path d="M64 135 L136 135" stroke="#fff" stroke-width="2.2" stroke-dasharray="6 6"/>`,
  bow: () => `<g transform="translate(132 50) rotate(20)"><path d="M0 0 L-14 -10 L-14 10Z M0 0 L14 -10 L14 10Z" fill="${F.pinkD}" ${st(2.2)}/><circle r="4.4" fill="${F.pinkD}" ${st(1.8)}/></g>`,
  cap: (c = F.blueD) => `<path d="M66 58 Q68 30 100 30 Q132 30 134 58Z" fill="${c}" ${st(2.4)}/><path d="M66 56 L42 52 Q46 44 68 48" fill="${c}" ${st(2.2)}/>`,
  bib: () => `<path d="M76 132 Q100 146 124 132 L120 158 Q100 168 80 158Z" fill="#fff" ${st(2.2)}/>${hrt(100, 148, 5, F.pink)}`,
  headband: () => `<path d="M64 66 Q100 44 136 66" stroke="${F.matcha}" stroke-width="7" fill="none"/><path d="M64 66 Q100 44 136 66" stroke="${INK}" stroke-width="1.4" fill="none"/>`,
  headphones: () => `<path d="M60 96 Q56 40 100 38 Q144 40 140 96" stroke="#3A3A44" stroke-width="6" fill="none"/><rect x="50" y="82" width="16" height="26" rx="7" fill="${F.blue}" ${st(2.2)}/><rect x="134" y="82" width="16" height="26" rx="7" fill="${F.blue}" ${st(2.2)}/>`,
  party: () => `<path d="M100 6 L86 46 L114 46Z" fill="${F.pink}" ${st(2.2)}/><path d="M92 32 L108 32 M95 20 L105 20" stroke="${F.gold}" stroke-width="3"/><circle cx="100" cy="6" r="5" fill="${F.gold}" ${st(1.4)}/>`
};

/* ---------------- Hapi ---------------- */
function hFace(mood, B, o = {}) {
  let s = '';
  const nos = mix(B, .45, '#000000');
  s += `<ellipse cx="90" cy="104" rx="3.4" ry="4.4" fill="${nos}"/><ellipse cx="110" cy="104" rx="3.4" ry="4.4" fill="${nos}"/>`;
  if (mood !== 'sad') s += `<ellipse cx="66" cy="118" rx="7.5" ry="4.2" fill="${F.pinkD}" opacity="${mood === 'sleepy' ? .3 : .55}"/><ellipse cx="134" cy="118" rx="7.5" ry="4.2" fill="${F.pinkD}" opacity="${mood === 'sleepy' ? .3 : .55}"/>`;
  const eye = x => `<ellipse cx="${x}" cy="80" rx="5" ry="6.2" fill="${INK}"/><circle cx="${x + 1.8}" cy="77.6" r="1.9" fill="#fff"/>`;
  if (mood === 'sleepy') s += `<path d="M80 81 Q86 86 92 81 M108 81 Q114 86 120 81" stroke="${INK}" stroke-width="2.8" fill="none" stroke-linecap="round"/><ellipse cx="100" cy="128" rx="4" ry="5" fill="${INK}"/>`;
  else if (mood === 'okay') s += eye(86) + eye(114) + `<path d="M79 79 L93 79 M107 79 L121 79" stroke="${B}" stroke-width="7"/><path d="M79 80 L93 80 M107 80 L121 80" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/><path d="M91 127 L109 127" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>`;
  else {
    s += eye(86) + eye(114);
    if (o.lashes) s += `<path d="M80 75 l-4 -3 M82 73 l-2 -4 M120 75 l4 -3 M118 73 l2 -4" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>`;
    if (mood === 'thriving') s += `<path d="M82 121 L118 121 Q115 140 100 140 Q85 140 82 121Z" fill="${INK}"/><rect x="88" y="121" width="6" height="6" rx="1" fill="#fff"/><rect x="106" y="121" width="6" height="6" rx="1" fill="#fff"/><ellipse cx="100" cy="135" rx="8" ry="3.6" fill="#F0606E"/>`;
    else if (mood === 'happy') s += `<path d="M84 123 Q100 136 116 123" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/><rect x="95" y="128" width="5" height="4" rx="1" fill="#fff" opacity="0"/>`;
    else if (mood === 'sad') s += `<path d="M86 134 Q100 124 114 134" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M76 70 L92 74 M124 70 L108 74" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/><path d="M80 88 q-2 6 0 9 q2 -3 0 -9Z" fill="#8EC5F0"/>`;
  }
  return s;
}
function hHead(B, mood, o = {}) {
  const M = o.muzzle || mix(B, .38);
  let s = `<circle cx="72" cy="58" r="10" fill="${B}" ${st(2.6)}/><circle cx="128" cy="58" r="10" fill="${B}" ${st(2.6)}/><circle cx="72" cy="58" r="4.6" fill="${F.pink}"/><circle cx="128" cy="58" r="4.6" fill="${F.pink}"/>`;
  s += `<ellipse cx="100" cy="84" rx="36" ry="32" fill="${B}" ${st()}/><ellipse cx="100" cy="114" rx="44" ry="27" fill="${M}" ${st()}/>`;
  s += `<path d="M80 62 Q90 56 100 56" stroke="#fff" stroke-width="3.2" opacity=".45" fill="none" stroke-linecap="round"/>`;
  return s + hFace(mood, B, o);
}
const harm = (x1, y1, x2, y2, c) => `${INKC === 'none' ? '' : `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="${INKC}" stroke-width="18" stroke-linecap="round"/>`}<path d="M${x1} ${y1} L${x2} ${y2}" stroke="${c}" stroke-width="12.5" stroke-linecap="round"/>`;
function hippo(p, mood = 'happy', o = {}) {
  const prev = INKC; if (o.flat) INKC = 'none'; else if (o.ink) INKC = o.ink;
  const sc = o.sc ?? [.56, .66, .8, .88, .94, 1, 1, 1, 1.02, 1.06][p - 1];
  const sad = mood === 'sad', thr = mood === 'thriving' && !o.quiet, pure = o.pure;
  const B = o.body || (sad ? '#AEBFD6' : F.blue);
  let s = '';
  if (!o.noShadow) s += `<ellipse cx="100" cy="191" rx="52" ry="6.5" fill="#000" opacity=".12"/>`;
  if (thr) s += steam(60, 44, F.blueD) + steam(140, 38, F.blueD);
  if (p === 1) { // a hippo in a coffee bean
    s += `<g transform="translate(100 112) scale(.7) translate(-100 -95)">${hHead(B, mood, o)}</g>`;
    s += `<path d="M52 124 Q46 190 100 190 Q154 190 148 124 L136 134 L124 122 L112 134 L100 122 L88 134 L76 122 L64 134Z" fill="${F.coffee}" ${st()}/><path d="M102 136 Q90 160 102 186" stroke="${mix(F.coffee, .4, '#000000')}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M64 150 Q66 170 80 180" stroke="#fff" stroke-width="3" opacity=".3" fill="none" stroke-linecap="round"/>`;
  } else if (p === 2) { // in an espresso cup
    s += `<ellipse cx="100" cy="188" rx="64" ry="7" fill="#fff" ${st(2.4)}/>`;
    s += `<g transform="translate(100 96) scale(.86) translate(-100 -92)">${hHead(B, mood, o)}</g>`;
    s += `<path d="M146 146 Q170 146 166 162 Q162 176 142 170" stroke="${INK}" stroke-width="9" fill="none"/><path d="M146 146 Q170 146 166 162 Q162 176 142 170" stroke="#fff" stroke-width="5" fill="none"/>`;
    s += `<path d="M48 132 L152 132 L144 176 Q140 186 100 186 Q60 186 56 176Z" fill="#fff" ${st()}/><path d="M50 142 L150 142" stroke="${F.blue}" stroke-width="5"/>${oT(100, 172, 20, F.blue)}`;
    s += `<circle cx="66" cy="134" r="8" fill="${B}" ${st(2.4)}/><circle cx="134" cy="134" r="8" fill="${B}" ${st(2.4)}/>`;
  } else {
    if (!pure && p === 10) s += `<path d="M58 120 Q34 156 40 188 L160 188 Q166 156 142 120Z" fill="${F.blueD}" ${st(2.6)}/>${[[52, 160], [148, 156], [48, 180], [152, 178]].map(([x, y]) => spark(x, y, 4.5, '#fff')).join('')}`;
    s += `<ellipse cx="80" cy="185" rx="15" ry="8" fill="${B}" ${st(2.6)}/><ellipse cx="120" cy="185" rx="15" ry="8" fill="${B}" ${st(2.6)}/>${[72, 80, 88, 112, 120, 128].map(x => `<circle cx="${x}" cy="189" r="2" fill="#fff" opacity=".7"/>`).join('')}`;
    s += `<ellipse cx="100" cy="152" rx="48" ry="36" fill="${B}" ${st()}/><ellipse cx="100" cy="160" rx="30" ry="21" fill="${mix(B, .38)}" opacity=".85"/>`;
    if (!pure && p === 9) s += `<path d="M66 126 L134 126 L138 182 Q100 190 62 182Z" fill="${F.grey}" ${st(2.4)}/><path d="M66 126 L56 112 M134 126 L144 112" stroke="${F.greyD}" stroke-width="3"/>${oT(100, 162, 14, '#fff')}`;
    if (!pure && p === 10) s += `<path d="M60 128 L142 178 L136 186 L56 138Z" fill="#fff" ${st(2)}/>${sT(100, 158, 10, F.blueD, 'Love People', 'middle', 'transform="rotate(31 100 158)"')}`;
    if (!pure && p === 8) s += `<ellipse cx="100" cy="160" rx="58" ry="17" fill="#fff" ${st(2.6)}/>${[-1, 1].map(d => `<path d="M${100 + d * 30} 145 Q${100 + d * 36} 160 ${100 + d * 30} 176" stroke="${F.red}" stroke-width="9" fill="none"/>`).join('')}<ellipse cx="100" cy="156" rx="40" ry="8" fill="${mix(B, .38)}" opacity=".5"/>`;
    if (o.acc && o.acc.includes('scarf')) s += KACC.scarf();
    if (o.acc && o.acc.includes('bib')) s += KACC.bib();
    const holding = o.hold || (!pure && [3, 4, 5, 6, 7, 9, 10].includes(p));
    const up = mood === 'thriving' && !holding;
    if (!o.noArms) s += up ? harm(60, 138, 40, 112, B) + harm(140, 138, 160, 112, B) : harm(60, 140, 46, 166, B) + (holding ? harm(140, 140, 158, 128, B) : harm(140, 140, 154, 166, B));
    s += hHead(B, mood, o);
    if (!pure) {
      if (p === 3) s += KIT.kettle;
      if (p === 4) s += KIT.latte;
      if (p === 5) s += KACC.headband() + KIT.matcha;
      if (p === 6) s += KACC.chef() + KIT.croissant;
      if (p === 7) s += KACC.glasses() + KIT.book;
      if (p === 8) s += KACC.sunhat() + KACC.shades();
      if (p === 9) s += KIT.portafilter;
      if (p === 10) s += KACC.crown() + KIT.trophy;
    }
    if (o.hold && KIT[o.hold]) s += KIT[o.hold];
    if (o.acc) o.acc.forEach(a => { if (a !== 'scarf' && a !== 'bib') s += KACC[a] ? KACC[a]() : ''; });
  }
  if (mood === 'sleepy' && !o.quiet) s += sT(150, 60, 26, F.blueD, 'z') + sT(164, 44, 20, F.blueD, 'z');
  if (sad && !o.quiet) s += `<g transform="translate(150 30)"><path d="M-22 6 Q-26 -8 -12 -8 Q-8 -20 6 -14 Q20 -16 20 -2 Q28 4 18 10Z" fill="#9AA6B8" ${st(1.8)}/>${[-12, 0, 12].map(x => `<path d="M${x} 16 l-3 8" stroke="#8EC5F0" stroke-width="2.6" stroke-linecap="round"/>`).join('')}</g>`;
  if (thr) s += spark(30, 76, 7) + spark(172, 66, 6, F.pink);
  INKC = prev;
  return scG(s, sc);
}
const headOnly = () => `<g>${hHead(F.blue, 'happy')}</g>`;
const HEAD_VB = '44 36 112 112';

/* ---------------- family, squad, pets ---------------- */
const mocha = (mood = 'happy', sc = .92) => hippo(3, mood, { pure: true, body: F.lilac, lashes: true, acc: ['bow'], sc, quiet: true, hold: 'latte' });
const bibi = (mood = 'happy', sc = .52) => hippo(3, mood, { pure: true, body: '#9FC3E0', acc: ['bib'], sc, quiet: true });
const cortie = (mood = 'happy', sc = .58) => hippo(3, mood, { pure: true, body: '#B8A6D6', acc: ['cap'], sc, quiet: true });
function sface(cx, cy, mood = 'happy', k = 1) {
  const ex = 11 * k; let s = `<ellipse cx="${cx - ex - 6 * k}" cy="${cy + 8 * k}" rx="${5 * k}" ry="${3 * k}" fill="${F.pinkD}" opacity=".5"/><ellipse cx="${cx + ex + 6 * k}" cy="${cy + 8 * k}" rx="${5 * k}" ry="${3 * k}" fill="${F.pinkD}" opacity=".5"/>`;
  if (mood === 'sleepy') return s + `<path d="M${cx - ex - 5 * k} ${cy} Q${cx - ex} ${cy + 4 * k} ${cx - ex + 5 * k} ${cy} M${cx + ex - 5 * k} ${cy} Q${cx + ex} ${cy + 4 * k} ${cx + ex + 5 * k} ${cy}" stroke="${INK}" stroke-width="${2.6 * k}" fill="none" stroke-linecap="round"/>`;
  s += `<ellipse cx="${cx - ex}" cy="${cy}" rx="${4 * k}" ry="${5 * k}" fill="${INK}"/><ellipse cx="${cx + ex}" cy="${cy}" rx="${4 * k}" ry="${5 * k}" fill="${INK}"/><circle cx="${cx - ex + 1.4 * k}" cy="${cy - 2 * k}" r="${1.4 * k}" fill="#fff"/><circle cx="${cx + ex + 1.4 * k}" cy="${cy - 2 * k}" r="${1.4 * k}" fill="#fff"/>`;
  if (mood === 'thriving') s += `<path d="M${cx - 8 * k} ${cy + 7 * k} L${cx + 8 * k} ${cy + 7 * k} Q${cx + 7 * k} ${cy + 18 * k} ${cx} ${cy + 18 * k} Q${cx - 7 * k} ${cy + 18 * k} ${cx - 8 * k} ${cy + 7 * k}Z" fill="${INK}"/>`;
  else s += `<path d="M${cx - 6 * k} ${cy + 8 * k} Q${cx} ${cy + 15 * k} ${cx + 6 * k} ${cy + 8 * k}" stroke="${INK}" stroke-width="${2.6 * k}" fill="none" stroke-linecap="round"/>`;
  return s;
}
const legsS = (xl, xr, y) => [xl, xr].map(x => `<path d="M${x} ${y - 12} L${x} ${y - 2}" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><ellipse cx="${x + 2}" cy="${y}" rx="8" ry="4.4" fill="${F.blueD}" ${st(1.8)}/>`).join('');
const armsS = (y, xl = 56, xr = 144) => `<path d="M${xl} ${y} Q${xl - 14} ${y + 4} ${xl - 16} ${y + 18}" stroke="${INK}" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M${xr} ${y} Q${xr + 14} ${y + 4} ${xr + 16} ${y + 18}" stroke="${INK}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`;
function cookie(mood = 'happy', sc = .85) { return scG(`<ellipse cx="100" cy="190" rx="40" ry="6" fill="#000" opacity=".12"/>${legsS(88, 112, 188)}${armsS(132, 54, 146)}<circle cx="100" cy="128" r="50" fill="#D9A15E" ${st()}/><circle cx="100" cy="128" r="42" fill="#E3B272" opacity=".6"/>${[[72, 100], [124, 104], [130, 150], [76, 156], [104, 88], [100, 166], [64, 130]].map(([x, y]) => `<path d="M${x} ${y} l5 -2 l3 5 l-4 4 l-5 -2Z" fill="${F.coffee}"/>`).join('')}${sface(100, 128, mood, .9)}`, sc); }
function brownie(mood = 'happy', sc = .85) { return scG(`<ellipse cx="100" cy="190" rx="42" ry="6" fill="#000" opacity=".12"/>${legsS(86, 114, 188)}${armsS(136, 58, 142)}<rect x="56" y="88" width="88" height="88" rx="14" fill="#5A3420" ${st()}/><path d="M56 104 Q64 96 72 106 Q82 94 92 106 Q102 94 112 106 Q122 94 132 106 Q140 96 144 104 L144 100 Q144 88 132 88 L68 88 Q56 88 56 100Z" fill="#3E2214"/>${[[66, 92, F.pink], [80, 86, F.gold], [96, 90, F.blue], [112, 86, '#fff'], [128, 92, F.matcha], [138, 88, F.pink]].map(([x, y, c], i) => `<rect x="${x}" y="${y}" width="7" height="3" rx="1.5" fill="${c}" transform="rotate(${i * 37} ${x} ${y})"/>`).join('')}<ellipse cx="118" cy="84" rx="8" ry="6" fill="#fff" ${st(1.6)}/>${sface(100, 134, mood, .9).replaceAll(INK, '#fff')}`, sc); }
function parfait(mood = 'happy', sc = .85) { return scG(`<ellipse cx="100" cy="190" rx="38" ry="6" fill="#000" opacity=".12"/>${legsS(88, 112, 188)}${armsS(130, 62, 138)}<path d="M62 84 L138 84 L130 178 Q100 184 70 178Z" fill="#FFFDF8" ${st()}/><path d="M66 120 L134 120 L133 134 L67 134Z" fill="${F.pink}" opacity=".85"/><path d="M68 150 L132 150 L131 160 L69 160Z" fill="${F.biscoff}" opacity=".85"/>${[[80, 78, F.red], [96, 74, '#5A3D8A'], [112, 78, F.red], [124, 76, F.matcha]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="7" fill="${c}" ${st(1.6)}/>`).join('')}${sface(100, 104, mood, .85)}`, sc); }
function sahlabC(mood = 'happy', sc = .85) { return scG(`<ellipse cx="100" cy="190" rx="40" ry="6" fill="#000" opacity=".12"/>${legsS(88, 112, 188)}${armsS(126, 60, 140)}${steam(86, 54, '#C9D3DE')}${steam(114, 48, '#C9D3DE')}<path d="M60 84 L140 84 L130 180 Q100 186 70 180Z" fill="#fff" ${st()}/><path d="M60 84 Q72 70 84 80 Q94 66 106 78 Q118 66 128 78 Q138 72 140 84Z" fill="${F.biscoff}" ${st(2)}/>${oT(100, 166, 18, F.blue)}${sface(100, 116, mood, .85)}`, sc); }
function timsah(o = {}) { const c = '#6E9F4A'; return scG(`<ellipse cx="100" cy="190" rx="54" ry="6" fill="#000" opacity=".12"/><path d="M60 170 Q30 176 22 160 Q40 166 58 156Z" fill="${c}" ${st(2.4)}/><ellipse cx="100" cy="158" rx="40" ry="28" fill="${c}" ${st()}/><ellipse cx="100" cy="166" rx="24" ry="16" fill="#C9DDA0"/><ellipse cx="80" cy="186" rx="12" ry="6" fill="${c}" ${st(2.2)}/><ellipse cx="120" cy="186" rx="12" ry="6" fill="${c}" ${st(2.2)}/><path d="M64 120 Q60 92 100 92 Q140 92 136 120 L170 124 Q182 128 176 138 L100 142 Q64 140 64 120Z" fill="${c}" ${st()}/><path d="M104 138 L170 134" stroke="${INK}" stroke-width="2.4"/>${[118, 130, 142, 154].map(x => `<path d="M${x} 134 l3 -5 l3 5" fill="#fff" stroke="${INK}" stroke-width="1"/>`).join('')}<circle cx="86" cy="96" r="11" fill="${c}" ${st(2.2)}/><circle cx="112" cy="96" r="11" fill="${c}" ${st(2.2)}/><circle cx="86" cy="96" r="6" fill="#fff"/><circle cx="112" cy="96" r="6" fill="#fff"/><circle cx="87" cy="97" r="3.4" fill="${INK}"/><circle cx="113" cy="97" r="3.4" fill="${INK}"/><circle cx="172" cy="127" r="2" fill="${INK}"/>${[84, 100, 116].map(x => `<path d="M${x - 5} 132 l5 -7 l5 7" fill="${mix(c, .3, '#000000')}"/>`).join('')}`, o.sc || 1); }
function crumbs(o = {}) { const c = '#D9A15E'; return scG(`<ellipse cx="100" cy="190" rx="44" ry="6" fill="#000" opacity=".12"/><path d="M140 160 Q168 150 160 128" stroke="${INK}" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M140 160 Q168 150 160 128" stroke="${c}" stroke-width="6.5" fill="none" stroke-linecap="round"/><path d="M64 188 Q58 136 100 132 Q142 136 136 188Z" fill="${c}" ${st()}/><ellipse cx="100" cy="166" rx="20" ry="18" fill="#F3DDBA"/><ellipse cx="100" cy="102" rx="44" ry="38" fill="${c}" ${st()}/><path d="M60 80 Q40 92 48 128 Q62 124 66 100Z M140 80 Q160 92 152 128 Q138 124 134 100Z" fill="${F.coffee}" ${st(2.4)}/><ellipse cx="100" cy="118" rx="20" ry="14" fill="#F3DDBA"/><ellipse cx="100" cy="110" rx="7" ry="5" fill="${INK}"/>${sface(100, 98, o.mood || 'happy', .8).replace(/<path d="M[^"]+Q[^"]+" stroke[^>]+\/>$/, '')}<path d="M94 122 Q100 128 106 122" stroke="${INK}" stroke-width="2.6" fill="none" stroke-linecap="round"/><g transform="translate(150 178)"><rect x="-14" y="-8" width="28" height="16" rx="3" fill="${F.biscoff}" ${st(1.8)}/>${[-8, 0, 8].map(x => `<circle cx="${x}" cy="0" r="1.6" fill="${mix(F.biscoff, .3, '#000000')}"/>`).join('')}</g>`, o.sc || 1); }
function mallow(o = {}) { return scG(`<ellipse cx="100" cy="190" rx="40" ry="6" fill="#000" opacity=".12"/>${legsS(86, 114, 188)}<rect x="56" y="96" width="88" height="84" rx="26" fill="#FFF8F2" ${st()}/><path d="M66 110 Q72 102 84 102" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M56 120 Q100 132 144 120" stroke="#F1DCD0" stroke-width="3" fill="none"/>${sface(100, 140, o.mood || 'happy', .9)}<g transform="translate(152 172)"><path d="M-12 -12 L12 -12 L9 12 L-9 12Z" fill="${F.coffee}" ${st(1.8)}/><path d="M12 -6 Q20 -4 12 6" stroke="${INK}" stroke-width="2" fill="none"/></g>`, o.sc || 1); }
function sobhi(o = {}) { const c = '#A8774F'; return scG(`<ellipse cx="100" cy="190" rx="36" ry="6" fill="#000" opacity=".12"/><path d="M90 178 L86 188 M110 178 L114 188" stroke="${F.wood}" stroke-width="3.4" stroke-linecap="round"/><path d="M146 140 L178 128 L170 150Z" fill="${mix(c, .25, '#000000')}" ${st(2.2)}/><ellipse cx="100" cy="132" rx="48" ry="46" fill="${c}" ${st()}/><ellipse cx="100" cy="148" rx="30" ry="26" fill="#F3DDBA"/><path d="M58 128 Q70 156 98 152" fill="${mix(c, .25, '#000000')}" ${st(2.2)}/><path d="M94 126 L112 132 L94 138Z" fill="${F.gold}" ${st(2)}/>${sface(100, 114, o.mood || 'happy', .82).replace(/<path d="M[^"]*Q[^"]*" stroke[^>]*\/>$/, '')}<g transform="translate(126 182)"><ellipse rx="9" ry="6" fill="${F.coffee}" ${st(1.6)}/><path d="M0 -5 Q-3 0 0 5" stroke="${mix(F.coffee, .4, '#000000')}" stroke-width="1.6" fill="none"/></g>${steam(150, 60, F.gold)}`, o.sc || 1); }
/* alt heroes */
function cuppy(stage = 0, mood = 'happy', sc = .85) {
  let s = `<ellipse cx="100" cy="190" rx="40" ry="6" fill="#000" opacity=".12"/>${legsS(88, 112, 188)}`;
  if (stage === 2) return scG(s + armsS(128, 62, 138) + `<path d="M118 60 L132 26" stroke="${F.blueD}" stroke-width="7" stroke-linecap="round"/><path d="M60 64 L140 64 L132 180 Q100 186 68 180Z" fill="${F.latte}" ${st()}/>${[[76, 96], [112, 110], [88, 150]].map(([a, b]) => `<rect x="${a}" y="${b}" width="12" height="12" rx="3" fill="#fff" opacity=".5"/>`).join('')}${sT(100, 168, 18, '#fff')}${sface(100, 112, mood, .9)}<g transform="translate(0 20)">${KACC.crown()}</g>`, sc);
  s += armsS(128, 62, 138) + `<path d="M60 74 L140 74 L130 180 Q100 186 70 180Z" fill="#fff" ${st()}/>${oT(100, 166, 20, F.blue)}${sface(100, 122, mood, .9)}`;
  if (stage === 1) s += `<rect x="56" y="62" width="88" height="16" rx="6" fill="#fff" ${st(2.6)}/>${steam(90, 52, '#C9D3DE')}${steam(112, 46, '#C9D3DE')}`;
  return scG(s, sc);
}
function beanH(stage = 0, mood = 'happy', sc = .85) {
  const c = ['#B9C98A', F.coffee, F.coffee][stage];
  let s = `<ellipse cx="100" cy="190" rx="38" ry="6" fill="#000" opacity=".12"/>${legsS(88, 112, 188)}${armsS(132, 56, 144)}`;
  if (stage === 2) s += `<ellipse cx="100" cy="184" rx="60" ry="7" fill="#fff" ${st(2.2)}/>`;
  s += `<ellipse cx="100" cy="128" rx="44" ry="54" fill="${c}" ${st()}/><path d="M100 76 Q84 128 100 180" stroke="${mix(c, .35, '#000000')}" stroke-width="4" fill="none"/>${sface(100, 124, mood, .86).replaceAll(INK, stage ? '#FFF3E0' : INK)}`;
  if (stage === 2) s += `<path d="M50 150 L150 150 L142 182 Q100 190 58 182Z" fill="#fff" ${st()}/>${oT(100, 176, 16, F.blue)}`;
  return scG(s, sc);
}
function cubeH(stage = 0, mood = 'happy', sc = .85) {
  let s = `<ellipse cx="100" cy="190" rx="40" ry="6" fill="#000" opacity=".12"/>`;
  if (stage === 1) s += `<path d="M48 70 L152 70 L142 184 Q100 190 58 184Z" fill="${F.latte}" ${st()}/>`;
  if (stage !== 1) s += legsS(88, 112, 188) + armsS(124, 60, 140);
  const y = stage === 1 ? 70 : 82;
  s += `<rect x="58" y="${y}" width="84" height="84" rx="16" fill="#DDEEFB" fill-opacity=".92" ${st()}/><path d="M70 ${y + 14} L86 ${y + 14}" stroke="#fff" stroke-width="5" stroke-linecap="round"/>${sface(100, y + 44, mood, .9)}`;
  if (stage === 1) s += `<path d="M48 120 L152 120 L142 184 Q100 190 58 184Z" fill="${F.latte}" fill-opacity=".92" ${st()}/>${sT(100, 168, 20, '#fff')}`;
  if (stage === 2) s += `<g transform="translate(0 ${y - 52})">${KACC.crown()}</g>`;
  return scG(s, sc);
}
function matchaH(stage = 0, mood = 'happy', sc = .85) {
  let s = `<ellipse cx="100" cy="190" rx="44" ry="6" fill="#000" opacity=".12"/>${legsS(88, 112, 188)}`;
  if (stage === 0) s += `<path d="M44 180 Q60 100 100 96 Q140 100 156 180Z" fill="${F.matcha}" ${st()}/>${sface(100, 146, mood, .86)}`;
  if (stage === 1) s += `${armsS(128, 52, 148)}<path d="M44 110 L156 110 Q154 178 100 180 Q46 178 44 110Z" fill="#E8E1D3" ${st()}/><ellipse cx="100" cy="110" rx="56" ry="10" fill="${F.matcha}" ${st(2.4)}/><path d="M130 90 L142 56" stroke="${F.wood}" stroke-width="5"/>${[120, 126, 132, 138].map(x => `<path d="M${x} 108 Q${x + 8} 92 140 70" stroke="${F.wood}" stroke-width="1.6" fill="none"/>`).join('')}${sface(100, 146, mood, .86)}`;
  if (stage === 2) s += `${armsS(128, 62, 138)}<path d="M118 60 L132 26" stroke="${F.blueD}" stroke-width="7" stroke-linecap="round"/><path d="M60 70 L140 70 L132 180 Q100 186 68 180Z" fill="${F.matcha}" ${st()}/><path d="M60 70 Q72 54 86 64 Q96 50 108 62 Q120 50 130 62 Q140 58 140 70Z" fill="${F.biscoff}" ${st(2)}/>${sT(100, 168, 18, '#fff')}${sface(100, 116, mood, .9)}`;
  return scG(s, sc);
}

/* ---------------- phases ---------------- */
const PH = [
  { n: 'The Bean', t: 'Curled up in a coffee bean', p: 1, bg: 'roastery', tag: 'Among the coffee sacks' },
  { n: 'First Shot', t: 'Sits in an espresso cup', p: 2, bg: 'bar', tag: 'Fresh off the machine' },
  { n: 'Pour Over', t: 'First V60, kettle in hand', p: 3, bg: 'pegboard', tag: 'In front of your pegboard wall' },
  { n: 'Iced Spanish', t: 'Never without an iced latte', p: 4, bg: 'storefront', tag: 'Outside the shop, iced latte in hand' },
  { n: 'Matcha Mood', t: 'Biscoff cinnamon matcha', p: 5, bg: 'studio', tag: 'Blue backdrop, like your product shots' },
  { n: 'Pastry Chef', t: 'Chef hat and a croissant', p: 6, bg: 'pastry', tag: 'Behind the pastry counter' },
  { n: 'Study Date', t: 'Glasses on, book open', p: 7, bg: 'nook', tag: 'In the reading corner' },
  { n: 'Sahel Float', t: 'Swim ring and sunhat', p: 8, bg: 'beach', tag: 'Iced drinks by the sea' },
  { n: 'Head Barista', t: 'Grey apron, portafilter', p: 9, bg: 'brick', tag: 'Running the bar' },
  { n: 'Frío Legend', t: 'Crown, cape, Love People sash', p: 10, bg: 'love', tag: 'Love people, love coffee' }
];
const phaseChar = (i, mood = 'happy', extra = {}) => hippo(PH[i].p, mood, extra);
const MOODN = { thriving: 'Double shot', happy: 'Perky', okay: 'Decaf', sleepy: 'Sleepy', sad: 'Missing you' };
const INC = [1, 2, 2, 2, 3, 3, 4, 4, 5, 6];
const VIS = []; { let v = 0; for (let ph = 0; ph < 10; ph++) for (let l = 0; l < 5; l++) { v += (ph === 0 && l === 0) ? 1 : INC[ph]; VIS.push(v); } }
const REW = { 1: 'Welcome · a free extra shot', 5: 'Free cookie', 10: 'Free V60', 15: 'Free brownie + toppings', 20: 'Free Iced Spanish Latte', 25: 'Free yoghurt parfait', 30: 'Any drink, on us', 35: 'A drink + a sweet', 40: 'A coffee date for two', 45: 'A Frío cup to keep', 50: 'A free coffee every week for a month + your name on the wall' };
const EXTRA = { 13: '🍪 Squad: Cookie', 18: '💜 Mocha appears', 23: '🍫 Squad: Brownie', 28: '💍 The coffee date', 33: '🍓 Squad: Parfait', 36: '🍼 Baby Bibi', 38: '☕ Squad: Sahlab', 41: '🧢 Baby Cortie', 43: '🪑 Table for four', 47: '✨ Faience skin' };
const FILL_EXTRA = ['Sticker', 'New pose', 'Badge', 'Double-XP day', 'Scene item', 'New outfit', 'Secret syrup', 'Skip-the-line'];

/* ---------------- pixel Hapi ---------------- */
const PIX = [
  '..hhh......hhh..',
  '..hPh......hPh..',
  '..hBBhhhhhhBBh..',
  '.hBBBBBBBBBBBBh.',
  '.hBBwkBBBBwkBBh.',
  '.hBBkkBBBBkkBBh.',
  'hBBBBBBBBBBBBBBh',
  'hMMMMMMMMMMMMMMh',
  'hMMMnMMMMMMnMMMh',
  'hMpMMMMMMMMMMpMh',
  'hMMMMmmmmmmMMMMh',
  '.hMMMMMMMMMMMMh.',
  '..hBBBBBBBBBBh..',
  '.hBBBLLLLLLBBBh.',
  'hBBBLLLLLLLLBBBh',
  'hBBBLLLLLLLLBBBh',
  '.hBBBBBBBBBBBBh.',
  '..hhhh....hhhh..'
];
const PPAL = { h: INK, B: F.blue, P: F.pink, w: '#fff', k: INK, M: F.blueL, n: F.blueD, p: F.pinkD, m: INK, L: F.blueXL };
function pixelHapi(px = 9, ox = 28, oy = 24, pal = PPAL) { let s = ''; PIX.forEach((row, y) => [...row].forEach((ch, x) => { if (pal[ch]) s += `<rect x="${ox + x * px}" y="${oy + y * px}" width="${px + .2}" height="${px + .2}" fill="${pal[ch]}"/>`; })); return `<g shape-rendering="crispEdges">${s}</g>`; }

/* ---------------- scenes ---------------- */
function xpBar(W, H, xp) { let s = `<rect x="0" y="${H - 8}" width="${W}" height="8" fill="rgba(31,42,60,.55)"/>`; for (let i = 0; i < 20; i++) s += `<rect x="${3 + i * 12.6}" y="${H - 6}" width="10.4" height="4" rx="2" fill="${i < Math.round(xp * 20) ? '#fff' : 'rgba(255,255,255,.25)'}"/>`; return s; }
function sceneBg(type, W = 256, H = 112) {
  const fl = H - 14; let s = '';
  const wall = (a, b) => { const g = lg([a, b]); return `<defs>${g.def}</defs><rect width="${W}" height="${H}" fill="${g.url}"/>`; };
  const floor = (c, d) => `<rect y="${fl}" width="${W}" height="14" fill="${c}"/>${Array.from({ length: 10 }, (_, i) => `<rect x="${i * 26}" y="${fl}" width="13" height="14" fill="${d}" opacity=".5"/>`).join('')}<path d="M0 ${fl} L${W} ${fl}" stroke="${INK}" stroke-width="1"/>`;
  const tiles = () => `<rect y="${fl}" width="${W}" height="14" fill="url(#ftile)"/><path d="M0 ${fl} L${W} ${fl}" stroke="${INK}" stroke-width="1"/>`;
  const bricks = (c = F.brick) => `<rect width="${W}" height="${fl}" fill="${c}"/>` + Array.from({ length: 9 }, (_, r) => Array.from({ length: 12 }, (_, cc) => `<rect x="${cc * 24 - (r % 2) * 12}" y="${r * 11}" width="22" height="9.4" rx="1" fill="${mix(c, (r * 7 + cc * 3) % 5 * .04)}"/>`).join('')).join('');
  const sign = (x, y, k = 1, bg = '#fff', fg = INK) => `<g transform="translate(${x} ${y}) scale(${k})"><rect x="-34" y="-13" width="68" height="24" rx="2" fill="${bg}" stroke="${INK}" stroke-width="1"/>${serif(0, 4, 13, fg)}</g>`;
  const blueCups = (x, y) => [0, 1, 2].map(i => `<g transform="translate(${x + i * 11} ${y})"><path d="M-4 -8 L4 -8 L3 0 L-3 0Z" fill="${F.blue}" stroke="${INK}" stroke-width=".8"/></g>`).join('');
  if (type === 'roastery') s += bricks() + [[34, fl], [70, fl], [218, fl]].map(([x, y], i) => `<g transform="translate(${x} ${y})"><path d="M-20 0 Q-24 -30 -16 -38 L16 -38 Q24 -30 20 0Z" fill="#CDB58E" stroke="${INK}" stroke-width="1.2"/><path d="M-16 -38 Q0 -44 16 -38" stroke="${INK}" stroke-width="1" fill="none"/>${oT(0, -16, 9, F.coffee)}</g>`).join('') + `<g transform="translate(180 ${fl})"><rect x="-16" y="-40" width="32" height="40" rx="3" fill="#3A3A44" stroke="${INK}"/><circle cx="0" cy="-26" r="10" fill="#C9D3DE" stroke="${INK}"/><path d="M0 -40 L0 -56 L20 -56" stroke="#3A3A44" stroke-width="5" fill="none"/></g>` + floor('#8A6A4A', '#6E5236');
  if (type === 'bar') s += wall('#FBF8F2', '#EFE8DC') + `<rect x="0" y="${fl - 30}" width="${W}" height="30" fill="#fff" stroke="${INK}" stroke-width="1"/><rect x="0" y="${fl - 34}" width="${W}" height="5" fill="${F.wood}" stroke="${INK}" stroke-width=".8"/>` + `<g transform="translate(200 ${fl - 34})"><rect x="-30" y="-40" width="60" height="40" rx="4" fill="#C9D3DE" stroke="${INK}"/><rect x="-24" y="-34" width="48" height="10" rx="2" fill="#fff"/>${[-12, 12].map(x => `<rect x="${x - 4}" y="-20" width="8" height="10" fill="#3A3A44"/>`).join('')}</g>` + blueCups(30, fl - 34) + blueCups(64, fl - 34) + sign(110, 22, .9) + floor('#E9E2D4', '#D9D0C0');
  if (type === 'pegboard') s += `<rect width="${W}" height="${fl}" fill="${F.wood}"/>` + Array.from({ length: 8 }, (_, r) => Array.from({ length: 22 }, (_, c) => `<circle cx="${6 + c * 12}" cy="${6 + r * 12}" r="2.6" fill="#FFF8EE"/>`).join('')).join('') + `<rect x="0" y="${fl - 26}" width="${W}" height="26" fill="#2E2E33" stroke="${INK}"/>` + `<g transform="translate(40 ${fl - 26})"><path d="M-12 -24 L12 -24 L4 -10 L-4 -10Z" fill="#fff" stroke="${INK}" stroke-width="1"/><rect x="-10" y="-10" width="20" height="10" fill="#C9D3DE" stroke="${INK}" stroke-width="1"/></g><g transform="translate(214 ${fl - 26})"><rect x="-10" y="-30" width="20" height="30" rx="3" fill="#3A3A44" stroke="${INK}"/><path d="M-8 -44 L8 -44 L6 -30 L-6 -30Z" fill="#E6EEF8" stroke="${INK}"/></g>` + blueCups(170, fl - 26) + floor('#3A3A44', '#2E2E33');
  if (type === 'storefront') s += `<rect width="${W}" height="${H}" fill="#D9E6F2"/><rect x="18" y="8" width="220" height="${fl - 8}" fill="#fff" stroke="${INK}" stroke-width="1"/>${serif(128, 28, 18, INK, 'FRÍO')}<text x="128" y="38" font-family="Bodoni" font-size="5.5" fill="${INK}" text-anchor="middle" letter-spacing="2">CAFE&amp;PASTRY</text><rect x="30" y="44" width="196" height="${fl - 44}" fill="#BFD3E6" stroke="${INK}" stroke-width="1"/>${[78, 128, 178].map(x => `<path d="M${x} 44 L${x} ${fl}" stroke="${INK}" stroke-width=".8"/>`).join('')}<path d="M40 56 L60 56" stroke="#fff" stroke-width="3" opacity=".7"/>` + [[14, fl], [242, fl]].map(([x, y]) => `<g transform="translate(${x} ${y})"><rect x="-8" y="-12" width="16" height="12" fill="#8A6A4A"/>${[-10, -4, 2, 8].map((d, i) => `<path d="M0 -12 Q${d * 2} -30 ${d * 2.4} -40" stroke="${F.green}" stroke-width="5" fill="none" stroke-linecap="round"/>`).join('')}</g>`).join('') + floor('#C7C1B4', '#B0A999');
  if (type === 'studio') { const g = lg([F.blueL, F.blue]); s += `<defs>${g.def}</defs><rect width="${W}" height="${H}" fill="${g.url}"/><path d="M150 ${fl} L250 ${fl - 30} L256 ${fl} Z" fill="${F.blueD}" opacity=".35"/>` + icedCup(214, fl - 26, 1.1, F.matcha, crumble) + `<rect y="${fl}" width="${W}" height="14" fill="${mix(F.blue, .1, '#000000')}"/>`; }
  if (type === 'pastry') s += bricks() + `<rect x="0" y="${fl - 40}" width="${W}" height="40" fill="#FBF8F2" stroke="${INK}"/><rect x="8" y="${fl - 38}" width="240" height="22" fill="#E6EEF8" fill-opacity=".7" stroke="${INK}" stroke-width=".8"/>` + [[24, '#D9A15E', 'c'], [48, '#5A3420', 'b'], [72, '#D9A15E', 'c'], [184, F.wood, 'k'], [208, '#5A3420', 'b'], [232, F.wood, 'k']].map(([x, c, t]) => t === 'c' ? `<circle cx="${x}" cy="${fl - 24}" r="7" fill="${c}" stroke="${INK}" stroke-width=".8"/>` : t === 'b' ? `<rect x="${x - 8}" y="${fl - 31}" width="16" height="12" rx="2" fill="${c}" stroke="${INK}" stroke-width=".8"/>` : `<path d="M${x - 9} ${fl - 20} Q${x} ${fl - 36} ${x + 9} ${fl - 20} Q${x} ${fl - 26} ${x - 9} ${fl - 20}Z" fill="${c}" stroke="${INK}" stroke-width=".8"/>`).join('') + floor('#8A6A4A', '#6E5236');
  if (type === 'nook') s += bricks() + `<g transform="translate(46 34)"><rect x="-26" y="-22" width="52" height="40" fill="#fff" stroke="${INK}"/><rect x="-22" y="-18" width="44" height="32" fill="#9ED3EE"/><rect x="-22" y="4" width="44" height="10" fill="${F.sand}"/><path d="M-6 8 L-2 -12" stroke="${INK}" stroke-width="1"/><path d="M-16 -8 Q-2 -22 12 -8Z" fill="#fff" stroke="${INK}" stroke-width=".8"/></g><g transform="translate(212 ${fl})"><rect x="-34" y="-50" width="68" height="50" fill="#2B2B30" stroke="${INK}"/><rect x="-30" y="-24" width="60" height="8" fill="#fff"/>${Array.from({ length: 8 }, (_, i) => `<rect x="${-28 + i * 7.4}" y="-24" width="3.4" height="5" fill="#2B2B30"/>`).join('')}</g>` + tiles();
  if (type === 'beach') { const g = lg(['#8FD0F0', '#D6F0FA']); s += `<defs>${g.def}</defs><rect width="${W}" height="${H}" fill="${g.url}"/><circle cx="214" cy="24" r="13" fill="${F.gold}"/><rect y="${fl - 30}" width="${W}" height="18" fill="${F.sea}"/><path d="M0 ${fl - 30} q16 -5 32 0 t32 0 t32 0 t32 0 t32 0 t32 0 t32 0 t32 0" fill="#fff" opacity=".7"/><rect y="${fl - 12}" width="${W}" height="${H - fl + 12}" fill="${F.sand}"/><g transform="translate(40 ${fl})"><path d="M0 0 L4 -56" stroke="${INK}" stroke-width="2.2"/><path d="M-26 -46 Q4 -76 34 -46Z" fill="#fff" stroke="${INK}" stroke-width="1.2"/><path d="M-10 -48 Q4 -68 18 -48" fill="${F.blue}"/></g>` + icedCup(222, fl - 4, .8); }
  if (type === 'brick') s += bricks() + `<rect x="0" y="${fl - 30}" width="${W}" height="30" fill="#2E2E33" stroke="${INK}"/><rect x="0" y="${fl - 34}" width="${W}" height="5" fill="${F.wood}" stroke="${INK}" stroke-width=".8"/>` + `<g transform="translate(36 ${fl - 34})"><rect x="-26" y="-36" width="52" height="36" rx="4" fill="#C9D3DE" stroke="${INK}"/>${[-10, 10].map(x => `<rect x="${x - 4}" y="-18" width="8" height="10" fill="#3A3A44"/>`).join('')}</g>` + blueCups(190, fl - 34) + sign(200, 26, .85) + floor('#3A3A44', '#2E2E33');
  if (type === 'love') { const g = lg([F.blueD, '#2F4E7E']); s += `<defs>${g.def}</defs><rect width="${W}" height="${H}" fill="${g.url}"/>` + `<g filter="url(#fneon)">${sT(10, 26, 20, '#fff', 'Love People', 'start')}${sT(246, 26, 20, '#fff', 'Love Coffee', 'end')}</g>` + Array.from({ length: 22 }, (_, i) => `<rect x="${(i * 41) % W}" y="${(i * 23) % (fl - 10) + 44}" width="3" height="6" fill="${['#fff', F.pink, F.gold, F.blueL][i % 4]}" transform="rotate(${i * 33} ${(i * 41) % W} ${(i * 23) % (fl - 10) + 44})"/>`).join('') + `<rect y="${fl}" width="${W}" height="14" fill="${F.night}"/>`; }
  if (type === 'advent') { const g = lg(['#2F4E7E', F.night]); s += `<defs>${g.def}</defs><rect width="${W}" height="${H}" fill="${g.url}"/>` + Array.from({ length: 3 }, (_, r) => Array.from({ length: 7 }, (_, c) => `<rect x="${12 + c * 34}" y="${8 + r * 28}" width="22" height="20" rx="10" fill="${(r * 7 + c) % 5 === 0 ? '#FFE7A6' : '#3E5F92'}" opacity="${(r * 7 + c) % 5 === 0 ? .9 : .6}"/>`).join('')).join('') + Array.from({ length: 30 }, (_, i) => `<circle cx="${(i * 47) % W}" cy="${(i * 19) % (fl - 6)}" r="${1 + i % 3 * .5}" fill="#fff" opacity=".85"/>`).join('') + `<rect y="${fl}" width="${W}" height="14" fill="#F4F1EA"/>`; }
  if (type === 'winter') s += wall('#E6EEF8', '#C9D9EE') + `<g transform="translate(200 34)"><rect x="-30" y="-24" width="60" height="48" rx="4" fill="#9FB6D2" stroke="${INK}"/><path d="M0 -24 L0 24 M-30 0 L30 0" stroke="#fff" stroke-width="3"/>${Array.from({ length: 8 }, (_, i) => `<path d="M${-24 + i * 7} ${-18 + (i % 3) * 10} l-2 6" stroke="#fff" stroke-width="1.4"/>`).join('')}</g>` + KIT.sahlab.replace('translate(170 122) scale(1.1)', `translate(40 ${fl - 14}) scale(.9)`) + tiles();
  if (type === 'ramadan') { const g = lg([F.night, '#2F3E6E']); s += `<defs>${g.def}</defs><rect width="${W}" height="${H}" fill="${g.url}"/><path d="M214 14 a14 14 0 1 0 12 22 a11 11 0 1 1 -12 -22Z" fill="${F.gold}"/>` + [30, 70, 110, 150].map((x, i) => `<path d="M${x} 0 L${x} ${16 + i % 2 * 8}" stroke="${F.gold}" stroke-width="1"/><path d="M${x - 5} ${16 + i % 2 * 8} L${x + 5} ${16 + i % 2 * 8} L${x + 6} ${26 + i % 2 * 8} L${x - 6} ${26 + i % 2 * 8}Z" fill="${[F.gold, F.pink, F.blue, '#fff'][i]}" stroke="${INK}" stroke-width=".8"/>`).join('') + `<rect y="${fl}" width="${W}" height="14" fill="#1A2140"/>`; }
  if (type === 'exam') s += bricks() + `<g transform="translate(60 ${fl})"><rect x="-44" y="-70" width="88" height="70" fill="#7A4A26" stroke="${INK}"/>${[0, 1, 2].map(r => `<rect x="-40" y="${-66 + r * 22}" width="80" height="2" fill="#5A3416"/>${Array.from({ length: 9 }, (_, i) => `<rect x="${-38 + i * 9}" y="${-62 + r * 22}" width="7" height="16" fill="${[F.blue, F.brick, F.sand, F.matcha, '#fff'][(i + r) % 5]}" stroke="${INK}" stroke-width=".5"/>`).join('')}`).join('')}</g>` + `<g transform="translate(220 30)"><circle r="16" fill="#fff" stroke="${INK}"/><path d="M0 0 L0 -10 M0 0 L7 4" stroke="${INK}" stroke-width="2"/></g>` + tiles();
  if (type === 'lovepink') s += wall('#FBE3E8', F.pink) + Array.from({ length: 14 }, (_, i) => hrt((i * 47) % W, (i * 29) % (fl - 14) + 10, 5, '#fff')).join('') + `${sT(128, 30, 22, F.blueD, 'Love People')}` + tiles();
  return s;
}
function cScene(char, type, o = {}) {
  const W = 256, H = o.h || 112, fl = H - 14, k = o.k || .5;
  let s = `<defs>${FILTERS}</defs>` + sceneBg(type, W, H) + (o.back || '');
  s += place(char, 128 + (o.dx || 0), k, fl) + (o.front ? o.front(fl, k) : '');
  if (o.xp !== undefined) s += xpBar(W, H, o.xp);
  return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
}
PH[3].dx = -56;
const phaseScene = (i, mood = 'happy', o = {}) => cScene(phaseChar(i, mood, o.co || {}), PH[i].bg, { k: i < 2 ? .66 : .5, dx: PH[i].dx || 0, ...o });

const IC = `<svg viewBox="0 0 80 80"><rect width="80" height="80" fill="${F.blue}"/>${oT(40, 52, 30, '#fff')}</svg>`;
const ORG = () => `<svg viewBox="0 0 110 40" width="96" height="35" style="display:block">${oT(2, 32, 30, '#fff', 'FRÍO', 'start')}</svg>`;

/* ---------------- Stampet wrapper (generated from the proposal) ---------------- */
{
  const CFG = {"char": "Hapi", "treat": "☕", "color": "#82A7D3", "color2": "#1F2A3C", "fonts": [{"family": "Bodoni", "weight": 500, "url": "/brands/frio/fonts/bodoni500.woff", "fmt": "woff"}, {"family": "Bodoni", "weight": 700, "url": "/brands/frio/fonts/bodoni700.woff", "fmt": "woff"}, {"family": "Caveat", "weight": 600, "url": "/brands/frio/fonts/caveat600.woff", "fmt": "woff"}, {"family": "Oswald", "weight": 500, "url": "/brands/frio/fonts/oswald500.woff", "fmt": "woff"}], "extraBgs": ["roastery", "bar", "pegboard", "storefront", "studio", "pastry", "nook", "beach", "brick", "love", "advent", "winter", "ramadan", "exam", "lovepink"], "bgNames": {}, "defs": "FDEFS", "acc": "KACC", "lines": ["Hi hi!", "Tap me again!", "One more visit and I level up 👀", "Don’t forget about me!", "Wheee!", "Best customer ever.", "I was literally just thinking about you."]};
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

/* 4 Beans · Bunn. Character module for Stampet (window.ST_CHAR), made from the proposal. Demo, not affiliated. */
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
   4 BEANS · Bunn the coffee bean · Wallet Pet proposal
   ===================================================================== */
document.body.className = 'bn';
const INK = '#2A1D17';
const B = { green: '#113E39', greenM: '#1F5A50', greenL: '#5E8F7E', sage: '#A9C27A', sageL: '#DDE8C6', cream: '#F7EEE5', paper: '#FBF6EF', org: '#E3A14B', orgD: '#C07A22', orgL: '#F6D3A0', burg: '#98263F', burgL: '#D97A8E', blue: '#80A3B7', blueL: '#C9DCE6', bean: '#8A5A36', beanD: '#6B4226', beanL: '#B07A4E', roastL: '#C99A62', dark: '#4E2F1C', cherry: '#C8323A', cherryD: '#8E1F28', gold: '#F2C14E', goldD: '#C9921A', milk: '#FFF8EC', foam: '#F3E2C8', choc: '#5A3420', cocoa: '#7A4A30', matcha: '#8DB255', pink: '#F2A9B4', red: '#D23A3A', night: '#14241F' };
const SENDER = '[Your name / studio]';
const place = (g, x, k, fl) => `<g transform="translate(${x - 100 * k} ${fl + 3 - 192 * k}) scale(${k})">${g}</g>`;
const scG = (s, sc) => `<g transform="translate(100 192) scale(${sc}) translate(-100 -192)">${s}</g>`;
let INKC = INK;
const st = (w = 3.2) => INKC === 'none' ? '' : `stroke="${INKC}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const LN = () => INKC === 'none' ? B.dark : INKC;

const BDEFS = `<svg width="0" height="0" style="position:absolute"><defs>
<filter id="kclay" x="-25%" y="-25%" width="150%" height="150%"><feGaussianBlur in="SourceAlpha" stdDeviation="5" result="b"/><feSpecularLighting in="b" surfaceScale="6" specularConstant=".8" specularExponent="20" lighting-color="#fff" result="sp"><fePointLight x="40" y="-40" z="170"/></feSpecularLighting><feComposite in="sp" in2="SourceAlpha" operator="in" result="sp2"/><feDiffuseLighting in="b" surfaceScale="5" diffuseConstant="1.15" lighting-color="#fff" result="df"><feDistantLight azimuth="225" elevation="50"/></feDiffuseLighting><feComposite in="SourceGraphic" in2="df" operator="arithmetic" k1="1" k2="0" k3="0" k4="0" result="lit"/><feComposite in="lit" in2="sp2" operator="arithmetic" k1="0" k2="1" k3=".5" k4="0" result="out"/><feComposite in="out" in2="SourceAlpha" operator="in"/></filter>
<filter id="bsticker" x="-25%" y="-25%" width="150%" height="150%"><feMorphology in="SourceAlpha" operator="dilate" radius="7" result="d"/><feFlood flood-color="#fff"/><feComposite in2="d" operator="in" result="w"/><feMorphology in="SourceAlpha" operator="dilate" radius="10" result="d2"/><feFlood flood-color="${B.green}"/><feComposite in2="d2" operator="in" result="k"/><feOffset in="k" dx="4" dy="5" result="o"/><feMerge><feMergeNode in="o"/><feMergeNode in="k"/><feMergeNode in="w"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="bglow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="bpaper"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" result="n"/><feColorMatrix in="n" type="saturate" values="0" result="g"/><feComponentTransfer in="g" result="g2"><feFuncA type="linear" slope=".18"/></feComponentTransfer><feComposite in="g2" in2="SourceGraphic" operator="in" result="t"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="t"/></feMerge></filter>
<pattern id="bdots" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="3.5" cy="3.5" r="1.5" fill="${INK}" opacity=".2"/></pattern>
<pattern id="bbeans" width="56" height="56" patternUnits="userSpaceOnUse"><g opacity=".09" fill="none" stroke="#F7EEE5" stroke-width="2"><ellipse cx="14" cy="14" rx="7" ry="10" transform="rotate(-25 14 14)"/><path d="M12 5 Q18 14 12 23" transform="rotate(-25 14 14)"/><ellipse cx="42" cy="42" rx="7" ry="10" transform="rotate(30 42 42)"/><path d="M40 33 Q46 42 40 51" transform="rotate(30 42 42)"/></g></pattern>
</defs></svg>`;

/* ---------------- bits ---------------- */
const spark = (x, y, r, c = B.gold) => `<path d="M${x} ${y - r} L${x + r * .25} ${y - r * .25} L${x + r} ${y} L${x + r * .25} ${y + r * .25} L${x} ${y + r} L${x - r * .25} ${y + r * .25} L${x - r} ${y} L${x - r * .25} ${y - r * .25}Z" fill="${c}" ${st(1.4)}/>`;
const hrt = (x, y, r, c = B.burgL) => `<path d="M${x} ${y + r * .9} C${x - r * 1.6} ${y - r * .2} ${x - r * .8} ${y - r * 1.4} ${x} ${y - r * .45} C${x + r * .8} ${y - r * 1.4} ${x + r * 1.6} ${y - r * .2} ${x} ${y + r * .9}Z" fill="${c}" ${st(1.4)}/>`;
const steam = (x, y, c = '#fff', w = 3.4) => `<path d="M${x} ${y} q-6 -8 0 -16 q6 -8 0 -16" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" opacity=".9"/>`;
const fT = (x, y, size, c = B.green, t = '4beans', anchor = 'middle', extra = '') => `<text x="${x}" y="${y}" font-family="Fredoka" font-weight="600" font-size="${size}" fill="${c}" text-anchor="${anchor}" ${extra}>${t}</text>`;
/* the 4b monogram, redrawn as a stroke */
const mono = (x, y, k = 1, c = '#fff', w = 9) => `<g transform="translate(${x} ${y}) scale(${k})" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"><path d="M-6 -46 Q-18 -20 -34 2 L4 2"/><path d="M4 -46 L4 44"/><path d="M4 12 L18 12 Q34 12 34 28 Q34 44 18 44 L4 44"/></g>`;
const wordmark = (x, y, size, c = B.green) => fT(x, y, size, c, '4beans', 'middle', 'letter-spacing="-.02em"');

/* faces */
function bface(cx, cy, mood = 'happy', k = 1, o = {}) {
  const ex = (o.ex || 15) * k; let s = '';
  const eye = (x) => `<ellipse cx="${x}" cy="${cy}" rx="${5.6 * k}" ry="${7 * k}" fill="${INK}"/><circle cx="${x + 1.8 * k}" cy="${cy - 2.4 * k}" r="${2 * k}" fill="#fff"/>`;
  const cheeks = (c = B.burgL, op = .6) => `<ellipse cx="${cx - ex - 7 * k}" cy="${cy + 10 * k}" rx="${5.4 * k}" ry="${3.2 * k}" fill="${c}" opacity="${op}"/><ellipse cx="${cx + ex + 7 * k}" cy="${cy + 10 * k}" rx="${5.4 * k}" ry="${3.2 * k}" fill="${c}" opacity="${op}"/>`;
  if (mood === 'sleepy') return cheeks() + `<path d="M${cx - ex - 6 * k} ${cy} Q${cx - ex} ${cy + 5 * k} ${cx - ex + 6 * k} ${cy} M${cx + ex - 6 * k} ${cy} Q${cx + ex} ${cy + 5 * k} ${cx + ex + 6 * k} ${cy}" stroke="${INK}" stroke-width="${2.8 * k}" fill="none" stroke-linecap="round"/><ellipse cx="${cx}" cy="${cy + 12 * k}" rx="${3 * k}" ry="${3.6 * k}" fill="${INK}"/>`;
  if (mood === 'okay') return cheeks(B.burgL, .35) + `<path d="M${cx - ex - 6 * k} ${cy - 1 * k} L${cx - ex + 6 * k} ${cy - 1 * k} M${cx + ex - 6 * k} ${cy - 1 * k} L${cx + ex + 6 * k} ${cy - 1 * k}" stroke="${INK}" stroke-width="${2.6 * k}" stroke-linecap="round"/><path d="M${cx - ex - 4.5 * k} ${cy} Q${cx - ex} ${cy + 6 * k} ${cx - ex + 4.5 * k} ${cy}Z M${cx + ex - 4.5 * k} ${cy} Q${cx + ex} ${cy + 6 * k} ${cx + ex + 4.5 * k} ${cy}Z" fill="${INK}"/><path d="M${cx - 5 * k} ${cy + 12 * k} L${cx + 5 * k} ${cy + 12 * k}" stroke="${INK}" stroke-width="${2.6 * k}" stroke-linecap="round"/>`;
  if (mood === 'sad') return `<path d="M${cx - ex - 6 * k} ${cy + 2 * k} Q${cx - ex} ${cy - 3 * k} ${cx - ex + 6 * k} ${cy + 2 * k} M${cx + ex - 6 * k} ${cy + 2 * k} Q${cx + ex} ${cy - 3 * k} ${cx + ex + 6 * k} ${cy + 2 * k}" stroke="${INK}" stroke-width="${2.8 * k}" fill="none" stroke-linecap="round"/><path d="M${cx - 6 * k} ${cy + 15 * k} Q${cx} ${cy + 9 * k} ${cx + 6 * k} ${cy + 15 * k}" stroke="${INK}" stroke-width="${2.8 * k}" fill="none" stroke-linecap="round"/><path d="M${cx - ex - 2 * k} ${cy + 6 * k} q${-2 * k} ${6 * k} 0 ${8 * k} q${2 * k} ${-2 * k} 0 ${-8 * k}Z" fill="#8EC5F0"/>`;
  s += cheeks() + eye(cx - ex) + eye(cx + ex);
  if (o.lashes) s += `<path d="M${cx - ex - 5 * k} ${cy - 6 * k} l${-4 * k} ${-3 * k} M${cx + ex + 5 * k} ${cy - 6 * k} l${4 * k} ${-3 * k}" stroke="${INK}" stroke-width="${2 * k}" stroke-linecap="round"/>`;
  if (mood === 'thriving') s += `<path d="M${cx - 8 * k} ${cy + 8 * k} L${cx + 8 * k} ${cy + 8 * k} Q${cx + 7 * k} ${cy + 19 * k} ${cx} ${cy + 19 * k} Q${cx - 7 * k} ${cy + 19 * k} ${cx - 8 * k} ${cy + 8 * k}Z" fill="${INK}"/><path d="M${cx - 4 * k} ${cy + 16 * k} Q${cx} ${cy + 12 * k} ${cx + 4 * k} ${cy + 16 * k}" fill="#F0606E"/>`;
  else s += `<path d="M${cx - 6 * k} ${cy + 9 * k} Q${cx - 3 * k} ${cy + 14 * k} ${cx} ${cy + 10 * k} Q${cx + 3 * k} ${cy + 14 * k} ${cx + 6 * k} ${cy + 9 * k}" stroke="${INK}" stroke-width="${2.6 * k}" fill="none" stroke-linecap="round"/>`;
  return s;
}
const feet = (xl, xr, y, c = B.cream) => [xl, xr].map(x => `<path d="M${x} ${y - 12} L${x} ${y - 5}" stroke="${LN()}" stroke-width="4" stroke-linecap="round"/><path d="M${x - 10} ${y + 2} Q${x - 11} ${y - 8} ${x} ${y - 8} Q${x + 12} ${y - 8} ${x + 12} ${y + 2}Z" fill="${c}" ${st(2.4)}/>`).join('');
const arm = (x1, y1, x2, y2, cx, cy, h = B.cream) => `<path d="M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}" stroke="${LN()}" stroke-width="4.2" fill="none" stroke-linecap="round"/><circle cx="${x2}" cy="${y2}" r="6.4" fill="${h}" ${st(2.2)}/>`;

/* props */
const cupT = (x, y, k = 1, c = '#fff', drink = B.bean, extra = '') => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-14 -12 L14 -12 L11 12 L-11 12Z" fill="${c}" ${st(2.4)}/><path d="M-15 -16 L15 -16 L15 -11 L-15 -11Z" fill="${B.green}" ${st(2)}/><rect x="-12" y="-2" width="24" height="9" fill="${B.orgL}"/>${mono(0, 2, .09, B.green, 14)}${extra}</g>`;
const espresso = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><ellipse cx="0" cy="10" rx="17" ry="4" fill="#fff" ${st(2)}/><path d="M-11 -6 L11 -6 Q11 9 0 9 Q-11 9 -11 -6Z" fill="#fff" ${st(2.4)}/><ellipse cx="0" cy="-6" rx="11" ry="3" fill="${B.dark}" ${st(1.6)}/><path d="M11 -2 q7 0 6 5 q-1 4 -7 3" stroke="${INK}" stroke-width="2.2" fill="none"/>${steam(-3, -12, '#C9B8A6', 2.4)}${steam(5, -12, '#C9B8A6', 2.4)}</g>`;
const latte = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><ellipse cx="0" cy="14" rx="22" ry="5" fill="#fff" ${st(2)}/><path d="M-17 -8 L17 -8 Q17 13 0 13 Q-17 13 -17 -8Z" fill="${B.green}" ${st(2.4)}/><ellipse cx="0" cy="-8" rx="17" ry="5" fill="${B.beanL}" ${st(1.8)}/><path d="M0 -5 C-7 -9 -7 -13 -3 -12 Q0 -11 0 -9 Q0 -11 3 -12 C7 -13 7 -9 0 -5Z" fill="${B.milk}"/><path d="M17 -3 q8 0 7 6 q-1 5 -8 3" stroke="${INK}" stroke-width="2.2" fill="none"/></g>`;
const frappe = (x, y, k = 1, c = B.beanL) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M2 -40 L8 -58" stroke="${B.burg}" stroke-width="4" stroke-linecap="round"/><path d="M-14 -22 Q-16 -36 -4 -36 Q0 -46 8 -38 Q18 -38 15 -22Z" fill="#fff" ${st(2.2)}/><path d="M-6 -36 Q-2 -30 4 -34" stroke="${B.orgD}" stroke-width="2.2" fill="none"/><path d="M-15 -22 L15 -22 L11 18 L-11 18Z" fill="${c}" opacity=".95" ${st(2.4)}/><path d="M-15 -22 L15 -22 L11 18 L-11 18Z" fill="#fff" opacity=".25"/><rect x="-12" y="-6" width="24" height="10" fill="${B.green}"/>${mono(0, -1, .08, '#fff', 14)}</g>`;
const v60 = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-18 -16 L18 -16 L4 6 L-4 6Z" fill="#fff" ${st(2.4)}/><path d="M-12 -12 L4 2 M-4 -14 L8 -4 M4 -14 L12 -8" stroke="#D9CDBF" stroke-width="1.6"/><rect x="-14" y="6" width="28" height="4" rx="2" fill="#fff" ${st(2)}/><path d="M-10 10 L10 10 L8 28 L-8 28Z" fill="${B.blueL}" opacity=".8" ${st(2.2)}/><rect x="-8" y="18" width="16" height="9" fill="${B.dark}" opacity=".85"/><path d="M0 8 L0 16" stroke="${B.dark}" stroke-width="2" stroke-dasharray="2 2"/></g>`;
const laptop = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-22 -26 L22 -26 L22 4 L-22 4Z" fill="#C9D3DE" ${st(2.4)}/>${mono(0, -11, .17, '#fff', 9)}<path d="M-28 4 L28 4 L32 10 L-32 10Z" fill="#AAB6C4" ${st(2.2)}/></g>`;
const brush = (x, y, k = 1, rot = 30) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${k})"><rect x="-3" y="-8" width="6" height="34" rx="3" fill="${B.org}" ${st(2)}/><rect x="-4" y="-14" width="8" height="8" fill="#C9D3DE" ${st(1.6)}/><path d="M-4 -14 Q-6 -26 0 -32 Q6 -26 4 -14Z" fill="${B.burg}" ${st(1.8)}/></g>`;
const palette = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-20 0 C-22 -16 0 -22 14 -16 C26 -10 22 2 12 2 C6 2 8 10 0 12 C-10 14 -18 10 -20 0Z" fill="#E8C99A" ${st(2.2)}/>${[[-12, -6, B.burg], [-4, -12, B.org], [6, -12, B.blue], [14, -6, B.matcha]].map(([a, b, c]) => `<circle cx="${a}" cy="${b}" r="3.6" fill="${c}"/>`).join('')}<circle cx="2" cy="2" r="3" fill="${B.cream}" ${st(1.2)}/></g>`;

const HOLD = {
  espresso: espresso(170, 126, 1.05),
  latte: latte(168, 124, 1),
  frappe: frappe(170, 136, .95),
  v60: v60(170, 112, .95),
  laptop: laptop(162, 140, 1),
  brush: brush(170, 114, 1, 24),
  trophy: `<g transform="translate(170 116)"><path d="M-14 -20 L14 -20 L11 6 L-11 6Z" fill="${B.gold}" ${st(2.4)}/><path d="M-18 -16 Q-26 -8 -14 -2 M18 -16 Q26 -8 14 -2" stroke="${INK}" stroke-width="2.4" fill="none"/><rect x="-6" y="6" width="12" height="8" fill="${B.goldD}" ${st(2)}/><rect x="-12" y="14" width="24" height="6" rx="2" fill="${B.goldD}" ${st(2)}/>${fT(0, -2, 13, INK, '4')}</g>`,
  cup: cupT(170, 124, 1),
  hotchoc: cupT(170, 124, 1, '#fff', B.choc, `<circle cx="-6" cy="-19" r="3.4" fill="#fff" ${st(1)}/><circle cx="2" cy="-21" r="3.4" fill="#fff" ${st(1)}/><circle cx="8" cy="-18" r="3" fill="${B.pink}" ${st(1)}/>`),
  mojito: `<g transform="translate(170 128)"><path d="M-12 -20 L12 -20 L9 18 L-9 18Z" fill="#E7F5D8" opacity=".9" ${st(2.4)}/><path d="M-11 -6 L11 -6 L9 18 L-9 18Z" fill="${B.pink}" opacity=".8"/><path d="M4 -20 L12 -36" stroke="${B.green}" stroke-width="3.4" stroke-linecap="round"/><path d="M-6 -22 q-6 -8 2 -10 q4 6 -2 10Z" fill="${B.matcha}" ${st(1.4)}/><circle cx="-2" cy="4" r="3" fill="#fff" opacity=".7"/></g>`,
  book: `<g transform="translate(170 126) rotate(10)"><rect x="-14" y="-18" width="28" height="36" rx="2" fill="${B.burg}" ${st(2.2)}/><rect x="-10" y="-12" width="20" height="8" fill="#fff"/></g>`,
  lantern: `<g transform="translate(174 120)"><path d="M0 -26 L0 -18" stroke="${INK}" stroke-width="2.4"/><path d="M-10 -18 L10 -18 L13 -8 L9 12 L-9 12 L-13 -8Z" fill="${B.gold}" ${st(2.4)}/><path d="M-6 -10 L6 -10 L5 6 L-5 6Z" fill="#FFF3B0"/></g>`,
  pumpkin: `<g transform="translate(170 132)"><ellipse rx="16" ry="13" fill="${B.org}" ${st(2.2)}/><path d="M-6 -12 Q-10 0 -6 12 M6 -12 Q10 0 6 12" stroke="${B.orgD}" stroke-width="2" fill="none"/><path d="M0 -13 Q0 -20 5 -22" stroke="${B.greenM}" stroke-width="3.4" fill="none" stroke-linecap="round"/></g>`
};
const BACC = {
  apron: () => `<path d="M72 140 L128 140 L132 174 Q100 183 68 174Z" fill="${B.green}" ${st(2.6)}/><path d="M76 140 Q74 132 66 128 M124 140 Q126 132 134 128" stroke="${B.green}" stroke-width="4" fill="none"/>${mono(100, 160, .15, '#fff', 9)}`,
  shades: () => `<g transform="translate(100 108)"><path d="M-36 -8 L-6 -8 L-8 6 Q-22 10 -34 4Z" fill="#1A1A1A" ${st(2.4)}/><path d="M36 -8 L6 -8 L8 6 Q22 10 34 4Z" fill="#1A1A1A" ${st(2.4)}/><path d="M-6 -6 L6 -6" stroke="${INK}" stroke-width="3"/><path d="M-28 -3 L-18 -3 M20 -3 L28 -3" stroke="#fff" stroke-width="2.2" opacity=".6"/></g>`,
  bucket: (c = B.blue) => `<path d="M64 74 Q66 50 100 50 Q134 50 136 74Z" fill="${c}" ${st(2.6)}/><path d="M54 76 Q100 64 146 76 L144 84 Q100 74 56 84Z" fill="${c}" ${st(2.4)}/><path d="M66 70 L134 70" stroke="${B.cream}" stroke-width="3" stroke-dasharray="4 4"/>`,
  headphones: () => `<path d="M50 118 Q46 54 100 52 Q154 54 150 118" stroke="${B.dark}" stroke-width="7" fill="none"/><rect x="38" y="104" width="18" height="30" rx="8" fill="${B.org}" ${st(2.6)}/><rect x="144" y="104" width="18" height="30" rx="8" fill="${B.org}" ${st(2.6)}/>`,
  beret: (c = B.burg) => `<path d="M58 72 Q60 48 100 46 Q144 46 144 70 Q120 78 100 76 Q76 78 58 72Z" fill="${c}" ${st(2.6)}/><path d="M100 46 L104 36" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
  crown: () => `<path d="M74 62 L76 32 L88 46 L100 24 L112 46 L124 32 L126 62Z" fill="${B.gold}" ${st(2.6)}/>${[[88, 54, B.burg], [100, 50, B.green], [112, 54, B.burg]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="3.4" fill="${c}" ${st(1.4)}/>`).join('')}`,
  beanie: (c = B.burg) => `<path d="M60 76 Q60 38 100 38 Q140 38 140 76Z" fill="${c}" ${st(2.8)}/><rect x="56" y="68" width="88" height="13" rx="5" fill="${B.cream}" ${st(2.6)}/><circle cx="100" cy="36" r="9" fill="#fff" ${st(2.4)}/>`,
  scarf: (c = B.burg) => `<path d="M52 140 Q100 156 148 140 L148 152 Q100 168 52 152Z" fill="${c}" ${st(2.6)}/><path d="M124 154 L130 180 L116 180 L112 156" fill="${c}" ${st(2.6)}/><path d="M60 147 L140 147" stroke="#fff" stroke-width="2.4" stroke-dasharray="6 6"/>`,
  sunhat: () => `<ellipse cx="100" cy="62" rx="60" ry="11" fill="#F6DB8A" ${st(2.6)}/><path d="M70 60 Q70 34 100 34 Q130 34 130 60Z" fill="#F6DB8A" ${st(2.6)}/><path d="M71 54 L129 54" stroke="${B.green}" stroke-width="6"/>`,
  bow: () => `<g transform="translate(130 64) rotate(20)"><path d="M0 0 L-15 -10 L-15 10Z M0 0 L15 -10 L15 10Z" fill="${B.burgL}" ${st(2.4)}/><circle r="4.5" fill="${B.burgL}" ${st(2)}/></g>`,
  glasses: () => `<g transform="translate(100 120)"><circle cx="-15" cy="0" r="10" fill="#fff" fill-opacity=".25" ${st(2.4)}/><circle cx="15" cy="0" r="10" fill="#fff" fill-opacity=".25" ${st(2.4)}/><path d="M-5 0 L5 0" ${st(2.4)}/></g>`,
  cape: () => '',
  santa: () => `<path d="M62 74 Q70 40 108 36 Q140 36 150 60 L156 74Z" fill="${B.red}" ${st(2.6)}/><rect x="56" y="68" width="96" height="12" rx="6" fill="#fff" ${st(2.4)}/><circle cx="154" cy="58" r="8" fill="#fff" ${st(2.2)}/>`,
  grad: () => `<path d="M58 60 L100 44 L142 60 L100 76Z" fill="${B.green}" ${st(2.4)}/><path d="M76 66 L76 80 Q100 90 124 80 L124 66" fill="${B.green}" ${st(2.4)}/><path d="M142 60 L142 80" stroke="${B.gold}" stroke-width="3"/><circle cx="142" cy="82" r="3.4" fill="${B.gold}"/>`
};

/* ---------------- Bunn ---------------- */
const BEAN = 'M100 52 C140 52 156 92 154 124 C152 160 130 182 100 182 C70 182 48 160 46 124 C44 92 60 52 100 52Z';
const CREASE = 'M100 56 C88 66 110 76 98 90';
const PHC = [null, B.cherry, B.sage, B.roastL, B.bean, B.bean, B.bean, B.beanD, B.beanD, B.dark, B.gold];
function bunn(p, mood = 'happy', o = {}) {
  const prev = INKC; if (o.flat) INKC = 'none'; else if (o.ink) INKC = o.ink;
  const sc = o.sc ?? [.62, .72, .8, .88, .94, 1, 1, 1, 1.02, 1.06][p - 1];
  let s = ''; const thr = mood === 'thriving' && !o.quiet, sad = mood === 'sad';
  const pure = o.pure;
  if (!o.noShadow) s += `<ellipse cx="100" cy="190" rx="48" ry="6.5" fill="#000" opacity=".14"/>`;
  if (thr) s += steam(66, 54, B.org) + steam(134, 48, B.org) + steam(100, 40, B.burgL);
  if (p === 1) { // the cherry
    s += feet(88, 112, 188, B.cream);
    s += `<path d="M100 82 Q98 62 110 48" stroke="${B.greenM}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M106 56 Q128 40 146 54 Q128 70 106 56Z" fill="${B.matcha}" ${st(2.4)}/><path d="M108 56 L140 54" stroke="${B.greenM}" stroke-width="1.8"/>`;
    s += `<circle cx="100" cy="132" r="52" fill="${sad ? '#B65A5E' : B.cherry}" ${st()}/><ellipse cx="78" cy="106" rx="10" ry="16" fill="#fff" opacity=".35" transform="rotate(30 78 106)"/><path d="M96 82 Q100 88 104 82" stroke="${B.cherryD}" stroke-width="2.4" fill="none"/>`;
    s += arm(50, 140, 34, 158, 38, 142) + arm(150, 140, 166, 158, 162, 142);
    s += bface(100, 132, mood, 1);
  } else {
    const body = o.body || (sad ? '#9C8676' : PHC[p]);
    const thrUp = mood === 'thriving' && !o.hold && !(!pure && [4, 5, 6, 7, 8, 9, 10].includes(p));
    if (!pure && p === 10) s += `<path d="M58 96 Q30 140 36 186 L164 186 Q170 140 142 96Z" fill="${B.green}" ${st(2.8)}/><path d="M50 186 L58 140 M150 186 L142 140" stroke="${B.gold}" stroke-width="2.4"/>`;
    if (!o.noFeet) s += feet(84, 116, 188, o.shoe || B.cream);
    if (!o.noArms) s += thrUp ? arm(50, 128, 26, 96, 32, 122) : arm(50, 128, 32, 154, 36, 132);
    s += `<path d="${BEAN}" fill="${body}" ${st()}/>`;
    s += `<path d="M62 100 Q66 74 86 62" stroke="#fff" stroke-width="4" opacity="${p === 2 ? .45 : .3}" fill="none" stroke-linecap="round"/>`;
    s += `<path d="${CREASE}" stroke="${p === 10 ? B.goldD : (p === 2 ? '#7E9A52' : B.dark)}" stroke-width="3.4" fill="none" stroke-linecap="round" opacity="${p >= 9 ? .9 : .65}"/>`;
    if (p === 2 && !pure) s += `<path d="M100 54 Q96 38 104 30" stroke="${B.greenM}" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M104 32 Q118 20 128 30 Q116 42 104 32Z" fill="${B.matcha}" ${st(2)}/>`;
    if (p === 3 && !pure) s += `<g font-family="Caveat" font-weight="700" font-size="20" fill="${B.orgD}"><text x="20" y="74">pop!</text><text x="142" y="62">crack!</text></g>` + [[44, 84], [160, 78]].map(([x, y]) => spark(x, y, 6, B.org)).join('');
    if (!pure && p === 5) s += BACC.apron();
    if (!pure && p === 10) s += `<path d="M72 140 L128 140 L132 174 Q100 183 68 174Z" fill="${B.green}" ${st(2.6)}/>${mono(100, 160, .15, B.gold, 9)}`;
    s += bface(100, 118, mood, 1, { lashes: o.lashes });
    if (sad && !o.quiet) s += `<g transform="translate(148 46)"><path d="M-22 6 Q-26 -8 -12 -8 Q-8 -20 6 -14 Q20 -16 20 -2 Q28 4 18 10Z" fill="#8A93A6" ${st(2)}/>${[-12, 0, 12].map(x => `<path d="M${x} 16 l-3 8" stroke="#6FB2E8" stroke-width="2.6" stroke-linecap="round"/>`).join('')}</g>`;
    if (mood === 'sleepy' && !o.quiet) s += `<text x="140" y="74" font-family="Caveat" font-weight="700" font-size="26" fill="${B.blue}">zz</text>`;
    const holding = o.hold || (!pure && [4, 5, 6, 7, 8, 9, 10].includes(p));
    if (!o.noArms) s += holding ? arm(150, 128, 162, 122, 158, 140) : (thrUp ? arm(150, 128, 174, 96, 168, 122) : arm(150, 128, 168, 154, 164, 132));
    if (!pure) {
      if (p === 4) s += HOLD.espresso;
      if (p === 5) s += HOLD.latte;
      if (p === 6) s += BACC.shades() + HOLD.frappe;
      if (p === 7) s += BACC.bucket() + HOLD.v60;
      if (p === 8) s += BACC.headphones() + BACC.beanie(B.org).replace(/fill="\$\{B.cream\}"/, '') + HOLD.laptop;
      if (p === 9) s += BACC.beret() + HOLD.brush + palette(38, 156, .9);
      if (p === 10) s += BACC.crown() + HOLD.trophy;
    }
    if (o.hold && HOLD[o.hold]) s += HOLD[o.hold];
    if (o.acc) o.acc.forEach(a => { s += BACC[a] ? BACC[a]() : ''; });
  }
  if (thr) s += spark(26, 74, 8) + spark(176, 66, 6, B.burgL);
  INKC = prev;
  return scG(s, sc);
}
const headOnly = () => bunn(4, 'happy', { pure: true, noShadow: true, noFeet: true, noArms: true, sc: 1, quiet: true });
const HEAD_VB = '40 44 120 146';

/* ---------------- family, squad, pets ---------------- */
function cocoa(mood = 'happy', sc = .92, o = {}) { // cacao bean partner
  let s = `<ellipse cx="100" cy="190" rx="44" ry="6" fill="#000" opacity=".14"/>` + feet(86, 114, 188, B.pink);
  s += arm(52, 130, 34, 154, 38, 134, B.pink);
  s += `<path d="M100 50 C142 54 154 100 150 132 C146 166 126 184 100 184 C74 184 54 166 50 132 C46 100 58 54 100 50Z" fill="${B.cocoa}" ${st()}/>${[70, 86, 114, 130].map(x => `<path d="M${x} ${66 + Math.abs(x - 100) * .5} Q${x + (x < 100 ? -6 : 6)} 120 ${x} ${174 - Math.abs(x - 100) * .4}" stroke="${B.choc}" stroke-width="2.4" fill="none" opacity=".6"/>`).join('')}<path d="M64 96 Q68 72 86 62" stroke="#fff" stroke-width="4" opacity=".3" fill="none" stroke-linecap="round"/>`;
  s += bface(100, 118, mood, 1, { lashes: true }) + BACC.bow();
  s += arm(148, 130, 166, 154, 162, 134, B.pink);
  if (o.cup) s += HOLD.hotchoc;
  return scG(s, sc);
}
function mocha(mood = 'happy', sc = .55) { // half coffee, half cocoa
  let s = `<ellipse cx="100" cy="190" rx="44" ry="6" fill="#000" opacity=".14"/>` + feet(86, 114, 188);
  s += arm(50, 128, 32, 154, 36, 132) + `<path d="${BEAN}" fill="${B.bean}" ${st()}/><path d="M100 52 C140 52 156 92 154 124 C152 160 130 182 100 182Z" fill="${B.cocoa}"/><path d="${BEAN}" fill="none" ${st()}/><path d="M74 72 Q100 64 126 72 Q118 82 100 80 Q82 82 74 72Z" fill="${B.milk}" ${st(2)}/>` + bface(100, 118, mood, 1) + arm(150, 128, 168, 154, 164, 132);
  return scG(s, sc);
}
function chip(mood = 'happy', sc = .55) { // cookie-chip bean
  let s = `<ellipse cx="100" cy="190" rx="44" ry="6" fill="#000" opacity=".14"/>` + feet(86, 114, 188, B.org);
  s += arm(50, 128, 32, 154, 36, 132) + `<path d="${BEAN}" fill="${B.roastL}" ${st()}/>` + [[72, 92], [126, 96], [78, 156], [124, 158], [100, 172]].map(([x, y]) => `<path d="M${x - 5} ${y + 3} L${x} ${y - 6} L${x + 5} ${y + 3}Z" fill="${B.choc}"/>`).join('') + `<path d="${CREASE}" stroke="${B.dark}" stroke-width="3" fill="none" opacity=".6"/>` + bface(100, 118, mood, 1) + `<path d="M62 74 Q66 50 100 50 Q134 50 138 74Z" fill="${B.blue}" ${st(2.6)}/><path d="M62 72 L36 66 Q40 58 64 62" fill="${B.blue}" ${st(2.4)}/>` + arm(150, 128, 168, 154, 164, 132);
  return scG(s, sc);
}
function croissy(mood = 'happy', sc = .85) {
  let s = `<ellipse cx="100" cy="190" rx="54" ry="6" fill="#000" opacity=".14"/>` + feet(84, 116, 188);
  s += `<path d="M30 150 Q22 118 52 108 Q60 92 80 96 Q92 80 100 80 Q108 80 120 96 Q140 92 148 108 Q178 118 170 150 Q150 140 140 156 Q120 168 100 168 Q80 168 60 156 Q50 140 30 150Z" fill="#E2A04A" ${st()}/>${[[58, 112, 66, 154], [82, 98, 84, 164], [118, 98, 116, 164], [142, 112, 134, 154]].map(([a, b, c, d]) => `<path d="M${a} ${b} Q${(a + c) / 2 + (a < 100 ? 8 : -8)} ${(b + d) / 2} ${c} ${d}" stroke="#B06A1E" stroke-width="2.4" fill="none"/>`).join('')}<path d="M70 108 Q86 96 98 92" stroke="#fff" stroke-width="3.4" opacity=".5" fill="none" stroke-linecap="round"/>`;
  s += bface(100, 128, mood, .82);
  return scG(s, sc);
}
function tira(mood = 'happy', sc = .85) {
  let s = `<ellipse cx="100" cy="190" rx="46" ry="6" fill="#000" opacity=".14"/>` + feet(84, 116, 188);
  s += `<path d="M54 80 L146 80 L146 178 L54 178Z" fill="#F6E6C6" ${st()}/><rect x="54" y="80" width="92" height="12" fill="${B.cocoa}"/>${[110, 142].map(y => `<rect x="54" y="${y}" width="92" height="12" fill="${B.roastL}"/>`).join('')}<path d="M54 80 L146 80 L146 178 L54 178Z" fill="none" ${st()}/>${[[70, 84], [96, 86], [124, 84]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="${B.choc}"/>`).join('')}`;
  s += bface(100, 130, mood, .8) + arm(54, 130, 38, 150, 42, 134) + arm(146, 130, 162, 150, 158, 134);
  return scG(s, sc);
}
function matchi(mood = 'happy', sc = .85) {
  let s = `<ellipse cx="100" cy="190" rx="40" ry="6" fill="#000" opacity=".14"/>` + feet(86, 114, 188);
  s += `<path d="M66 70 L134 70 L126 178 L74 178Z" fill="#E7F5D8" opacity=".9" ${st()}/><path d="M68 100 L132 100 L126 178 L74 178Z" fill="${B.matcha}"/><path d="M67 86 L133 86 L132 100 L68 100Z" fill="${B.milk}"/><path d="M66 70 L134 70 L126 178 L74 178Z" fill="none" ${st()}/><path d="M112 70 L126 40" stroke="${B.green}" stroke-width="5" stroke-linecap="round"/><path d="M60 64 L140 64 L140 72 L60 72Z" fill="${B.green}" ${st(2.4)}/>`;
  s += bface(100, 134, mood, .78) + arm(70, 124, 50, 146, 54, 128) + arm(130, 124, 150, 146, 146, 128);
  return scG(s, sc);
}
function molty(mood = 'happy', sc = .85) {
  let s = `<ellipse cx="100" cy="190" rx="50" ry="6" fill="#000" opacity=".14"/>` + feet(84, 116, 188);
  s += `<path d="M58 178 L64 98 Q100 84 136 98 L142 178Z" fill="${B.choc}" ${st()}/><ellipse cx="100" cy="98" rx="36" ry="10" fill="${B.cocoa}" ${st(2.6)}/><path d="M86 96 Q90 120 84 134 Q92 132 94 112 Q100 128 106 112 Q110 132 116 134 Q110 120 114 96Z" fill="#3A1E10"/><circle cx="100" cy="82" r="13" fill="#FFF8EC" ${st(2.4)}/><path d="M60 178 L140 178" ${st(3)}/>`;
  s += bface(100, 146, mood, .78).replaceAll(INK, '#fff') + arm(60, 136, 42, 156, 46, 140) + arm(140, 136, 158, 156, 154, 140);
  return scG(s, sc);
}
function cuppa(stage = 0, mood = 'happy', sc = .85) {
  let s = `<ellipse cx="100" cy="190" rx="38" ry="6" fill="#000" opacity=".14"/>` + feet(88, 112, 188);
  if (stage === 2) s += `<path d="M76 74 Q72 50 96 52 Q102 36 116 48 Q134 48 126 74Z" fill="#fff" ${st(2.4)}/><path d="M88 60 Q100 68 112 58" stroke="${B.orgD}" stroke-width="3" fill="none"/><path d="M108 50 L122 22" stroke="${B.burg}" stroke-width="5" stroke-linecap="round"/>`;
  s += `<path d="M66 76 L134 76 L124 180 L76 180Z" fill="${stage === 2 ? B.sage : '#fff'}" ${st()}/><path d="M62 66 L138 66 L138 78 L62 78Z" fill="${B.green}" ${st(2.4)}/><rect x="70" y="112" width="60" height="26" fill="${stage ? B.orgL : B.cream}"/>${mono(100, 125, .16, B.green, 10)}`;
  if (stage === 1) s += steam(88, 58, '#C9B8A6') + steam(108, 52, '#C9B8A6');
  s += bface(100, 156, mood, .72) + arm(68, 122, 50, 144, 54, 126) + arm(132, 122, 150, 144, 146, 126);
  return scG(s, sc);
}
function dough(sc = .8, mood = 'sleepy') { return scG(`<ellipse cx="100" cy="190" rx="38" ry="6" fill="#000" opacity=".14"/>${feet(90, 110, 188)}<path d="M58 182 Q50 132 100 128 Q150 132 142 182Z" fill="#F6E6C6" ${st()}/>${bface(100, 158, mood, .8)}`, sc); }
function cookie(stage = 1, mood = 'happy', sc = .85) {
  if (stage === 0) return dough(.8, mood);
  let s = `<ellipse cx="100" cy="190" rx="44" ry="6" fill="#000" opacity=".14"/>` + feet(86, 114, 188);
  s += `<circle cx="100" cy="128" r="54" fill="${stage === 2 ? B.cocoa : '#D9A35E'}" ${st()}/>` + [[72, 98], [124, 100], [70, 150], [130, 152], [102, 172], [96, 86]].map(([x, y]) => `<path d="M${x - 5} ${y + 3} L${x} ${y - 6} L${x + 5} ${y + 3}Z" fill="${stage === 2 ? '#fff' : B.choc}"/>`).join('');
  s += bface(100, 126, mood, .9, { ex: 16 }) + arm(48, 132, 30, 154, 34, 136) + arm(152, 132, 170, 154, 166, 136);
  if (stage === 2) s += `<g transform="translate(0 32)">${BACC.crown()}</g>`;
  return scG(s, sc);
}
function leafy(stage = 0, mood = 'happy', sc = .85) {
  if (stage === 0) return scG(`<ellipse cx="100" cy="190" rx="30" ry="6" fill="#000" opacity=".14"/>${feet(92, 108, 188)}<path d="M100 178 Q50 150 62 96 Q82 70 100 60 Q118 70 138 96 Q150 150 100 178Z" fill="${B.matcha}" ${st()}/><path d="M100 172 L100 70" stroke="${B.greenM}" stroke-width="2.6"/>${bface(100, 124, mood, .75)}`, sc);
  return stage === 1 ? matchi(mood, sc) : scG(matchi(mood, 1).replace(new RegExp(B.matcha, 'g'), B.pink) + spark(150, 60, 8), sc);
}
function owl(o = {}) { // Shabaka, the Wi-Fi owl
  const c = B.blue; let s = `<ellipse cx="100" cy="190" rx="40" ry="6" fill="#000" opacity=".12"/>`;
  s += `<path d="M60 182 L140 182" stroke="${B.dark}" stroke-width="7" stroke-linecap="round"/>` + [88, 112].map(x => `<path d="M${x} 172 L${x} 180" stroke="${B.org}" stroke-width="4" stroke-linecap="round"/>`).join('');
  s += `<path d="M58 172 Q50 110 66 80 L76 94 Q100 84 124 94 L134 80 Q150 110 142 172Z" fill="${c}" ${st()}/><ellipse cx="100" cy="146" rx="26" ry="22" fill="${B.blueL}"/>${[0, 1, 2].map(i => `<path d="M${88 + i * 10} ${140 + (i % 2) * 6} q4 4 8 0" stroke="${c}" stroke-width="2" fill="none"/>`).join('')}`;
  s += `<circle cx="84" cy="114" r="15" fill="#fff" ${st(2.4)}/><circle cx="116" cy="114" r="15" fill="#fff" ${st(2.4)}/><circle cx="86" cy="116" r="6" fill="${INK}"/><circle cx="114" cy="116" r="6" fill="${INK}"/><path d="M94 124 L106 124 L100 134Z" fill="${B.org}" ${st(2)}/>`;
  s += `<g transform="translate(100 64)" fill="none" stroke="${B.green}" stroke-width="4" stroke-linecap="round"><path d="M-22 -8 Q0 -26 22 -8"/><path d="M-13 0 Q0 -12 13 0"/><circle cx="0" cy="7" r="3.4" fill="${B.green}" stroke="none"/></g>`;
  return scG(s, o.sc || 1);
}
function hedgie(o = {}) { // Brushy, the workshop hedgehog
  let s = `<ellipse cx="100" cy="190" rx="50" ry="6" fill="#000" opacity=".12"/>`;
  s += [...Array(9)].map((_, i) => { const a = -150 + i * 15; const r = a * Math.PI / 180; return brush(100 + Math.cos(r) * 56, 140 + Math.sin(r) * 50, .8, a + 90); }).join('');
  s += `<path d="M44 176 Q40 112 100 106 Q160 112 156 176Z" fill="#B38A62" ${st()}/><path d="M56 176 Q60 140 100 136 Q140 140 144 176Z" fill="#F0D9B8"/>` + [84, 116].map(x => `<ellipse cx="${x}" cy="180" rx="10" ry="6" fill="#B38A62" ${st(2.2)}/>`).join('') + bface(100, 150, o.mood || 'happy', .8) + `<circle cx="100" cy="162" r="4" fill="${INK}"/>`;
  return scG(s, o.sc || 1);
}
function bee(o = {}) { // Asal, the honey bee
  let s = `<ellipse cx="100" cy="190" rx="30" ry="6" fill="#000" opacity=".12"/><path d="M100 184 L100 160" stroke="${INK}" stroke-width="2" stroke-dasharray="3 4"/>`;
  s += `<ellipse cx="80" cy="88" rx="16" ry="24" fill="#DDF2FF" opacity=".9" ${st(2.2)} transform="rotate(-25 80 88)"/><ellipse cx="120" cy="88" rx="16" ry="24" fill="#DDF2FF" opacity=".9" ${st(2.2)} transform="rotate(25 120 88)"/>`;
  s += `<ellipse cx="100" cy="124" rx="40" ry="34" fill="${B.gold}" ${st()}/><path d="M72 104 Q100 98 128 104 L132 116 Q100 108 68 116Z M64 136 Q100 128 136 136 L134 146 Q100 138 66 146Z" fill="${INK}"/><path d="M138 128 L152 132 L138 138Z" fill="${INK}"/>`;
  s += `<path d="M88 92 Q82 74 74 70 M112 92 Q118 74 126 70" stroke="${INK}" stroke-width="2.6" fill="none"/><circle cx="74" cy="70" r="4" fill="${INK}"/><circle cx="126" cy="70" r="4" fill="${INK}"/>` + bface(100, 124, o.mood || 'happy', .78);
  s += `<g transform="translate(152 170)"><path d="M-12 -12 L12 -12 L10 12 L-10 12Z" fill="${B.orgL}" ${st(2.2)}/><rect x="-13" y="-16" width="26" height="6" rx="2" fill="${B.green}" ${st(1.6)}/></g>`;
  return scG(s, o.sc || 1);
}
function snowman(o = {}) { // Sahlab, from your winter cup
  let s = `<ellipse cx="100" cy="190" rx="46" ry="6" fill="#000" opacity=".12"/>`;
  s += `<circle cx="100" cy="150" r="38" fill="#fff" ${st()}/><circle cx="100" cy="92" r="30" fill="#fff" ${st()}/>`;
  s += `<path d="M70 82 Q72 52 100 50 Q128 52 130 82Z" fill="${B.red}" ${st(2.6)}/><rect x="66" y="76" width="68" height="11" rx="5" fill="#fff" ${st(2.2)}/><circle cx="100" cy="48" r="7" fill="#fff" ${st(2)}/>`;
  s += bface(100, 98, o.mood || 'happy', .7, { ex: 12 }) + `<path d="M100 104 L116 108 L100 110Z" fill="${B.org}"/>`;
  s += `<path d="M66 118 Q100 132 134 118 L134 128 Q100 142 66 128Z" fill="${B.red}" ${st(2.2)}/><path d="M118 130 L122 150 L112 150 L110 132" fill="${B.red}" ${st(2)}/>`;
  s += [140, 156].map(y => `<circle cx="100" cy="${y}" r="3" fill="${INK}"/>`).join('') + cupT(146, 150, .9, '#fff', B.choc, `<circle cx="-5" cy="-19" r="3.2" fill="#fff" ${st(1)}/><circle cx="3" cy="-20" r="3.2" fill="#fff" ${st(1)}/>`);
  return scG(s, o.sc || 1);
}

/* ---------------- phases ---------------- */
const PH = [
  { n: 'The Cherry', t: 'Every bean starts on a tree', p: 1, bg: 'farm', tag: 'A coffee cherry on the farm' },
  { n: 'Green Bean', t: 'Raw, curious, sprouting', p: 2, bg: 'sack', tag: 'Fresh out of the sack' },
  { n: 'Light Roast', t: 'First crack, first pop', p: 3, bg: 'roaster', tag: 'In the roasting drum' },
  { n: 'Espresso', t: 'A double shot in hand', p: 4, bg: 'bar', tag: 'At the espresso machine' },
  { n: 'Latte Artist', t: 'Gets the green apron', p: 5, bg: 'latte', tag: 'Pouring the first heart' },
  { n: 'Frappe Chill', t: 'Shades on, iced and whipped', p: 6, bg: 'terrace', tag: 'Out on your terrace' },
  { n: 'Origin Hunter', t: 'V60 in hand, Uganda to Brazil', p: 7, bg: 'v60', tag: 'At the pour-over bar' },
  { n: 'Wi-Fi Regular', t: 'Laptop, headphones, beanie', p: 8, bg: 'wifi', tag: 'In the cozy corner' },
  { n: 'Workshop Host', t: 'Beret, brush and palette', p: 9, bg: 'workshop', tag: 'Running a workshop night' },
  { n: 'The Fourth Bean', t: 'Golden, crowned, in your green', p: 10, bg: 'stage', tag: 'The 4 Beans legend' }
];
const phaseChar = (i, mood = 'happy', extra = {}) => bunn(PH[i].p, mood, extra);
const MOODN = { thriving: 'Buzzing', happy: 'Cozy', okay: 'Lukewarm', sleepy: 'Sleepy', sad: 'Stale' };
const INC = [1, 2, 2, 2, 3, 3, 4, 4, 5, 6];
const VIS = []; { let v = 0; for (let ph = 0; ph < 10; ph++) for (let l = 0; l < 5; l++) { v += (ph === 0 && l === 0) ? 1 : INC[ph]; VIS.push(v); } }
const REW = { 1: 'Welcome · a free extra shot or syrup', 5: 'Free Original Cookie', 10: 'Free Americano', 15: 'Free Cappuccino', 20: 'Free Mix Cheese Croissant', 25: 'Free Spanish Latte', 30: 'Free Tiramisu', 35: 'Free Pistachio Dream', 40: 'Free Drink & Dessert offer', 45: 'Free Blend Beans (250 g)', 50: 'Single-origin beans (250 g) + a free coffee every week for a month' };
const EXTRA = { 13: '🥐 Squad: Croissy', 18: '🍫 Cocoa appears', 23: '🍰 Squad: Tira', 28: '💍 Mocha date', 33: '🍵 Squad: Matchi', 36: '☕ Baby Mocha', 38: '🌋 Squad: Molty', 41: '🍪 Baby Chip', 43: '4️⃣ The 4 beans', 47: '✨ Golden roast' };
const FILL_EXTRA = ['Sticker', 'New pose', 'Badge', 'Double-XP day', 'Scene item', 'New outfit', 'Secret syrup', 'Skip-the-line'];

/* ---------------- pixel Bunn ---------------- */
const PIX = [
  '......dddd......',
  '....ddbbbbdd....',
  '...dbbbbcbbbd...',
  '..dbbbbbcbbbbd..',
  '..dbbbbcbbbbbd..',
  '.dbbbbbbbbbbbbd.',
  '.dbbkwbbbbkwbbd.',
  '.dbbkkbbbbkkbbd.',
  '.dbpbbbbbbbbpbd.',
  '.dbbbbbmmbbbbbd.',
  '.dbbbbbbbbbbbbd.',
  '..dbbbbbbbbbbd..',
  '..dbbbbbbbbbbd..',
  '...dbbbbbbbbd...',
  '....ddbbbbdd....',
  '......dddd......',
  '.....f....f.....'
];
const PPAL = { d: INK, b: B.bean, c: B.dark, k: INK, w: '#fff', p: B.burgL, m: INK, f: B.cream };
const SPAL = { d: B.green, b: B.cream, c: B.green, k: B.green, w: B.cream, p: B.org, m: B.green, f: B.green };
function pixelBunn(px = 9, ox = 28, oy = 30, pal = PPAL) { let s = ''; PIX.forEach((row, y) => [...row].forEach((ch, x) => { if (pal[ch]) s += `<rect x="${ox + x * px}" y="${oy + y * px}" width="${px + .2}" height="${px + .2}" fill="${pal[ch]}"/>`; })); return `<g shape-rendering="crispEdges">${s}</g>`; }

/* ---------------- scenes ---------------- */
function xpBar(W, H, xp) { let s = `<rect x="0" y="${H - 9}" width="${W}" height="9" fill="rgba(0,0,0,.45)"/>`; for (let i = 0; i < 20; i++) s += `<rect x="${3 + i * 12.6}" y="${H - 7}" width="10.4" height="5" rx="2.5" fill="${i < Math.round(xp * 20) ? B.org : 'rgba(255,255,255,.25)'}"/>`; return s; }
function sceneBg(type, W = 256, H = 112) {
  const fl = H - 14; let s = '';
  const wall = (a, b) => { const g = lg([a, b]); return `<defs>${g.def}</defs><rect width="${W}" height="${H}" fill="${g.url}"/>`; };
  const floor = (c, d) => `<rect y="${fl}" width="${W}" height="14" fill="${c}"/>${Array.from({ length: 10 }, (_, i) => `<rect x="${i * 26}" y="${fl}" width="13" height="14" fill="${d}" opacity=".5"/>`).join('')}<path d="M0 ${fl} L${W} ${fl}" stroke="${INK}" stroke-width="1.2"/>`;
  const sign = (x, y, k = 1, bg = B.green) => `<g transform="translate(${x} ${y}) scale(${k})"><rect x="-26" y="-15" width="52" height="26" rx="6" fill="${bg}" stroke="${INK}" stroke-width="1.2"/>${mono(-13, -2, .2, '#fff', 8)}${fT(9, 3, 10, '#fff', 'beans')}</g>`;
  const plant = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-10 0 L10 0 L8 -16 L-8 -16Z" fill="${B.org}" stroke="${INK}" stroke-width="1.2"/>${[[-14, -34, -30], [0, -44, 0], [14, -34, 30], [-6, -28, -15], [8, -30, 15]].map(([dx, dy, r]) => `<ellipse cx="${dx}" cy="${dy}" rx="5" ry="12" fill="${B.greenL}" stroke="${INK}" stroke-width=".8" transform="rotate(${r} ${dx} ${dy})"/>`).join('')}</g>`;
  if (type === 'farm') { const g = lg(['#BFE3F0', '#EAF6F2']); s += `<defs>${g.def}</defs><rect width="${W}" height="${H}" fill="${g.url}"/><circle cx="214" cy="26" r="14" fill="${B.gold}"/><path d="M0 70 Q60 44 130 66 Q190 84 256 58 L256 ${fl} L0 ${fl}Z" fill="#9CC48A"/><path d="M0 84 Q80 64 160 84 Q210 96 256 80 L256 ${fl} L0 ${fl}Z" fill="#7FAF6E"/>` + [[30, 70], [70, 62], [196, 70], [232, 66]].map(([x, y]) => `<g transform="translate(${x} ${y})"><path d="M0 0 L0 20" stroke="#6B4A2A" stroke-width="2"/><ellipse cx="0" cy="-4" rx="12" ry="10" fill="${B.greenM}"/>${[[-5, -2], [4, -6], [2, 2]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="2.2" fill="${B.cherry}"/>`).join('')}</g>`).join('') + floor('#8A6A44', '#6E5234'); }
  if (type === 'sack') s += wall('#E9DCC6', '#D9C6A6') + [[30, 'UGANDA'], [226, 'BRAZIL']].map(([x, t]) => `<g transform="translate(${x} ${fl})"><path d="M-24 0 Q-28 -40 -18 -52 L18 -52 Q28 -40 24 0Z" fill="#C9A878" stroke="${INK}" stroke-width="1.2"/><path d="M-18 -52 Q0 -58 18 -52" stroke="${INK}" stroke-width="1.2" fill="none"/><text x="0" y="-24" font-family="Fredoka" font-weight="600" font-size="8" fill="${B.burg}" text-anchor="middle">${t}</text><text x="0" y="-14" font-family="Fredoka" font-size="6" fill="${B.dark}" text-anchor="middle">60 KG</text></g>`).join('') + sign(128, 24, .9) + floor('#A88A62', '#8A6E4A');
  if (type === 'roaster') s += wall('#3A2A22', '#22180F') + `<g transform="translate(206 ${fl})"><rect x="-30" y="-48" width="60" height="48" rx="6" fill="#B33A2E" stroke="${INK}" stroke-width="1.4"/><circle cx="0" cy="-26" r="15" fill="#22180F" stroke="#C9D3DE" stroke-width="3"/><path d="M-6 -48 L-6 -70 L10 -70 L10 -48" fill="#C9D3DE" stroke="${INK}"/></g>` + Array.from({ length: 16 }, (_, i) => `<ellipse cx="${20 + (i * 37) % 150}" cy="${14 + (i * 23) % 60}" rx="3" ry="4" fill="${B.roastL}" opacity=".55" transform="rotate(${i * 40} ${20 + (i * 37) % 150} ${14 + (i * 23) % 60})"/>`).join('') + floor('#4A372A', '#3A2A20');
  if (type === 'bar') s += wall(B.paper, B.cream) + `<rect x="0" y="${fl - 26}" width="${W}" height="26" fill="${B.green}" stroke="${INK}" stroke-width="1.2"/><rect x="0" y="${fl - 30}" width="${W}" height="5" fill="#C9A878" stroke="${INK}" stroke-width="1"/>` + `<g transform="translate(206 ${fl - 30})"><rect x="-34" y="-40" width="68" height="40" rx="4" fill="#C9D3DE" stroke="${INK}" stroke-width="1.4"/><rect x="-28" y="-34" width="56" height="10" fill="${B.green}"/>${[-14, 14].map(x => `<rect x="${x - 5}" y="-22" width="10" height="8" fill="#333"/>`).join('')}</g>` + sign(50, 26, .9) + `<g transform="translate(120 18)">${['ESPRESSO', 'CORTADO', 'FLAT WHITE'].map((t, i) => `<text x="0" y="${i * 10}" font-family="Fredoka" font-size="8" fill="${B.dark}">${t}</text>`).join('')}</g>` + floor('#C9A878', '#B08E60');
  if (type === 'latte') s += wall('#F3E2C8', '#E9D2AE') + `<rect x="0" y="${fl - 22}" width="${W}" height="22" fill="${B.cream}" stroke="${INK}" stroke-width="1.2"/>` + [[36, fl - 22], [220, fl - 22]].map(([x, y]) => latte(x, y - 13, .7)).join('') + `<g transform="translate(200 30)">${hrt(0, 0, 9, B.burgL)}</g>` + sign(64, 28, .9) + floor('#C9A878', '#B08E60');
  if (type === 'terrace') { const g = lg(['#1F3B5A', '#4A6E8A']); s += `<defs>${g.def}</defs><rect width="${W}" height="${H}" fill="${g.url}"/><rect x="150" y="10" width="96" height="${fl - 10}" fill="#2A2A2A"/>` + `<g filter="url(#bglow)">${fT(198, 52, 20, '#fff', '4beans')}</g>` + Array.from({ length: 8 }, (_, i) => `<circle cx="${10 + i * 18}" cy="${12 + (i % 2) * 6}" r="3" fill="${B.gold}" filter="url(#bglow)"/>`).join('') + `<path d="M0 10 Q70 24 146 10" stroke="#555" stroke-width="1" fill="none"/>` + plant(20, fl, 1) + plant(136, fl, .8) + [[52, fl], [226, fl]].map(([x, y]) => `<g transform="translate(${x} ${y})"><path d="M-8 0 L-8 -14 L8 -14 L8 0 M-10 -14 L10 -14 M8 -14 L8 -28" stroke="${B.gold}" stroke-width="3" fill="none"/></g>`).join('') + floor('#8A8478', '#6E6A60'); }
  if (type === 'v60') s += wall(B.blueL, '#E6EFF3') + `<g opacity=".5" fill="${B.blue}"><path d="M20 26 Q34 14 54 20 Q58 34 44 40 Q28 40 20 26Z"/><path d="M70 44 Q84 38 92 50 Q88 66 78 64 Q68 56 70 44Z"/><path d="M110 18 Q140 10 170 22 Q176 40 150 44 Q122 40 110 18Z"/></g>` + [['UGANDA', 62, 24], ['BRAZIL', 44, 62], ['COLOMBIA', 10, 44]].map(([t, x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="${B.burg}"/><text x="${x + 5}" y="${y + 3}" font-family="Fredoka" font-size="7" fill="${B.dark}">${t}</text>`).join('') + `<rect x="0" y="${fl - 22}" width="${W}" height="22" fill="#C9A878" stroke="${INK}" stroke-width="1.2"/>` + [200, 232].map(x => v60(x, fl - 52, .7)).join('') + floor('#8A6A44', '#6E5234');
  if (type === 'wifi') s += wall('#E8D6BE', '#D6BE9E') + `<rect x="18" y="12" width="56" height="40" rx="3" fill="${B.green}" stroke="#8A5A36" stroke-width="3"/><g transform="translate(46 36)" fill="none" stroke="${B.cream}" stroke-width="3" stroke-linecap="round"><path d="M-14 -4 Q0 -16 14 -4"/><path d="M-8 2 Q0 -6 8 2"/><circle cx="0" cy="7" r="2" fill="${B.cream}" stroke="none"/></g><text x="46" y="64" font-family="Caveat" font-weight="700" font-size="11" fill="${B.dark}" text-anchor="middle">free Wi-Fi</text>` + `<g transform="translate(222 ${fl})"><path d="M0 0 L0 -56" stroke="${INK}" stroke-width="2"/><path d="M-14 -56 L14 -56 L8 -72 L-8 -72Z" fill="${B.org}" stroke="${INK}"/><ellipse cx="0" cy="-50" rx="26" ry="10" fill="${B.gold}" opacity=".3"/></g>` + plant(180, fl, .9) + `<rect x="0" y="${fl - 18}" width="${W}" height="18" fill="#8A5A36" opacity=".25"/>` + floor('#9A7A58', '#86684A');
  if (type === 'workshop') s += wall('#FBF6EF', '#F1E6D6') + [[30, B.burgL], [76, B.blueL], [196, B.orgL]].map(([x, c], i) => `<g transform="translate(${x} ${fl})"><path d="M-16 0 L-6 -54 M16 0 L6 -54 M0 -54 L0 0" stroke="#8A5A36" stroke-width="2.4"/><rect x="-16" y="-50" width="32" height="26" fill="#fff" stroke="${INK}" stroke-width="1"/><path d="M-12 -30 Q-4 ${-46 + i * 4} 4 -36 Q10 -30 12 -40" stroke="${c}" stroke-width="4" fill="none"/></g>`).join('') + `<g transform="translate(232 26)">${palette(0, 0, .8)}</g>` + `<text x="128" y="22" font-family="Caveat" font-weight="700" font-size="16" fill="${B.burg}" text-anchor="middle">Workshop night</text>` + floor('#C9A878', '#B08E60');
  if (type === 'stage') { const g = lg([B.green, '#0A2622']); s += `<defs>${g.def}</defs><rect width="${W}" height="${H}" fill="${g.url}"/><rect width="${W}" height="${H}" fill="url(#bbeans)"/>` + [40, 216].map(x => `<path d="M${x} 0 L${x - 34} ${fl} L${x + 34} ${fl}Z" fill="#FFF3C4" opacity=".12"/>`).join('') + Array.from({ length: 22 }, (_, i) => `<rect x="${(i * 41) % W}" y="${(i * 23) % (fl - 10)}" width="3" height="6" fill="${[B.gold, B.org, '#fff', B.burgL][i % 4]}" transform="rotate(${i * 33} ${(i * 41) % W} ${(i * 23) % (fl - 10)})"/>`).join('') + `<rect y="${fl}" width="${W}" height="14" fill="${B.goldD}"/><path d="M0 ${fl} L${W} ${fl}" stroke="${INK}" stroke-width="1.2"/>`; }
  if (type === 'ginger') { const g = lg(['#1A1A2A', '#2A2A40']); s += `<defs>${g.def}</defs><rect width="${W}" height="${H}" fill="${g.url}"/><path d="M40 40 L128 4 L216 40Z" fill="#8A5A36" stroke="#fff" stroke-width="2"/><circle cx="128" cy="26" r="9" fill="#fff"/><path d="M128 17 A9 9 0 0 1 137 26 L128 26Z M128 35 A9 9 0 0 1 119 26 L128 26Z" fill="${B.red}"/>` + [46, 210].map(x => `<rect x="${x - 4}" y="40" width="8" height="${fl - 40}" fill="#fff"/>${[0, 1, 2, 3].map(i => `<path d="M${x - 4} ${48 + i * 14} L${x + 4} ${42 + i * 14}" stroke="${B.red}" stroke-width="3"/>`).join('')}`).join('') + Array.from({ length: 10 }, (_, i) => `<circle cx="${56 + i * 16}" cy="${44 + (i % 3) * 5}" r="3" fill="${[B.red, B.gold, '#fff'][i % 3]}"/>`).join('') + `<rect x="50" y="${fl - 30}" width="156" height="30" fill="#8A5A36" stroke="#fff" stroke-width="1.6"/>` + [80, 128, 176].map(x => `<g transform="translate(${x} ${fl - 15})" stroke="#fff" stroke-width="1.6">${[0, 60, 120].map(r => `<path d="M0 -9 L0 9" transform="rotate(${r})"/>`).join('')}</g>`).join('') + `<rect y="${fl}" width="${W}" height="14" fill="#5A5A5A"/>`; }
  if (type === 'ramadan') { const g = lg([B.night, '#21403A']); s += `<defs>${g.def}</defs><rect width="${W}" height="${H}" fill="${g.url}"/><path d="M214 14 a14 14 0 1 0 12 22 a11 11 0 1 1 -12 -22Z" fill="${B.gold}"/>` + [30, 70, 110, 150].map((x, i) => `<path d="M${x} 0 L${x} ${16 + i % 2 * 8}" stroke="${B.gold}" stroke-width="1"/><path d="M${x - 5} ${16 + i % 2 * 8} L${x + 5} ${16 + i % 2 * 8} L${x + 6} ${26 + i % 2 * 8} L${x - 6} ${26 + i % 2 * 8}Z" fill="${[B.gold, B.burgL, B.org, B.sage][i]}" stroke="${INK}" stroke-width="1"/>`).join('') + `<rect y="${fl}" width="${W}" height="14" fill="#0E1C18"/>`; }
  if (type === 'summer') { const g = lg(['#7FD3F2', '#C9EEFA']); s += `<defs>${g.def}</defs><rect width="${W}" height="${H}" fill="${g.url}"/><circle cx="210" cy="24" r="14" fill="${B.gold}"/>` + plant(30, fl, 1.1) + plant(226, fl, 1) + `<rect y="${fl - 16}" width="${W}" height="16" fill="#4FB3D9" opacity=".8"/>` + floor('#EAD9B8', '#D6C29A'); }
  if (type === 'autumn') s += wall('#F6D3A0', '#E9B06A') + Array.from({ length: 14 }, (_, i) => `<ellipse cx="${(i * 47) % W}" cy="${(i * 19) % (fl - 6)}" rx="5" ry="3" fill="${[B.org, B.burg, B.orgD][i % 3]}" transform="rotate(${i * 50} ${(i * 47) % W} ${(i * 19) % (fl - 6)})"/>`).join('') + sign(204, 30, .9) + floor('#B07A4E', '#8A5A36');
  if (type === 'exams') s += wall('#2A3A4A', '#1A2632') + `<rect x="20" y="12" width="110" height="56" rx="3" fill="#2E5A44" stroke="#8A5A36" stroke-width="3"/><text x="75" y="34" font-family="Caveat" font-weight="700" font-size="14" fill="#fff" text-anchor="middle">coffee + Wi-Fi</text><text x="75" y="54" font-family="Caveat" font-weight="700" font-size="14" fill="${B.gold}" text-anchor="middle">= A+</text>` + `<g transform="translate(222 ${fl})"><path d="M0 0 L0 -56" stroke="#fff" stroke-width="2"/><path d="M-14 -56 L14 -56 L8 -72 L-8 -72Z" fill="${B.org}"/><ellipse cx="0" cy="-48" rx="30" ry="14" fill="${B.gold}" opacity=".25"/></g>` + floor('#3A4A5A', '#2A3A4A');
  if (type === 'events') { s += `<rect width="${W}" height="${H}" fill="${B.burg}"/>` + Array.from({ length: 10 }, (_, i) => `<path d="M${i * 30 - 20} 0 L${i * 30 + 10} ${fl}" stroke="#fff" stroke-width="10" opacity=".08"/>`).join('') + Array.from({ length: 12 }, (_, i) => `<path d="M${i * 22} 6 L${i * 22 + 11} 18 L${i * 22 + 22} 6Z" fill="${[B.gold, B.cream, B.blue, B.org][i % 4]}"/>`).join('') + `<text x="20" y="44" font-family="Caveat" font-weight="700" font-size="18" fill="${B.gold}">live tonight</text>` + floor('#5A1426', '#3A0C18'); }
  return s;
}
function bScene(char, type, o = {}) {
  const W = 256, H = o.h || 112, fl = H - 14, k = o.k || .5;
  let s = `<defs>${FILTERS}</defs>` + sceneBg(type, W, H) + (o.back || '');
  s += place(char, 128 + (o.dx || 0), k, fl) + (o.front ? o.front(fl, k) : '');
  if (o.xp !== undefined) s += xpBar(W, H, o.xp);
  return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
}
const phaseScene = (i, mood = 'happy', o = {}) => bScene(phaseChar(i, mood, o.co || {}), PH[i].bg, { k: i < 2 ? .6 : .5, ...o });

const IC = `<svg viewBox="0 0 80 80"><rect width="80" height="80" fill="${B.green}"/>${mono(42, 40, .62, '#fff', 9)}</svg>`;
const ORG = (fg = '#fff') => `<svg viewBox="0 0 150 44" width="120" height="35" style="display:block">${fT(4, 32, 30, fg, '4beans', 'start')}</svg>`;

/* ---------------- Stampet wrapper (generated from the proposal) ---------------- */
{
  const CFG = {"char": "Bunn", "treat": "☕", "color": "#113E39", "color2": "#2A1D17", "fonts": [{"family": "Fredoka", "weight": 500, "url": "/brands/fourbeans/fonts/fredoka500.woff", "fmt": "woff"}, {"family": "Fredoka", "weight": 600, "url": "/brands/fourbeans/fonts/fredoka600.woff", "fmt": "woff"}, {"family": "Fredoka", "weight": 700, "url": "/brands/fourbeans/fonts/fredoka700.woff", "fmt": "woff"}, {"family": "Caveat", "weight": 600, "url": "/brands/fourbeans/fonts/caveat600.woff", "fmt": "woff"}, {"family": "Caveat", "weight": 700, "url": "/brands/fourbeans/fonts/caveat700.woff", "fmt": "woff"}], "extraBgs": ["farm", "sack", "roaster", "bar", "latte", "terrace", "v60", "wifi", "workshop", "stage", "ginger", "ramadan", "summer", "autumn", "exams", "events"], "bgNames": {}, "defs": "BDEFS", "acc": "BACC", "lines": ["Hi hi!", "Tap me again!", "One more visit and I level up 👀", "Don’t forget about me!", "Wheee!", "Best customer ever.", "I was literally just thinking about you."]};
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

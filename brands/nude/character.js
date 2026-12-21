/* Nude Bakery · Bombi. Character module for Stampet (window.ST_CHAR), made from the proposal. Demo, not affiliated. */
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
   NUDE BAKERY · Bombi the Nude Bomb · Wallet Pet proposal
   ===================================================================== */
document.body.className = 'nd';
const INK = '#3A2422';
const NB = { rose: '#D9938B', roseL: '#F2C9C1', roseXL: '#FBE3DC', roseD: '#A9575C', cream: '#FFF6EA', paper: '#FBEEE7', blue: '#3F74C9', blueL: '#9DB8E8', gold: '#E9A64B', goldL: '#F6DDB0', choc: '#5A2E1E', lotus: '#C98A4B', pist: '#93B85A', bueno: '#E8D2A6', orange: '#F2A23A', green: '#6E9F4E', pink: '#F39AB4', yellow: '#FFD45C' };
const SENDER = '[Your name / studio]';
const place = (g, x, k, fl) => `<g transform="translate(${x - 100 * k} ${fl + 3 - 192 * k}) scale(${k})">${g}</g>`;
const scG = (s, sc) => `<g transform="translate(100 192) scale(${sc}) translate(-100 -192)">${s}</g>`;
let INKC = INK;
const st = (w = 3.2) => INKC === 'none' ? '' : `stroke="${INKC}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const LN = () => INKC === 'none' ? NB.roseD : INKC;

const NDEFS = `<svg width="0" height="0" style="position:absolute"><defs>
<filter id="nclay" x="-25%" y="-25%" width="150%" height="150%"><feGaussianBlur in="SourceAlpha" stdDeviation="5" result="b"/><feSpecularLighting in="b" surfaceScale="6" specularConstant=".8" specularExponent="20" lighting-color="#fff" result="sp"><fePointLight x="40" y="-40" z="170"/></feSpecularLighting><feComposite in="sp" in2="SourceAlpha" operator="in" result="sp2"/><feDiffuseLighting in="b" surfaceScale="5" diffuseConstant="1.15" lighting-color="#fff" result="df"><feDistantLight azimuth="225" elevation="50"/></feDiffuseLighting><feComposite in="SourceGraphic" in2="df" operator="arithmetic" k1="1" k2="0" k3="0" k4="0" result="lit"/><feComposite in="lit" in2="sp2" operator="arithmetic" k1="0" k2="1" k3=".5" k4="0" result="out"/><feComposite in="out" in2="SourceAlpha" operator="in"/></filter>
<filter id="nsticker" x="-25%" y="-25%" width="150%" height="150%"><feMorphology in="SourceAlpha" operator="dilate" radius="7" result="d"/><feFlood flood-color="#fff"/><feComposite in2="d" operator="in" result="w"/><feMorphology in="SourceAlpha" operator="dilate" radius="9" result="d2"/><feFlood flood-color="${NB.roseD}"/><feComposite in2="d2" operator="in" result="k"/><feOffset in="k" dy="6" result="o"/><feGaussianBlur in="o" stdDeviation="4" result="ob"/><feComponentTransfer in="ob" result="obs"><feFuncA type="linear" slope=".3"/></feComponentTransfer><feMerge><feMergeNode in="obs"/><feMergeNode in="k"/><feMergeNode in="w"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<pattern id="ndotB" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="2.5" cy="2.5" r="1.9" fill="${NB.blue}"/></pattern>
<pattern id="ndotR" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="2.5" cy="2.5" r="1.8" fill="${NB.rose}"/></pattern>
</defs></svg>`;

/* ---------------- bits ---------------- */
const spark = (x, y, r, c = NB.yellow) => `<path d="M${x} ${y - r} L${x + r * .25} ${y - r * .25} L${x + r} ${y} L${x + r * .25} ${y + r * .25} L${x} ${y + r} L${x - r * .25} ${y + r * .25} L${x - r} ${y} L${x - r * .25} ${y - r * .25}Z" fill="${c}" ${st(1.4)}/>`;
const hrt = (x, y, r, c = NB.pink) => `<path d="M${x} ${y + r * .9} C${x - r * 1.6} ${y - r * .2} ${x - r * .8} ${y - r * 1.4} ${x} ${y - r * .45} C${x + r * .8} ${y - r * 1.4} ${x + r * 1.6} ${y - r * .2} ${x} ${y + r * .9}Z" fill="${c}" ${st(1.4)}/>`;
const zz = (x, y) => `<text x="${x}" y="${y}" font-family="ui-rounded" font-weight="800" font-size="16" fill="${NB.blue}">z</text><text x="${x + 10}" y="${y - 12}" font-family="ui-rounded" font-weight="800" font-size="12" fill="${NB.blue}">z</text>`;
const steam = (x, y) => [0, 1, 2].map(i => `<path d="M${x + i * 14} ${y} q-5 -7 0 -14 q5 -7 0 -14" stroke="${NB.roseD}" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".55"/>`).join('');
const feet = (xl, xr, y, c) => `<ellipse cx="${xl}" cy="${y}" rx="11" ry="6" fill="${c}" ${st(2.8)}/><ellipse cx="${xr}" cy="${y}" rx="11" ry="6" fill="${c}" ${st(2.8)}/><path d="M${xl - 6} ${y - 2} l0 3 M${xl - 2} ${y - 3} l0 3 M${xr + 2} ${y - 3} l0 3 M${xr + 6} ${y - 2} l0 3" stroke="${LN()}" stroke-width="1.2" opacity=".6"/>`;
const arm = (x1, y1, x2, y2, c, bend = 8) => `<path d="M${x1} ${y1} Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + bend} ${x2} ${y2}" fill="none" stroke="${LN()}" stroke-width="3.4" stroke-linecap="round"/><circle cx="${x2}" cy="${y2}" r="5.5" fill="${c}" ${st(2.4)}/>`;
function nface(cx, cy, mood = 'happy', k = 1) {
  const ex = 12 * k; let s = '';
  const cheeks = `<ellipse cx="${cx - ex - 7 * k}" cy="${cy + 8 * k}" rx="${5.5 * k}" ry="${3.2 * k}" fill="${NB.pink}" opacity=".75"/><ellipse cx="${cx + ex + 7 * k}" cy="${cy + 8 * k}" rx="${5.5 * k}" ry="${3.2 * k}" fill="${NB.pink}" opacity=".75"/>`;
  if (mood === 'thriving') s += `<path d="M${cx - ex - 5 * k} ${cy + 1 * k} Q${cx - ex} ${cy - 6 * k} ${cx - ex + 5 * k} ${cy + 1 * k} M${cx + ex - 5 * k} ${cy + 1 * k} Q${cx + ex} ${cy - 6 * k} ${cx + ex + 5 * k} ${cy + 1 * k}" stroke="${INK}" stroke-width="${3 * k}" fill="none" stroke-linecap="round"/><path d="M${cx - 7 * k} ${cy + 6 * k} L${cx + 7 * k} ${cy + 6 * k} Q${cx + 6 * k} ${cy + 16 * k} ${cx} ${cy + 16 * k} Q${cx - 6 * k} ${cy + 16 * k} ${cx - 7 * k} ${cy + 6 * k}Z" fill="${INK}"/><path d="M${cx - 3.5 * k} ${cy + 13.5 * k} Q${cx} ${cy + 10 * k} ${cx + 3.5 * k} ${cy + 13.5 * k}" fill="#F07A86"/>` + cheeks;
  else if (mood === 'sleepy') s += `<path d="M${cx - ex - 5 * k} ${cy} Q${cx - ex} ${cy + 4 * k} ${cx - ex + 5 * k} ${cy} M${cx + ex - 5 * k} ${cy} Q${cx + ex} ${cy + 4 * k} ${cx + ex + 5 * k} ${cy}" stroke="${INK}" stroke-width="${2.8 * k}" fill="none" stroke-linecap="round"/><ellipse cx="${cx}" cy="${cy + 11 * k}" rx="${3 * k}" ry="${3.6 * k}" fill="${INK}"/>`;
  else {
    const ry = mood === 'okay' ? 3.6 : 5.4, rx = mood === 'okay' ? 3.6 : 4.2;
    s += `<ellipse cx="${cx - ex}" cy="${cy}" rx="${rx * k}" ry="${ry * k}" fill="${INK}"/><ellipse cx="${cx + ex}" cy="${cy}" rx="${rx * k}" ry="${ry * k}" fill="${INK}"/>`;
    if (mood !== 'okay') s += `<circle cx="${cx - ex + 1.4 * k}" cy="${cy - 2 * k}" r="${1.6 * k}" fill="#fff"/><circle cx="${cx + ex + 1.4 * k}" cy="${cy - 2 * k}" r="${1.6 * k}" fill="#fff"/>`;
    if (mood === 'happy') s += `<path d="M${cx - 6 * k} ${cy + 8 * k} Q${cx} ${cy + 14 * k} ${cx + 6 * k} ${cy + 8 * k}" stroke="${INK}" stroke-width="${2.8 * k}" fill="none" stroke-linecap="round"/>` + cheeks;
    if (mood === 'okay') s += `<path d="M${cx - 5 * k} ${cy + 10 * k} L${cx + 5 * k} ${cy + 9 * k}" stroke="${INK}" stroke-width="${2.8 * k}" stroke-linecap="round"/>`;
    if (mood === 'sad') s += `<path d="M${cx - 6 * k} ${cy + 13 * k} Q${cx} ${cy + 7 * k} ${cx + 6 * k} ${cy + 13 * k}" stroke="${INK}" stroke-width="${2.8 * k}" fill="none" stroke-linecap="round"/><path d="M${cx - ex - 6 * k} ${cy - 10 * k} L${cx - ex + 4 * k} ${cy - 7 * k} M${cx + ex + 6 * k} ${cy - 10 * k} L${cx + ex - 4 * k} ${cy - 7 * k}" stroke="${INK}" stroke-width="${2.4 * k}" stroke-linecap="round"/><path d="M${cx + ex + 3 * k} ${cy + 5 * k} q${-3 * k} ${6 * k} 0 ${8 * k} q${3 * k} ${-2 * k} 0 ${-8 * k}Z" fill="#8EC5F0"/>`;
  }
  return s;
}
// continuous-line "nude" wordmark (approximation)
const ND_PATH = 'M2 15 C4 14 5 15 5 18 L5 30 L5 21 C6 16 9 14 11 14 C14 14 15 17 15 21 L15 27 C15 30 17 31 19 30 C20 29 21 20 21 14 L21 25 C21 29 23 31 26 31 C29 31 31 28 31 24 L31 14 L31 27 C31 30 33 31 35 30 C39 28 38 16 45 16 C47 16 48 17 48 18 C46 14 40 14 38 19 C36 25 39 31 44 30 C46 30 48 27 48 24 L48 3 L48 27 C48 30 50 31 52 30 C56 28 62 25 62 21 C62 17 56 17 55 21 C54 25 55 30 60 30 C63 30 65 28 68 26';
const ndLogo = (c = NB.cream, w = 4.6) => `<path d="${ND_PATH}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const ndIcon = (bg = NB.rose) => `<svg viewBox="0 0 80 80"><rect width="80" height="80" fill="${bg}"/><g transform="translate(2 22)">${ndLogo(NB.cream, 4.2)}</g></svg>`;
const IC = ndIcon();
const wave = (W, y, a = 10, c = NB.cream, w = 3, per = 120) => { let d = `M0 ${y}`; for (let x = 0; x < W; x += per) d += ` C${x + per * .25} ${y - a} ${x + per * .25} ${y + a * 1.6} ${x + per * .5} ${y} S${x + per * .85} ${y - a * 1.4} ${x + per} ${y}`; return `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`; };

/* ---------------- Bombi ---------------- */
const FILL = { vanilla: '#FFE9A8', nutella: '#5A2E1E', lotus: '#C98A4B', bueno: '#E8D2A6', pistachio: '#9BC25E', strawberry: '#F28AA6', lemon: '#FFE36E', none: null };
function bombi(p, mood = 'happy', o = {}) {
  const prev = INKC; if (o.flat) INKC = 'none'; else if (o.ink) INKC = o.ink;
  const sc = o.sc ?? [.56, .66, .8, .92, 1, 1, 1, 1, 1, 1.05][p - 1];
  let s = ''; const sad = mood === 'sad';
  if (!o.noShadow) s += `<ellipse cx="100" cy="190" rx="52" ry="6.5" fill="#000" opacity=".12"/>`;
  if (p === 1) { // pinch of flour
    s += feet(84, 116, 184, '#FFFDF8');
    s += `<path d="M38 182 Q44 120 100 106 Q156 120 162 182Z" fill="#FFFDF8" ${st()}/><path d="M64 140 Q70 132 78 134 M118 150 Q126 142 134 146" stroke="#E6DCCC" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    s += nface(100, 152, mood, .95) + [[50, 96], [150, 92], [126, 76], [70, 80]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${2 + i % 2}" fill="#fff" ${st(1)}/>`).join('');
  } else if (p === 2 || p === 3) { // dough
    const c = '#F4E4C9';
    s += feet(82, 118, 184, c) + arm(52, 140, 34, 152, c, 4) + arm(148, 140, 166, 152, c, 4);
    s += p === 2 ? `<path d="M48 170 Q40 112 100 104 Q162 110 152 172 Q100 188 48 170Z" fill="${c}" ${st()}/>` : `<path d="M40 172 Q28 96 100 86 Q174 94 160 174 Q100 192 40 172Z" fill="${c}" ${st()}/>`;
    s += `<ellipse cx="74" cy="${p === 2 ? 124 : 112}" rx="12" ry="7" fill="#fff" opacity=".5" transform="rotate(-20 74 120)"/>`;
    s += nface(100, p === 2 ? 142 : 136, p === 3 && mood === 'happy' ? 'sleepy' : mood, 1);
    if (p === 2) s += `<g transform="translate(150 120) rotate(-30)"><rect x="-26" y="-5" width="52" height="10" rx="5" fill="#E2B07A" ${st(2.4)}/><rect x="-36" y="-3.5" width="11" height="7" rx="3" fill="#C98A4B" ${st(2)}/><rect x="25" y="-3.5" width="11" height="7" rx="3" fill="#C98A4B" ${st(2)}/></g>`;
    if (p === 3) { s += `<path d="M46 104 Q100 70 154 104 L160 122 Q148 112 138 124 Q126 110 112 122 Q100 110 88 122 Q74 110 62 124 Q52 112 40 122Z" fill="${NB.cream}" ${st(2.6)}/>`; for (let i = 0; i < 6; i++) s += `<path d="M${52 + i * 18} ${100 - Math.sin(i / 5 * Math.PI) * 18} L${58 + i * 18} ${116}" stroke="${NB.rose}" stroke-width="4" opacity=".8"/>`; if (mood !== 'sad') s += zz(150, 70); }
  } else {
    const body = sad ? '#E1B077' : '#E9A64B', bodyL = '#F2BE6C';
    const ry = sad ? 38 : 46, cy = sad ? 144 : 136;
    s += feet(80, 120, 184, body);
    const up = mood === 'thriving';
    s += arm(50, cy + 4, up ? 28 : 34, up ? cy - 34 : cy + 20, body, up ? -6 : 6) + arm(150, cy + 4, up ? 172 : 166, up ? cy - 34 : cy + 20, body, up ? -6 : 6);
    s += `<ellipse cx="100" cy="${cy}" rx="54" ry="${ry}" fill="${body}" ${st()}/>`;
    s += `<path d="M47 ${cy + 2} Q100 ${cy + 20} 153 ${cy + 2} L153 ${cy + 10} Q100 ${cy + 28} 47 ${cy + 10}Z" fill="${NB.goldL}"/>`;
    s += `<ellipse cx="78" cy="${cy - 22}" rx="16" ry="8" fill="${bodyL}" opacity=".8" transform="rotate(-18 78 ${cy - 22})"/>`;
    const fl = FILL[o.fill || (p === 4 ? 'none' : ['vanilla', 'nutella', 'lotus', 'bueno', 'pistachio', 'vanilla'][p - 5])];
    if (fl) s += `<path d="M150 ${cy - 10} Q168 ${cy - 14} 166 ${cy} Q170 ${cy + 12} 152 ${cy + 10}Z" fill="${fl}" ${st(2.6)}/>`;
    if (p >= 4 && !o.noSugar) s += Array.from({ length: 22 }, (_, i) => { const a = i * 2.39, r = 14 + (i * 7) % 36; return `<rect x="${100 + Math.cos(a) * r * 1.2}" y="${cy - 4 + Math.sin(a) * r * .75}" width="2.4" height="2.4" fill="#fff" opacity=".9" transform="rotate(${i * 30} ${100 + Math.cos(a) * r * 1.2} ${cy + Math.sin(a) * r * .75})"/>`; }).join('');
    s += nface(100, cy - 2, mood, 1);
    // toppings
    if (p === 6 || o.top === 'nutella') s += `<path d="M58 ${cy - 30} Q70 ${cy - 46} 100 ${cy - 47} Q130 ${cy - 46} 142 ${cy - 30} Q136 ${cy - 22} 132 ${cy - 30} Q126 ${cy - 16} 120 ${cy - 32} Q112 ${cy - 24} 104 ${cy - 34} Q96 ${cy - 22} 88 ${cy - 34} Q80 ${cy - 18} 74 ${cy - 32} Q66 ${cy - 22} 58 ${cy - 30}Z" fill="${NB.choc}" ${st(2.4)}/>`;
    if (p === 7) s += `<g transform="translate(104 ${cy - 52}) rotate(-12)"><rect x="-26" y="-11" width="52" height="22" rx="4" fill="${NB.lotus}" ${st(2.6)}/>${[-16, -6, 4, 14].map(x => `<circle cx="${x}" cy="0" r="2" fill="#A8692E"/>`).join('')}<rect x="-22" y="-7" width="44" height="14" rx="2" fill="none" stroke="#A8692E" stroke-width="1.2"/></g>`;
    if (p === 8) s += `<path d="M60 ${cy - 32} Q100 ${cy - 52} 140 ${cy - 32}" stroke="${NB.choc}" stroke-width="5" fill="none" stroke-dasharray="10 7" stroke-linecap="round"/><g transform="translate(100 ${cy - 56}) rotate(8)"><path d="M-34 -6 Q-28 -16 -17 -8 Q-8 -18 0 -8 Q8 -18 17 -8 Q28 -16 34 -6 L34 8 L-34 8Z" fill="${NB.bueno}" ${st(2.6)}/><path d="M-34 4 L34 4" stroke="${NB.choc}" stroke-width="5"/></g>`;
    if (p === 9) s += `<path d="M56 ${cy - 30} Q100 ${cy - 54} 144 ${cy - 30} Q100 ${cy - 40} 56 ${cy - 30}Z" fill="#B9D97A" ${st(2.2)}/>` + Array.from({ length: 12 }, (_, i) => `<path d="M${62 + i * 7} ${cy - 40 - Math.sin(i / 11 * Math.PI) * 10} q4 -14 -2 -24" stroke="${NB.orange}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`).join('') + Array.from({ length: 10 }, (_, i) => `<circle cx="${66 + i * 7.5}" cy="${cy - 38 - Math.sin(i / 9 * Math.PI) * 9}" r="2.4" fill="${NB.green}"/>`).join('');
    if (p === 10) {
      s += `<path d="M54 ${cy - 30} Q100 ${cy - 56} 146 ${cy - 30} Q100 ${cy - 40} 54 ${cy - 30}Z" fill="${NB.pink}" ${st(2.2)}/>` + Array.from({ length: 9 }, (_, i) => `<circle cx="${64 + i * 9}" cy="${cy - 38 - Math.sin(i / 8 * Math.PI) * 9}" r="2.8" fill="${['#fff', NB.yellow, NB.blueL][i % 3]}" ${st(1)}/>`).join('');
      s += `<g transform="translate(62 ${cy - 102}) scale(1)">${ndLogo(NB.cream, 9)}${ndLogo(INKC === 'none' ? NB.roseD : INK, 2)}</g>`;
      s += `<g transform="translate(100 ${cy + 30}) rotate(-8)"><path d="M-62 4 Q-50 -10 -30 -6 Q-16 -16 0 -10 Q16 -16 30 -6 Q50 -10 62 4 Q40 16 0 14 Q-40 16 -62 4Z" fill="#F2A33A" ${st(2.6)}/>${[-40, -18, 4, 26].map(x => `<path d="M${x} -6 Q${x + 6} 4 ${x + 2} 12" stroke="#C47A1E" stroke-width="2" fill="none"/>`).join('')}</g>`;
    }
    if (o.acc) o.acc.forEach(a => { s += ACC[a] ? ACC[a](cy) : ''; });
    if (sad) s += `<circle cx="66" cy="186" r="2.4" fill="#E1B077"/><circle cx="140" cy="185" r="2" fill="#E1B077"/><circle cx="150" cy="188" r="1.6" fill="#E1B077"/>`;
  }
  if (mood === 'thriving' && !o.quiet) s += steam(84, 64) + spark(34, 70, 8) + spark(170, 60, 6, NB.blueL) + hrt(164, 92, 6);
  if (mood === 'sleepy' && !o.quiet && p >= 4) s += zz(150, 70);
  INKC = prev;
  return scG(s, sc);
}
const ACC = {
  bow: cy => `<g transform="translate(132 ${cy - 46})"><path d="M0 0 L-13 -9 L-13 9Z M0 0 L13 -9 L13 9Z" fill="${NB.pink}" ${st(2.4)}/><circle r="4" fill="${NB.pink}" ${st(2)}/></g>`,
  shades: cy => `<g transform="translate(100 ${cy - 4})"><path d="M-30 -8 L-4 -8 L-6 6 Q-18 10 -28 4Z" fill="#1A1A1E" ${st(2.4)}/><path d="M30 -8 L4 -8 L6 6 Q18 10 28 4Z" fill="#1A1A1E" ${st(2.4)}/><path d="M-4 -6 L4 -6" stroke="${INK}" stroke-width="3"/></g>`,
  fanous: cy => `<g transform="translate(176 ${cy + 4})"><path d="M0 -26 L0 -18" stroke="${INK}" stroke-width="2.4"/><path d="M-10 -18 L10 -18 L13 -8 L9 12 L-9 12 L-13 -8Z" fill="${NB.yellow}" ${st(2.4)}/><path d="M-6 -10 L6 -10 L5 6 L-5 6Z" fill="#FFF3B0"/></g>`,
  scarf: cy => `<path d="M52 ${cy + 16} Q100 ${cy + 30} 148 ${cy + 16} L148 ${cy + 28} Q100 ${cy + 42} 52 ${cy + 28}Z" fill="${NB.blue}" ${st(2.6)}/><path d="M124 ${cy + 28} L130 ${cy + 52} L118 ${cy + 52} L114 ${cy + 30}" fill="${NB.blue}" ${st(2.6)}/>`,
  beanie: cy => `<path d="M62 ${cy - 38} Q62 ${cy - 74} 100 ${cy - 74} Q138 ${cy - 74} 138 ${cy - 38}Z" fill="${NB.blue}" ${st(2.8)}/><rect x="58" y="${cy - 44}" width="84" height="12" rx="5" fill="#2E5DA8" ${st(2.6)}/><circle cx="100" cy="${cy - 76}" r="8" fill="${NB.cream}" ${st(2.4)}/>`,
  sunhat: cy => `<ellipse cx="100" cy="${cy - 40}" rx="58" ry="10" fill="#F6DB8A" ${st(2.6)}/><path d="M72 ${cy - 42} Q72 ${cy - 68} 100 ${cy - 68} Q128 ${cy - 68} 128 ${cy - 42}Z" fill="#F6DB8A" ${st(2.6)}/><path d="M73 ${cy - 48} L127 ${cy - 48}" stroke="${NB.rose}" stroke-width="5"/>`,
  rose: cy => `<g transform="translate(172 ${cy - 6}) rotate(12)"><path d="M0 0 L0 30" stroke="#3E8A3A" stroke-width="3"/><circle r="8" fill="#E04A5A" ${st(2)}/></g>`,
  book: cy => `<g transform="translate(172 ${cy + 6}) rotate(10)"><rect x="-14" y="-16" width="28" height="32" rx="2" fill="${NB.blue}" ${st(2.4)}/><rect x="-10" y="-12" width="20" height="5" fill="${NB.cream}"/></g>`,
  tin: cy => `<g transform="translate(172 ${cy + 8})"><rect x="-17" y="-16" width="34" height="28" rx="4" fill="${NB.rose}" ${st(2.4)}/><rect x="-19" y="-20" width="38" height="7" rx="3" fill="${NB.roseD}" ${st(2)}/><g transform="translate(-14 -6) scale(.36)">${ndLogo(NB.cream, 6)}</g></g>`,
  crown: cy => `<path d="M72 ${cy - 44} L74 ${cy - 70} L88 ${cy - 54} L100 ${cy - 76} L112 ${cy - 54} L126 ${cy - 70} L128 ${cy - 44}Z" fill="${NB.yellow}" ${st(2.6)}/>`
};

/* ---------------- family, crew, pets ---------------- */
function coco(mood = 'happy', sc = .9, o = {}) { // the cookie
  const c = o.c || '#D79A55'; let s = `<ellipse cx="100" cy="190" rx="44" ry="6" fill="#000" opacity=".12"/>` + feet(84, 116, 184, c) + arm(56, 136, 38, 150, c, 4) + arm(144, 136, 162, 150, c, 4);
  s += `<path d="M54 130 Q52 88 100 84 Q150 86 148 132 Q150 176 100 178 Q52 178 54 130Z" fill="${c}" ${st()}/>`;
  (o.chunks || [[72, 104, '#4A2416'], [128, 110, '#4A2416'], [70, 156, '#4A2416'], [132, 154, '#4A2416'], [102, 166, '#4A2416'], [112, 96, '#4A2416']]).forEach(([x, y, cc]) => s += `<path d="M${x - 6} ${y} L${x} ${y - 6} L${x + 7} ${y - 1} L${x + 3} ${y + 6} L${x - 4} ${y + 5}Z" fill="${cc}" ${st(1.4)}/>`);
  s += nface(100, 130, mood, .95);
  if (o.bow) s += ACC.bow(132 - 4);
  if (o.glasses) s += `<circle cx="88" cy="128" r="11" fill="none" stroke="${INK}" stroke-width="2.6"/><circle cx="112" cy="128" r="11" fill="none" stroke="${INK}" stroke-width="2.6"/><path d="M99 128 L101 128" stroke="${INK}" stroke-width="2.6"/>`;
  return scG(s, sc);
}
function croissant(mood = 'happy', sc = .85) {
  let s = `<ellipse cx="100" cy="190" rx="50" ry="6" fill="#000" opacity=".12"/>` + feet(84, 116, 184, '#F2A33A');
  [[-58, 132, 16, 22, -40], [-30, 118, 22, 30, -18], [30, 118, 22, 30, 18], [58, 132, 16, 22, 40]].forEach(([dx, cy, rx, ry, r]) => s += `<ellipse cx="${100 + dx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#F2A33A" transform="rotate(${r} ${100 + dx} ${cy})" ${st()}/>`);
  s += `<ellipse cx="100" cy="114" rx="27" ry="36" fill="#F6B552" ${st()}/><path d="M86 92 Q100 86 114 92" stroke="#C47A1E" stroke-width="2.6" fill="none"/>` + nface(100, 118, mood, .82);
  return scG(s, sc);
}
function bagelLox(mood = 'happy', sc = .85) {
  let s = `<ellipse cx="100" cy="190" rx="46" ry="6" fill="#000" opacity=".12"/>` + feet(84, 116, 184, '#D99A55');
  s += `<ellipse cx="100" cy="150" rx="52" ry="22" fill="#D99A55" ${st()}/><path d="M48 138 Q100 150 152 138 Q154 124 148 120 Q100 132 52 120 Q46 126 48 138Z" fill="#F28C64" ${st(2.4)}/><path d="M50 122 Q100 134 150 122" stroke="#fff" stroke-width="2" opacity=".6" fill="none"/><ellipse cx="100" cy="106" rx="52" ry="22" fill="#D99A55" ${st()}/>` + [[72, 96], [90, 90], [118, 92], [132, 100], [104, 112]].map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="2.6" ry="1.4" fill="#FFF6DE" transform="rotate(${i * 40} ${x} ${y})"/>`).join('') + nface(100, 150, mood, .78);
  return scG(s, sc);
}
function shake(mood = 'happy', sc = .85) {
  let s = `<ellipse cx="100" cy="190" rx="40" ry="6" fill="#000" opacity=".12"/>` + feet(86, 114, 184, NB.roseL);
  s += `<path d="M62 84 L138 84 L128 176 L72 176Z" fill="#FFF8F2" ${st()}/><path d="M66 112 L134 112 L128 176 L72 176Z" fill="#C9A38A"/><path d="M62 84 L138 84 L128 176 L72 176Z" fill="none" ${st()}/><path d="M58 84 Q60 60 84 64 Q96 46 116 60 Q142 58 142 84Z" fill="#FFFDF8" ${st(2.8)}/><path d="M118 62 L132 18" stroke="${NB.blue}" stroke-width="7" stroke-linecap="round"/><circle cx="82" cy="60" r="14" fill="#D79A55" ${st(2.4)}/><circle cx="78" cy="56" r="2.6" fill="#4A2416"/><circle cx="86" cy="64" r="2.4" fill="#4A2416"/>` + nface(100, 132, mood, .8);
  return scG(s, sc);
}
function dog(o = {}) { // Pretzel the dachshund
  let s = `<ellipse cx="100" cy="190" rx="56" ry="6" fill="#000" opacity=".12"/>`;
  s += `<path d="M44 150 Q30 136 40 126" stroke="${INK}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M44 150 Q30 136 40 126" stroke="#A8692E" stroke-width="4.5" fill="none" stroke-linecap="round"/>`;
  s += [62, 80, 118, 136].map(x => `<rect x="${x - 6}" y="158" width="12" height="28" rx="5" fill="#8E5626" ${st(2.6)}/>`).join('');
  s += `<rect x="44" y="128" width="104" height="44" rx="22" fill="#A8692E" ${st()}/><path d="M120 128 L140 132" stroke="${NB.blue}" stroke-width="6"/>`;
  s += `<g transform="translate(132 148) scale(.9)"><path d="M0 0 C-14 -14 -16 6 0 10 C16 6 14 -14 0 0Z" fill="none" stroke="#7A4A1E" stroke-width="5"/><path d="M0 0 C-14 -14 -16 6 0 10 C16 6 14 -14 0 0Z" fill="none" stroke="#C9864A" stroke-width="3"/></g>`;
  s += `<ellipse cx="150" cy="112" rx="26" ry="23" fill="#A8692E" ${st()}/><ellipse cx="172" cy="122" rx="12" ry="9" fill="#C9935A" ${st(2.6)}/><ellipse cx="182" cy="118" rx="4.5" ry="3.5" fill="${INK}"/><path d="M134 96 Q120 106 126 134 Q138 130 140 104Z" fill="#6E3F18" ${st(2.6)}/><ellipse cx="156" cy="108" rx="3.6" ry="4.6" fill="${INK}"/><circle cx="157" cy="106" r="1.3" fill="#fff"/>`;
  if (o.cup) s += `<g transform="translate(184 172)"><path d="M-10 -14 L10 -14 L8 8 L-8 8Z" fill="#fff" ${st(2.2)}/><path d="M-11 -16 Q0 -26 11 -16Z" fill="#FFF8F0" ${st(2)}/></g>`;
  return scG(s, o.sc || 1);
}
function cat(o = {}) { // Lotus the cat
  const c = '#D9A066'; let s = `<ellipse cx="100" cy="190" rx="48" ry="6" fill="#000" opacity=".12"/>`;
  s += `<path d="M138 170 Q170 160 160 130" stroke="${INK}" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M138 170 Q170 160 160 130" stroke="${c}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
  s += `<path d="M58 186 Q52 130 100 128 Q148 130 142 186Z" fill="${c}" ${st()}/><path d="M80 150 Q100 162 120 150" stroke="#B57A3E" stroke-width="3" fill="none"/>`;
  s += `<path d="M64 92 L66 56 L88 76Z M136 92 L134 56 L112 76Z" fill="${c}" ${st()}/><path d="M70 82 L70 64 L82 76Z M130 82 L130 64 L118 76Z" fill="${NB.pink}"/><ellipse cx="100" cy="102" rx="40" ry="32" fill="${c}" ${st()}/><path d="M92 74 L94 84 M100 72 L100 84 M108 74 L106 84" stroke="#B57A3E" stroke-width="3"/>`;
  s += nface(100, 104, o.mood || 'happy', .82) + `<path d="M60 108 L44 104 M60 114 L44 116 M140 108 L156 104 M140 114 L156 116" stroke="${INK}" stroke-width="2"/>`;
  s += `<g transform="translate(100 172)"><rect x="-16" y="-8" width="32" height="14" rx="3" fill="${NB.lotus}" ${st(2)}/>${[-9, -3, 3, 9].map(x => `<circle cx="${x}" cy="-1" r="1.4" fill="#A8692E"/>`).join('')}</g>`;
  return scG(s, o.sc || 1);
}
function squirrel(o = {}) { // Pecan
  const c = '#B9763E'; let s = `<ellipse cx="100" cy="190" rx="46" ry="6" fill="#000" opacity=".12"/>`;
  s += `<path d="M120 178 Q178 170 168 110 Q160 72 128 86 Q150 100 140 130 Q132 156 116 160Z" fill="#C98A4B" ${st()}/><path d="M146 100 Q160 120 150 150" stroke="#E2B07A" stroke-width="4" fill="none" opacity=".7"/>`;
  s += `<ellipse cx="96" cy="152" rx="32" ry="34" fill="${c}" ${st()}/><ellipse cx="96" cy="160" rx="18" ry="20" fill="#F0D2AE"/>`;
  s += `<circle cx="94" cy="104" r="26" fill="${c}" ${st()}/><path d="M74 84 L72 66 L86 80Z M114 84 L118 66 L104 80Z" fill="${c}" ${st(2.4)}/>` + nface(94, 106, o.mood || 'happy', .72);
  s += `<g transform="translate(96 140)"><ellipse rx="12" ry="8" fill="#8A4E24" ${st(2.2)}/><path d="M-10 0 L10 0" stroke="#5A2E1E" stroke-width="1.6"/></g><circle cx="80" cy="140" r="5" fill="${c}" ${st(2)}/><circle cx="112" cy="140" r="5" fill="${c}" ${st(2)}/>` + feet(82, 110, 184, c);
  return scG(s, o.sc || 1);
}
function bluebird(o = {}) { // Blue
  let s = `<ellipse cx="100" cy="190" rx="34" ry="6" fill="#000" opacity=".12"/>`;
  s += `<path d="M66 168 L134 168" stroke="#8A5326" stroke-width="7" stroke-linecap="round"/><path d="M100 186 L100 168" stroke="#8A5326" stroke-width="5"/>`;
  s += `<path d="M126 140 L156 160 L140 168Z" fill="#2E5DA8" ${st(2.6)}/><ellipse cx="100" cy="132" rx="36" ry="34" fill="${NB.blue}" ${st()}/><ellipse cx="96" cy="146" rx="20" ry="16" fill="#DCE8FA"/><path d="M110 120 Q138 130 128 156 Q112 148 110 120Z" fill="#2E5DA8" ${st(2.6)}/>`;
  s += `<path d="M66 118 L52 122 L66 128Z" fill="${NB.orange}" ${st(2.2)}/>` + nface(84, 118, o.mood || 'happy', .62);
  s += `<g transform="translate(148 154)"><path d="M-10 -14 L10 -14 L8 10 L-8 10Z" fill="#fff" ${st(2.2)}/><path d="M-8 -6 L8 -6 L7 8 L-7 8Z" fill="${NB.blueL}"/></g>`;
  return scG(s, o.sc || 1);
}

/* ---------------- phases ---------------- */
const PH = [
  { n: 'Pinch of Flour', t: 'Everyone starts nude', p: 1, bg: 'flour', tag: 'A tiny pile of flour with big plans' },
  { n: 'Lil Dough', t: 'Kneaded with love', p: 2, bg: 'bench', tag: 'Soft, squishy, holding a rolling pin' },
  { n: 'Proofing', t: 'Rising under a towel', p: 3, bg: 'proof', tag: 'Naps under a tea towel and grows' },
  { n: 'Sugar Bomb', t: 'Fried and rolled in sugar', p: 4, bg: 'fryer', tag: 'Golden, sugared, officially a Bomb' },
  { n: 'Vanilla Bomb', t: 'First filling', p: 5, bg: 'display', tag: 'Vanilla cream peeking out' },
  { n: 'Nutella Bomb', t: 'Goes full Nutella', p: 6, bg: 'choco', tag: 'Nutella inside, Nutella on top' },
  { n: 'Lotus Bomb', t: 'Earns a Lotus crown', p: 7, bg: 'lotus', tag: 'A Lotus biscuit worn like a hat' },
  { n: 'Bueno Bomb', t: 'Kinder Bueno era', p: 8, bg: 'bueno', tag: 'A Bueno bar and chocolate stripes' },
  { n: 'Pistachio Bomb', t: 'Kunafa royalty', p: 9, bg: 'pist', tag: 'Pistachio cream and kunafa strands' },
  { n: 'The Nude Bomb', t: 'Unapologetically crafted', p: 10, bg: 'legend', tag: 'A legend wearing only a croissant' }
];
const phaseChar = (i, mood = 'happy', extra = {}) => bombi(PH[i].p, mood, extra);
const INC = [1, 2, 2, 2, 3, 3, 4, 4, 5, 6];
const VIS = []; { let v = 0; for (let ph = 0; ph < 10; ph++) for (let l = 0; l < 5; l++) { v += (ph === 0 && l === 0) ? 1 : INC[ph]; VIS.push(v); } }
const REW = { 1: 'Welcome · free Sugar Bomb', 5: 'Free Milk Chocolate cookie', 10: 'Free Butter Croissant', 15: 'Free Nude Bomb, any flavour', 20: 'Free Iced Spanish Latte', 25: 'Free Box of 4 Cookies', 30: 'Free Pistachio Latte', 35: 'Free giant cookie slice', 40: 'Free bagel of your choice', 45: 'Free Box of 4 Bombs', 50: 'Whole giant cookie pie + a free Bomb every week for a month' };
const EXTRA = { 18: '🍪 Coco appears', 23: '🥐 Crew: Monsieur Beurre', 28: '💍 Bomb wedding', 33: '🥯 Crew: Lox', 36: '👶 Baby Bonbon', 38: '🥤 Crew: Shakey', 41: '👶 Baby Chip', 43: '📦 Box of 2 & 2', 47: '✨ Golden sugar' };
const FILL_EXTRA = ['Sticker', 'New pose', 'Badge', 'Double-XP day', 'Scene item', 'New outfit', 'Secret flavour', 'Priority pickup'];

/* ---------------- scenes ---------------- */
function sceneBg(type, W = 256, H = 112) {
  const fl = H - 14; let s = '';
  const wall = (a, b) => { const g = lg([a, b]); return `<defs>${g.def}</defs><rect width="${W}" height="${H}" fill="${g.url}"/>`; };
  const floor = (c = '#E8CDBF', d = '#D4B2A2') => `<rect y="${fl}" width="${W}" height="14" fill="${c}"/>${Array.from({ length: 10 }, (_, i) => `<rect x="${i * 26}" y="${fl}" width="13" height="14" fill="${d}" opacity=".5"/>`).join('')}<path d="M0 ${fl} L${W} ${fl}" stroke="${INK}" stroke-width="1.2"/>`;
  const bench = (c = '#E2B07A') => `<rect y="${fl - 10}" width="${W}" height="10" fill="${c}" stroke="${INK}" stroke-width="1.2"/><rect y="${fl}" width="${W}" height="14" fill="#C98A4B"/>`;
  const plant = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-9 0 L9 0 L7 -16 L-7 -16Z" fill="${NB.rose}" stroke="${INK}" stroke-width="1.2"/>${[[-14, -30, -30], [0, -40, 0], [14, -30, 30], [-6, -24, -15], [8, -26, 15]].map(([dx, dy, r]) => `<ellipse cx="${dx}" cy="${dy}" rx="6" ry="12" fill="#7FA35E" stroke="${INK}" stroke-width="1" transform="rotate(${r} ${dx} ${dy})"/>`).join('')}</g>`;
  const neonNude = (x, y, k = 1, c = '#FFF6EA') => `<g transform="translate(${x} ${y}) scale(${k})" ><path d="${ND_PATH}" fill="none" stroke="${NB.pink}" stroke-width="7" opacity=".4" filter="url(#glow)"/><path d="${ND_PATH}" fill="none" stroke="${c}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  const cafe = (accent, extra = '') => wall('#F3DCD0', '#E9C6B5') + `<rect y="58" width="${W}" height="${fl - 58}" fill="${accent}" opacity=".9"/><path d="M0 58 L${W} 58" stroke="${INK}" stroke-width="1.2"/><path d="M180 58 L180 22 Q180 6 200 6 Q220 6 220 22 L220 58Z" fill="#F7E9E1" stroke="${INK}" stroke-width="1.2"/>${[24, 40].map(y => `<path d="M184 ${y} L216 ${y}" stroke="${INK}" stroke-width="1"/>`).join('')}<circle cx="192" cy="20" r="5" fill="${NB.gold}" stroke="${INK}" stroke-width="1"/><circle cx="206" cy="36" r="5" fill="#D79A55" stroke="${INK}" stroke-width="1"/>` + neonNude(30, 16, .9) + plant(240, fl, .9) + extra + floor();
  if (type === 'flour') s += wall('#FBEDE3', '#F3D9CB') + [16, 48].map(x => `<g transform="translate(${x} ${fl - 10})"><path d="M0 0 Q-4 -34 6 -40 L28 -40 Q38 -34 34 0Z" fill="#F7F0E4" stroke="${INK}" stroke-width="1.2"/><g transform="translate(5 -26) scale(.32)">${ndLogo(NB.rose, 6)}</g></g>`).join('') + bench() + Array.from({ length: 16 }, (_, i) => `<circle cx="${100 + (i * 37) % 150}" cy="${14 + (i * 19) % 60}" r="${1 + i % 2}" fill="#fff"/>`).join('');
  if (type === 'bench') s += wall('#FBEDE3', '#F3D9CB') + `<rect x="170" y="14" width="66" height="44" rx="4" fill="#F7E9E1" stroke="${INK}" stroke-width="1.2"/>` + [0, 1, 2].map(i => `<path d="M178 ${26 + i * 11} L${222 - i * 8} ${26 + i * 11}" stroke="${NB.rose}" stroke-width="3" stroke-linecap="round"/>`).join('') + bench();
  if (type === 'proof') s += wall('#F9E2D2', '#F0C2AE') + `<rect x="172" y="10" width="68" height="${fl - 20}" rx="4" fill="#E8C3B0" stroke="${INK}" stroke-width="1.2"/>` + [24, 44, 64].map(y => `<path d="M176 ${y} L236 ${y}" stroke="${INK}" stroke-width="1"/>${[186, 202, 218].map(x => `<ellipse cx="${x}" cy="${y - 4}" rx="6" ry="4" fill="#F4E4C9" stroke="${INK}" stroke-width=".8"/>`).join('')}`).join('') + `<circle cx="40" cy="30" r="22" fill="#FFD9A8" opacity=".5" filter="url(#glow)"/>` + bench();
  if (type === 'fryer') s += wall('#FBEDE3', '#F3D9CB') + `<g transform="translate(206 ${fl - 10})"><path d="M-32 -30 L32 -30 L28 0 L-28 0Z" fill="#C0784A" stroke="${INK}" stroke-width="1.4"/><ellipse cx="0" cy="-30" rx="32" ry="6" fill="#F2C24E" stroke="${INK}" stroke-width="1.2"/>${[-14, 2, 16].map(x => `<circle cx="${x}" cy="-31" r="5" fill="${NB.gold}" stroke="${INK}" stroke-width=".8"/>`).join('')}</g><g transform="translate(36 ${fl - 10})"><ellipse cx="0" cy="-4" rx="26" ry="6" fill="#fff" stroke="${INK}" stroke-width="1.2"/>${Array.from({ length: 14 }, (_, i) => `<rect x="${-20 + i * 3}" y="${-8 + i % 3}" width="1.6" height="1.6" fill="${NB.roseD}"/>`).join('')}</g>` + bench();
  if (type === 'display') s += wall('#F3DCD0', '#E9C6B5') + `<rect x="0" y="50" width="${W}" height="${fl - 50}" fill="#E8C3B0"/><rect x="150" y="16" width="96" height="${fl - 16}" fill="#E6F2F2" fill-opacity=".7" stroke="${INK}" stroke-width="1.4"/>` + [40, 66].map(y => `<path d="M150 ${y} L246 ${y}" stroke="${INK}" stroke-width="1"/>${[164, 186, 208, 230].map((x, i) => `<circle cx="${x}" cy="${y - 7}" r="7" fill="${[NB.gold, '#D79A55', NB.gold, '#F2A33A'][i]}" stroke="${INK}" stroke-width=".8"/>`).join('')}`).join('') + neonNude(24, 16, .9) + floor();
  if (type === 'cafe') s += cafe('#E8C3B0');
  if (type === 'choco') s += cafe('#9A5A40', `<path d="M0 58 ${Array.from({ length: 12 }, (_, i) => `Q${i * 22 + 11} ${70 + (i % 3) * 6} ${i * 22 + 22} 58`).join(' ')}" fill="${NB.choc}"/>`);
  if (type === 'lotus') s += cafe('#D9A066');
  if (type === 'bueno') s += cafe('#EAD6AE', Array.from({ length: 8 }, (_, i) => `<path d="M${i * 34} 66 L${i * 34 + 20} 66" stroke="${NB.choc}" stroke-width="3" opacity=".5"/>`).join(''));
  if (type === 'pist') s += cafe('#B9CF8E');
  if (type === 'legend') { const g = lg([NB.rose, NB.roseD]); s += `<defs>${g.def}</defs><rect width="${W}" height="${H}" fill="${g.url}"/>` + wave(W, 30, 8, NB.cream, 2.4, 128) + [40, 216].map(x => `<path d="M${x} 0 L${x - 30} ${fl} L${x + 30} ${fl}Z" fill="#FFF3E0" opacity=".14"/>`).join('') + Array.from({ length: 24 }, (_, i) => `<rect x="${(i * 41) % W}" y="${(i * 23) % (fl - 10)}" width="3" height="6" fill="${[NB.yellow, NB.cream, NB.blueL, '#fff'][i % 4]}" transform="rotate(${i * 33} ${(i * 41) % W} ${(i * 23) % (fl - 10)})"/>`).join('') + `<rect y="${fl}" width="${W}" height="14" fill="#7E3A40"/>`; }
  if (type === 'ramadan') { const g = lg(['#2A1A40', '#5A2E52']); s += `<defs>${g.def}</defs><rect width="${W}" height="${H}" fill="${g.url}"/><path d="M214 14 a14 14 0 1 0 12 22 a11 11 0 1 1 -12 -22Z" fill="${NB.yellow}"/>` + [30, 70, 110, 150].map((x, i) => `<path d="M${x} 0 L${x} ${16 + i % 2 * 8}" stroke="${NB.yellow}" stroke-width="1"/><path d="M${x - 5} ${16 + i % 2 * 8} L${x + 5} ${16 + i % 2 * 8} L${x + 6} ${26 + i % 2 * 8} L${x - 6} ${26 + i % 2 * 8}Z" fill="${NB.yellow}" stroke="${INK}" stroke-width="1"/>`).join('') + `<rect y="${fl}" width="${W}" height="14" fill="#3A2048"/>`; }
  if (type === 'summer') { const g = lg(['#FFC9A8', NB.pink, '#B07AC2']); s += `<defs>${g.def}</defs><rect width="${W}" height="${H}" fill="${g.url}"/><circle cx="196" cy="${fl - 30}" r="22" fill="#FFE27A"/><rect y="${fl - 26}" width="${W}" height="14" fill="#5FB3DC"/><rect y="${fl - 12}" width="${W}" height="${H - fl + 12}" fill="#F4D9A4"/><g transform="translate(36 ${fl})"><path d="M0 0 L4 -54" stroke="${INK}" stroke-width="2.4"/><path d="M-26 -44 Q4 -74 34 -44Z" fill="${NB.blue}" stroke="${INK}" stroke-width="1.4"/></g>`; }
  if (type === 'winter') s += wall('#EEF2F8', '#D6E0EE') + Array.from({ length: 30 }, (_, i) => `<circle cx="${(i * 47) % W}" cy="${(i * 19) % (fl - 6)}" r="${1.2 + i % 3 * .6}" fill="#fff"/>`).join('') + plant(226, fl, .9) + floor('#F4F1EA', '#DAD4C8');
  if (type === 'valentine') s += wall('#FFE3EC', '#FFC4D6') + Array.from({ length: 12 }, (_, i) => hrt((i * 47) % W, 10 + (i * 23) % 60, 4 + i % 3, ['#FF9CBD', NB.pink, '#fff'][i % 3])).join('') + floor('#FFE9F0', '#F7C2D2');
  if (type === 'park') s += wall('#CFE6F4', '#EAF4E4') + `<circle cx="210" cy="24" r="12" fill="#FFE27A"/>` + [0, 1, 2].map(i => `<path d="M${-20 + i * 100} ${fl} Q${30 + i * 100} ${fl - 40} ${90 + i * 100} ${fl}" fill="${['#9ECF86', '#8BC274', '#A9D892'][i]}"/>`).join('') + `<rect y="${fl}" width="${W}" height="14" fill="#7FB56A"/>`;
  return s;
}
function ndScene(char, type, o = {}) {
  const W = 256, H = o.h || 112, fl = H - 14, k = o.k || .5;
  let s = `<defs>${FILTERS}</defs>` + sceneBg(type, W, H) + (o.back || '');
  s += place(char, 128 + (o.dx || 0), k, fl) + (o.front ? o.front(fl, k) : '');
  if (o.xp !== undefined) s += `<rect x="0" y="${H - 4}" width="${W}" height="4" fill="rgba(0,0,0,.22)"/><rect x="0" y="${H - 4}" width="${W * o.xp}" height="4" fill="${NB.cream}"/>`;
  return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
}
const phaseScene = (i, mood = 'happy', o = {}) => ndScene(phaseChar(i, mood, o.co || {}), PH[i].bg, o);



/* ---------------- Stampet wrapper (generated from the proposal) ---------------- */
{
  const CFG = {"char": "Bombi", "treat": "🍪", "color": "#D9938B", "color2": "#3A2422", "fonts": [], "extraBgs": ["flour", "bench", "proof", "fryer", "display", "cafe", "choco", "lotus", "bueno", "pist", "legend", "ramadan", "summer", "winter", "valentine", "park"], "bgNames": {}, "defs": "NDEFS", "acc": "ACC", "lines": ["Hi hi!", "Tap me again!", "One more visit and I level up 👀", "Don’t forget about me!", "Wheee!", "Best customer ever.", "I was literally just thinking about you."]};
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

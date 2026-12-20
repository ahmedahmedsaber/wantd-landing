/* Dara's Ice Cream · Honey the scoop. Character module for Stampet (window.ST_CHAR). */
(function () {
let _id = 0; const uid = p => p + (++_id);

const lg = (stops, x2 = 0, y2 = 1) => { const id = uid('lg'); return { id, url: `url(#${id})`, def: `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map((c, i) => `<stop offset="${i / (stops.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient>` }; };
const rg = (stops, cx = .5, cy = .5, r = .5) => { const id = uid('rg'); return { id, url: `url(#${id})`, def: `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([c, o, off]) => `<stop offset="${off}" stop-color="${c}" stop-opacity="${o}"/>`).join('')}</radialGradient>` }; };
const FILTERS = `<filter id="desat"><feColorMatrix type="saturate" values="0.3"/></filter><filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter><filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>`;

const INK = '#3B1F2B';
const D = { mag: '#CD006A', magD: '#9E0052', magL: '#FF9CCB', pinkL: '#FFD1E6', pinkXL: '#FFE9F3', bg: '#FFF6F9', cream: '#FFF8EF', gold: '#F2B84B', goldD: '#D08A1E', choc: '#5A2E1E', blue: '#7FCBEB', blueL: '#CFEFFB', mint: '#9ED9B5', yel: '#FFE070', green: '#7FB55A', cone: '#E2A458', coneD: '#B9762E' };
const SENDER = 'MedSab';
const place = (g, x, k, fl) => `<g transform="translate(${x - 100 * k} ${fl + 3 - 192 * k}) scale(${k})">${g}</g>`;
const scG = (s, sc) => `<g transform="translate(100 192) scale(${sc}) translate(-100 -192)">${s}</g>`;
let INKC = INK;
const st = (w = 3.2) => INKC === 'none' ? '' : `stroke="${INKC}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const LN = () => INKC === 'none' ? D.magD : INKC;

const DDEFS = `<svg width="0" height="0" style="position:absolute"><defs>
<filter id="dclay" x="-25%" y="-25%" width="150%" height="150%"><feGaussianBlur in="SourceAlpha" stdDeviation="5" result="b"/><feSpecularLighting in="b" surfaceScale="6" specularConstant=".8" specularExponent="20" lighting-color="#fff" result="sp"><fePointLight x="40" y="-40" z="170"/></feSpecularLighting><feComposite in="sp" in2="SourceAlpha" operator="in" result="sp2"/><feDiffuseLighting in="b" surfaceScale="5" diffuseConstant="1.15" lighting-color="#fff" result="df"><feDistantLight azimuth="225" elevation="50"/></feDiffuseLighting><feComposite in="SourceGraphic" in2="df" operator="arithmetic" k1="1" k2="0" k3="0" k4="0" result="lit"/><feComposite in="lit" in2="sp2" operator="arithmetic" k1="0" k2="1" k3=".5" k4="0" result="out"/><feComposite in="out" in2="SourceAlpha" operator="in"/></filter>
<filter id="dsticker" x="-25%" y="-25%" width="150%" height="150%"><feMorphology in="SourceAlpha" operator="dilate" radius="7" result="d"/><feFlood flood-color="#fff"/><feComposite in2="d" operator="in" result="w"/><feMorphology in="SourceAlpha" operator="dilate" radius="9" result="d2"/><feFlood flood-color="${D.mag}"/><feComposite in2="d2" operator="in" result="k"/><feOffset in="k" dy="5" result="o"/><feGaussianBlur in="o" stdDeviation="3" result="ob"/><feComponentTransfer in="ob" result="obs"><feFuncA type="linear" slope=".35"/></feComponentTransfer><feMerge><feMergeNode in="obs"/><feMergeNode in="k"/><feMergeNode in="w"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="dneon" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="dchalk"><feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="1" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.4"/></filter>
<pattern id="wfl" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="12" height="12" fill="${D.cone}"/><path d="M0 0 L0 12 M0 0 L12 0" stroke="${D.coneD}" stroke-width="2.4"/></pattern>
<pattern id="wflG" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="12" height="12" fill="${D.gold}"/><path d="M0 0 L0 12 M0 0 L12 0" stroke="${D.goldD}" stroke-width="2.4"/></pattern>
<pattern id="hexP" width="20" height="17.32" patternUnits="userSpaceOnUse"><path d="M5 0 L15 0 L20 8.66 L15 17.32 L5 17.32 L0 8.66Z" fill="none" stroke="#E0A43A" stroke-width="1.6"/></pattern>
<pattern id="dotsW" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="9" cy="9" r="2.2" fill="#fff" opacity=".14"/></pattern>
</defs></svg>`;

/* ---------------- bits ---------------- */
const spark = (x, y, r, c = D.yel) => `<path d="M${x} ${y - r} L${x + r * .25} ${y - r * .25} L${x + r} ${y} L${x + r * .25} ${y + r * .25} L${x} ${y + r} L${x - r * .25} ${y + r * .25} L${x - r} ${y} L${x - r * .25} ${y - r * .25}Z" fill="${c}" ${st(1.4)}/>`;
const flake = (x, y, r, c = '#fff') => `<g transform="translate(${x} ${y})" stroke="${c}" stroke-width="${r / 4}" stroke-linecap="round">${[0, 60, 120].map(a => `<path d="M0 ${-r} L0 ${r}" transform="rotate(${a})"/>`).join('')}</g>`;
const hrt = (x, y, r, c = D.magL) => `<path d="M${x} ${y + r * .9} C${x - r * 1.6} ${y - r * .2} ${x - r * .8} ${y - r * 1.4} ${x} ${y - r * .45} C${x + r * .8} ${y - r * 1.4} ${x + r * 1.6} ${y - r * .2} ${x} ${y + r * .9}Z" fill="${c}" ${st(1.4)}/>`;
const zz = (x, y) => `<text x="${x}" y="${y}" font-family="Fred" font-weight="700" font-size="16" fill="${D.mag}">z</text><text x="${x + 10}" y="${y - 12}" font-family="Fred" font-weight="700" font-size="12" fill="${D.mag}">z</text>`;
const feet = (xl, xr, y, c) => `<ellipse cx="${xl}" cy="${y}" rx="11" ry="6" fill="${c}" ${st(2.8)}/><ellipse cx="${xr}" cy="${y}" rx="11" ry="6" fill="${c}" ${st(2.8)}/>`;
const arm = (x1, y1, x2, y2, c, bend = 8) => `<path d="M${x1} ${y1} Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + bend} ${x2} ${y2}" fill="none" stroke="${LN()}" stroke-width="3.4" stroke-linecap="round"/><circle cx="${x2}" cy="${y2}" r="5.5" fill="${c}" ${st(2.4)}/>`;
const hex = (x, y, r, c = D.gold) => `<path d="M${x - r} ${y} L${x - r / 2} ${y - r * .87} L${x + r / 2} ${y - r * .87} L${x + r} ${y} L${x + r / 2} ${y + r * .87} L${x - r / 2} ${y + r * .87}Z" fill="${c}" ${st(1.6)}/>`;
function nface(cx, cy, mood = 'happy', k = 1) {
  const ex = 12 * k; let s = '';
  const cheeks = `<ellipse cx="${cx - ex - 7 * k}" cy="${cy + 8 * k}" rx="${5.5 * k}" ry="${3.2 * k}" fill="#FF7FB2" opacity=".7"/><ellipse cx="${cx + ex + 7 * k}" cy="${cy + 8 * k}" rx="${5.5 * k}" ry="${3.2 * k}" fill="#FF7FB2" opacity=".7"/>`;
  if (mood === 'thriving') s += `<path d="M${cx - ex - 5 * k} ${cy + 1 * k} Q${cx - ex} ${cy - 6 * k} ${cx - ex + 5 * k} ${cy + 1 * k} M${cx + ex - 5 * k} ${cy + 1 * k} Q${cx + ex} ${cy - 6 * k} ${cx + ex + 5 * k} ${cy + 1 * k}" stroke="${INK}" stroke-width="${3 * k}" fill="none" stroke-linecap="round"/><path d="M${cx - 7 * k} ${cy + 6 * k} L${cx + 7 * k} ${cy + 6 * k} Q${cx + 6 * k} ${cy + 16 * k} ${cx} ${cy + 16 * k} Q${cx - 6 * k} ${cy + 16 * k} ${cx - 7 * k} ${cy + 6 * k}Z" fill="${INK}"/><path d="M${cx - 3.5 * k} ${cy + 13.5 * k} Q${cx} ${cy + 10 * k} ${cx + 3.5 * k} ${cy + 13.5 * k}" fill="#F07A96"/>` + cheeks;
  else if (mood === 'sleepy') s += `<path d="M${cx - ex - 5 * k} ${cy} Q${cx - ex} ${cy + 4 * k} ${cx - ex + 5 * k} ${cy} M${cx + ex - 5 * k} ${cy} Q${cx + ex} ${cy + 4 * k} ${cx + ex + 5 * k} ${cy}" stroke="${INK}" stroke-width="${2.8 * k}" fill="none" stroke-linecap="round"/><path d="M${cx - 5 * k} ${cy + 11 * k} Q${cx} ${cy + 8 * k} ${cx + 5 * k} ${cy + 11 * k}" stroke="${INK}" stroke-width="${2.6 * k}" fill="none" stroke-linecap="round"/><path d="M${cx + ex + 10 * k} ${cy - 8 * k} q${-3 * k} ${6 * k} 0 ${8 * k} q${3 * k} ${-2 * k} 0 ${-8 * k}Z" fill="#8EC5F0"/>`;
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
// wordmark + vintage scoop
const wm = (c = '#fff', k = 1, script = c) => `<g transform="scale(${k})"><text x="0" y="34" font-family="Fred" font-weight="700" font-size="40" fill="${c}" letter-spacing="1">DARA’s</text><text x="6" y="60" font-family="Leck" font-size="22" fill="${script}">ice cream</text></g>`;
const scoopTool = (c = D.mag, w = 2.2, fill = 'none') => `<g fill="${fill}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"><circle cx="0" cy="0" r="16"/><circle cx="0" cy="0" r="10"/><path d="M-7 -4 Q0 -10 7 -4" /><path d="M14 -6 L32 -10 L34 -2 L16 6"/><path d="M24 -10 L30 -24 L36 -22 L32 -8"/><rect x="34" y="-10" width="64" height="13" rx="6.5"/><path d="M44 -10 L44 3 M50 -10 L50 3"/></g>`;
const IC = `<svg viewBox="0 0 80 80"><rect width="80" height="80" fill="${D.mag}"/><text x="40" y="44" font-family="Fred" font-weight="700" font-size="21" fill="#fff" text-anchor="middle">DARA’s</text><text x="40" y="60" font-family="Leck" font-size="11" fill="#fff" text-anchor="middle">ice cream</text></svg>`;
const ORG = (c = '#fff') => `<svg viewBox="0 0 130 62" width="84" height="40" style="display:block">${wm(c, 1)}</svg>`;

/* ---------------- Honey ---------------- */
const FLV = { vanilla: ['#FFF1D2', '#F2DDAE'], honey: ['#F7D98C', '#E8B94E'], almond: ['#E8C394', '#C99558'], pist: ['#C6DE8E', '#9DBE5E'], choc: ['#7A4430', '#55291A'], straw: ['#FFB6D1', '#F38AB2'], pink: ['#FF93C5', '#E764A6'], lemon: ['#FFF08A', '#E8D24A'], cookie: ['#EFE6DA', '#CDBFAE'], mint: ['#BDEBD2', '#8CCFAB'] };
const scoopD = (cx, cy, r, squash = 1) => { const b = cy + r * .45; const t = cy - r * squash; return `M${cx - r} ${b} C${cx - r * 1.12} ${cy - r * .6 * squash} ${cx - r * .5} ${t} ${cx} ${t} C${cx + r * .5} ${t} ${cx + r * 1.12} ${cy - r * .6 * squash} ${cx + r} ${b} Q${cx + r * .86} ${b + r * .3} ${cx + r * .62} ${b + r * .18} Q${cx + r * .46} ${b + r * .42} ${cx + r * .22} ${b + r * .2} Q${cx} ${b + r * .44} ${cx - r * .22} ${b + r * .2} Q${cx - r * .46} ${b + r * .42} ${cx - r * .62} ${b + r * .18} Q${cx - r * .86} ${b + r * .3} ${cx - r} ${b}Z`; };
function scoop(cx, cy, r, fl, o = {}) {
  const [c, cd] = FLV[fl] || FLV.vanilla; let s = `<path d="${scoopD(cx, cy, r, o.squash || 1)}" fill="${c}" ${st()}/>`;
  s += `<ellipse cx="${cx - r * .42}" cy="${cy - r * .5 * (o.squash || 1)}" rx="${r * .28}" ry="${r * .15}" fill="#fff" opacity=".55" transform="rotate(-25 ${cx - r * .42} ${cy - r * .5})"/><path d="M${cx - r * .8} ${cy + r * .3} Q${cx} ${cy + r * .55} ${cx + r * .8} ${cy + r * .3}" stroke="${cd}" stroke-width="2.4" fill="none" opacity=".7"/>`;
  if (fl === 'honey') s += [[-.52, -.3], [.44, -.4], [.06, -.44], [-.16, -.7], [.7, -.06]].map(([dx, dy], i) => hex(cx + dx * r, cy + dy * r, r * (i % 2 ? .1 : .13), '#E9A93A')).join('');
  if (fl === 'pist') s += [[-.5, -.1], [.45, -.3], [.05, .2], [-.1, -.55], [.6, .15], [-.35, .25]].map(([dx, dy], i) => `<ellipse cx="${cx + dx * r}" cy="${cy + dy * r}" rx="${r * .07}" ry="${r * .045}" fill="${D.green}" transform="rotate(${i * 50} ${cx + dx * r} ${cy + dy * r})"/>`).join('');
  if (fl === 'choc' || fl === 'cookie') s += [[-.52, -.3], [.44, -.4], [.06, -.44], [-.16, -.7], [.7, -.06]].map(([dx, dy]) => `<rect x="${cx + dx * r - 3}" y="${cy + dy * r - 2}" width="6" height="4.4" rx="1" fill="${fl === 'choc' ? '#3A1A0E' : '#3A2A22'}"/>`).join('');
  if (fl === 'straw' || fl === 'pink') s += [[-.45, -.2], [.4, -.35], [.1, .1], [-.15, -.55]].map(([dx, dy]) => `<path d="M${cx + dx * r} ${cy + dy * r} l2 -3 l2 3" stroke="#D2386F" stroke-width="1.6" fill="none"/>`).join('');
  return s;
}
const coneG = (gold = false, dip = null) => `<path d="M60 122 L140 122 L108 182 Q100 192 92 182Z" fill="url(#${gold ? 'wflG' : 'wfl'})" ${st()}/>` + (dip ? `<path d="M60 122 L140 122 L134 134 Q126 142 120 134 Q112 144 104 134 Q96 144 88 134 Q80 142 74 134 Q68 140 66 134Z" fill="${dip}" ${st(2.4)}/>` : '');
const cupG = () => `<path d="M58 124 L142 124 L130 186 L70 186Z" fill="${D.mag}" ${st()}/><path d="M61 138 L139 138 L137 152 L63 152Z" fill="#fff"/><text x="100" y="149.5" font-family="Fred" font-weight="700" font-size="11.5" fill="${D.mag}" text-anchor="middle">DARA’s</text><path d="M58 124 L142 124" ${st()}/>`;
const drips = (fl, n = 2) => { const c = (FLV[fl] || FLV.vanilla)[0]; return [[76, 18], [124, 26], [100, 14]].slice(0, n).map(([x, h]) => `<path d="M${x - 6} 124 Q${x - 6} ${124 + h} ${x} ${128 + h} Q${x + 6} ${124 + h} ${x + 6} 124Z" fill="${c}" ${st(2.4)}/>`).join(''); };

function honey(p, mood = 'happy', o = {}) {
  const prev = INKC; if (o.flat) INKC = 'none'; else if (o.ink) INKC = o.ink;
  const sc = o.sc ?? [.6, .7, .82, .88, .95, 1, 1, 1, .9, 1.02][p - 1];
  let s = ''; const sad = mood === 'sad', soft = mood === 'sleepy';
  if (!o.noShadow) s += `<ellipse cx="100" cy="190" rx="50" ry="6.5" fill="#000" opacity=".1"/>`;
  if (p === 10 && !o.pure) s += `<circle cx="100" cy="96" r="70" fill="${D.magL}" opacity=".35" filter="url(#glow)"/>`;
  if (sad && p >= 4) s += `<ellipse cx="100" cy="188" rx="58" ry="9" fill="${(FLV[o.fl || PFL[p]] || FLV.vanilla)[0]}" ${st(2.4)}/>`;
  if (p === 1) {
    s += feet(86, 114, 184, '#F4FAFF');
    s += `<path d="M100 88 C112 114 138 132 138 156 C138 176 121 188 100 188 C79 188 62 176 62 156 C62 132 88 114 100 88Z" fill="#FBFDFF" ${st()}/><ellipse cx="84" cy="140" rx="7" ry="12" fill="${D.blueL}" opacity=".8" transform="rotate(25 84 140)"/>` + nface(100, 160, mood, .9);
    if (mood === 'thriving') s += flake(46, 110, 7, D.blue) + flake(156, 98, 6, D.blue);
  } else if (p === 2) {
    const c = D.cream; s += feet(82, 118, 184, c) + arm(54, 150, 36, 160, c, 4) + arm(146, 150, 164, 160, c, 4);
    s += `<ellipse cx="100" cy="162" rx="50" ry="24" fill="${c}" ${st()}/><ellipse cx="100" cy="134" rx="38" ry="20" fill="${c}" ${st()}/><ellipse cx="100" cy="112" rx="26" ry="15" fill="${c}" ${st()}/><path d="M92 100 Q100 78 112 90" fill="${c}" ${st(2.8)}/>` + nface(100, 160, mood, .9);
  } else if (p === 3) {
    s += feet(80, 120, 186, '#C9D2DC');
    s += `<ellipse cx="100" cy="104" rx="30" ry="14" fill="${D.cream}" ${st(2.6)}/><ellipse cx="100" cy="90" rx="20" ry="11" fill="${D.cream}" ${st(2.6)}/><path d="M94 80 Q100 64 110 74" fill="${D.cream}" ${st(2.4)}/>`;
    s += `<rect x="58" y="108" width="84" height="76" rx="12" fill="#DDE4EC" ${st()}/><rect x="54" y="104" width="92" height="12" rx="6" fill="#C2CCD7" ${st(2.6)}/><path d="M66 126 L66 172" stroke="#fff" stroke-width="5" opacity=".7" stroke-linecap="round"/><rect x="${D.mag ? 120 : 0}" y="170" width="16" height="7" rx="3" fill="${D.mag}"/>`;
    s += `<path d="M142 130 L160 130 L160 112" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="160" cy="108" r="6" fill="${D.mag}" ${st(2.2)}/>` + nface(100, 146, mood, .92);
  } else {
    const fl = o.fl || PFL[p];
    const up = mood === 'thriving';
    const cy = sad ? 106 : 96, r = 44, squash = sad ? .72 : 1;
    if (p === 4) s += feet(84, 116, 188, D.magL);
    else s += feet(86, 114, 188, D.cone);
    if (p === 9 && !o.pure) { s += scoop(100, 16, 26, 'choc') + `<circle cx="100" cy="-14" r="8" fill="#E0213E" ${st(2.2)}/><path d="M100 -22 Q104 -32 112 -34" stroke="${INK}" stroke-width="2.4" fill="none"/>` + scoop(100, 52, 34, 'honey'); }
    if (p === 4) s += cupG(); else s += coneG(p === 10 && !o.pure, (p === 8 || p === 10) && !o.pure ? (p === 10 ? D.mag : D.choc) : null);
    s += arm(66, 134, up ? 38 : 40, up ? 102 : 152, p === 4 ? D.magL : D.cone, up ? -6 : 6) + arm(134, 134, up ? 162 : 160, up ? 102 : 152, p === 4 ? D.magL : D.cone, up ? -6 : 6);
    s += scoop(100, cy, r, fl, { squash });
    if (p === 4 && !o.pure) s += `<g transform="translate(128 74) rotate(30)"><rect x="-4" y="-22" width="8" height="34" rx="4" fill="${D.magL}" ${st(2)}/><ellipse cx="0" cy="-24" rx="8" ry="6" fill="${D.magL}" ${st(2)}/></g>`;
    if (p === 6 && !o.pure) s += `<path d="M66 ${cy - 22} Q80 ${cy - 4} 92 ${cy - 26} Q104 ${cy - 4} 116 ${cy - 26} Q126 ${cy - 6} 136 ${cy - 20}" stroke="#B5701E" stroke-width="4" fill="none" stroke-linecap="round"/>` + [[78, -42, -20], [92, -46, 10], [108, -46, -10], [122, -40, 25], [100, -38, 0]].map(([x, dy, r2]) => `<ellipse cx="${x}" cy="${cy + dy}" rx="8" ry="4.6" fill="#F4E2C4" ${st(1.6)} transform="rotate(${r2} ${x} ${cy + dy})"/>`).join('');
    if (p === 7 && !o.pure) s += `<g transform="translate(118 ${cy - 44}) rotate(20)"><path d="M0 0 Q12 -14 22 -4 Q12 6 0 0Z" fill="${D.green}" ${st(2)}/><path d="M2 -1 L18 -5" stroke="#5A8A3A" stroke-width="1.4"/></g>`;
    if ((p === 8 || p === 10) && !o.pure) s += `<path d="M${100 - r} ${cy - 2} C${100 - r * 1.05} ${cy - r * .6} ${100 - r * .5} ${cy - r} 100 ${cy - r} C${100 + r * .5} ${cy - r} ${100 + r * 1.05} ${cy - r * .6} ${100 + r} ${cy - 2} Q${100 + r * .8} ${cy + 10} ${100 + r * .62} ${cy - 2} Q${100 + r * .5} ${cy + 18} ${100 + r * .3} ${cy - 4} Q${100 + r * .1} ${cy + 8} ${100 - r * .1} ${cy - 4} Q${100 - r * .3} ${cy + 14} ${100 - r * .5} ${cy - 2} Q${100 - r * .7} ${cy + 8} ${100 - r * .86} ${cy - 2}Z" fill="${p === 10 ? D.mag : D.choc}" ${st(2.4)}/><ellipse cx="${100 - r * .4}" cy="${cy - r * .62}" rx="${r * .22}" ry="${r * .1}" fill="#fff" opacity=".35" transform="rotate(-25 ${100 - r * .4} ${cy - r * .62})"/>` + [[-.4, -.5], [.2, -.7], [.5, -.3], [-.1, -.3], [-.6, -.2]].map(([dx, dy], i) => hex(100 + dx * r, cy + dy * r, 3.4, i % 2 ? D.gold : '#FFE29A')).join('');
    if (soft || sad) s += drips(fl, sad ? 3 : 2);
    s += nface(100, cy + (p === 8 || p === 10 ? 12 : 4), mood, 1);
    if (p === 10 && !o.pure) s += ACC.crown(cy - 30);
    if (o.acc) o.acc.forEach(a => { s += ACC[a] ? ACC[a](cy) : ''; });
  }
  if (o.acc && p <= 3) { const cy0 = { 1: 156, 2: 156, 3: 142 }[p]; o.acc.forEach(x => { s += ACC[x] ? ACC[x](cy0) : ''; }); }
  if (mood === 'thriving' && !o.quiet) s += flake(34, 76, 8, D.blue) + spark(168, 64, 7) + flake(170, 112, 5, D.blue) + spark(40, 120, 5, D.magL);
  if (soft && !o.quiet && p >= 4) s += `<g transform="translate(152 52)"><circle r="12" fill="${D.yel}" ${st(1.6)}/>${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<path d="M0 -16 L0 -21" stroke="${D.goldD}" stroke-width="2.4" stroke-linecap="round" transform="rotate(${a})"/>`).join('')}</g>`;
  INKC = prev;
  return scG(s, sc);
}
const PFL = [null, null, null, null, 'vanilla', 'honey', 'almond', 'pist', 'vanilla', 'pist', 'pink'];
const ACC = {
  bow: cy => `<g transform="translate(132 ${cy - 36})"><path d="M0 0 L-13 -9 L-13 9Z M0 0 L13 -9 L13 9Z" fill="${D.mag}" ${st(2.4)}/><circle r="4" fill="${D.mag}" ${st(2)}/></g>`,
  shades: cy => `<g transform="translate(100 ${cy + 2})"><path d="M-30 -8 L-4 -8 L-6 6 Q-18 10 -28 4Z" fill="#1A1A1E" ${st(2.4)}/><path d="M30 -8 L4 -8 L6 6 Q18 10 28 4Z" fill="#1A1A1E" ${st(2.4)}/><path d="M-4 -6 L4 -6" stroke="${INK}" stroke-width="3"/></g>`,
  sunhat: cy => `<ellipse cx="100" cy="${cy - 34}" rx="58" ry="10" fill="#F6DB8A" ${st(2.6)}/><path d="M72 ${cy - 36} Q72 ${cy - 62} 100 ${cy - 62} Q128 ${cy - 62} 128 ${cy - 36}Z" fill="#F6DB8A" ${st(2.6)}/><path d="M73 ${cy - 42} L127 ${cy - 42}" stroke="${D.mag}" stroke-width="5"/>`,
  scarf: cy => `<path d="M58 ${cy + 26} Q100 ${cy + 40} 142 ${cy + 26} L142 ${cy + 38} Q100 ${cy + 52} 58 ${cy + 38}Z" fill="${D.mag}" ${st(2.6)}/><path d="M122 ${cy + 38} L128 ${cy + 62} L116 ${cy + 62} L112 ${cy + 40}" fill="${D.mag}" ${st(2.6)}/>`,
  beanie: cy => `<path d="M64 ${cy - 26} Q64 ${cy - 62} 100 ${cy - 62} Q136 ${cy - 62} 136 ${cy - 26}Z" fill="${D.mag}" ${st(2.8)}/><rect x="60" y="${cy - 32}" width="80" height="12" rx="5" fill="${D.magD}" ${st(2.6)}/><circle cx="100" cy="${cy - 64}" r="8" fill="#fff" ${st(2.4)}/>`,
  fanous: cy => `<g transform="translate(176 ${cy + 40})"><path d="M0 -26 L0 -18" stroke="${INK}" stroke-width="2.4"/><path d="M-10 -18 L10 -18 L13 -8 L9 12 L-9 12 L-13 -8Z" fill="${D.yel}" ${st(2.4)}/><path d="M-6 -10 L6 -10 L5 6 L-5 6Z" fill="#FFF3B0"/></g>`,
  crown: cy => `<path d="M76 ${cy - 10} L78 ${cy - 36} L90 ${cy - 22} L100 ${cy - 42} L110 ${cy - 22} L122 ${cy - 36} L124 ${cy - 10}Z" fill="${D.gold}" ${st(2.6)}/>${[[90, -16, D.mag], [100, -20, '#fff'], [110, -16, D.mag]].map(([x, dy, c]) => `<circle cx="${x}" cy="${cy + dy}" r="3.2" fill="${c}" ${st(1.2)}/>`).join('')}`,
  sprinkles: cy => Array.from({ length: 14 }, (_, i) => { const a = i * 2.3, rr = 12 + (i * 7) % 26; const x = 100 + Math.cos(a) * rr, y = cy - 18 + Math.sin(a) * rr * .5; return `<rect x="${x - 3}" y="${y - 1.2}" width="6" height="2.4" rx="1.2" fill="${[D.mag, D.yel, D.blue, '#fff', D.mint][i % 5]}" transform="rotate(${i * 37} ${x} ${y})"/>`; }).join(''),
  cherry: cy => `<circle cx="100" cy="${cy - 48}" r="8" fill="#E0213E" ${st(2.2)}/><path d="M100 ${cy - 56} Q104 ${cy - 66} 112 ${cy - 68}" stroke="${INK}" stroke-width="2.4" fill="none"/>`,
  wafer: cy => `<g transform="translate(124 ${cy - 40}) rotate(24)"><rect x="-5" y="-24" width="10" height="34" rx="2" fill="${D.cone}" ${st(2)}/><path d="M-5 -16 L5 -16 M-5 -8 L5 -8 M-5 0 L5 0" stroke="${D.coneD}" stroke-width="1.4"/></g>`,
  camera: cy => `<g transform="translate(168 ${cy + 40})"><rect x="-14" y="-10" width="28" height="20" rx="4" fill="${D.mag}" ${st(2.2)}/><circle r="6" fill="#fff" ${st(1.8)}/><rect x="-10" y="-14" width="8" height="5" rx="1.5" fill="${D.magD}"/></g>`
};

/* ---------------- phases ---------------- */
const PH = [
  { n: 'Milk Drop', t: 'Every scoop starts with a drop', p: 1, bg: 'farm', tag: 'One drop of fresh local milk' },
  { n: 'Sweet Cream', t: 'Whipped with sugar', p: 2, bg: 'kitchen', tag: 'A swirl of cream in the kitchen' },
  { n: 'Churning', t: 'Made from scratch', p: 3, bg: 'churn', tag: 'Spinning in the churn, handmade' },
  { n: 'First Scoop', t: 'Dara’s signature vanilla', p: 4, bg: 'counter', tag: 'A first scoop in a pink cup' },
  { n: 'Honeycomb', t: 'The famous one', p: 5, bg: 'hive', tag: 'Honeycomb chunks on a waffle cone' },
  { n: 'Caramelised Almond', t: 'Earns an almond crown', p: 6, bg: 'caramel', tag: 'Almond flakes and a caramel drizzle' },
  { n: 'Pistachio', t: 'Goes green', p: 7, bg: 'pist', tag: 'Pistachio pieces and a leaf' },
  { n: 'Belgian Dip', t: 'Dipped in Belgian chocolate', p: 8, bg: 'sink', tag: 'Dipped at your chocolate sink' },
  { n: 'Triple Stack', t: 'Three scoops tall', p: 9, bg: 'polaroid', tag: 'Three scoops and a cherry' },
  { n: 'The Neon Cone', t: 'Made with passion', p: 10, bg: 'neon', tag: 'Glowing under your neon cone' }
];
const phaseChar = (i, mood = 'happy', extra = {}) => honey(PH[i].p, mood, extra);
const MOODN = { thriving: 'Frosty', happy: 'Happy', okay: 'Okay', sleepy: 'Softening', sad: 'Melted' };
const INC = [1, 2, 2, 2, 3, 3, 4, 4, 5, 6];
const VIS = []; { let v = 0; for (let ph = 0; ph < 10; ph++) for (let l = 0; l < 5; l++) { v += (ph === 0 && l === 0) ? 1 : INC[ph]; VIS.push(v); } }
const REW = { 1: 'Welcome · free honeycomb topping', 5: 'Free single scoop', 10: 'Free waffle cone upgrade', 15: 'Free Belgian chocolate dipped cone', 20: 'Free Dara’s Affogato', 25: 'Free double scoop', 30: 'Free ice cream on a biscuit', 35: 'Free slice of ice cream cake', 40: 'Free tub to take home', 45: 'Free dessert of the season', 50: 'A whole ice cream cake + a free scoop every week for a month' };
const EXTRA = { 13: '🍪 Crew: Cookie', 18: '💚 Pista appears', 23: '☕ Crew: Affo', 28: '💍 Cone wedding', 33: '🌀 Crew: Cinna', 36: '🍭 Baby Lolly', 38: '🍰 Crew: Toffee', 41: '🍓 Baby Sprinkle', 43: '🧁 The family tub', 47: '✨ Golden cone' };
const FILL_EXTRA = ['Sticker', 'New pose', 'Badge', 'Double-punch day', 'Scene item', 'New outfit', 'Secret flavour', 'Skip-the-queue'];

/* ---------------- scenes ---------------- */
function meltBar(W, H, xp) { return `<rect x="0" y="${H - 6}" width="${W}" height="6" fill="rgba(255,255,255,.55)"/><path d="M0 ${H - 6} L${W * xp} ${H - 6} L${W * xp} ${H}  L0 ${H}Z" fill="${D.mag}"/>${Array.from({ length: Math.max(1, Math.floor(W * xp / 34)) }, (_, i) => `<path d="M${10 + i * 34} ${H - 6} q0 6 4 7 q4 -1 4 -7Z" fill="${D.mag}"/>`).join('')}`; }
function neonCone(x, y, k = 1) { return `<g transform="translate(${x} ${y}) scale(${k})" filter="url(#dneon)" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M-14 0 L0 34 L14 0" stroke="${D.yel}" stroke-width="2.6"/><path d="M-8 8 L8 8 M-5 16 L5 16" stroke="${D.yel}" stroke-width="1.6"/><path d="M-16 0 C-20 -18 -8 -26 0 -26 C8 -26 20 -18 16 0 Q8 4 0 0 Q-8 4 -16 0Z" stroke="${D.magL}" stroke-width="2.6"/></g>`; }
function sceneBg(type, W = 256, H = 112) {
  const fl = H - 14; let s = '';
  const wall = (a, b) => { const g = lg([a, b]); return `<defs>${g.def}</defs><rect width="${W}" height="${H}" fill="${g.url}"/>`; };
  const floor = (c = '#F3D6E2', d = '#E7BFD0') => `<rect y="${fl}" width="${W}" height="14" fill="${c}"/>${Array.from({ length: 22 }, (_, i) => `<rect x="${i * 12}" y="${fl + (i % 2) * 7}" width="12" height="7" fill="${d}"/>`).join('')}<path d="M0 ${fl} L${W} ${fl}" stroke="${INK}" stroke-width="1.2"/>`;
  const counter = (c = D.mag) => `<rect y="${fl - 22}" width="${W}" height="22" fill="${c}" stroke="${INK}" stroke-width="1.2"/><rect y="${fl - 26}" width="${W}" height="5" fill="#fff" stroke="${INK}" stroke-width="1"/>`;
  const plant = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-9 0 L9 0 L7 -16 L-7 -16Z" fill="${D.mag}" stroke="${INK}" stroke-width="1.2"/>${[[-14, -30, -30], [0, -40, 0], [14, -30, 30], [-6, -24, -15], [8, -26, 15]].map(([dx, dy, r]) => `<ellipse cx="${dx}" cy="${dy}" rx="6" ry="12" fill="#7FA35E" stroke="${INK}" stroke-width="1" transform="rotate(${r} ${dx} ${dy})"/>`).join('')}</g>`;
  if (type === 'farm') s += wall('#BFE6F7', '#E9F7FC') + `<circle cx="214" cy="24" r="12" fill="${D.yel}"/>` + [0, 1, 2].map(i => `<path d="M${-20 + i * 100} ${fl} Q${30 + i * 100} ${fl - 40} ${90 + i * 100} ${fl}" fill="${['#A8D88C', '#94CB78', '#B6E09C'][i]}"/>`).join('') + `<g transform="translate(40 ${fl})"><path d="M-6 0 L-6 -30 Q-6 -36 -2 -38 L-2 -44 L6 -44 L6 -38 Q10 -36 10 -30 L10 0Z" fill="#fff" stroke="${INK}" stroke-width="1.2"/><rect x="-4" y="-24" width="12" height="9" fill="${D.mag}"/></g>` + `<rect y="${fl}" width="${W}" height="14" fill="#86BE6A"/>`;
  if (type === 'kitchen') s += `<rect width="${W}" height="${H}" fill="#FFFFFF"/>` + Array.from({ length: 12 }, (_, i) => `<path d="M${i * 24} 0 L${i * 24} ${fl}" stroke="${D.pinkL}" stroke-width="1"/>`).join('') + Array.from({ length: 5 }, (_, i) => `<path d="M0 ${i * 24} L${W} ${i * 24}" stroke="${D.pinkL}" stroke-width="1"/>`).join('') + `<rect x="160" y="24" width="80" height="5" fill="#C98A4B"/>${[170, 190, 210, 228].map((x, i) => `<rect x="${x - 6}" y="${8 + (i % 2) * 2}" width="12" height="16" rx="3" fill="${['#fff', D.pinkL, '#fff', D.yel][i]}" stroke="${INK}" stroke-width="1"/>`).join('')}` + counter('#F7C5DA') + floor();
  if (type === 'churn') s += wall('#F4F6FA', '#DDE3EA') + `<g transform="translate(206 ${fl})"><rect x="-26" y="-70" width="52" height="70" rx="8" fill="#C9D2DC" stroke="${INK}" stroke-width="1.4"/><circle cx="0" cy="-42" r="16" fill="#fff" stroke="${INK}" stroke-width="1.2"/><path d="M-10 -42 Q0 -54 10 -42 Q0 -30 -10 -42" fill="${D.cream}" stroke="${D.goldD}" stroke-width="1"/><rect x="-14" y="-12" width="28" height="6" rx="2" fill="${D.mag}"/></g>` + `<text x="20" y="30" font-family="Leck" font-size="15" fill="${D.mag}">made from scratch</text>` + floor('#E6EAF0', '#D3DAE2');
  if (type === 'counter') s += wall('#FFF0F6', '#FFE0EE') + `<rect x="150" y="8" width="92" height="56" rx="3" fill="#2E2A2C" stroke="#7A5A3A" stroke-width="3"/><g filter="url(#dchalk)">${['HONEYCOMB', 'PISTACHIO', 'BELGIAN CHOC', 'SALTED CARAMEL'].map((t, i) => `<text x="158" y="${22 + i * 11}" font-family="Fred" font-weight="500" font-size="8" fill="#fff">${t}</text>`).join('')}</g>` + `<g transform="translate(14 ${fl - 52})"><rect width="110" height="26" rx="4" fill="#DDF3FA" fill-opacity=".8" stroke="${INK}" stroke-width="1.2"/>${[0, 1, 2, 3, 4].map(i => `<rect x="${6 + i * 21}" y="8" width="17" height="14" rx="2" fill="${[FLV.honey[0], FLV.pist[0], FLV.choc[0], FLV.straw[0], FLV.vanilla[0]][i]}" stroke="${INK}" stroke-width=".8"/>`).join('')}</g>` + counter() + floor();
  if (type === 'hive') s += wall('#FFE7A6', '#F7CC66') + `<rect width="${W}" height="${fl}" fill="url(#hexP)"/>` + Array.from({ length: 7 }, (_, i) => `<path d="M${18 + i * 38} 0 Q${18 + i * 38} ${16 + (i % 3) * 8} ${22 + i * 38} ${22 + (i % 3) * 8} Q${26 + i * 38} ${16 + (i % 3) * 8} ${26 + i * 38} 0Z" fill="#E9A93A"/>`).join('') + floor('#F2C35C', '#E3AC40');
  if (type === 'caramel') s += wall('#F6DDBA', '#E8C08C') + Array.from({ length: 8 }, (_, i) => `<path d="M${i * 34} 0 Q${i * 34 + 8} ${24 + (i % 2) * 10} ${i * 34 + 4} ${34 + (i % 2) * 10}" stroke="#B5701E" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/>`).join('') + [[40, 60], [210, 50], [180, 80], [70, 84]].map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="7" ry="4" fill="#F4E2C4" stroke="${INK}" stroke-width=".8" transform="rotate(${i * 40} ${x} ${y})"/>`).join('') + floor('#E8C08C', '#D6A86E');
  if (type === 'pist') s += wall('#E6F2D2', '#C6DE9E') + plant(30, fl, 1) + plant(226, fl, 1.1) + [[90, 30], [160, 22], [130, 60], [60, 54], [200, 56]].map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="6" ry="4" fill="${D.green}" stroke="${INK}" stroke-width=".8" transform="rotate(${i * 37} ${x} ${y})"/>`).join('') + floor('#C6DE9E', '#AFCB86');
  if (type === 'sink') s += wall('#F3E2D8', '#E4C9BA') + Array.from({ length: 12 }, (_, i) => `<path d="M${i * 24} 0 L${i * 24} ${fl}" stroke="#E0C4B4" stroke-width="1"/>`).join('') + `<g transform="translate(196 ${fl - 22})"><path d="M-12 -60 L-12 -44 Q-12 -38 -6 -38 L4 -38" stroke="#A8B3BF" stroke-width="5" fill="none"/><path d="M2 -38 Q4 -20 2 0" stroke="${D.choc}" stroke-width="6" fill="none" stroke-linecap="round"/><rect x="-30" y="-6" width="60" height="10" rx="3" fill="#C9D2DC" stroke="${INK}" stroke-width="1.2"/><ellipse cx="0" cy="-4" rx="24" ry="4" fill="${D.choc}"/></g>` + `<text x="18" y="28" font-family="Leck" font-size="14" fill="${D.choc}">the chocolate sink</text>` + counter('#7A4430') + floor('#E4C9BA', '#D4B3A2');
  if (type === 'polaroid') s += wall('#FFE3EF', '#FFCFE3') + `<path d="M0 12 Q128 26 256 12" stroke="${INK}" stroke-width="1" fill="none"/>${Array.from({ length: 9 }, (_, i) => `<circle cx="${14 + i * 29}" cy="${14 + Math.sin(i / 8 * Math.PI) * 6}" r="2.6" fill="${D.yel}"/>`).join('')}` + [[24, 30, -8], [64, 46, 6], [176, 28, 8], [214, 48, -6], [120, 26, -3]].map(([x, y, r], i) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-14" y="-14" width="28" height="32" fill="#fff" stroke="${INK}" stroke-width=".8"/><rect x="-11" y="-11" width="22" height="20" fill="${[D.magL, FLV.honey[0], D.blueL, FLV.pist[0], FLV.straw[1]][i]}"/></g>`).join('') + floor();
  if (type === 'neon') { s += `<rect width="${W}" height="${H}" fill="#2A1524"/>` + Array.from({ length: 12 }, (_, i) => `<path d="M${i * 24} 0 L${i * 24} ${fl}" stroke="#3A2234" stroke-width="1"/>`).join('') + neonCone(34, 42, 1.1) + `<g filter="url(#dneon)"><text x="208" y="38" font-family="Leck" font-size="15" fill="none" stroke="${D.magL}" stroke-width="1" text-anchor="middle">made with</text><text x="208" y="58" font-family="Leck" font-size="17" fill="none" stroke="${D.magL}" stroke-width="1" text-anchor="middle">passion</text></g><rect y="${fl}" width="${W}" height="14" fill="${D.magD}"/><path d="M0 ${fl} L${W} ${fl}" stroke="${INK}" stroke-width="1.2"/>`; }
  if (type === 'sahel') { const g = lg(['#7FD3F2', '#C9EEFA']); s += `<defs>${g.def}</defs><rect width="${W}" height="${H}" fill="${g.url}"/><circle cx="214" cy="24" r="13" fill="${D.yel}"/><rect y="${fl - 26}" width="${W}" height="14" fill="#2E9BD6"/><rect y="${fl - 12}" width="${W}" height="${H - fl + 12}" fill="#F6E2B0"/><g transform="translate(40 ${fl})"><path d="M0 0 L4 -54" stroke="${INK}" stroke-width="2.4"/><path d="M-26 -44 Q4 -74 34 -44Z" fill="${D.mag}" stroke="${INK}" stroke-width="1.4"/><path d="M-12 -46 Q4 -66 20 -46" fill="#fff" opacity=".9"/></g>`; }
  if (type === 'gouna') { const g = lg(['#FFC9A8', '#FF9CCB']); s += `<defs>${g.def}</defs><rect width="${W}" height="${H}" fill="${g.url}"/><circle cx="196" cy="${fl - 34}" r="18" fill="#FFE27A"/><rect y="${fl - 28}" width="${W}" height="${H}" fill="#3FA9D6"/>` + [[40, fl - 30], [214, fl - 28]].map(([x, y]) => `<g transform="translate(${x} ${y})"><path d="M-16 0 L16 0 L12 8 L-12 8Z" fill="#fff" stroke="${INK}" stroke-width="1"/><path d="M0 0 L0 -26 L12 -4Z" fill="#fff" stroke="${INK}" stroke-width="1"/></g>`).join('') + `<rect y="${fl}" width="${W}" height="14" fill="#C99A64"/>`; }
  if (type === 'ramadan') { const g = lg(['#2A1A40', '#5A1E4A']); s += `<defs>${g.def}</defs><rect width="${W}" height="${H}" fill="${g.url}"/><path d="M214 14 a14 14 0 1 0 12 22 a11 11 0 1 1 -12 -22Z" fill="${D.yel}"/>` + [30, 70, 110, 150].map((x, i) => `<path d="M${x} 0 L${x} ${16 + i % 2 * 8}" stroke="${D.yel}" stroke-width="1"/><path d="M${x - 5} ${16 + i % 2 * 8} L${x + 5} ${16 + i % 2 * 8} L${x + 6} ${26 + i % 2 * 8} L${x - 6} ${26 + i % 2 * 8}Z" fill="${D.yel}" stroke="${INK}" stroke-width="1"/>`).join('') + `<rect y="${fl}" width="${W}" height="14" fill="#3A2048"/>`; }
  if (type === 'winter') s += wall('#EEF2F8', '#D6E0EE') + Array.from({ length: 30 }, (_, i) => `<circle cx="${(i * 47) % W}" cy="${(i * 19) % (fl - 6)}" r="${1.2 + i % 3 * .6}" fill="#fff"/>`).join('') + plant(226, fl, .9) + floor('#F4F1EA', '#DAD4C8');
  if (type === 'valentine') s += wall('#FFE3EC', '#FFC4D6') + Array.from({ length: 12 }, (_, i) => hrt((i * 47) % W, 10 + (i * 23) % 60, 4 + i % 3, ['#FF9CBD', D.magL, '#fff'][i % 3])).join('') + floor('#FFE9F0', '#F7C2D2');
  if (type === 'party') { const g = lg([D.mag, D.magD]); s += `<defs>${g.def}</defs><rect width="${W}" height="${H}" fill="${g.url}"/>` + Array.from({ length: 26 }, (_, i) => `<rect x="${(i * 41) % W}" y="${(i * 23) % (fl - 10)}" width="3" height="6" fill="${[D.yel, '#fff', D.blue, D.mint][i % 4]}" transform="rotate(${i * 33} ${(i * 41) % W} ${(i * 23) % (fl - 10)})"/>`).join('') + [30, 226].map(x => `<g transform="translate(${x} 30)"><ellipse rx="10" ry="13" fill="${[D.yel, D.blue][x > 100 ? 1 : 0]}" stroke="${INK}" stroke-width="1"/><path d="M0 13 Q-4 30 2 46" stroke="${INK}" stroke-width="1" fill="none"/></g>`).join('') + `<rect y="${fl}" width="${W}" height="14" fill="#7A0040"/>`; }
  return s;
}
  const FONT = document.createElement('style');
  FONT.textContent = "@font-face{font-family:'Fred';font-weight:700;src:url(/brands/daras/fonts/fred700.woff) format('woff')}@font-face{font-family:'Fred';font-weight:500;src:url(/brands/daras/fonts/fred500.woff) format('woff')}@font-face{font-family:'Leck';src:url(/brands/daras/fonts/leck400.woff) format('woff')}";
  document.head.appendChild(FONT);
  const DEFS_INNER = DDEFS.replace(/^<svg[^>]*><defs>/, '').replace(/<\/defs><\/svg>$/, '') + FILTERS;
  const STAGES = [
    { id: 'farm', name: 'The farm', min: 0 }, { id: 'kitchen', name: 'Kitchen', min: 2 }, { id: 'ramadan', name: 'Ramadan night', min: 2, badge: 'night' },
    { id: 'churn', name: 'The churn', min: 3 }, { id: 'sahel', name: 'Sahel beach', min: 3 }, { id: 'counter', name: 'Dara’s counter', min: 4 },
    { id: 'winter', name: 'Snow day', min: 4 }, { id: 'hive', name: 'Honey hive', min: 5 }, { id: 'gouna', name: 'Gouna sunset', min: 5 },
    { id: 'caramel', name: 'Caramel drip', min: 6 }, { id: 'valentine', name: 'Love wall', min: 6, badge: 'streak7' }, { id: 'pist', name: 'Pistachio garden', min: 7 },
    { id: 'sink', name: 'Chocolate sink', min: 8 }, { id: 'party', name: 'Party', min: 8, badge: 'squad' }, { id: 'polaroid', name: 'Polaroid wall', min: 9 }, { id: 'neon', name: 'Neon cone', min: 10, badge: 'pioneer' },
  ];
  const OUTFITS = [
    { id: '', name: 'Phase flavour', colors: ['#F7D98C', '#E8B94E'], min: 0 },
    { id: 'straw', name: 'Strawberry', min: 4 }, { id: 'choc', name: 'Chocolate', min: 4 }, { id: 'mint', name: 'Mint', min: 5 },
    { id: 'lemon', name: 'Lemon', min: 5 }, { id: 'cookie', name: 'Cookies', min: 6 }, { id: 'pink', name: 'Pink neon', min: 7, badge: 'top10' },
    { id: 'pist', name: 'Pistachio', min: 7 }, { id: 'almond', name: 'Almond', min: 6 }, { id: 'honey', name: 'Honeycomb', min: 5 }, { id: 'vanilla', name: 'Vanilla', min: 4 },
  ].map(o => ({ ...o, colors: o.colors || FLV[o.id] }));
  const ACCS = [
    { id: 'bow', name: 'Bow', min: 1, slot: 'head' }, { id: 'beanie', name: 'Beanie', min: 2, slot: 'head' }, { id: 'shades', name: 'Shades', min: 3, slot: 'face' },
    { id: 'scarf', name: 'Scarf', min: 4, slot: 'neck' }, { id: 'sunhat', name: 'Sun hat', min: 5, slot: 'head', badge: 'early' }, { id: 'cherry', name: 'Cherry', min: 6, slot: 'top' },
    { id: 'wafer', name: 'Wafer', min: 6, slot: 'top' }, { id: 'sprinkles', name: 'Sprinkles', min: 7, slot: 'top' }, { id: 'camera', name: 'Camera', min: 8, slot: 'hand', badge: 'friend' },
    { id: 'fanous', name: 'Fanous', min: 8, slot: 'hand', badge: 'night' }, { id: 'crown', name: 'Crown', min: 10, slot: 'head', badge: 'legend' },
  ];
  const MOODS = {
    thriving: { label: 'Frosty', line: 'Brr! You came back. I’m perfectly frosty.' },
    happy: { label: 'Happy', line: 'Hi! Round, cold and happy to see you.' },
    okay: { label: 'Okay', line: 'Losing my chill a little… a visit would help.' },
    sleepy: { label: 'Softening', line: 'I’m starting to drip. Come see me soon?' },
    sad: { label: 'Melted', line: 'I melted waiting for you. A visit fixes everything.' },
  };
  const phaseOf = lv => Math.min(10, Math.max(1, lv || 1));
  const svg = (vb, inner, cls = '') => `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" class="${cls}" preserveAspectRatio="xMidYMid meet"><defs>${DEFS_INNER}</defs>${inner}</svg>`;
  const body = (lv, look = {}, mood = 'happy') => honey(phaseOf(lv), mood, { fl: look.outfit || undefined, acc: (look.acc || []).filter(a => ACC[a]), quiet: true, noShadow: true });
  window.ST_CHAR = {
    name: 'Honey', color: '#CD006A', levels: PH.length, treat: '🍯', faces: true,
    fonts: [{ family: 'Fred', weight: 700, url: '/brands/daras/fonts/fred700.woff' }, { family: 'Fred', weight: 500, url: '/brands/daras/fonts/fred500.woff' }, { family: 'Leck', weight: 400, url: '/brands/daras/fonts/leck400.woff' }],
    stages: STAGES, outfits: OUTFITS, accessories: ACCS, maxAcc: 3,
    lines: ['Brr!', 'Scoop scoop!', 'Did someone say honeycomb?', 'I’m cool. Literally.', 'One more visit and I level up 👀', 'Don’t let me melt!', 'Sprinkles are my love language.', 'Wheee!'],
    mood(days, orders) {
      if (!orders) return { id: 'happy', ...MOODS.happy, line: 'I’m a tiny drop of milk. Your first visit wakes me up!' };
      const id = days < 7 ? 'thriving' : days < 10 ? 'happy' : days < 21 ? 'okay' : days < 30 ? 'sleepy' : 'sad';
      return { id, ...MOODS[id] };
    },
    defaultStage: lv => PH[phaseOf(lv) - 1].bg,
    phaseName: lv => PH[phaseOf(lv) - 1].n,
    // Just the character, standing on y=192 in a 200-wide box.
    avatar(lv, look, mood) { return svg('-12 -46 224 246', body(lv, look, mood)); },
    // Character on a stage. The hero sits in <g class="hero"> so pages can animate it.
    scene(lv, look = {}, mood = 'happy', o = {}) {
      const W = 256, H = o.h || 170, fl = H - 14, k = o.k || .66;
      const st = look.stage || PH[phaseOf(lv) - 1].bg;
      const hero = `<g transform="translate(${128 - 100 * k} ${fl + 3 - 192 * k}) scale(${k})"><g class="hero">${body(lv, look, mood)}</g></g>`;
      return svg(`0 0 ${W} ${H}`, sceneBg(st, W, H) + `<ellipse cx="128" cy="${fl + 2}" rx="${46 * k}" ry="${5 * k}" fill="#000" opacity=".14" class="hero-shadow"/>` + hero, 'scene');
    },
    // A wide card picture for Apple/Google Wallet (1125 x 432).
    strip(lv, look = {}) { return svg('0 0 256 98', sceneBg(look.stage || PH[phaseOf(lv) - 1].bg, 256, 98) + `<g transform="translate(${128 - 100 * .46} ${84 + 3 - 192 * .46}) scale(.46)">${body(lv, look, 'thriving')}</g>`); },
  };
})();

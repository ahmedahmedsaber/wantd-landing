/* Shello's · Lil' Shello the burger. Character module for Stampet (window.ST_CHAR). Demo, not affiliated. */
(function () {
let _id = 0; const uid = p => p + (++_id);
const lg = (stops, x2 = 0, y2 = 1) => { const id = uid('lg'); return { id, url: `url(#${id})`, def: `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map((c, i) => `<stop offset="${i / (stops.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient>` }; };
const INK = '#3A2218';
const S = { red: '#AA3E31', redD: '#7E2A20', redL: '#D9796B', redP: '#F3D2C8', cream: '#EEE8DA', paper: '#F7F3EA', blue: '#3974AE', blueD: '#28527E', blueL: '#C7DAEC', bun: '#E0973E', bunD: '#B86F1E', bunL: '#F0B866', dough: '#F5E6C8', patty: '#6B3A22', pattyD: '#4A2615', cheese: '#F7C33B', cheeseD: '#D99A12', prov: '#FBF1D0', lettuce: '#8FC15A', lettD: '#5E9636', tomato: '#D9463A', pickle: '#7FA83C', mush: '#C9B090', honey: '#E8A21C', truffle: '#3A2E2A', gold: '#F2C14E', goldD: '#C9921A', pink: '#F2A9B4', night: '#1B2436', must: '#E8B923', ketch: '#C8322A', mint: '#9ED9B4', chick: '#D98A2B', chickD: '#A8621A', steel: '#C9D3DE', steelD: '#8E9AA8' };
const place = (g, x, k, fl) => `<g transform="translate(${x - 100 * k} ${fl + 3 - 192 * k}) scale(${k})">${g}</g>`;
const scG = (s, sc) => `<g transform="translate(100 192) scale(${sc}) translate(-100 -192)">${s}</g>`;
let INKC = INK;
const st = (w = 3.2) => `stroke="${INKC}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const LN = () => INKC;
const SDEFS = `<svg width="0" height="0" style="position:absolute"><defs>
<filter id="kclay" x="-25%" y="-25%" width="150%" height="150%"><feGaussianBlur in="SourceAlpha" stdDeviation="5" result="b"/><feSpecularLighting in="b" surfaceScale="6" specularConstant=".8" specularExponent="20" lighting-color="#fff" result="sp"><fePointLight x="40" y="-40" z="170"/></feSpecularLighting><feComposite in="sp" in2="SourceAlpha" operator="in" result="sp2"/><feDiffuseLighting in="b" surfaceScale="5" diffuseConstant="1.15" lighting-color="#fff" result="df"><feDistantLight azimuth="225" elevation="50"/></feDiffuseLighting><feComposite in="SourceGraphic" in2="df" operator="arithmetic" k1="1" k2="0" k3="0" k4="0" result="lit"/><feComposite in="lit" in2="sp2" operator="arithmetic" k1="0" k2="1" k3=".5" k4="0" result="out"/><feComposite in="out" in2="SourceAlpha" operator="in"/></filter>
<filter id="ssticker" x="-25%" y="-25%" width="150%" height="150%"><feMorphology in="SourceAlpha" operator="dilate" radius="7" result="d"/><feFlood flood-color="#fff"/><feComposite in2="d" operator="in" result="w"/><feMorphology in="SourceAlpha" operator="dilate" radius="10" result="d2"/><feFlood flood-color="${S.red}"/><feComposite in2="d2" operator="in" result="k"/><feOffset in="k" dx="4" dy="5" result="o"/><feMerge><feMergeNode in="o"/><feMergeNode in="k"/><feMergeNode in="w"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="sglow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<pattern id="szig" width="16" height="10" patternUnits="userSpaceOnUse"><path d="M-1 8.5 L4 2.5 L8 7.5 L12 2.5 L17 8.5" fill="none" stroke="${S.cream}" stroke-width="2.2" stroke-linejoin="round"/></pattern>
<pattern id="szigS" width="16" height="10" patternUnits="userSpaceOnUse"><path d="M-1 8.5 L4 2.5 L8 7.5 L12 2.5 L17 8.5" fill="none" stroke="${S.cream}" stroke-width="2.2" stroke-linejoin="round" opacity=".16"/></pattern>
<pattern id="szigR" width="16" height="10" patternUnits="userSpaceOnUse"><path d="M-1 8.5 L4 2.5 L8 7.5 L12 2.5 L17 8.5" fill="none" stroke="${S.red}" stroke-width="2.2" stroke-linejoin="round"/></pattern>
<pattern id="sgrid" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M12 0 L0 0 L0 12" fill="none" stroke="${S.blue}" stroke-width="1" opacity=".3"/></pattern>
<pattern id="shex" width="24" height="14" patternUnits="userSpaceOnUse"><path d="M0 7 L4 0 L12 0 L16 7 L12 14 L4 14Z M16 7 L24 7" fill="none" stroke="${S.honey}" stroke-width="1.4" opacity=".4"/></pattern>
</defs></svg>`;
/* ---------------- bits ---------------- */
const spark = (x, y, r, c = S.gold) => `<path d="M${x} ${y - r} L${x + r * .25} ${y - r * .25} L${x + r} ${y} L${x + r * .25} ${y + r * .25} L${x} ${y + r} L${x - r * .25} ${y + r * .25} L${x - r} ${y} L${x - r * .25} ${y - r * .25}Z" fill="${c}" ${st(1.4)}/>`;
const hrt = (x, y, r, c = S.redL) => `<path d="M${x} ${y + r * .9} C${x - r * 1.6} ${y - r * .2} ${x - r * .8} ${y - r * 1.4} ${x} ${y - r * .45} C${x + r * .8} ${y - r * 1.4} ${x + r * 1.6} ${y - r * .2} ${x} ${y + r * .9}Z" fill="${c}" ${st(1.4)}/>`;
const steam = (x, y, c = '#fff', w = 3.4) => `<path d="M${x} ${y} q-6 -8 0 -16 q6 -8 0 -16" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" opacity=".9"/>`;
const fT = (x, y, size, c = S.red, t = 'Shello’s', anchor = 'middle', extra = '') => `<text x="${x}" y="${y}" font-family="Baloo" font-weight="800" font-size="${size}" fill="${c}" text-anchor="${anchor}" ${extra}>${t}</text>`;
const cav = (x, y, size, c, t, anchor = 'start') => `<text x="${x}" y="${y}" font-family="Caveat" font-weight="700" font-size="${size}" fill="${c}" text-anchor="${anchor}">${t}</text>`;
/* the round burger badge, redrawn */
function logo(x, y, k = 1, o = {}) {
  const id = uid('lg');
  return `<g transform="translate(${x} ${y}) scale(${k})"><circle r="40" fill="${S.red}"/><circle r="40" fill="url(#szig)"/><circle r="40" fill="none" stroke="${S.redD}" stroke-width="1.5"/>
  ${o.noText ? '' : `<path id="${id}" d="M-27 -12 A30 30 0 0 1 27 -12" fill="none" stroke="${S.cream}" stroke-width="13" stroke-linecap="round"/><text font-family="Baloo" font-weight="800" font-size="10.5" fill="${S.blue}" letter-spacing=".6"><textPath href="#${id}" startOffset="50%" text-anchor="middle" dominant-baseline="middle">SHELLO’S</textPath></text>`}
  <g transform="translate(0 6)" fill="${S.cream}" stroke="${S.blue}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><path d="M-22 -4 Q-22 -22 0 -22 Q22 -22 22 -4Z"/><path d="M-22 15 L22 15 Q22 25 13 25 L-13 25 Q-22 25 -22 15Z"/><rect x="-24" y="4" width="48" height="8" rx="4"/><path d="M-24 0 q4 4.5 8 0 t8 0 t8 0 t8 0 t8 0 t8 0" fill="none" stroke="${S.cream}" stroke-width="6"/><path d="M-24 0 q4 4.5 8 0 t8 0 t8 0 t8 0 t8 0 t8 0" fill="none"/>${[[-7, -13], [0, -16], [7, -13]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r=".9" fill="${S.blue}"/>`).join('')}</g></g>`;
}
/* faces */
function bface(cx, cy, mood = 'happy', k = 1, o = {}) {
  const ex = (o.ex || 15) * k; let s = '';
  const eye = (x) => `<ellipse cx="${x}" cy="${cy}" rx="${5.6 * k}" ry="${7 * k}" fill="${INK}"/><circle cx="${x + 1.8 * k}" cy="${cy - 2.4 * k}" r="${2 * k}" fill="#fff"/>`;
  const cheeks = (c = S.pink, op = .7) => `<ellipse cx="${cx - ex - 7 * k}" cy="${cy + 10 * k}" rx="${5.4 * k}" ry="${3.2 * k}" fill="${c}" opacity="${op}"/><ellipse cx="${cx + ex + 7 * k}" cy="${cy + 10 * k}" rx="${5.4 * k}" ry="${3.2 * k}" fill="${c}" opacity="${op}"/>`;
  if (mood === 'sleepy') return cheeks() + `<path d="M${cx - ex - 6 * k} ${cy} Q${cx - ex} ${cy + 5 * k} ${cx - ex + 6 * k} ${cy} M${cx + ex - 6 * k} ${cy} Q${cx + ex} ${cy + 5 * k} ${cx + ex + 6 * k} ${cy}" stroke="${INK}" stroke-width="${2.8 * k}" fill="none" stroke-linecap="round"/><ellipse cx="${cx}" cy="${cy + 12 * k}" rx="${3 * k}" ry="${3.6 * k}" fill="${INK}"/>`;
  if (mood === 'okay') return cheeks(S.pink, .4) + `<path d="M${cx - ex - 6 * k} ${cy - 1 * k} L${cx - ex + 6 * k} ${cy - 1 * k} M${cx + ex - 6 * k} ${cy - 1 * k} L${cx + ex + 6 * k} ${cy - 1 * k}" stroke="${INK}" stroke-width="${2.6 * k}" stroke-linecap="round"/><path d="M${cx - ex - 4.5 * k} ${cy} Q${cx - ex} ${cy + 6 * k} ${cx - ex + 4.5 * k} ${cy}Z M${cx + ex - 4.5 * k} ${cy} Q${cx + ex} ${cy + 6 * k} ${cx + ex + 4.5 * k} ${cy}Z" fill="${INK}"/><path d="M${cx - 5 * k} ${cy + 12 * k} L${cx + 5 * k} ${cy + 12 * k}" stroke="${INK}" stroke-width="${2.6 * k}" stroke-linecap="round"/>`;
  if (mood === 'sad') return `<path d="M${cx - ex - 6 * k} ${cy + 2 * k} Q${cx - ex} ${cy - 3 * k} ${cx - ex + 6 * k} ${cy + 2 * k} M${cx + ex - 6 * k} ${cy + 2 * k} Q${cx + ex} ${cy - 3 * k} ${cx + ex + 6 * k} ${cy + 2 * k}" stroke="${INK}" stroke-width="${2.8 * k}" fill="none" stroke-linecap="round"/><path d="M${cx - 6 * k} ${cy + 15 * k} Q${cx} ${cy + 9 * k} ${cx + 6 * k} ${cy + 15 * k}" stroke="${INK}" stroke-width="${2.8 * k}" fill="none" stroke-linecap="round"/><path d="M${cx - ex - 2 * k} ${cy + 6 * k} q${-2 * k} ${6 * k} 0 ${8 * k} q${2 * k} ${-2 * k} 0 ${-8 * k}Z" fill="#8EC5F0"/>`;
  s += cheeks() + eye(cx - ex) + eye(cx + ex);
  if (o.lashes) s += `<path d="M${cx - ex - 5 * k} ${cy - 6 * k} l${-4 * k} ${-3 * k} M${cx + ex + 5 * k} ${cy - 6 * k} l${4 * k} ${-3 * k}" stroke="${INK}" stroke-width="${2 * k}" stroke-linecap="round"/>`;
  if (mood === 'thriving') s += `<path d="M${cx - 8 * k} ${cy + 8 * k} L${cx + 8 * k} ${cy + 8 * k} Q${cx + 7 * k} ${cy + 19 * k} ${cx} ${cy + 19 * k} Q${cx - 7 * k} ${cy + 19 * k} ${cx - 8 * k} ${cy + 8 * k}Z" fill="${INK}"/><path d="M${cx - 4 * k} ${cy + 16 * k} Q${cx} ${cy + 12 * k} ${cx + 4 * k} ${cy + 16 * k}" fill="#F0606E"/>`;
  else s += `<path d="M${cx - 6 * k} ${cy + 9 * k} Q${cx - 3 * k} ${cy + 14 * k} ${cx} ${cy + 10 * k} Q${cx + 3 * k} ${cy + 14 * k} ${cx + 6 * k} ${cy + 9 * k}" stroke="${INK}" stroke-width="${2.6 * k}" fill="none" stroke-linecap="round"/>`;
  return s;
}
const feet = (xl, xr, y, c = S.cream) => [xl, xr].map(x => `<path d="M${x} ${y - 12} L${x} ${y - 5}" stroke="${LN()}" stroke-width="4" stroke-linecap="round"/><path d="M${x - 10} ${y + 2} Q${x - 11} ${y - 8} ${x} ${y - 8} Q${x + 12} ${y - 8} ${x + 12} ${y + 2}Z" fill="${c}" ${st(2.4)}/>`).join('');
const arm = (x1, y1, x2, y2, cx, cy, h = S.cream) => `<path d="M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}" stroke="${LN()}" stroke-width="4.2" fill="none" stroke-linecap="round"/><circle cx="${x2}" cy="${y2}" r="6.4" fill="${h}" ${st(2.2)}/>`;
const shadow = (rx = 48) => `<ellipse cx="100" cy="190" rx="${rx}" ry="6.5" fill="#000" opacity=".14"/>`;
/* ---------------- burger layers ---------------- */
const LH = { patty: 14, cheese: 5, prov: 5, lettuce: 8, tomato: 6, pickle: 5, mush: 7, onion: 6, ketch: 3, honey: 3, truf: 4, steak: 12, arugula: 8, chicken: 22 };
const squig = (y, c, w = 5) => `<path d="M50 ${y} q8 -5 16 0 t16 0 t16 0 t16 0 t16 0 t16 0" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
function layer(t, yb) {
  const h = LH[t], y = yb - h;
  if (t === 'patty') return `<rect x="44" y="${y}" width="112" height="${h}" rx="7" fill="${S.patty}" ${st(2.8)}/>` + [58, 78, 101, 124, 142].map((x, i) => `<circle cx="${x}" cy="${y + h / 2 + (i % 2 ? 2 : -2)}" r="1.6" fill="${S.pattyD}"/>`).join('');
  if (t === 'cheese' || t === 'prov') return `<path d="M45 ${y} L155 ${y} L155 ${yb} L142 ${yb} l-7 13 l-7 -13 L98 ${yb} l-5 9 l-5 -9 L64 ${yb} l-4 7 l-4 -7 L45 ${yb}Z" fill="${t === 'prov' ? S.prov : S.cheese}" ${st(2.4)}/>`;
  if (t === 'lettuce' || t === 'arugula') { let d = `M42 ${y + 1} L158 ${y + 1}`; for (let i = 0; i < 8; i++) d += t === 'lettuce' ? ` Q${158 - 7.25 - i * 14.5} ${yb + 8} ${158 - 14.5 - i * 14.5} ${yb - 1}` : ` L${158 - 7.25 - i * 14.5} ${yb + 7} L${158 - 14.5 - i * 14.5} ${yb - 1}`; return `<path d="${d}Z" fill="${t === 'lettuce' ? S.lettuce : S.lettD}" ${st(2.4)}/>`; }
  if (t === 'tomato') return `<rect x="50" y="${y}" width="100" height="${h}" rx="3" fill="${S.tomato}" ${st(2.4)}/>`;
  if (t === 'pickle') return [62, 87, 113, 138].map(x => `<ellipse cx="${x}" cy="${y + h / 2}" rx="11" ry="${h / 2 + .6}" fill="${S.pickle}" ${st(2)}/>`).join('');
  if (t === 'mush') return [60, 80, 100, 120, 140].map(x => `<path d="M${x - 9} ${yb} Q${x - 9} ${y - 1} ${x} ${y - 1} Q${x + 9} ${y - 1} ${x + 9} ${yb}Z" fill="${S.mush}" ${st(2)}/>`).join('');
  if (t === 'onion') return [66, 100, 134].map(x => `<ellipse cx="${x}" cy="${y + h / 2}" rx="15" ry="${h / 2 + .5}" fill="#F6E7D0" ${st(2)}/><ellipse cx="${x}" cy="${y + h / 2}" rx="7" ry="1.4" fill="${S.bunD}" opacity=".5"/>`).join('');
  if (t === 'ketch') return squig(yb - 1, S.ketch) + `<path d="M132 ${yb} q2 9 -2 10" stroke="${S.ketch}" stroke-width="4.4" fill="none" stroke-linecap="round"/>`;
  if (t === 'honey') return squig(yb - 1, S.honey, 5.4) + [[62, 12], [118, 9]].map(([x, l]) => `<path d="M${x} ${yb} l0 ${l}" stroke="${S.honey}" stroke-width="5" stroke-linecap="round"/>`).join('');
  if (t === 'truf') return squig(yb - 1, '#E3D5BC', 5.6) + [64, 92, 126].map(x => `<circle cx="${x}" cy="${yb - 2}" r="1.4" fill="${S.truffle}"/>`).join('');
  if (t === 'steak') return `<path d="M43 ${yb} Q40 ${y + 4} 52 ${y + 2} Q70 ${y - 3} 88 ${y + 2} Q104 ${y - 3} 122 ${y + 2} Q140 ${y - 3} 150 ${y + 2} Q160 ${y + 5} 157 ${yb}Z" fill="#8A4B2C" ${st(2.6)}/>` + [[60, S.ketch], [82, S.must], [106, S.lettuce], [128, S.ketch], [144, S.must]].map(([x, c], i) => `<rect x="${x}" y="${y + 4 + (i % 2) * 2}" width="9" height="4" rx="2" fill="${c}" transform="rotate(${i * 25 - 30} ${x + 4} ${y + 6})"/>`).join('');
  if (t === 'chicken') return `<path d="M42 ${yb} Q36 ${y + 12} 46 ${y + 7} Q50 ${y - 2} 62 ${y + 3} Q72 ${y - 5} 84 ${y + 1} Q96 ${y - 5} 108 ${y + 1} Q120 ${y - 5} 132 ${y + 2} Q146 ${y - 3} 153 ${y + 7} Q164 ${y + 12} 158 ${yb} Q150 ${yb + 5} 140 ${yb} Q120 ${yb + 5} 100 ${yb + 1} Q80 ${yb + 5} 60 ${yb} Q50 ${yb + 5} 42 ${yb}Z" fill="${S.chick}" ${st()}/>` + [[60, 12], [84, 8], [112, 13], [136, 9], [98, 16]].map(([x, d]) => `<path d="M${x} ${y + d} q4 -4 8 0" stroke="${S.chickD}" stroke-width="2" fill="none" stroke-linecap="round"/>`).join('');
  return '';
}

/* accessories, drawn for a bun whose top edge sits at y=60 and eyes at y=96 */
const SACC = {
  paperhat: () => `<path d="M66 72 L74 38 L128 40 L134 72 Q100 60 66 72Z" fill="#fff" ${st(2.6)}/><path d="M68 64 Q100 52 132 64" stroke="${S.red}" stroke-width="6" fill="none"/><path d="M76 46 L126 48" stroke="${S.blue}" stroke-width="2.4"/>`,
  chef: () => `<path d="M74 66 Q58 44 78 36 Q84 18 100 24 Q116 18 122 36 Q142 44 126 66Z" fill="#fff" ${st(2.6)}/><path d="M73 60 Q100 52 127 60 L127 70 Q100 62 73 70Z" fill="#fff" ${st(2.4)}/>`,
  shades: () => `<g transform="translate(100 94)"><path d="M-36 -8 L-6 -8 L-8 6 Q-22 10 -34 4Z" fill="#1A1A1A" stroke="${S.ketch}" stroke-width="3.4" stroke-linejoin="round"/><path d="M36 -8 L6 -8 L8 6 Q22 10 34 4Z" fill="#1A1A1A" stroke="${S.ketch}" stroke-width="3.4" stroke-linejoin="round"/><path d="M-6 -6 L6 -6" stroke="${S.ketch}" stroke-width="3.4"/><path d="M-28 -3 L-18 -3 M20 -3 L28 -3" stroke="#fff" stroke-width="2.2" opacity=".6"/></g>`,
  crown: () => `<path d="M76 68 L78 36 L90 50 L100 28 L110 50 L122 36 L124 68 Q100 60 76 68Z" fill="${S.gold}" ${st(2.6)}/>${[[88, 58, S.red], [100, 54, S.blue], [112, 58, S.red]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="3.4" fill="${c}" ${st(1.4)}/>`).join('')}`,
  tophat: () => `<path d="M78 62 L80 26 L120 26 L122 62Z" fill="${S.night}" ${st(2.6)}/><path d="M79 50 L121 50 L121.6 60 L78.4 60Z" fill="${S.red}"/><ellipse cx="100" cy="63" rx="36" ry="6.5" fill="${S.night}" ${st(2.6)}/>`,
  monocle: () => `<circle cx="115" cy="96" r="12" fill="#fff" fill-opacity=".25" stroke="${S.goldD}" stroke-width="3"/><path d="M127 98 Q138 116 132 134" stroke="${S.goldD}" stroke-width="1.8" fill="none"/>`,
  bowtie: () => `<g transform="translate(100 124)"><path d="M0 0 L-15 -9 L-15 9Z M0 0 L15 -9 L15 9Z" fill="${S.red}" ${st(2.2)}/><circle r="4" fill="${S.red}" ${st(2)}/></g>`,
  mushcap: () => `<path d="M56 74 Q58 34 100 32 Q142 34 144 74 Q100 62 56 74Z" fill="#B9825A" ${st(2.8)}/>${[[78, 50, 6], [104, 44, 7], [126, 56, 5]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#F3E2C8"/>`).join('')}`,
  party: () => `<path d="M82 68 L100 22 L118 68 Q100 60 82 68Z" fill="${S.blue}" ${st(2.6)}/><path d="M90 48 L108 42 M86 58 L114 52" stroke="${S.cream}" stroke-width="3"/><circle cx="100" cy="20" r="6" fill="${S.gold}" ${st(2)}/>`,
  bow: () => `<g transform="translate(132 70) rotate(20)"><path d="M0 0 L-15 -10 L-15 10Z M0 0 L15 -10 L15 10Z" fill="${S.redL}" ${st(2.4)}/><circle r="4.5" fill="${S.redL}" ${st(2)}/></g>`,
  glasses: () => `<g transform="translate(100 96)"><circle cx="-15" cy="0" r="10.5" fill="#fff" fill-opacity=".25" ${st(2.4)}/><circle cx="15" cy="0" r="10.5" fill="#fff" fill-opacity=".25" ${st(2.4)}/><path d="M-4.5 0 L4.5 0" ${st(2.4)}/></g>`,
  g3d: () => `<g transform="translate(100 95)"><rect x="-32" y="-10" width="64" height="20" rx="4" fill="#fff" ${st(2.4)}/><rect x="-27" y="-6" width="22" height="12" rx="2" fill="${S.ketch}"/><rect x="5" y="-6" width="22" height="12" rx="2" fill="${S.blue}"/></g>`,
  fez: () => `<path d="M80 66 L85 34 L115 34 L120 66 Q100 60 80 66Z" fill="${S.ketch}" ${st(2.6)}/><path d="M100 34 Q116 34 122 50" stroke="${INK}" stroke-width="2" fill="none"/><path d="M122 50 l-2 12 M122 50 l2 12 M122 50 l0 13" stroke="${S.gold}" stroke-width="2"/>`,
  cap: () => `<path d="M64 72 Q66 40 100 40 Q134 40 136 72 Q100 62 64 72Z" fill="${S.blue}" ${st(2.6)}/><path d="M66 70 L36 68 Q40 58 68 60" fill="${S.blue}" ${st(2.4)}/><circle cx="100" cy="40" r="4" fill="${S.cream}" ${st(1.6)}/>`,
  sunhat: () => `<ellipse cx="100" cy="68" rx="62" ry="10" fill="#F6DB8A" ${st(2.6)}/><path d="M72 66 Q72 38 100 38 Q128 38 128 66Z" fill="#F6DB8A" ${st(2.6)}/><path d="M73 60 L127 60" stroke="${S.red}" stroke-width="6"/>`,
  witch: () => `<path d="M82 64 L104 12 L122 64Z" fill="#3B2A52" ${st(2.6)}/><path d="M84 56 L120 56 L122 64 L82 64Z" fill="${S.bun}"/><ellipse cx="100" cy="66" rx="46" ry="7" fill="#3B2A52" ${st(2.6)}/>`,
  propeller: () => `<path d="M72 68 Q74 46 100 46 Q126 46 128 68 Q100 60 72 68Z" fill="${S.blue}" ${st(2.4)}/><path d="M100 46 L100 36" ${st(2.4)}/><path d="M100 36 Q84 26 78 36 Q88 40 100 36 Q116 26 122 36 Q112 40 100 36Z" fill="${S.gold}" ${st(2)}/>`
};
/* things in the right hand, drawn for a hand at about (166,136) */
const HOLD = {
  spatula: () => `<g transform="translate(168 112) rotate(14)"><rect x="-3" y="0" width="6" height="32" rx="3" fill="${S.blue}" ${st(2)}/><path d="M-13 -26 L13 -26 L10 0 L-10 0Z" fill="${S.steel}" ${st(2.2)}/><path d="M-5 -20 L-5 -7 M0 -20 L0 -7 M5 -20 L5 -7" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/></g>`,
  ketchup: () => `<g transform="translate(172 128)"><path d="M-5 -10 L-3 -24 L3 -24 L5 -10Z" fill="${S.ketch}" ${st(2)}/><path d="M-10 -10 L10 -10 L10 14 Q10 19 5 19 L-5 19 Q-10 19 -10 14Z" fill="${S.ketch}" ${st(2.4)}/><rect x="-9" y="-2" width="18" height="9" fill="${S.cream}"/></g>`,
  soda: () => `<g transform="translate(172 128)"><path d="M3 -22 L10 -40" stroke="${S.blue}" stroke-width="4" stroke-linecap="round"/><path d="M-13 -16 L13 -16 L10 20 L-10 20Z" fill="#fff" ${st(2.4)}/><rect x="-11.5" y="-4" width="23" height="10" fill="${S.red}"/><rect x="-11.5" y="-4" width="23" height="10" fill="url(#szig)"/><rect x="-15" y="-21" width="30" height="6" rx="3" fill="${S.blue}" ${st(2)}/></g>`,
  fries: () => `<g transform="translate(172 128)">${[[-8, -30, -8], [-2, -34, -2], [4, -32, 4], [9, -28, 10]].map(([x, y, r]) => `<rect x="${x - 2.5}" y="${y}" width="5" height="30" rx="2" fill="${S.must}" ${st(1.6)} transform="rotate(${r} ${x} 0)"/>`).join('')}<path d="M-13 -10 L13 -10 L10 18 L-10 18Z" fill="${S.red}" ${st(2.4)}/><rect x="-11" y="-4" width="22" height="10" fill="url(#szig)"/></g>`,
  mushroom: () => `<g transform="translate(172 124)"><path d="M-5 0 L-6 16 L6 16 L5 0Z" fill="#F3E2C8" ${st(2.2)}/><path d="M-16 2 Q-16 -18 0 -18 Q16 -18 16 2Z" fill="#B9825A" ${st(2.4)}/><circle cx="-6" cy="-8" r="3" fill="#F3E2C8"/><circle cx="6" cy="-6" r="2.4" fill="#F3E2C8"/></g>`,
  dipper: () => `<g transform="translate(168 112) rotate(14)"><rect x="-2.5" y="-6" width="5" height="40" rx="2.5" fill="#C9A06A" ${st(2)}/><ellipse cx="0" cy="-16" rx="10" ry="13" fill="#C9A06A" ${st(2.2)}/><path d="M-9 -22 L9 -22 M-10 -16 L10 -16 M-9 -10 L9 -10" stroke="${INK}" stroke-width="1.6"/><path d="M0 -30 Q-12 -34 -9 -22 M8 -6 q3 12 -1 16" stroke="${S.honey}" stroke-width="5" fill="none" stroke-linecap="round"/></g>`,
  truffle: () => `<g transform="translate(172 124)"><ellipse cx="0" cy="16" rx="16" ry="4" fill="#fff" ${st(2)}/><path d="M-12 8 Q-16 -6 -6 -10 Q0 -18 8 -10 Q16 -6 12 8 Q0 16 -12 8Z" fill="${S.truffle}" ${st(2.2)}/><circle cx="-4" cy="-2" r="1.6" fill="#7A6A60"/><circle cx="5" cy="3" r="1.6" fill="#7A6A60"/>${spark(14, -18, 6)}</g>`,
  trophy: () => `<g transform="translate(172 120)"><path d="M-14 -20 L14 -20 L11 6 L-11 6Z" fill="${S.gold}" ${st(2.4)}/><path d="M-18 -16 Q-26 -8 -14 -2 M18 -16 Q26 -8 14 -2" stroke="${INK}" stroke-width="2.4" fill="none"/><rect x="-6" y="6" width="12" height="8" fill="${S.goldD}" ${st(2)}/><rect x="-12" y="14" width="24" height="6" rx="2" fill="${S.goldD}" ${st(2)}/>${fT(0, -2, 15, INK, 'S')}</g>`,
  mojito: () => `<g transform="translate(172 128)"><path d="M-12 -20 L12 -20 L9 18 L-9 18Z" fill="#E7F5D8" opacity=".95" ${st(2.4)}/><path d="M-11 -6 L11 -6 L9 18 L-9 18Z" fill="${S.mint}" opacity=".9"/><path d="M4 -20 L12 -38" stroke="${S.blue}" stroke-width="3.4" stroke-linecap="round"/><path d="M-6 -22 q-6 -8 2 -10 q4 6 -2 10Z" fill="${S.lettuce}" ${st(1.4)}/><circle cx="-2" cy="4" r="3" fill="#fff" opacity=".7"/></g>`,
  popcorn: () => `<g transform="translate(172 128)">${[[-8, -18], [0, -23], [8, -18], [-3, -14], [5, -13]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="#FFF3C9" ${st(1.6)}/>`).join('')}<path d="M-13 -12 L13 -12 L10 18 L-10 18Z" fill="#fff" ${st(2.4)}/><path d="M-7 -12 L-6 18 M0 -12 L0 18 M7 -12 L6 18" stroke="${S.red}" stroke-width="4"/></g>`,
  lantern: () => `<g transform="translate(174 122)"><path d="M0 -26 L0 -18" stroke="${INK}" stroke-width="2.4"/><path d="M-10 -18 L10 -18 L13 -8 L9 12 L-9 12 L-13 -8Z" fill="${S.gold}" ${st(2.4)}/><path d="M-6 -10 L6 -10 L5 6 L-5 6Z" fill="#FFF3B0"/></g>`,
  ball: () => `<g transform="translate(174 130)"><circle r="15" fill="#fff" ${st(2.4)}/><path d="M0 -6 L6 -2 L4 5 L-4 5 L-6 -2Z" fill="${INK}"/><path d="M0 -6 L0 -15 M6 -2 L14 -5 M4 5 L9 12 M-4 5 L-9 12 M-6 -2 L-14 -5" stroke="${INK}" stroke-width="1.8"/></g>`,
  balloon: () => `<g transform="translate(176 96)"><path d="M0 18 Q-6 34 -8 50" stroke="${INK}" stroke-width="1.8" fill="none"/><ellipse rx="15" ry="19" fill="${S.blue}" ${st(2.4)}/><ellipse cx="-5" cy="-7" rx="3" ry="5" fill="#fff" opacity=".5"/></g>`,
  jack: () => `<g transform="translate(174 132)"><ellipse rx="16" ry="13" fill="${S.bun}" ${st(2.2)}/><path d="M-8 -3 l4 -5 l4 5Z M2 -3 l4 -5 l4 5Z M-8 4 L8 4 L4 8 L-4 8Z" fill="${INK}"/><path d="M0 -13 Q0 -20 5 -22" stroke="${S.lettD}" stroke-width="3.4" fill="none" stroke-linecap="round"/></g>`,
  pancake: () => `<g transform="translate(172 132)"><rect x="-17" y="2" width="34" height="14" rx="3" fill="#fff" ${st(2.2)}/>${[-9, 0, 9].map(x => `<ellipse cx="${x}" cy="1" rx="7" ry="5" fill="${S.bunL}" ${st(1.6)}/>`).join('')}<path d="M-14 0 q7 -5 14 0 t14 0" stroke="#6B3A22" stroke-width="2.6" fill="none"/></g>`
};

/* ---------------- Lil' Shello ---------------- */
const PHL = [null, null, [], ['patty'], ['patty', 'cheese'], ['patty', 'cheese', 'pickle', 'ketch'], ['lettuce', 'tomato', 'patty', 'cheese', 'patty', 'cheese', 'onion'], ['lettuce', 'patty', 'cheese', 'mush', 'patty', 'cheese', 'mush'], ['lettuce', 'patty', 'prov', 'onion', 'patty', 'prov', 'honey'], ['arugula', 'tomato', 'patty', 'cheese', 'mush', 'patty', 'cheese', 'truf'], ['lettuce', 'tomato', 'patty', 'cheese', 'steak', 'prov']];
const PHOLD = [null, null, null, 'spatula', null, 'ketchup', 'soda', 'mushroom', 'dipper', 'truffle', 'trophy'];
const PACC = [null, [], [], [], ['paperhat'], ['paperhat'], ['shades'], ['mushcap'], [], ['tophat', 'monocle', 'bowtie'], ['crown']];
function shello(p, mood = 'happy', o = {}) {
  const prev = INKC; if (o.ink) INKC = o.ink;
  const sc = o.sc ?? [.62, .74, .8, .86, .9, 1, 1, 1, 1, 1.04][p - 1];
  let s = ''; const thr = mood === 'thriving' && !o.quiet, sad = mood === 'sad', pure = o.pure;
  if (!o.noShadow) s += shadow(p === 1 ? 40 : 50);
  if (p === 1) { // dough ball
    s += feet(88, 112, 188) + arm(58, 158, 40, 172, 44, 158) + arm(142, 158, 160, 172, 156, 158);
    s += `<path d="M54 182 Q44 128 100 122 Q156 128 146 182 Q100 190 54 182Z" fill="${sad ? '#D8CDB8' : S.dough}" ${st()}/><path d="M92 124 Q100 112 108 122" ${st(2.6)} fill="none"/><path d="M68 150 Q72 134 86 130" stroke="#fff" stroke-width="4" opacity=".7" fill="none" stroke-linecap="round"/>` + [[70, 172], [130, 166], [122, 140]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="#fff"/>`).join('');
    s += bface(100, 154, mood, .9);
    if (thr) s += steam(80, 112, S.redL) + steam(120, 112, S.redL);
  } else {
    const L = o.layers || PHL[p]; let yb = 162; const parts = [];
    L.forEach(t => { parts.push(layer(t, yb)); yb -= LH[t]; });
    const yT = yb, ym = (yT + 166) / 2, dy = yT - 118;
    const bunC = o.bun || (sad ? '#BDA98C' : (p === 10 && !pure ? S.gold : p === 2 ? S.bunL : S.bun));
    const holdK = o.hold !== undefined ? o.hold : (!pure ? PHOLD[p] : null);
    const up = mood === 'thriving' && !holdK;
    if (thr) s += steam(70, yT - 62, S.redL) + steam(130, yT - 66, S.redL) + steam(100, yT - 72, S.bunL);
    if (!pure && p === 10) s += `<path d="M56 ${yT - 6} Q28 150 34 186 L166 186 Q172 150 144 ${yT - 6}Z" fill="${S.red}" ${st(2.8)}/><path d="M48 186 L58 140 M152 186 L142 140" stroke="${S.gold}" stroke-width="2.4"/>`;
    if (!o.noFeet) s += feet(84, 116, 188, o.shoe || S.cream);
    if (!o.noArms) s += up ? arm(48, ym, 24, ym - 30, 28, ym - 2, o.hand) : arm(48, ym, 30, ym + 20, 32, ym + 2, o.hand);
    s += `<path d="M46 162 L154 162 L154 170 Q154 182 142 182 L58 182 Q46 182 46 170Z" fill="${bunC}" ${st()}/>`;
    s += parts.join('');
    s += `<path d="M46 ${yT} C46 ${yT - 40} 66 ${yT - 58} 100 ${yT - 58} C134 ${yT - 58} 154 ${yT - 40} 154 ${yT} Q154 ${yT + 4} 148 ${yT + 4} L52 ${yT + 4} Q46 ${yT + 4} 46 ${yT}Z" fill="${bunC}" ${st()}/>`;
    s += `<path d="M56 ${yT - 22} Q60 ${yT - 42} 78 ${yT - 50}" stroke="#fff" stroke-width="4" opacity=".4" fill="none" stroke-linecap="round"/>`;
    s += [[100, -51], [84, -47], [116, -47], [69, -39], [131, -39]].map(([x, d], i) => `<ellipse cx="${x}" cy="${yT + d}" rx="2.6" ry="1.6" fill="${S.cream}" transform="rotate(${(i - 2) * 18} ${x} ${yT + d})"/>`).join('');
    if (!pure && p === 8) { const a = yT - 58; s += `<path d="M60 ${a + 22} Q62 ${a} 100 ${a} Q138 ${a} 140 ${a + 22} Q141 ${a + 36} 135 ${a + 36} Q130 ${a + 36} 130 ${a + 24} Q122 ${a + 17} 112 ${a + 19} Q100 ${a + 13} 88 ${a + 19} Q78 ${a + 17} 70 ${a + 24} Q70 ${a + 32} 65 ${a + 32} Q60 ${a + 32} 60 ${a + 22}Z" fill="${S.honey}" ${st(2.4)}/><path d="M76 ${a + 10} Q88 ${a + 4} 100 ${a + 5}" stroke="#fff" stroke-width="3" opacity=".6" fill="none" stroke-linecap="round"/>` + steam(40, yT - 30, '#A9A19A') + steam(162, yT - 44, '#A9A19A'); }
    s += bface(100, yT - 22, mood, .95, { lashes: o.lashes });
    if (p === 3 && !pure && !o.quiet) s += cav(10, yT - 30, 22, S.red, 'smash!') + spark(158, yT - 50, 6, S.gold);
    if (sad && !o.quiet) s += cav(140, yT - 52, 26, S.blue, 'brr') + [[40, yT - 40], [166, yT - 20]].map(([x, y]) => `<g transform="translate(${x} ${y})" stroke="${S.blue}" stroke-width="2.4" stroke-linecap="round">${[0, 60, 120].map(r => `<path d="M0 -8 L0 8" transform="rotate(${r})"/>`).join('')}</g>`).join('');
    if (mood === 'sleepy' && !o.quiet) s += cav(142, yT - 44, 26, S.blue, 'zz');
    const acc = o.accOnly ? (o.acc || []) : [...(pure ? [] : PACC[p]), ...(o.acc || [])];
    s += `<g transform="translate(0 ${dy})">${acc.map(a => SACC[a] ? SACC[a]() : '').join('')}</g>`;
    if (!o.noArms) s += holdK ? arm(152, ym, 166, ym - 4, 162, ym + 10, o.hand) : (up ? arm(152, ym, 176, ym - 30, 172, ym - 2, o.hand) : arm(152, ym, 170, ym + 20, 168, ym + 2, o.hand));
    if (holdK && HOLD[holdK]) s += `<g transform="translate(0 ${ym - 140})">${HOLD[holdK]()}</g>`;
  }
  if (thr) s += spark(24, 96, 8) + spark(180, 84, 6, S.redL);
  INKC = prev;
  return scG(s, sc);
}
const PH = [
  { n: 'Dough Ball', t: 'Fresh brioche dough, still proofing', bg: 'bakery', tag: 'On the proofing tray' },
  { n: 'Brioche Bun', t: 'Baked golden and buttery', bg: 'oven', tag: 'Fresh out of the oven' },
  { n: 'Smashed', t: 'First patty, first smash', bg: 'griddle', tag: 'On your flat-top' },
  { n: 'Cheesy', t: 'American cheese and a paper hat', bg: 'melt', tag: 'Under the melting dome' },
  { n: 'OG Hit', t: 'Ketchup, mustard, pickles', bg: 'counter', tag: 'At your counter' },
  { n: 'Double Trouble', t: 'Two patties and red shades', bg: 'mall', tag: 'Out at Open Air Mall' },
  { n: 'Mushroom Madness', t: 'Creamy mushrooms on top', bg: 'forest', tag: 'In the mushroom patch' },
  { n: 'Smokey Honey', t: 'Provolone, onions, fermented honey', bg: 'smoke', tag: 'In the smokehouse' },
  { n: 'Truffle Trouble', t: 'Top hat, monocle, truffle sauce', bg: 'truffle', tag: 'At the truffle club' },
  { n: 'Super Shello’s Bomb', t: 'Golden bun, crown and cape', bg: 'stage', tag: 'The Shello’s legend' }
];
function sceneBg(type, W = 256, H = 112) {
  const fl = H - 14; let s = '';
  const wall = (a, b) => { const g = lg([a, b]); return `<defs>${g.def}</defs><rect width="${W}" height="${H}" fill="${g.url}"/>`; };
  const floor = (c, d) => `<rect y="${fl}" width="${W}" height="14" fill="${c}"/>${Array.from({ length: 10 }, (_, i) => `<rect x="${i * 26}" y="${fl}" width="13" height="14" fill="${d}" opacity=".5"/>`).join('')}<path d="M0 ${fl} L${W} ${fl}" stroke="${INK}" stroke-width="1.2"/>`;
  const sign = (x, y, k = .34) => logo(x, y, k);
  const plant = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-10 0 L10 0 L8 -16 L-8 -16Z" fill="${S.red}" stroke="${INK}" stroke-width="1.2"/>${[[-14, -34, -30], [0, -44, 0], [14, -34, 30], [-6, -28, -15], [8, -30, 15]].map(([dx, dy, r]) => `<ellipse cx="${dx}" cy="${dy}" rx="5" ry="12" fill="${S.lettD}" stroke="${INK}" stroke-width=".8" transform="rotate(${r} ${dx} ${dy})"/>`).join('')}</g>`;
  const griddle = () => `<rect x="0" y="${fl - 8}" width="${W}" height="22" fill="${S.steel}"/><rect x="0" y="${fl - 8}" width="${W}" height="3" fill="#E6ECF2"/><path d="M0 ${fl - 8} L${W} ${fl - 8}" stroke="${INK}" stroke-width="1.2"/>` + [30, 70, 196, 232].map((x, i) => steam(x, fl - 14 - (i % 2) * 6, '#fff', 2.4)).join('');
  if (type === 'bakery') s += wall('#F6EBD6', '#EBDCC0') + `<rect x="14" y="40" width="80" height="5" fill="#B88A5A" stroke="${INK}" stroke-width="1"/>` + [[30, 'FLOUR'], [70, 'BUTTER']].map(([x, t]) => `<g transform="translate(${x} 40)"><path d="M-14 0 Q-16 -22 -10 -28 L10 -28 Q16 -22 14 0Z" fill="#fff" stroke="${INK}" stroke-width="1.2"/><text y="-10" font-family="Baloo" font-weight="800" font-size="6.5" fill="${S.blue}" text-anchor="middle">${t}</text></g>`).join('') + `<g transform="translate(206 ${fl})"><rect x="-34" y="-12" width="68" height="12" rx="3" fill="${S.steel}" stroke="${INK}" stroke-width="1.2"/>${[-18, 0, 18].map(x => `<ellipse cx="${x}" cy="-15" rx="8" ry="6" fill="${S.dough}" stroke="${INK}" stroke-width="1"/>`).join('')}</g><g transform="translate(200 30) rotate(-12)"><rect x="-22" y="-4" width="44" height="8" rx="4" fill="#C9A06A" stroke="${INK}" stroke-width="1"/><rect x="-30" y="-2" width="8" height="4" fill="#8A6A3E"/><rect x="22" y="-2" width="8" height="4" fill="#8A6A3E"/></g>` + floor('#C9A878', '#B08E60');
  if (type === 'oven') s += wall('#F3D2C8', '#E9B8AA') + `<g transform="translate(200 ${fl})"><rect x="-44" y="-74" width="88" height="74" rx="6" fill="${S.steelD}" stroke="${INK}" stroke-width="1.4"/><rect x="-36" y="-56" width="72" height="44" rx="4" fill="#3A1E12" stroke="${INK}" stroke-width="1.2"/><rect x="-36" y="-56" width="72" height="44" rx="4" fill="${S.bun}" opacity=".5"/>${[-18, 6].map(x => `<path d="M${x - 10} -22 Q${x - 10} -36 ${x + 2} -36 Q${x + 14} -36 ${x + 14} -22Z" fill="${S.bunL}" stroke="${INK}" stroke-width="1"/>`).join('')}${[-26, -10, 6, 22].map(x => `<circle cx="${x}" cy="-65" r="3" fill="${S.red}" stroke="${INK}" stroke-width=".8"/>`).join('')}</g>` + sign(40, 30) + floor('#B88A5A', '#9A7046');
  if (type === 'griddle') s += wall('#5A6470', '#3E4650') + `<path d="M0 0 L${W} 0 L${W - 20} 22 L20 22Z" fill="${S.steelD}" stroke="${INK}" stroke-width="1.2"/><path d="M20 22 L${W - 20} 22" stroke="#E6ECF2" stroke-width="2"/>` + [[40, 60], [214, 56]].map(([x, y]) => `<ellipse cx="${x}" cy="${fl - 12}" rx="18" ry="5" fill="${S.patty}" stroke="${INK}" stroke-width="1"/>`).join('') + griddle();
  if (type === 'melt') s += wall('#5A6470', '#3E4650') + `<path d="M0 0 L${W} 0 L${W - 20} 22 L20 22Z" fill="${S.steelD}" stroke="${INK}" stroke-width="1.2"/>` + `<g transform="translate(212 ${fl - 8})"><path d="M-24 0 Q-24 -30 0 -30 Q24 -30 24 0Z" fill="#E6ECF2" opacity=".85" stroke="${INK}" stroke-width="1.2"/><circle cx="0" cy="-33" r="4" fill="${S.steelD}" stroke="${INK}" stroke-width="1"/></g><g transform="translate(40 ${fl - 12})"><ellipse rx="18" ry="5" fill="${S.patty}" stroke="${INK}" stroke-width="1"/><path d="M-16 -4 L16 -4 L12 3 L4 0 L-2 5 L-10 0Z" fill="${S.cheese}" stroke="${INK}" stroke-width="1"/></g>` + griddle();
  if (type === 'counter') s += `<rect width="${W}" height="${H}" fill="#fff"/><rect width="${W}" height="${H}" fill="url(#sgrid)"/>` + cav(16, 24, 15, S.blue, 'dream') + cav(206, 30, 15, S.blue, 'taste') + `<path d="M16 30 q8 -5 16 0 t16 0" stroke="${S.blue}" stroke-width="2.4" fill="none"/>` + hrt(60, 50, 6, '#fff').replace(INK, S.blue) + sign(128, 28, .4) + `<rect x="0" y="${fl - 24}" width="${W}" height="24" fill="${S.red}" stroke="${INK}" stroke-width="1.2"/><rect x="0" y="${fl - 22}" width="${W}" height="20" fill="url(#szig)"/><rect x="0" y="${fl - 28}" width="${W}" height="5" fill="${S.cream}" stroke="${INK}" stroke-width="1"/>` + floor('#D9CDB8', '#C4B69C');
  if (type === 'mall') { const g = lg(['#1F2F4E', '#4A6088']); s += `<defs>${g.def}</defs><rect width="${W}" height="${H}" fill="${g.url}"/><rect x="150" y="12" width="100" height="${fl - 12}" fill="#2B2420" stroke="${INK}" stroke-width="1.2"/><rect x="150" y="12" width="100" height="14" fill="${S.red}"/><rect x="150" y="12" width="100" height="14" fill="url(#szig)"/><g filter="url(#sglow)">${fT(200, 54, 19, '#fff', 'Shello’s')}</g><rect x="164" y="62" width="72" height="${fl - 62}" fill="#F6DB8A" opacity=".25"/>` + Array.from({ length: 8 }, (_, i) => `<circle cx="${10 + i * 18}" cy="${12 + (i % 2) * 6}" r="3" fill="${S.gold}" filter="url(#sglow)"/>`).join('') + `<path d="M0 10 Q70 24 146 10" stroke="#555" stroke-width="1" fill="none"/>` + plant(22, fl, 1) + plant(136, fl, .8) + floor('#8A8478', '#6E6A60'); }
  if (type === 'forest') s += wall('#DDEBC8', '#C3DBA6') + [[26, 1.3], [226, 1.5], [60, .8]].map(([x, k]) => `<g transform="translate(${x} ${fl}) scale(${k})"><path d="M-5 0 L-6 -18 L6 -18 L5 0Z" fill="#F3E2C8" stroke="${INK}" stroke-width="1"/><path d="M-18 -16 Q-18 -38 0 -38 Q18 -38 18 -16Z" fill="#B9825A" stroke="${INK}" stroke-width="1.2"/><circle cx="-6" cy="-26" r="3" fill="#F3E2C8"/><circle cx="7" cy="-24" r="2.4" fill="#F3E2C8"/></g>`).join('') + [[190, 26], [100, 18], [150, 40]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="16" ry="6" fill="#fff" opacity=".6"/>`).join('') + floor('#7FAF6E', '#6A9A5A');
  if (type === 'smoke') s += wall('#3A2A22', '#22180F') + `<rect width="${W}" height="${H}" fill="url(#shex)"/>` + [[30, 70], [60, 40], [210, 60], [236, 34]].map(([x, y]) => steam(x, y, '#A9A19A', 3)).join('') + `<g transform="translate(214 ${fl})"><path d="M-16 0 L-12 -30 L12 -30 L16 0Z" fill="${S.honey}" stroke="${INK}" stroke-width="1.2"/><rect x="-14" y="-36" width="28" height="7" rx="2" fill="${S.red}" stroke="${INK}" stroke-width="1"/><text y="-10" font-family="Baloo" font-weight="800" font-size="7" fill="${INK}" text-anchor="middle">HONEY</text></g>` + `<path d="M40 0 q2 22 -3 30 q8 -2 6 -30Z M70 0 q2 12 -2 18 q7 -2 5 -18Z" fill="${S.honey}"/>` + floor('#4A372A', '#3A2A20');
  if (type === 'truffle') s += wall('#1F2F4E', '#16223A') + [[40, 34], [216, 34]].map(([x, y]) => `<g transform="translate(${x} ${y})"><rect x="-16" y="-20" width="32" height="40" fill="${S.cream}" stroke="${S.goldD}" stroke-width="3"/><g transform="scale(.26) translate(-100 -130)">${shello(4, 'happy', { pure: true, noShadow: true, noFeet: true, noArms: true, sc: 1, quiet: true })}</g></g>`).join('') + cav(128, 20, 13, S.gold, 'the truffle club', 'middle') + `<rect x="0" y="${fl - 18}" width="${W}" height="18" fill="${S.redD}" opacity=".6"/>` + floor('#5A3A2A', '#46291C');
  if (type === 'stage') { s += `<rect width="${W}" height="${H}" fill="${S.red}"/><rect width="${W}" height="${H}" fill="url(#szigS)"/>` + [40, 216].map(x => `<path d="M${x} 0 L${x - 34} ${fl} L${x + 34} ${fl}Z" fill="#FFF3C4" opacity=".16"/>`).join('') + Array.from({ length: 22 }, (_, i) => `<rect x="${(i * 41) % W}" y="${(i * 23) % (fl - 10)}" width="3" height="6" fill="${[S.gold, S.cream, '#fff', S.blueL][i % 4]}" transform="rotate(${i * 33} ${(i * 41) % W} ${(i * 23) % (fl - 10)})"/>`).join('') + `<rect y="${fl}" width="${W}" height="14" fill="${S.goldD}"/><path d="M0 ${fl} L${W} ${fl}" stroke="${INK}" stroke-width="1.2"/>`; }
  if (type === 'halloween') { const g = lg(['#2A1E40', '#4A3368']); s += `<defs>${g.def}</defs><rect width="${W}" height="${H}" fill="${g.url}"/><circle cx="214" cy="28" r="16" fill="#FFF3C4"/>` + [[40, 26], [84, 16], [160, 30]].map(([x, y]) => `<path d="M${x} ${y} q-6 -8 -12 -2 q4 0 4 4 q4 -2 8 -2 q4 0 8 2 q0 -4 4 -4 q-6 -6 -12 2Z" fill="#16102A"/>`).join('') + [[28, 1], [232, .8]].map(([x, k]) => `<g transform="translate(${x - 174 * k} ${fl - 144 * k}) scale(${k})">${HOLD.jack()}</g>`).join('') + floor('#3A2A4A', '#2A1E3A'); }
  if (type === 'ramadan') { const g = lg([S.night, '#2B3A5E']); s += `<defs>${g.def}</defs><rect width="${W}" height="${H}" fill="${g.url}"/><path d="M214 14 a14 14 0 1 0 12 22 a11 11 0 1 1 -12 -22Z" fill="${S.gold}"/>` + [30, 70, 110, 150].map((x, i) => `<path d="M${x} 0 L${x} ${16 + i % 2 * 8}" stroke="${S.gold}" stroke-width="1"/><path d="M${x - 5} ${16 + i % 2 * 8} L${x + 5} ${16 + i % 2 * 8} L${x + 6} ${26 + i % 2 * 8} L${x - 6} ${26 + i % 2 * 8}Z" fill="${[S.gold, S.redL, S.bun, S.blueL][i]}" stroke="${INK}" stroke-width="1"/>`).join('') + `<rect y="${fl}" width="${W}" height="14" fill="#111827"/>`; }
  if (type === 'summer') { const g = lg(['#7FD3F2', '#C9EEFA']); s += `<defs>${g.def}</defs><rect width="${W}" height="${H}" fill="${g.url}"/><circle cx="210" cy="24" r="14" fill="${S.gold}"/>` + plant(30, fl, 1.1) + plant(226, fl, 1) + `<rect y="${fl - 16}" width="${W}" height="16" fill="#4FB3D9" opacity=".8"/>` + floor('#EAD9B8', '#D6C29A'); }
  if (type === 'movie') s += wall('#1B1420', '#2A1E30') + `<rect x="24" y="12" width="120" height="62" fill="#F7F3EA" stroke="${INK}" stroke-width="1.4"/>` + cav(84, 40, 17, S.red, 'movie night', 'middle') + cav(84, 60, 14, S.blue, '2 doubles + 2 chicken', 'middle') + `<path d="M216 0 L256 0 L256 ${fl} L232 ${fl} Q240 50 216 0Z" fill="${S.red}"/><path d="M0 0 L14 0 Q8 50 12 ${fl} L0 ${fl}Z" fill="${S.red}"/>` + floor('#3A2A40', '#2A1E30');
  if (type === 'match') s += wall('#7FD3F2', '#C9EEFA') + `<rect y="46" width="${W}" height="${fl - 46}" fill="#6BAF5A"/>` + Array.from({ length: 6 }, (_, i) => `<rect x="${i * 48}" y="46" width="24" height="${fl - 46}" fill="#5E9E4E"/>`).join('') + `<path d="M16 ${fl} L16 40 L70 40 L70 ${fl}" stroke="#fff" stroke-width="3" fill="none"/><path d="M16 50 L70 50 M16 62 L70 62 M16 74 L70 74 M30 40 L30 ${fl} M44 40 L44 ${fl} M58 40 L58 ${fl}" stroke="#fff" stroke-width=".8" opacity=".7"/>` + [200, 236].map(x => `<path d="M${x} 46 L${x} 10" stroke="#555" stroke-width="2"/><rect x="${x - 8}" y="4" width="16" height="8" fill="#FFF3C4" stroke="${INK}" stroke-width=".8"/>`).join('') + floor('#5E9E4E', '#4E8A40');
  if (type === 'bday') s += `<rect width="${W}" height="${H}" fill="${S.paper}"/><rect width="${W}" height="${H}" fill="url(#sgrid)"/>` + Array.from({ length: 12 }, (_, i) => `<path d="M${i * 22} 4 L${i * 22 + 11} 18 L${i * 22 + 22} 4Z" fill="${[S.red, S.blue, S.gold, S.cream][i % 4]}" stroke="${INK}" stroke-width=".8"/>`).join('') + [[30, S.red], [52, S.blue], [220, S.gold]].map(([x, c], i) => `<g transform="translate(${x} ${50 - i * 6})"><path d="M0 14 Q-3 30 0 ${fl - 44 + i * 6}" stroke="${INK}" stroke-width="1" fill="none"/><ellipse rx="11" ry="14" fill="${c}" stroke="${INK}" stroke-width="1.2"/></g>`).join('') + floor('#D9CDB8', '#C4B69C');
  return s;
}
/* ---------------- Stampet wrapper ---------------- */
  const FILTERS = `<filter id="desat"><feColorMatrix type="saturate" values="0.3"/></filter><filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter><filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>`;
  const FONT = document.createElement('style');
  FONT.textContent = "@font-face{font-family:'Baloo';font-weight:800;src:url(/brands/shellos/fonts/baloo800.woff) format('woff')}@font-face{font-family:'Caveat';font-weight:700;src:url(/brands/shellos/fonts/caveat700.woff) format('woff')}";
  document.head.appendChild(FONT);
  const DEFS_INNER = SDEFS.replace(/^<svg[^>]*><defs>/, '').replace(/<\/defs><\/svg>$/, '') + FILTERS;
  const STAGES = [
    { id: 'bakery', name: 'The bakery', min: 0 }, { id: 'oven', name: 'The oven', min: 2 }, { id: 'griddle', name: 'Flat-top', min: 3 },
    { id: 'bday', name: 'Birthday', min: 3, badge: 'squad' }, { id: 'melt', name: 'Melting dome', min: 4 }, { id: 'summer', name: 'Pool day', min: 4, badge: 'early' },
    { id: 'counter', name: 'Shello’s counter', min: 5 }, { id: 'match', name: 'Match day', min: 5, badge: 'regular' }, { id: 'mall', name: 'Open Air Mall', min: 6 },
    { id: 'movie', name: 'Movie night', min: 6, badge: 'friend' }, { id: 'forest', name: 'Mushroom patch', min: 7 }, { id: 'halloween', name: 'Spooky night', min: 7, badge: 'streak7' },
    { id: 'ramadan', name: 'Ramadan night', min: 8, badge: 'night' }, { id: 'smoke', name: 'Smokehouse', min: 8 }, { id: 'truffle', name: 'Truffle club', min: 9 },
    { id: 'stage', name: 'The big stage', min: 10, badge: 'pioneer' },
  ];
  // "Colours" = the bun.
  const BUNS = { brioche: [S.bun, S.bunD], toasted: [S.bunD, '#8A4E12'], sesame: ['#E8B060', S.bunD], charcoal: ['#3A3330', '#1E1A18'], beet: ['#C2506A', '#8E2E46'], spinach: ['#7FAF4E', '#557A2E'], blue: ['#4F86C0', S.blueD], gold: [S.gold, S.goldD] };
  const OUTFITS = [
    { id: '', name: 'Phase bun', colors: [S.bunL, S.bun], min: 0 },
    { id: 'brioche', name: 'Brioche', min: 2 }, { id: 'toasted', name: 'Extra toasted', min: 3 }, { id: 'sesame', name: 'Sesame', min: 4 },
    { id: 'charcoal', name: 'Charcoal', min: 5 }, { id: 'beet', name: 'Beetroot', min: 6 }, { id: 'spinach', name: 'Spinach', min: 7 },
    { id: 'blue', name: 'Shello blue', min: 8, badge: 'streak3' }, { id: 'gold', name: 'Golden bun', min: 10, badge: 'top10' },
  ].map(o => ({ ...o, colors: o.colors || BUNS[o.id] }));
  const ACCS = [
    { id: 'paperhat', name: 'Paper hat', min: 2, slot: 'head' }, { id: 'spatula', name: 'Spatula', min: 3, slot: 'hand' }, { id: 'shades', name: 'Red shades', min: 3, slot: 'face' },
    { id: 'cap', name: 'Cap', min: 3, slot: 'head' }, { id: 'fries', name: 'OG fries', min: 4, slot: 'hand' }, { id: 'glasses', name: 'Glasses', min: 4, slot: 'face' },
    { id: 'chef', name: 'Chef hat', min: 4, slot: 'head' }, { id: 'ketchup', name: 'Ketchup', min: 5, slot: 'hand' }, { id: 'bowtie', name: 'Bow tie', min: 5, slot: 'neck' },
    { id: 'bow', name: 'Bow', min: 5, slot: 'side' }, { id: 'sunhat', name: 'Sun hat', min: 5, slot: 'head', badge: 'early' }, { id: 'soda', name: 'Soda', min: 6, slot: 'hand' },
    { id: 'party', name: 'Party hat', min: 6, slot: 'head', badge: 'squad' }, { id: 'g3d', name: '3D glasses', min: 6, slot: 'face', badge: 'friend' }, { id: 'popcorn', name: 'Popcorn', min: 6, slot: 'hand', badge: 'friend' },
    { id: 'mushcap', name: 'Mushroom cap', min: 7, slot: 'head' }, { id: 'mushroom', name: 'Mushroom', min: 7, slot: 'hand' }, { id: 'ball', name: 'Football', min: 7, slot: 'hand', badge: 'regular' },
    { id: 'pancake', name: 'Mini pancakes', min: 7, slot: 'hand' }, { id: 'balloon', name: 'Balloon', min: 8, slot: 'hand', badge: 'streak3' }, { id: 'dipper', name: 'Honey dipper', min: 8, slot: 'hand' },
    { id: 'fez', name: 'Tarboush', min: 8, slot: 'head', badge: 'night' }, { id: 'lantern', name: 'Fanous', min: 8, slot: 'hand', badge: 'night' }, { id: 'mojito', name: 'Mojito', min: 8, slot: 'hand' },
    { id: 'witch', name: 'Witch hat', min: 9, slot: 'head', badge: 'streak7' }, { id: 'jack', name: 'Pumpkin', min: 9, slot: 'hand', badge: 'streak7' },
    { id: 'tophat', name: 'Top hat', min: 9, slot: 'head' }, { id: 'monocle', name: 'Monocle', min: 9, slot: 'face' }, { id: 'truffle', name: 'Truffle', min: 9, slot: 'hand' },
    { id: 'crown', name: 'Crown', min: 10, slot: 'head', badge: 'legend' }, { id: 'trophy', name: 'Trophy', min: 10, slot: 'hand', badge: 'top10' },
  ];
  const HANDS = {}; ACCS.forEach(a => { if (a.slot === 'hand') HANDS[a.id] = 1; });
  const MOODS = {
    thriving: { label: 'Sizzling', line: 'Fresh off the grill and SO happy you’re here!' },
    happy: { label: 'Happy', line: 'Hey! Warm bun, warm heart.' },
    okay: { label: 'Okay', line: 'Getting a little lukewarm… come by soon?' },
    sleepy: { label: 'Cooling', line: 'I’m cooling down. A visit would heat me up.' },
    sad: { label: 'Cold', line: 'Brr. Cold burger. Only you can fix this.' },
  };
  const phaseOf = lv => Math.min(10, Math.max(1, lv || 1));
  const svg = (vb, inner, cls = '') => `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" class="${cls}" preserveAspectRatio="xMidYMid meet"><defs>${DEFS_INNER}</defs>${inner}</svg>`;
  const body = (lv, look = {}, mood = 'happy') => {
    const p = phaseOf(lv), o = { quiet: true, noShadow: true };
    if (look.outfit && BUNS[look.outfit]) o.bun = BUNS[look.outfit][0];
    if (Array.isArray(look.acc)) {
      const a = look.acc.filter(x => SACC[x] || HOLD[x]);
      o.accOnly = true; o.acc = a.filter(x => !HANDS[x]); o.hold = a.find(x => HANDS[x]) || '';
    }
    return shello(p, mood, o);
  };
  window.ST_CHAR = {
    name: 'Lil’ Shello', color: '#AA3E31', levels: PH.length, treat: '🍟', faces: true,
    fonts: [{ family: 'Baloo', weight: 800, url: '/brands/shellos/fonts/baloo800.woff' }, { family: 'Caveat', weight: 700, url: '/brands/shellos/fonts/caveat700.woff' }],
    stages: STAGES, outfits: OUTFITS, accessories: ACCS, maxAcc: 3,
    lines: ['Smash it!', 'Extra cheese, please.', 'I’m on a roll. A brioche roll.', 'One more visit and I get a new layer 👀', 'Don’t let me get cold!', 'Fries before guys.', 'Sauce boss.', 'Wheee!', 'Who ordered the legend?'],
    mood(days, orders) {
      if (!orders) return { id: 'happy', ...MOODS.happy, line: 'I’m just a ball of dough. Your first visit bakes me!' };
      const id = days < 7 ? 'thriving' : days < 10 ? 'happy' : days < 21 ? 'okay' : days < 30 ? 'sleepy' : 'sad';
      return { id, ...MOODS[id] };
    },
    defaultStage: lv => PH[phaseOf(lv) - 1].bg,
    phaseName: lv => PH[phaseOf(lv) - 1].n,
    avatar(lv, look, mood) { return svg('-12 -46 224 246', body(lv, look, mood)); },
    scene(lv, look = {}, mood = 'happy', o = {}) {
      const W = 256, H = o.h || 170, fl = H - 14, k = o.k || .66;
      const stg = look.stage || PH[phaseOf(lv) - 1].bg;
      const hero = `<g transform="translate(${128 - 100 * k} ${fl + 3 - 192 * k}) scale(${k})"><g class="hero">${body(lv, look, mood)}</g></g>`;
      return svg(`0 0 ${W} ${H}`, sceneBg(stg, W, H) + `<ellipse cx="128" cy="${fl + 2}" rx="${46 * k}" ry="${5 * k}" fill="#000" opacity=".14" class="hero-shadow"/>` + hero, 'scene');
    },
    strip(lv, look = {}) { return svg('0 0 256 98', sceneBg(look.stage || PH[phaseOf(lv) - 1].bg, 256, 98) + `<g transform="translate(${128 - 100 * .46} ${84 + 3 - 192 * .46}) scale(.46)">${body(lv, look, 'thriving')}</g>`); },
    logo(k = 1) { return svg('-44 -44 88 88', logo(0, 0, k)); },
  };
})();

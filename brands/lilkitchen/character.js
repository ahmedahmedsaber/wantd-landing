/* Lil Kitchen · Semsem the sesame seed. Character module for Stampet (window.ST_CHAR). */
(function () {
const P=(d,f,s='',w=0,x='')=>`<path d="${d}" fill="${f||'none'}" ${s?`stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`:''} ${x}/>`;
const E=(x,y,a,b,f,s='',w=0,e='')=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${s?`stroke="${s}" stroke-width="${w}"`:''} ${e}/>`;
const G=(g,t)=>`<g transform="${t}">${g}</g>`;
const S=(d,c,w,x='')=>P(d,'',c,w,x);
const RC=(x,y,w,h,r,f,s='',sw=0,x2='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${s?`stroke="${s}" stroke-width="${sw}"`:''} ${x2}/>`;
const CI=(x,y,r,f,x2='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${x2}/>`;
const crn=(x,y,k,c='#FFC83A',ik='#111')=>G(P('M-34 0 L-40 -36 L-18 -18 L0 -46 L18 -18 L40 -36 L34 0Z',c,ik,5)+E(-40,-38,5,5,c,ik,3.5)+E(40,-38,5,5,c,ik,3.5)+E(0,-49,6,6,c,ik,3.5),`translate(${x} ${y}) scale(${k})`);
const CIDS={n:0};

function make(pal,ACCX){const M='#17110E',OR=pal.OR,CR='#F4EBDD',SK='#F3C983',PU=pal.PU,TL=pal.TL,YE=pal.YE;let INMINI=0;
const shp=(d,f,inner='',w=7)=>{const i='k'+(++CIDS.n);return `<clipPath id="${i}"><path d="${d}"/></clipPath><path d="${d}" fill="${f}"/><g clip-path="url(#${i})">${inner}</g>`+S(d,M,w);};
const lim=(d,c=SK,w=17)=>S(d,M,w+12)+S(d,c,w);
const hand=(x,y,k=1,r=0)=>G(shp('M-15 10 C-22 -8 -12 -20 2 -18 C18 -20 24 -4 16 10 Q2 20 -15 10Z','#fff',S('M-3 -14 V-4 M6 -14 V-4',M,3.5),6),`translate(${x} ${y}) rotate(${r}) scale(${k})`);
const kick=(x,y,q,c=OR,r=0)=>G(shp('M-18 -20 H8 Q14 -8 32 -6 Q44 -2 41 12 H-20Z',c,P('M-24 4 H48 V16 H-24Z','#fff')+S('M6 -12 L14 -16 M13 -7 L21 -11','#fff',4),6),`translate(${x} ${y}) rotate(${r}) scale(${q} 1)`);
const SD='M4 -104 C30 -70 70 -26 70 26 C70 74 38 98 0 98 C-38 98 -70 74 -70 26 C-70 -26 -24 -66 4 -104Z';
const eyes=(m)=>[-1,1].map(q=>m=='happy'?S(`M${q*27-15} 6 q15 -22 30 0`,M,8):E(q*27,2,20,23,'#fff',M,6)+CI(q*27+(m=='up'?3:4),(m=='up'?-6:5),11,M)+CI(q*27+8,(m=='up'?-11:0),4,'#fff')+(m=='cool'?P(`M${q*27-22} -24 H${q*27+22} V${-3+q*0} H${q*27-22}Z`,'#E2AC5C')+S(`M${q*27-21} -2 H${q*27+21}`,M,6):'')).join('');
const mouth=m=>m=='up'?shp('M-11 34 a11 12 0 1 0 22 0 a11 12 0 1 0 -22 0Z','#7A1F14','',5):m=='cool'?S('M-14 38 Q6 50 24 32',M,7):shp('M-25 32 H25 Q22 64 0 64 Q-22 64 -25 32Z','#7A1F14',P('M-26 28 H26 V40 H-26Z','#fff')+E(0,62,14,10,'#FF8A7A'),6);
const seed=(x,y,k,r,m,ov='',un='')=>G(un+shp(SD,'url(#sk)',P('M4 -104 C30 -70 70 -26 70 26 C70 74 38 98 0 98 C40 70 48 0 4 -104Z','#D9974A','',0,'opacity=".45"')+S('M-48 0 Q-44 -24 -26 -44','#fff',9,'opacity=".75"'))+eyes(m)+mouth(m)+[-1,1].map(q=>E(q*52,30,10,7,'#F0713C','',0,'opacity=".65"')).join('')+ov+(ACCX&&!INMINI?ACCX:''),`translate(${x} ${y}) rotate(${r}) scale(${k})`);
const mic=(x,y,k,r=0,c=M)=>G(shp('M-13 -4 H13 L8 92 Q0 98 -8 92Z',c,S('M-6 6 L-3 84','#fff',4,'opacity=".5"'),6)+RC(-18,-14,36,14,5,YE,M,5)+CI(0,-36,27,'#D9DDE2',`stroke="${M}" stroke-width="6.5"`)+S('M-22 -44 H22 M-25 -32 H25 M-10 -58 V-14 M8 -59 V-14','#8C949D',3.5),`translate(${x} ${y}) rotate(${r}) scale(${k})`);
const loaf=(y,h)=>shp(`M-10 ${y+h*.55} C-10 ${y+6} 60 ${y} 200 ${y} C340 ${y} 410 ${y+6} 410 ${y+h*.55} C410 ${y+h} 350 ${y+h} 200 ${y+h} C50 ${y+h} -10 ${y+h} -10 ${y+h*.55}Z`,'url(#brd)',S(`M40 ${y+26} Q190 ${y+6} 330 ${y+22}`,'#FFDC9C',12,'opacity=".8"')+[[30,60,20],[70,40,-30],[112,76,40],[150,46,10],[262,50,-20],[300,80,30],[338,44,-35],[372,74,15],[214,84,-12],[58,96,-8],[172,104,30],[330,112,0]].map(([a,b,c])=>`<path d="M0 -11 C5 -5 8 0 8 5 C8 11 4 13 0 13 C-4 13 -8 11 -8 5 C-8 0 -5 -5 0 -11Z" fill="#FFF0CC" stroke="#A85E1E" stroke-width="3" transform="translate(${a} ${y+b*h/140}) rotate(${c})"/>`).join(''),8);
const spkr=(x,y,w,h)=>RC(x,y,w,h,7,'#2B2522',M,6)+CI(x+w/2,y+h*.27,w*.2,'#15100E','stroke="#8A7C74" stroke-width="4"')+CI(x+w/2,y+h*.68,w*.35,'#15100E','stroke="#8A7C74" stroke-width="5"')+CI(x+w/2,y+h*.68,w*.13,OR);
const mini=(x,y,k,r,m='happy')=>{INMINI=1;const g=G(seed(0,0,1,0,m),`translate(${x} ${y}) rotate(${r}) scale(${k})`);INMINI=0;return g;};
const FM=[0,
/* 1 THE SEED: tiny, on top of the bread, mic twice his size */()=>loaf(336,144)+mic(252,206,1.45,8)
 +lim('M176 336 V350',SK,10)+lim('M204 336 V350',SK,10)+seed(188,282,.62,-6,'up')+lim('M222 290 Q238 296 246 280',SK,10)+hand(252,274,.72,10)+lim('M148 292 Q122 282 120 254',SK,10)+hand(119,244,.72,-12)
 +S('M86 214 l-14 -14 M104 196 l-6 -20 M70 240 l-20 -4',OR,8),
/* 2 THE CYPHER: hoodie + boombox on a crate */()=>RC(78,410,244,70,8,TL,M,7)+[0,1,2,3].map(i=>RC(98+i*54,428,40,32,5,'#17796F',M,4.5)).join('')
 +lim('M172 356 V384','#2E4A7D',26)+lim('M232 356 V384','#2E4A7D',26)+kick(166,396,-1)+kick(238,396,1)
 +shp('M120 250 Q128 226 200 226 Q272 226 280 250 L290 366 H112Z',OR,P('M150 312 H252 L264 352 H138Z','#B8431B',M,5)+RC(106,352,190,20,0,'#B8431B'),7.5)
 +G(shp('M0 -128 C62 -116 102 -56 100 16 C98 76 58 110 0 110 C-58 110 -98 76 -100 16 C-102 -56 -50 -108 0 -128Z',OR,E(0,24,80,92,'#8E3212')),'translate(200 160)')+seed(200,170,.84,0,'cool')
 +S('M176 258 V306 M224 258 V298','#fff',7)+lim('M128 262 Q82 320 130 338',OR,24)+hand(142,336,1.1,80)+lim('M276 262 Q344 260 346 178',OR,24)
 +G(RC(-72,-46,144,96,10,'#34302E',M,7)+S('M-44 -48 V-66 H44 V-48',M,10)+CI(-38,8,28,'#14100E',`stroke="#C9C2BA" stroke-width="5"`)+CI(38,8,28,'#14100E',`stroke="#C9C2BA" stroke-width="5"`)+CI(-38,8,9,YE)+CI(38,8,9,YE)+RC(-58,-38,116,13,3,YE,M,3),'translate(338 116) rotate(12)')+hand(346,176,1.1,0)
 +S('M62 84 q-18 24 0 48 M34 66 q-32 42 0 84',M,9),
/* 3 THE STUDIO: huge headphones, mixing desk, hanging mic */()=>seed(200,236,1.16,0,'happy',
   S('M-74 8 C-86 -116 86 -116 74 8',M,28)+S('M-74 8 C-86 -116 86 -116 74 8',PU,15)+[-1,1].map(q=>RC(q*84-21,-26,42,82,18,YE,M,7)+RC(q*84-9,-8,18,46,8,PU)).join(''))
 +S('M404 20 L336 56 L356 140',M,12)+S('M404 20 L336 56 L356 140','#A39C95',5)+CI(336,56,10,YE,`stroke="${M}" stroke-width="5"`)
 +G(RC(-25,-36,50,78,22,'#D9DDE2',M,6.5)+S('M-22 -14 H22 M-24 0 H24 M-22 14 H22','#8C949D',4)+RC(-25,20,50,10,0,OR,M,4),'translate(360 176) rotate(14) scale(.92)')
 +shp('M22 352 H378 L406 480 H-6Z','#2B2522',RC(-10,352,430,16,0,'#4A413C')+[0,1,2,3,4,5,6].map(i=>S(`M${50+i*50} 392 V450`,'#0f0b09',8)+RC(39+i*50,[400,424,408,434,396,420,410][i],22,14,4,[OR,YE,TL,'#fff',OR,TL,YE][i],M,4)).join(''),8)
 +lim('M112 300 Q62 330 92 382')+hand(98,398,1.2,170)+lim('M290 300 Q346 326 310 392')+hand(304,410,1.2,180)
 +[[40,130,OR],[70,66,TL]].map(([x,y,c])=>G(S('M0 0 V-38 L28 -46 V-8',M,13)+S('M0 0 V-38 L28 -46 V-8',c,7)+E(-8,1,11,9,c,M,5)+E(20,-7,11,9,c,M,5),`translate(${x} ${y})`)).join(''),
/* 4 ON TOUR: crowd surfing in a puffer */()=>{const jk=(a,w)=>`M${a} -44 Q${a+w/2} -56 ${a+w} -44 V92 Q${a+w/2} 106 ${a} 92Z`;
 return [[40,330],[116,312],[200,322],[282,310],[358,330]].map(([x,y],i)=>lim(`M${x-14} ${y+90} L${x-20} ${y-30}`,SK,13)+lim(`M${x+18} ${y+90} L${x+24} ${y-24}`,SK,13)+hand(x-20,y-44,.95,-8)+hand(x+24,y-38,.95,8)).join('')
 +G(lim('M108 -4 L170 -34','#2E4A7D',26)+lim('M108 44 L182 48','#2E4A7D',26)+kick(186,-44,1,YE,-72)+kick(204,48,1,YE,-72)
  +[78,38,-2].map(a=>shp(`M${a-4} -66 Q${a+20} -76 ${a+44} -66 Q${a+56} 14 ${a+44} 88 Q${a+20} 98 ${a-4} 88 Q${a-14} 14 ${a-4} -66Z`,PU,S(`M${a+8} -50 Q${a+2} 10 ${a+8} 66`,'#A67BDD',8),7)).join('')
  +seed(-88,12,.98,-72,'big')+shp('M-14 -70 Q10 -82 20 -64 Q32 14 20 90 Q8 106 -14 92 Q-2 12 -14 -70Z','#8B5CC9','',7),'translate(194 190) rotate(-7)')
 +lim('M190 126 Q156 92 164 58',PU,25)+hand(166,44,1.1,0)+mic(184,44,.72,200)
 +[[38,424,.56,-6],[118,416,.6,4],[200,422,.58,-3],[282,414,.6,6],[362,424,.56,3]].map(a=>mini(...a)).join('')
 +[[330,40,OR,20],[372,120,TL,-30],[20,90,YE,40],[270,24,YE,10],[60,30,TL,60],[18,190,OR,10]].map(([x,y,c,r])=>RC(-6,-11,12,22,2,c,M,3.5,`transform="translate(${x} ${y}) rotate(${r})"`)).join('');},
/* 5 SOLD OUT: foil coat, crown, on a speaker throne */()=>{
 const coat='M118 232 Q200 204 282 232 L344 414 Q300 434 262 418 L200 430 L138 418 Q100 434 56 414Z';
 return [[-62,1],[462,-1]].map(([x,q])=>G(P('M-34 0 C-54 -70 -20 -92 -30 -164 C2 -134 6 -100 4 -80 C22 -110 26 -140 18 -176 C66 -120 58 -46 34 0Z',OR,M,7)+P('M-16 0 C-26 -44 0 -60 -6 -98 C22 -70 34 -40 16 0Z',YE),`translate(${x} 424) scale(${q*1.15} 1.3)`)+RC(x-32,420,64,60,8,'#4A413C',M,7)).join('')
 +spkr(18,396,84,84)+spkr(108,396,90,84)+spkr(204,396,90,84)+spkr(300,396,84,84)
 +lim('M176 350 V372','#fff',26)+lim('M226 350 V372','#fff',26)
 +shp(coat,'url(#foil)',S('M140 226 L92 416 M166 220 L128 420 M260 226 L308 416 M236 220 L274 420 M108 290 L150 310 M292 290 L250 312 M86 350 L136 364 M314 350 L264 366','#fff',6,'opacity=".85"')+S('M120 260 L84 380 M284 264 L322 376','#7E8A94',6)+P('M176 216 L160 424 H240 L224 216Z',OR,M,6)+S('M200 250 V410','#fff',5),8)
 +kick(170,384,-1,YE)+kick(232,384,1,YE)
 +shp('M104 226 Q96 168 132 138 L166 230 L200 246 L234 230 L268 138 Q304 168 296 226 Q250 262 200 258 Q150 262 104 226Z','url(#foil)',S('M120 210 Q116 178 132 156 M280 210 Q284 178 268 156','#fff',7),8)
 +seed(200,140,.98,0,'big',shp('M-62 -18 H62 L57 14 Q36 28 12 12 L5 -2 H-5 L-12 12 Q-36 28 -57 14Z',M,S('M-46 -6 L-28 -12 M20 -6 L38 -12','#fff',6),6))
 +crn(204,48,1.05,YE,M)
 +lim('M128 254 Q52 250 46 168','#C9D2DA',25)+hand(46,150,1.25,-10)+lim('M274 254 Q350 252 356 170','#C9D2DA',25)+mic(346,118,.95,14)+hand(356,156,1.25,10)
 +S('M204 290 m-20 0 a20 20 0 1 0 40 0 a20 20 0 1 0 -40 0','',0);}];
const lg=(id,a,b,e='')=>`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/>${e}<stop offset="1" stop-color="${b}"/></linearGradient>`;
const DEFS=`<defs>${lg('sk','#FFE9BC','#F0BE70')+lg('brd','#F0A94B','#B9661F')+lg('foil','#F3F7FA','#9AA7B2','<stop offset=".45" stop-color="#C4CED6"/>')}<filter id="stk" x="-20%" y="-20%" width="140%" height="140%"><feMorphology in="SourceAlpha" operator="dilate" radius="4.5" result="d"/><feFlood flood-color="#fff"/><feComposite in2="d" operator="in" result="w"/><feOffset in="d" dx="4" dy="6" result="o"/><feFlood flood-color="#000" flood-opacity=".28"/><feComposite in2="o" operator="in" result="s"/><feMerge><feMergeNode in="s"/><feMergeNode in="w"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>`;
return {FM,DEFS};}

const M='#17110E';
const PALS=[
  {id:'',name:'Classic',min:0,OR:'#D9582B',PU:'#6B3FA0',TL:'#2FB5A8',YE:'#FFC93C'},
  {id:'midnight',name:'Midnight',min:1,OR:'#2E3A59',PU:'#1E2433',TL:'#4FD1C5',YE:'#F6E05E'},
  {id:'bubblegum',name:'Bubblegum',min:2,OR:'#FF6FAE',PU:'#9B5DE5',TL:'#00BBF9',YE:'#FEE440'},
  {id:'forest',name:'Forest',min:2,OR:'#3A7D44',PU:'#254D32',TL:'#A1C181',YE:'#F2C14E'},
  {id:'fire',name:'Fire',min:3,badge:'streak3',OR:'#E63946',PU:'#7B2CBF',TL:'#F77F00',YE:'#FFD60A'},
  {id:'ice',name:'Ice',min:4,OR:'#4EA8DE',PU:'#5E60CE',TL:'#80FFDB',YE:'#FFFFFF'},
  {id:'gold',name:'Gold rush',min:5,badge:'top10',OR:'#C9962B',PU:'#3B2A12',TL:'#E9C46A',YE:'#FFF1B8'}];
const ACCD={
  cap:p=>P('M-58 -44 C-58 -104 64 -108 64 -44Z',p.YE,M,6)+P('M40 -50 Q90 -52 104 -38 Q74 -28 38 -40Z',p.YE,M,6)+S('M-56 -48 Q4 -60 64 -48',M,5),
  glasses:p=>[-27,27].map(x=>CI(x,4,22,'rgba(255,255,255,.28)',`stroke="${M}" stroke-width="7"`)).join('')+S('M-6 2 Q0 -4 6 2',M,6),
  beanie:p=>P('M-62 -36 C-62 -112 66 -114 66 -36Z',p.OR,M,6)+RC(-68,-48,136,20,9,p.PU,M,5)+CI(2,-110,14,p.YE,`stroke="${M}" stroke-width="5"`),
  bandana:p=>RC(-70,-40,140,18,7,p.TL,M,5)+P('M64 -32 L96 -46 L92 -18Z',p.TL,M,5),
  chain:p=>S('M-50 70 Q0 108 50 70','#F2C14E',9)+S('M-50 70 Q0 108 50 70',M,2.5,'stroke-dasharray="6 7"')+CI(0,96,12,'#F2C14E',`stroke="${M}" stroke-width="5"`)+P('M-4 92 L4 92 L0 100Z',M),
  halo:p=>E(4,-126,46,12,'none','#FFD60A',9)+E(4,-126,46,12,'none','#fff',3,'opacity=".7"'),
  crown:p=>crn(4,-96,.95,'#FFC93C',M)};
const ACCS=[{id:'cap',name:'Cap',min:1,slot:'head'},{id:'glasses',name:'Glasses',min:1,slot:'face'},{id:'bandana',name:'Bandana',min:2,slot:'head'},
  {id:'beanie',name:'Beanie',min:2,slot:'head'},{id:'chain',name:'Gold chain',min:3,slot:'neck',badge:'friend'},{id:'halo',name:'Halo',min:4,slot:'top',badge:'streak7'},{id:'crown',name:'Crown',min:5,slot:'head',badge:'legend'}];
const W=600,Hh=400,FL=360;
const lgr=(id,a,b)=>`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const BG={
  bun:()=>`<defs>${lgr('sbun','#FFE9C6','#F6C27C')}</defs><rect width="${W}" height="${Hh}" fill="url(#sbun)"/>`+[0,1,2,3,4].map(i=>`<circle cx="${60+i*120}" cy="${70+(i%2)*40}" r="${26+(i%3)*8}" fill="#fff" opacity=".35"/>`).join('')+`<rect y="${FL}" width="${W}" height="${Hh-FL}" fill="#C98A4B"/>`+[0,1,2,3,4,5,6].map(i=>`<path d="M${i*90} ${FL} L${i*90-30} ${Hh}" stroke="#A86B33" stroke-width="4"/>`).join(''),
  street:()=>`<rect width="${W}" height="${Hh}" fill="#B5523B"/>`+Array.from({length:14},(_,r)=>Array.from({length:9},(_,c)=>`<rect x="${c*72-(r%2)*36}" y="${r*26}" width="68" height="22" rx="3" fill="${['#C25E44','#A94A35','#B9573F'][(r*3+c)%3]}"/>`).join('')).join('')+`<text x="70" y="150" font-family="Anton,Impact,sans-serif" font-size="96" fill="#FFC93C" stroke="#17110E" stroke-width="5" transform="rotate(-6 70 150)">LIL</text><rect y="${FL}" width="${W}" height="${Hh-FL}" fill="#4A4542"/><rect y="${FL}" width="${W}" height="8" fill="#6B6460"/>`,
  rooftop:()=>`<defs>${lgr('sroof','#1B1440','#4B2C6B')}</defs><rect width="${W}" height="${Hh}" fill="url(#sroof)"/><circle cx="500" cy="70" r="34" fill="#FFF1B8"/>`+Array.from({length:40},(_,i)=>`<circle cx="${(i*97)%W}" cy="${(i*41)%200}" r="${1+i%3*.7}" fill="#fff" opacity=".8"/>`).join('')+[[0,120],[70,180],[130,140],[200,210],[290,160],[370,220],[450,150],[520,190]].map(([x,h])=>`<rect x="${x}" y="${FL-h}" width="${66}" height="${h}" fill="#241B45"/>`+Array.from({length:6},(_,k)=>`<rect x="${x+10+(k%2)*28}" y="${FL-h+16+Math.floor(k/2)*30}" width="12" height="14" fill="#FFC93C" opacity="${k%3?'.85':'.3'}"/>`).join('')).join('')+`<rect y="${FL}" width="${W}" height="${Hh-FL}" fill="#2B2522"/>`,
  studio:()=>`<rect width="${W}" height="${Hh}" fill="#3B2160"/>`+Array.from({length:10},(_,r)=>Array.from({length:14},(_,c)=>`<path d="M${c*46} ${r*40} l23 20 l23 -20 l0 40 l-23 -20 l-23 20Z" fill="${(r+c)%2?'#46276F':'#35195A'}"/>`).join('')).join('')+`<rect x="410" y="40" width="150" height="56" rx="12" fill="#E63946" stroke="#17110E" stroke-width="6"/><text x="485" y="80" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="34" fill="#fff">ON AIR</text><rect y="${FL}" width="${W}" height="${Hh-FL}" fill="#1E1230"/>`,
  tour:()=>`<rect width="${W}" height="${Hh}" fill="#120E1C"/>`+[80,220,380,520].map((x,i)=>`<path d="M${x} 0 L${x-120} ${FL} L${x+120} ${FL}Z" fill="${['#FFC93C','#2FB5A8','#FF6FAE','#FFC93C'][i]}" opacity=".16" class="beam"/>`).join('')+Array.from({length:16},(_,i)=>`<circle cx="${20+i*38}" cy="${FL-6}" r="${22+(i%3)*5}" fill="#0A0710"/>`).join('')+`<rect y="${FL}" width="${W}" height="${Hh-FL}" fill="#0A0710"/>`,
  arena:()=>`<defs>${lgr('sare','#2B0F3A','#7A2E0E')}</defs><rect width="${W}" height="${Hh}" fill="url(#sare)"/>`+Array.from({length:60},(_,i)=>`<rect x="${(i*53)%W}" y="${(i*37)%(FL-20)}" width="8" height="14" rx="2" fill="${['#FFC93C','#2FB5A8','#FF6FAE','#fff'][i%4]}" transform="rotate(${i*29} ${(i*53)%W} ${(i*37)%(FL-20)})" class="conf"/>`).join('')+`<rect x="150" y="26" width="300" height="60" rx="10" fill="#FFC93C" stroke="#17110E" stroke-width="6"/><text x="300" y="70" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="40" fill="#17110E">SOLD OUT</text><rect y="${FL}" width="${W}" height="${Hh-FL}" fill="#1A0D12"/>`};
const STAGES=[{id:'bun',name:'The bun',min:0},{id:'street',name:'The street',min:2},{id:'rooftop',name:'Rooftop',min:2,badge:'night'},{id:'studio',name:'The studio',min:3},{id:'tour',name:'On tour',min:4},{id:'arena',name:'Sold-out arena',min:5,badge:'pioneer'}];
const DEF_STAGE=['bun','bun','street','studio','tour','arena'];
const cache={};
function form(lv,look={}){
  const pal=PALS.find(p=>p.id===(look.outfit||''))||PALS[0];
  const acc=(look.acc||[]).filter(a=>ACCD[a]).map(a=>ACCD[a](pal)).join('');
  const key=pal.id+'|'+acc.length+'|'+(look.acc||[]).join(',');
  const K=cache[key]||(cache[key]=make(pal,acc));
  return {g:K.FM[Math.min(5,Math.max(1,lv||1))](),defs:K.DEFS.replace(/^<defs>|<\/defs>$/g,'')};
}
const MOODS={hyped:{label:'Hyped',line:'You’re back! The crowd goes wild!'},chill:{label:'Chill',line:'Just warming up the mic for you.'},waiting:{label:'Waiting',line:'Hello? Is this mic on? Come back soon.'},lonely:{label:'Lonely',line:'Empty show… I need my number one fan.'}};
window.ST_CHAR={
  name:'Semsem',color:'#D9582B',levels:5,stages:STAGES,outfits:PALS.map(p=>({id:p.id,name:p.name,min:p.min,badge:p.badge,colors:[p.OR,p.PU]})),treat:'🍗',accessories:ACCS,maxAcc:3,
  lines:['Yo!','Mic check, one two!','Sesame on the beat!','Every order is a bar.','Don’t leave me on mute!','Next stop: the studio.','Crowd surfing is my cardio.'],
  mood(days,orders){if(!orders)return{id:'chill',label:'Waking up',line:'I’m one tiny seed on a bun. Your first order wakes me up!'};const id=days<7?'hyped':days<14?'chill':days<30?'waiting':'lonely';return{id,...MOODS[id]};},
  defaultStage:lv=>DEF_STAGE[Math.min(5,Math.max(0,lv||0))],
  phaseName:lv=>['The Seed','The Seed','The Cypher','The Studio','On Tour','Sold Out'][Math.min(5,Math.max(0,lv||0))],
  avatar(lv,look){const f=form(lv,look);return `<svg viewBox="0 0 400 500" xmlns="http://www.w3.org/2000/svg"><defs>${f.defs}</defs>${f.g}</svg>`;},
  scene(lv,look={},mood){const f=form(lv,look);const st=BG[look.stage]?look.stage:DEF_STAGE[Math.min(5,Math.max(0,lv||0))];
    return `<svg viewBox="0 0 ${W} ${Hh}" xmlns="http://www.w3.org/2000/svg" class="scene" preserveAspectRatio="xMidYMid slice"><defs>${f.defs}</defs>${BG[st]()}<ellipse cx="300" cy="${FL+2}" rx="110" ry="12" fill="#000" opacity=".25" class="hero-shadow"/><g transform="translate(160 ${FL-480*.72+6}) scale(.72)"><g class="hero">${f.g}</g></g></svg>`;}
};
})();

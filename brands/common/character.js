/* Common Burgers · the Common guy. Character module for Stampet (window.ST_CHAR). Demo, not affiliated. */
(function () {
const LK = { cur: null };
const P=(d,f,s='',w=0,x='')=>`<path d="${d}" fill="${f||'none'}" ${s?`stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`:''} ${x}/>`;
const E=(x,y,a,b,f,s='',w=0,e='')=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${s?`stroke="${s}" stroke-width="${w}"`:''} ${e}/>`;
const R=(x,y,w,h,r,f,s='',sw=0,e='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${s?`stroke="${s}" stroke-width="${sw}"`:''} ${e}/>`;
const G=(g,t)=>`<g transform="${t}">${g}</g>`;const mir=g=>G(g,'translate(400 0) scale(-1 1)');
const sh=(rx,o=.2)=>E(200,391,rx,9,'#000','',0,`opacity="${o}"`);
let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
let cidn=0;const clip=(d,g)=>{const i='c2_'+(++cidn);return `<clipPath id="${i}"><path d="${d}"/></clipPath><g clip-path="url(#${i})">${g}</g>`;};
const DF=[];DF.push(`<linearGradient id="st" x1="0" x2="1"><stop offset="0" stop-color="#8d949c"/><stop offset=".4" stop-color="#fff"/><stop offset="1" stop-color="#6c737b"/></linearGradient>
<radialGradient id="lf" cx=".36" cy=".28" r=".85"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#FBEDEC"/><stop offset="1" stop-color="#EBC6C6"/></radialGradient>
<radialGradient id="ls" cx=".34" cy=".25" r=".9"><stop offset="0" stop-color="#F2708A"/><stop offset=".5" stop-color="#D63A5C"/><stop offset="1" stop-color="#8E1838"/></radialGradient>
<radialGradient id="sd2" cx=".32" cy=".25" r=".9"><stop offset="0" stop-color="#A8663C"/><stop offset=".5" stop-color="#5E2E17"/><stop offset="1" stop-color="#34160A"/></radialGradient>
<linearGradient id="mt" x1="0" x2="1"><stop offset="0" stop-color="#E58A3C"/><stop offset=".45" stop-color="#B5591F"/><stop offset="1" stop-color="#6A2C0E"/></linearGradient>
<linearGradient id="mt2" x1="0" x2="1"><stop offset="0" stop-color="#F3A552"/><stop offset=".5" stop-color="#CC6E2C"/><stop offset="1" stop-color="#7E3A14"/></linearGradient>`);
const fl=(x,y,k,r,a='#E3122B',b='#FF7A1F',c='#FFD23F')=>G(P('M-17 0 C-34 -18 -12 -30 -20 -54 C-2 -44 2 -30 0 -20 C8 -34 16 -48 9 -72 C34 -50 36 -20 17 0Z',a)+P('M-9 0 C-18 -12 -6 -18 -9 -34 C3 -26 3 -16 3 -12 C9 -22 12 -30 9 -42 C21 -28 20 -10 10 0Z',b)+P('M-4 0 C-8 -8 0 -10 0 -19 C7 -12 7 -4 3 0Z',c),`translate(${x} ${y}) rotate(${r}) scale(${k})`);

const T=(x,y,s,t,o={})=>`<text x="${x}" y="${y}" font-family="'${o.f||'Barlow'}'" font-weight="${o.w||600}" font-size="${s}" fill="${o.c||'#111'}" text-anchor="${o.a||'start'}" ${o.ls?`letter-spacing="${o.ls}"`:''} ${o.x||''}>${t}</text>`;
const RC=(x,y,w,h,r,f,s='',sw=0,x2='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${s?`stroke="${s}" stroke-width="${sw}"`:''} ${x2}/>`;
const CI=(x,y,r,f,x2='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${x2}/>`;
let rs=11;const rn=()=>(rs=(rs*16807)%2147483647)/2147483647;
const stars=(n,W,H,c='#fff')=>rep(n,()=>CI(rn()*W,rn()*H,1+rn()*1.8,c,'opacity=".8"'));
const city=(y,c,w=6,W=640,seed=5)=>{rs=seed;let s='',x=-10;while(x<W){const a=34+rn()*46,h=40+rn()*95;s+=RC(x,y-h,a,h+2,2,c)+rep(6,i=>rn()>.45?RC(x+7+(i%2)*(a/2-4),y-h+10+Math.floor(i/2)*20,9,10,1,w==6?'#FFD98C':w):'');x+=a+3;}return s;};
const fan=(x,y,k,c)=>G(P('M0 -120 V-70','','#E9C46A',3)+P('M-12 -58 Q0 -80 12 -58Z','#E9B23A')+P('M-20 -56 H20 L14 -10 H-14Z',c)+P('M-20 -56 H20 L14 -10 H-14Z M-7 -56 L-5 -10 M7 -56 L5 -10','','#E9B23A',4)+RC(-17,-10,34,8,2,'#E9B23A')+CI(0,-34,30,'#FFE9A8','opacity=".22"'),`translate(${x} ${y}) scale(${k})`);
const qr=(x,y,s,seed=9)=>{rs=seed;const n=25,c=s/n;let g=RC(x-8,y-8,s+16,s+16,7,'#fff');const fi=(a,b)=>RC(x+a*c,y+b*c,7*c,7*c,0,'#000')+RC(x+(a+1)*c,y+(b+1)*c,5*c,5*c,0,'#fff')+RC(x+(a+2)*c,y+(b+2)*c,3*c,3*c,0,'#000');for(let i=0;i<n;i++)for(let j=0;j<n;j++){if((i<8&&j<8)||(i>16&&j<8)||(i<8&&j>16))continue;if(rn()>.52)g+=RC(x+i*c,y+j*c,c+.3,c+.3,0,'#000');}return g+fi(0,0)+fi(18,0)+fi(0,18);};
const lock=(x,y,k=1)=>G(CI(0,0,15,'#fff')+P('M-5 -2 V-6 a5 5 0 0 1 10 0 V-2','','#222',3)+RC(-7.5,-2.5,15,10.5,2.5,'#222'),`translate(${x} ${y}) scale(${k})`);
const logoB=(b,x,y,r)=>CI(x,y,r,'#fff')+`<text x="${x}" y="${y+r*.36}" text-anchor="middle" font-family="'${b.f}'" font-weight="${b.fw}" font-size="${r*1.05}" fill="${b.pass}">${b.br[0]}</text>`;
const stat=(c='#fff')=>T(52,40,15,'9:41',{c,w:700,a:'middle',f:'Inter'})+rep(4,i=>RC(214+i*5,37-i*2.6,3.4,4+i*2.6,1,c))+P('M240 33 q7 -6 14 0 M243 36.5 q4 -3.5 8 0','',c,2)+RC(259,28,21,11,3.4,'none',c,1.4)+RC(261,30,15,7,1.6,c);
const fld=(x,y,l,v,b,a='start')=>T(x,y,9.5,l.toUpperCase(),{c:b.pl,w:700,a,ls:.6,f:'Inter'})+T(x,y+18,14.5,v,{c:b.pt,w:500,a,f:'Inter'});
const wrap=t=>{const w=t.split(' ');let L=[''];w.forEach(x=>{if((L[L.length-1]+' '+x).length>36)L.push('');L[L.length-1]=(L[L.length-1]+' '+x).trim();});return L.slice(0,3);};
const tt=(b,t)=>b.up?t.toUpperCase():t;
const hrt5=(x,y)=>P(`M${x} ${y+16} C${x-30} ${y-4} ${x-16} ${y-26} ${x} ${y-9} C${x+16} ${y-26} ${x+30} ${y-4} ${x} ${y+16}Z`,'#FF4F6D','#fff',4);
const beach=(c="#E5332A")=>RC(0,0,640,300,0,'#BFEAF3')+CI(540,130,30,'#FFD23E')+P('M0 180 H640 V300 H0Z','#58BEDA')+P('M0 204 q20 -12 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0','','#fff',5)+P('M0 244 Q320 216 640 244 V300 H0Z','#F4D79B')+P('M110 250 L140 120','','#fff',7)+P('M60 138 Q130 56 222 140 Q190 122 166 140 Q140 118 112 136 Q84 120 60 138Z',c,"#1b1b1d",4)
const SEA=[
 c=>RC(0,0,640,300,0,'#1E1440')+stars(36,640,160)+P('M530 92 a40 40 0 1 0 32 64 a34 34 0 1 1 -32 -64Z','#FFD98C')+fan(80,200,1,'#E5332A')+fan(170,170,.8,'#3FA7B8')+fan(440,180,.8,'#8BC34A')+city(262,'#120B2B')+RC(0,262,640,38,0,'#3A2566'),
 c=>beach(c),
 c=>RC(0,0,640,300,0,'#BFD9EC')+[[70,1],[150,.7],[500,.8],[580,1.1]].map(([x,k])=>G(P('M0 -150 L44 -84 H22 L58 -30 H-58 L-22 -84 H-44Z','#3F7F6B')+RC(-8,-30,16,30,0,'#7A4A22')+P('M0 -150 L18 -122 Q0 -112 -18 -122Z M-40 -84 H40 L30 -98 Q0 -84 -30 -98Z','#fff'),`translate(${x} 262) scale(${k})`)).join('')+P('M0 254 Q160 236 320 254 T640 250 V300 H0Z','#fff')+rep(40,()=>CI(rn()*640,rn()*250,2+rn()*3,'#fff')),
 c=>RC(0,0,640,300,0,'#1F5B39')+rep(4,i=>RC(i*160,170,80,130,0,'#25693F'))+RC(0,0,640,150,0,'#12261B')+rep(120,i=>CI(8+(i%40)*16,64+Math.floor(i/40)*22,7,['#E9B98A','#fff','#D9534A','#F2C14E'][Math.floor(rn()*4)],'opacity=".75"'))+RC(0,134,640,18,0,c)+[60,580].map(x=>RC(x-40,8,80,30,5,'#333')+rep(4,i=>CI(x-27+i*18,23,6,'#FFF6C8'))).join('')+P('M440 262 V150 H600 V262 M440 180 H600 M440 210 H600 M440 240 H600 M480 150 V262 M520 150 V262 M560 150 V262','','#fff',3)+CI(130,250,19,'#fff','stroke="#111" stroke-width="3"')+P('M130 240 l9 7 l-3 11 h-12 l-3 -11Z','#111')];
const BR={};

/* scene helpers, 640x300, floor 262 */
const BG=(c,fl,fc)=>RC(0,0,640,300,0,c)+(fl?RC(0,262,640,38,0,fl):'')+(fc?RC(0,262,640,6,0,fc):'');
const flr=(c,c2)=>RC(0,262,640,38,0,c)+(c2?RC(0,262,640,6,0,c2):'');
const tiles=(c,c2,s=40,h=262)=>rep(Math.ceil(640/s),i=>rep(Math.ceil(h/s),j=>(i+j)%2?RC(i*s,j*s,s,s,0,c):(c2?RC(i*s,j*s,s,s,0,c2):'')));
const bricks=(c,c2)=>RC(0,0,640,300,0,c)+rep(14,i=>rep(7,j=>RC(i*52+(j%2)*26-26,j*38,48,34,3,c2)));
const stripes=(c,w=40)=>rep(Math.ceil(640/w/2),i=>RC(i*w*2,0,w,300,0,c));
const lamps=(xs,c,g='#FFD98C')=>xs.map(x=>P(`M${x} 0 V46`,'','#222',3)+P(`M${x-26} 64 Q${x} 26 ${x+26} 64Z`,c)+CI(x,66,8,g)+P(`M${x-24} 68 L${x-80} 262 H${x+80} L${x+24} 68Z`,g,'',0,'opacity=".14"')).join('');
const awn=(c,c2,h=36)=>rep(16,i=>P(`M${i*40} 0 h40 v${h} a20 14 0 0 1 -40 0Z`,i%2?c:c2));
const clouds=(a,c='#fff')=>a.map(([x,y,k=1])=>G(E(0,0,44,16,c)+E(-18,-11,22,18,c)+E(12,-15,26,22,c),`translate(${x} ${y}) scale(${k})`)).join('');
const hills=(c,c2,y=200)=>P(`M0 ${y} Q160 ${y-60} 330 ${y-4} T640 ${y-24} V300 H0Z`,c)+P(`M0 ${y+44} Q320 ${y+16} 640 ${y+44} V300 H0Z`,c2);
const bulbs=(y=22,c='#FFD98C')=>P(`M0 ${y} Q160 ${y+34} 320 ${y} T640 ${y}`,'','#333',2)+rep(16,i=>CI(20+i*40,y+(i<8?1:-1)*17*Math.sin((20+i*40)%320/320*Math.PI)+7,6,c));
const palm=(x,y,k=1,c='#2F8F5B')=>G(P('M0 0 Q10 -60 -4 -124','','#9A6A3C',11)+[-160,-125,-60,-20,10].map(a=>`<path d="M0 0 Q36 -26 76 8 Q36 -6 0 0Z" fill="${c}" transform="translate(-4 -124) rotate(${a+0})"/>`).join('')+`<path d="M0 0 Q36 -26 76 8 Q36 -6 0 0Z" fill="${c}" transform="translate(-4 -124) scale(-1 1) rotate(10)"/>`,`translate(${x} ${y}) scale(${k})`);
const sign=(x,y,w,h,c,t,f,fw,tc,z=30)=>RC(x,y,w,h,10,c)+T(x+w/2,y+h/2+z*.35,z,t,{f,w:fw,c:tc,a:'middle'});
const rays=(c,x=320,y=262,n=10)=>rep(n,i=>{const a=Math.PI+i/n*Math.PI+.06,b=a+Math.PI/n/2;return P(`M${x} ${y} L${x+700*Math.cos(a)} ${y+700*Math.sin(a)} L${x+700*Math.cos(b)} ${y+700*Math.sin(b)}Z`,c);});
const road=(c='#2b2b30',c2='#FFD23F')=>RC(0,252,640,48,0,c)+rep(9,i=>RC(14+i*74,274,38,5,2,c2));
const stall=(x,c,c2,k=1)=>G(RC(-70,-90,140,90,6,'#fff')+RC(-70,-44,140,44,6,c)+RC(-78,-140,6,140,0,'#555')+RC(72,-140,6,140,0,'#555')+rep(6,i=>P(`M${-84+i*28} -150 h28 v26 a14 10 0 0 1 -28 0Z`,i%2?c2:c)),`translate(${x} 262) scale(${k})`);

const S=(d,c,w,x='')=>P(d,'',c,w,x);
const LB=(d,ik,w,f,o=10)=>S(d,ik,w+o)+S(d,f,w);
const dE=(x,y,r,c)=>E(x,y,r,r*1.15,c)+E(x+r*.35,y-r*.4,r*.32,r*.36,'#fff');
const wE=(x,y,k,ik,lx=0,ly=0)=>E(x,y,15*k,17*k,'#fff',ik,4.5*k)+E(x+lx*k,y+(ly+1)*k,8*k,10*k,ik)+E(x+(lx+3)*k,y+(ly-3)*k,3*k,3.4*k,'#fff');
const sm=(x,y,w,c,sw=5)=>S(`M${x-w} ${y} Q${x} ${y+w*1.1} ${x+w} ${y}`,c,sw);
const om=(x,y,w,ik,sw=5)=>P(`M${x-w} ${y} Q${x} ${y+w*.35} ${x+w} ${y} Q${x+w*.8} ${y+w*1.5} ${x} ${y+w*1.5} Q${x-w*.8} ${y+w*1.5} ${x-w} ${y}Z`,'#7A1220',ik,sw)+E(x,y+w*1.1,w*.45,w*.26,'#FF7A86');
const ck=(x,y,d,r,c)=>E(x-d,y,r,r*.65,c)+E(x+d,y,r,r*.65,c);
const brow=(x,y,d,c,w=6,t=6)=>S(`M${x-d-14} ${y-t} L${x-d+10} ${y+t*.3} M${x+d+14} ${y-t} L${x+d-10} ${y+t*.3}`,c,w);
const sg=(x,y,d,k,c='#111',g='#fff')=>S(`M${x-d*1.9} ${y-5*k} H${x+d*1.9}`,c,5*k)+[-1,1].map(s=>P(`M${x+s*d-19*k} ${y-9*k} H${x+s*d+19*k} Q${x+s*d+19*k} ${y+18*k} ${x+s*d} ${y+18*k} Q${x+s*d-19*k} ${y+18*k} ${x+s*d-19*k} ${y-9*k}Z`,c)+S(`M${x+s*d-10*k} ${y+4*k} l${9*k} ${-8*k}`,g,3.4*k)).join('');
const star5=(x,y,r,c,s='',w=0)=>P(rep(10,i=>{const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.45:r;return (i?'L':'M')+(x+q*Math.cos(a)).toFixed(1)+' '+(y+q*Math.sin(a)).toFixed(1);})+'Z',c,s,w);
const crn=(x,y,k,c='#FFC83A',ik='#111')=>G(P('M-34 0 L-40 -36 L-18 -18 L0 -46 L18 -18 L40 -36 L34 0Z',c,ik,5)+E(-40,-38,5,5,c,ik,3.5)+E(40,-38,5,5,c,ik,3.5)+E(0,-49,6,6,c,ik,3.5),`translate(${x} ${y}) scale(${k})`);
/* bumpy closed outline around centre */
const bump=(cx,cy,rx,ry,n,a,f,s,w,seed=3)=>{sd=seed;let pts=[];for(let i=0;i<n;i++){const t=i/n*2*Math.PI,q=1+(rnd()-.5)*a;pts.push([cx+rx*q*Math.cos(t),cy+ry*q*Math.sin(t)]);}let d=`M${pts[0].map(v=>v.toFixed(1)).join(' ')}`;for(let i=0;i<n;i++){const p=pts[i],q=pts[(i+1)%n];const r=Math.hypot(q[0]-p[0],q[1]-p[1])*.56;d+=` A${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${q[0].toFixed(1)} ${q[1].toFixed(1)}`;}return P(d+'Z',f,s,w);};
const spk=(cx,cy,rx,ry,n,cs,r=3,seed=5)=>{sd=seed;return rep(n,i=>{const a=rnd()*6.28,q=Math.sqrt(rnd());return E(cx+rx*q*Math.cos(a),cy+ry*q*Math.sin(a),r*(.6+rnd()*.8),r*(.5+rnd()*.5),cs[i%cs.length]);});};
String.prototype.join=function(){return this.toString();};
/* Common's own guy, redrawn from their profile picture. Raw coords: 1500 box, waist cut at y=1480 */
const CM=(()=>{const B='#1B4DF5',W='#fff',K='#10121F',O='#F2502B',GO='#FFC62E',GD='#D98E00';let cid=0;
const F=(x,y,s,c,t,a='middle',w=900)=>`<g transform="translate(${x} ${y}) scale(.74 1)">${T(0,0,s,t,{f:'Passion One',w,c,a})}</g>`;
const pt=(g,x,y,k=1,r=0)=>G(g,`translate(${x} ${y}) rotate(${r}) scale(${k})`);
const clipd=(d,g)=>{const i='cm'+(++cid);return `<clipPath id="${i}"><path d="${d}"/></clipPath><g clip-path="url(#${i})">${g}</g>`;};
const FACE='M680 320 C640 380 640 440 622 500 C590 560 565 620 565 690 C565 800 640 890 735 912 Q810 925 885 912 C940 900 980 870 1010 845 C1040 885 1090 885 1130 860 C1180 830 1180 760 1150 735 L1190 500 L900 250Z';
const HAIR='M677 318 C660 300 652 275 656 250 C672 265 700 268 726 262 C710 255 694 240 686 224 C715 220 750 220 782 217 L760 192 C790 188 815 192 843 201 L831 187 C875 180 925 195 962 224 L953 203 C990 208 1025 230 1047 264 L1046 243 C1085 255 1115 285 1130 324 L1128 297 C1165 325 1190 375 1188 430 C1196 420 1200 410 1203 397 C1215 425 1212 450 1205 474 C1230 505 1240 545 1236 585 L1220 568 C1224 605 1218 640 1206 666 L1200 655 C1195 685 1185 710 1165 735 C1140 712 1090 712 1055 747 L1037 738 C1060 670 1055 600 1048 541 L1078 545 C1050 515 1005 500 996 463 L1028 454 C1000 448 970 440 962 422 L972 409 C950 413 935 412 926 388 L912 398 C895 392 885 380 880 362 L880 381 C855 378 835 365 826 340 L828 362 C800 358 775 350 752 333 L774 356 C755 365 735 362 714 352 C670 380 650 430 640 480 L620 490 C625 430 640 360 677 318Z';
const cap=()=>P('M628 392 C630 210 760 112 915 124 C1090 138 1205 270 1208 452 C1150 478 1080 486 1030 470 C900 330 720 320 628 392Z',B)+S('M1120 208 C1170 280 1185 360 1180 440','#fff',8,'opacity=".5"')+P('M618 378 C578 386 556 412 576 432 C690 366 880 388 1000 482 Q1046 490 1044 452 C905 300 715 284 618 378Z',B,W,11)+pt(F(0,-58,74,W,'THE')+F(0,8,92,W,'COMMON')+F(0,80,92,W,'CHOICE'),898,238,1,12)+CI(930,122,15,B);
const crown=()=>pt(P('M-235 70 L-262 -120 L-140 -30 L0 -190 L140 -30 L262 -120 L235 70 Q0 118 -235 70Z',GO,K,15)+P('M-235 70 L-241 28 Q0 80 241 28 L235 70 Q0 118 -235 70Z',GD)+P('M-235 70 L-262 -120 L-140 -30 L0 -190 L140 -30 L262 -120 L235 70 Q0 118 -235 70Z','none',K,15)+[[-262,-128],[0,-200],[262,-128]].map(([x,y])=>CI(x,y,27,B,`stroke="${K}" stroke-width="13"`)).join('')+pt(burger(),0,62,.4)+S('M-205 -50 L-190 20','#FFF1BD',13),935,222,1,13);
const shades=()=>pt(P('M-190 -42 H-18 Q-8 -30 8 -30 Q20 -42 30 -42 H215 Q222 60 130 66 Q40 66 22 -8 Q4 -18 -10 -8 Q-28 62 -108 62 Q-192 52 -190 -42Z',K)+S('M-160 -16 L-120 32 M-128 -18 L-104 12 M62 -16 L104 36 M96 -18 L122 14',W,12)+S('M205 -30 L265 -8',K,17),805,586,1,17);
const HUP='M620 490 C605 400 590 330 552 250 C605 268 635 285 655 290 C645 180 640 90 600 -20 C690 50 740 105 768 140 C780 20 830 -90 905 -210 C920 -70 950 30 978 92 C1030 0 1110 -70 1205 -110 C1165 10 1150 100 1152 172 C1210 135 1280 120 1360 125 C1280 205 1242 290 1236 362 C1290 360 1340 378 1385 412 C1295 450 1245 515 1226 590 C1216 650 1190 700 1165 735 C1140 712 1090 712 1055 747 L1037 738 C1060 670 1055 600 1048 541 L1078 545 C1050 515 1005 500 996 463 L1028 454 C1000 448 970 440 962 422 L972 409 C950 413 935 412 926 388 L912 398 C895 392 885 380 880 362 L880 381 C855 378 835 365 826 340 L828 362 C800 358 775 350 752 333 L774 356 C755 365 735 362 714 352 C670 380 650 430 640 480 L620 490Z';
const head=({xt='',hat,sh,face,hair,ink=B,skin=W,hc=B}={})=>P(FACE,skin)+S('M677 320 C640 380 642 440 622 500 C590 560 565 620 565 690 C565 800 640 890 735 910 Q762 918 784 919',ink,18)+S('M890 915 C940 903 982 872 1010 846 C1040 886 1092 886 1130 860 C1172 830 1180 770 1158 738',ink,18)+P(hair=='up'?HUP:HAIR,hc,hair=='up'?ink:'',hair=='up'?15:0)
 +(sh?shades():face=='awe'?S('M655 462 Q700 420 752 462 M885 520 Q945 488 992 556',ink,17)+E(698,575,33,46,ink)+CI(684,556,13,skin)+E(905,640,33,46,ink)+CI(891,621,13,skin):face=='bored'?E(698,585,50,44,W,ink,12)+P('M644 590 Q646 534 698 534 Q750 534 752 590Z',skin,ink,12)+CI(716,608,16,ink)+E(912,628,54,46,W,ink,12)+P('M854 632 Q858 574 912 574 Q966 576 970 636Z',skin,ink,12)+CI(930,652,16,ink)+S('M648 492 L752 494 M866 528 L980 548',ink,19):face=='mad'?S('M640 486 L764 540 M862 566 L1000 560',ink,24)+P('M650 545 Q700 590 762 572 Q740 620 696 612 Q660 600 650 545Z M862 606 Q920 620 986 590 Q972 654 920 656 Q878 650 862 606Z',ink)+CI(716,588,10,W)+CI(934,632,10,W):P('M656 478 C680 435 745 435 763 490 Q757 500 748 490 C725 462 695 462 668 478 Q656 484 656 478Z M640 555 C655 503 742 505 746 578 Q739 590 728 578 C705 555 675 555 650 562 Q640 562 640 555Z M877 540 C895 508 982 515 993 590 Q986 602 975 590 C955 555 915 535 885 545 Q876 546 877 540Z M841 615 C868 572 957 590 954 665 Q946 675 935 662 C915 630 880 615 848 622 Q840 620 841 615Z',ink))
 +S('M774 600 C768 624 745 616 730 624 C712 642 726 669 760 668',ink,14)
 +(face=='bored'?S('M694 752 Q760 738 838 766',ink,17):face=='awe'?E(752,770,38,50,ink)+E(752,788,20,22,skin):P('M665 690 C700 722 800 748 897 741 C880 800 840 845 775 846 C700 846 655 790 665 690Z',ink)+S('M657 683 C700 720 800 745 890 738 M890 728 Q908 738 908 758',ink,15)+P('M695 714 C750 738 810 748 868 748 C840 780 760 785 715 750 Q697 735 695 714Z',skin)+E(770,816,48,16,skin)
 )+S('M1122 790 C1124 762 1080 756 1068 784',ink,14)+P('M1062 778 C1085 772 1106 790 1094 812 C1086 832 1050 832 1046 812 Q1062 808 1062 778Z',ink)
 +(hat=='cap'?cap():hat=='crown'?crown():'')+xt;
const neck=()=>P('M727 895 V950 C715 1030 890 1040 890 960 V895Z',W)+S('M727 915 V958 M888 912 V960',B,17);
const TOR='M718 948 C560 970 530 1000 385 1098 L412 1262 Q440 1292 460 1290 L548 1232 L573 1100 C565 1250 555 1400 530 1500 H985 L978 1335 C958 1280 955 1200 962 1150 C972 1220 980 1280 990 1325 L1195 1268 C1170 1190 1140 1100 1100 1050 C1040 985 960 985 892 948Z';
const ARML='M440 1245 C380 1285 340 1300 300 1300 C240 1295 210 1240 216 1180 C222 1100 246 1020 262 940 C240 895 241 850 238 800 L223 695 C218 640 252 634 268 665 Q276 680 280 690 C272 640 278 600 304 600 C332 600 330 640 336 690 C355 640 362 580 392 580 C428 582 412 625 400 660 Q385 700 385 725 C420 705 465 705 485 740 L500 775 Q502 792 494 797 C512 830 510 875 462 902 C440 925 425 962 380 962 L374 1100 L440 1245Z';
const ARMR='M1015 1300 L1030 1370 C1050 1440 1130 1475 1205 1430 C1300 1365 1335 1200 1338 1062 L1255 1058 C1250 1150 1222 1232 1168 1290 L1160 1262Z';
const HANDR='M1255 1085 L1258 1056 C1215 1044 1184 1010 1184 978 Q1192 950 1222 964 C1280 992 1360 992 1418 966 Q1450 954 1452 982 C1446 1024 1390 1056 1338 1060 L1336 1090';
const okd=(bg)=>S('M280 690 L289 770 M336 690 L328 758 M385 725 L370 754',B,14)+P('M430 768 C388 770 384 852 428 852 C466 852 450 826 466 812 L494 797 L478 790 C458 792 456 770 430 768Z',bg,B,14)+S('M343 856 Q362 885 352 916',B,9);
const snap=c=>S('M270 498 L305 534 M353 442 L363 508 M456 474 L438 522',c,16);
const armL=(bg,cl,cuff,ol)=>P(ARML,W,B,17)+okd(bg)+(cl?clipd(ARML,RC(150,1030,400,400,0,cl)+RC(150,1012,400,30,0,cuff))+clipd('M100 1004 H480 V1400 H100Z',P(ARML,'none',ol||B,17))+S('M250 1012 L378 1012',ol||B,12):'');
const armR=(cl,cuff,ol)=>P(ARMR,cl||W,cl?ol||B:B,17)+(cl?clipd(ARMR,RC(1200,1050,200,50,0,cuff))+S('M1252 1100 L1334 1100',ol||B,12):'');
const handR=()=>P(HANDR,W,B,17)+S('M1230 1012 Q1262 1028 1290 1026',B,10);
const tee=(up)=>P(TOR,B)+S('M413 1108 C455 1142 480 1190 481 1250 M1006 1297 L1168 1252',W,16)+neck()+S('M712 968 C728 1042 882 1042 898 968',B,22)+S('M693 976 C710 1072 880 1078 918 986',W,14);
/* things he holds: drawn round (0,0) = bottom middle */
function burger(n=1){const h=n*64,ly=rep(n,i=>{const y=-50-i*44;return P(`M-118 ${y+2} Q-124 ${y-30} -100 ${y-30} H100 Q124 ${y-30} 118 ${y+2} Z`,'#5B2A18',K,11)+P(`M-122 ${y-30} H122 L84 ${y-10} L52 ${y-28} L10 ${y-2} L-30 ${y-28} H-122Z`,GO,K,9);});
 return P('M-116 -50 H116 V-28 Q112 0 74 0 H-74 Q-112 0 -116 -28Z','#F0A04B',K,11)+ly+(y=>P(`M-130 ${y} Q-108 ${y+20} -86 ${y} Q-64 ${y+20} -42 ${y} Q-20 ${y+20} 2 ${y} Q24 ${y+20} 46 ${y} Q68 ${y+20} 90 ${y} Q112 ${y+20} 130 ${y} L118 ${y-18} H-118Z`,'#6CC24A',K,9)+P(`M-120 ${y-14} C-122 ${y-118} -50 ${y-128} 0 ${y-128} C50 ${y-128} 122 ${y-118} 120 ${y-14}Z`,'#F0A04B',K,11)+S(`M-84 ${y-66} Q-70 ${y-92} -44 ${y-100}`,'#FFD9A0',11)+[[-16,-96],[22,-104],[56,-84],[6,-70],[82,-54],[42,-58]].map(([a,b])=>`<ellipse cx="${a}" cy="${y+b}" rx="8" ry="5" fill="#FFF3D6" transform="rotate(${a} ${a} ${y+b})"/>`).join(''))(-80-(n-1)*44);}
const bag=()=>P('M-118 0 L-108 -300 H108 L118 0Z',B,W,10)+P('M-110 -300 L-112 -345 H112 L110 -300Z',B,W,10)+F(0,-186,66,W,'COMMON')+F(0,-128,66,W,'BURGERS')+CI(0,-300,36,W,`stroke="${O}" stroke-width="7"`)+F(0,-294,18,B,'COMMON')+CI(-66,-54,28,O,`stroke="${W}" stroke-width="7"`)+pt(burger(),66,-30,.28);
const trophy=()=>RC(-74,-60,148,60,8,K,W,8)+F(0,-18,38,GO,'COMMON')+P('M-30 -60 L-18 -112 H18 L30 -60Z',GO,GD,8)+`<g style="filter:sepia(1) saturate(5) hue-rotate(2deg) brightness(1.12)">${pt(burger(),0,-104,.92)}</g>`;
const jacket=()=>P('M718 948 C560 970 530 1000 400 1085 L430 1250 L540 1235 L530 1500 H985 L978 1300 L1180 1262 C1165 1180 1140 1100 1100 1050 C1040 985 960 985 892 948Z',O,B,14)+P('M718 948 C640 960 600 970 566 990 L530 1500 H985 L1004 988 Q950 972 892 948Z',B)+P('M716 960 L672 1500 H880 L896 960Z',W)+pt(F(0,0,56,B,'COMMON'),778,1200)+S('M700 958 L655 1500 M912 958 L898 1500',W,10)+pt(CI(0,0,40,W)+F(0,23,68,O,'C'),630,1130)+S('M676 1330 h-2',W,20)+neck()+S('M712 968 C728 1042 882 1042 898 968',B,20)+S('M548 1235 L560 1080 M984 1300 L966 1130',B,12);
const tux=()=>P('M718 948 C560 970 530 1000 392 1090 L425 1262 L545 1235 L530 1500 H985 L978 1310 L1190 1268 C1170 1190 1140 1100 1100 1050 C1040 985 960 985 892 948Z',K,W,9)+P('M712 962 L790 1370 L906 962 Q800 1030 712 962Z',W)+P('M712 950 L668 1030 L712 1062 L690 1090 L786 1400 L716 1010Z',K,W,9)+P('M898 950 L958 1028 L908 1062 L934 1090 L792 1400 L896 1006Z',K,W,9)+neck()+S('M712 968 C728 1042 882 1042 898 968',W,16)+P('M800 1032 L726 994 Q712 1040 730 1084Z M812 1032 L888 994 Q902 1040 884 1084Z',K,W,7)+RC(784,1012,44,42,12,K,W,7)+CI(802,1130,10,K)+CI(798,1196,10,K)+P('M934 1182 L958 1150 L980 1176 L1004 1146 L1012 1186 L1004 1216 L938 1226Z',B,W,6)+S('M552 1235 L572 1105 M980 1310 L974 1250',W,9);
const cape=()=>P('M700 930 C520 950 420 1030 360 1180 C310 1300 290 1400 270 1500 H1240 C1220 1380 1190 1180 1120 1060 C1060 970 980 950 910 930Z',O,W,10);
const fur=()=>P('M727 935 H888 L905 985 Q805 1085 700 985Z',W)+P('M690 944 C640 930 560 968 520 1010 C480 1050 520 1100 560 1080 C640 1030 690 1040 760 1085 Q800 1108 850 1085 C910 1035 980 1030 1044 1078 C1090 1104 1130 1050 1090 1010 C1040 960 960 930 916 944 C900 1050 716 1050 690 944Z',W,B,12)+[[590,1010],[660,1000],[950,1000],[1030,1018],[740,1050],[868,1048]].map(([x,y])=>S(`M${x-8} ${y} L${x+8} ${y+16}`,B,12)).join('')
 +S('M690 1080 Q800 1270 920 1080',GO,20)+pt(CI(0,0,56,GO,`stroke="${GD}" stroke-width="10"`)+F(0,29,84,K,'C'),805,1230);
const spark=(x,y,r,c=W)=>P(`M${x} ${y-r} Q${x+r*.12} ${y-r*.12} ${x+r*.7} ${y} Q${x+r*.12} ${y+r*.12} ${x} ${y+r} Q${x-r*.12} ${y+r*.12} ${x-r*.7} ${y} Q${x-r*.12} ${y-r*.12} ${x} ${y-r}Z`,c);
const hold=(g,k,bg,cl,cu,ol)=>armR(cl,cu,ol)+pt(g,1318,988,k)+handR();
const join=(c,dx=0)=>clipd(ARML,RC(150,1050,400,400,0,c))+S('M400 1140 L432 1230',c,18)+pt(clipd(ARMR,RC(960,1120,500,400,0,c))+S('M996 1292 L1126 1264',c,36),dx,0);
const fig=i=>i==1?P(`M1012 1300 L1025 1380 L985 1500 H1155 L1145 1280Z`,W,B,16)+armL(BGC[1])+tee()+head()
 :i==2?hold(burger(),1.12)+armL(BGC[2])+tee()+head({hat:'cap'})
 :i==3?hold(bag(),.98,0,O,W)+armL(BGC[3],O,W)+jacket()+join(O)+head({hat:'cap',sh:1})
 :i==4?hold(trophy(),1.25,0,K,W,W)+armL(BGC[4],K,W,W)+tux()+join(K)+head()
 :cape()+pt(hold(burger(5),1.06,0,K,W,W),46,0)+armL(BGC[5],K,W,W)+tux()+join(K,46)+fur()+head({hat:'crown',sh:1});
const BGC=['',W,'#BFD0FF',O,K,GO];
const rays=(x,y,w,h,c)=>rep(12,i=>{const a=i*Math.PI/6,b=a+Math.PI/12,r=w+h,cx=x+w/2,cy=y+h*.6;return P(`M${cx} ${cy} L${cx+Math.cos(a)*r} ${cy+Math.sin(a)*r} L${cx+Math.cos(b)*r} ${cy+Math.sin(b)*r}Z`,c);});
const bgf=i=>(x,y,w,h)=>RC(x,y,w,h,0,BGC[i])+(i==5?rays(x,y,w,h,'#FFDA6B'):i==3?rays(x,y,w,h,'#FF6A45'):i==4?[[.14,.14,.05],[.86,.1,.07],[.1,.5,.04],[.62,.06,.035]].map(([a,b,r])=>spark(x+w*a,y+h*b,w*r,GO)).join(''):'');
/* bg = colour seen through the OK hand; key = sticker outline like the one on their posts */
const man=(i,x,y,k,{bg,key=0,sn}={})=>{const o=BGC[i];if(bg)BGC[i]=bg;const g=fig(i);BGC[i]=o;return `<g transform="translate(${x} ${y}) scale(${k}) translate(-${i==1?770:800} -1480)" ${key?`filter="url(#key)"`:''}>${sn?snap(sn):''}${g}</g>`;};
const LV=[0,['Common','Order 1'],['Not So Common','Order 3'],['Rare','Order 6'],['Epic','Order 10'],['Legendary','Order 15']];
return {head,cap,crown,shades,spark,rays,clipd,ARML,okd,S,B,W,K,O,GO,GD,F,pt,burger,man,LV,BGC,bgf};})();

/* five different scenes. Puppet: (0,0) = ground between the feet, about 430 high */
const SC=(()=>{const {B,W,K,O,GO,GD,F,pt,burger,head,spark,rays,clipd,ARML,okd}=CM;const LB='#BFD0FF',HK=.3;
const lim=(d,c,i,w=32)=>S(d,i,w+12)+S(d,c,w);
const fist=(x,y,c,i,r=0)=>pt(RC(-21,-20,42,40,17,c,i,6)+S('M-7 -19 V-6 M6 -19 V-6',i,4),x,y,1,r);
const palm=(x,y,c,i,r=0)=>pt(P('M-12 12 C-20 0 -44 -6 -46 -18 Q-44 -28 -32 -22 Q0 -8 32 -22 Q44 -28 46 -18 C44 -6 20 0 12 12Z',c,i,6),x,y,1,r);
const ok=(x,y,c,i,hole,r=0,k=.2)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${k}) translate(-318 -985)">${clipd('M100 500 H600 V1000 H100Z',P(ARML,W,B,28)+okd('#HOLE'))}</g>`.replaceAll(B,i).replaceAll('#HOLE',hole).replace(`fill="${W}"`,`fill="${c}"`);
const foot=(x,y,q,i,c=W,r=0)=>pt(P(`M${-q*16} -24 H${q*14} Q${q*42} -20 ${q*42} 0 H${-q*16}Z`,c,i,6),x,y,1,r);
/* a,b = left / right arm: [elbow x,y, hand x,y]; legs = [[knee],[foot]] */
const man=o=>man0(dress(o));
const CHAIN=S('M-30 -204 Q0 -150 30 -204',GO,7)+CI(0,-158,12,GO,`stroke="${K}" stroke-width="5"`)+F(0,-150,18,K,'C');
const CAPE=P('M-40 -210 C-120 -190 -170 -60 -230 40 C-150 10 -110 60 -60 20 C-20 50 30 50 60 20 C110 60 150 10 230 40 C170 -60 120 -190 40 -210Z',O,K,7);
const dress=o=>{const L=LK.cur;if(!L)return o;o={...o,h:{...(o.h||{})}};
 if(L.shirt){o.shirt=L.shirt;if(o.long)o.sleeve=L.shirt;}
 if(L.face&&!o.h.sh&&o.h.face!=='awe')o.h.face=L.face;
 if(L.acc){o.h.hat=L.acc.includes('crown')?'crown':L.acc.includes('cap')?'cap':undefined;o.h.sh=L.acc.includes('shades')?1:0;
  if(L.acc.includes('chain'))o.top=(o.top||'')+CHAIN;if(L.acc.includes('cape')&&!o.back)o.back=CAPE;}
 return o;};
const man0=({a,b,ha='',hb='',legs,feet,shirt=B,pants=K,skin=W,ink=B,h={},sleeve,top='',back='',rot=0,long})=>{const arm=(q,[ex,ey,hx,hy])=>{const d=`M${q*52} -186 Q${ex} ${ey} ${hx} ${hy}`,m=.46,bx=(1-m)**2*q*52+2*m*(1-m)*ex+m*m*hx,by=(1-m)**2*-186+2*m*(1-m)*ey+m*m*hy,cx=(1-m)*q*52+m*ex,cy=(1-m)*-186+m*ey;return lim(d,long?(sleeve||shirt):skin,ink,30)+(long?'':lim(`M${q*52} -186 Q${cx} ${cy} ${bx} ${by}`,shirt,ink,38).replaceAll('stroke-linecap="round"','stroke-linecap="butt"'));};
 return back+(legs||['M-26 -92 L-30 -16','M26 -92 L30 -16']).map(d=>lim(d,pants,ink,36)).join('')+(feet??foot(-30,0,-1,ink)+foot(30,0,1,ink))+arm(-1,a)+arm(1,b)
 +P('M-40 -212 Q-68 -206 -66 -180 L-58 -86 Q0 -74 58 -86 L66 -180 Q68 -206 40 -212 Q0 -190 -40 -212Z',shirt,ink,6)+top+RC(-23,-226,46,34,10,skin,ink,6)+P('M-27 -206 Q0 -184 27 -206',skin,ink,6)+ha+hb+`<g transform="translate(0 -206) rotate(${rot}) scale(${HK}) translate(-808 -925)">${head({ink,skin,hc:ink,...h})}</g>`;};
const tag=(y=-128,s=34,c=W)=>F(0,y,s,c,'COMMON');
const flame=(x,y,k,r)=>pt(P('M0 -62 C-70 -66 -120 -30 -230 -40 C-190 -10 -260 6 -300 10 C-220 30 -230 48 -190 56 C-110 50 -60 66 0 62Z',GO)+P('M0 -38 C-50 -42 -90 -16 -160 -18 C-130 4 -170 10 -190 16 C-130 34 -60 40 0 38Z',W),x,y,k,r);
const bolt=(x,y,k,r,c=GO)=>pt(P('M14 -60 L-30 8 H-4 L-16 60 L32 -14 H4Z',c,K,6),x,y,k,r);
const tower=(x,y,w,h,c,l)=>RC(x,y-h,w,h,3,c,'#6F8FFF',4)+rep(Math.floor((h-14)/24),j=>rep(Math.floor((w-12)/20),i=>(i*3+j*2)%4?RC(x+10+i*20,y-h+12+j*24,9,12,1,l):'')).toString();
const tuxTop=P('M-24 -210 L0 -100 L24 -210Z',W)+S('M-26 -208 L0 -98 L26 -208',W,5)+P('M0 -190 L-20 -202 V-178Z M0 -190 L20 -202 V-178Z',O,W,3)+CI(0,-158,4,K)+CI(0,-136,4,K);
/* 1: tiny, the burger is far bigger than him */
const s1=()=>E(40,0,190,12,K,'',0,'opacity=".12"')+pt(burger(3),72,0,1.08)+pt(`<g transform="scale(-1 1)">${man({a:[-96,-150,-92,-92],b:[96,-150,92,-92],ha:fist(-92,-84,W,B),hb:fist(92,-84,W,B),h:{face:'awe'},rot:10})}</g>`,-136,0,.4);
/* 2: he can lift it */
const s2=()=>E(0,0,110,12,K,'',0,'opacity=".15"')+man({a:[-150,-190,-118,-424],b:[150,-190,118,-424],h:{hat:'cap'},top:tag(),ha:palm(-104,-448,W,B,0),hb:palm(104,-448,W,B,0)})+pt(burger(2),0,-474,1.25)+S('M-190 -560 l-40 -22 M190 -560 l40 -22 M-200 -500 h-44 M200 -500 h44',W,12);
/* 3: he rides it */
const s3=()=>flame(-120,-20,1.25,-4)+pt(burger(),0,44,1.5,-12)+pt(man({a:[-130,-190,-170,-250],b:[130,-170,176,-196],ha:fist(-176,-258,W,B,-30),hb:fist(184,-198,W,B,70),legs:['M-24 -92 Q-92 -60 -66 -12','M24 -92 Q96 -84 78 -34'],feet:foot(-66,4,-1,B,W,-6)+foot(80,-20,1,B,W,-14),h:{hat:'cap',sh:1},top:tag(),back:P('M-30 -208 C-120 -220 -190 -150 -300 -176 C-270 -130 -320 -110 -330 -70 C-250 -90 -200 -20 -110 -60 C-70 -80 -40 -90 20 -96Z',W,B,8)}),4,-108,1,0);
/* 4: bigger than the city */
const s4=()=>man({long:1,shirt:K,pants:K,ink:W,skin:W,a:[-176,-150,-92,-92],b:[186,-150,150,-318],h:{hair:'up',face:'mad',ink:B,hc:'#3D6BFF'},top:tuxTop,ha:fist(-84,-88,W,B,60),hb:palm(150,-336,W,B),legs:['M-28 -92 L-40 60','M28 -92 L40 60'],feet:''})+pt(burger(),150,-350,.56)+bolt(-150,-420,1,-14)+bolt(-168,-285,.7,-24);
const city=()=>[[-230,62,104],[-164,54,66],[92,58,82],[154,70,120]].map(([x,w,h])=>RC(x,90-h,w,h,4,B)+rep(Math.floor((h-14)/26),j=>rep(Math.floor((w-12)/20),i=>RC(x+9+i*20,90-h+12+j*26,10,13,1.5,W)))).join('')+RC(-102,-2,186,92,5,B,W,7)+F(-9,56,56,W,'COMMON');
/* 5: gold, floating, the world is his size of snack */
const earth=()=>CI(0,0,86,'#2E8BFF',`stroke="${K}" stroke-width="7"`)+P('M-60 -40 Q-30 -66 4 -54 Q10 -30 -18 -22 Q-30 4 -56 -4Z M14 -8 Q46 -24 66 0 Q62 40 30 50 Q10 30 14 -8Z M-40 30 Q-16 24 -14 50 Q-30 66 -46 52Z','#5CCB6B')+S('M-58 -46 Q-34 -70 -4 -74',W,8,'opacity=".6"');
const orbit=front=>{const R=275,Q=78;return `<g transform="translate(0 -120) rotate(-9)">`+S(`M${-R} 0 A${R} ${Q} 0 0 ${front?0:1} ${R} 0`,GO,9)+(front?[163,17]:[218,322]).map(d=>d).map(d=>{const t=d*Math.PI/180,x=Math.cos(t)*R,y=Math.sin(t)*Q*(1);return (front?Math.sin(t)>-.35:1)?pt(burger(),x,y+34,front?.5:.34):'';}).join('')+'</g>';};
const s5=(hole=B)=>{const A=W,G2='#FFB81C';return orbit(0)+pt(earth(),0,100,1.25)+
 man({long:1,shirt:G2,sleeve:G2,pants:G2,ink:K,skin:A,a:[-170,-150,-190,-280],b:[170,-150,190,-280],h:{hair:'up',hc:GO,sh:1},rot:0,top:pt(CI(0,0,27,W,`stroke="${K}" stroke-width="6"`)+F(0,15,44,O,'C'),0,-142),
 back:P('M-40 -210 C-120 -190 -170 -60 -230 40 C-150 10 -110 60 -60 20 C-20 50 30 50 60 20 C110 60 150 10 230 40 C170 -60 120 -190 40 -210Z',O,K,7),legs:['M-28 -84 Q-130 -60 -90 -22 Q-50 -10 30 -24','M28 -84 Q130 -60 90 -22 Q50 -10 -30 -24'],feet:foot(40,-8,1,K,W)+foot(-40,-8,-1,K,W),ha:ok(-190,-290,A,K,hole,-6,.23),hb:`<g transform="scale(-1 1)">${ok(-190,-290,A,K,hole,-6,.23)}</g>`})
 +`<g transform="translate(34 -572) rotate(6) scale(.4) translate(-935 -222)">${CM.crown()}</g>`+orbit(1);};
const stars=(x,y,w,h,c)=>[[.12,.1,.035],[.86,.14,.05],[.2,.32,.025],[.78,.4,.025],[.5,.06,.025],[.08,.62,.03],[.93,.66,.03]].map(([a,b,r])=>spark(x+w*a,y+h*b,w*r,c)).join('');
const bg=[0,(x,y,w,h)=>RC(x,y,w,h,0,'#F1F3F8')+RC(x,y+h-16,w,16,0,'#DDE2EC'),(x,y,w,h)=>RC(x,y,w,h,0,'#8FAEFF')+RC(x,y+h-16,w,16,0,'#7396F5'),(x,y,w,h)=>RC(x,y,w,h,0,O)+rays(x,y,w,h,'#FF6F4B'),
 (x,y,w,h)=>RC(x,y,w,h,0,'#0B0F26')+CI(x+w*.3,y+h*.3,w*.26,'#F6F1DC')+stars(x,y,w,h,'#AFC2FF'),(x,y,w,h)=>RC(x,y,w,h,0,'#1437C9')+rays(x,y,w,h,'#2450F0')+stars(x,y,w,h,GO)];
const key=(g,k=1)=>`<g filter="url(#key${k})">${g}</g>`;
/* front = things that stay inside the card */
const art=i=>i==1?s1():i==2?key(s2()):i==3?key(s3()):i==4?key(s4()):s5('#1B43DD');
const NM=[0,['Common','Order 1','smaller than the burger'],['Not So Common','Order 3','can lift it'],['Rare','Order 6','rides it'],['Epic','Order 10','bigger than the city'],['Legendary','Order 15','bigger than the world']];
return {man,art,bg,city,s5,key,NM};})();

{
/* ---------------- Stampet wrapper ---------------- */
  const FONT = document.createElement('style');
  FONT.textContent = "@font-face{font-family:'Passion One';font-weight:900;src:url(/brands/common/fonts/passion900.woff) format('woff')}";
  document.head.appendChild(FONT);
  const DEFS = `<filter id="key1" x="-12%" y="-12%" width="124%" height="124%"><feMorphology in="SourceAlpha" operator="dilate" radius="6"/><feGaussianBlur stdDeviation=".8"/><feComponentTransfer result="a"><feFuncA type="linear" slope="5" intercept="-1"/></feComponentTransfer><feFlood flood-color="#fff"/><feComposite in2="a" operator="in"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
  const { B, W, K, O, GO, GD, F, pt } = CM, { art, bg, city, key } = SC;
  const burstBg = (x, y, k, c) => pt(P(Array.from({ length: 32 }, (_, i) => { const t = i * Math.PI / 16, r = i % 2 ? 265 : 350; return (i ? 'L' : 'M') + Math.cos(t) * r + ' ' + Math.sin(t) * r; }).join('') + 'Z', c), x, y, k);
  const PH = [
    { n: 'Common', pos: [-4, -14, .335], f: 1.35 }, { n: 'Not So Common', pos: [0, -12, .262], f: 1.05 }, { n: 'Rare', pos: [14, -74, .325], f: .95 },
    { n: 'Epic', pos: [-8, -30, .485], f: .8 }, { n: 'Legendary', pos: [0, -92, .385], f: .68 },
  ];
  const phaseOf = lv => Math.min(5, Math.max(1, lv || 1));
  const raysBg = (c1, c2) => (x, y, w, h) => RC(x, y, w, h, 0, c1) + CM.rays(x, y, w, h, c2);
  const STG = {
    p1: { name: 'Plain white', min: 0, d: bg[1] }, p2: { name: 'Sky', min: 2, d: bg[2] }, p3: { name: 'Orange rays', min: 3, d: bg[3] },
    p4: { name: 'Moon night', min: 4, d: bg[4] }, p5: { name: 'Blue glory', min: 5, d: bg[5] },
    city: { name: 'Night city', min: 3, badge: 'night', d: (x, y, w, h) => bg[4](x, y, w, h) },
    pink: { name: 'Pink pop', min: 2, badge: 'friend', d: raysBg('#FF5FA2', '#FF86BA') },
    green: { name: 'Green screen', min: 3, badge: 'regular', d: raysBg('#22B266', '#3CCB7E') },
    gold: { name: 'Gold rays', min: 5, badge: 'top10', d: raysBg(GO, '#FFD866') },
  };
  const STAGES = Object.keys(STG).map(id => ({ id, name: STG[id].name, min: STG[id].min, badge: STG[id].badge }));
  const SHIRTS = { blue: B, red: O, gold: GO, black: K, white: '#F4F6FB', green: '#22B266', pink: '#FF5FA2', purple: '#7A4DFF' };
  const OUTFITS = [
    { id: '', name: 'Level outfit', colors: [B, GO], min: 0 },
    { id: 'blue', name: 'Common blue', min: 1 }, { id: 'red', name: 'Hot orange', min: 2 }, { id: 'white', name: 'Clean white', min: 2 },
    { id: 'black', name: 'All black', min: 3 }, { id: 'green', name: 'Pickle green', min: 3, badge: 'regular' }, { id: 'purple', name: 'Purple drip', min: 4, badge: 'streak3' },
    { id: 'pink', name: 'Pink', min: 4, badge: 'friend' }, { id: 'gold', name: 'Gold', min: 5, badge: 'top10' },
  ].map(o => ({ ...o, colors: o.colors || [SHIRTS[o.id], K] }));
  const ACCS = [
    { id: 'cap', name: 'Common cap', min: 2, slot: 'head' }, { id: 'shades', name: 'Shades', min: 3, slot: 'face' },
    { id: 'chain', name: 'Gold chain', min: 3, slot: 'neck', badge: 'night' }, { id: 'cape', name: 'Cape', min: 4, slot: 'back', badge: 'streak3' },
    { id: 'crown', name: 'Crown', min: 5, slot: 'head', badge: 'legend' },
  ];
  const MOODS = {
    thriving: { label: 'Hyped', line: 'Yo! You’re back. Let’s eat.' },
    happy: { label: 'Happy', line: 'Hey hey! Good to see you.' },
    okay: { label: 'Meh', line: 'Feeling a bit… common today. A burger would fix that.' },
    sleepy: { label: 'Bored', line: 'It’s been a while. I’m getting bored here.' },
    sad: { label: 'Forgotten', line: 'Did you forget me? I’m back to being common…' },
  };
  const MFACE = { okay: 'bored', sleepy: 'bored', sad: 'bored' };
  const svg = (vb, inner, cls = '') => `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" class="${cls}" preserveAspectRatio="xMidYMid meet"><defs>${DEFS}</defs>${inner}</svg>`;
  const body = (lv, look = {}, mood = 'happy') => {
    LK.cur = { shirt: SHIRTS[look.outfit] || null, acc: Array.isArray(look.acc) ? look.acc : null, face: MFACE[mood] || null };
    try { return art(phaseOf(lv)); } finally { LK.cur = null; }
  };
  const VB = [0, '-300 -520 600 560', '-360 -780 720 830', '-470 -560 940 640', '-330 -620 660 700', '-380 -720 760 960'];
  window.ST_CHAR = {
    name: 'Common', color: B, levels: PH.length, treat: '🍔', faces: true,
    fonts: [{ family: 'Passion One', weight: 900, url: '/brands/common/fonts/passion900.woff' }],
    stages: STAGES, outfits: OUTFITS, accessories: ACCS, maxAcc: 3,
    lines: ['Nobody stays common.', 'One more burger and I level up 👀', 'Extra cheese is a personality.', 'I can lift it now. Watch.', 'Legendary loading…', 'Yalla, one more?', 'The common choice 😎'],
    mood(days, orders) {
      if (!orders) return { id: 'happy', ...MOODS.happy, line: 'I’m smaller than the burger right now. Your first order changes that.' };
      const id = days < 7 ? 'thriving' : days < 10 ? 'happy' : days < 21 ? 'okay' : days < 30 ? 'sleepy' : 'sad';
      return { id, ...MOODS[id] };
    },
    defaultStage: lv => 'p' + phaseOf(lv),
    phaseName: lv => PH[phaseOf(lv) - 1].n,
    avatar(lv, look, mood) { return svg(VB[phaseOf(lv)], body(lv, look, mood)); },
    scene(lv, look = {}, mood = 'happy', o = {}) {
      const W2 = 256, H = o.h || 170, p = phaseOf(lv), ph = PH[p - 1], f = ph.f * H / 250 * [.95, .84, 1, .93, .9][p - 1], cx = 128, by = H - 4;
      const st = STG[look.stage] ? look.stage : 'p' + p;
      let s = STG[st].d(0, 0, W2, H);
      if (st === 'city' || (p === 4 && st === 'p4')) s += key(pt(city(), cx, by - 47 * f, .5 * f));
      if (p === 5) s += burstBg(cx, by - 250 * ph.pos[2] * f, ph.pos[2] * f, '#4A74FF');
      s += `<ellipse cx="${cx}" cy="${by - 2}" rx="${40 * f * 1.4}" ry="${4 * f}" fill="#000" opacity=".14" class="hero-shadow"/>`;
      s += `<g transform="translate(${cx + ph.pos[0] * f} ${by + ph.pos[1] * f}) scale(${ph.pos[2] * f})"><g class="hero">${body(lv, look, mood)}</g></g>`;
      return svg(`0 0 ${W2} ${H}`, s, 'scene');
    },
    strip(lv, look = {}) {
      const p = phaseOf(lv), ph = PH[p - 1], f = ph.f * 98 / 250 * [1.3, .9, .9, .8, .84][p - 1], cx = 128, by = 96;
      const st = STG[look.stage] ? look.stage : 'p' + p;
      let s = STG[st].d(0, 0, 256, 98);
      if (st === 'city' || (p === 4 && st === 'p4')) s += key(pt(city(), cx, by - 47 * f, .5 * f));
      if (p === 5) s += burstBg(cx, by - 250 * ph.pos[2] * f, ph.pos[2] * f, '#4A74FF');
      s += `<g transform="translate(${cx + ph.pos[0] * f} ${by + ph.pos[1] * f}) scale(${ph.pos[2] * f})">${body(lv, look, 'thriving')}</g>`;
      return svg('0 0 256 98', s);
    },
    logo() { return svg('0 0 100 100', RC(0, 0, 100, 100, 22, B) + CI(50, 50, 34, W) + F(50, 74, 68, B, 'C')); },
  };
}
})();

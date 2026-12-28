// Décor, personnages et outils communs à toutes les séquences. Un dessin = une fonction qui renvoie du SVG.
const {C,el,ci,ov,ln,hose,ball,club,beer,mic,hand,guy,SPECS}=R;
Object.assign(C,{ink:'#2b2623',cream:'#ece2c9',red:'#b5402f',teal:'#8d877a',dteal:'#5d574e',must:'#dcae4f',skin:'#ead9ba',white:'#f6efdc',pink:'#cf8a72',wood:'#b3a78d'});
const W=1440,H=1080,wall='#cfc5ab',couch='#a89f8b';
// textes dessinés : écrits en français, traduits ici quand le film est en anglais
let LG='fr';
const DESSINS={'BIÈRES':'BEERS','BIÈRE':'BEER','Renegade !':'Renegade!','Les règles du jeu':'The rules of the game','ESSAI N°':'TRY No.','REMBOURSEMENT':'REFUND','1 dignité':'1 dignity','0,00 €':'€0.00','REFUSÉ':'DENIED','NEXT !':'NEXT!','DÉFINITIF':'FINAL','CHUT !':'SHHH!','OUPS':'OOPS','Bonne Renegade !':'Enjoy the Renegade!','5 ÉTOILES':'5 STARS','1 SEUL TRICK':'1 TRICK ONLY','TRICK N°':'TRICK No.','BRAVO !':'BRAVO!','CLASH !':'CLASH!','VÊTEMENTS':'CLOTHES','GRATUIT':'FREE','CHANSON':'SONG','YEUX FERMÉS':'EYES SHUT','VÊTEMENT':'CLOTHES','LIBRE':'FREE','bof':'meh','MINEURS :':'MINORS:','ON GARDE TOUT !':'KEEP IT ALL ON!','FIL ROUGE':'SIDE SHOW','ENFIN !':'AT LAST!'};
const tr=t=>LG=='fr'?t:DESSINS[t]??t;
const T=(x,y,s,t,f=C.ink,c='l',x2='')=>`<text x="${x}" y="${y}" font-size="${s}" fill="${f}" text-anchor="middle" class="${c}" ${x2}>${tr(t)}</text>`;
const G=(x,y,r,s,b)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${b}</g>`;
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ease=x=>{x=cl(x);return x*x*(3-2*x)},mix=(a,b,u)=>a+(b-a)*u;
const back=x=>{x=cl(x);const c=2.2;return Math.max(0,1+(c+1)*(x-1)**3+c*(x-1)**2)};
const during=(t,a,b)=>t>=a&&t<b;
// --- jonglage
function cascade(t,per=1.5,h=250,n=3){ // n impair ; mêmes mains, plus de balles
 const hold=.9/n,out=122,inn=72,y0=-150,bs=[],cs=[C.red,C.white,C.must,C.teal,C.red,C.white,C.must];
 for(let i=0;i<n;i++){let p=((t/per+i/n)%1)*2,s=p<1?-1:1;p%=1;let x,y;
  if(p<hold){const q=p/hold;x=s*mix(out,inn,q);y=y0+16*Math.sin(q*Math.PI)-24}
  else{const q=(p-hold)/(1-hold);x=mix(s*inn,-s*out,q);y=y0-24-h*4*q*(1-q)}
  bs.push(ball(x,y,17,cs[i]))}
 const hd=s=>{let p=((t/per+(s<0?0:.5))*n)%1,d=.45;if(p<d){const q=p/d;return[s*mix(out,inn,q),y0+16*Math.sin(q*Math.PI)]}const q=(p-d)/(1-d);return[s*mix(inn,out,ease(q)),y0-6*Math.sin(q*Math.PI)]};
 return{L:{h:hd(-1),k:[-96,-130],a:-8,t:'open'},R:{h:hd(1),k:[96,-130],a:8,t:'open'},top:bs.join('')}}
const tomate=(x,y,a=0,s=1)=>G(x,y,a,s,el('M0 -27C16 -36 38 -24 37 2C36 26 18 34 0 33C-18 34 -36 26 -37 2C-38 -24 -16 -36 0 -27Z',C.red,6)+ln('M-24 -4Q-24 -15 -14 -18',C.white,5)+queue(0,-27));
const queue=(x,y)=>G(x,y,0,1,el('M-4 -4L-26 6L-14 -8L-26 -18L-6 -13L-4 -28L6 -27L6 -13L26 -18L14 -8L26 6L4 -4L0 10Z',C.dteal,4));
const ecrase=q=>{const c=9*cl((q-.3)/2.5),k=1.25-.25*cl(q/.15); // tomate écrasée sur le ventre : q = temps depuis le choc ; la pulpe glisse un peu. Queue, pépins et peau bien visibles, pour que ce soit une tomate et rien d'autre
 return G(0,-150,0,k,el(`M-46 -4L-64 -14L-48 -22L-54 -40L-34 -34L-24 -52L-8 -40L10 -54L20 -38L42 -44L42 -26L62 -18L48 -4L60 12L40 14L34 ${30+c}L18 20L4 ${36+c}L-10 20L-28 ${30+c}L-34 14L-58 12Z`,C.pink,6)+G(0,-8+c*.5,-14,1,el('M0 -25C22 -32 42 -20 41 0C40 18 22 25 0 24C-22 25 -40 18 -41 0C-42 -20 -22 -32 0 -25Z',C.red,5)+ln('M-29 -2Q-29 -13 -18 -16',C.white,5)+queue(2,-14))+[[-46,-28],[-40,10],[-22,24],[14,24],[44,6],[46,-24],[16,-42]].map(([x,y])=>`<ellipse cx="${x}" cy="${y+c*.4}" rx="4" ry="6" transform="rotate(${x} ${x} ${y})" fill="${C.must}" stroke="${C.ink}" stroke-width="2"/>`).join(''))};
const dropped=(f,x0,y0=440)=>[[-60,30,C.red,-70],[20,-40,C.white,45],[70,60,C.must,120]].map(([dx,dy,c,v])=>{ // balles qui tombent, f = temps depuis la chute
 const y=y0+dy,g0=832,tf=Math.sqrt((g0-y)/1500);let yy=y+1500*f*f;if(f>tf){const q=(f-tf)/.4;yy=g0-(q<1?4*q*(1-q)*80:0)}return ball(x0+dx+v*Math.min(f,1.3),yy,18,c)}).join('');
// --- personnages
const max={hair:'cap',hairc:C.dteal,mous:false,shirt:C.dteal,pants:C.teal,sus:null,bow:null,stripes:false,glove:C.skin};
const tom={hair:'spikes',hairc:C.ink,mous:false,shirt:C.teal,pants:C.dteal,sus:null,bow:null,glove:C.skin};
const zoe={hair:'bob',hairc:C.dteal,mous:false,shirt:C.red,pants:C.dteal,sus:null,bow:null,stripes:false,glove:C.skin};
const lea={hair:'bun',hairc:C.ink,mous:false,skin:'#c9ad84',nose:'#a98a62',glove:'#c9ad84',shirt:C.dteal,pants:C.teal,sus:null,bow:null};
const host={pants:C.dteal};
const sit={sit:1,fL:[-34,0],fR:[34,0],kL:[-32,-50],kR:[32,-50],shadow:0};
const knees={L:{h:[-38,-72],k:[-88,-130],a:165,t:'flat'},R:{h:[38,-72],k:[88,-130],a:-165,t:'flat'}};
const hips={L:{h:[-62,-112],k:[-112,-150],a:120,t:'fist'},R:{h:[62,-112],k:[112,-150],a:-120,t:'fist'}};
const hold={R:{h:[50,-166],k:[116,-120],a:-20,t:'fist'},front:mic(42,-186,-14)};   // micro à la main
const cheer=(t,b=1)=>({L:{h:[-62,-112],k:[-112,-150],a:120,t:'fist'},R:{h:[104,-270+8*Math.sin(t*8)],k:[118,-170],a:0,t:'fist'},front:beer(112,-290+8*Math.sin(t*8),8,1.15*b)});
const walk=t=>{const p=t*11,f=s=>[s*4+34*Math.sin(p+(s>0?Math.PI:0)),-Math.max(0,Math.cos(p+(s>0?Math.PI:0)))*20];return{fL:f(-1),fR:f(1),dirL:1,dirR:1,drop:3*Math.abs(Math.sin(p)),L:{h:[-60-30*Math.sin(p),-112],k:[-92,-150],a:150,t:'fist'},R:{h:[60-30*Math.sin(p),-112],k:[92,-150],a:-150,t:'fist'}}};
// --- décor
function sofa(x,y,s,mid){return `<g transform="translate(${x} ${y}) scale(${s})">${el('M-180 -60C-192 -190 -140 -205 0 -205C140 -205 192 -190 180 -60Z',couch)}${ln('M0 -200V-60',C.ink,4)}${el('M-165 -34L-170 0M165 -34L170 0',C.ink,12)}${el('M-165 -100H165V-34H-165Z',couch)}${ln('M0 -98V-36',C.ink,4)}</g>${mid}<g transform="translate(${x} ${y}) scale(${s})">${el('M-215 -20V-105C-215 -145 -152 -145 -152 -105V-20Z',couch)}${el('M215 -20V-105C215 -145 152 -145 152 -105V-20Z',couch)}</g>`}
const curtain=()=>{const c=f=>`<g transform="${f?`translate(${W} 0) scale(-1 1)`:''}">${el('M-10 -10H150C145 250 125 420 45 560C75 650 65 720 80 800H-10Z',C.red,6)}${ln('M60 60C60 250 45 420 14 540M20 620Q35 700 32 780',C.ink,4,'opacity=".4"')}</g>`;let v=`M-10 -10H${W+10}V60`;for(let i=0;i<10;i++)v+=`q-73 70 -146 0`;return c(0)+c(1)+el(v+'Z',C.red,6)};
const drapes=u=>{if(u<=0)return'';const p=f=>{let s='M-20 -10H724V868';for(let i=0;i<6;i++)s+='q-62 26 -124 0';return `<g transform="${f?`translate(${W} 0) scale(-1 1) `:''}translate(${-760*(1-u)} 0)">${el(s+'Z',C.red,6)}${[100,224,348,472,596].map(x=>ln(`M${x} 70Q${x-14} 460 ${x+4} 850`,C.ink,4,'opacity=".4"')).join('')}</g>`};return p(0)+p(1)};
const set=x=>`<rect width="${W}" height="${H}" fill="${wall}"/><circle cx="${x}" cy="480" r="320" fill="${C.cream}"/><path d="M-10 770H${W+10}V910H-10Z" fill="${C.wood}" stroke="${C.ink}" stroke-width="6"/><ellipse cx="${x}" cy="845" rx="240" ry="36" fill="${C.cream}" opacity=".7"/><path d="M-10 910H${W+10}V${H+10}H-10Z" fill="#6b6357" stroke="${C.ink}" stroke-width="6"/>`;
function crowd(t,up,extra){let s='';const c=C.ink;for(let i=0;i<9;i++){const r=52,x=20+i*175,hop=up*Math.abs(Math.sin(t*9+i*1.7))*20,y=H-62+((i*37)%5)*6-hop;
  if(up>.05&&i%4!=2)for(const d of[-1,1]){const hy=y-r*(.1+1.5*up)+Math.sin(t*11+i+d)*6;s+=ln(`M${x+d*r*1.1} ${y+r*1.9}Q${x+d*r*1.9} ${y} ${x+d*r*1.4} ${hy}`,c,22)+`<circle cx="${x+d*r*1.4}" cy="${hy}" r="18" fill="${c}"/>`}
  s+=`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><path d="M${x-88} ${H+60}C${x-88} ${y+24} ${x+88} ${y+24} ${x+88} ${H+60}Z" fill="${c}"/>`;
  if(i%4==1)s+=`<circle cx="${x}" cy="${y-60}" r="22" fill="${c}"/>`;if(i%4==3)s+=`<path d="M${x-80} ${y-18}h160v-10h-38v-46h-84v46h-38z" fill="${c}"/>`}return (extra||'')+s}
const crate=(x,y,n=2)=>[-34,34].slice(0,n).map(d=>beer(x+d,y-84,0,.72)).join('')+el(`M${x-68} ${y-64}h136v64h-136z`,C.wood)+T(x,y-24,24,'BIÈRES');
// --- effets
const out=(w=16)=>`stroke="${C.ink}" stroke-width="${w}" paint-order="stroke" stroke-linejoin="round"`;
const title=(p,txt,y=190,s=120,r=-3)=>p<=0?'':G(720,y,r,p,T(5,6,s,txt,C.ink,'s')+T(0,0,s,txt,C.white,'s',out()));
const burst=(x,y,r,s,txt)=>s<=0?'':G(x,y,r,s,el('M-250 0L-300 -50L-225 -60L-235 -125L-150 -95L-110 -165L-45 -108L20 -175L60 -108L150 -155L160 -88L260 -105L235 -40L310 0L235 38L265 105L165 88L140 150L60 105L-5 165L-50 105L-140 150L-150 88L-245 105L-225 45Z',C.white,7)+T(5,42,128,txt,C.red,'l',out(10)));
const star=(x,y,s,a=0,f=C.must)=>s<=0?'':G(x,y,a,s,el('M0 -30Q5 -5 30 0Q5 5 0 30Q-5 5 -30 0Q-5 -5 0 -30Z',f,4.5));
const stars=(f,x,y,R0=190)=>f<0||f>.9?'':[0,1,2,3,4].map(i=>{const a=-2.7+i*.56,r=R0*(.7+.5*ease(f/.5));return star(x+r*Math.cos(a)*1.15,y+r*Math.sin(a),back(f/.2)*(1-ease((f-.55)/.35))*(1+.3*(i%2)),f*60)}).join('');
const iris=(r,x=720,y=560)=>r>=1150?'':r<=0?`<rect x="-20" y="-20" width="${W+40}" height="${H+40}" fill="#17130f"/>`:`<path fill-rule="evenodd" fill="#17130f" d="M-20 -20H${W+20}V${H+20}H-20ZM${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z"/>`;
const irisIO=(t,dur,x,y,a=.5,b=.65)=>iris(t<a?1150*ease(t/a):t>dur-b-.1?1150*(1-ease((t-dur+b+.1)/b)):1150,t<a?720:x,t<a?560:y);
const shake=(f,b)=>{const k=f>=0&&f<.45?(1-f/.45)*22:0;return k?`<g transform="translate(${k*Math.sin(f*70)} ${k*Math.cos(f*55)})">${b}</g>`:b};
const no=(x,y,s,b)=>s<=0?'':G(x,y,-6,s,ci(0,0,135,C.white,8)+b+`<circle r="118" fill="none" stroke="${C.ink}" stroke-width="34"/><circle r="118" fill="none" stroke="${C.red}" stroke-width="22"/>`+ln('M-83 -83L83 83',C.ink,34,'style="stroke-linecap:butt"')+ln('M-86 -86L86 86',C.red,22,'style="stroke-linecap:butt"'));
const oops=t=>({L:{h:[-104,-240],k:[-110,-170],a:-25,t:'open'},R:{h:[104,-240],k:[110,-170],a:25,t:'open'},headTilt:4*Math.sin(t*6)});
const present=b=>({L:{h:[-122,-190+12*b],k:[-90,-140],a:-75,t:'open'},R:hips.R});
const carte=(x,y,s,h1,h2,f=C.red,k=1)=>s<=0?'':G(x,y,4,s,el('M-175 -92H175V92H-175Z',C.white,7)+T(0,-34,40,h1)+`<g transform="scale(1 ${mix(.3,1,ease(k*3))})">${T(0,64,h2.length>4?58:104,h2,f,'l',out(8))}</g>`);
const tampon=(x,y,f,txt,s=1,r=-9)=>{if(f<-.12)return'';txt=tr(txt);const w=txt.length*68+60;return G(x,y,r,s*mix(2.6,1,ease((f+.12)/.12)),`<rect x="${-w/2}" y="-100" width="${w}" height="190" rx="22" fill="${C.white}" stroke="${C.red}" stroke-width="16"/>`+T(0,40,124,txt,C.red))};
const note=(x,y,s,a)=>G(x,y,a,s,ln('M0 0V-52L30 -60V-8',C.ink,7)+ov(-9,2,13,10,C.ink,0)+ov(21,-6,13,10,C.ink,0));
const vole=(f,x,y,vx,b)=>f<0||f>1.5?'':G(x+vx*f,y-820*f+900*f*f,f*400*Math.sign(vx),1,b); // vêtement qui s'envole
const TSHIRT=c=>el('M-44 -36L-20 -46Q0 -34 20 -46L44 -36L66 0L42 14L36 4V52H-36V4L-42 14L-66 0Z',c);
const FUTAL=c=>el('M-46 -50H46L58 60H12L0 -6L-12 60H-58Z',c);
const SHOE=el('M-15 -4C-17 -30 12 -32 16 -22C38 -24 48 -4 40 0L-10 0Q-15 0 -15 -4Z',C.ink)+ln('M8 -18Q16 -16 20 -11',C.cream,3);
// soda (paille) et verre d'eau
const verre=(x,y,a,s,f,paille)=>G(x,y,a,s,(paille?ln('M4 -10L16 -70L36 -78',C.ink,13)+ln('M4 -10L16 -70L36 -78',C.red,6):'')+el('M-24 -40H24L18 36Q0 40 -18 36Z',C.white,5)+`<path d="M-20.500 -20H20.500L16.500 32Q0 36 -16.500 32Z" fill="${f}"/>`+(paille?[[-8,4],[6,16],[-3,24],[9,-6]].map(([a,b])=>`<circle cx="${a}" cy="${b}" r="3" fill="${C.white}"/>`).join(''):'')+ln('M-24 -40H24L18 36Q0 40 -18 36Z',C.ink,5));
const soda=(x,y,a=0,s=1)=>verre(x,y,a,s,C.red,1),eau=(x,y,a=0,s=1)=>verre(x,y,a,s,'#c9d3cc',0);
const leve=(t,f)=>({L:hips.L,R:{h:[104,-262+8*Math.sin(t*8)],k:[118,-170],a:0,t:'fist'},front:f(110,-292+8*Math.sin(t*8))});
const ballon=(x,y,t)=>ln(`M${x} ${y}Q${x+14} ${y-80} ${x+10*Math.sin(t*2)} ${y-150}`,C.ink,4)+ov(x+10*Math.sin(t*2),y-190,34,42,C.red);
const nounours=(x,y,s=1)=>G(x,y,0,s,ci(-16,-58,9,C.wood)+ci(16,-58,9,C.wood)+ov(0,-10,24,28,C.wood)+ci(0,-42,23,C.wood)+ci(-8,-46,1.5,C.ink,3)+ci(8,-46,1.5,C.ink,3)+ov(0,-36,5,4,C.ink,0));
const rayons=(x,y,t,k,f=C.must)=>k<=0?'':`<g transform="translate(${x} ${y}) rotate(${t*14})" opacity="${.75*k}">${[0,1,2,3,4,5,6,7,8,9].map(i=>`<path transform="rotate(${i*36})" d="M0 0L-70 -900H70Z" fill="${f}"/>`).join('')}</g>`;
const confetti=(t,n=34)=>{let s='';for(let i=0;i<n;i++){const p=(t*.32+i*.137)%1,x=(i*211)%1300+70+30*Math.sin(t*3+i);s+=`<rect x="-9" y="-6" width="18" height="12" fill="${[C.red,C.must,C.white][i%3]}" stroke="${C.ink}" stroke-width="3" transform="translate(${x} ${-30+p*900}) rotate(${t*200+i*40})"/>`}return s};

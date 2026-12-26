// Moteur de l'éditeur visuel : dessine une règle décrite par des données (« scene » dans regle.json), sans code.
// scene = { lumiere, fin:[x,y], public:[{t,n}], elements:[{type,quoi,de,a,entree,sortie,devant,texte,look,assis,etapes:[{t,x,y,s,r,m,geste,visage,tient,mains,trajet,allure}]}] }
// Un moment s'écrit [phrase, 0 à 1 dans la phrase, secondes en plus] : il suit la voix quand elle change. Les noms permis sont dans scene.json (SC).
let RIDEAU=1; // l'éditeur met 0 pour voir sous le rond noir du début et de la fin
const moment=(T,r)=>Array.isArray(T)?r.dans(T[0],T[1])+(T[2]||0):null;
const xml=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const dansLa=(l,k,d)=>Object.hasOwn(l,k)?l[k]:l[d];
const debutElement=(o,r)=>moment(o.de,r)??-1,finElement=(o,r)=>moment(o.a,r)??1e9;
// étapes dans l'ordre du temps ; la première vaut depuis toujours
const chrono=(l,r)=>l.map((x,i)=>({x,i,t:moment(x.t,r)??-1e3})).sort((a,b)=>a.t-b.t||a.i-b.i);
// ---------- poses
const DEBOUT={L:{h:[-68,-98],k:[-90,-150],a:175,t:'flat'},R:{h:[68,-98],k:[90,-150],a:-175,t:'flat'}};
const LEVES={L:{h:[-104,-262],k:[-110,-180],a:-15,t:'open'},R:{h:[104,-262],k:[110,-180],a:15,t:'open'}};
function enLAir(t,per,h,n,f){let s='';const hold=.9/n;for(let i=0;i<n;i++){let p=((t/per+i/n)%1)*2,d=p<1?-1:1;p%=1;let x,y;if(p<hold){const q=p/hold;x=d*mix(122,72,q);y=-174+16*Math.sin(q*Math.PI)}else{const q=(p-hold)/(1-hold);x=mix(d*72,-d*122,q);y=-174-h*4*q*(1-q)}s+=f(x,y,i,t*400+i*120)}return s}
const anneau=(x,y,a,s=1)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${s} ${s*.8})"><circle r="32" fill="none" stroke="${C.ink}" stroke-width="19"/><circle r="32" fill="none" stroke="${C.must}" stroke-width="9"/></g>`;
const mains=m=>{const b=(c,d)=>{const[x,y]=c,mx=(x+d*40)/2,my=(y-188)/2,L=Math.hypot(x-d*40,y+188)||1,p=d*Math.max(18,70-L*.3)*(y>-188?1:.8),k=[mx+p,my+Math.abs(p)*.35];return{h:[x,y],k,a:Math.atan2(x-k[0],k[1]-y)*180/Math.PI,t:'open'}};return{L:b(m?.[0]||[-104,-200],-1),R:b(m?.[1]||[104,-200],1)}};
const applaudir=t=>{const m=10+26*Math.abs(Math.sin(t*12));return{L:{h:[-m,-175],k:[-105,-130],a:20,t:'flat'},R:{h:[m,-175],k:[105,-130],a:-20,t:'flat'}}};
// t : temps du film, f : temps depuis le début de l'étape
const POSES={
 debout:()=>DEBOUT,hanches:()=>hips,presente:t=>present(Math.sin(t*4.2)),libre:(t,f,x)=>mains(x.mains),
 montre:t=>({L:{h:[-122-5*Math.sin(t*6),-196],k:[-90,-140],a:-80,t:'point'},R:hips.R}),
 'leve-doigt':t=>({L:{h:[-96,-268+8*Math.sin(t*4.2)],k:[-116,-180],a:-4,t:'point'},R:hips.R}),
 salue:t=>({L:{h:[-104,-262],k:[-118,-180],a:-15+22*Math.sin(t*9),t:'open'},R:hips.R}),
 bras:t=>({...LEVES,drop:4+4*Math.sin(t*9)}),applaudit:applaudir,
 jongle3:t=>cascade(t),jongle5:t=>cascade(t,1.9,360,5),jongle7:t=>cascade(t,2.3,470,7),
 massues:t=>({...cascade(t,1.7,290,3),top:enLAir(t,1.7,290,3,(x,y,i,a)=>club(x,y,a,[C.red,C.must,C.teal][i],.85))}),
 anneaux:t=>({...cascade(t,1.7,320,3),top:enLAir(t,1.7,320,3,(x,y,i)=>anneau(x,y,20*Math.sin(t*3+i)))}),
 'une-balle':t=>{const q=(t*.8)%2,d=q<1?1:-1,u=q%1,x=d*mix(-104,104,u);return{L:{h:[-104,-150],k:[-94,-130],a:-8,t:'open'},R:{h:[104,-150],k:[94,-130],a:8,t:'open'},top:ball(x,-174-260*4*u*(1-u),18,C.red),headTilt:x/22}},
 rate:(t,f)=>({...oops(t),tombe:f}),
 essaie:(t,f)=>{const q=f%1.8;return q<1?cascade(t,1.1):{...oops(t),tombe:q-1}},
 biere:t=>cheer(t),soda:t=>leve(t,(x,y)=>soda(x,y,6,1.1)),eau:t=>leve(t,(x,y)=>eau(x,y,4,1.1)),
 boit:t=>({L:hips.L,R:{h:[62,-214],k:[122,-150],a:-20,t:'fist'},front:beer(46,-236+3*Math.sin(t*9),-48,.95),headTilt:-6}),
 micro:t=>({L:{h:[-108,-170+12*Math.sin(t*4)],k:[-96,-130],a:-50,t:'open'},...hold}),
 reverence:(t,f)=>{const u=ease((f-.15)/.35)*(1-ease((f-1.1)/.35));return{tilt:42*u,lean:-16*u,L:{h:[-100,-130],k:[-96,-180],a:-30,t:'open'},R:{h:[mix(90,-6,u),mix(-120,-130,u)],k:[96,-140],a:mix(30,-80,u),t:'flat'}}},
 danse:t=>{const b=Math.sin(t*7);return{L:{h:[-104,-190-70*b],k:[-112,-160-20*b],a:-15,t:'fist'},R:{h:[104,-190+70*b],k:[112,-160+20*b],a:15,t:'fist'},tilt:7*b,headTilt:-8*b,drop:7*Math.abs(Math.cos(t*7))}},
 saute:t=>({...LEVES,saut:60*Math.abs(Math.sin(t*6))}),marche:t=>walk(t),
 hausse:t=>{const u=8*Math.max(0,Math.sin(t*4));return{L:{h:[-112,-186-u],k:[-100,-130],a:-50,t:'open'},R:{h:[112,-186-u],k:[100,-130],a:50,t:'open'},headTilt:7}},
 penaud:()=>({headTilt:6,drop:6,L:{h:[-58,-96],k:[-78,-150],a:175,t:'flat'},R:{h:[58,-96],k:[78,-150],a:-175,t:'flat'}}),
 crie:t=>({L:{h:[-58,-236],k:[-120,-190],a:25,t:'flat'},R:{h:[58,-236],k:[120,-190],a:-25,t:'flat'},tilt:3*Math.sin(t*14)}),
 yeux:()=>({L:{h:[-27,-272],k:[-118,-200],a:35,t:'flat'},R:{h:[27,-272],k:[118,-200],a:-35,t:'flat'}})
};
// passe d'une pose à l'autre en un quart de seconde, au lieu de sauter
const angle=(a,b,u)=>a+(((b-a+540)%360+360)%360-180)*u,vec=(a,b,u)=>[mix(a[0],b[0],u),mix(a[1],b[1],u)];
function fusion(A,B,u){if(u>=1)return B;const m=(a,b)=>({h:vec(a.h,b.h,u),k:vec(a.k,b.k,u),a:angle(a.a,b.a,u),t:u<.5?a.t:b.t}),o={...B,L:m(A.L,B.L),R:m(A.R,B.R)};
 for(const k of['drop','lean','tilt','headTilt','saut'])o[k]=mix(A[k]||0,B[k]||0,u);if(u<.5){o.front=A.front;o.top=A.top}o.front??='';o.top??='';return o}
// ---------- personnages
const QUI={host:{...host},lea,tom,zoe,max};
const teinte=(c,d)=>SC.couleurs.includes(c)?C[c]:C[d];
function allureDe(o){if(o.quoi!='compose')return dansLa(QUI,o.quoi,'host');const l=o.look||{},[skin,nose]=dansLa(SC.peaux,l.peau,'clair');
 return{hair:Object.hasOwn(SC.coiffures,l.coiffure)?l.coiffure:'bob',hairc:teinte(l.cheveux,'ink'),skin,nose,glove:skin,shirt:teinte(l.haut,'teal'),pants:teinte(l.bas,'dteal'),mous:!!l.moustache,specs:l.lunettes?1:0,beard:l.barbe?.35:0,stripes:!!l.rayures,sus:l.bretelles?C.must:null,bow:l.noeud?C.must:null}}
const visage=(v,parle)=>v=='parle'||!Object.hasOwn(SC.visages,v)?parle:v;
const DANS={rien:()=>'',balle:(x,y)=>ball(x,y-24,18),massue:(x,y)=>club(x,y-48,0,C.red,1),biere:(x,y)=>beer(x+4,y-22,6,1.05),soda:(x,y)=>soda(x,y-26,6,1.05),eau:(x,y)=>eau(x,y-26,4,1.05),micro:(x,y)=>mic(x-6,y-22,-12),ballon:(x,y,t)=>ballon(x,y,t),nounours:(x,y)=>nounours(x,y+8,.9),telephone:(x,y)=>G(x,y-34,6,.62,OBJETS.telephone())};
function perso(o,e,t,c){
 const pose=x=>{const f=t-x.t;return dansLa(POSES,x.x.geste,'debout')(t,f<0||f>900?t:f,x.x)};
 let p=pose(e.cur);if(e.prec&&t-e.cur.t<.25)p=fusion(pose(e.prec),p,ease((t-e.cur.t)/.25));p={...p};
 let flip=!!e.m,y=e.y-(p.saut||0)*e.s;
 if(e.va&&e.allure=='marche'){const w=walk(t),libre=['debout','hanches','marche','penaud','presente'].includes(e.cur.x.geste);p={...p,fL:w.fL,fR:w.fR,dirL:1,dirR:1,drop:w.drop,...(libre?{L:w.L,R:w.R,front:'',top:''}:{})};flip=e.va<0}
 if(e.va&&e.allure=='pirouette')p.tilt=(p.tilt||0)+360*e.u;
 const tient=e.cur.x.tient,main=tient&&tient!='rien'?dansLa(DANS,tient,'rien')(p.R.h[0],p.R.h[1],t):'';
 if(main){p.R={...p.R,t:'fist'};p.front=(p.front||'')+main}
 const{tombe,saut,...q}=p;
 return guy({...allureDe(o),...q,x:e.x,y,s:e.s,flip,e:visage(e.cur.x.visage,c.parle),shadow:y<e.y-4||e.vole?0:1})
  +(tombe!=null?`<g transform="translate(${e.x} ${e.y-852*e.s}) scale(${e.s})">${dropped(tombe,0)}</g>`:'')}
const ASSIS={attend:()=>knees,applaudit:applaudir,bras:()=>LEVES,saute:()=>LEVES,dort:()=>knees};
function canape(o,e,t,c){const g=e.cur.x.geste,s=e.s,l=(o.assis||[]).slice(0,2),n=l.filter(q=>q&&q!='rien').length;
 const saut=g=='saute'?34*Math.abs(Math.sin(t*8)):0,dort=g=='dort';
 return sofa(e.x,e.y,s,l.map((q,i)=>!Object.hasOwn(QUI,q)?'':guy({...QUI[q],...sit,x:e.x+(n<2?0:i?82:-82)*s,y:e.y+4*s-(i&&saut?34*Math.abs(Math.sin(t*8+1)):saut),s:.88*s,...dansLa(ASSIS,g,'attend')(t+i*.3),e:dort?'closed':visage(e.cur.x.visage,c.parle),headTilt:dort?(i?-1:1)*(13+3*Math.sin(t*2)):3*Math.sin(t*3+i*2)})).join(''))}
// ---------- objets : centrés sur 0,0
const OBJETS={
 biere:()=>beer(0,8,0,2),soda:()=>soda(0,16,0,2),eau:()=>eau(0,4,0,2),caisse:()=>crate(0,64),balle:()=>ball(0,0,44),massue:()=>club(0,0,0,C.red,1.6),anneau:()=>anneau(0,0,0,1.8),
 diabolo:()=>G(0,0,-14,1,el('M-10 -9C-34 -14 -58 -34 -66 -66Q-92 0 -66 66C-58 34 -34 14 -10 9Z',C.red,7)+el('M10 -9C34 -14 58 -34 66 -66Q92 0 66 66C58 34 34 14 10 9Z',C.must,7)+el('M-12 -11H12V11H-12Z',C.white,6)),
 micro:()=>G(0,-8,0,2,mic(0,0)),
 telephone:()=>el('M-42 -82H42Q54 -82 54 -70V70Q54 82 42 82H-42Q-54 82 -54 70V-70Q-54 -82 -42 -82Z',C.dteal,8)+el('M-40 -58H40V54H-40Z',C.white,5)+ci(0,68,5,C.white,0),
 appareil:()=>el('M-90 -44H-46L-34 -68H34L46 -44H90V60H-90Z',C.dteal,8)+ci(0,8,40,C.white,8)+ci(0,8,20,C.ink,0)+el('M52 -32H76V-16H52Z',C.must,4),
 horloge:t=>ci(0,0,84,C.white,9)+[0,1,2,3].map(i=>ln('M0 -72V-58',C.ink,7,`transform="rotate(${i*90})"`)).join('')+ln('M0 0V-56',C.ink,8,`transform="rotate(${t*300})"`)+ln('M0 0V-36',C.red,11,`transform="rotate(${t*25+40})"`)+ci(0,0,8,C.ink,0),
 cadeau:()=>G(0,68,0,.62,el('M-105 10V-170H105V10Z',C.must,10)+el('M-18 10V-170H18V10Z',C.red,8)+el('M-122 -170V-222H122V-170Z',C.must,10)+el('M-18 -170V-222H18V-170Z',C.red,8)+el('M0 -224C-30 -290 -96 -280 -84 -240Q-60 -218 0 -224C30 -290 96 -280 84 -240Q60 -218 0 -224Z',C.red,9)),
 ballon:t=>ballon(0,110,t),nounours:()=>nounours(0,46,1.9),tshirt:()=>G(0,0,0,1.6,TSHIRT(C.red)),pantalon:()=>G(0,0,0,1.5,FUTAL(C.dteal)),chaussures:()=>G(-62,24,0,2,SHOE)+G(40,24,0,2,SHOE),
 lunettes:()=>`<g transform="translate(0 24) scale(1.8)">${SPECS}</g>`,etoile:()=>star(0,0,2.6),
 coeur:()=>el('M0 62C-104 -14 -54 -84 0 -34C54 -84 104 -14 0 62Z',C.red,8),fleche:()=>el('M-90 -22H20V-58L96 0L20 58V22H-90Z',C.red,8),
 cadenas:()=>G(0,-8,0,.6,ln('M-78 -60V-130C-78 -240 78 -240 78 -130V-60',C.ink,52)+ln('M-78 -60V-130C-78 -240 78 -240 78 -130V-60',C.teal,36)+el('M-150 -84H150Q164 -84 164 -70V120Q164 160 124 160H-124Q-164 160 -164 120V-70Q-164 -84 -150 -84Z',C.must,10)+ci(0,20,24,C.ink,0)+ln('M0 24V84',C.ink,20)),
 poids:()=>G(0,84,0,1,ln('M-24 -140Q-24 -176 0 -176Q24 -176 24 -140',C.ink,14)+el('M-62 -140H62L92 0H-92Z',C.dteal,7)+T(0,-46,46,'100 KG',C.white)),
 interdit:(t,o)=>no(0,0,1,o.dans&&o.dans!='interdit'&&Object.hasOwn(SC.objets,o.dans)?G(0,0,6,.95,OBJETS[o.dans](t,{})):'')
};
// ---------- textes : la taille s'adapte à la longueur
const coupeMots=(s,n)=>{const l=[''];for(const m of s.split(/\s+/)){const x=l[l.length-1];if(x&&(x+' '+m).length>n)l.push(m);else l[l.length-1]=x?x+' '+m:m}return l};
const texteDe=o=>{const x=o.texte||{};return LG=='en'?x.en||tr(x.fr||''):x.fr||''};
const ecrit=(x,y,s,t,f,c='l',x2='')=>`<text x="${x}" y="${y}" font-size="${s}" fill="${f}" text-anchor="middle" class="${c}" ${x2}>${xml(t)}</text>`;
const cadreTexte=(o,queue)=>{const l=coupeMots(texteDe(o),18),n=Math.max(4,...l.map(x=>x.length)),s=n<8?88:n<13?70:56,w=n*s*.27+46,h=l.length*s*.56+30,f=teinte(o.couleur,'ink');
 return(queue?el(`M${-w} ${-h}H${w}V${h}H${-w*.25}L${-w*.62} ${h+66}L${-w*.6} ${h}H${-w}Z`,C.white,7,'stroke-linejoin="round"'):el(`M${-w} ${-h}H${w}V${h}H${-w}Z`,C.white,7))+l.map((x,i)=>ecrit(0,(i-(l.length-1)/2)*s*1.08+s*.35,s,x,f)).join('')};
const TEXTES_DESSINES={
 explosion:o=>{const l=coupeMots(texteDe(o),texteDe(o).length>14?12:14),n=Math.max(3,...l.map(x=>x.length)),s=Math.min(128,760/n,170/l.length),b=burst(0,0,0,1,'').replace(/<text[^]*?<\/text>/,'');return b+l.map((x,i)=>ecrit(3,(i-(l.length-1)/2)*s+s*.33,s,x,teinte(o.couleur,'red'),'l',out(10))).join('')},
 tampon:o=>{const x=texteDe(o),s=x.length>16?80:124,w=x.length*s*.55+60,c=teinte(o.couleur,'red');return`<rect x="${-w/2}" y="${-s*.8}" width="${w}" height="${s*1.55}" rx="22" fill="${C.white}" stroke="${c}" stroke-width="16"/>`+ecrit(0,s*.33,s,x,c)},
 pancarte:o=>cadreTexte(o,0),bulle:o=>cadreTexte(o,1),
 titre:o=>{const l=coupeMots(texteDe(o),20),n=Math.max(...l.map(x=>x.length)),s=Math.min(130,2100/n);return l.map((x,i)=>{const y=(i-(l.length-1)/2)*s*1.05+s*.33;return ecrit(5,y+6,s,x,C.ink,'s')+ecrit(0,y,s,x,teinte(o.couleur,'white'),'s',out())}).join('')},
 simple:o=>{const l=coupeMots(texteDe(o),24);return l.map((x,i)=>ecrit(0,(i-(l.length-1)/2)*84+28,80,x,teinte(o.couleur,'ink'))).join('')}
};
// ---------- effets : f = temps depuis l'apparition
const EFFETS={
 etoiles:(t,f)=>stars(f%1.4,0,40,230),confettis:t=>confetti(t),rayons:(t,f,o,e)=>`<g transform="translate(${-e.x} ${-e.y})"><clipPath id="mur${++uidScene}"><path d="M-10 -10H1450V768H-10Z"/></clipPath><g clip-path="url(#mur${uidScene})">${rayons(e.x,e.y,t,1)}</g></g>`,
 notes:t=>[0,1,2,3].map(i=>{const q=(t*.7+i/4)%1;return note((i%2?1:-1)*(40+q*90),110-q*230,1.5*Math.sin(q*Math.PI),15*Math.sin(t*5+i))}).join(''),
 zzz:t=>[0,1,2].map(i=>{const q=(t*.6+i/3)%1;return T(-25+q*60,60-q*150,40+q*50,'Z',C.ink,'l',`opacity="${Math.sin(q*Math.PI).toFixed(2)}"`)}).join(''),
 gouttes:t=>[0,1,2].map(i=>{const q=(t*1.4+i/3)%1;return G(-40+i*40,-50+q*110,0,(1-q)*1.3,el('M0 -22C14 0 14 14 0 16C-14 14 -14 0 0 -22Z','#c9d3cc',5))}).join(''),
 nuit:(t,f,o,e)=>`<g transform="translate(${-e.x} ${-e.y})"><path d="M-10 -10H1450V770H-10Z" fill="${C.ink}" opacity=".45"/>${el('M500 170A95 95 0 1 0 600 330A110 110 0 0 1 500 170Z',C.must,6)}${[[300,260],[720,190],[820,330],[380,400],[1050,240]].map(([x,y],i)=>star(x,y,.7+.2*Math.sin(t*5+i),0,C.white)).join('')}</g>`,
 secousse:()=>''
};let uidScene=0;
const BOUGE={fixe:()=>[0,0,0,1],balance:t=>[0,0,8*Math.sin(t*4),1],flotte:t=>[0,14*Math.sin(t*3),3*Math.sin(t*2),1],saute:t=>[0,-60*Math.abs(Math.sin(t*5)),0,1],tourne:t=>[0,0,t*150,1],tremble:t=>[5*Math.sin(t*50),4*Math.cos(t*43),2*Math.sin(t*37),1],bat:t=>[0,0,0,1+.09*Math.sin(t*8)]};
// ---------- un élément à l'instant t : sa place, sa taille, son étape
function etat(o,t,r){const E=chrono(o.etapes,r);let i=E.findLastIndex(x=>x.t<=t);if(i<0)i=0;const cur=E[i],prec=E[i-1],x=cur.x,P=prec?.x,d=P?Math.min(x.trajet??.6,E[i+1]?Math.max(.01,E[i+1].t-cur.t):99):0,u=P&&d>0?cl((t-cur.t)/d):1,k=ease(u),v=(n,z)=>P?mix(P[n]??z,x[n]??z,k):x[n]??z;
 const e={cur,prec,i:cur.i,u,x:v('x',720),y:v('y',852),s:v('s',1),r:v('r',0),m:u<.5&&P?P.m:x.m,allure:x.allure||'marche',va:P&&u<1&&Math.hypot(x.x-P.x,x.y-P.y)>24?(x.x<P.x?-1:1):0,arrive:cur.t+d};
 if(e.va&&['saut','pirouette'].includes(e.allure)){e.y-=(120+Math.abs(x.x-P.x)*.35)*4*u*(1-u);e.vole=1}return e}
const DUREES={rien:0,surgit:.25,fondu:.35,gauche:.8,droite:.8,haut:.4,bas:.4};
function element(o,t,r,c,i,arriere){
 const de=debutElement(o,r),a=finElement(o,r);if(t<de||t>=a||o.quoi=='secousse')return'';
 const e=etat(o,t,r);let k=1,op=1;const pers=o.type=='perso',bord=pers||o.type=='canape'?190*e.s:260*e.s;
 const passe=(p,u,sortie)=>{ // u : 0 dehors, 1 en place
  if(p=='surgit')k=sortie?ease(u):back(u);else if(p=='fondu')op=u;else if(p=='haut'){e.y=mix(-320,e.y,sortie?ease(u):u*u);e.vole=1}else if(p=='bas')e.y+=(1-(sortie?ease(u):Math.min(1.04,back(u))))*760;
  else if(p=='gauche'||p=='droite'){const g=p=='gauche';e.x=mix(g?-bord:W+bord,e.x,pers?u:ease(u));if(pers){e.allure='marche';e.va=g!=sortie?1:-1}}};
 const dE=DUREES[o.entree]||0,dS=DUREES[o.sortie]||0;
 if(o.de&&dE&&t<de+dE)passe(o.entree,cl((t-de)/dE),false);if(o.a&&dS&&t>a-dS)passe(o.sortie,cl((a-t)/dS),true);
 let s;if(pers)s=perso(o,e,t,c);else if(o.type=='canape')s=canape(o,e,t,c);else{
  const[x,y,ro,z]=o.type=='effet'?[0,0,0,1]:dansLa(BOUGE,e.cur.x.geste,'fixe')(t),plein=['confettis','rayons','nuit'].includes(o.quoi),ph=o.quoi=='confettis'?[0,0]:[e.x+x,e.y+y];
  s=G(...ph,plein?0:e.r+ro,plein?1:`${(e.m&&o.type!='texte'?-1:1)*e.s*z} ${e.s*z}`,o.type=='objet'?dansLa(OBJETS,o.quoi,'balle')(t,o,arriere):o.type=='texte'?dansLa(TEXTES_DESSINES,o.quoi,'simple')(o):dansLa(EFFETS,o.quoi,'etoiles')(t,Math.max(0,t-Math.max(0,de)),o,e))}
 if(pers&&e.r)s=`<g transform="rotate(${e.r} ${e.x} ${e.y-180*e.s})">${s}</g>`;
 if(k!=1)s=k<=0?'':`<g transform="translate(${e.x} ${e.y}) scale(${k}) translate(${-e.x} ${-e.y})">${s}</g>`;
 if(arriere)return`<g pointer-events="none"${op<1?` opacity="${op.toFixed(2)}"`:''}>${s}</g>`;
 return`<g data-el="${i}"${o.type=='effet'&&['confettis','rayons','nuit'].includes(o.quoi)?' pointer-events="none"':''}${op<1?` opacity="${op.toFixed(2)}"`:''}>${s}</g>`}
// ---------- l'image entière
function dessineScene(S,t,r){
 const c={parle:r.parle(t)},els=S.elements||[],couche=d=>els.map((o,i)=>!!o.devant==d?element(o,t,r,c,i):'').join(''),cages=()=>els.map((o,i)=>o.type=='objet'&&o.quoi=='cage'?element(o,t,r,c,i,1):'').join(''),fond=s=>`<g pointer-events="none">${s}</g>`;
 const P=chrono(S.public||[],r),j=P.findLastIndex(x=>x.t<=t),n=k=>k<0?0:cl(+P[k].x.n||0),up=j<0?0:mix(n(j-1),n(j),ease((t-P[j].t)/.25));
 let s=fond(set(S.lumiere??620))+cages()+couche(false)+fond(curtain())+couche(true)+fond(crowd(t,up));
 for(const o of els)if(o.quoi=='secousse'&&o.type=='effet')s=shake(t-Math.max(0,debutElement(o,r)),s);
 const[x,y]=S.fin||[S.lumiere??620,600];return s+(RIDEAU?fond(irisIO(t,r.dur,x,y)):'')}

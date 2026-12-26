// Une entrée par séquence. e = repères sonores (audio.py), talk(t) = bouche du présentateur calée sur la voix.
const DRAW={
intro(t,{e,dur,talk}){
 const op=ease((t-2.1)/1),hx=mix(720,1070,ease((t-e.principe)/1.3)),mv=during(t,e.principe,e.principe+1.25);
 const b=Math.sin(t*4.2);let s=set(700);
 s+=sofa(270,858,.8,guy({...tom,...sit,...knees,x:208,y:862,s:.73,e:t>e.rate&&t<e.dignite?'worry':'smile',headTilt:b*4})+guy({...zoe,...sit,...knees,x:336,y:862,s:.73,e:t>e.biere&&t<e.rate?'happy':'bored',headTilt:-b*2}))+crate(1290,858,t>e.biere&&t<e.biere+1.1?1:2);
 // Léa
 const lx=mix(-120,650,cl((t-e.montez)/(e.scene+.3-e.montez))),fail=e.rate,bk=e.biere+1.1;
 if(t>e.montez){let p;
  if(t<e.scene+.3)p={...walk(t),e:'smile'};
  else if(t<e.presente+.2)p={e:'happy',L:{h:[-95,-130-10*b],k:[-85,-190],a:-20,t:'open'},R:{h:[95,-250],k:[110,-190],a:10,t:'open'}};
  else if(t<e.gagnez)p={...cascade(t),e:t>e.reussi?'happy':'smile',drop:2+2*b,tilt:b*1.5};
  else if(t<e.biere+.04)p={e:'happy',L:{h:[-60,-170],k:[-110,-140],a:20,t:'flat'},R:{h:[60,-170],k:[110,-140],a:-20,t:'flat'},headTilt:-4,drop:3*Math.abs(Math.sin(t*12))};
  else if(t<bk)p={...cheer(t,back((t-e.biere)/.25)),e:t>e.biere+.6?'wink':'happy',headTilt:-6};
  else if(t<fail)p={...cascade(t,1.3),e:'smug'};
  else if(t<e.essais)p={e:'worry',L:{h:[-104,-240],k:[-110,-170],a:-25,t:'open'},R:{h:[104,-240],k:[110,-170],a:25,t:'open'},headTilt:4*b};
  else if(t<e.dignite-.1){const k=(t-e.essais)%.5;p=k<.3?{...cascade(t,.9),e:['smile','worry','shout','sad'][Math.floor((t-e.essais)/.5)%4]}:{e:'worry',L:{h:[-104,-230],k:[-110,-170],a:-25,t:'open'},R:{h:[104,-230],k:[110,-170],a:25,t:'open'}}}
  else p={e:'sad',headTilt:6,drop:6,L:{h:[-58,-96],k:[-78,-150],a:175,t:'flat'},R:{h:[58,-96],k:[78,-150],a:-175,t:'flat'}};
  s+=guy({...lea,x:lx,y:852,s:1.05,...p});
  s+=stars(t-e.impress+.02,650,470,240)+stars(t-e.biere-.62,775,500,110);
  if(t>=fail&&t<e.essais+.1)s+=dropped(t-fail,650);
  if(t>e.dignite)s+=[[470,833,C.red],[770,838,C.white],[560,843,C.must]].map(a=>ball(a[0],a[1],18,a[2])).join('')}
 // présentateur
 const wave=t<e.principe;
 let h=wave?{L:{h:[-104,-262],k:[-118,-180],a:-15+22*Math.sin(t*9),t:'open'}}:{L:{h:[-122,-190+14*b],k:[-90,-130],a:-65+12*b,t:'open'}};
 if(t>e.encore&&t<e.dignite)h={L:{h:[-108,-160+16*Math.sin(t*7)],k:[-100,-130],a:-40,t:'flat'}};
 if(t>e.dignite)h={L:{h:[-118,-236],k:[-112,-170],a:-20,t:'point'}};
 s+=guy({...host,x:hx,y:856,s:1.02,headTilt:-3+4*Math.sin(t*3),drop:2+2*Math.sin(t*6),...(mv?walk(t):{}),...hold,...h,e:t>e.ticket?'wink':talk(t)});
 // panneaux
 if(during(t,e.essais,e.dignite)){const n=['2','3','8','27','64','148'][Math.min(5,Math.floor((t-e.essais)/.38))],k=((t-e.essais)%.38)/.38;
  s+=G(1070,290,4,back((t-e.essais)/.25),el('M-165 -90H165V90H-165Z',C.white,7)+T(0,-36,40,'ESSAI N°')+`<g transform="scale(1 ${mix(.3,1,ease(k*3))})">${T(0,66,104,n,C.red,'l',out(8))}</g>`)}
 if(t>e.dignite){const u=ease((t-e.dignite-.1)/.8);
  s+=`<g transform="translate(1080 ${mix(-330,95,u)}) rotate(2)">${el('M-185 0H185V330L154 312L123 330L92 312L62 330L31 312L0 330L-31 312L-62 330L-92 312L-123 330L-154 312L-185 330Z',C.white,6)}${T(0,68,40,'REMBOURSEMENT')}${ln('M-150 92H150',C.ink,4,'stroke-dasharray="3 13"')}${T(-72,150,36,'1 dignité')}${T(104,150,36,'0,00 €')}${ln('M-150 176H150',C.ink,4,'stroke-dasharray="3 13"')}${t>e.ticket+.1?G(0,248,-7,mix(2.2,1,ease((t-e.ticket-.1)/.12)),`<rect x="-142" y="-44" width="284" height="80" rx="12" fill="none" stroke="${C.red}" stroke-width="8"/>`+T(0,18,58,'REFUSÉ',C.red)):''}</g>`}
 s+=drapes(1-op)+curtain();
 const up=t<e.bonsoir?1:0;
 s+=title(back((t-.35)/.45)*(1-ease((t-e.bonsoir-.2)/.3)),'Renegade !',mix(470,230,op),mix(190,130,op));
 if(t<2.6)s+=`<g opacity="1">${title(back((t-1.1)/.35)*(1-ease((t-2.1)/.3)),'Les règles du jeu',650,74)}</g>`;
 s+=crowd(t,Math.max(during(t,e.public,e.gagnez+.1)?ease((t-e.public)/.25)*(1-ease((t-e.gagnez)/.1)):0,during(t,e.biere,bk)?1-ease((t-bk+.3)/.3):0,during(t,.4,e.bonsoir)?1-ease((t-e.bonsoir+.4)/.3):0));
 return s+irisIO(t,dur,1080,440)},

next(t,{e,dur,talk}){
 const hit=e.next+.42,cat=e.quitte-.1,drag=cl((t-cat-.05)/.65)**2,px=690-1000*drag,caught=t>cat;
 const hx=caught?px+100:mix(-260,790,ease((t-e.partir)/(cat-e.partir)));
 const hook=t>e.partir-.05&&t<cat+1?hose(`M-700 640H${hx-60}C${hx+100} 640 ${hx+100} 742 ${hx} 742H${hx-85}`,C.wood,17):'';
 const w=Math.sin(t*14)*3;let g;
 if(t<e.cri)g={...cascade(t),e:'smug',tilt:Math.sin(t*4)*1.5};
 else if(t<hit)g={...cascade(t),e:'worry',tilt:w*.6};
 else if(t<e.sourire)g={e:'worry',L:{h:[-104,-262+w*3],k:[-110,-170],a:-25,t:'open'},R:{h:[104,-262-w*3],k:[110,-170],a:25,t:'open'},headTilt:w,tilt:-5};
 else if(t<e.saluer)g={e:'happy',L:{h:[-90,-120],k:[-90,-180],a:-30,t:'open'},R:{h:[90,-120],k:[90,-180],a:30,t:'open'},headTilt:-5};
 else if(!caught){const u=ease((t-e.saluer)/.35)*(1-ease((t-e.salue-.1)/.3));g={e:t>e.partir?'smile':'happy',tilt:42*u,lean:-16*u,L:{h:[-100,-130],k:[-96,-180],a:-30,t:'open'},R:{h:[mix(90,-6,u),mix(-120,-130,u)],k:[96,-140],a:mix(30,-80,u),t:'flat'}}}
 else g={e:'shout',tilt:-18*ease((t-cat)/.15),lean:-14,fL:[10,-10],fR:[96,-34],kL:[20,-40],kR:[70,-20],dirL:1,L:{h:[-104,-262+w*4],k:[-110,-170],a:-25,t:'open'},R:{h:[118,-236-w*4],k:[110,-160],a:35,t:'open'}};
 let s=set(690)+hook;
 if(px>-250)s+=guy({...max,x:px,y:852,s:1.08,...g});
 {const f=t-e.sourit+.02;if(f>0&&f<.7)s+=star(716,622,1.5*Math.sin(cl(f/.7)*Math.PI),f*120,C.white)}
 if(t>=hit)s+=dropped(t-hit,690);
 if(t>e.next){const f=cl((t-e.next)/.42),q=t-hit,y=mix(-160,866,f*f),sq=q>=0&&q<.2?1-.2*Math.sin(q/.2*Math.PI):1;
  s+=`<g transform="translate(905 ${y}) scale(${2-sq} ${sq})">${q>=0?ln('M-120 6l-46 14M-90 14l-26 24M110 6l50 12M84 14l30 22',C.ink,5):''}${ln('M-24 -140Q-24 -176 0 -176Q24 -176 24 -140',C.ink,14)}${el('M-62 -140H62L92 0H-92Z',C.dteal,7)}${T(0,-46,46,'100 KG',C.white)}</g>`;
  if(q>=0&&q<.5)s+=[-1,1].map(d=>[0,1,2].map(i=>`<circle cx="${905+d*(90+q*260+i*30)}" cy="${850-i*22-q*40}" r="${(26-i*5)*(1-q*2)}" fill="${C.white}" stroke="${C.ink}" stroke-width="4"/>`).join('')).join('')}
 if(hook)s+=`<clipPath id="hk"><rect x="-300" y="691" width="1700" height="200"/></clipPath><g clip-path="url(#hk)">${caught?hook:''}</g>`;
 const jump=t<.75&&t>.45?-60*Math.sin((t-.45)/.3*Math.PI):0,b=Math.sin(t*4.2);
 const h=t<e.crie?{e:talk(t),headTilt:-4,L:{h:[-96,-268+8*b],k:[-116,-180],a:-4,t:'point'},R:hips.R}
  :t<e.cri?{e:talk(t),headTilt:-4,L:{h:[-116,-150+10*b],k:[-96,-130],a:-150,t:'point'},R:hips.R}
  :t<e.termine?{e:'shout',headTilt:-5+w,L:{h:[-122,-190],k:[-90,-140],a:-80,t:'point'},R:hips.R}
  :t<e.mechant?{e:talk(t),headTilt:-5,L:{h:[-122,-190+12*b],k:[-90,-140],a:-80,t:'open'},R:hips.R}
  :{e:t>e.definitif+.15?'wink':talk(t),headTilt:5*b,L:{h:[-112,-190],k:[-100,-130],a:-50,t:'open'},R:{h:[112,-190],k:[100,-130],a:50,t:'open'}};
 s+=guy({...host,x:1170,y:856+jump,s:1.05,...h})+curtain();
 s+=burst(700,270,5+w*.5,.95*back((t-e.cri)/.2)*(1-ease((t-e.termine-.1)/.2)),'NEXT !');
 s+=crowd(t,ease((t-e.crie)/.3)*(1-ease((t-e.termine-.4)/.4))*(t<e.cri?.6:1));
 const st=e.definitif+.17;if(t>st-.12)s+=G(610,430,-9,mix(2.6,1,ease((t-st+.12)/.12)),`<rect x="-350" y="-105" width="700" height="200" rx="22" fill="${C.white}" stroke="${C.red}" stroke-width="16"/><rect x="-328" y="-83" width="656" height="156" rx="12" fill="none" stroke="${C.red}" stroke-width="5"/>`+T(0,42,132,'DÉFINITIF',C.red));
 return shake(t-hit,shake(t-st,s))+irisIO(t,dur,1170,560)},

photo(t,{e,dur,talk}){
 const b=Math.sin(t*4.2),shut=ease((t-e.passe-.45)/.75),fly=t-e.video-.12;let s=set(690);
 s+=guy({...tom,nude:1,x:690,y:852,s:1.05,...cascade(t),e:t>e.photo?'worry':'happy',tilt:b*2});
 s+=guy({...host,x:1150,y:856,s:1.03,e:t>e.photo&&t<e.passe?'shout':talk(t),headTilt:-4+3*b,L:{h:[-116,-150+10*b],k:[-96,-130],a:t>e.photo?-140:-70,t:'point'},R:hips.R});
 // téléphones levés dans le public
 const rise=ease((t-.5)/.6);let ph='';
 [[430,-8],[905,7]].forEach(([x,a],i)=>{const y=mix(1150,800,rise),fy=fly>0?fly:0;
  ph+=ln(`M${x-10} 1100Q${x-30} ${y+140} ${x} ${y+52-(fly>0?10:0)}`,C.ink,26)+`<circle cx="${x}" cy="${y+52}" r="22" fill="${C.ink}"/>`;
  ph+=G(x+(i?1:-1)*fy*520,y-900*fy+1500*fy*fy,a+fy*900*(i?1:-1),1,`<rect x="-52" y="-86" width="104" height="160" rx="14" fill="${C.dteal}" stroke="${C.ink}" stroke-width="6"/><rect x="-40" y="-68" width="80" height="118" fill="${C.cream}"/><g transform="translate(0 44) scale(.27)">${guy({...tom,nude:1,...cascade(t),e:'worry',shadow:0})}</g>`)});
 // l'affichette remplace l'appareil
 const cam=el('M-78 -38H-40L-24 -60H24L40 -38H78V54H-78Z',C.dteal,6)+ci(0,8,32,C.cream,6)+ci(0,8,14,C.ink,0)+`<rect x="50" y="-26" width="16" height="12" fill="${C.must}"/>`;
 const film=el('M-80 -20H34V54H-80Z',C.dteal,6)+el('M34 4L82 -18V52L34 30Z',C.dteal,6)+ci(-50,-46,27,C.cream,6)+ci(6,-50,31,C.cream,6)+ci(-50,-46,6,C.ink,0)+ci(6,-50,6,C.ink,0);
 s+=no(400,300,back((t-e.photo)/.2),cam)+no(1010,285,back((t-e.video)/.2),film);
 s+=curtain()+(shut<1?crowd(t,0,ph):'');
 if(shut>0){s+=drapes(shut)+curtain()+crowd(t,0);
  const hu=back((t-e.reste+.15)/.3);if(hu>0)s+=`<g transform="translate(0 ${(1-hu)*430})">`+guy({...host,x:360,y:890,s:1.12,e:t>e.cadenas+.15?'wink':talk(t),headTilt:4,L:hips.L,R:{h:[34,-206],k:[122,-140],a:-8,t:'point'}})+'</g>'+crowd(t,0);
  const lk=t-e.cadenas-.05,dy=mix(-520,0,ease((t-e.reste-.15)/.5));if(t>e.reste+.1)s+=ln(`M200 ${dy+330}Q500 ${dy+470} 800 ${dy+400}T1300 ${dy+330}`,C.ink,30,'stroke-dasharray="26 34"')+G(850,470+dy,3*Math.sin(t*5)*(lk<0),1,`<g transform="translate(0 ${lk>.13?0:-46})">${ln('M-78 -60V-130C-78 -240 78 -240 78 -130V-60',C.ink,52)}${ln('M-78 -60V-130C-78 -240 78 -240 78 -130V-60',C.teal,36)}</g>`+el('M-150 -84H150Q164 -84 164 -70V120Q164 160 124 160H-124Q-164 160 -164 120V-70Q-164 -84 -150 -84Z',C.must,8)+T(0,68,104,'CHUT !',C.ink));
  s=shake(lk-.2,s)}
 const fl=Math.max(0,1-Math.max(0,t-e.photo)/.3)*(t>=e.photo),f2=Math.max(0,1-Math.max(0,t-e.video)/.3)*(t>=e.video);
 if(fl+f2>0)s+=`<rect width="${W}" height="${H}" fill="${C.white}" opacity="${(fl+f2)*.8}"/>`;
 return s+irisIO(t,dur,360,620)},

fin(t,{e,dur,talk}){
 const b=Math.sin(t*4.2),land=e.canape+.03,q=t-land,sq=q>=0&&q<.6?-.13*Math.exp(-6*q)*Math.cos(q*22):0,party=t>e.fin-.05,rid=e.ridicule+.03,rf=t-rid;
 const jx=(x0,x1,d)=>{const u=cl((t-(land-.95+d))/(.95-d));return[mix(x0,x1,u),862-(u<1?430*u*(1-u)*2:0)+(u>=1?-20*Math.max(0,Math.sin(q*13))*Math.exp(-5*Math.max(0,q)):0),u]};
 let mid='';for(const[c,x0,x1,d]of[[tom,-150,300,0],[zoe,-330,440,0]]){const[x,y,u]=jx(x0,x1,d);if(t<land-.95)continue;
  const arms=party?cheer(t+x):u<1?{L:{h:[-100,-260],k:[-112,-170],a:-25,t:'open'},R:{h:[100,-260],k:[112,-170],a:25,t:'open'}}:rf>0&&rf<1?{L:knees.L,R:{h:[88,-216],k:[128,-140],a:-60,t:'point'}}:knees;
  mid+=guy({...c,...(u<1?{fL:[-30,-10],fR:[44,-26],shadow:0}:sit),...arms,x,y,s:.86,e:u<1?'happy':rf>0||party?'happy':'smile',headTilt:b*4,tilt:u<1?8:0})}
 let s=set(960)+`<g transform="translate(0 ${858*-sq}) scale(1 ${1+sq})">${sofa(370,858,.98,mid)}</g>`;
 s+=q>0?stars(q,370,600,200):'';
 // présentateur
 const nu=rf>0?{nude:1,sus:null}:{};let h;
 if(t<e.surtout)h={e:talk(t),...hold,L:{h:[-124,-180+12*b],k:[-94,-130],a:-75,t:'open'},headTilt:-5};
 else if(rf<0)h={e:talk(t),...hold,L:{h:[-96,-268+8*b],k:[-116,-180],a:-4,t:'point'},headTilt:4*b};
 else if(t<e.nous)h={e:'worry',L:{h:[-22,-160],k:[-112,-110],a:70,t:'flat'},R:{h:[24,-104],k:[112,-104],a:-70,t:'flat'},fL:[-16,0],fR:[16,0],kL:[-4,-40],kR:[4,-40],headTilt:5+3*Math.sin(t*20)};
 else if(!party)h={e:talk(t),...hold,front:mic(42,-186,-14),L:hips.L,headTilt:4*b};
 else h={...cascade(t,1.2,270),e:'happy',drop:3+3*Math.sin(t*8),tilt:2*b};
 s+=guy({...host,...nu,...h,x:960,y:856,s:1.1});
 if(party)s+=guy({...lea,x:mix(1600,1230,ease((t-e.fin)/.5)),y:856,s:.98,...cheer(t+1),e:'happy',drop:3+3*Math.sin(t*8+1),headTilt:-4});
 if(rf>0&&rf<1.2){const y=700-900*rf+900*rf*rf,x=960+260*rf;s+=G(x,y,rf*420,1,el('M-46 -50H46L58 60H12L0 -6L-12 60H-58Z',C.dteal)+ln('M-24 -50V-84M24 -50V-84',C.must,8))+G(960-300*rf,y-80,-rf*380,1,el('M-44 -36L-20 -46Q0 -34 20 -46L44 -36L66 0L42 14L36 4V52H-36V4L-42 14L-66 0Z',C.white)+ln('M-34 6H34M-34 28H34',C.red,10))+(rf<.8?burst(960,330,rf*20,.6*back(rf/.12),'OUPS'):'')}
 if(party)for(let i=0;i<34;i++){const p=(t*.32+i*.137)%1,x=(i*211)%1300+70+30*Math.sin(t*3+i);s+=`<rect x="-9" y="-6" width="18" height="12" fill="${[C.red,C.must,C.white][i%3]}" stroke="${C.ink}" stroke-width="3" transform="translate(${x} ${-30+p*900}) rotate(${t*200+i*40})"/>`}
 const cd=ease((t-(dur-2.6))/.9);
 s+=drapes(cd)+curtain()+title(back((t-e.fin-.15)/.4),'Bonne Renegade !',mix(230,480,cd),mix(112,122,cd));
 return s+crowd(t,party?1:0)+(t>dur-.8||t<.5?irisIO(t,dur,720,480,.45,.55):'')},

canape(t,{e,dur,talk}){
 const b=Math.sin(t*4.2),at=(k,f)=>mix(e[k],e[k+'f'],f),L1=e.c1f+.08,L2=e.c2f+.08,go=at('c3',.74),wait=e.c3-.1;
 const bnc=[L1,L2].reduce((a,l)=>{const q=t-l;return a+(q>=0&&q<.6?-.13*Math.exp(-6*q)*Math.cos(q*22):0)},0),fl=t-go,spr=fl>=0&&fl<.7?-.2*Math.exp(-5*fl)*Math.cos(fl*24):0;
 let mid='';const arr=[[max,250,-9,0],[zoe,370,L1,-200],[tom,490,L2,-260]];
 for(const[c,x1,l,x0]of arr){const u=cl((t-(l-.75))/.75);if(u<=0)continue;if(c==zoe&&fl>=0)continue;const y=862-(u<1?760*u*(1-u):0);
  const dort=t>wait&&t<go;mid+=guy({...c,...(u<1?{fL:[-30,-10],fR:[44,-26],shadow:0,L:{h:[-100,-260],k:[-112,-170],a:-25,t:'open'},R:{h:[100,-260],k:[112,-170],a:25,t:'open'}}:{...sit,...knees}),x:mix(x0,x1,u),y,s:.8,e:u<1?'happy':dort?(c==max?'closed':'bored'):t>L1&&t<wait?'smile':'smile',headTilt:dort&&c==max?14+4*b:b*3})}
 let s=set(900);
 // horloge qui s'emballe pendant l'attente
 const hz=back((t-wait)/.25)*(1-ease((t-go-.5)/.2)),turn=cl((t-wait)/(go-wait))*4;
 if(hz>0)s+=G(400,300,0,hz,ci(0,0,104,C.white,9)+[0,1,2,3].map(i=>ln('M0 -90V-76',C.ink,7,`transform="rotate(${i*90})"`)).join('')+ln('M0 0V-70',C.ink,9,`transform="rotate(${turn*360})"`)+ln('M0 0V-46',C.red,12,`transform="rotate(${turn*30+40})"`)+ci(0,0,9,C.ink,0));
 if(t>e.c2&&t<wait)s+=G(370,430,-4,back((t-e.c2)/.25)*(1-ease((t-wait+.15)/.15)),el('M-210 -62H210V62H30L0 100L-30 62H-210Z',C.white,7)+T(0,20,56,'5 ÉTOILES'))+[0,1,2,3,4].map(i=>star(230+i*70,318,back((t-e.c2-.25-i*.12)/.2)*(1-ease((t-wait+.15)/.15)),0)).join('');
 const sq=bnc+spr;s+=`<g transform="translate(0 ${858*-sq}) scale(1 ${1+sq})">${sofa(370,858,1.08,mid)}</g>`;
 if(t>wait&&t<go)for(let i=0;i<3;i++){const p=((t*.9+i/3)%1);s+=T(290+p*60,520-p*110,30+p*30,'Z',C.ink,'l',`opacity="${Math.sin(p*Math.PI)}"`)}
 const ha=t<e.c2-.2?{L:{h:[-122,-150+12*b],k:[-96,-130],a:-95,t:'point'},R:hips.R}:t<go?present(b):{L:{h:[-108,-240],k:[-110,-170],a:-20,t:'open'},R:{h:[108,-240],k:[110,-170],a:20,t:'open'}};
 s+=guy({...host,x:1180,y:856,s:1.05,e:talk(t),headTilt:-4+3*b,...ha});
 if(fl>=0){const u=cl(fl/.6);s+=guy({...zoe,x:mix(370,860,u),y:856-1500*u*(1-u),s:mix(.8,1.02,u),e:'happy',...(u<1?{fL:[-40,-20],fR:[44,-30],shadow:0,tilt:360*ease(u),L:{h:[-100,-260],k:[-112,-170],a:-25,t:'open'},R:{h:[100,-260],k:[112,-170],a:25,t:'open'}}:{...cascade(t),drop:2+2*b})})+stars(fl-.6,860,470,220)}
 return s+curtain()+crowd(t,fl>.6?1-ease((fl-1.6)/.4):0)+irisIO(t,dur,860,600)},

groupe(t,{e,dur,talk}){
 const b=Math.sin(t*4.2),up=ease((t-.25)/.55),bd=e.g2f+.1,sl=e.g3-.1,at=(k,f)=>mix(e[k],e[k+'f'],f),wob=Math.sin(t*5)*2.5*(t<e.g2f?1:.3);
 let s=set(650);const party={L:{h:[-104,-262],k:[-110,-180],a:-15,t:'open'},R:{h:[104,-262],k:[110,-180],a:15,t:'open'}};
 const sad=t>bd&&t<sl;
 if(t<sl){ // pyramide
  const y2=mix(300,572,up),j=t>bd?0:1;
  s+=`<g transform="rotate(${wob} 650 852)">`+guy({...lea,x:650,y:mix(-60,590,ease((t-.35)/.5)),s:.86,...(j?cascade(t,1.4,210):party),e:sad?'worry':'happy',shadow:0,fL:[-56,0],fR:[56,0]})
   +guy({...max,x:522,y:852,s:.95,L:hips.L,R:{h:[86,-262],k:[118,-190],a:-10,t:'flat'},e:sad?'worry':j&&t>e.g1f?'worry':'smile',fL:[-50,0],fR:[40,0]})+guy({...tom,x:778,y:852,s:.95,R:hips.R,L:{h:[-86,-262],k:[-118,-190],a:10,t:'flat'},e:sad?'worry':'happy',fL:[-40,0],fR:[50,0]})+'</g>';
  if(t>at('g2',.68))s+=beer(930,mix(-100,mix(330,300,.5+.5*b),back((t-at('g2',.68))/.4)),4*b,2.1)+(t>bd?burst(930,470,-6,.42*back((t-bd)/.2),'x 1'):'')
 }else{ // une bière, trois pailles
  const f=t-sl,niv=cl((t-e.g3f-.1)/.9),bx=650;
  s+=guy({...lea,x:650,y:850,s:.95,e:'happy',headTilt:0,...hips});
  s+=guy({...max,x:400,y:856,s:.98,tilt:8,e:niv>0?'closed':'happy',L:hips.L,R:{h:[74,-150],k:[100,-120],a:30,t:'flat'}})+guy({...tom,x:900,y:856,s:.98,tilt:-8,e:niv>0?'closed':'happy',R:hips.R,L:{h:[-74,-150],k:[-100,-120],a:-30,t:'flat'}});
  const pp=back(f/.25);s+=[[-205,632,C.red],[0,642,C.white],[205,632,C.must]].map(([dx,y,c])=>{const d=`M${bx+dx*.12} 745L${bx+dx*.3} ${mix(745,672,pp)}L${bx+dx*mix(.12,1,pp)} ${mix(745,y,pp)}`;return ln(d,C.ink,20)+ln(d,c,10)}).join('');
  s+=el(`M560 860H740V${900}H560Z`,C.wood)+G(650,780,0,2.3,ln('M20 -14C46 -20 46 24 20 18',C.ink,17)+ln('M20 -14C46 -20 46 24 20 18',C.white,7)+el('M-24 -28L24 -28L22 32Q0 38 -22 32Z',C.white,3)+`<clipPath id="bu"><rect x="-30" y="${mix(-30,34,niv)}" width="60" height="80"/></clipPath><g clip-path="url(#bu)">${el('M-24 -28L24 -28L22 32Q0 38 -22 32Z',C.must,3)}</g>`)}
 s+=guy({...host,x:1175,y:856,s:1.03,e:t>e.g3f?'wink':talk(t),headTilt:-4+3*b,...(t>e.g2&&t<bd?{L:{h:[-96,-268+8*b],k:[-116,-180],a:-4,t:'point'},R:hips.R}:present(b))});
 return s+curtain()+crowd(t,during(t,e.g1,e.g2)?ease((t-e.g1)/.2)*(1-ease((t-e.g2+.3)/.3)):0)+irisIO(t,dur,650,650)},

routine(t,{e,dur,talk}){
 const b=Math.sin(t*4.2),at=(k,f)=>mix(e[k],e[k+'f'],f),st=e.r1f+.12,many=at('r2',.42),fall=e.r2f+.08,gm=e.r3+.2;let s=set(620);
 if(t<fall+.75){const mad=t>many&&t<fall||t<e.r1-.05;let p;
  if(t<e.r1-.05)p={...cascade(t,.8),e:'smug',tilt:6*Math.sin(t*16)};
  else if(t<many)p={...cascade(t),e:t<e.r2?'worry':'smile'};
  else if(t<fall)p={...cascade(t,.55,300),e:'shout',tilt:7*Math.sin(t*18),drop:4*Math.sin(t*30)};
  else p={e:'worry',...oops(t)};
  if(mad){ // bras et accessoires supplémentaires
   let x='';for(let i=0;i<4;i++){const d=i%2?1:-1,a=t*13+i*1.7,hx=620+d*(150+30*Math.sin(a)),hy=[610,520][i>>1]+34*Math.cos(a);x+=hose(`M${620+d*40} 655Q${620+d*130} ${hy+70} ${hx} ${hy}`,C.skin,15)+hand(hx,hy,d*30,'open',C.skin)}
   for(let i=0;i<6;i++){const a=t*5+i*1.047,x0=620+300*Math.cos(a),y0=430+190*Math.sin(a);x+=i%3==0?club(x0,y0,a*200,C.red,.9):i%3==1?ball(x0,y0,20,C.must):G(x0,y0,a*160,1,ov(0,0,34,34,'none',18)+`<circle r="34" fill="none" stroke="${C.teal}" stroke-width="9"/>`)}s+=x}
  s+=guy({...max,x:620,y:852,s:1.05,...p})}
 if(t>=fall&&t<gm+.1)s+=dropped(t-fall,620)+[[420,-80,0],[800,90,200],[700,160,90]].map(([x,v,a])=>{const f=t-fall,y=Math.min(825,380+1500*f*f);return club(x+v*Math.min(f,.55),y,y<825?a+f*500:90,C.red,.9)}).join('');
 // compteur de tricks
 if(t>many-.1&&t<fall+.4){const n=Math.min(10,1+Math.floor((t-many)/((fall-many)/10)));s+=carte(1090,275,back((t-many+.1)/.2),'TRICK N°',t>fall?'???':String(n),C.red,((t-many)%.17)/.17)}
 if(t>gm){const u=back((t-gm)/.35),hop=8*Math.abs(Math.sin(t*9));
  s+=`<g transform="translate(0 ${(1-Math.min(1,u))*500})">`+sofa(620,858,.8,'')+guy({x:620,y:862-hop*.4,s:.88,...sit,hair:'bun',hairc:C.white,mous:false,specs:1,shirt:C.red,pants:C.dteal,sus:null,bow:C.must,stripes:false,glove:C.skin,e:'happy',L:{h:[-26-12*Math.sin(t*22),-190],k:[-100,-130],a:40,t:'flat'},R:{h:[26+12*Math.sin(t*22),-190],k:[100,-130],a:-40,t:'flat'}})+'</g>'
   +guy({...max,x:270,y:852,s:.9,...cascade(t,1.1),e:'happy'})+(t>e.r3f?burst(620,340,-5,.5*back((t-e.r3f)/.2),'BRAVO !'):'')}
 s+=guy({...host,x:1165,y:856,s:1.03,e:t>e.r3f?'wink':t<e.r1f?'shout':talk(t),headTilt:-4+3*b,...(t<e.r2-.2?{L:{h:[-122,-200],k:[-94,-150],a:-60,t:'flat'},R:hips.R}:present(b))});
 s+=curtain();if(t<e.r2)s+=`<g opacity="${1-ease((t-e.r2+.2)/.15)}">${tampon(620,300,t-st,'1 SEUL TRICK',.72,-5)}</g>`;
 return shake(t-st,shake(t-fall-.3,s+crowd(t,t>e.r3f?1:0)))+irisIO(t,dur,620,600)},

clash(t,{e,dur,talk}){
 const b=Math.sin(t*4.2),at=(k,f)=>mix(e[k],e[k+'f'],f),k1=e.k1f-.35,ent=at('k2',.35),mieux=at('k2',.8),rate=at('k3',.12),rep=at('k3',.45),win=e.k4f-.15,re=at('k5',.12),fin=at('k5',.6);
 let s=set(620);
 // Léa, à droite de la scène
 let l;const lx=mix(780,890,ease((t-re-.25)/.25));
 if(t<ent)l={...cascade(t),e:t>k1?'worry':'smug'};
 else if(t<e.k3-.1)l={...hips,e:'worry',headTilt:-4};
 else if(t<rate)l={...cascade(t),e:'worry'};
 else if(t<rate+1)l={...oops(t),e:'worry'};
 else l={...hips,e:t>win?'sad':'bored',headTilt:t>win?6:0};
 s+=guy({...lea,x:lx,y:852,s:.98,...l});if(t>rate&&t<e.k4)s+=dropped(t-rate,lx);
 // Zoé, la clasheuse, arrive du public
 if(t>ent){const u=ease((t-ent)/.45),x=mix(-150,440,u)-110*ease((t-re-.25)/.25);let z;
  if(u<1)z={...walk(t),e:'smug'};
  else if(t<e.k3-.1)z={...cascade(t,1.9,360,5),e:t>mieux?'happy':'smug'};
  else if(t<rep)z={...hips,e:'smug',headTilt:4};
  else if(t<win)z={...cascade(t),e:t>e.k3f?'wink':'happy',drop:2+2*b};
  else if(t<fin)z={...cheer(t),e:t>re+.35?'worry':'happy',headTilt:-5};
  else z={...hips,e:'sad',headTilt:-6};
  s+=guy({...zoe,x,y:852,s:1.02,...z})+stars(t-mieux,440,400,210)+stars(t-win-.1,560,490,110)}
 // Tom surgit à son tour
 if(t>re){const q=cl((t-re)/.4),y=q<1?mix(-300,852,q*q):852;s+=guy({...tom,x:605,y,s:1.02,...(q<1?oops(t):t<fin?{...cascade(t,2.3,480,7),e:'smug'}:{...cheer(t),e:'wink',headTilt:-5}),shadow:q<1?0:1})}
 // la seule bière, en jeu au-dessus de la scène
 if(during(t,e.k4-.1,win)){const u=ease((t-win+.3)/.3);s+=beer(mix(610,554,u),mix(mix(-90,300,back((t-e.k4+.1)/.4)),545,u),6*b,mix(1.9,1.15,u))}
 s+=guy({...host,x:1170,y:856,s:1.03,e:t>k1&&t<e.k2-.2?'shout':t>e.k5f?'wink':talk(t),headTilt:-4+3*b,...(t<e.k2-.2?{L:{h:[-104,-262],k:[-112,-180],a:-15,t:'open'},R:{h:[104,-262],k:[112,-180],a:15,t:'open'}}:t>at('k5',.5)?{L:{h:[-96,-268+8*b],k:[-116,-180],a:-4,t:'point'},R:hips.R}:present(b))})+curtain();
 const f=t-k1;if(f>=0&&t<e.k2+.1){const k=1-ease((t-e.k2+.1)/.2);s+=`<g opacity="${k}">`+el('M250 -20L420 230L350 250L520 470L440 300L510 275L400 -20Z',C.must,6)+el('M1190 -20L1020 230L1090 250L920 470L1000 300L930 275L1040 -20Z',C.must,6)+'</g>'+burst(720,310,-5+2*Math.sin(t*14),1.15*back(f/.18)*k,'CLASH !')}
 if(t>e.k5f-.2)s+=carte(1010,285,back((t-e.k5f+.2)/.25),'BIÈRE','x 1');
 const up=Math.max(during(t,k1,e.k2)?1-ease((t-e.k2+.3)/.3):0,during(t,mieux,e.k3)?1-ease((t-e.k3+.3)/.3):0,during(t,win,re+.2)?1-ease((t-re)/.2):0,t>fin?1:0);
 return shake(f,shake(t-re-.4,s+crowd(t,up)))+irisIO(t,dur,610,600)},

vetements(t,{e,dur,talk,libre}){
 const b=Math.sin(t*4.2),d=libre==1?'v2':'v4',at=(k,f)=>mix(e[k],e[k+'f'],f);let s=set(620);
 // essais : n -> moment où il rate ; un vêtement s'envole au début de chaque essai payant
 const t0=e[d]-.1,cut=at(d,libre==1?.36:.42),end=e.v5-.15,N=libre==1?[1,2,3,4]:[1,2,3,4,5,6];
 const T0=libre==1?[t0,cut,mix(cut,end,.42),mix(cut,end,.76)]:[t0,mix(t0,cut,.34),mix(t0,cut,.67),cut,mix(cut,end,.45),mix(cut,end,.77)];
 let n=0;N.forEach((x,i)=>{if(t>=T0[i])n=x});const paye=Math.max(0,n-libre),td=n?T0[N.indexOf(n)]:0,f=t-td;
 const lv=Math.min(paye,3); // 1 : t-shirt, 2 : chaussures, 3 : pantalon
 const look=lv>=3?{nude:2}:{bare:lv>=1,feet:lv>=2};
 let p;const len=n?(N.indexOf(n)+1<N.length?T0[N.indexOf(n)+1]:end)-td:1;
 if(!n)p={...hips,e:'smug'};else if(t<end)p=f<len*.6?{...cascade(t,1.1),e:paye?'worry':'smile'}:{...oops(t),e:'worry'};
 else if(t<e.v6-.1)p={L:{h:[-22,-160],k:[-112,-110],a:70,t:'flat'},R:{h:[24,-104],k:[112,-104],a:-70,t:'flat'},fL:[-16,0],fR:[16,0],kL:[-4,-40],kR:[4,-40],e:'worry',headTilt:3*Math.sin(t*8)};
 else p={L:{h:[-24,-104],k:[-112,-104],a:70,t:'flat'},R:{h:[118,-210],k:[112,-150],a:30,t:'fist'},fL:[-16,0],fR:[16,0],kL:[-4,-40],kR:[4,-40],e:t<at('v6',.5)?'happy':'sad'};
 const don=t>e.v6-.1;
 s+=guy({...tom,x:620,y:852,s:1.08,...look,...p,specs:!don,front:don?`<g transform="translate(124 -250) rotate(-8)">${SPECS}</g>`:''});
 if(n&&t<end&&f>=len*.6)s+=dropped(f-len*.6,620);
 if(paye>=1&&lv==paye)s+=[vole(f,620,640,-190,G(0,0,0,1.15,TSHIRT(C.teal))),vole(f,600,800,-230,SHOE)+vole(f,650,800,210,SHOE),vole(f,620,760,230,G(0,0,0,1.15,FUTAL(C.dteal)))][lv-1];
 if(n&&t<end)s+=carte(960,280,back((t-t0)/.25),'ESSAI N°',String(n),paye?C.red:C.ink,f/.3)+(paye?'':G(960,410,-5,back(f/.2),el('M-120 -36H120V36H-120Z',C.must,6)+T(0,16,46,'GRATUIT')));
 // la paire de chaussures = 1
 if(during(t,e.v5-.1,e.v6-.1)){const z=back((t-e.v5+.1)/.25)*(1-ease((t-e.v6+.25)/.15));s+=G(620,290,0,z,el('M-330 -110H330V110H-330Z',C.white,7)+G(-250,46,0,2.5,SHOE)+G(-95,46,0,2.5,SHOE)+T(105,36,110,'=')+(t>at('v5',.7)?G(225,0,0,back((t-at('v5',.7))/.2),T(0,48,150,'1',C.red,'l',out(10))):''))}
 s+=guy({...host,x:1170,y:856,s:1.03,e:don&&t>at('v6',.5)?(t>e.v6f+.1?'wink':'shout'):talk(t),headTilt:don&&t>at('v6',.5)&&t<e.v6f?8*Math.sin(t*12):-4+3*b,...(don&&t>at('v6',.3)?{L:{h:[-96,-268],k:[-116,-180],a:14*Math.sin(t*12),t:'point'},R:hips.R}:present(b))})+curtain();
 // fil à linge du titre
 const u=back((t-e.v1+.1)/.35)*(1-ease((t-t0+.25)/.25));if(u>0)s+=`<g transform="translate(0 ${(u-1)*420})">${ln('M100 180Q720 260 1340 180',C.ink,7)}${G(330,265,6*b,1.7,TSHIRT(C.red))}${G(1110,268,-6*b,1.7,FUTAL(C.dteal))}${el('M470 216H970V336H470Z',C.white,7)}${T(720,298,60,'VÊTEMENTS')}</g>`;
 const non=e.v6f+.1;s+=t>non-.12?no(620,300,1.05*back((t-non+.12)/.2),`<g transform="translate(0 14) scale(1.5)">${SPECS}</g>`):'';
 return shake(t-non,s+crowd(t,during(t,cut,end)?.8*(1-ease((t-end+.3)/.3)):0))+irisIO(t,dur,620,600)},

roue(t,{e,dur,talk,libre}){
 const b=Math.sin(t*4.2),d=libre==1?'w2':'w4',at=(k,f)=>mix(e[k],e[k+'f'],f),px=870,RX=390,RY=430;let s=set(870);
 const N=['CHANSON','YEUX FERMÉS','VÊTEMENT','NEXT !'],spin=e[d+'f']+.05,cat=e.w8f+.15,drag=cl((t-cat-.05)/.65)**2,caught=t>cat;
 // angle : la roue s'arrête tour à tour sur les 4 contraintes (secteurs de 45°)
 const stops=[[spin,1.35,0,3],[e.w6-.5,.45,1,1],[e.w7-.5,.45,2,1],[e.w8-.5,.45,3,1]];let ang=20*Math.sin(t*1.5)*(t<spin?1:0),prev=0,cur=-1;
 for(const[a,l,k,tours]of stops){const goal=prev-prev%360+360*tours-k*45;if(t>=a){const q=cl((t-a)/l);ang=mix(prev,goal,1-(1-q)**2.4);if(q>=1)cur=k}prev=goal}
 const drop=back((t-e.w1+.35)/.4);
 const w=`<g transform="translate(${RX} ${mix(-420,RY,drop)})">${el('M-26 0L-120 430H120L26 0Z',C.dteal,7)}<g transform="rotate(${ang.toFixed(1)})">`+[0,1,2,3,4,5,6,7].map(i=>{const a0=(-112.5+i*45)*Math.PI/180,a1=a0+Math.PI/4,r=270,k=i%4;return `<path d="M0 0L${r*Math.cos(a0)} ${r*Math.sin(a0)}A${r} ${r} 0 0 1 ${r*Math.cos(a1)} ${r*Math.sin(a1)}Z" fill="${[C.must,C.white,C.teal,C.red][k]}" stroke="${C.ink}" stroke-width="6"/><g transform="rotate(${i*45}) translate(0 -158) rotate(-90)">${T(0,12,k==1?28:33,N[k],k==3?C.white:C.ink)}</g>`}).join('')+`<circle r="270" fill="none" stroke="${C.ink}" stroke-width="12"/>`+ci(0,0,34,C.must,7)+`</g>${el('M-30 -318H30L0 -246Z',C.red,7)}</g>`;
 s+=w;
 // jongleur
 const n1=t<at(d,libre==1?.34:.42),t0=e[d]-.1;let p,x=px-1300*drag;
 const hx=caught?x+100:mix(-260,960,ease((t-at('w8',.45))/(cat-at('w8',.45)))),hook=t>at('w8',.45)&&t<cat+1?hose(`M-900 640H${hx-60}C${hx+100} 640 ${hx+100} 742 ${hx} 742H${hx-85}`,C.wood,17):'';
 if(t<e.w1f)p={...hips,e:t>e.w1?'worry':'smile',headTilt:-6};
 else if(t<spin-.35)p=(t%1.1<.75)?{...cascade(t,1.1),e:'smile'}:{...oops(t),e:'worry'};
 else if(t<e.w5-.1)p={...hips,e:'worry',headTilt:-8};
 else if(t<e.w6-.5)p={...cascade(t),e:'sing',headTilt:8*Math.sin(t*6),tilt:4*Math.sin(t*6)};
 else if(t<e.w6-.05)p={...hips,e:'worry',headTilt:-8};
 else if(t<e.w6f-.1)p={...cascade(t),e:'closed',headTilt:4*b,tilt:3*b};
 else if(t<e.w7-.1)p={...oops(t),e:'closed'};
 else if(t<e.w8-.1)p={bare:1,L:{h:[-22,-160],k:[-112,-110],a:70,t:'flat'},R:{h:[24,-130],k:[112,-104],a:-70,t:'flat'},e:'worry'};
 else if(!caught)p={bare:1,...(t>at('w8',.75)?{L:hips.L,R:{h:[104,-250+20*Math.sin(t*14)],k:[112,-180],a:15,t:'open'},e:'smile'}:{...hips,e:'worry',headTilt:-8})};
 else p={bare:1,e:'shout',tilt:-18*ease((t-cat)/.15),lean:-14,fL:[10,-10],fR:[96,-34],kL:[20,-40],kR:[70,-20],dirL:1,...oops(t)};
 s+=hook;if(x>-250)s+=guy({...max,x,y:852,s:1.05,...p});if(hook)s+=`<clipPath id="hk2"><rect x="-300" y="691" width="1700" height="200"/></clipPath><g clip-path="url(#hk2)">${caught?hook:''}</g>`;
 if(during(t,e.w5-.1,e.w6-.5))for(let i=0;i<4;i++){const q=(t*.8+i/4)%1;s+=note(px+(i%2?1:-1)*(80+q*110),520-q*230,1.1*Math.sin(q*Math.PI),15*Math.sin(t*5+i))}
 if(during(t,e.w6f-.1,e.w7+.2))s+=dropped(t-e.w6f+.1,px)+stars(t-e.w6f-.15,px,500,130);
 s+=vole(t-e.w7+.1,px,640,170,G(0,0,0,1.15,TSHIRT(C.dteal)));
 if(during(t,t0,spin+.3)){const m=at(d,libre==1?.34:.42),k=libre==1?1:Math.min(3,1+Math.floor((t-t0)/((m-t0)/3)));s+=carte(1010,265,back((t-t0)/.25)*(1-ease((t-spin)/.2)),'ESSAI N°',n1?String(k):String(libre+1),n1?C.ink:C.red,(t-m)/.3)+(n1?G(1010,395,-5,back((t-t0)/.3),el('M-100 -36H100V36H-100Z',C.must,6)+T(0,16,46,'LIBRE')):'')}
 s+=guy({...host,x:1215,y:856,s:1,e:t>e.w8&&t<at('w8',.5)?'shout':t>e.w8f?'wink':talk(t),headTilt:-4+3*b,...(t>spin&&t<e.w5?{L:{h:[-104,-262],k:[-112,-180],a:-15,t:'open'},R:{h:[104,-262],k:[112,-180],a:15,t:'open'}}:present(b))})+curtain();
 if(during(t,at('w8',.28),cat+.3))s+=burst(960,270,4,.62*back((t-at('w8',.28))/.2)*(1-ease((t-cat)/.2)),'NEXT !');
 return shake(t-e.w1-.05,s+crowd(t,Math.max(during(t,spin,e.w5)?.8:0,during(t,at('w8',.28),cat)?1:0)))+irisIO(t,dur,390,520)},

enfants(t,{e,dur,talk}){
 const b=Math.sin(t*4.2),st=mix(e.e1,e.e1f,.6),nuit=ease((t-e.e2+.2)/.3)*(1-ease((t-e.e2f-.1)/.3)),jeu=t>e.e2f+.35;let s=set(640);
 // la lune et l'horloge du coucher
 if(nuit>0)s+=`<g opacity="${nuit}"><path d="M-10 -10H1450V770H-10Z" fill="${C.ink}" opacity=".45"/>${el('M500 170A95 95 0 1 0 600 330A110 110 0 0 1 500 170Z',C.must,6)}${[[300,260],[720,190],[820,330],[380,400]].map(([x,y],i)=>star(x,y,.7+.2*Math.sin(t*5+i),0,C.white)).join('')}</g>`;
 // deux petits, tout habillés, repartent se coucher avec leur doudou
 if(t<e.e2f+.5){const go=cl((t-e.e2-.2)/(e.e2f-e.e2));[[lea,560,0],[max,770,.12]].forEach(([c,x0,d],i)=>{const u=cl(go-d),x=mix(x0,-260-i*60,u);s+=`<g>${guy({...c,x,y:852,s:.6,flip:u>0?1:0,...(u>0?walk(t):hips),e:t<e.e1?'happy':u>0?'bored':'worry',headTilt:u>0?6*b:3*b,fL:u>0?walk(t).fL:[-34,0]})}${i?nounours(x+(u>0?-46:52),800,.9):ballon(x+(u>0?-50:52),770,t)}</g>`})}
 // les grands, eux, s'amusent comme des enfants
 if(jeu){const f=t-e.e2f-.35,x=mix(-200,430,back(f/.6)),hop=40*Math.abs(Math.sin(t*7));
  s+=ln(`M${x-120} ${838-hop}L${x+118} ${640-hop}`,C.ink,20)+ln(`M${x-120} ${838-hop}L${x+118} ${640-hop}`,C.wood,10)+guy({...tom,x,y:852-hop,s:1,e:'happy',tilt:5*b,L:{h:[60,-140],k:[-30,-110],a:60,t:'fist'},R:{h:[82,-158],k:[110,-120],a:40,t:'fist'},fL:[-46,0],fR:[52,-10]})+G(x+128,622-hop,12,1,el('M-34 46L-26 -30L-14 -58L2 -34Q40 -20 58 14Q56 36 34 32L10 22L16 50Z',C.wood,6)+ci(12,-6,3,C.ink,3)+ln('M-26 -30Q-52 -10 -40 34',C.red,12));
  s+=guy({...zoe,x:mix(1700,810,back(f/.6)),y:852-24*Math.abs(Math.sin(t*6+1)),s:1,e:'happy',L:{h:[-104,-262],k:[-110,-180],a:-15,t:'fist'},R:{h:[80,-120],k:[100,-160],a:20,t:'open'}})+ballon(mix(1700,810,back(f/.6))-104,570-24*Math.abs(Math.sin(t*6+1)),t)}
 s+=guy({...host,x:1165,y:856,s:1.03,e:t<e.e2-.1?(t>e.e1?'shout':'smile'):t>e.e3f?'wink':talk(t),headTilt:-4+3*b,...(t<e.e2-.1?{L:{h:[-96,-268+8*b],k:[-116,-180],a:-4,t:'point'},R:hips.R}:t<e.e2f?{L:{h:[-122,-190],k:[-90,-140],a:-80,t:'point'},R:hips.R}:present(b))});
 s+=curtain();
 const tet=G(0,6,0,1.05,ci(0,40,30,'none',12)+el('M-62 -6Q0 -44 62 -6Q58 26 0 26Q-58 26 -62 -6Z',C.must,6)+el('M-20 -24C-34 -76 34 -76 20 -24Z',C.pink,6));
 s+=no(665,310,1.3*back((t-st)/.2)*(1-ease((t-e.e2+.25)/.15)),tet);
 return shake(t-st,s+crowd(t,t>e.e3f-.2?1:0))+irisIO(t,dur,1165,600)},

soft(t,{e,dur,talk}){
 const b=Math.sin(t*4.2),at=(k,f)=>mix(e[k],e[k+'f'],f),bz=at('s2',.42),pop=e.s2f+.2,mal=e.s3+.1;let s=set(640);
 const ado={...lea,hair:'spikes',shirt:C.red}; // l'ado : plus petit que les autres, toujours habillé
 if(t<mal){
  let p=t<e.s1f-.35?{...cascade(t),e:'happy'}:t<pop?{...hips,e:t>bz?'worry':'happy',headTilt:-6}:{...leve(t,(x,y)=>soda(x,y,6,1.1*back((t-pop)/.25))),e:'happy',headTilt:-5};
  s+=guy({...ado,x:640,y:852,s:.8,...p})+stars(t-e.s1f+.3,640,520,210)+stars(t-pop-.1,740,560,110);
  if(during(t,e.s2-.1,pop+.2)){const y=mix(-120,300,back((t-e.s2+.1)/.35)),f=Math.max(0,t-pop);s+=`<g opacity="${1-f*5}">${beer(640,y,5*b,1.9)}</g>`}
  s+=no(640,300,1.05*back((t-bz)/.2)*(1-ease((t-pop)/.15)),'').replace(/<circle cx="0" cy="0" r="135"[^>]*>/,'');
 }else{ // le lendemain matin : canapé des grands, poches de glace
  const u=back((t-mal)/.35);s+=el('M150 150H470V400H150Z',C.white,8)+`<g clip-path="none">${ci(310,300,58,C.must,6)}${[0,1,2,3,4,5,6].map(i=>ln('M0 -72V-92',C.ink,7,`transform="translate(310 300) rotate(${-90+i*30})"`)).join('')}</g>`+el('M150 330H470V400H150Z',C.teal,6)+ln('M310 150V400',C.ink,7);
  const glace=x=>G(x,566,b*3,1,el('M-40 14C-52 -10 -30 -30 -12 -34L-16 -48H16L12 -34C30 -30 52 -10 40 14Z',C.white,5)+ln('M-14 -36H14',C.red,8));
  s+=`<g transform="translate(0 ${(1-Math.min(1,u))*400})">`+sofa(400,858,1,guy({...max,...sit,x:310,y:862,s:.86,hair:'none',e:'sad',headTilt:0,L:knees.L,R:{h:[52,-330],k:[120,-220],a:-30,t:'flat'}})+guy({...zoe,...sit,x:490,y:862,s:.86,e:'sad',headTilt:0,R:knees.R,L:{h:[-52,-330],k:[-120,-220],a:30,t:'flat'}}))+glace(310)+glace(490)+[310,490].map((x,j)=>[0,1,2].map(i=>{const a=t*4+i*2.1+j;return star(x+92*Math.cos(a),520+20*Math.sin(a),.42,t*90)}).join('')).join('')+'</g>';
  s+=guy({...ado,x:830,y:852,s:.8,...(t<e.s3f?cascade(t):leve(t,(x,y)=>soda(x,y,6,1.1))),e:t>e.s3f?'wink':'happy',drop:3+3*b})}
 s+=guy({...host,x:1165,y:856,s:1.03,e:during(t,bz,pop)?'shout':t>e.s3f?'wink':talk(t),headTilt:-4+3*b,...(during(t,e.s2,pop)?{L:{h:[-96,-268],k:[-116,-180],a:14*Math.sin(t*12),t:'point'},R:hips.R}:present(b))});
 return s+curtain()+crowd(t,Math.max(during(t,e.s1f-.3,e.s2)?1-ease((t-e.s2+.3)/.3):0,during(t,pop,mal)?1-ease((t-mal+.2)/.2):0))+irisIO(t,dur,830,620)},

eau(t,{e,dur,talk}){
 const b=Math.sin(t*4.2),at=(k,f)=>mix(e[k],e[k+'f'],f),ouf=at('o1',.45),pop=e.o2f+.1,boit=e.o3-.05;let s=set(620);
 // une seule balle, une main à l'autre : réussi, mais bon
 const q=(t*.8)%2,d=q<1?1:-1,u=q%1,bx=d*mix(-104,104,u),by=-174-260*4*u*(1-u);let p;
 if(t<e.o2-.15)p={e:t<ouf?'smug':'smile',L:{h:[-104,-150],k:[-94,-130],a:-8,t:'open'},R:{h:[104,-150],k:[94,-130],a:8,t:'open'},top:ball(bx,by,18,C.red),headTilt:bx/22};
 else if(t<pop)p={e:'happy',L:{h:[-60,-170],k:[-110,-140],a:20,t:'flat'},R:{h:[60,-170],k:[110,-140],a:-20,t:'flat'},drop:3*Math.abs(Math.sin(t*12))};
 else if(t<boit)p={...leve(t,(x,y)=>eau(x,y,4,1.1*back((t-pop)/.25))),e:'worry',headTilt:-6};
 else if(t<e.o3f)p={e:'closed',L:hips.L,R:{h:[62,-214],k:[122,-150],a:-20,t:'fist'},front:eau(48,-238+3*Math.sin(t*9),-38,1),headTilt:-4};
 else p={...leve(t,(x,y)=>eau(x,y,4,1.1)),e:'smug'};
 s+=guy({...max,x:620,y:852,s:1.05,...p});
 // silence dans la salle : la boule d'herbe passe
 if(during(t,ouf,e.o2+.6)){const f=(t-ouf)/(e.o2+.6-ouf),x=mix(-80,1520,f),y=800-60*Math.abs(Math.sin(t*6));s+=G(x,y,t*320,1,[0,1,2,3,4,5].map(i=>`<ellipse rx="50" ry="${16+i*6}" fill="none" stroke="${i%2?C.wood:C.dteal}" stroke-width="6" transform="rotate(${i*31})"/>`).join('')+`<circle r="50" fill="none" stroke="${C.ink}" stroke-width="5"/>`)}
 const pts=back((t-ouf)/.2)*(1-ease((t-e.o2+.1)/.15));s+=pts>0?G(620,265,-4,pts,el('M-120 -56H120V56H30L0 92L-30 56H-120Z',C.white,7)+[-55,0,55].map((x,i)=>ci(x,0,t>ouf+.25*i?13:5,C.ink,0)).join('')):'';
 if(during(t,pop+.1,boit))for(let i=0;i<3;i++){const f=((t-pop)*1.4+i/3)%1;s+=G(745+i*24-20,520+f*120,0,(1-f)*.9,el('M0 -22C14 0 14 14 0 16C-14 14 -14 0 0 -22Z','#c9d3cc',5))}
 s+=guy({...host,x:1165,y:856,s:1.03,e:t<e.o2-.1&&t>ouf?'bored':t>e.o3f?'wink':talk(t),headTilt:-4+3*b,...present(b)});
 return s+curtain()+crowd(t,0)+irisIO(t,dur,620,600)},

exceptionnel(t,{e,dur,talk}){
 const b=Math.sin(t*4.2),fou=e.x2-.1,cad=e.x3+.55*(e.x3f-e.x3),ap=back((t-cad)/.5),k=ease((t-fou)/.4),end=t>e.x4-.2;let s=set(600);
 s+=`<clipPath id="mur"><path d="M-10 -10H1450V768H-10Z"/></clipPath><g clip-path="url(#mur)">${rayons(600,480,t,k)}</g>`;
 // Léa, sur un monocycle, à sept balles
 const x=600+46*Math.sin(t*2.6),r=t*150,py=y=>852-y;
 if(t<cad){const p1=(a)=>[x+26*Math.cos(a),py(62)+26*Math.sin(a)],a=t*5,A=p1(a),B=p1(a+Math.PI);
  s+=ln(`M${x} ${py(62)}V${py(190)}`,C.ink,18)+ci(x,py(62),58,'none',14)+[0,1,2,3].map(i=>ln(`M${x} ${py(62)}l${54*Math.cos(r/57+i*Math.PI/2)} ${54*Math.sin(r/57+i*Math.PI/2)}`,C.ink,4)).join('')+ln(`M${A}L${B}`,C.ink,10);
  s+=guy({...lea,x,y:py(110),s:.95,...cascade(t,2.2,mix(300,380,k),7),fL:[(A[0]-x)/.95-10,(A[1]-py(110))/.95],fR:[(B[0]-x)/.95+10,(B[1]-py(110))/.95],kL:[-52,-70],kR:[52,-70],e:'happy',tilt:4*Math.sin(t*2.6),shadow:0})
 }else s+=guy({...lea,x:470,y:852,s:1.02,e:t>e.x4f?'wink':'happy',L:{h:[-104,-262],k:[-110,-180],a:-15,t:'open'},R:{h:[104,-262],k:[110,-180],a:15,t:'open'},drop:4+4*Math.sin(t*9)});
 // la récompense mystère, bien plus grosse que la bière
 if(t>cad){const y=mix(-400,790,Math.min(1.02,ap)),sec=end?5*Math.sin(t*22):0;s+=el(`M690 ${y+64}V${y+10}H930V${y+64}Z`,C.white,7)+G(810,y,sec,1,el('M-105 10V-170H105V10Z',C.must,8)+el('M-18 10V-170H18V10Z',C.red,6)+el('M-122 -170V-222H122V-170Z',C.must,8)+el('M-18 -170V-222H18V-170Z',C.red,6)+el('M0 -224C-30 -290 -96 -280 -84 -240Q-60 -218 0 -224C30 -290 96 -280 84 -240Q60 -218 0 -224Z',C.red,7)+T(0,-46,120,'?',C.white,'l',out(12)))+stars(t-cad-.4,810,500,260)+(t>e.x3f-.1?G(1000,808,0,back((t-e.x3f+.1)/.2),beer(0,0,-6,.8)+T(4,-66,34,'bof')):'')}
 if(k>0)s+=confetti(t,Math.round(40*k));
 s+=guy({...host,x:1190,y:856-(k&&t<cad?22*Math.abs(Math.sin(t*8)):0),s:1.0,e:t>e.x4f?'wink':talk(t),headTilt:-4+3*b,...(end?{L:{h:[-34,-206],k:[-122,-140],a:8,t:'point'},R:hips.R}:k&&t<cad?{L:{h:[-104,-262],k:[-112,-180],a:-15,t:'open'},R:{h:[104,-262],k:[112,-180],a:15,t:'open'}}:present(b))})+curtain();
 const fol=t>fou&&t<e.x3?3+3*Math.sin(t*40):0;return `<g transform="translate(${fol} ${-fol})">${s}${crowd(t*(k?1.4:1),k)}</g>`+irisIO(t,dur,810,640)},

// On nettoie avec son caleçon, mais le pantalon reste en place : personne n'est déshabillé. Que des adultes ici, exprès.
menage(t,{e,dur,talk}){
 const b=Math.sin(t*4.2),at=(k,f)=>mix(e[k],e[k+'f'],f),chute=e.u1-.75,land=e.u1-.33,sort=at('u2',.7),c0=e.u2f+.2,c1=e.u3-.15,moins=at('u3',.55),fx=790;let s=set(640);
 const net=cl((t-c0)/(c1-c0)),flaque=back((t-land)/.35)*(1-net);
 if(flaque>0)s+=G(fx,862,0,1,ov(0,0,190*flaque,25*Math.min(1,flaque*1.2),C.must,6)+[[-90,-3,.9],[20,6,1.2],[95,-4,.8]].map(([x,y,k])=>ov(x*flaque,y*flaque,26*k*flaque,7*k*flaque,C.white,0)).join(''));
 // éclaboussures
 {const f=t-land;if(f>0&&f<.7)for(let i=0;i<7;i++){const v=(i-3)*105;s+=ci(fx+v*f*1.6,850-(420+60*(i%3))*f+1050*f*f,9-i%3*2,C.must,4)}}
 // caleçon : sale = de 0 à 1
 const calecon=sale=>el('M-50 -44H50L60 46H9L0 8L-9 46H-60Z',C.white,6)+[[-34,-12],[0,-14],[34,-12],[-40,22],[-20,10],[20,10],[40,22]].map(([x,y])=>ci(x,y,7,C.red,0)).join('')+el('M-52 -50H52V-32H-52Z',C.red,5)+(sale>0?`<g opacity="${sale}">`+[[-28,14,19,13],[24,-4,22,14],[36,28,13,9],[-14,-18,12,8]].map(([x,y,a,c])=>ov(x,y,a,c,C.wood,3)).join('')+'</g>':'');
 let p,x=600,dessus='';
 if(t<chute)p={...cheer(t),e:'happy'};
 else if(t<land+.1)p={...oops(t),e:'shout'};
 else if(t<e.u2)p={...oops(t),e:'worry'};
 else if(t<sort)p={...hips,e:t>at('u2',.38)?'worry':'sad',headTilt:-6};
 else if(t<c0){p={L:hips.L,R:{h:[112,-262],k:[122,-180],a:0,t:'fist'},e:t>e.u2f?'wink':'happy',headTilt:-5};const u=cl((t-sort)/.3);dessus=G(mix(610,724,u),mix(740,520,back(u)),8*Math.sin(t*9),mix(.4,1.15,u),calecon(0))}
 else if(t<c1){ // à genoux, il frotte : la main suit le caleçon
  const f=Math.sin((t-c0)*Math.PI/.27),hx=fx+f*mix(135,50,net);x=mix(600,hx-150,ease((t-c0)/.25));const s0=1.05,ti=32,dr=34,r=-ti*Math.PI/180,X=(hx-20-x)/s0,Y=-16-dr+90,mx=X*Math.cos(r)-Y*Math.sin(r),my=X*Math.sin(r)+Y*Math.cos(r)-90;
  p={drop:dr,tilt:ti,headTilt:-14,e:'closed',fL:[-66,0],fR:[8,0],kL:[-10,-14],kR:[44,-44],L:{h:[mx-26,my],k:[20,-110],a:150,t:'flat'},R:{h:[mx+6,my],k:[110,-120],a:150,t:'flat'}};dessus=G(hx+10,846,6*f,.95,`<g transform="scale(1.15 .5)">${calecon(net)}</g>`)}
 else{const u=cl((t-c1)/.25);p={L:hips.L,R:{h:[122,-206],k:[104,-150],a:30,t:'fist'},e:t>moins?'worry':'happy',headTilt:t>moins?-10:0,tilt:t>moins?-6:0};
  const cx=733+(t>moins?6:0),cy=mix(840,672,u);dessus=G(cx,cy,5*b,1.15,calecon(1));
  if(t>moins){for(let i=0;i<3;i++){const q=((t-moins)*.9+i/3)%1;dessus+=ln(`M${cx-40+i*40} ${cy-70-q*70}q14 -14 0 -28t0 -28`,C.dteal,6,`opacity="${Math.sin(q*Math.PI)}"`)}
   for(let i=0;i<2;i++){const q=((t-moins)*1.3+i/2)%1;dessus+=G(cx-30+i*62,cy+66+q*q*100,0,.7,el('M0 -22C14 0 14 14 0 16C-14 14 -14 0 0 -22Z',C.must,5))}}}
 s+=guy({...max,x,y:852,s:1.05,...p})+dessus;
 // le verre tombe
 if(t>=chute&&t<c1){const u=cl((t-chute)/(land-chute));s+=beer(mix(717,fx+120,u),mix(560,836,u*u),mix(8,-265,u),1.15)}
 // la scène brille
 if(t>c1)s+=[[330,875,0],[500,885,.3],[800,872,.15],[930,888,.45]].map(([x,y,d])=>star(x,y,1.1*Math.max(0,Math.sin((t-c1-d)*5)),t*60,C.white)).join('');
 s+=guy({...host,x:1180,y:856,s:1.03,e:t<land+.5&&t>land?'shout':t>e.u3f?'wink':talk(t),headTilt:-4+3*b,...(t>e.u2-.1&&t<sort?{L:{h:[-122,-190],k:[-90,-140],a:-80,t:'point'},R:hips.R}:t>chute&&t<e.u2?oops(t):present(b))})+curtain();
 s+=burst(640,300,-5,.75*back((t-land)/.2)*(1-ease((t-e.u1-1.9)/.2)),'OUPS');
 return shake(t-land,s+crowd(t,Math.max(during(t,sort,c1)?1:0,t>e.u3f?1:0)))+irisIO(t,dur,660,600)},

// Ajoutée d'office après les vêtements, la roue ou le ménage. Aucun mineur n'est dessiné ici, exprès.
mineurs(t,{e,dur,talk}){
 const b=Math.sin(t*4.2),st=e.m1f+.08,r=e.m2,u=back((t-.35)/.4);let s=set(560);
 s+=`<g transform="translate(0 ${(Math.min(1.05,u)-1)*600})">${ln('M180 210Q560 262 940 210',C.ink,8)}${G(370,345,3*b,2.2,TSHIRT(C.red))}${G(750,350,-3*b,2.2,FUTAL(C.dteal))}</g>`;
 const c=back((t-st+.15)/.25);if(c>0)s+=G(560,360,0,c*.62,ln('M-78 -60V-130C-78 -240 78 -240 78 -130V-60',C.ink,52)+ln('M-78 -60V-130C-78 -240 78 -240 78 -130V-60',C.teal,36)+el('M-150 -84H150Q164 -84 164 -70V120Q164 160 124 160H-124Q-164 160 -164 120V-70Q-164 -84 -150 -84Z',C.must,8)+ci(0,20,24,C.ink,0)+ln('M0 24V84',C.ink,20));
 s+=G(560,640,-2,back((t-e.m1-.3)/.3),el('M-330 -95H330V95H-330Z',C.white,7)+T(0,-18,58,'MINEURS :')+T(0,58,64,'ON GARDE TOUT !',C.red));
 s+=guy({...host,x:1130,y:856,s:1.08,e:r&&t>e.m2f?'wink':talk(t),headTilt:-3+2*b,...(t<st+.3?{L:{h:[-96,-268+6*b],k:[-116,-180],a:-4,t:'point'},R:hips.R}:{L:{h:[-60,-150],k:[-120,-120],a:70,t:'flat'},R:{h:[60,-150],k:[120,-120],a:-70,t:'flat'}})});
 return shake(t-st,s+curtain()+crowd(t,0))+irisIO(t,dur,1130,600)},

filrouge(t,{e,dur,talk}){
 const b=Math.sin(t*4.2),at=(k,f)=>mix(e[k],e[k+'f'],f),st=e.f2f+.05,go=ease((t-e.f3+.1)/1),x=mix(620,235,go),sc=mix(1.05,.84,go),bravo=at('f5',.5),ko=e.f5f+.1;let s=set(620);
 // les essais s'enchaînent sans fin : une demi-seconde de jonglage, une demi-seconde de chute
 const side=t>e.f3,T0=side?e.f3+.8:.5,k=Math.max(0,Math.floor((t-T0)/.95)),f=((t-T0)%.95+.95)%.95,n=side?52+k*37:[9,17,28,39,47,51][Math.min(5,k)];
 const suivants=[[zoe,e.f4-.3,at('f4',.95),3],[tom,at('f4',.95)+.1,99,5]];
 for(const[c,a,z,nb]of suivants)if(t>a){const u=ease((t-a)/.45),v=ease((t-z)/.45);if(v<1)s+=guy({...c,x:mix(mix(-160,680,u),1650,v),y:852,s:1,...(u<1||v>0?walk(t):cascade(t,nb==5?1.9:1.4,nb==5?360:260,nb)),e:'happy'})}
 let p;const barbe=cl((t-e.f4)/(bravo-e.f4));
 if(t<e.f3-.1&&t>e.f2)p={L:{h:[-104,-262],k:[-110,-180],a:-15,t:'open'},R:{h:[104,-262],k:[110,-180],a:15,t:'open'},e:'happy'};
 else if(go>0&&go<1)p={...walk(t),flip:1,e:'smile'};
 else if(t>=ko)p={...hips,e:'closed',shadow:0};
 else if(t>=bravo)p={...cascade(t,1.3),e:'happy',drop:4*Math.sin(t*9)};
 else p=f<.5?{...cascade(t,.95),e:side?'smug':'worry'}:{...oops(t),e:'worry'};
 // le fil rouge, noué à la taille
 if(t>st-.15){const u=ease((t-st+.15)/.3);const c=ease((t-ko)/.3),d=`M${x+60*c} ${852-110*sc*(1-c)-30*c}Q${mix(x,820,.5*u)} 880 ${mix(x,900,u)} 838T${mix(x,1320,u)} 842`;s+=ln(d,C.ink,13)+ln(d,C.red,6)}
 const noeud=t>st-.15?ln('M-52 -116Q0 -102 52 -116',C.ink,17)+ln('M-52 -116Q0 -102 52 -116',C.red,9)+el('M0 -108L-26 -126Q-32 -108 -26 -92ZM0 -108L26 -126Q32 -108 26 -92Z',C.red,4):'';
 const tombe=ease((t-ko)/.3)*88,dort=t>ko;
 s+=`<g transform="rotate(${tombe} ${x-40} ${mix(846,812,tombe/88)})">`+guy({...max,x,y:852,s:sc,...p,beard:barbe>.05?barbe:0,front:(p.front||'')+noeud})+'</g>';
 if(!dort&&t<bravo&&(t<e.f2||side&&go>=1)&&f>=.5&&t>T0)s+=dropped(f-.5,x);
 if(t>bravo)s+=stars(t-bravo,235,470,200);
 // compteur
 const cv=t<e.f2-.1?back((t-.5)/.25):side&&go>=1&&t<bravo?back((t-e.f3-.9)/.25):0;s+=carte(side?330:960,side?300:275,cv*(side?.8:1),'ESSAI N°',String(n),C.red,f/.3);
 if(t>bravo&&t<ko+.1)s+=burst(330,300,-5,.6*back((t-bravo)/.2)*(1-ease((t-ko)/.1)),'ENFIN !');
 if(dort)for(let i=0;i<3;i++){const q=(t*.8+i/3)%1;s+=T(500+q*60,740-q*150,34+q*34,'Z',C.ink,'l',`opacity="${Math.sin(q*Math.PI)}"`)}
 s+=guy({...host,x:1175,y:856,s:1.03,e:t>e.f5f+.4?'wink':talk(t),headTilt:-4+3*b,...(t>e.f3&&t<e.f3f?{L:{h:[-122,-190],k:[-90,-140],a:-80,t:'point'},R:hips.R}:present(b))})+curtain();
 s+=t<e.f3-.1?`<g opacity="${1-ease((t-e.f3+.35)/.2)}">${tampon(620,290,t-st,'FIL ROUGE',.8,-6)}</g>`:'';
 return shake(t-st,s+crowd(t,during(t,at('f1',.55),e.f2)?1:during(t,bravo,ko)?1:during(t,e.f4+.6,e.f5)?.4:0))+irisIO(t,dur,235,740)},
};
for(const[n,l]of[[2,1],[4,3]]){DRAW['vet'+n]=(t,o)=>DRAW.vetements(t,{...o,libre:l});DRAW['roue'+n]=(t,o)=>DRAW.roue(t,{...o,libre:l})}
DRAW.minvet=DRAW.minroue=DRAW.mineurs;

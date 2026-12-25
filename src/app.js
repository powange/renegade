// Lecteur : dessine 12 images/s, calées sur l'horloge du son. Tout est dans la page, rien ne vient d'internet.
const $=i=>document.getElementById(i),FPS=12,ecran=$('ecran'),dessin=$('dessin'),fx=$('fx'),g2=fx.getContext('2d');
const calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
// ---------- effet vieille télé
const FW=720,FH=540,alea=(s=>()=>((s=Math.imul(s^s>>>15,2246822519)+0x9e3779b9|0)>>>0)/4294967296)(7);
const toile=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
{const n=(w,h)=>{const c=toile(w,h),x=c.getContext('2d'),d=x.createImageData(w,h);for(let i=0;i<w*h;i++){d.data[i*4+3]=alea()*255}x.putImageData(d,0,0);return c};
 const m=$('masque').getContext('2d'),fl=toile(FW,FH),f=fl.getContext('2d',{willReadFrequently:true});
 f.imageSmoothingQuality='high';f.globalAlpha=.7;f.drawImage(n(9,7),0,0,FW,FH);f.globalAlpha=.35;f.drawImage(n(24,18),0,0,FW,FH);
 const nu=f.getImageData(0,0,FW,FH).data,d=m.createImageData(FW,FH),R0=36,mg=14;
 for(let y=0;y<FH;y++)for(let x=0;x<FW;x++){const i=(y*FW+x)*4,nx=(x/FW-.5)*2,ny=(y/FH-.5)*2;
  let a=Math.max(0,nx*nx*.55+ny*ny*.6-.35)*150+Math.max(0,nu[i+3]-128)*.3+(y%2?0:13);
  const qx=Math.max(Math.abs(x-FW/2)-(FW/2-mg-R0),0),qy=Math.max(Math.abs(y-FH/2)-(FH/2-mg-R0),0),bord=Math.hypot(qx,qy)-R0;
  a=Math.max(a,255*ease((bord+5)/8));d.data[i]=22;d.data[i+1]=18;d.data[i+2]=15;d.data[i+3]=Math.min(255,a)}
 m.putImageData(d,0,0)}
const grains=[0,1,2,3,4].map(()=>{const c=toile(FW,FH),x=c.getContext('2d'),d=x.createImageData(FW,FH);for(let i=0;i<FW*FH;i++){const v=alea()+alea()-1,p=v>0?250:20;d.data[i*4]=d.data[i*4+1]=d.data[i*4+2]=p;d.data[i*4+3]=Math.abs(v)*46}x.putImageData(d,0,0);return c});
function poussiere(k,t){g2.clearRect(0,0,FW,FH);g2.fillStyle=`rgba(236,226,201,${.05+.02*Math.sin(t*31)+.015*Math.sin(t*13.7)})`;g2.fillRect(0,0,FW,FH);g2.drawImage(grains[k%5],0,0);
 const r=(s=>()=>((s=Math.imul(s^s>>>13,1597334677)+0x6d2b79f5|0)>>>0)/4294967296)(k*7919+11);r();r();
 for(let i=2+r()*5;i>0;i--){g2.fillStyle=r()<.6?'rgba(250,245,230,.75)':'rgba(25,20,18,.8)';g2.beginPath();g2.ellipse(r()*FW,r()*FH,.6+r()*1.8,.6+r()*1.2,r()*3,0,7);g2.fill()}
 if(r()<.12){g2.strokeStyle='rgba(30,25,20,.6)';g2.beginPath();g2.arc(80+r()*560,60+r()*420,10+r()*30,r()*6,r()*6);g2.stroke()}
 const c=k%74;if((c>16&&c<40)||c>64){g2.fillStyle='rgba(250,245,230,.32)';g2.fillRect((c<50?490:210)+r()*3,0,1,FH)}}
const infos=id=>({e:META[id].ev,dur:META[id].dur,talk:t=>META[id].lip[Math.floor(t*FPS+.01)]=='1'?'happy':'smile'});
function image(id,t,k){dessin.innerHTML=DRAW[id](t,infos(id));const s=t+k*.01;dessin.style.transform=`translate(${(.14*Math.sin(s*9)+.08*Math.sin(s*23)).toFixed(3)}%,${(.2*Math.sin(s*7.3)+.13*Math.sin(s*29)).toFixed(3)}%) scale(1.016)`;poussiere(k,t)}
const flou=()=>{dessin.style.filter=`blur(${(dessin.clientWidth*.0009).toFixed(2)}px) saturate(.9)`};const ro=new ResizeObserver(flou);ro.observe(ecran);
// ---------- choix des règles (gardés d'une fois sur l'autre)
let choix={};try{choix=JSON.parse(localStorage.getItem('renegade-regles'))||{}}catch{}
const garde=()=>{try{localStorage.setItem('renegade-regles',JSON.stringify(choix))}catch{}};
// ordre choisi : l'accueil reste au début et « Place au jeu » à la fin ; une règle inconnue du choix gardé reprend sa place d'origine
const DEPART=LISTE.map(c=>c.id);
function range(ordre){const o=(Array.isArray(ordre)?ordre:[]).filter((id,i,a)=>DEPART.includes(id)&&!LISTE.find(c=>c.id==id).toujours&&a.indexOf(id)==i);
 DEPART.slice(1,-1).forEach((id,i)=>{if(!o.includes(id))o.splice(o.indexOf(DEPART[i])+1,0,id)});
 const l=[DEPART[0],...o,DEPART.at(-1)];LISTE.sort((a,b)=>l.indexOf(a.id)-l.indexOf(b.id))}
range(choix.ordre);
const essai=()=>['vet','roue'].includes(choix.essai)?choix.essai+(choix.depart==4?4:2):null;
const retire=c=>!!c.mineur&&choix.enfants===true,coche=c=>c.toujours||(c.option?choix[c.id]===true:choix[c.id]!==false),actif=c=>!retire(c)&&(c.choix?!!essai():coche(c)),vrai=c=>c.choix?{id:essai(),vignette:5}:c,
// précision « les mineurs n'enlèvent rien » : après les vêtements ou la roue, si elle est cochée et si les enfants ne sont pas interdits
mineurs=()=>!!essai()&&choix.enfants!==true&&choix.mineurs!==false,suite_=l=>l.flatMap(c=>c.choix&&mineurs()?[vrai(c),{id:'min'+choix.essai}]:[c.choix?vrai(c):c]),film_=()=>suite_(LISTE.filter(actif)),duree=l=>l.reduce((a,c)=>a+META[c.id].dur,0),mn=s=>{s=Math.round(s);return s<60?`${s} s`:`${Math.floor(s/60)} min ${String(s%60).padStart(2,'0')}`};
const radios=(n,l,o)=>`<div class="seg" role="radiogroup" aria-label="${l}" id="g-${n}">${o.map(([v,x])=>`<label for="${n}-${v}"><input type="radio" name="${n}" id="${n}-${v}" value="${v}"><span>${x}</span></label>`).join('')}</div>`;
const fleche=(d,c)=>`<button data-sens="${d}" aria-label="${d<0?'Monter':'Descendre'} : ${c.nom}"><svg viewBox="0 0 20 12" aria-hidden="true"><path d="${d<0?'M2 11L10 1L18 11Z':'M2 1L10 11L18 1Z'}"/></svg></button>`,ordre=c=>c.toujours?'<i></i>':`<div class="ordre" title="Glisser pour déplacer">${fleche(-1,c)}${fleche(1,c)}</div>`;
const ligne=c=>c.choix?`<li class="grp" data-r="${c.id}"><div><b>${c.nom}</b>${radios('essai','Règle des nouveaux essais',[['rien','Libres'],['vet','Vêtements'],['roue','Roue des contraintes']])}${radios('depart','Début de la règle',[['2','Dès le 2e essai'],['4','À partir du 4e']])}<label for="r-mineurs" id="mineurs"><input type="checkbox" role="switch" id="r-mineurs" data-id="mineurs" ${choix.mineurs!==false?'checked':''}><span><b>Précision pour les mineurs</b><small>Ils n’enlèvent jamais de vêtement</small></span></label></div><button data-voir="essai" id="voir-essai" aria-label="Voir seulement : ${c.nom}">Voir</button>${ordre(c)}</li>`:`<li data-r="${c.id}"><label for="r-${c.id}"><input type="checkbox" role="switch" id="r-${c.id}" data-id="${c.id}" ${coche(c)?'checked':''} ${c.toujours?'disabled':''}><span><b>${c.nom}</b><small>${c.toujours?'Toujours. ':''}${c.desc}</small></span></label><button data-voir="${c.id}" aria-label="Voir seulement : ${c.nom}">Voir</button>${ordre(c)}</li>`;
$('regles').innerHTML=LISTE.map(ligne).join('');
if(!['vet','roue'].includes(choix.essai))choix.essai='rien';choix.depart=choix.depart==4?4:2;$('essai-'+choix.essai).checked=$('depart-'+choix.depart).checked=true;
const bilan=()=>{$('aide').textContent=`Durée du film : ${mn(duree(film_()))}`;$('g-depart').hidden=$('voir-essai').disabled=!essai();$('mineurs').hidden=!essai()||choix.enfants===true;LISTE.forEach(c=>$('regles').querySelector(`[data-r="${c.id}"]`).hidden=retire(c))};bilan();
// ---------- ordre des règles : flèches, ou glisser depuis les flèches. On déplace toujours les voisines, jamais la ligne tenue : le doigt et le focus restent dessus
const regles=$('regles'),mobile=li=>li&&!LISTE.find(c=>c.id==li.dataset.r).toujours;
const voisine=(li,d)=>{do li=d<0?li.previousElementSibling:li.nextElementSibling;while(li?.hidden);return li};// saute les règles retirées
const place=(li,d)=>{const v=voisine(li,d);if(!mobile(v))return;const y=v.offsetTop,l=[...regles.children],i=l.indexOf(li),j=l.indexOf(v);d<0?li.after(...l.slice(j,i)):li.before(...l.slice(i+1,j+1));if(!calme)v.animate([{transform:`translateY(${y-v.offsetTop}px)`},{transform:'none'}],160);return v};
const visibles=()=>[...regles.children].filter(li=>mobile(li)&&!li.hidden);
function bouts(){const l=visibles();l.forEach((li,i)=>li.querySelectorAll('[data-sens]').forEach(b=>b.setAttribute('aria-disabled',i==(b.dataset.sens<0?0:l.length-1))));$('origine').hidden=LISTE.every((c,i)=>c.id==DEPART[i])}
function retiens(li){choix.ordre=[...regles.children].filter(mobile).map(x=>x.dataset.r);range(choix.ordre);garde();bouts();if(li)$('dit').textContent=`${LISTE.find(c=>c.id==li.dataset.r).nom} : place ${visibles().indexOf(li)+1} sur ${visibles().length}`}
let prise=null,glisse=false;
const suis=()=>{const {li}=prise,haut=()=>prise.y-prise.dy-regles.getBoundingClientRect().top;
 for(let n=0;n<LISTE.length;n++){const h=haut(),p=voisine(li,-1),s=voisine(li,1);if(mobile(p)&&h<p.offsetTop+p.offsetHeight/2)place(li,-1);else if(mobile(s)&&h+li.offsetHeight>s.offsetTop+s.offsetHeight/2)place(li,1);else break}
 li.style.transform=`translateY(${haut()-li.offsetTop}px)`};
const defile=()=>{if(!prise)return;const b=70,v=prise.y<b?prise.y-b:prise.y>innerHeight-b?prise.y-innerHeight+b:0;if(glisse&&v){scrollBy(0,Math.max(-14,Math.min(14,v/4)));suis()}requestAnimationFrame(defile)};
regles.addEventListener('pointerdown',e=>{glisse=false;if(prise||e.button||!e.target.closest('.ordre'))return;const li=e.target.closest('li');prise={li,id:e.pointerId,y0:e.clientY,y:e.clientY,dy:e.clientY-li.getBoundingClientRect().top};defile()});
addEventListener('pointermove',e=>{if(e.pointerId!=prise?.id)return;prise.y=e.clientY;if(!glisse&&Math.abs(prise.y-prise.y0)>6){glisse=true;prise.li.classList.add('tenue')}if(glisse)suis()});
const lache=e=>{if(e.pointerId!=prise?.id)return;const {li}=prise;prise=null;if(glisse){li.classList.remove('tenue');li.style.transform='';retiens(li)}};addEventListener('pointerup',lache);addEventListener('pointercancel',lache);
regles.addEventListener('click',e=>{const b=e.target.closest('[data-sens]');if(!b||(glisse&&e.detail))return;const li=b.closest('li'),y=li.offsetTop;if(!place(li,+b.dataset.sens))return;if(!calme)li.animate([{transform:`translateY(${y-li.offsetTop}px)`},{transform:'none'}],160);retiens(li)});
$('origine').onclick=()=>{delete choix.ordre;range();garde();LISTE.forEach(c=>regles.append(regles.querySelector(`[data-r="${c.id}"]`)));bouts();$('dit').textContent='Ordre de départ rétabli';regles.querySelector('[data-sens]').focus({preventScroll:true})};bouts();
// ---------- vignette d'attente
let vue={id:'intro',t0:performance.now(),de:3.8,a:6.9};
$('regles').addEventListener('change',e=>{const x=e.target,r=x.type=='radio',id=r?'essai':x.dataset.id;choix[r?x.name:id]=r?x.value:x.checked;garde();bilan();bouts();const c0=id=='mineurs'?{id:'min'+choix.essai,vignette:2,option:!mineurs()}:LISTE.find(c=>c.id==id);if(actif(c0)){const c=vrai(c0);vue={id:c.id,t0:performance.now(),de:c.vignette,a:Math.min(c.vignette+4,META[c.id].dur-.9)}}else vue={id:'intro',t0:performance.now(),de:3.8,a:6.9}});
// ---------- lecture
let ctx,sons={},film=null,dernier=-1;
const pret=(async()=>{ctx=new(window.AudioContext||window.webkitAudioContext)();await Promise.all(Object.keys(SONS).map(async id=>{const b=atob(SONS[id]),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);sons[id]=await new Promise((ok,ko)=>ctx.decodeAudioData(u.buffer,ok,ko))}))})();
pret.then(()=>{$('play').disabled=false;$('mot').textContent='Play'},()=>{$('mot').textContent='Son illisible';$('aide').textContent='Ce navigateur ne lit pas le son. Essaie avec Chrome, Edge ou Firefox à jour.'});
const coupe=()=>{film?.src.forEach(s=>{try{s.stop()}catch{}});if(film)film.src=[]};
function depuis(pos){coupe();film.pos0=pos;film.t0=ctx.currentTime+.12;for(const m of film.plan){const fin=m.debut+META[m.id].dur;if(fin<=pos)continue;const s=ctx.createBufferSource(),off=Math.max(0,pos-m.debut);s.buffer=sons[m.id];s.connect(ctx.destination);s.start(film.t0+Math.max(0,m.debut-pos),off,META[m.id].dur-off);film.src.push(s)}}
const temps=()=>Math.max(film.pos0,film.pos0+ctx.currentTime-film.t0-(ctx.outputLatency||0));
async function lance(liste){if(film)return;let d=0;film={src:[],plan:liste.map(c=>{const m={id:c.id,debut:d};d+=META[c.id].dur;return m})};film.total=d;film.pos0=0;film.t0=1e9;
 document.body.classList.add('joue');
 let plein=false;try{await (ecran.requestFullscreen?ecran.requestFullscreen():ecran.webkitRequestFullscreen());plein=!!(document.fullscreenElement||document.webkitFullscreenElement)}catch{}
 if(!film)return;if(!plein)ecran.classList.add('grand');flou();
 try{await pret;await ctx.resume()}catch{return stop()}
 if(film){depuis(0);$('pause').textContent='Pause'}}
function stop(){if(!film)return;coupe();film=null;document.body.classList.remove('joue','vu');ecran.classList.remove('grand');if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});ctx.resume();vue={id:'intro',t0:performance.now(),de:3.8,a:6.9};flou();$('play').focus()}
const pause=()=>{if(!film)return;if(ctx.state=='running'){ctx.suspend();$('pause').textContent='Reprendre'}else{ctx.resume();$('pause').textContent='Pause'}};
const saute=d=>{if(!film)return;const p=temps(),i=film.plan.findLastIndex(m=>m.debut<=p+.01);if(d>0){if(i+1<film.plan.length)depuis(film.plan[i+1].debut);else return stop()}else depuis(film.plan[Math.max(0,p-film.plan[i].debut<1.5?i-1:i)].debut);if(ctx.state!='running')pause()};
$('play').onclick=()=>lance(film_());$('regles').addEventListener('click',e=>{const id=e.target.dataset.voir;if(id)lance(suite_(LISTE.filter(c=>c.id==id&&(!c.choix||essai()))))});
$('pause').onclick=pause;$('suite').onclick=()=>saute(1);$('stop').onclick=stop;
document.addEventListener('fullscreenchange',()=>{flou();if(!document.fullscreenElement&&film&&!ecran.classList.contains('grand'))stop()});
document.addEventListener('keydown',e=>{if(!film)return;const k=e.key;if(k==' '){e.preventDefault();pause()}else if(k=='ArrowRight')saute(1);else if(k=='ArrowLeft')saute(-1);else if(k=='Escape')stop()});
let cache;const montre=()=>{if(!film)return;document.body.classList.add('vu');clearTimeout(cache);cache=setTimeout(()=>document.body.classList.remove('vu'),2200)};
ecran.addEventListener('pointermove',montre);ecran.addEventListener('pointerdown',montre);
function trame(){requestAnimationFrame(trame);
 if(film){const p=temps();if(p>=film.total)return stop();const k=Math.floor(p*FPS+.001);if(k==dernier)return;dernier=k;const m=film.plan.findLast(m=>m.debut<=k/FPS+.001)||film.plan[0];image(m.id,Math.min(k/FPS-m.debut,META[m.id].dur-.01),k);$('barre').style.width=p/film.total*100+'%'}
 else{const s=(performance.now()-vue.t0)/1000,k=Math.floor(s*FPS);if(k==dernier)return;dernier=k;let t=vue.de+k/FPS;if(calme)t=vue.de;else if(t>vue.a){if(vue.id!='intro'){vue={id:'intro',t0:performance.now(),de:3.8,a:6.9};return}t=vue.de+(k/FPS)%(vue.a-vue.de)}image(vue.id,t,calme?0:k)}}
trame();

// Lecteur : dessine 12 images/s, calées sur l'horloge du son. Tout est dans la page, rien ne vient d'internet.
const $=i=>document.getElementById(i),FPS=12,ecran=$('ecran'),dessin=$('dessin'),fx=$('fx'),fxg=fx.getContext('2d');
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
function poussiere(k,t,g2=fxg){g2.clearRect(0,0,FW,FH);g2.fillStyle=`rgba(236,226,201,${.05+.02*Math.sin(t*31)+.015*Math.sin(t*13.7)})`;g2.fillRect(0,0,FW,FH);g2.drawImage(grains[k%5],0,0);
 const r=(s=>()=>((s=Math.imul(s^s>>>13,1597334677)+0x6d2b79f5|0)>>>0)/4294967296)(k*7919+11);r();r();
 for(let i=2+r()*5;i>0;i--){g2.fillStyle=r()<.6?'rgba(250,245,230,.75)':'rgba(25,20,18,.8)';g2.beginPath();g2.ellipse(r()*FW,r()*FH,.6+r()*1.8,.6+r()*1.2,r()*3,0,7);g2.fill()}
 if(r()<.12){g2.strokeStyle='rgba(30,25,20,.6)';g2.beginPath();g2.arc(80+r()*560,60+r()*420,10+r()*30,r()*6,r()*6);g2.stroke()}
 const c=k%74;if((c>16&&c<40)||c>64){g2.fillStyle='rgba(250,245,230,.32)';g2.fillRect((c<50?490:210)+r()*3,0,1,FH)}}
const infos=id=>({e:META[id].ev,dur:META[id].dur,talk:t=>META[id].lip[Math.floor(t*FPS+.01)]=='1'?'happy':'smile'});
const tremble=s=>[.14*Math.sin(s*9)+.08*Math.sin(s*23),.2*Math.sin(s*7.3)+.13*Math.sin(s*29)]; // en % de l'image
function image(id,t,k){dessin.innerHTML=DRAW[id](t,infos(id))+sousTitre(id,t);const[x,y]=tremble(t+k*.01);dessin.style.transform=`translate(${x.toFixed(3)}%,${y.toFixed(3)}%) scale(1.016)`;poussiere(k,t)}
// ---------- sous-titres : dessinés dans l'image, donc aussi dans le MP4
const LANGUES=['fr','en','es'],echappe=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
// coupe au meilleur endroit proche du milieu : fin de phrase, sinon virgule, sinon espace
const coupeEn2=(s,seuil)=>{let b=-1,n=1e9;for(let i=8;i<s.length-8;i++)if(s[i]==' '){const p=s[i-1],c=Math.abs(i-s.length/2)+(/[!?.…:]/.test(p)?0:/,/.test(p)?6:seuil?30:8)+(/^[!?:»]/.test(s.slice(i+1))?99:0);if(c<n){n=c;b=i}}return b<0?[s]:[s.slice(0,b),s.slice(b+1)]};
function sousTitre(id,t){const l=LANGUES.indexOf(choix.st);if(l<0)return'';const L=META[id].st,i=L.findLastIndex(([a])=>t>=a-.05);if(i<0)return'';
 const[a,b,k]=L[i],fin=Math.min(b+.5,L[i+1]?.[0]??1e9);if(t>=fin)return'';let s=TEXTES[k][l];
 if(s.length>78){const[u,v]=coupeEn2(s,1);s=t<a+(b-a)*u.length/s.length?u:v??s}
 const ls=s.length>40?coupeEn2(s,0):[s];
 return ls.map((x,i)=>`<text x="720" y="${1012-(ls.length-1-i)*62}" font-size="${Math.min(54,2350/x.length)}" text-anchor="middle" class="l" fill="#fff8e8" stroke="#1d1613" stroke-width="13" stroke-linejoin="round" paint-order="stroke">${echappe(x)}</text>`).join('')}
const flou=()=>{dessin.style.filter=`blur(${(dessin.clientWidth*.0009).toFixed(2)}px) saturate(.9)`};const ro=new ResizeObserver(()=>requestAnimationFrame(flou));ro.observe(ecran);
// ---------- choix des règles (gardés d'une fois sur l'autre)
let choix={};try{choix=JSON.parse(localStorage.getItem('renegade-regles'))||{}}catch{}
// ---------- langue : la voix, les textes dessinés et cet écran
const nomme=(b,mot)=>{b.title=mot;b.setAttribute('aria-label',mot)}; // boutons à icône : le nom reste lisible au survol et par les lecteurs d'écran
const MOTS={fr:{titre:'Règles de la Renegade',regles:'Les règles de ce soir',play:'Play',charge:'Chargement',pause:'Pause',reprend:'Reprendre',avant:'Précédent',ligne:'Position dans le film',suite:'Suivant',stop:'Arrêter',voir:'Voir',seul:'Voir seulement : ',toujours:'Toujours. ',regleEssai:'Règle des nouveaux essais',libres:'Libres',vet:'Vêtements',roue:'Roue des contraintes',debut:'Début de la règle',d2:'Dès le 2e essai',d4:'À partir du 4e',min:'Précision pour les mineurs',minD:'Ils n’enlèvent jamais de vêtement',monter:'Monter',descendre:'Descendre',glisser:'Glisser pour déplacer',origine:'Remettre l’ordre de départ',remis:'Ordre de départ rétabli',place:'place',sur:'sur',duree:'Durée du film : ',langue:'Langue du film',st:'Sous-titres',aucun:'Aucun',mp4:'Exporter en MP4',annule:'Annuler l’export',prepare:'Préparation…',encours:'Export en cours : ',garde:'Garde cette page ouverte.',pret:'Vidéo prête : ',bloque:'Si rien ne s’est téléchargé, appuie ici : ',arret:'Export annulé.',rateH264:'Ce navigateur ne sait pas créer de MP4. Essaie avec Chrome, Edge ou Safari à jour, sur un ordinateur.',rate:'L’export a échoué. Essaie avec Chrome ou Edge à jour, sur un ordinateur.',son:'Son illisible',sonD:'Ce navigateur ne lit pas le son. Essaie avec Chrome, Edge ou Firefox à jour.',hors:'Télécharger la version sans internet',creer:'Créer sa propre règle',film:'Le film des règles'},
en:{titre:'Renegade rules',regles:'Tonight’s rules',play:'Play',charge:'Loading',pause:'Pause',reprend:'Resume',avant:'Previous',ligne:'Position in the film',suite:'Next',stop:'Stop',voir:'Watch',seul:'Watch only: ',toujours:'Always. ',regleEssai:'Rule for new tries',libres:'Free',vet:'Clothes',roue:'Wheel of challenges',debut:'Start of the rule',d2:'From the 2nd try',d4:'From the 4th',min:'Note about minors',minD:'They never take off any clothing',monter:'Move up',descendre:'Move down',glisser:'Drag to move',origine:'Restore the original order',remis:'Original order restored',place:'position',sur:'of',duree:'Film length: ',langue:'Film language',st:'Subtitles',aucun:'None',mp4:'Export as MP4',annule:'Cancel the export',prepare:'Preparing…',encours:'Exporting: ',garde:'Keep this page open.',pret:'Video ready: ',bloque:'If nothing was downloaded, press here: ',arret:'Export cancelled.',rateH264:'This browser cannot create MP4 files. Try an up-to-date Chrome, Edge or Safari on a computer.',rate:'The export failed. Try an up-to-date Chrome or Edge on a computer.',son:'Cannot read the sound',sonD:'This browser cannot read the sound. Try an up-to-date Chrome, Edge or Firefox.',hors:'Download the offline version',creer:'Create your own rule (in French)',film:'The film of the rules'}};
let M=MOTS.fr;const nom=c=>LG=='fr'?c.nom:c.en[0],desc=c=>LG=='fr'?c.desc:c.en[1];
if(!['fr','en'].includes(choix.langue))choix.langue='fr';if(!LANGUES.includes(choix.st))choix.st='non';
const garde=()=>{try{localStorage.setItem('renegade-regles',JSON.stringify(choix))}catch{}};
// ordre choisi : l'accueil reste au début et « Place au jeu » à la fin ; une règle inconnue du choix gardé reprend sa place d'origine
const DEPART=LISTE.map(c=>c.id);
function range(ordre){const o=(Array.isArray(ordre)?ordre:[]).filter((id,i,a)=>DEPART.includes(id)&&!LISTE.find(c=>c.id==id).toujours&&a.indexOf(id)==i);
 DEPART.slice(1,-1).forEach((id,i)=>{if(!o.includes(id))o.splice(o.indexOf(DEPART[i])+1,0,id)});
 const l=[DEPART[0],...o,DEPART.at(-1)];LISTE.sort((a,b)=>l.indexOf(a.id)-l.indexOf(b.id))}
range(choix.ordre);
const essai=()=>['vet','roue'].includes(choix.essai)?choix.essai+(choix.depart==4?4:2):null;
const retire=c=>!!c.mineur&&choix.enfants===true||!!c.maison&&!META[c.id],coche=c=>c.toujours||(c.option?choix[c.id]===true:choix[c.id]!==false),actif=c=>!retire(c)&&(c.choix?!!essai():coche(c)),vrai=c=>c.choix?{id:essai(),vignette:5}:c,
// précision « les mineurs n'enlèvent rien » : une fois, après la dernière séquence où l'on enlève un vêtement (vêtements, roue, ménage), si elle est cochée et si les enfants ne sont pas interdits
deshabille=()=>!!essai()||LISTE.some(c=>c.linge&&actif(c)),precise=()=>choix.enfants!==true&&choix.mineurs!==false,minId=()=>choix.essai=='roue'?'minroue':'minvet',suite_=l=>{const d=l.findLastIndex(c=>c.choix||c.linge);return l.flatMap((c,i)=>[c.choix?vrai(c):c,...(i==d&&precise()?[{id:minId()}]:[])])},film_=()=>suite_(LISTE.filter(actif)),duree=l=>l.reduce((a,c)=>a+META[c.id].dur,0),mn=s=>{s=Math.round(s);return s<60?`${s} s`:`${Math.floor(s/60)} min ${String(s%60).padStart(2,'0')}`};
const radios=(n,l,o)=>`<div class="seg" role="radiogroup" aria-label="${l}" id="g-${n}">${o.map(([v,x])=>`<label for="${n}-${v}"><input type="radio" name="${n}" id="${n}-${v}" value="${v}"><span>${x}</span></label>`).join('')}</div>`;
const fleche=(d,c)=>`<button data-sens="${d}" aria-label="${d<0?M.monter:M.descendre} : ${nom(c)}"><svg viewBox="0 0 20 12" aria-hidden="true"><path d="${d<0?'M2 11L10 1L18 11Z':'M2 1L10 11L18 1Z'}"/></svg></button>`,ordre=c=>c.toujours?'<i></i>':`<div class="ordre" title="${M.glisser}">${fleche(-1,c)}${fleche(1,c)}</div>`;
const ligne=c=>c.choix?`<li class="grp" data-r="${c.id}"><div><b>${nom(c)}</b>${radios('essai',M.regleEssai,[['rien',M.libres],['vet',M.vet],['roue',M.roue]])}${radios('depart',M.debut,[['2',M.d2],['4',M.d4]])}<label for="r-mineurs" id="mineurs"><input type="checkbox" role="switch" id="r-mineurs" data-id="mineurs" ${choix.mineurs!==false?'checked':''}><span><b>${M.min}</b><small>${M.minD}</small></span></label></div><button data-voir="essai" id="voir-essai" aria-label="${M.seul+nom(c)}">${M.voir}</button>${ordre(c)}</li>`:`<li data-r="${c.id}"><label for="r-${c.id}"><input type="checkbox" role="switch" id="r-${c.id}" data-id="${c.id}" ${coche(c)?'checked':''} ${c.toujours?'disabled':''}><span><b>${nom(c)}</b><small>${c.toujours?M.toujours:''}${desc(c)}</small></span></label><button data-voir="${c.id}" aria-label="${M.seul+nom(c)}">${M.voir}</button>${ordre(c)}</li>`;
if(!['vet','roue'].includes(choix.essai))choix.essai='rien';choix.depart=choix.depart==4?4:2;
const bilan=()=>{$('aide').textContent=M.duree+mn(duree(film_()));$('g-depart').hidden=$('voir-essai').disabled=!essai();$('mineurs').hidden=!deshabille()||choix.enfants===true;LISTE.forEach(c=>$('regles').querySelector(`[data-r="${c.id}"]`).hidden=retire(c))};
// ---------- ordre des règles : flèches, ou glisser depuis les flèches. On déplace toujours les voisines, jamais la ligne tenue : le doigt et le focus restent dessus
const regles=$('regles'),mobile=li=>li&&!LISTE.find(c=>c.id==li.dataset.r).toujours;
const voisine=(li,d)=>{do li=d<0?li.previousElementSibling:li.nextElementSibling;while(li?.hidden);return li};// saute les règles retirées
const place=(li,d)=>{const v=voisine(li,d);if(!mobile(v))return;const y=v.offsetTop,l=[...regles.children],i=l.indexOf(li),j=l.indexOf(v);d<0?li.after(...l.slice(j,i)):li.before(...l.slice(i+1,j+1));if(!calme)v.animate([{transform:`translateY(${y-v.offsetTop}px)`},{transform:'none'}],160);return v};
const visibles=()=>[...regles.children].filter(li=>mobile(li)&&!li.hidden);
function bouts(){const l=visibles();l.forEach((li,i)=>li.querySelectorAll('[data-sens]').forEach(b=>b.setAttribute('aria-disabled',i==(b.dataset.sens<0?0:l.length-1))));$('origine').hidden=LISTE.every((c,i)=>c.id==DEPART[i])}
function retiens(li){choix.ordre=[...regles.children].filter(mobile).map(x=>x.dataset.r);range(choix.ordre);garde();bouts();if(li)$('dit').textContent=`${nom(LISTE.find(c=>c.id==li.dataset.r))} : ${M.place} ${visibles().indexOf(li)+1} ${M.sur} ${visibles().length}`}
let prise=null,glisse=false;
const suis=()=>{const {li}=prise,haut=()=>prise.y-prise.dy-regles.getBoundingClientRect().top;
 for(let n=0;n<LISTE.length;n++){const h=haut(),p=voisine(li,-1),s=voisine(li,1);if(mobile(p)&&h<p.offsetTop+p.offsetHeight/2)place(li,-1);else if(mobile(s)&&h+li.offsetHeight>s.offsetTop+s.offsetHeight/2)place(li,1);else break}
 li.style.transform=`translateY(${haut()-li.offsetTop}px)`};
const defile=()=>{if(!prise)return;const b=70,v=prise.y<b?prise.y-b:prise.y>innerHeight-b?prise.y-innerHeight+b:0;if(glisse&&v){scrollBy(0,Math.max(-14,Math.min(14,v/4)));suis()}requestAnimationFrame(defile)};
regles.addEventListener('pointerdown',e=>{glisse=false;if(prise||e.button||!e.target.closest('.ordre'))return;const li=e.target.closest('li');prise={li,id:e.pointerId,y0:e.clientY,y:e.clientY,dy:e.clientY-li.getBoundingClientRect().top};defile()});
addEventListener('pointermove',e=>{if(e.pointerId!=prise?.id)return;prise.y=e.clientY;if(!glisse&&Math.abs(prise.y-prise.y0)>6){glisse=true;prise.li.classList.add('tenue')}if(glisse)suis()});
const lache=e=>{if(e.pointerId!=prise?.id)return;const {li}=prise;prise=null;if(glisse){li.classList.remove('tenue');li.style.transform='';retiens(li)}};addEventListener('pointerup',lache);addEventListener('pointercancel',lache);
regles.addEventListener('click',e=>{const b=e.target.closest('[data-sens]');if(!b||(glisse&&e.detail))return;const li=b.closest('li'),y=li.offsetTop;if(!place(li,+b.dataset.sens))return;if(!calme)li.animate([{transform:`translateY(${y-li.offsetTop}px)`},{transform:'none'}],160);retiens(li)});
$('origine').onclick=()=>{delete choix.ordre;range();garde();LISTE.forEach(c=>regles.append(regles.querySelector(`[data-r="${c.id}"]`)));bouts();$('dit').textContent=M.remis;regles.querySelector('[data-sens]').focus({preventScroll:true})};
// (ré)écrit tout l'écran dans la langue choisie
function affiche(){LG=choix.langue;M=MOTS[LG];META=METAS[LG];document.documentElement.lang=LG;document.title=M.titre;dessin.setAttribute('aria-label',M.film);
 document.querySelectorAll('[data-mot]').forEach(e=>e.textContent=M[e.dataset.mot]);document.querySelectorAll('[data-dit]').forEach(e=>nomme(e,M[e.dataset.dit]));
 regles.innerHTML=LISTE.map(ligne).join('');$('essai-'+choix.essai).checked=$('depart-'+choix.depart).checked=true;
 $('langues').innerHTML=`<b>${M.langue}</b>${radios('langue',M.langue,[['fr','Français'],['en','English']])}<b>${M.st}</b>${radios('st',M.st,[['non',M.aucun],['fr','Français'],['en','English'],['es','Español']])}`;$('langue-'+LG).checked=$('st-'+choix.st).checked=true;
 bilan();bouts()}
affiche();
// ---------- vignette d'attente
let vue={id:'intro',t0:performance.now(),de:3.8,a:6.9};
$('regles').addEventListener('change',e=>{const x=e.target,r=x.type=='radio',id=r?'essai':x.dataset.id;choix[r?x.name:id]=r?x.value:x.checked;garde();bilan();bouts();const c0=id=='mineurs'?{id:minId(),vignette:2,option:!precise()}:LISTE.find(c=>c.id==id);if(actif(c0)){const c=vrai(c0);vue={id:c.id,t0:performance.now(),de:c.vignette,a:Math.min(c.vignette+4,META[c.id].dur-.9)}}else vue={id:'intro',t0:performance.now(),de:3.8,a:6.9}});
// ---------- lecture
let ctx,sons,pret,film=null,dernier=-1;const parLangue={};
// une règle maison dont le son est illisible disparaît de la liste, sans bloquer le film
const prepare=async(id,l,sons)=>{if(METAS[l][id])try{const{buf,meta}=await mixeMaison(ctx,id,l);sons[id]=buf;METAS[l][id]=meta}catch(e){delete METAS[l][id];surErreur(id,e)}};
const decode=async l=>{ctx??=new(window.AudioContext||window.webkitAudioContext)();const sons={};await Promise.all(Object.keys(SONS[l]).map(async id=>{const b=atob(SONS[l][id]),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);sons[id]=await new Promise((ok,ko)=>ctx.decodeAudioData(u.buffer,ok,ko))}));for(const id in MAISON)await prepare(id,l,sons);return sons};
function charge(){const l=LG;$('play').disabled=$('mp4').disabled=true;$('mot').textContent=M.charge;pret=parLangue[l]??=decode(l);
 pret.then(s=>{if(l!=LG)return;sons=s;bilan();bouts();$('play').disabled=$('mp4').disabled=false;$('mot').textContent=M.play},()=>{if(l!=LG)return;$('mot').textContent=M.son;$('aide').textContent=M.sonD})}
charge();
$('langues').addEventListener('change',e=>{const x=e.target;choix[x.name]=x.value;garde();if(x.name=='langue'){affiche();charge();$('langue-'+LG).focus({preventScroll:true})}dernier=-1});
const coupe=()=>{film?.src.forEach(s=>{try{s.stop()}catch{}});if(film)film.src=[]};
function depuis(pos){coupe();film.pos0=pos;film.t0=ctx.currentTime+.12;for(const m of film.plan){const fin=m.debut+META[m.id].dur;if(fin<=pos)continue;const s=ctx.createBufferSource(),off=Math.max(0,pos-m.debut);s.buffer=sons[m.id];s.connect(ctx.destination);s.start(film.t0+Math.max(0,m.debut-pos),off,META[m.id].dur-off);film.src.push(s)}}
const temps=()=>Math.max(film.pos0,film.pos0+ctx.currentTime-film.t0-(ctx.outputLatency||0));
// téléphone : le film se met en paysage. Là où le navigateur refuse de tourner l'écran (iPhone), .couche tourne l'image tant que la page est en portrait
const telephone=()=>matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<600;
// l'écran ne se met pas en veille pendant le film. Le navigateur lève ce blocage quand on quitte la page : on le redemande au retour
let veille;const eveil=async()=>{if(!film||veille||!navigator.wakeLock)return;try{const v=veille=await navigator.wakeLock.request('screen');v.addEventListener('release',()=>{if(veille==v)veille=null});if(!film)dort()}catch{}},dort=()=>{const v=veille;veille=null;v?.release().catch(()=>{})};
document.addEventListener('visibilitychange',()=>{if(!document.hidden)eveil()});
async function lance(liste){if(film)return;let d=0;film={src:[],plan:liste.map(c=>{const m={id:c.id,debut:d};d+=META[c.id].dur;return m})};film.total=d;film.pos0=0;film.t0=1e9;
 $('reperes').innerHTML=film.plan.slice(1).map(m=>`<u style="left:${m.debut/d*100}%"></u>`).join('');$('ligne').setAttribute('aria-label',M.ligne);$('ligne').setAttribute('aria-valuemax',Math.round(d));situe(0);
 document.body.classList.add('joue');
 let plein=false;eveil();try{await (ecran.requestFullscreen?ecran.requestFullscreen({navigationUI:'hide'}):ecran.webkitRequestFullscreen());plein=!!(document.fullscreenElement||document.webkitFullscreenElement)}catch{}
 if(!film)return;if(!plein)ecran.classList.add('grand');
 if(telephone()){try{await screen.orientation.lock('landscape')}catch{}if(!film)return;ecran.classList.add('couche')}flou();
 try{sons=await pret;await ctx.resume()}catch{return stop()}
 if(film){depuis(0);marche(true)}}
function stop(){if(!film)return;coupe();film=null;dort();clearTimeout(cache);try{screen.orientation.unlock()}catch{}document.body.classList.remove('joue','vu');ecran.classList.remove('grand','couche');if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});ctx.resume();vue={id:'intro',t0:performance.now(),de:3.8,a:6.9};flou();$('play').focus()}
// le bouton montre ce qu'il va faire : pause pendant la lecture, lecture pendant la pause
const marche=oui=>{$('pause').classList.toggle('arret',!oui);nomme($('pause'),oui?M.pause:M.reprend)};
const pause=()=>{if(!film)return;const joue=ctx.state=='running';if(joue)ctx.suspend();else ctx.resume();marche(!joue)};
const saute=d=>{if(!film)return;const p=temps(),i=film.plan.findLastIndex(m=>m.debut<=p+.01);if(d>0){if(i+1<film.plan.length)depuis(film.plan[i+1].debut);else return stop()}else depuis(film.plan[Math.max(0,p-film.plan[i].debut<1.5?i-1:i)].debut);if(ctx.state!='running')pause()};
$('play').onclick=()=>lance(film_());$('regles').addEventListener('click',e=>{const id=e.target.dataset.voir;if(id)lance(suite_(LISTE.filter(c=>c.id==id&&(!c.choix||essai()))))});
// ligne de temps : un clic va à cet instant ; en glissant, l'image suit et le son reprend quand on lâche. En pause, on reste en pause
const nomClip=id=>{const c=LISTE.find(c=>c.id==id);return c?nom(c):id.startsWith('min')?M.min:id.startsWith('roue')?M.roue:M.vet},minutes=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
function situe(p){const u=p/film.total*100+'%',n=nomClip(film.plan.findLast(m=>m.debut<=p+.001).id),h=minutes(p),l=$('ligne');$('barre').style.width=$('pouce').style.left=u;const t=`${h} / ${minutes(film.total)}`;if($('heure').textContent!=t||$('ou').textContent!=n){$('heure').textContent=t;$('ou').textContent=n;l.setAttribute('aria-valuenow',Math.floor(p));l.setAttribute('aria-valuetext',`${h}, ${n}`)}}
const vers=p=>depuis(Math.max(0,Math.min(film.total-.3,p)));
{const l=$('ligne'),lis=e=>{const r=l.getBoundingClientRect();return Math.max(0,Math.min(1,r.height>r.width?(e.clientY-r.top)/r.height:(e.clientX-r.left)/r.width))*film.total},tiens=e=>{film.pos0=Math.min(film.total-.3,lis(e));film.t0=1e9};
 l.addEventListener('mousedown',e=>e.preventDefault()); // la ligne ne prend pas le focus : les flèches du clavier continuent de changer de règle
 l.addEventListener('pointerdown',e=>{if(!film||e.button||film.doigt!=null)return;l.setPointerCapture(e.pointerId);film.doigt=e.pointerId;coupe();tiens(e)});
 l.addEventListener('pointermove',e=>{if(film&&film.doigt===e.pointerId)tiens(e)});
 const lache=e=>{if(!film||film.doigt!==e.pointerId)return;film.doigt=null;vers(film.pos0);montre()};l.addEventListener('pointerup',lache);l.addEventListener('pointercancel',lache)}
$('avant').onclick=()=>saute(-1);$('pause').onclick=pause;$('suite').onclick=()=>saute(1);$('stop').onclick=stop;
document.addEventListener('fullscreenchange',()=>{flou();if(!document.fullscreenElement&&film&&!ecran.classList.contains('grand'))stop()});
document.addEventListener('keydown',e=>{if(!film)return;const k=e.key,pas=e.target.id=='ligne'&&{ArrowLeft:-5,ArrowDown:-5,ArrowRight:5,ArrowUp:5}[k];montre();if(pas){e.preventDefault();vers(temps()+pas)}else if(k==' '){e.preventDefault();pause()}else if(k=='ArrowRight')saute(1);else if(k=='ArrowLeft')saute(-1);else if(k=='Escape')stop()});
let cache,delai=2200,clic={t:-1e9};const montre=()=>{if(!film)return;document.body.classList.add('vu');clearTimeout(cache);cache=setTimeout(()=>film&&(film.doigt!=null||ctx.state!='running')?montre():document.body.classList.remove('vu'),delai)};
// un appui sur la vidéo affiche ou masque les commandes, sans toucher à la lecture. À la souris, elles reviennent aussi quand on la bouge
ecran.addEventListener('pointermove',e=>{if(e.pointerType=='touch'||(performance.now()-clic.t<600||Math.hypot(e.clientX-clic.x,e.clientY-clic.y)<12))return;clic={t:-1e9};delai=2200;montre()});
ecran.addEventListener('pointerdown',e=>{delai=e.pointerType=='touch'?4000:2200});
ecran.addEventListener('click',e=>{if(!film)return;if(e.target.closest('button,#ligne')||!document.body.classList.contains('vu'))return montre();clearTimeout(cache);document.body.classList.remove('vu');clic={t:performance.now(),x:e.clientX,y:e.clientY}});
function trame(){requestAnimationFrame(trame);if(exporte)return;
 if(film){const p=temps();if(p>=film.total)return stop();const k=Math.floor(p*FPS+.001);if(k==dernier)return;dernier=k;const m=film.plan.findLast(m=>m.debut<=k/FPS+.001)||film.plan[0];image(m.id,Math.min(k/FPS-m.debut,META[m.id].dur-.01),k);situe(p)}
 else if(vue.pose){const t=vue.pose(),k=Math.floor(t*FPS+.001);if(k!=dernier){dernier=k;image(vue.id,k/FPS,k)}} // atelier
 else{const s=(performance.now()-vue.t0)/1000,k=Math.floor(s*FPS);if(k==dernier)return;dernier=k;let t=vue.de+k/FPS;if(calme)t=vue.de;else if(t>vue.a){if(vue.id!='intro'){vue={id:'intro',t0:performance.now(),de:3.8,a:6.9};return}t=vue.de+(k/FPS)%(vue.a-vue.de)}image(vue.id,t,calme?0:k)}}

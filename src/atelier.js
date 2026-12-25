// Atelier : aperçu d'une règle maison pendant qu'on l'écrit (python3 kit.py atelier ma-regle). Absent du site.
const VU=ATELIER.id,zone=document.createElement('section');zone.id='atelier';
const ech=s=>echappe(String(s)).replace(/"/g,'&quot;');
zone.innerHTML=`<h1>Atelier</h1><p id="a-err" role="alert" hidden></p>
<div id="a-cmd"><button id="a-play">Lire</button><output id="a-t"></output></div>
<div id="a-piste"><div id="a-blocs"></div><div id="a-sons"></div><i id="a-tete"></i></div><input id="a-pos" type="range" min="0" step="any" value="0" aria-label="Position dans la séquence">
<p id="a-repere"></p><ol id="a-phrases"></ol><p id="a-note">L’aperçu se met à jour à chaque enregistrement de <b>regle.json</b> ou de <b>dessin.js</b>. Ta règle est aussi dans la liste, plus bas : Play lance le film complet.</p>`;
$('regie').prepend(zone);
const st=document.createElement('style');st.textContent=`#atelier{display:flex;flex-direction:column;gap:10px;border-bottom:5px solid var(--ink);padding-bottom:18px;margin-bottom:8px}#atelier p{margin:0;font-size:14px}#a-err{background:var(--red);color:#fff8e8;padding:12px;border-radius:12px;font-family:monospace;white-space:pre-wrap}#a-err[hidden]{display:none}#a-cmd{display:flex;gap:14px;align-items:center;font:400 19px Lil}
#a-piste{position:relative;height:96px;border:4px solid var(--ink);border-radius:12px;background:var(--pale);overflow:hidden}#a-blocs span{position:absolute;top:6px;height:34px;background:var(--red);color:#f6efdc;border-radius:7px;font:400 17px/34px Lil;padding:0 8px;overflow:hidden}#a-sons button{position:absolute;min-height:22px;padding:0 5px;border:0;border-left:4px solid var(--ink);border-radius:0 7px 7px 0;background:var(--must);font:13px/22px sans-serif;white-space:nowrap}#a-tete{position:absolute;top:0;bottom:0;width:3px;background:var(--ink);pointer-events:none}
#a-pos{width:100%;height:28px;border:0;background:none;appearance:auto;accent-color:var(--red)}#a-pos::after{content:none}#a-phrases{margin:0;padding-left:22px}#a-phrases li{margin:0 0 10px}#a-phrases div{display:flex;flex-wrap:wrap;gap:6px;margin-top:4px}#a-phrases button{min-height:34px;font-size:14px;border-width:3px;padding:0 10px}#a-phrases .on{background:var(--red);color:#f6efdc}`;document.head.append(st);
let ici=+sessionStorage.getItem('a-pos')||0,src=null,depart=0,buf=null,erreurs={};
const avis=()=>{const x=Object.values(erreurs).filter(Boolean);$('a-err').hidden=!x.length;$('a-err').textContent=x.join('\n')};
const signale=(k,x)=>{if(erreurs[k]!=x){erreurs[k]=x;avis()}};
const ou=e=>{const l=/<anonymous>:(\d+)/.exec(e.stack)?.[1];return`dessin.js${l?', ligne '+l:''} : ${e.message}`};
surErreur=(id,e)=>{console.error(e);e.name=='EncodingError'?signale('son','Un son ou une phrase est illisible : '+e.message):signale('dessin',ou(e))};
// le navigateur ne donne la ligne d'une faute de frappe que pour un vrai script : on le lui fait relire, il ne s'exécute pas
const faute=source=>new Promise(ok=>{const x=document.createElement('script'),f=e=>{e.preventDefault();ok(e.lineno)};addEventListener('error',f);x.textContent=source;document.head.append(x);x.remove();removeEventListener('error',f);ok(0)});
const pos=()=>{const d=META[VU]?.dur??1,t=src?Math.max(ici,ici+ctx.currentTime-depart):ici;if(src&&t>=d){arrete();ici=0;return 0}return Math.min(t,d-.01)};
function arrete(){if(src){ici=Math.max(0,ici+ctx.currentTime-depart);try{src.stop()}catch{}src=null}$('a-play').textContent='Lire'}
function va(t){const j=!!src;arrete();ici=Math.max(0,t);sessionStorage.setItem('a-pos',ici);montreIci();if(j)lis()}
async function lis(){await ctx.resume();if(!sons?.[VU])return;src=ctx.createBufferSource();src.buffer=sons[VU];src.connect(ctx.destination);depart=ctx.currentTime+.05;src.start(depart,ici);$('a-play').textContent='Pause'}
function montreIci(){vue={id:VU,pose:()=>pos()};dernier=-1}
$('a-play').onclick=()=>{if(src)return arrete();montreIci();lis()};$('a-pos').oninput=e=>va(+e.target.value);
$('play').addEventListener('click',arrete,true);
async function demande(q,corps){const r=await fetch(q,{method:'POST',headers:{'X-Atelier':'1'},body:corps});if(!r.ok)signale('outil',await r.text());else{signale('outil','');vois()}}
let micro=null;
async function enregistre(n,b){if(micro)return micro.stop();try{const f=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:true,autoGainControl:true}}),m=micro=new MediaRecorder(f),p=[];const l=LG;
 m.ondataavailable=e=>p.push(e.data);m.onstop=async()=>{micro=null;f.getTracks().forEach(t=>t.stop());b.textContent='Enregistrer au micro';b.classList.remove('on');const a=await ctx.decodeAudioData(await new Blob(p).arrayBuffer());await demande(`/voix?langue=${l}&n=${n}`,wav(a))};m.start();b.textContent='Arrêter l’enregistrement';b.classList.add('on')}catch(e){signale('outil','Micro : '+e.message)}}
function wav(a){const x=a.getChannelData(0),d=new DataView(new ArrayBuffer(44+x.length*2)),t=(o,s)=>[...s].forEach((c,i)=>d.setUint8(o+i,c.charCodeAt(0)));t(0,'RIFF');d.setUint32(4,36+x.length*2,true);t(8,'WAVEfmt ');d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,1,true);d.setUint32(24,a.sampleRate,true);d.setUint32(28,a.sampleRate*2,true);d.setUint16(32,2,true);d.setUint16(34,16,true);t(36,'data');d.setUint32(40,x.length*2,true);x.forEach((v,i)=>d.setInt16(44+i*2,Math.max(-1,Math.min(1,v))*32767,true));return d.buffer}
let prises={};
function remplit(){const d=MAISON[VU].def,m=META[VU],k=['fr','en'].indexOf(LG);
 $('a-phrases').innerHTML=d.phrases.map((p,i)=>`<li>${ech(p[LG]||'(pas de texte '+LG+')')}<div><button data-mic="${i+1}">Enregistrer au micro</button>${(prises[LG]?.[i+1]||[]).map((f,j)=>`<button data-ecoute="${ech(f)}">Écouter la prise ${j+1}</button><button data-choisit="${ech(f)}" data-n="${i+1}">Garder la ${j+1}</button>`).join('')}</div></li>`).join('');
 if(!m){$('a-blocs').innerHTML=$('a-sons').innerHTML='';return}
 const pc=t=>Math.max(0,t/m.dur*100);$('a-pos').max=m.dur;$('a-blocs').innerHTML=m.st.map(([a,b],i)=>`<span style="left:${pc(a)}%;width:${pc(b-a)}%">${i+1}</span>`).join('');
 $('a-sons').innerHTML=(d.sons||[]).map((s,i)=>{const p='p'+(s.phrase??1),u=s.moment=='fin'?1:typeof s.moment=='number'?s.moment:0,t=mix(m.ev[p],m.ev[p+'f'],u)+(s.decalage??0);return`<button data-t="${t}" style="left:${pc(t)}%;top:${42+i%2*23}px">${ech(s.son)}</button>`}).join('')}
zone.addEventListener('click',e=>{const b=e.target.closest('button'),d=b?.dataset;if(!d)return;if(d.t)va(+d.t);if(d.mic)enregistre(+d.mic,b);if(d.ecoute)new Audio('/prise?f='+encodeURIComponent(d.ecoute)).play();if(d.choisit)demande(`/garde?langue=${LG}&n=${d.n}&f=${encodeURIComponent(d.choisit)}`)});
$('a-piste').addEventListener('click',e=>{if(e.target.closest('button')||!META[VU])return;const r=$('a-piste').getBoundingClientRect();va((e.clientX-r.left)/r.width*META[VU].dur)});
(function tic(){requestAnimationFrame(tic);const m=META[VU];if(!m)return;const t=pos();$('a-tete').style.left=t/m.dur*100+'%';if(src)$('a-pos').value=t;const i=m.st.findIndex(([a,b])=>t>=a&&t<=b);
 $('a-t').textContent=`${t.toFixed(2)} s sur ${m.dur.toFixed(2)}`;let q=m.st.findLastIndex(([a])=>t>=a);$('a-repere').textContent=i>=0?`Ici : phrase ${i+1}, moment ${((t-m.st[i][0])/(m.st[i][1]-m.st[i][0])).toFixed(2)}`:q<0?`Ici : ${(m.st[0][0]-t).toFixed(2)} s avant la phrase 1 (decalage ${(t-m.st[0][0]).toFixed(2)})`:`Ici : ${(t-m.st[q][1]).toFixed(2)} s après la phrase ${q+1} (moment "fin", decalage ${(t-m.st[q][1]).toFixed(2)})`})();
// ---------- recharge la règle quand un fichier change
let marque=null,enCours=false;
async function vois(){if(enCours)return;enCours=true;try{const x=await fetch('/regle?marque='+encodeURIComponent(marque??''));if(!x.ok)throw Error(await x.text());const r=await x.json();signale('serveur','');
  if(r.marque!=marque&&!micro){marque=r.marque;prises=r.prises||{};signale('fichier',(r.erreurs||[]).join('\n'));if(r.regle){const etait=!!src;arrete();const m={def:r.regle,voix:r.voix};Object.assign(KIT,r.kit);
    try{m.dessin=r.dessin==null?null:eval('(()=>{'+r.dessin+'\nreturn dessine})()');signale('dessin','')}catch(e){m.dessin=MAISON[VU]?.dessin??(()=>'');const l=e instanceof SyntaxError?await faute(r.dessin):0;signale('dessin',l?`dessin.js, ligne ${l} : ${e.message}`:ou(e))}
    for(const k in KIT)if(k.startsWith(VU+'/')&&!(k in r.kit))delete KIT[k];
    MAISON[VU]=m;signale('son','');installe(VU);if(!DEPART.includes(VU)){DEPART.splice(LISTE.findIndex(c=>c.id==VU),0,VU);range(choix.ordre)}await pret;await Promise.all(['fr','en'].map(l=>parLangue[l]?.then(s=>prepare(VU,l,s))));affiche();
    const manque=(m.voix[LG]||[]).flatMap((v,i)=>v?[]:[i+1]);signale('voix',!META[VU]?'':manque.length?`Voix à faire (${LG=='fr'?'français':'anglais'}) : phrase ${manque.join(', ')}. En attendant, l’aperçu est sans voix et sa durée est estimée.\nEnregistre-toi au micro ci-dessous, ou lance  python3 kit.py voix ${VU}${LG=='en'?' --langue en':''}`:'');
    if(META[VU]){ici=Math.min(ici,META[VU].dur-.1);if(!film){montreIci();if(etait)lis()}}}remplit()}
 }catch(e){signale('serveur','L’atelier ne répond pas. S’il est arrêté, relance  python3 kit.py atelier '+VU+'\n('+e.message+')')}finally{enCours=false}}
$('langues').addEventListener('change',()=>{arrete();marque=null;vois()});
choix[VU]=true;$('a-pos').value=ici;pret.finally(()=>{vois();setInterval(vois,700)});

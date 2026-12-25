// Règles maison (dossier regles/) : build.py remplit MAISON (regle.json, dessin.js ou « scene », voix) et KIT (les sons utilisés).
// Le son est mélangé ici, dans le navigateur, avec le même traitement que audio.py : une phrase ou un volume changé s'entend tout de suite.
let surErreur=(id,e)=>console.error('Règle '+id,e); // l'atelier et test.js s'y branchent
// repères provisoires, d'après la longueur des phrases : remplacés par les vrais quand le son est prêt
function repere(d,id,durees){const ev={},st=[];let t=d.debut??1;durees.forEach((x,i)=>{ev['p'+(i+1)]=t;ev[`p${i+1}f`]=t+x;st.push([t,t+x,`${id}-${i+1}`]);t+=x+(i<durees.length-1?d.phrases[i].pause??.6:0)});
 return{ev,st,dur:Math.ceil((t+(d.fin??1.6))*FPS_-1e-6)/FPS_}}
const FPS_=12,duree0=(p,l)=>Math.max(.8,(p[l]||p.fr).length/15),estime=(d,id,l)=>{const m=repere(d,id,d.phrases.map(p=>duree0(p,l)));m.lip=Array.from({length:Math.round(m.dur*FPS_)},(_,k)=>m.st.some(([a,b])=>k/FPS_>=a&&k/FPS_<b&&k%3)?1:0).join('');return m};
function installe(id){const m=MAISON[id],d=m.def;
 d.phrases.forEach((p,i)=>TEXTES[`${id}-${i+1}`]=[p.fr,p.en||p.fr,p.es||p.fr]);
 for(const k in d.textes||{})DESSINS[k]=d.textes[k];
 for(const l in METAS)if(m.voix[l]?.length)METAS[l][id]=estime(d,id,l);else delete METAS[l][id];
 DRAW[id]=(t,{e,dur,talk})=>{const q=(n,f)=>{if(!(`p${n}` in e))throw Error(`la phrase ${n} n'existe pas (il y en a ${d.phrases.length})`);return e[`p${n}`+f]},debut=n=>q(n,''),fin=n=>q(n,'f');
  try{return(m.dessin||((t,r)=>dessineScene(d.scene,t,r)))(t,{debut,fin,dans:(n,u)=>mix(debut(n),fin(n),u),dur,parle:talk})}catch(err){surErreur(id,err);return''}};
 const par=(x,mot)=>x+(d.auteur?` (${mot} ${d.auteur})`:''),c={id,nom:d.nom.fr,desc:par(d.description.fr,'par'),en:[d.nom.en||d.nom.fr,par(d.description.en||d.description.fr,'by')],option:1,maison:1,mineur:d.mineur,vignette:d.vignette??1.5};
 const la=LISTE.findIndex(c=>c.id==id),apres=LISTE.findIndex(c=>c.id==d.apres);if(la>=0)LISTE[la]=c;else LISTE.splice(apres<0?LISTE.length-1:apres+1,0,c)}
Object.keys(MAISON).forEach(installe);
const octets=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer};
const lisSon=(ctx,s)=>new Promise((ok,ko)=>ctx.decodeAudioData(octets(s),ok,ko)).then(b=>{const x=new Float32Array(b.length);for(let c=0;c<b.numberOfChannels;c++){const d=b.getChannelData(c);for(let i=0;i<x.length;i++)x[i]+=d[i]/b.numberOfChannels}return x});
// passe-haut puis passe-bas (Butterworth, ordre 2)
function bande(x,sr,bas,haut){const y=Float32Array.from(x);for(const[f,h]of[[bas,1],[haut,0]]){const w=2*Math.PI*f/sr,c=Math.cos(w),a=Math.sin(w)/Math.SQRT2,a0=1+a,b1=h?-(1+c):1-c,b0=Math.abs(b1)/2/a0,B1=b1/a0,a1=-2*c/a0,a2=(1-a)/a0;let x1=0,x2=0,y1=0,y2=0;
  for(let i=0;i<y.length;i++){const v=y[i],r=b0*v+B1*x1+b0*x2-a1*y1-a2*y2;x2=x1;x1=v;y2=y1;y1=r;y[i]=r}}return y}
// une phrase : silences du bord coupés, volume ramené à celui de la voix du film
function phraseNette(v,sr){const n=Math.round(sr*.01),e=new Float32Array(v.length);let s=0;for(let i=0;i<v.length;i++){s+=v[i]*v[i];if(i>=n)s-=v[i-n]*v[i-n];e[Math.max(0,i-(n>>1))]=Math.sqrt(Math.max(0,s)/n)}
 const seuil=.06*Float32Array.from(e).sort()[Math.floor(e.length*.97)];let a=0,b=e.length-1;while(a<b&&e[a]<=seuil)a++;while(b>a&&e[b]<=seuil)b--;
 const x=v.slice(Math.max(0,a-Math.round(.016*sr)),b+Math.round(.041*sr));let pic=0,q=0,c=0;for(const u of x)pic=Math.max(pic,Math.abs(u));for(const u of x)if(Math.abs(u)>.03*pic){q+=u*u;c++}
 const g=c?NIVEAU/Math.sqrt(q/c):0,i0=Math.round(.009*sr),i1=Math.round(.02*sr);for(let i=0;i<x.length;i++)x[i]=Math.max(-1.1,Math.min(1.1,x[i]*g*Math.min(1,i/i0,(x.length-1-i)/i1)));return x}
const NIVEAU=.1623;
async function mixeMaison(ctx,id,langue){const m=MAISON[id],d=m.def,sr=ctx.sampleRate,voix=await Promise.all(m.voix[langue].map(s=>s?lisSon(ctx,s):null)).then(l=>l.map((v,i)=>v?phraseNette(v,sr):new Float32Array(Math.round(sr*duree0(d.phrases[i],langue)))));
 const{ev,st,dur}=repere(d,id,voix.map(v=>v.length/sr)),N=Math.round(dur*sr),V=new Float32Array(N),F=new Float32Array(N),O=new Float32Array(N);voix.forEach((v,i)=>V.set(v.subarray(0,N-Math.round(ev['p'+(i+1)]*sr)),Math.round(ev['p'+(i+1)]*sr)));
 let lip='';for(let k=0;k<Math.round(dur*12);k++){let q=0;const a=Math.round(k*sr/12),b=Math.min(N,Math.round((k+1)*sr/12));for(let i=a;i<b;i++)q+=V[i]*V[i];lip+=Math.sqrt(q/(b-a))>.055?1:0}
 for(const s of d.sons||[]){const propre=`${id}/${s.son}` in KIT,x=await lisSon(ctx,KIT[propre?`${id}/${s.son}`:s.son]),p='p'+(s.phrase??1),u=s.moment=='fin'?1:s.moment=='debut'||s.moment==null?0:s.moment,i0=Math.round((mix(ev[p],ev[p+'f'],u)+(s.decalage??0))*sr),cible=s.son.startsWith('musique-')?O:F,g=propre?(s.volume??.4)/(x.reduce((a,v)=>Math.max(a,Math.abs(v)),0)||1):2*(s.volume??(cible==O?1:.4)); // les sons du kit sont enregistrés à la moitié de leur niveau
  for(let i=Math.max(0,-i0);i<x.length&&i0+i<N;i++)cible[i0+i]+=x[i]*g}
 // même chaîne que audio.py : voix de vieux poste, musique qui baisse sous la voix, souffle, craquements, léger pleurage
 const vf=bande(V,sr,130,6800),ff=bande(F,sr,70,7500),of=bande(O,sr,90,6200),pas=Math.round(sr/100),n=Math.ceil(N/pas)+1,parle=new Float32Array(n);for(let k=0;k<n;k++)parle[k]=Math.abs(Math.tanh(1.3*(vf[k*pas]||0))*.8)>.03?1:0;
 const env=parle.map((_,k)=>{let s=0;for(let j=-25;j<25;j++)s+=parle[k+j]||0;return Math.min(1,s/50*2.5)}),br=new Float32Array(N),cr=new Float32Array(N);for(let i=0;i<N;i++)br[i]=(Math.random()+Math.random()+Math.random()-1.5)*2;for(let i=0;i<dur*3;i++)cr[Math.floor(Math.random()*N)]=Math.random()*.6-.3;
 const bf=bande(br,sr,500,6000),cf=bande(cr,sr,800,7000),X=new Float32Array(N);for(let i=0;i<N;i++){const k=i/pas,j=Math.floor(k),e=mix(env[j],env[Math.min(n-1,j+1)],k-j);X[i]=Math.tanh(1.3*vf[i])*.8+Math.tanh(1.1*of[i])*(.62*(1-e)+.19*e)+ff[i]+bf[i]*.0022+cf[i]}
 const buf=ctx.createBuffer(1,N,sr),y=buf.getChannelData(0);let pic=0;for(let i=0;i<N;i++){const p=Math.max(0,Math.min(N-1.001,i+14*sr/44100*Math.sin(2*Math.PI*.55*i/sr))),j=Math.floor(p);y[i]=mix(X[j],X[j+1],p-j)*.82;pic=Math.max(pic,Math.abs(y[i]))}
 if(pic>.97)for(let i=0;i<N;i++){const a=Math.abs(y[i]);if(a>.8)y[i]=Math.sign(y[i])*(.8+.17*Math.tanh((a-.8)/.17))}
 return{buf,meta:{dur,ev,lip,st}}}

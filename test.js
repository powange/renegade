// node test.js : dessine toutes les images, dans les deux langues, et vérifie les textes et les sous-titres
// node test.js --regles ma-regle : seulement ces règles maison. Leur durée est estimée d'après les textes (test-navigateur.js fait le vrai mélange du son)
const fs=require('fs'),lis=f=>fs.readFileSync(__dirname+'/'+f,'utf8'),json=f=>JSON.parse(lis(f)),i=process.argv.indexOf('--regles');
const maison=i>0?process.argv.slice(i+1):fs.readdirSync(__dirname+'/regles').filter(d=>fs.existsSync(`${__dirname}/regles/${d}/regle.json`));
let faux=0;const bad=(...x)=>{faux=1;console.log('BAD',...x)},M={},META0={};for(const l of['fr','en'])M[l]=json(`out/${l}/meta.json`);for(const l in M)META0[l]=Object.keys(M[l]);
const T=json('src/textes.json');
const src=`const R=(()=>{const module={};${lis('src/rig.js')};return module.exports})();${lis('src/scenes.js')}${lis('src/clips.js')}${lis('src/liste.js')}const SC=${lis('src/scene.json')};${lis('src/scene.js')}${lis('src/objets.js')}
const MAISON={${maison.map(d=>{const r=json(`regles/${d}/regle.json`);return`${JSON.stringify(d)}:{def:${JSON.stringify(r)},voix:{fr:[1],en:${r.phrases.every(p=>p.en)?'[1]':'[]'}},dessin:${r.scene?'null':`(()=>{${lis(`regles/${d}/dessin.js`)}\nreturn dessine})()`}}`})}},KIT={};
${lis('src/maison.js')};surErreur=(id,e)=>erreur(id+' : '+e.message);return{DRAW,DESSINS,langue:l=>LG=l}`;
const dites=new Set(),erreur=m=>{if(!dites.has(m)){dites.add(m);bad(m)}};
const {DRAW,DESSINS,langue}=new Function('TEXTES','METAS','erreur',src)(T,M,erreur);
module.exports=(id,t,l='fr')=>{langue(l);const m=M[l][id];return DRAW[id](t,{e:m.ev,dur:m.dur,talk:x=>m.lip[Math.floor(x*12)]=='1'?'happy':'smile'})};
const vus=new Set(),scenes=new Set(maison.filter(d=>json(`regles/${d}/regle.json`).scene)); // une scène de l'éditeur porte ses propres traductions
if(require.main==module){for(const l in M)for(const k of i>0?maison.filter(k=>M[l][k]):Object.keys(M[l])){let n=0,t0=Date.now(),b=0;
 for(let t=0;t<M[l][k].dur;t+=1/12){const s=module.exports(k,t,l);if(typeof s!='string'){erreur(k+' : dessine() doit renvoyer le dessin (return)');break}if(/NaN|undefined/.test(s))erreur(`${l} ${k} : NaN ou undefined dans le dessin, vers ${t.toFixed(2)} s : ${s.match(/.{0,60}(NaN|undefined).{0,30}/)?.[0]}`);
  if(/<text[^>]*>[^<]*&(?!\w+;|#)/.test(s))erreur(`${k} : écris &amp; au lieu de & dans un texte dessiné`);
  if(l=='en'&&!scenes.has(k))for(const m of s.matchAll(/<text[^>]*>([^<]*)</g))if(/[A-Za-zÀ-ÿ]{2}/.test(m[1])&&!Object.values(DESSINS).includes(m[1])&&m[1]!='100 KG'&&!vus.has(m[1])){vus.add(m[1]);bad(`${k} : texte non traduit « ${m[1]} » (à ajouter dans « textes » pour une règle maison)`)}
  n++;b=Math.max(b,s.length)}
 if(b>4e5)bad(k,'dessin trop lourd',b);
 let p=0;for(const[a,z,c]of M[l][k].st){if(!(a>=p-.01&&z>a&&z<=M[l][k].dur)||T[c]?.length!=3)bad('sous-titre',l,k,c,a,z);p=z}
 console.log(l,k,n,Date.now()-t0,'ms',b)}
process.exitCode=faux}

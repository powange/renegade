// node test.js : dessine toutes les images, dans les deux langues, et vérifie les textes des sous-titres
const fs=require('fs');const src=`const R=(()=>{const module={};${fs.readFileSync('src/rig.js')};return module.exports})();${fs.readFileSync('src/scenes.js')}${fs.readFileSync('src/clips.js')};return{DRAW,DESSINS,langue:l=>LG=l}`;
const {DRAW,DESSINS,langue}=new Function(src)();const T=JSON.parse(fs.readFileSync('src/textes.json')),M={};
for(const l of['fr','en'])M[l]=JSON.parse(fs.readFileSync(`out/${l}/meta.json`));
module.exports=(id,t,l='fr')=>{langue(l);const m=M[l][id];return DRAW[id](t,{e:m.ev,dur:m.dur,talk:x=>m.lip[Math.floor(x*12)]=='1'?'happy':'smile'})};
const vus=new Set();
if(require.main==module)for(const l in M)for(const k in M[l]){let n=0,t0=Date.now(),b=0;
 for(let t=0;t<M[l][k].dur;t+=1/12){const s=module.exports(k,t,l);if(/NaN|undefined/.test(s))console.log('BAD',l,k,t.toFixed(2),s.match(/.{60}(NaN|undefined).{30}/)?.[0]);
  if(l=='en')for(const m of s.matchAll(/<text[^>]*>([^<]*)</g))if(/[A-Za-zÀ-ÿ]{2}/.test(m[1])&&!Object.values(DESSINS).includes(m[1])&&m[1]!='100 KG'&&!vus.has(m[1])){vus.add(m[1]);console.log('BAD texte non traduit',k,m[1])}
  n++;b=Math.max(b,s.length)}
 let p=0;for(const[a,z,c]of M[l][k].st){if(!(a>=p-.01&&z>a&&z<=M[l][k].dur)||T[c]?.length!=3)console.log('BAD sous-titre',l,k,c,a,z);p=z}
 console.log(l,k,n,Date.now()-t0,'ms',b)}

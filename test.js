const fs=require('fs');const src=`const R=(()=>{const module={};${fs.readFileSync('src/rig.js')};return module.exports})();${fs.readFileSync('src/scenes.js')}${fs.readFileSync('src/clips.js')};return{DRAW}`;
const {DRAW}=new Function(src)();const M=JSON.parse(fs.readFileSync('out/meta.json'));
module.exports=(id,t)=>{const m=M[id];return DRAW[id](t,{e:m.ev,dur:m.dur,talk:x=>m.lip[Math.floor(x*12)]=='1'?'happy':'smile'})};
if(require.main==module)for(const k in M){let n=0,t0=Date.now(),b=0;for(let t=0;t<M[k].dur;t+=1/12){const s=module.exports(k,t);if(/NaN|undefined/.test(s))console.log('BAD',k,t.toFixed(2),s.match(/.{60}(NaN|undefined).{30}/)?.[0]);n++;b=Math.max(b,s.length)}console.log(k,n,Date.now()-t0,'ms',b)}

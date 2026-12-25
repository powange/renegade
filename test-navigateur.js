// node test-navigateur.js page.html [ma-regle ...] : ouvre la page dans Chrome, attend le mélange du son des règles maison, les joue et contrôle le résultat.
// Variable CHROME : chemin du navigateur (google-chrome par défaut)
const {spawn}=require('child_process'),fs=require('fs'),os=require('os'),path=require('path'),[page,...ids]=process.argv.slice(2);
const profil=fs.mkdtempSync(path.join(os.tmpdir(),'renegade-')),ch=spawn(process.env.CHROME||'google-chrome',['--headless=new','--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required','--remote-debugging-pipe','--user-data-dir='+profil,'about:blank'],{stdio:['ignore','ignore','ignore','pipe','pipe']});
const erreurs=[],attend={};let n=0,reste='',session;const dors=ms=>new Promise(r=>setTimeout(r,ms));
const envoie=(method,params={})=>new Promise(ok=>{attend[++n]=ok;ch.stdio[3].write(JSON.stringify({id:n,method,params,sessionId:session})+'\0')});
ch.stdio[4].on('data',d=>{const l=(reste+=d).split('\0');reste=l.pop();for(const x of l){const m=JSON.parse(x);if(m.method=='Runtime.exceptionThrown')erreurs.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text);if(m.method=='Runtime.consoleAPICalled'&&m.params.type=='error')erreurs.push(m.params.args.map(a=>a.value||a.description).join(' '));attend[m.id]?.(m.result)}});
const evalue=async x=>{const r=await envoie('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)erreurs.push(r.exceptionDetails.exception?.description);return r.result?.value};
const fin=code=>{erreurs.forEach(e=>console.log('ERREUR',e));ch.kill();setTimeout(()=>{try{fs.rmSync(profil,{recursive:true,force:true})}catch{}process.exit(erreurs.length?1:code)},500)};
setTimeout(()=>{erreurs.push('trop long : le navigateur ne répond pas');fin(1)},120000).unref();
(async()=>{const {targetInfos}=await envoie('Target.getTargets');session=(await envoie('Target.attachToTarget',{targetId:targetInfos.find(t=>t.type=='page').targetId,flatten:true})).sessionId;
 await envoie('Runtime.enable');await envoie('Page.enable');await envoie('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});await envoie('Page.navigate',{url:'file://'+path.resolve(page)});
 // les noms de la page sont rangés dans un bloc : on ne regarde que l'écran, comme un spectateur
 const prete=async()=>{for(let i=0;i<150;i++){await dors(200);if(await evalue("!!document.getElementById('play')&&!document.getElementById('play').disabled"))return}erreurs.push('la page ne finit pas de charger')};
 const texte=i=>evalue(`document.getElementById('${i}').textContent`);
 await prete();console.log('fr :',await texte('aide'));
 if(await evalue("!!document.getElementById('ed')")){ // éditeur : l'exemple s'ouvre, puis se joue dans le film
  await dors(1500);if(+await evalue("document.querySelectorAll('.bl.p:not(.sans)').length")<3)erreurs.push("l'exemple de l'éditeur ne s'ouvre pas");await evalue("document.querySelector('#e-haut [data-act=film]').click()");await dors(2500);ids.push('ma-regle-en-cours');await evalue("document.getElementById('r-ma-regle-en-cours')?.click()")}
 for(const id of ids){if(!await evalue(`!!document.querySelector('[data-r="${id}"]:not([hidden])')`)){erreurs.push(id+' : absente de la liste');continue}
  const avant=await texte('aide');await evalue(`document.getElementById('r-${id}').click()`);console.log(id,':',avant,'->',await texte('aide'));
  await evalue(`document.querySelector('[data-voir="${id}"]').click()`);await dors(2500);const vu=await evalue("document.body.classList.contains('joue')&&document.getElementById('dessin').innerHTML.length+'|'+document.getElementById('barre').style.width");if(!vu||+vu.split('|')[0]<2000)erreurs.push(id+' : rien ne se dessine pendant la lecture');else console.log(id,': lecture',vu);await evalue("document.getElementById('stop').click()")}
 await evalue("document.getElementById('langue-en').click()");await prete();console.log('en :',await texte('aide'));fin(0)})();

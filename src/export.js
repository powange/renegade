// Export MP4 : redessine le film image par image (décor, effet télé, sous-titres) et l'encode dans le navigateur. Rien n'est envoyé sur internet.
// lib/mp4.js (Mediabunny) écrit le fichier ; l'encodeur vidéo est celui du navigateur.
let exporte=null;
const fige=o=>{$('regie').inert=$('langues').inert=$('play').disabled=o}; // pas de changement de règle ou de langue pendant l'export
const EW=1440,EH=1080,IMAGES=2; // chaque dessin compte pour 2 images : 24 images/s, le format que tous les lecteurs acceptent
const police=n=>[...document.styleSheets].flatMap(s=>[...s.cssRules]).find(r=>r instanceof CSSFontFaceRule&&r.style.getPropertyValue('font-family').replace(/["']/g,'')==n).cssText;
const styleSvg=()=>`<style>${police('Lil')}.l{font-family:Lil}</style>`,styleTitre=()=>`<style>${police('Shri')}.s{font-family:Shri}</style>`;
async function dessine(g,id,t,k,styles,flouOk){
 const corps=DRAW[id](t,infos(id))+sousTitre(id,t),svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${EW}" height="${EH}" viewBox="0 0 1440 1080">${corps.includes('<text')?styles[0]:''}${/class="s"/.test(corps)?styles[1]:''}${corps}</svg>`;
 const url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'})),im=new Image();
 try{im.src=url;await im.decode();
  const[x,y]=tremble(t+k*.01);g.setTransform(1,0,0,1,0,0);g.fillStyle='#16120f';g.fillRect(0,0,EW,EH);
  g.setTransform(1.016,0,0,1.016,EW/2*(1-1.016)+x/100*EW,EH/2*(1-1.016)+y/100*EH);if(flouOk)g.filter=`blur(${(EW*.0009).toFixed(2)}px) saturate(.9)`;g.drawImage(im,0,0,EW,EH);if(flouOk)g.filter='none'
 }finally{URL.revokeObjectURL(url)}
 g.setTransform(1,0,0,1,0,0)}
async function exporteMp4(){
 const liste=film_(),dit=$('export'),barre=$('avance'),moi={arret:false};exporte=moi;const mots=M,langue=LG,st=choix.st;
 $('mp4').textContent=M.annule;dit.textContent=M.prepare;barre.hidden=false;barre.value=0;fige(true);let sortie;
 try{
  const sons=await pret,taux=48000;
  if(typeof VideoEncoder=='undefined'||!await MP4.canEncodeVideo('avc',{width:EW,height:EH,bitrate:6e6})){dit.textContent=mots.rateH264;return}
  if(!await MP4.canEncodeAudio('aac',{numberOfChannels:2,sampleRate:taux,bitrate:16e4}))MP4.registerAacEncoder();
  await Promise.all([document.fonts.load('20px Lil'),document.fonts.load('20px Shri')]);
  const cv=toile(EW,EH),g=cv.getContext('2d',{alpha:false}),pous=toile(FW,FH),gp=pous.getContext('2d'),flouOk='filter' in g,styles=[styleSvg(),styleTitre()];g.imageSmoothingQuality='high';
  const but=new MP4.BufferTarget();sortie=new MP4.Output({format:new MP4.Mp4OutputFormat({fastStart:'in-memory'}),target:but});
  const video=new MP4.CanvasSource(cv,{codec:'avc',bitrate:6e6,keyFrameInterval:2}),audio=new MP4.AudioBufferSource({codec:'aac',bitrate:16e4});
  sortie.addVideoTrack(video,{frameRate:FPS*IMAGES});sortie.addAudioTrack(audio);await sortie.start();
  const total=Math.round(duree(liste)*FPS);let k=0,vu=0;
  for(const{id}of liste){
   if(moi.arret)break;
   // son de la séquence, ramené à 48 kHz stéréo et à sa durée exacte
   const n=Math.round(META[id].dur*FPS),oc=new OfflineAudioContext(2,Math.round(n/FPS*taux),taux),s=oc.createBufferSource();s.buffer=sons[id];s.connect(oc.destination);s.start();await audio.add(await oc.startRendering());
   for(let i=0;i<n&&!moi.arret;i++,k++){
    await dessine(g,id,Math.min(i/FPS,META[id].dur-.01),k,styles,flouOk);
    poussiere(k,i/FPS,gp);g.drawImage(pous,0,0,EW,EH);g.drawImage($('masque'),0,0,EW,EH);
    for(let j=0;j<IMAGES;j++)await video.add((k*IMAGES+j)/(FPS*IMAGES),1/(FPS*IMAGES));
    if(performance.now()-vu>250){vu=performance.now();barre.value=k/total;dit.textContent=`${mots.encours}${Math.floor(k/total*100)} %. ${mots.garde}`;await new Promise(r=>setTimeout(r))}}}
  if(moi.arret){await sortie.cancel();dit.textContent=mots.arret;return}
  await sortie.finalize();barre.value=1;
  const nomF=`Renegade-${langue}${st=='non'?'':`-st-${st}`}.mp4`,b=new Blob([but.buffer],{type:'video/mp4'});if(window.mp4Url)URL.revokeObjectURL(window.mp4Url);const a=document.createElement('a');a.href=window.mp4Url=URL.createObjectURL(b);a.download=nomF;a.textContent=nomF;
  dit.textContent=`${mots.pret}${mn(total/FPS)}, ${Math.round(b.size/1e6)} ${langue=='fr'?'Mo':'MB'}. ${mots.bloque}`;dit.append(a);a.click()
 }catch(e){console.error(e);try{await sortie?.cancel()}catch{}dit.textContent=mots.rate}
 finally{exporte=null;barre.hidden=true;$('mp4').textContent=M.mp4;fige(false)}}
$('mp4').onclick=()=>exporte?exporte.arret=true:exporteMp4();
trame();

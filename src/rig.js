// Rig du bonhomme : pieds à y=0, vers le haut = négatif. Hauteur ~360.
const C={ink:'#2a211d',cream:'#f7e8c8',paper:'#f3dfb6',red:'#d6472b',teal:'#2d8a80',dteal:'#1d5a57',must:'#eba92b',skin:'#fbd3a6',white:'#fff8e8',pink:'#ef8a6b',wood:'#c98645'};
let uid=0;
const el=(d,f,w=5,x='')=>`<path d="${d}" fill="${f}" stroke="${C.ink}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${x}/>`;
const ci=(x,y,r,f,w=5)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${C.ink}" stroke-width="${w}"/>`;
const ov=(x,y,a,b,f,w=5,x2='')=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" stroke="${C.ink}" stroke-width="${w}" ${x2}/>`;
const ln=(d,c,w,x='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
const hose=(d,c,w)=>ln(d,C.ink,w+10)+ln(d,c,w);
const ball=(x,y,r=17,c=C.red)=>ci(x,y,r,c)+ln(`M${x-r*.5} ${y-r*.35}Q${x-r*.3} ${y-r*.65} ${x} ${y-r*.62}`,C.white,3.5);
const club=(x,y,a=0,c=C.red,s=1)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${el('M-5 45L-5 5C-8 -10 -17 -25 -15 -45C-13 -62 13 -62 15 -45C17 -25 8 -10 5 5L5 45Z',C.white)}${el('M-15.500 -40C-16 -28 -12 -18 -9.500 -10L9.500 -10C12 -18 16 -28 15.500 -40Z',c)}${ov(0,47,8,6,c)}</g>`;
const beer=(x,y,a=0,s=1)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${ln('M20 -14C46 -20 46 24 20 18',C.ink,17)}${ln('M20 -14C46 -20 46 24 20 18',C.white,7)}${el('M-24 -28L24 -28L22 32Q0 38 -22 32Z',C.must)}${ln('M-9 -8L-8 20M8 -8L7 20',C.white,5)}${el('M-28 -24C-40 -40 -22 -52 -13 -44C-8 -60 14 -58 15 -45C28 -52 40 -36 28 -24C24 -16 16 -18 13 -22C10 -8 -2 -8 -4 -21C-10 -16 -24 -14 -28 -24Z',C.white)}</g>`;
const mic=(x,y,a=0)=>`<g transform="translate(${x} ${y}) rotate(${a})">${el('M-6 -8L6 -8L4 36L-4 36Z',C.ink,3)}${ci(0,-20,15,'#cfc6b0')}${ln('M-13 -20H13M0 -33V-8',C.ink,3)}</g>`;
function hand(x,y,a,t='open',c=C.white){ // a: direction des doigts (0=haut)
  let F={open:[[0,0,-15,-22],[0,0,0,-28],[0,0,15,-23],[0,0,22,-3]],
   point:[[0,0,0,-36],[0,0,17,-9]],
   fist:[[-8,-6,-8,-9],[0,-7,0,-11],[8,-6,8,-9],[4,2,14,1]],
   flat:[[-9,0,-12,-20],[0,0,-1,-25],[8,0,10,-21],[0,0,21,-8]]}[t];
  let d=F.map(f=>`M${f[0]} ${f[1]}L${f[2]} ${f[3]}`).join('');
  return `<g transform="translate(${x} ${y}) rotate(${a})">${ln(d,C.ink,20)}<circle r="19" fill="${C.ink}"/>${ln(d,c,10.500)}<circle r="14" fill="${c}"/>${t=='fist'?ln('M-4 -13V-5M4 -14V-5',C.ink,3):''}${ln('M-9 11Q0 16 9 11',C.ink,3.500)}</g>`;
}
function face(e,o){
  let s='',eye=(x,y,rx,ry,look=0)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${C.ink}"/><path d="M${x+look} ${y-1}L${x+rx+4+look} ${y-ry*.75}L${x+rx+4+look} ${y+1}Z" fill="${o.skin}"/>`;
  let brow=(a,b)=>ln(a,C.ink,6)+ln(b,C.ink,6);
  const mu=o.mous?`<g>${el('M0 13C-10 5 -24 8 -28 19C-31 27 -43 26 -42 15C-52 30 -34 41 -22 34C-12 30 -5 27 0 22C5 27 12 30 22 34C34 41 52 30 42 15C43 26 31 27 28 19C24 8 10 5 0 13Z',o.hairc,4)}</g>`:'';
  const nose=ov(0,6,11,9,o.nose||C.pink,4.500);
  const mouthY=o.mous?0:-6;
  const M={smile:ln('M-22 30Q0 50 22 30',C.ink,5),
   grin:el('M-27 28Q0 34 27 28Q24 54 0 54Q-24 54 -27 28Z','#7c1f17',4.500)+`<path d="M-17 48Q0 36 17 48Q8 53 0 53Q-8 53 -17 48Z" fill="${C.pink}"/>`,
   shout:ov(0,41,17,15,'#7c1f17',4.500)+`<path d="M-11 49Q0 40 11 49Q0 57 -11 49Z" fill="${C.pink}"/>`,
   worry:ln('M-20 42Q-13 34 -6 41T8 41T20 40',C.ink,5),
   sad:ln('M-18 44Q0 30 18 44',C.ink,5),
   smug:ln('M-10 40Q10 46 24 30',C.ink,5)}[{happy:'grin',smile:'smile',shout:'shout',worry:'worry',sad:'sad',smug:'smug',wink:'grin',bored:'sad',closed:'worry',sing:'shout'}[e]];
  if(e=='happy')s+=eye(-23,-14,9,14)+eye(23,-14,9,14)+brow('M-35 -38Q-25 -46 -14 -40','M35 -38Q25 -46 14 -40');
  if(e=='smile')s+=eye(-23,-12,9,14)+eye(23,-12,9,14)+brow('M-34 -34Q-24 -40 -14 -35','M34 -34Q24 -40 14 -35');
  if(e=='wink')s+=eye(-23,-14,9,14)+ln('M13 -10Q23 -22 34 -10',C.ink,6)+brow('M-35 -40Q-25 -48 -14 -41','M35 -30Q25 -36 14 -32');
  if(e=='shout')s+=eye(-23,-14,9,14)+eye(23,-14,9,14)+brow('M-37 -40L-15 -33','M37 -40L15 -33');
  if(e=='closed'||e=='sing')s+=ln('M-34 -14Q-23 -4 -12 -14M34 -14Q23 -4 12 -14',C.ink,6)+brow('M-35 -34Q-25 -42 -14 -37','M35 -34Q25 -42 14 -37');
  if(e=='worry'||e=='sad')s+=eye(-23,-12,8,12)+eye(23,-12,8,12)+brow('M-37 -28L-17 -38','M37 -28L17 -38');
  if(e=='smug'||e=='bored')s+=ln('M-34 -14H-13M34 -14H13',C.ink,6)+`<path d="M-31 -13A8 9 0 0 0 -15 -13ZM15 -13A8 9 0 0 0 31 -13Z" fill="${C.ink}"/>`+brow('M-34 -30H-14','M14 -36Q24 -42 34 -36');
  return `<g fill="${C.pink}" opacity=".55"><circle cx="-44" cy="12" r="11"/><circle cx="44" cy="12" r="11"/></g>`+s+`<g transform="translate(0 ${mouthY})">${M}</g>`+mu+nose;
}
const SPECS=`<g fill="${C.white}" fill-opacity=".45" stroke="${C.ink}" stroke-width="6"><circle cx="-25" cy="-12" r="21"/><circle cx="25" cy="-12" r="21"/><path d="M-4 -14Q0 -19 4 -14M-46 -14L-62 -20M46 -14L62 -20" fill="none"/></g>`;
const HAIR={
 balls:h=>ci(-27,-62,17,h)+ci(27,-62,17,h)+ci(0,-74,20,h),
 bun:h=>ci(0,-78,20,h)+el('M-64 -12C-66 -62 -30 -72 0 -72C30 -72 66 -62 64 -12C54 -40 30 -50 0 -46C-30 -50 -54 -40 -64 -12Z',h),
 bob:h=>el('M-66 -6C-74 -66 -30 -76 0 -74C30 -76 74 -66 66 -6C52 -20 50 -34 44 -42C16 -30 -20 -32 -44 -44C-50 -34 -54 -20 -66 -6Z',h),
 cap:h=>el('M-60 -26C-60 -72 60 -72 60 -26Q0 -40 -60 -26Z',h)+el('M10 -36Q60 -40 88 -20Q50 -20 14 -28Z',h),
 spikes:h=>el('M-58 -24L-62 -52L-42 -46L-36 -78L-16 -58L0 -90L16 -58L36 -78L42 -46L62 -52L58 -24Q0 -56 -58 -24Z',h),
 none:()=>''
};
function guy(p){
 const o=Object.assign({x:0,y:0,s:1,flip:0,drop:0,lean:0,tilt:0,skin:C.skin,hair:'balls',hairc:C.red,mous:true,shirt:C.red,pants:C.teal,sus:C.must,shoe:C.ink,bow:C.must,e:'happy',
  L:{h:[-95,-110],k:[-85,-190],a:0,t:'open'},R:{h:[95,-110],k:[85,-190],a:0,t:'open'},fL:[-34,0],fR:[34,0],kL:null,kR:null,dirL:-1,dirR:1,nude:0,headTilt:0,behind:'',front:'',glove:C.white,stripes:true},p);
 const id='c'+(++uid);
 const leg=(hx,f,k,dir)=>{const h=[hx+o.lean,-88+o.drop];k=k||[(h[0]+f[0])/2,(h[1]+f[1])/2];const d=`M${h}Q${k} ${f[0]} ${f[1]-14}`;
  const shoe=`<g transform="translate(${f}) scale(${dir} 1)">`+(o.feet||o.nude==2?el('M-13 -6C-14 -26 12 -28 16 -18C34 -18 40 -2 28 0L-8 0Q-13 0 -13 -6Z',o.skin):el('M-15 -4C-17 -30 12 -32 16 -22C38 -24 48 -4 40 0L-10 0Q-15 0 -15 -4Z',o.shoe)+ln('M8 -18Q16 -16 20 -11',C.cream,3))+'</g>';
  if(o.nude)return hose(d,o.skin,17)+(o.nude==1?ln(d,C.ink,27,'pathLength="1" stroke-dasharray="0 .62 .4 1" style="stroke-linecap:butt"')+ln(d,C.white,18,'pathLength="1" stroke-dasharray="0 .66 .4 1" style="stroke-linecap:butt"'):'')+shoe;
  return hose(d,o.pants,25)+shoe;};
 const arm=(sx,A)=>{const d=`M${sx} -188Q${A.k} ${A.h}`;return hose(d,o.skin,15)+(o.nude||o.bare?'':`<path d="${d}" pathLength="1" fill="none" stroke="${C.ink}" stroke-width="33" stroke-dasharray=".4 2"/><path d="${d}" pathLength="1" fill="none" stroke="${o.shirt}" stroke-width="23" stroke-dasharray=".36 2"/><circle cx="${sx}" cy="-188" r="11.500" fill="${o.shirt}"/>`)};
 const torso='M-24 -206C-46 -200 -50 -150 -52 -112C-53 -84 -40 -74 0 -74C40 -74 53 -84 52 -112C50 -150 46 -200 24 -206Z';
 let body=`<clipPath id="${id}"><path d="${torso}"/></clipPath>`+el(torso,o.nude||o.bare?o.skin:C.white);
 let inn='';
 if(o.bare&&!o.nude){inn+=`<path d="M-60 -126Q0 -114 60 -126V-60H-60Z" fill="${o.pants}" stroke="${C.ink}" stroke-width="5"/>`+ln('M-16 -172Q-10 -166 -4 -171M16 -172Q10 -166 4 -171',C.ink,3.500)}
 else if(!o.nude){ inn+=o.stripes?[-194,-170,-146].map(y=>`<path d="M-60 ${y}Q0 ${y+10} 60 ${y}" stroke="${o.shirt}" stroke-width="11" fill="none"/>`).join(''):`<path d="M-60 -210H60V-70H-60Z" fill="${o.shirt}"/>`;
  inn+=`<path d="M-60 -126Q0 -114 60 -126V-60H-60Z" fill="${o.pants}" stroke="${C.ink}" stroke-width="5"/>`;
  if(o.sus)inn+=ln('M-26 -208L-30 -118M26 -208L30 -118',C.ink,16)+ln('M-26 -208L-30 -118M26 -208L30 -118',o.sus,8)+`<circle cx="-30" cy="-112" r="6" fill="${C.white}" stroke="${C.ink}" stroke-width="3"/><circle cx="30" cy="-112" r="6" fill="${C.white}" stroke="${C.ink}" stroke-width="3"/>`;
 }else{ const ht=(x,y)=>`<path transform="translate(${x} ${y})" d="M0 9C-16 -2 -8 -12 0 -5C8 -12 16 -2 0 9Z" fill="${C.red}"/>`;
  inn+=`<path d="M-60 -122Q0 -110 60 -122V-60H-60Z" fill="${C.white}" stroke="${C.ink}" stroke-width="5"/>`+ht(-32,-98)+ht(0,-92)+ht(32,-98);
  body+=''; inn+=ln('M-16 -172Q-10 -166 -4 -171M16 -172Q10 -166 4 -171',C.ink,3.500)+`<circle cx="0" cy="-134" r="3" fill="${C.ink}"/>`;}
 body+=`<g clip-path="url(#${id})">${inn}</g>`+ln(torso+'',C.ink,5);
 const boxerLegs=o.nude?[-24,24].map(hx=>{const dd=`M${hx+o.lean} ${-84+o.drop}l${hx*.12} 24`;return ln(dd,C.ink,46,'style="stroke-linecap:butt"')+ln(`M${hx+o.lean} ${-86+o.drop}l${hx*.1} 21`,C.white,36,'style="stroke-linecap:butt"')}).join(''):'';
 const thighs=o.sit?hose('M-20 -84L-31 -60',o.pants,33)+hose('M20 -84L31 -60',o.pants,33):'';
 const bow=o.bow?`<g transform="translate(0 -200)">${el('M0 0L-24 -13Q-29 0 -24 13ZM0 0L24 -13Q29 0 24 13Z',o.bow,4.500)}${ci(0,0,7,o.bow,4.500)}</g>`:'';
 const head=`<g transform="translate(0 -268) rotate(${o.headTilt})">${HAIR[o.hair=='balls'?'balls':'none'](o.hairc)}${ov(-64,4,11,14,o.skin)}${ov(64,4,11,14,o.skin)}${el('M-63 -8C-63 -48 -36 -62 0 -62C36 -62 63 -48 63 -8C68 34 44 60 0 60C-44 60 -68 34 -63 -8Z',o.skin)}${face(o.e,o)}${o.specs?SPECS:''}${o.beard?el(`M-40 34Q-52 ${60+50*o.beard} -20 ${60+90*o.beard}Q0 ${60+130*o.beard} 20 ${60+90*o.beard}Q52 ${60+50*o.beard} 40 34Q20 62 0 62Q-20 62 -40 34Z`,C.white,5):''}${o.hair!='balls'?HAIR[o.hair](o.hairc):''}</g>`;
 return `<g transform="translate(${o.x} ${o.y}) scale(${o.flip?-o.s:o.s} ${o.s})">${o.shadow===0?'':`<ellipse cx="${(o.fL[0]+o.fR[0])/2}" cy="3" rx="${Math.abs(o.fR[0]-o.fL[0])/2+48}" ry="10" fill="${C.ink}" opacity=".18"/>`}${leg(-24,o.fL,o.kL,o.dirL)}${leg(24,o.fR,o.kR,o.dirR)}${boxerLegs}<g transform="translate(${o.lean} ${o.drop}) rotate(${o.tilt} 0 -90)">${o.behind}${body}${thighs}${head}${bow}${arm(-40,o.L)+arm(40,o.R)}${o.front}${hand(...o.L.h,o.L.a,o.L.t,o.glove)}${o.R.t2?'':`<g transform="translate(${o.R.h}) scale(-1 1)">${hand(0,0,-o.R.a,o.R.t,o.glove)}</g>`}${o.top||''}</g></g>`;
}
const defs=`<defs><style>@font-face{font-family:Lil;src:url(fonts/LilitaOne-Regular.ttf)}@font-face{font-family:Shri;src:url(fonts/Shrikhand-Regular.ttf)}.l{font-family:Lil}.s{font-family:Shri}</style>
<pattern id="dots" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="7" cy="7" r="3" fill="${C.ink}"/></pattern>
<filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 .3  0 0 0 0 .2  0 0 0 0 .1  0 0 0 -1.6 1.0"/></filter></defs>`;
const page=(w,h,b)=>`<!doctype html><meta charset="utf8"><style>body{margin:0}svg{display:block}</style><svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${defs}${b}<rect width="${w}" height="${h}" filter="url(#grain)" opacity=".16"/></svg>`;
module.exports={SPECS,C,el,ci,ov,ln,hose,ball,club,beer,mic,hand,guy,page};

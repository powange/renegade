// Objets de l'atelier, suite : ceux des séquences du film, puis la vie quotidienne. Centrés sur 0,0, à peu près 170 de haut.
const rect=(x,y,w,h,f,l=7,r=6)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${C.ink}" stroke-width="${l}"/>`;
const TETINE=()=>G(0,6,0,1.05,ci(0,40,30,'none',12)+el('M-62 -6Q0 -44 62 -6Q58 26 0 26Q-58 26 -62 -6Z',C.must,6)+el('M-20 -24C-34 -76 34 -76 20 -24Z',C.pink,6));
const barreaux=(l,y0,y1)=>l.map(x=>ln(`M${x} ${y0}V${y1}`,C.ink,17)+ln(`M${x} ${y0}V${y1}`,C.teal,7)).join('');
// la cage : l'arrière est dessiné derrière tout le monde, l'avant à sa place dans la frise. On est dedans quand on est entre les deux
const cageArriere=()=>el('M-150 200Q0 172 150 200Q0 236 -150 200Z',C.dteal,6)+barreaux([-90,-30,30,90],-190,186);
Object.assign(OBJETS,{
 // --- vus dans le film
 'interdit-enfants':()=>no(0,0,1,TETINE()),tetine:()=>G(0,0,0,1.25,TETINE()),
 'interdit-photo':t=>no(0,0,1,G(0,0,0,.95,OBJETS.appareil(t))),
 camera:()=>el('M-80 -20H34V54H-80Z',C.dteal,7)+el('M34 4L82 -18V52L34 30Z',C.dteal,7)+ci(-50,-46,27,C.cream,7)+ci(6,-50,31,C.cream,7)+ci(-50,-46,6,C.ink,0)+ci(6,-50,6,C.ink,0),
 roue:t=>el('M-10 0L-46 118H46L10 0Z',C.dteal,6)+`<g transform="translate(0 -14) rotate(${(t*70).toFixed(1)})">${[0,1,2,3,4,5,6,7].map(i=>{const a=(i*45-22.5)*Math.PI/180,b=a+Math.PI/4;return`<path d="M0 0L${90*Math.cos(a)} ${90*Math.sin(a)}A90 90 0 0 1 ${90*Math.cos(b)} ${90*Math.sin(b)}Z" fill="${[C.must,C.white,C.teal,C.red][i%4]}" stroke="${C.ink}" stroke-width="4"/>`}).join('')}${ci(0,0,90,'none',8)}${ci(0,0,13,C.must,5)}</g>`+el('M-14 -124H14L0 -90Z',C.red,5),
 monocycle:t=>ln('M0 40V-62',C.ink,18)+ci(0,42,56,'none',13)+[0,1,2,3].map(i=>`<path d="M0 -50V50" transform="translate(0 42) rotate(${i*45+t*120})" stroke="${C.ink}" stroke-width="3.5"/>`).join('')+ln('M-24 58L24 26M-38 58H-12M12 26H38',C.ink,9)+el('M-38 -74Q0 -58 38 -74Q34 -50 0 -48Q-34 -50 -38 -74Z',C.red,6),
 cheval:()=>ln('M-62 96L34 -30',C.ink,20)+ln('M-62 96L34 -30',C.wood,10)+G(40,-44,12,1,el('M-34 46L-26 -30L-14 -58L2 -34Q40 -20 58 14Q56 36 34 32L10 22L16 50Z',C.wood,6)+ci(12,-6,3,C.ink,3)+ln('M-26 -30Q-52 -10 -40 34',C.red,12)),
 canne:()=>hose('M-20 92V-40C-20 -100 60 -100 60 -40V-24',C.wood,17),
 eclair:()=>el('M10 -96L-52 14H-8L-26 96L54 -22H8L38 -96Z',C.must,8),lune:()=>el('M-14 -80A86 86 0 1 0 76 46A92 92 0 0 1 -14 -80Z',C.must,7),
 soleil:t=>[0,1,2,3,4,5,6,7].map(i=>ln('M0 -66V-90',C.ink,18,`transform="rotate(${i*45+t*15})"`)+ln('M0 -66V-90',C.must,8,`transform="rotate(${i*45+t*15})"`)).join('')+ci(0,0,52,C.must,7),
 glace:()=>G(0,8,0,1.5,el('M-40 14C-52 -10 -30 -30 -12 -34L-16 -48H16L12 -34C30 -30 52 -10 40 14Q0 46 -40 14Z',C.white,5)+ln('M-14 -36H14',C.red,8)),
 herbe:()=>[0,1,2,3,4,5].map(i=>`<ellipse rx="70" ry="${22+i*8}" fill="none" stroke="${i%2?C.wood:C.dteal}" stroke-width="7" transform="rotate(${i*31})"/>`).join('')+ci(0,0,70,'none',6),
 'fil-linge':()=>ln('M-230 -86Q0 -40 230 -86',C.ink,8)+G(-105,6,-4,1.35,TSHIRT(C.red))+G(105,8,4,1.3,FUTAL(C.dteal)),
 facture:()=>el('M-62 -90H62V88L41 74L20 88L0 74L-20 88L-41 74L-62 88Z',C.white,6)+[-58,-30,-2].map((y,i)=>ln(`M-42 ${y}H${i==1?8:42}`,C.ink,6)).join('')+ln('M-42 36H42',C.red,11),
 cage:(t,o,arriere)=>arriere?cageArriere():barreaux([-148,-78,78,148],-186,204)+el('M-160 -186C-150 -250 150 -250 160 -186Z',C.dteal,7)+ci(0,-248,17,'none',9)+el('M-164 192H164V218H-164Z',C.dteal,7)+rect(94,-14,38,36,C.must,6)+ci(113,4,5,C.ink,0),
 // --- la maison
 chaise:()=>ln('M-40 90V10M44 90V10',C.ink,13)+el('M-52 -92H-28V6H-52Z',C.wood,6)+el('M-54 -4H56V18H-54Z',C.wood,7),
 table:()=>ln('M-86 84V-30M86 84V-30',C.ink,15)+el('M-120 -52H120V-26H-120Z',C.wood,7),
 lit:()=>ln('M-116 80V-40M116 80V-10',C.ink,15)+el('M-112 14H112V54H-112Z',C.white,7)+el('M-34 6Q40 -14 112 10V48H-34Z',C.red,7)+el('M-102 -14Q-68 -28 -40 -12V14H-102Z',C.cream,6),
 porte:()=>rect(-58,-94,116,188,C.wood,8)+rect(-38,-74,76,62,'none',5)+rect(-38,8,76,66,'none',5)+ci(42,2,8,C.must,5),
 lampe:()=>ln('M0 84V-16',C.ink,13)+el('M-46 92Q0 70 46 92Z',C.dteal,7)+el('M-32 -92H32L64 -14H-64Z',C.must,7),
 ampoule:()=>el('M-26 40C-26 14 -62 4 -62 -34C-62 -112 62 -112 62 -34C62 4 26 14 26 40Z',C.must,7)+el('M-26 42H26V66Q0 96 -26 66Z',C.teal,6)+ln('M-22 -22L-8 10L8 -14L22 10',C.ink,5),
 television:()=>ln('M0 -58L-42 -98M0 -58L42 -98',C.ink,7)+rect(-94,-60,188,132,C.wood,8,20)+rect(-74,-42,110,96,C.cream,6,18)+ci(66,-20,10,C.red,5)+ci(66,14,10,C.must,5)+ln('M-56 74V92M56 74V92',C.ink,13),
 plante:()=>[[-46,-60],[0,-92],[46,-60]].map(([x,y])=>el(`M0 20Q${x*1.7-14} ${y*.4} ${x} ${y}Q${x*.6+16} ${y*.2} 0 20Z`,C.teal,6)).join('')+el('M-46 18H46L34 88H-34Z',C.red,7),
 reveil:()=>ln('M-44 66L-60 86M44 66L60 86',C.ink,13)+ci(-44,-60,24,C.red)+ci(44,-60,24,C.red)+ci(0,6,72,C.white,8)+ln('M0 6V-36M0 6L28 20',C.ink,8)+ln('M0 -66V-84M-14 -86H14',C.ink,8),
 balai:()=>ln('M0 24V-94',C.ink,17)+ln('M0 24V-94',C.wood,8)+el('M-20 20H20L46 90H-46Z',C.must,7)+ln('M-14 48L-22 88M14 48L22 88M0 48V88',C.ink,4),
 seau:()=>ln('M-60 -36C-60 -108 60 -108 60 -36',C.ink,7)+el('M-68 -40H68L50 80H-50Z',C.teal,7)+ov(0,-40,68,14,C.dteal,7),
 poubelle:()=>el('M-52 -40H52L42 88H-42Z',C.teal,7)+ln('M-20 -14L-16 64M20 -14L16 64M0 -14V64',C.ink,6)+el('M-66 -62H66V-40H-66Z',C.dteal,7)+ln('M-18 -66V-80H18V-66',C.ink,8),
 papier:()=>el('M10 -56H76V80L58 68L42 80L26 68L10 80Z',C.white,6)+ov(-6,-20,70,64,C.white,7)+ov(-6,-20,22,20,C.wood,6),
 cle:()=>ln('M0 -20V84M0 52H32M0 80H26',C.ink,25)+ln('M0 -20V84M0 52H32M0 80H26',C.must,12)+ci(0,-52,32,'none',22)+`<circle cx="0" cy="-52" r="32" fill="none" stroke="${C.must}" stroke-width="10"/>`,
 // --- à manger
 tasse:()=>ln('M46 -14C94 -20 94 46 40 42',C.ink,19)+ln('M46 -14C94 -20 94 46 40 42',C.white,8)+el('M-56 -34H54L42 62Q0 76 -42 62Z',C.white,7)+ln('M-22 -56Q-34 -72 -22 -90M14 -56Q2 -72 14 -90',C.ink,6),
 pizza:()=>el('M0 92L-78 -56Q0 -96 78 -56Z',C.must,7)+ln('M-76 -58Q0 -98 76 -58',C.ink,25)+ln('M-76 -58Q0 -98 76 -58',C.wood,13)+ci(-22,-28,15,C.red)+ci(26,-22,15,C.red)+ci(0,24,14,C.red),
 gateau:()=>rect(-76,-10,152,86,C.pink,7,10)+el('M-76 -10Q-76 -34 -52 -34H52Q76 -34 76 -10V10Q56 34 38 10Q19 34 0 10Q-19 34 -38 10Q-56 34 -76 10Z',C.white,6)+[-36,0,36].map(x=>ln(`M${x} -38V-66`,C.ink,13)+ln(`M${x} -38V-66`,C.red,5)+el(`M${x} -98Q${x+13} -80 ${x} -72Q${x-13} -80 ${x} -98Z`,C.must,4)).join(''),
 banane:()=>el('M-72 -58C-60 30 0 78 80 52L84 34C30 40 -20 6 -46 -66L-62 -78Z',C.must,7)+ln('M-54 -44C-34 16 10 52 66 48',C.ink,4),
 poulet:()=>ln('M22 30L62 72',C.ink,29)+ln('M22 30L62 72',C.white,16)+ci(64,82,14,C.white)+ci(76,68,14,C.white)+ci(68,75,9,C.white,0)+el('M34 40C-10 62 -84 20 -72 -36C-60 -92 34 -84 44 -20C48 6 44 26 34 40Z',C.wood,7)+ln('M-48 -30Q-42 -56 -16 -60',C.white,6),
 poisson:()=>el('M34 0L88 -44Q74 0 88 44Z',C.teal,7)+el('M-88 0Q-26 -70 48 0Q-26 70 -88 0Z',C.teal,7)+ci(-50,-10,7,C.ink,0)+ln('M-24 -28Q-8 0 -24 28',C.ink,5),
 // --- dehors et loisirs
 voiture:()=>el('M-62 -22Q-50 -70 -20 -70H26Q50 -70 66 -22Z',C.cream,7)+ln('M4 -68V-24',C.ink,6)+el('M-108 40V0Q-104 -24 -62 -24H72Q108 -20 108 10V40Z',C.red,7)+ci(-58,42,27,C.dteal,8)+ci(58,42,27,C.dteal,8)+ci(-58,42,8,C.white,0)+ci(58,42,8,C.white,0),
 velo:t=>ci(-60,32,46,'none',10)+ci(60,32,46,'none',10)+ln('M-60 32L-26 -26H36L60 32M-26 -26L4 32H-60M4 32L36 -26M36 -26L30 -58H54M-26 -26L-34 -48M-50 -50H-18',C.ink,14)+ln('M-60 32L-26 -26H36L60 32M-26 -26L4 32H-60M4 32L36 -26',C.red,6),
 parapluie:()=>ln('M0 -70V62Q0 88 -24 86Q-38 82 -36 66',C.ink,10)+el('M-94 -6C-88 -112 88 -112 94 -6Q78 -26 62 -6Q46 -26 31 -6Q16 -26 0 -6Q-16 -26 -31 -6Q-46 -26 -62 -6Q-78 -26 -94 -6Z',C.red,7),
 valise:()=>ln('M-28 -44V-72H28V-44',C.ink,11)+rect(-88,-46,176,118,C.wood,8,14)+rect(-58,-46,18,118,C.dteal,5,0)+rect(40,-46,18,118,C.dteal,5,0),
 tente:()=>el('M0 -78L-106 78H106Z',C.must,8)+el('M0 -30L-36 78H36Z',C.dteal,7)+ln('M0 -78V-96',C.ink,7)+el('M0 -98L30 -88L0 -78Z',C.red,4),
 guitare:()=>G(0,0,28,1,rect(-9,-104,18,104,C.dteal,6,3)+el('M-24 -118H24L18 -92H-18Z',C.dteal,6)+el('M0 -22C34 -30 44 4 28 18C60 34 54 92 0 92C-54 92 -60 34 -28 18C-44 4 -34 -30 0 -22Z',C.red,7)+ci(0,34,15,C.ink,0)+ln('M-14 66H14',C.ink,7)),
 enceinte:t=>rect(-56,-90,112,180,C.dteal,8,10)+ci(0,-46,21,C.teal,6)+ci(0,30,36+2*Math.sin(t*20),C.teal,7)+ci(0,30,12,C.ink,0),
 livre:()=>el('M0 -50Q-48 -76 -98 -56V60Q-48 42 0 66Z',C.white,7)+el('M0 -50Q48 -76 98 -56V60Q48 42 0 66Z',C.white,7)+[-26,-2,22].map(y=>ln(`M-78 ${y}Q-48 ${y-12} -20 ${y+4}M78 ${y}Q48 ${y-12} 20 ${y+4}`,C.ink,4.5)).join(''),
 chapeau:()=>el('M-56 34L-46 -72H46L56 34Z',C.dteal,7)+el('M-54 8H54L57 36H-57Z',C.red,5)+ov(0,40,98,17,C.dteal,7),
 trophee:()=>ln('M-46 -62C-102 -66 -92 8 -34 4M46 -62C102 -66 92 8 34 4',C.ink,11)+el('M-52 -84H52C52 -10 34 22 0 26C-34 22 -52 -10 -52 -84Z',C.must,7)+ln('M0 26V56',C.ink,17)+el('M-44 56H44V86H-44Z',C.dteal,7)+star(0,-38,.75,0,C.white),
 piece:()=>ci(0,0,64,C.must,8)+ci(0,0,48,'none',4)+`<text x="0" y="28" font-size="78" text-anchor="middle" class="l" fill="${C.ink}">€</text>`,
 canard:()=>el('M-78 10Q-96 -26 -58 -6Q-30 6 -6 -4C-30 -76 62 -90 62 -30Q62 -10 48 2C86 30 60 74 0 74C-54 74 -74 44 -78 10Z',C.must,7)+el('M58 -42L94 -34L60 -18Z',C.red,6)+ci(30,-42,6,C.ink,0)+ln('M-30 28Q0 56 26 26',C.ink,5)
});

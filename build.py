# build.py : assemble tout (dessins, sons, polices) dans une seule page utilisable sans internet
# python3 build.py [sortie.html] [--site]  (--site ajoute le lien pour télécharger la version sans internet)
import json,base64,sys
rd=lambda f:open(f,encoding='utf8').read();b=lambda f:base64.b64encode(open(f,'rb').read()).decode()
m=json.load(open('out/meta.json'))
js='const R=(()=>{const module={};\n'+rd('src/rig.js')+'\nreturn module.exports})();\n'+rd('src/scenes.js')+rd('src/clips.js')+rd('src/liste.js')+'const META='+json.dumps(m)+';\nconst SONS={\n'+',\n'.join(f'{k}:"{b(f"out/{k}.mp3")}"' for k in m)+'};\n'+rd('src/app.js')
fo=''.join(f'@font-face{{font-family:{n};src:url(data:font/ttf;base64,{b("fonts/"+f)})}}' for n,f in(('Lil','LilitaOne-Regular.ttf'),('Shri','Shrikhand-Regular.ttf')))
h=rd('src/page.html')
for k,v in(('/*FONTS*/',fo),('/*CSS*/',rd('src/app.css')),('/*JS*/',js)):h=h.replace(k,v)
A=[a for a in sys.argv[1:] if a!='--site']
if '--site' in sys.argv:h=h.replace('<!--SITE-->','<p id="hors"><a href="Regles-Renegade.html" download>Télécharger la version sans internet</a></p>')
open(A[0] if A else 'Regles-Renegade.html','w',encoding='utf8').write(h);print(len(h)//1024,'Ko')

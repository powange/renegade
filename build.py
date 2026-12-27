# build.py : assemble tout (dessins, sons, polices, règles maison) dans une seule page utilisable sans internet
# python3 build.py [sortie.html] [--site] [--avec _modele]
#   --site : ajoute les liens du site (version sans internet, kit de création) ; --avec : ajoute une règle rangée dans un dossier qui commence par _
# python3 build.py --editeur page.html : écrit l'éditeur visuel, avec l'application complète dedans pour essayer sa règle
# python3 build.py --kit dossier : écrit la page du kit de création (kit.html) et ses sons
import json,base64,sys,os,glob,shutil
RACINE=os.path.dirname(os.path.abspath(__file__));ch=lambda f:os.path.join(RACINE,f)
rd=lambda f:open(ch(f),encoding='utf8').read();b=lambda f:base64.b64encode(open(ch(f),'rb').read()).decode()
js=lambda x:json.dumps(x,ensure_ascii=False).replace('</','<\\/')
L=('fr','en')
def regles(): # les règles publiées : un dossier par règle ; ceux qui commencent par _ sont des modèles
    return sorted(d for d in os.listdir(ch('regles')) if os.path.exists(ch(f'regles/{d}/regle.json')) and d[0] not in '_.')
def fichier(base): # 1.mp3 ou 1.wav
    return next((f'{base}.{x}' for x in('mp3','wav') if os.path.exists(ch(f'{base}.{x}'))),None)
def regle(i): # tout ce que la page doit savoir d'une règle maison
    d=json.loads(rd(f'regles/{i}/regle.json'));v={}
    for l in L:
        f=[fichier(f'regles/{i}/voix/{l}/{n}') for n in range(1,len(d['phrases'])+1)];v[l]=[b(x) for x in f] if all(f) else []
    kit={}
    for s in d.get('sons',[]):
        propre=fichier(f"regles/{i}/sons/{s['son']}");kit[f"{i}/{s['son']}" if propre else s['son']]=b(propre or f"sons/{s['son']}.mp3")
    return dict(regle=d,voix=v,dessin=rd(f'regles/{i}/dessin.js') if 'scene' not in d else None),kit
def maison(ids):
    m=[];kit={}
    for i in ids:
        r,k=regle(i);kit|=k
        des=f"(()=>{{{r['dessin']}\nreturn dessine}})()" if r['dessin'] else 'null'
        m.append(f"{js(i)}:{{def:{js(r['regle'])},voix:{js(r['voix'])},dessin:{des}}}".replace('</script','<\\/script'))
    return 'const MAISON={'+',\n'.join(m)+'},KIT='+js(kit)+';\n'
DESSIN=lambda:'const R=(()=>{const module={};\n'+rd('src/rig.js')+'\nreturn module.exports})();\n'+rd('src/scenes.js')
SCENE=lambda:'const SC='+rd('src/scene.json')+';\n'+rd('src/scene.js')+rd('src/objets.js') # moteur des règles faites dans l'éditeur
POLICES=lambda:''.join(f'@font-face{{font-family:{n};src:url(data:font/ttf;base64,{b("fonts/"+f)})}}' for n,f in(('Lil','LilitaOne-Regular.ttf'),('Shri','Shrikhand-Regular.ttf')))
ICONE=lambda:f'<link rel="icon" type="image/svg+xml" href="data:image/svg+xml;base64,{b("icones/icone.svg")}">' # dans la page, pour marcher aussi sans internet
def page(ids,site=False,atelier=''):
    m={l:json.loads(rd(f'out/{l}/meta.json')) for l in L}
    code=DESSIN()+rd('src/clips.js')+rd('src/liste.js')+'const TEXTES='+rd('src/textes.json')+',METAS='+json.dumps(m)+';let META=METAS.fr;\nconst SONS={'+',\n'.join(l+':{\n'+',\n'.join(f'{k}:"{b(f"out/{l}/{k}.mp3")}"' for k in m[l])+'}' for l in L)+'};\n'+SCENE()+maison(ids)+rd('src/maison.js')+rd('src/app.js')+rd('src/export.js')+atelier
    h=rd('src/page.html').replace('<script>\n{','<script>/* Mediabunny, MPL-2.0 : https://github.com/Vanilagy/mediabunny */\n'+rd('lib/mp4.js').replace('</script','<\\/script')+'\n</script>\n<script>\n{')
    for k,v in(('<!--ICONE-->',ICONE()),('/*FONTS*/',POLICES()),('/*CSS*/',rd('src/app.css')),('/*JS*/',code)):h=h.replace(k,v)
    if site:h=h.replace('<!--SITE-->','<p id="hors"><a href="Regles-Renegade.html" download data-mot="hors">Télécharger la version sans internet</a><br><a href="editeur.html" data-mot="creer">Créer sa propre règle</a></p>')
    return h
def editeur():
    cat=json.loads(rd('sons/liste.json'));e,_=regle('_exemple')
    code=f"Object.assign(KIT,{js({s['nom']:b('sons/'+s['nom']+'.mp3') for s in cat})});\nconst CATALOGUE={js(cat)},EXEMPLE={js(dict(regle=e['regle'],voix=e['voix']))};\n"+rd('src/editeur.js')
    return page(regles(),atelier=code).replace('</style></head><body>',rd('src/editeur.css')+'</style></head><body class="edition">').replace('<title>Règles de la Renegade</title>','<title>L’atelier des règles</title>')
def kit(dossier):
    h=rd('src/kit.html');cat=json.loads(rd('sons/liste.json'))
    for k,v in(('<!--ICONE-->',ICONE()),('/*FONTS*/',POLICES()),('/*DESSIN*/',DESSIN()),('/*SONS*/','const CATALOGUE='+js(cat)+';')):h=h.replace(k,v)
    os.makedirs(f'{dossier}/sons',exist_ok=True)
    for s in cat:shutil.copyfile(ch(f"sons/{s['nom']}.mp3"),f"{dossier}/sons/{s['nom']}.mp3")
    open(f'{dossier}/kit.html','w',encoding='utf8').write(h)
if __name__=='__main__':
    A=sys.argv[1:]
    if A[:1]==['--editeur']:open(A[1],'w',encoding='utf8').write(editeur());sys.exit()
    if A[:1]==['--kit']:kit(A[1]);sys.exit()
    ids=regles()
    while '--avec' in A:i=A.index('--avec');ids.append(A[i+1]);del A[i:i+2]
    h=page(ids,'--site' in A);A=[a for a in A if a!='--site']
    open(A[0] if A else 'Regles-Renegade.html','w',encoding='utf8').write(h);print(len(h)//1024,'Ko')

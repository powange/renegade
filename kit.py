# kit.py : créer une règle maison. Mode d'emploi complet : CREER-UNE-REGLE.md
#   python3 kit.py nouvelle ma-regle                  crée regles/ma-regle/ à partir du modèle
#   python3 kit.py atelier ma-regle                   ouvre l'aperçu, qui se met à jour à chaque modification
#   python3 kit.py voix ma-regle [--langue en] [--phrase 2] [--prises 3] [--graine 1]     génère les phrases avec la voix du film
#   python3 kit.py verifier [ma-regle]                contrôle les fichiers avant de proposer la règle
# Python seul suffit, sauf pour « voix », qui demande : pip install qwen-tts
import sys,os,re,json,glob,hashlib,shutil,subprocess,argparse,webbrowser,threading,urllib.parse
from http.server import ThreadingHTTPServer,BaseHTTPRequestHandler
import build
from build import ch,rd,b,L,fichier
SONS=[s['nom'] for s in json.loads(rd('sons/liste.json'))]
def fini(m):print(m,file=sys.stderr);sys.exit(1)
def existe(i):
    if not re.fullmatch(r'_?[a-z0-9]+(-[a-z0-9]+)*',i):fini(f'« {i} » : le nom du dossier s\'écrit en minuscules sans accent, avec des tirets (exemple : ma-regle).')
    if not os.path.isdir(ch(f'regles/{i}')):fini(f'Le dossier regles/{i} n\'existe pas. Pour le créer : python3 kit.py nouvelle {i}')
# ---------- vérification
def pris():return set(json.loads(rd('out/fr/meta.json')))|set(re.findall(r"id:'(\w+)'",rd('src/liste.js')))|{'vetements','roue','mineurs'}
INTERDITS=r'\b(fetch|Image|Audio|XMLHttpRequest|WebSocket|EventSource|sendBeacon|navigator|document|window|globalThis|localStorage|sessionStorage|indexedDB|eval|Function|constructor|import|require|Worker|postMessage|setTimeout|setInterval|requestAnimationFrame|alert|innerHTML|href)\b|\b(self|parent|location)\s*[.\[]|https?:|<\s*(script|foreignObject|iframe|image|use)\b|\son[a-z]+\s*=\s*["\'\\]'
def verifie_scene(S,n): # une scène de l'éditeur : seulement des données connues, jamais de code. n = nombre de phrases
    E=[];R=[];K=json.loads(rd('src/scene.json'));nb=lambda x,a,z:isinstance(x,(int,float)) and not isinstance(x,bool) and a<=x<=z
    def inconnus(o,permis,ou):
        for k in o:
            if k not in permis:E.append(f'{ou} : « {k} » n\'est pas connu')
    def choix(o,k,l,ou,oblige=False):
        if k in o or oblige:
            if not isinstance(o.get(k),str) or o[k] not in l:E.append(f'{ou} : « {k} » n\'a pas une valeur connue')
    def nombre(o,k,a,z,ou,oblige=False):
        if (k in o or oblige) and not nb(o.get(k),a,z):E.append(f'{ou} : « {k} » est un nombre entre {a} et {z}')
    def moment(T,ou):
        if not(isinstance(T,list) and len(T)==3 and isinstance(T[0],int) and not isinstance(T[0],bool) and 1<=T[0]<=n and nb(T[1],0,1) and nb(T[2],-30,30)):E.append(f'{ou} : moment incorrect')
    oui=lambda o,l,ou:[E.append(f'{ou} : « {k} » vaut true ou false') for k in l if k in o and o[k] not in(0,1)]
    if not isinstance(S,dict):return['« scene » est incorrect'],R
    inconnus(S,('lumiere','fin','public','elements'),'scene');nombre(S,'lumiere',-500,2000,'scene')
    if 'fin' in S and not(isinstance(S['fin'],list) and len(S['fin'])==2 and all(nb(x,-500,2000) for x in S['fin'])):E.append('scene : « fin » est incorrect')
    for x in S.get('public',[]) if isinstance(S.get('public',[]),list) else [0]:
        if not isinstance(x,dict):E.append('scene : « public » est incorrect');continue
        inconnus(x,('t','n'),'public');nombre(x,'n',0,1,'public',True)
        if x.get('t') is not None:moment(x['t'],'public')
    L=S.get('elements');L=L if isinstance(L,list) else E.append('scene : « elements » doit être une liste') or []
    if not L:R.append('la scène est vide')
    if len(L)>60:E.append('scene : 60 éléments au plus')
    T={'perso':'personnages','objet':'objets','effet':'effets','texte':'textes'}
    for j,o in enumerate(L[:60],1):
        ou=f'élément {j}'
        if not isinstance(o,dict) or o.get('type') not in(*T,'canape'):E.append(f'{ou} : type inconnu');continue
        inconnus(o,('type','quoi','dans','de','a','entree','sortie','devant','couleur','texte','look','assis','etapes'),ou);oui(o,('devant',),ou)
        if o['type']!='canape':choix(o,'quoi',K[T[o['type']]],ou,True)
        choix(o,'entree',K['passages'],ou);choix(o,'sortie',K['passages'],ou);choix(o,'dans',K['objets'],ou);choix(o,'couleur',K['couleurs'],ou)
        for k in('de','a'):
            if o.get(k) is not None:moment(o[k],ou)
        if 'assis' in o and not(isinstance(o['assis'],list) and len(o['assis'])<=2 and all(isinstance(x,str) and (x=='rien' or x in K['personnages'] and x!='compose') for x in o['assis'])):E.append(f'{ou} : « assis » est incorrect')
        if o['type']=='texte':
            x=o.get('texte')
            if not isinstance(x,dict) or not all(isinstance(v,str) and len(v)<=80 for v in x.values()) or not str(x.get('fr','')).strip():E.append(f'{ou} : il faut un texte français de 80 caractères au plus')
            else:
                inconnus(x,('fr','en'),ou)
                if not str(x.get('en','')).strip():R.append(f'{ou} : « {x["fr"]} » n\'a pas de traduction anglaise')
        if 'look' in o:
            l=o['look']
            if not isinstance(l,dict):E.append(f'{ou} : « look » est incorrect');l={}
            inconnus(l,('coiffure','peau','cheveux','haut','bas','moustache','lunettes','barbe','rayures','bretelles','noeud'),ou);choix(l,'coiffure',K['coiffures'],ou);choix(l,'peau',K['peaux'],ou)
            for k in('cheveux','haut','bas'):choix(l,k,K['couleurs'],ou)
            oui(l,('moustache','lunettes','barbe','rayures','bretelles','noeud'),ou)
        P=o.get('etapes')
        if not isinstance(P,list) or not 1<=len(P)<=60:E.append(f'{ou} : il faut entre 1 et 60 étapes');continue
        for x in P:
            if not isinstance(x,dict):E.append(f'{ou} : étape incorrecte');continue
            inconnus(x,('t','x','y','s','r','m','geste','visage','tient','mains','trajet','allure'),ou);oui(x,('m',),ou)
            if x.get('t') is not None:moment(x['t'],ou)
            for k,a,z in(('x',-2000,3500),('y',-2000,3500),('s',.05,8)):nombre(x,k,a,z,ou,True)
            nombre(x,'r',-3600,3600,ou);nombre(x,'trajet',0,20,ou)
            choix(x,'geste',K['gestes'] if o['type']=='perso' else K['assis'] if o['type']=='canape' else K['mouvements'],ou)
            for k,l in(('visage','visages'),('tient','tient'),('allure','allures')):choix(x,k,K[l],ou)
            if 'mains' in x and not(isinstance(x['mains'],list) and len(x['mains'])==2 and all(isinstance(m,list) and len(m)==2 and all(nb(v,-600,600) for v in m) for m in x['mains'])):E.append(f'{ou} : « mains » est incorrect')
    return E,R
def verifie(i,complet=True): # (erreurs, remarques)
    E=[];R=[];D=f'regles/{i}/'
    try:d=json.loads(rd(D+'regle.json'))
    except FileNotFoundError:return[f'{D}regle.json manque'],R
    except json.JSONDecodeError as e:return[f'regle.json, ligne {e.lineno} : écriture incorrecte (virgule, guillemet ou accolade ?). {e.msg}'],R
    except UnicodeDecodeError:return['regle.json doit être enregistré en UTF-8'],R
    if not isinstance(d,dict):return['regle.json doit commencer par une accolade'],R
    if i in pris():E.append(f'« {i} » est déjà le nom d\'une règle du film : renomme le dossier')
    nb=lambda x:isinstance(x,(int,float)) and not isinstance(x,bool);txt=lambda x:isinstance(x,str) and x.strip()
    for k in d:
        if k not in('nom','description','auteur','apres','vignette','debut','fin','phrases','sons','textes','credits','mineur','scene'):R.append(f'« {k} » n\'est pas connu, il est ignoré')
    for k,m in(('nom',32),('description',60)):
        v=d.get(k)
        if not isinstance(v,dict) or not txt(v.get('fr')):E.append(f'« {k} » : il manque le texte français');v={}
        elif not txt(v.get('en')):R.append(f'« {k} » : pas de texte anglais')
        for l,x in v.items():
            if isinstance(x,str) and len(x)>m:E.append(f'« {k} » ({l}) : {len(x)} caractères, {m} au plus')
            if not isinstance(x,str) or re.search(r'[<>"&]',x):E.append(f'« {k} » ({l}) : texte sans < > " ni &')
    if not isinstance(d.get('auteur',''),str) or re.search(r'[<>"&]',d.get('auteur','')) or len(d.get('auteur',''))>40:E.append('« auteur » : un texte de 40 caractères au plus, sans < > " ni &')
    if d.get('apres') and d['apres'] not in pris()|set(build.regles()):E.append(f"« apres » : la règle « {d['apres']} » n'existe pas")
    if d.get('apres')=='fin':E.append('« apres » : « fin » est toujours la dernière séquence')
    for k,m in(('debut',10),('fin',15),('vignette',60)):
        if k in d and not(nb(d[k]) and 0<=d[k]<=m):E.append(f'« {k} » : un nombre de secondes entre 0 et {m}')
    P=d.get('phrases');P=P if isinstance(P,list) else []
    if not 1<=len(P)<=20:E.append('« phrases » : il en faut entre 1 et 20')
    for n,p in enumerate(P,1):
        if not isinstance(p,dict) or not txt(p.get('fr')):E.append(f'phrase {n} : il manque le texte français');continue
        for l,nl in(('en','anglais'),('es','espagnol')):
            if not txt(p.get(l)):R.append(f'phrase {n} : pas de texte {nl}, le sous-titre restera en français')
        for l in('fr','en','es'):
            if l in p and (not isinstance(p[l],str) or len(p[l])>160):E.append(f'phrase {n} ({l}) : un texte de 160 caractères au plus ; coupe-la en deux')
        if 'pause' in p and not(nb(p['pause']) and 0<=p['pause']<=10):E.append(f'phrase {n} : « pause » est un nombre de secondes entre 0 et 10')
        if 'dire' in p and not isinstance(p['dire'],dict):E.append(f'phrase {n} : « dire » s\'écrit {{ "fr": "..." }}')
    S=d.get('sons',[]);S=S if isinstance(S,list) else E.append('« sons » doit être une liste') or []
    for n,s in enumerate(S,1):
        if not isinstance(s,dict) or not isinstance(s.get('son'),str) or not re.fullmatch(r'[\w-]+',s['son']):E.append(f'son {n} : « son » doit être un nom de son');continue
        propre=fichier(f"{D}sons/{s['son']}")
        if not propre and s['son'] not in SONS:E.append(f"son {n} : « {s['son']} » n'existe ni dans le kit (sons/) ni dans {D}sons/ (en .mp3 ou .wav)")
        if not(isinstance(s.get('phrase',1),int) and 1<=s.get('phrase',1)<=len(P)):E.append(f'son {n} : « phrase » est un numéro entre 1 et {len(P)}')
        m=s.get('moment','debut')
        if not(m in('debut','fin') or nb(m) and 0<=m<=1):E.append(f'son {n} : « moment » vaut "debut", "fin" ou un nombre entre 0 et 1')
        for k,a,z in(('decalage',-10,15),('volume',0,1.5)):
            if k in s and not(nb(s[k]) and a<=s[k]<=z):E.append(f'son {n} : « {k} » est un nombre entre {a} et {z}')
        if 'piste' in s and not(isinstance(s['piste'],int) and 0<=s['piste']<=40):E.append(f'son {n} : « piste » est un nombre entier entre 0 et 40')
    propres=glob.glob(ch(D+'sons/*'))
    if propres and not txt(d.get('credits')):E.append('« credits » : indique d\'où viennent tes sons (site, auteur, licence)')
    T=d.get('textes',{})
    if not isinstance(T,dict) or not all(isinstance(x,str) for x in T.values()):E.append('« textes » s\'écrit { "TEXTE FRANÇAIS": "ENGLISH TEXT" }');T={}
    connus=dict(re.findall(r"'([^']+)':'([^']+)'",next(l for l in rd('src/scenes.js').split('\n') if l.startswith('const DESSINS'))))
    for k,v in T.items():
        if connus.get(k,v)!=v:E.append(f'« textes » : « {k} » est déjà traduit par « {connus[k]} » dans le film')
    if 'scene' in d:
        e,r=verifie_scene(d['scene'],len(P));E+=e;R+=r
        if os.path.exists(ch(D+'dessin.js')):E.append('une règle a soit une scène faite dans l\'éditeur, soit dessin.js, pas les deux')
    try:J='' if 'scene' in d else rd(D+'dessin.js')
    except FileNotFoundError:J='';E.append('dessin.js manque')
    except UnicodeDecodeError:J='';E.append('dessin.js doit être enregistré en UTF-8')
    if J and not re.search(r'function\s+dessine\s*\(|\bdessine\s*=',J):E.append('dessin.js doit contenir une fonction « dessine »')
    if len(J)>60000:E.append('dessin.js : 60 000 caractères au plus')
    if '\\u' in J or '\\x' in J:E.append('dessin.js : écris les caractères directement, sans \\u ni \\x')
    for n,l in enumerate(J.split('\n'),1):
        m=re.search(INTERDITS,l)
        if m:E.append(f'dessin.js, ligne {n} : « {m[0]} » n\'est pas permis, un dessin ne sert qu\'à dessiner')
    if complet:
        for l,nl in(('fr','française'),('en','anglaise')):
            f=[fichier(f'{D}voix/{l}/{n}') for n in range(1,len(P)+1)];manque=[str(n) for n,x in enumerate(f,1) if not x]
            if manque and l=='fr':E.append(f'voix {nl} : il manque la phrase {", ".join(manque)}')
            elif manque:R.append(f'voix {nl} : il manque la phrase {", ".join(manque)}. La règle n\'apparaîtra pas dans le film anglais')
        for x in glob.glob(ch(D+'**/*'),recursive=True):
            if os.path.isdir(x) or '/prises/' in x.replace('\\','/'):continue
            r=os.path.relpath(x,ch(D)).replace('\\','/');t=os.path.getsize(x)
            if not re.fullmatch(r'regle\.json|dessin\.js|voix/(fr|en)/\d+\.(mp3|wav)|sons/[\w-]+\.(mp3|wav)',r):E.append(f'{r} : ce fichier n\'a pas sa place dans le dossier')
            elif r.endswith(('mp3','wav')):
                h=open(x,'rb').read(12)
                if not(h[:3]==b'ID3' or h[0]==0xff and h[1]&0xe0==0xe0 if r.endswith('mp3') else h[:4]==b'RIFF' and h[8:]==b'WAVE'):E.append(f'{r} : ce n\'est pas un vrai fichier {r[-3:]}')
                if t>1.5e6:E.append(f'{r} : {t/1e6:.1f} Mo, 1,5 Mo au plus')
        if d.get('auteur')=='Ton prénom' and i[0]!='_':E.append('« auteur » : mets ton prénom ou ton surnom (ou enlève la ligne)')
        for l in L:
            if i[0]!='_':
                for n in range(1,len(P)+1):
                    a,z=fichier(f'{D}voix/{l}/{n}'),fichier(f'regles/_modele/voix/{l}/{n}')
                    if a and z and open(ch(a),'rb').read()==open(ch(z),'rb').read():E.append(f'voix {l}, phrase {n} : c\'est encore celle du modèle')
    return E,R
def verifier(ids):
    faux=False
    for i in ids:
        existe(i);E,R=verifie(i);faux|=bool(E);print(f'{i} : '+('à corriger' if E else 'tout est bon'))
        for x in E:print('   ERREUR   '+x)
        for x in R:print('   remarque '+x)
    if not faux and shutil.which('node'): # dessine toutes les images
        faux=subprocess.run(['node',ch('test.js'),'--regles',*ids],cwd=build.RACINE).returncode!=0
    elif not faux:print('(node n\'est pas installé : les dessins seront vérifiés sur GitHub)')
    if faux:sys.exit(1)
# ---------- nouvelle règle
def nouvelle(i):
    if i[:1]=='_' or not re.fullmatch(r'[a-z0-9]+(-[a-z0-9]+)*',i):fini('Le nom du dossier s\'écrit en minuscules sans accent, avec des tirets. Exemple : ma-regle')
    if i in pris():fini(f'« {i} » est déjà le nom d\'une règle du film.')
    if os.path.exists(ch(f'regles/{i}')):fini(f'regles/{i} existe déjà.')
    shutil.copytree(ch('regles/_modele'),ch(f'regles/{i}'),ignore=shutil.ignore_patterns('voix'))
    print(f'regles/{i} est prêt. Pour le voir : python3 kit.py atelier {i}')
# ---------- atelier : petit serveur, joignable seulement depuis cet ordinateur
def ecris_voix(i,l,n,wav): # en mp3 si possible, sinon en wav
    D=ch(f'regles/{i}/voix/{l}');os.makedirs(D,exist_ok=True);tmp=f'{D}/tmp.wav';open(tmp,'wb').write(wav)
    for x in('mp3','wav'):
        if os.path.exists(f'{D}/{n}.{x}'):os.remove(f'{D}/{n}.{x}')
    if shutil.which('ffmpeg') and subprocess.run(['ffmpeg','-v','error','-y','-i',tmp,'-ac','1','-b:a','96k',f'{D}/{n}.mp3']).returncode==0:os.remove(tmp);return
    try:
        import soundfile as sf
        a,sr=sf.read(tmp);sf.write(f'{D}/{n}.mp3',a,sr,format='MP3');os.remove(tmp)
    except Exception:os.replace(tmp,f'{D}/{n}.wav')
def prises(i):
    r={}
    for l in L:
        for f in sorted(glob.glob(ch(f'regles/{i}/voix/{l}/prises/*.wav'))):
            m=re.fullmatch(r'(\d+)-\d+\.wav',os.path.basename(f))
            if m:r.setdefault(l,{}).setdefault(m[1],[]).append(f'{l}/{os.path.basename(f)}')
    return r
def atelier(i,port=8000,ouvre=True):
    existe(i)
    def marque():return hashlib.md5(repr(sorted((f,os.stat(f).st_mtime_ns,os.path.getsize(f)) for f in glob.glob(ch(f'regles/{i}/**/*'),recursive=True) if os.path.isfile(f) and not f.endswith('tmp.wav'))).encode()).hexdigest()
    def etat(vieille):
        m=marque()
        if m==vieille:return dict(marque=m)
        E,_=verifie(i,False);r=dict(marque=m,erreurs=E,prises=prises(i))
        if any('dessin.js' not in x for x in E):return r   # l'aperçu garde la dernière version correcte
        d=json.loads(rd(f'regles/{i}/regle.json'));kit={}
        for s in d.get('sons',[]):
            p=fichier(f"regles/{i}/sons/{s['son']}");kit[f"{i}/{s['son']}" if p else s['son']]=b(p or f"sons/{s['son']}.mp3")
        v={l:[(lambda f:b(f) if f else None)(fichier(f'regles/{i}/voix/{l}/{n}')) for n in range(1,len(d['phrases'])+1)] for l in L}
        return r|dict(regle=d,dessin=None if 'scene' in d else rd(f'regles/{i}/dessin.js'),voix=v,kit=kit)
    class H(BaseHTTPRequestHandler):
        def log_message(self,*a):pass
        def rend(self,corps,type_='application/json',code=200):
            corps=corps if isinstance(corps,bytes) else corps.encode();self.send_response(code);self.send_header('Content-Type',type_+('' if 'audio' in type_ else '; charset=utf-8'));self.send_header('Content-Length',str(len(corps)));self.send_header('Cache-Control','no-store');self.end_headers();self.wfile.write(corps)
        def ici(self): # refuse un autre site qui viserait ce serveur
            if self.headers.get('Host') in(f'localhost:{port}',f'127.0.0.1:{port}'):return True
            self.rend('refusé','text/plain',403)
        def prise(self,q):
            f=q.get('f',[''])[0];return ch(f'regles/{i}/voix/'+f.replace('/','/prises/')) if re.fullmatch(r'(fr|en)/\d+-\d+\.wav',f) and os.path.exists(ch(f'regles/{i}/voix/'+f.replace('/','/prises/'))) else None
        def do_GET(self):
            if not self.ici():return
            u=urllib.parse.urlparse(self.path);q=urllib.parse.parse_qs(u.query)
            try:
                if u.path=='/':self.rend(build.page([x for x in build.regles() if x!=i],atelier=f"const ATELIER={{id:'{i}'}};\n"+rd('src/atelier.js')),'text/html')
                elif u.path=='/regle':self.rend(json.dumps(etat(q.get('marque',[''])[0])))
                elif u.path=='/prise' and self.prise(q):self.rend(open(self.prise(q),'rb').read(),'audio/wav')
                else:self.rend('introuvable','text/plain',404)
            except (BrokenPipeError,ConnectionResetError):pass
            except Exception as e:self.rend(f'{type(e).__name__} : {e}','text/plain',500) # un fichier en cours d'écriture : l'atelier redemande aussitôt
        def do_POST(self):
            if not self.ici():return
            corps=self.rfile.read(min(int(self.headers.get('Content-Length',0)),30_000_000))
            if self.headers.get('X-Atelier')!='1':return self.rend('refusé','text/plain',403)
            u=urllib.parse.urlparse(self.path);q=urllib.parse.parse_qs(u.query);l=q.get('langue',[''])[0];n=q.get('n',[''])[0]
            if l not in L or not re.fullmatch(r'\d{1,2}',n):return self.rend('demande incorrecte','text/plain',400)
            if u.path=='/garde' and self.prise(q):corps=open(self.prise(q),'rb').read()
            elif u.path!='/voix' or corps[:4]!=b'RIFF':return self.rend('demande incorrecte','text/plain',400)
            ecris_voix(i,l,int(n),corps);self.rend('{}')
    s=None
    for port in range(port,port+20):
        try:s=ThreadingHTTPServer(('127.0.0.1',port),H);break
        except OSError:pass
    if not s:fini('Aucun port libre.')
    print(f'Atelier de « {i} » : http://localhost:{port}   (Ctrl+C pour arrêter)',flush=True)
    if ouvre:threading.Timer(.5,webbrowser.open,(f'http://localhost:{port}',)).start()
    try:s.serve_forever()
    except KeyboardInterrupt:print()
# ---------- voix du film
REF="Bonsoir, chers amis jongleurs ! Et bienvenue au Renégade ! Le principe est simple comme bonjour ! Vous montez sur scène, vous présentez un trick, et si c'est réussi, et que le public est impressionné, vous gagnez... une bière !"
def a_dire(p,l): # « Renegade » se dit à l'anglaise ; en français, le « s » de « tricks » s'entend même au singulier
    if p.get('dire',{}).get(l):return p['dire'][l]
    t=re.sub('ren[eé]gade','Rènigueïde' if l=='fr' else 'Rennigayde',p.get(l) or '',flags=re.I)
    return re.sub(r'\b(trick)s?\b',r'\1s',t,flags=re.I) if l=='fr' else t
def format_calcul(): # sans calcul bfloat16 intégré (processeurs d'avant 2022 environ), ce format est des dizaines de fois plus lent que float32
    try:infos=open('/proc/cpuinfo').read()
    except OSError:return 'bfloat16'
    return 'bfloat16' if 'avx512_bf16' in infos or 'amx_bf16' in infos else 'float32'
def voix(i,l,seule,nb,graine):
    existe(i);E,_=verifie(i,False);E=[x for x in E if 'dessin.js' not in x]
    if E:fini('regle.json est à corriger d\'abord :\n  '+'\n  '.join(E))
    P=json.loads(rd(f'regles/{i}/regle.json'))['phrases'];T=[(n,a_dire(p,l)) for n,p in enumerate(P,1) if seule in(None,n)];T=[(n,t) for n,t in T if t]
    if not T:fini('Aucune phrase à dire : vérifie le numéro, ou écris les textes de cette langue dans regle.json.')
    try:import torch,soundfile as sf;from qwen_tts import Qwen3TTSModel
    except ImportError as e:fini(f'Il manque un outil ({e.name}). Installe la voix : pip install qwen-tts   (voir CREER-UNE-REGLE.md)')
    gpu=torch.cuda.is_available();print('Chargement de la voix (la première fois : 4,5 Go à télécharger)...',flush=True)
    m=Qwen3TTSModel.from_pretrained(os.environ.get('RENEGADE_MODELE','Qwen/Qwen3-TTS-12Hz-1.7B-Base'),device_map='cuda:0' if gpu else 'cpu',dtype=torch.bfloat16 if gpu else getattr(torch,format_calcul()))
    a,sr=sf.read(ch('voix-C-seule.wav'));modele=m.create_voice_clone_prompt(ref_audio=(a[:12*sr],sr),ref_text=REF)
    D=ch(f'regles/{i}/voix/{l}');os.makedirs(D+'/prises',exist_ok=True)
    for n,t in T:
        for k in range(1,nb+1):
            torch.manual_seed(graine*1000+k*71+n);w,s=m.generate_voice_clone(text=t,language='French' if l=='fr' else 'English',voice_clone_prompt=modele,max_new_tokens=60+3*len(t))
            f=f'{D}/prises/{n}-{k}.wav';sf.write(f,w[0],s);print(f'phrase {n}, prise {k} : {len(w[0])/s:.1f} s',flush=True)
            if k==1 and (not fichier(f'regles/{i}/voix/{l}/{n}')):ecris_voix(i,l,n,open(f,'rb').read())
    print(f'Fini. Écoute et choisis les prises dans l\'atelier : python3 kit.py atelier {i}')
if __name__=='__main__':
    p=argparse.ArgumentParser(description='Créer une règle maison pour le film des règles de la Renegade (mode d\'emploi : CREER-UNE-REGLE.md)');s=p.add_subparsers(dest='c',required=True)
    x=s.add_parser('nouvelle',help='créer le dossier d\'une règle');x.add_argument('nom')
    x=s.add_parser('atelier',help='voir la règle pendant qu\'on l\'écrit');x.add_argument('nom');x.add_argument('--port',type=int,default=8000);x.add_argument('--sans-navigateur',action='store_true')
    x=s.add_parser('voix',help='générer les phrases avec la voix du film');x.add_argument('nom');x.add_argument('--langue',choices=L,default='fr');x.add_argument('--phrase',type=int);x.add_argument('--prises',type=int,default=3);x.add_argument('--graine',type=int,default=1)
    x=s.add_parser('verifier',help='contrôler une règle, ou toutes');x.add_argument('nom',nargs='?')
    a=p.parse_args()
    if a.c=='nouvelle':nouvelle(a.nom)
    elif a.c=='atelier':atelier(a.nom,a.port,not a.sans_navigateur)
    elif a.c=='voix':voix(a.nom,a.langue,a.phrase,a.prises,a.graine)
    else:verifier([a.nom] if a.nom else ['_modele','_exemple']+build.regles())

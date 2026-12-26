# voix/demande.py : les demandes de voix envoyées par l'atelier sous forme de ticket GitHub (voir .github/workflows/voix.yml)
#   lire              contrôle la demande et dit si elle peut partir
#   generer <prise>   dit les phrases avec la voix du film -> sortie/<prise>.json (demande qwen-tts et ffmpeg)
#   ranger            réunit les prises dans demandes/<id>.json, sur la branche « voix », où l'atelier vient les chercher
# Le texte d'une demande vient de n'importe qui : il est lu ici comme une donnée, jamais placé dans une commande.
import base64,datetime,glob,json,os,re,subprocess,sys,tempfile
PHRASES,LETTRES,JOURS,PAR_JOUR,BRANCHE=6,200,30,10,'voix'
class Refus(Exception):pass
def demande(corps):
    m=re.search(r'```json\s*(\{.*?\})\s*```',corps or '',re.S)
    try:d=json.loads(m[1])
    except (TypeError,ValueError,RecursionError):raise Refus("Je ne retrouve pas la demande de l'atelier dans ce texte. Recommence depuis l'atelier, sans modifier le texte préparé.")
    P=d.get('phrases')
    if not re.fullmatch(r'[a-z0-9]{12}',str(d.get('id'))) or d.get('langue') not in('fr','en') or not isinstance(P,list) or not all(isinstance(p,str) for p in P):raise Refus("La demande est incomplète. Recommence depuis l'atelier, sans modifier le texte préparé.")
    P=[' '.join(p.split()) for p in P]
    if not 1<=len(P)<=PHRASES:raise Refus(f'Une demande contient de 1 à {PHRASES} phrases.')
    if any(len(p)>LETTRES or not re.search(r'[^\W\d_]',p) or not p.isprintable() for p in P):raise Refus(f'Chaque phrase doit contenir des mots, et {LETTRES} caractères au plus.')
    return dict(id=d['id'],langue=d['langue'],phrases=P)
def evenement():return json.load(open(os.environ.get('DEMANDE') or os.environ['GITHUB_EVENT_PATH'],encoding='utf8'))
def recentes(auteur): # demandes de cette personne depuis 24 h, celle-ci comprise
    hier=(datetime.datetime.now(datetime.timezone.utc)-datetime.timedelta(days=1)).strftime('%Y-%m-%dT%H:%M:%SZ')
    r=json.loads(subprocess.run(['gh','api','-X','GET',f"repos/{os.environ['GH_REPO']}/issues",'-f','creator='+auteur,'-f','state=all','-f','since='+hier,'-f','per_page=100'],check=True,capture_output=True,text=True).stdout)
    return sum(t['title'].startswith('Voix : ') and t['created_at']>=hier for t in r)
def lire():
    e=evenement();t=e['issue'];fait={}
    proprio=t.get('author_association')=='OWNER'
    try:
        demande(t.get('body'))
        if e['action']=='opened' and not proprio and recentes(t['user']['login'])>PAR_JOUR:raise Refus(f'{PAR_JOUR} demandes par jour et par personne, au plus. Réessaie demain.')
    except Refus as r:fait=dict(suite='refus',raison=str(r))
    else:
        libre=e['action']=='labeled' or proprio or os.environ.get('VALIDATION')!='oui'
        fait=dict(suite='go' if libre else 'attente')
    with open(os.environ['GITHUB_OUTPUT'],'a',encoding='utf8') as f:f.writelines(f'{k}={v}\n' for k,v in fait.items())
    print(fait)
def generer(prise):
    import librosa,numpy as np,soundfile as sf,time,torch
    sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    from qwen_tts import Qwen3TTSModel
    from kit import REF,a_dire,format_calcul
    d=demande(evenement()['issue']['body']);l=d['langue'];torch.set_num_threads(os.cpu_count())
    m=Qwen3TTSModel.from_pretrained('Qwen/Qwen3-TTS-12Hz-1.7B-Base',device_map='cpu',dtype=getattr(torch,format_calcul()))
    a,sr=sf.read('voix-C-seule.wav');ref=m.create_voice_clone_prompt(ref_audio=(a[:12*sr],sr),ref_text=REF);R=[]
    for n,p in enumerate(d['phrases'],1):
        x=a_dire({l:p},l);torch.manual_seed(1000+prise*71+n);t=time.time()
        w,s=m.generate_voice_clone(text=x,language='French' if l=='fr' else 'English',voice_clone_prompt=ref,max_new_tokens=60+3*len(x));w=np.asarray(w[0],dtype='float32')
        f0=librosa.yin(w,fmin=70,fmax=420,sr=s);e=librosa.feature.rms(y=w)[0];k=min(len(f0),len(e));v=f0[:k][e[:k]>.3*e.max()]
        with tempfile.TemporaryDirectory() as T:
            sf.write(T+'/a.wav',w,s);subprocess.run(['ffmpeg','-v','error','-i',T+'/a.wav','-ac','1','-b:a','96k',T+'/a.mp3'],check=True);son=base64.b64encode(open(T+'/a.mp3','rb').read()).decode()
        R.append(dict(son=son,hauteur=round(float(np.median(v))) if len(v) else 0));print(f'phrase {n} : {len(w)/s:.1f} s de voix, {R[-1]["hauteur"]} Hz, {time.time()-t:.0f} s de calcul',flush=True)
    os.makedirs('sortie',exist_ok=True);json.dump(R,open(f'sortie/{prise}.json','w'))
def git(*a,**k):return subprocess.run(['git',*a],check=k.pop('check',True),capture_output=True,text=True,**k).stdout.strip()
def ranger():
    d=demande(evenement()['issue']['body']);prises=[json.load(open(f)) for f in sorted(glob.glob('sortie/*.json'))]
    if not prises:sys.exit('aucune prise à ranger')
    jour=datetime.date.today() # les versions les plus aiguës d'abord : ce sont en général les plus enjouées
    r=json.dumps(dict(id=d['id'],langue=d['langue'],date=jour.isoformat(),phrases=[dict(texte=p,versions=[x['son'] for x in sorted((q[i] for q in prises),key=lambda x:-x['hauteur'])]) for i,p in enumerate(d['phrases'])]),ensure_ascii=False)
    for essai in range(6): # une seule version de la branche est gardée, sans historique : elle ne grossit pas. On recommence si une autre demande l'a changée entre-temps
        git('fetch','--no-tags','origin',f'+refs/heads/{BRANCHE}:refs/remotes/origin/{BRANCHE}',check=False)
        avant=git('ls-remote','origin',f'refs/heads/{BRANCHE}').split('\t')[0]
        with tempfile.TemporaryDirectory() as T:
            env=os.environ|{'GIT_INDEX_FILE':T+'/index'};w='--work-tree='+T+'/w';os.makedirs(T+'/w/demandes')
            if avant:git('read-tree',avant,env=env);git(w,'checkout-index','-a',env=env)
            for f in glob.glob(T+'/w/demandes/*.json'):
                try:vieux=datetime.date.fromisoformat(json.load(open(f,encoding='utf8'))['date'])<jour-datetime.timedelta(days=JOURS)
                except (ValueError,KeyError,TypeError):vieux=True
                if vieux:os.remove(f)
            with open(f"{T}/w/demandes/{d['id']}.json",'w',encoding='utf8') as f:f.write(r)
            git(w,'add','-A',env=env);c=git('commit-tree',git('write-tree',env=env),'-m',"Voix demandées depuis l'atelier")
        p=subprocess.run(['git','push',f'--force-with-lease=refs/heads/{BRANCHE}:{avant}','origin',f'{c}:refs/heads/{BRANCHE}'],capture_output=True,text=True)
        if not p.returncode:return print('rangé :',d['id'],len(prises),'prises')
        print('je recommence :',p.stderr[-300:])
    sys.exit('la branche des voix change sans arrêt')
if __name__=='__main__':
    c=sys.argv[1]
    if c=='generer':generer(int(sys.argv[2]))
    else:dict(lire=lire,ranger=ranger)[c]()

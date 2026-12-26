# essai-voix/generer.py : dit les phrases de phrases.json avec la voix du film, et note les durées (à lancer depuis la racine)
#   python3 essai-voix/generer.py 1   -> essai-voix/sortie/phrase1-prise1.mp3 ... et prise1.json
import json,os,subprocess,sys,time
sys.path.insert(0,os.getcwd())
import soundfile as sf,torch
from qwen_tts import Qwen3TTSModel
from kit import REF,a_dire
prise=int(sys.argv[1]);D='essai-voix/sortie';os.makedirs(D,exist_ok=True);torch.set_num_threads(os.cpu_count())
# sans calcul bfloat16 intégré (AMD EPYC 7763, fréquent chez GitHub), ce format est plus de 20 fois plus lent : on passe en float32
infos=open('/proc/cpuinfo').read();format=os.environ.get('FORMAT') or ('bfloat16' if 'avx512_bf16' in infos or 'amx_bf16' in infos else 'float32')
t=time.time();m=Qwen3TTSModel.from_pretrained(os.environ.get('RENEGADE_MODELE','Qwen/Qwen3-TTS-12Hz-1.7B-Base'),device_map='cpu',dtype=getattr(torch,format))
a,sr=sf.read('voix-C-seule.wav');ref=m.create_voice_clone_prompt(ref_audio=(a[:12*sr],sr),ref_text=REF)
cpu=next((l.split(':')[1].strip() for l in open('/proc/cpuinfo') if l.startswith('model name')),'?')
r=dict(prise=prise,processeur=cpu,coeurs=os.cpu_count(),format=format,chargement=round(time.time()-t,1),phrases=[]);print(r,flush=True)
for n,p in enumerate(json.load(open('essai-voix/phrases.json')),1):
    x=a_dire({'fr':p},'fr');torch.manual_seed(1000+prise*71+n);t=time.time()
    w,s=m.generate_voice_clone(text=x,language='French',voice_clone_prompt=ref,max_new_tokens=60+3*len(x))
    f=f'{D}/phrase{n}-prise{prise}';sf.write(f+'.wav',w[0],s)
    subprocess.run(['ffmpeg','-v','error','-y','-i',f+'.wav','-b:a','128k',f+'.mp3'],check=True);os.remove(f+'.wav')
    r['phrases'].append(dict(texte=p,son=round(len(w[0])/s,1),calcul=round(time.time()-t,1)));print(r['phrases'][-1],flush=True)
json.dump(r,open(f'{D}/prise{prise}.json','w'),ensure_ascii=False,indent=1)

# voix/voix.py : enregistre les phrases de voix/textes.json avec la voix du film (à lancer depuis la racine)
#   pip install qwen-tts, puis télécharger le modèle Qwen/Qwen3-TTS-12Hz-1.7B-Base dans le dossier qb/
#   python3 voix/voix.py 1 c1,c2      -> voix/c1_1.wav ... ; garder la meilleure prise sous le nom voix/c1.wav
#   python3 voix/voix.py 1 c1,c2 en   -> même chose en anglais, dans voix/en/
import json,sys,time,torch,soundfile as sf,os
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(4)
en=sys.argv[3:]==['en'];D='voix/en' if en else 'voix';T=json.load(open(D+'/textes.json'));take=int(sys.argv[1]);keys=sys.argv[2].split(',') if sys.argv[2:] else list(T)
m=Qwen3TTSModel.from_pretrained('qb',device_map='cpu',dtype=torch.bfloat16)
a,sr=sf.read('voix-C-seule.wav');ref=a[:int(12.0*sr)]
p=m.create_voice_clone_prompt(ref_audio=(ref,sr),ref_text="Bonsoir, chers amis jongleurs ! Et bienvenue au Renégade ! Le principe est simple comme bonjour ! Vous montez sur scène, vous présentez un trick, et si c'est réussi, et que le public est impressionné, vous gagnez... une bière !")
for k in keys:
    torch.manual_seed(take*100+len(k)+ord(k[0])+int(k[1]));t=time.time()
    w,s=m.generate_voice_clone(text=T[k],language='English' if en else 'French',voice_clone_prompt=p,max_new_tokens=160)
    sf.write(f'{D}/{k}_{take}.wav',w[0],s);print(k,round(len(w[0])/s,2),'s en',round(time.time()-t),flush=True)
print('FINI',flush=True)

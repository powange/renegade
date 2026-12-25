# sons.py : écrit chaque bruitage et chaque bout de musique du film dans sons/, avec leur catalogue sons/liste.json.
# Ce sont les sons que les règles maison utilisent par leur nom. À relancer après un changement dans sfx.py.
import json,os,subprocess,numpy as np
from scipy.io import wavfile
import sfx as S
SR=S.SR
_,O=wavfile.read('orchestre-seul.wav');O=O.astype(float)/32768;O=O if O.ndim<2 else O.mean(1);O/=np.percentile(abs(O),99.9)
def musique(a,b,entree,sortie): # a et b en mesures de 2 s
    x=O[int(a*2*SR):int(b*2*SR)].copy();i,j=int(entree*SR),int(sortie*SR);x[:i]*=np.linspace(0,1,i);x[-j:]*=np.linspace(1,0,j);return x
LISTE=[('Impacts',[
 ('pop','Bouchon qui saute, apparition',S.pop()),('boing','Ressort, rebond',S.boing(150,.5)),('boing-grave','Ressort plus lourd',S.boing(110,.7)),('boum','Coup sourd, chute',S.thud()),
 ('claque','Porte ou tampon qui claque',S.slam()),('fracas','Tout s’écroule',S.crash()),('cadenas','Cadenas qui se ferme',S.lock()),('tonnerre','Coup de tonnerre',S.thunder()),('canape','On tombe dans le canapé',S.couch())]),
('Mouvements',[
 ('monte','Sifflet qui monte',S.whistle(500,1500,.4)),('descend','Sifflet qui descend',S.whistle(1700,400,.42,curve=1.4)),('souffle','Passage rapide',S.whoosh()),('zip','Vêtement retiré d’un coup',S.zip_()),
 ('pas','Pas qui courent',S.feet()),('marches','Petites notes qui montent',S.steps()),('balles','Balles qui tombent',S.balls()),('roue','Roue qui tourne et ralentit',S.wheel())]),
('Objets',[
 ('flash','Flash d’un vieil appareil photo',S.flash()),('declic','Déclencheur',S.shutter()),('caisse','Caisse enregistreuse',S.register()),('verse','On verse un verre',S.pour()),('tchin','Verres qui trinquent',S.clink()),('paille','On boit à la paille',S.slurp()),
 ('klaxon','Klaxon',S.honk()),('ding','Clochette',S.ding()),('buzz','Mauvaise réponse',S.buzz()),('tictac','Horloge',S.ticktock(8,.2)),('etoiles','Étincelles, réussite',S.sparkle()),('chanson','Quelques notes chantées',S.air())]),
('Ambiances',[
 ('applaudir','Applaudissements',S.clap(40,1.6)),('foule','Public en délire',S.foule(2.6)),('grillons','Grand silence gêné',S.grillons()),('berceuse','Petite berceuse',S.berceuse())]),
('Musique',[
 ('musique-ouverture','L’orchestre ouvre le film',musique(0,4.9,.01,1.3)),('musique-surprise','Deux mesures pour une arrivée',musique(11,12,.01,.35)),('musique-euphorie','Le trick exceptionnel',musique(21,23,.02,.5)),('musique-finale','Le grand final',musique(17,24.8,.03,.8))])]
os.makedirs('sons',exist_ok=True);cat=[]
for groupe,l in LISTE:
    for nom,desc,x in l:
        # même niveau que dans le film : les volumes d'une règle maison valent ceux de audio.py
        k=2.0;wavfile.write('/tmp/_son.wav',SR,(np.clip(x/k,-1,1)*32767).astype(np.int16))
        subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/_son.wav','-ac','1','-b:a','96k',f'sons/{nom}.mp3'],check=True)
        cat.append(dict(nom=nom,groupe=groupe,desc=desc,dur=round(len(x)/SR,2),pic=round(float(abs(x).max()),2)))
json.dump(cat,open('sons/liste.json','w'),ensure_ascii=False,indent=1);print(len(cat),'sons')

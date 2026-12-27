# audio.py [fr] [en] : fabrique une piste son par séquence et par langue (voix C + orchestre ponctuel + bruitages) et les repères pour l'animation.
# Pour ajouter une règle : ajouter une entrée dans CLIPS (morceau de voix, pauses, bruitages, musique), puis relancer.
import sys,os,json,subprocess,numpy as np
from math import gcd
from scipy.io import wavfile
from scipy.signal import resample_poly
import sfx as S
from sfx import SR,bp
def rd(f):
    sr,a=wavfile.read(f);a=a.astype(float)/32768
    if a.ndim>1:a=a.mean(1)
    g=gcd(SR,sr);return resample_poly(a,SR//g,sr//g)
O=rd('orchestre-seul.wav');O/=np.percentile(abs(O),99.9)
VOIX={}
def voix(f):
    if f not in VOIX:v=rd(f);VOIX[f]=v/abs(v).max()
    return VOIX[f]
# pauses : (moment dans la voix, durée ajoutée, nom, largeur de recherche du creux ; .2 par défaut, à réduire si le creux trouvé tombe au milieu d'un mot). fx : (nom de pause ou moment de voix, décalage, son, volume)
# rempl : (début, fin, phrase) remplace ce passage par voix/<phrase>.wav ; les autres moments restent ceux de la voix d'origine et sont recalés tout seuls.
# rep : autres repères (moments de voix) transmis à l'animation. musique : (mesure début, fin, calage, fondu entrée, fondu sortie)
CLIPS=[
 dict(id='intro',voix='voix-C-seule.wav',a=0,b=18.40,pre=3.6,post=1.5,rempl=[(1.9,3.72,'n1'),(6.42,7.55,'n3')],
  pauses=[(6.45,.35,'scene'),(7.6,.3,'trick'),(10.2,.15,'impress'),(11.85,.85,'biere'),(12.7,.55,'rate')],
  st=[(.1,1.8,'b1'),(1.93,3.7,'b2'),(3.8,5.3,'b3'),(5.5,7.6,'b4'),(7.75,10.2,'b5'),(10.3,11.95,'b6'),(12.1,13.7,'b7'),(13.86,15.95,'b8'),(16.0,18.35,'b9')],
  rep=dict(bonsoir=.11,bienvenue=1.96,principe=3.77,montez=5.3,presente=6.6,reussi=7.83,public=8.8,gagnez=10.3,encore=13.0,essais=13.86,dignite=16.13,rembourse=17.1,ticket=18.3),
  fx=[('scene',-.12,S.steps(),.42),('trick',0,S.whistle(500,1500,.22),.3),('trick',.2,S.whistle(1500,600,.22),.3),('impress',-.02,S.sparkle(),.3),
      ('biere',.04,S.pop(),.75),('biere',.16,S.pour(.6),.4),('biere',.66,S.clink(),.35),('rate',0,S.balls(),.6),('ticket',.1,S.register(),.5)],
  mus=[(0,4.9,0,.01,1.3)]),
 dict(id='next',voix='voix-C-seule.wav',a=18.40,b=26.77,pre=1.1,post=1.3,
  pauses=[(21.15,.75,'next'),(23.1,.15,'sourit'),(23.65,.2,'salue'),(24.95,.55,'quitte')],
  st=[(18.5,20.5,'q1'),(20.6,21.2,'q2'),(21.26,22.2,'q3'),(22.32,24.95,'q4'),(25.05,26.75,'q5')],
  rep=dict(attention=18.54,crie=19.48,cri=20.66,termine=21.34,sourire=22.46,saluer=23.21,partir=23.98,mechant=25.05,juste=25.7,definitif=26.55),
  fx=[('attention',-.75,S.boing(150,.4),.3),('next',0,S.whistle(1700,350,.42,curve=1.4),.38),('next',.42,S.crash(),.42),('sourit',-.02,S.sparkle(),.4),('salue',0,S.whistle(700,380,.2),.3),
      ('quitte',-.05,S.feet(),.5),('quitte',.25,S.whoosh(),.35),('definitif',.17,S.slam(),.7)],
  mus=[(11,12,'attention',.01,.35)]),
 dict(id='photo',voix='voix-C-seule.wav',a=26.77,b=31.45,pre=1.1,post=1.7,rempl=[(28.98,31.43,'n2')],
  pauses=[(28.19,.75,'photo',.015),(28.85,.8,'video')],
  st=[(26.8,28.15,'h1'),(28.2,28.9,'h3'),(29.04,31.4,'h2')],
  rep=dict(enfin=27.0,passe=29.05,reste=30.41,cadenas=31.38),
  fx=[('photo',.03,S.flash(),.9),('video',.03,S.flash(),.75),('video',.3,S.boing(170,.4),.3),('passe',.55,S.whoosh(.5),.3),('cadenas',.05,S.lock(),.65)],mus=[]),
 dict(id='fin',voix='voix-C-seule.wav',a=31.45,b=38.20,pre=.5,post=7.4,
  pauses=[(33.8,.6,'canape'),(36.5,.75,'ridicule')],
  st=[(31.55,33.9,'z1'),(34.1,36.5,'z2'),(36.75,38.18,'z3')],
  rep=dict(place=32.39,surtout=34.12,peur=35.12,nous=36.79,venus=37.32,fin=38.15),
  fx=[('canape',.02,S.couch(),.6),('ridicule',.03,S.honk(),.45),('ridicule',.4,S.whistle(1200,500,.3),.25)],
  mus=[(17,24.8,('fin',.05-8),.03,.8)]),
 # --- séquences en phrases séparées : segs = (fichier voix/x.wav, silence après). Repères : x = début, xf = fin, (x,.4) = à 40 % de la phrase
 dict(id='canape',pre=.8,post=1.5,segs=[('c1',.55),('c2',.6),('c3',0)],
  fx=[('c1f',.06,S.couch(),.6),('c2f',.06,S.couch(),.6),('c2',.2,S.sparkle(),.25),('c3',.1,S.ticktock(8,.2),.3),(('c3',.74),-.05,S.ding(),.35),(('c3',.74),0,S.boing(150,.5),.5),(('c3',.74),.55,S.sparkle(),.3)],mus=[]),
 dict(id='groupe',pre=1.0,post=1.8,segs=[('g1',.5),('g2',.85),('g3',0)],
  fx=[('g1',-.7,S.whistle(500,1500,.45),.3),('g1f',.05,S.clap(.6,.2),.3),(('g2',.68),0,S.whistle(1500,600,.3),.28),('g2f',.1,S.register(),.5),('g3',-.1,S.pop(),.6),('g3f',.1,S.slurp(.9),.5)],mus=[]),
 dict(id='routine',pre=1.0,post=1.6,segs=[('r1',.65),('r2',1.0),('r3',0)],
  fx=[('r1',-.8,S.whoosh(),.3),('r1f',.12,S.slam(),.65),(('r2',.42),0,S.ticktock(12,.14),.3),('r2f',.08,S.whistle(1700,350,.3,curve=1.4),.3),('r2f',.36,S.crash(),.4),('r3f',0,S.clap(1.2,2.6),.45)],mus=[]),
 dict(id='clash',pre=1.0,post=1.9,segs=[('k1',.75),('k2',.55),('k3',.55),('k4',.75),('k5',0)],
  fx=[('k1f',-.35,S.thunder(),.6),(('k2',.35),0,S.feet(),.4),(('k2',.8),0,S.sparkle(),.3),(('k3',.12),0,S.balls(),.5),('k3f',0,S.whistle(700,1400,.22),.28),(('k4',0),-.1,S.pop(),.5),('k4f',-.15,S.clap(1,1.4),.35),(('k5',.12),0,S.whistle(1700,500,.38),.25),(('k5',.12),.4,S.thud(),.6),('k5f',.0,S.ding(),.35)],
  mus=[(11,12,('k1',-1.0),.01,.3)]),
 *[dict(id=f'vet{n}',pre=1.0,post=1.6,segs=[('v1',.6),(f'v{n}',1.0),('v5',.6),('v6',0)],
  fx=[('v1',-.1,S.whoosh(),.3),*[((f'v{n}',a),d,S.zip_(),.35) for a,d in z],('v5f',.0,S.register(),.4),(('v6',.38),0,S.buzz(.35),.3),('v6f',.1,S.slam(),.5),('v6f',.12,S.boing(170,.4),.3)],mus=[]) for n,z in((2,((.36,0),)),(4,((.42,0),)))],
 *[dict(id=f'roue{n}',pre=1.0,post=2.0,segs=[('w1',.5),(f'w{n}',1.65),('w5',1.45),('w6',1.15),('w7',1.0),('w8',0)],
  fx=[('w1',-.5,S.whistle(1500,500,.4),.28),('w1',-.05,S.slam(),.5),(f'w{n}f',.05,S.wheel(1.3),.45),('w5',-.15,S.ding(),.3),('w5f',.02,S.air(),.35),('w6',-.5,S.wheel(.4,8),.35),('w6f',-.05,S.balls(),.55),('w6f',.1,S.boing(170,.4),.35),('w7',-.5,S.wheel(.4,8),.35),('w7',-.1,S.zip_(),.35),('w8',-.5,S.wheel(.4,8),.35),(('w8',.28),0,S.buzz(.4),.25),('w8f',.1,S.feet(),.5),('w8f',.4,S.whoosh(),.35)],mus=[]) for n in(2,4)],
 dict(id='enfants',pre=1.0,post=1.7,segs=[('e1',1.5),('e2',.9),('e3',0)],
  fx=[(('e1',.6),-.02,S.slam(),.55),('e2',-.1,S.berceuse(),.22),('e2f',.4,S.boing(150,.5),.45),('e3',.3,S.whistle(700,1500,.25),.2),('e3f',.05,S.clap(1.1,3.6),.35)],mus=[]),
 dict(id='soft',pre=1.0,post=1.7,segs=[('s1',.7),('s2',1.05),('s3',0)],
  fx=[('s1f',-.3,S.sparkle(),.3),('s1f',-.2,S.clap(.7,.9),.25),(('s2',.42),0,S.buzz(.4),.28),('s2f',.2,S.pop(),.7),('s2f',.32,S.pour(.6),.35),('s3',.1,S.whoosh(),.25),('s3f',.05,S.sparkle(),.35)],mus=[]),
 dict(id='eau',pre=1.0,post=1.6,segs=[('o1',1.5),('o2',.9),('o3',0)],
  fx=[('o1f',-.1,S.grillons(1.4),.16),('o2f',.1,S.pop(),.6),('o2f',.25,S.pour(.5),.35),('o3f',.0,S.slurp(.6),.3)],mus=[]),
 dict(id='exceptionnel',pre=1.0,post=2.2,segs=[('x1',.6),('x2',1.3),('x3',.9),('x4',0)],
  fx=[('x2',-.1,S.foule(3.4),.4),('x2f',.0,S.clap(1.4,3.1),.35),(('x3',.55),-.3,S.whistle(1700,500,.35),.22),(('x3',.55),.12,S.slam(),.5),('x3f',.0,S.sparkle(),.35),('x4f',.05,S.boing(170,.4),.35)],
  mus=[(21,23,('x2',-.1),.02,.5)]),
 *[dict(id=i,pre=.9,post=1.5,segs=g,fx=[('m1',-.5,S.whoosh(),.25),('m1f',.05,S.lock(),.55)],mus=[]) for i,g in(('minvet',[('m1',0)]),('minroue',[('m1',.75),('m2',0)]))],
 dict(id='filrouge',pre=1.0,post=2.2,segs=[('f1',.6),('f2',.8),('f3',.6),('f4',.9),('f5',0)],
  fx=[('f1',-.0,S.balls(),.35),('f1',.95,S.balls(),.35),('f1',1.9,S.balls(),.35),('f1f',-.3,S.clap(.8,2),.3),('f2f',-.05,S.zip_(),.4),('f2f',.05,S.slam(),.5),('f3',0,S.feet(),.35),('f3f',.2,S.balls(),.35),('f4',-.3,S.feet(),.3),('f4f',.2,S.balls(),.35),(('f5',.5),0,S.clap(.9,4),.35),(('f5',.5),.05,S.sparkle(),.3),('f5f',.1,S.whistle(900,250,.35),.3),('f5f',.42,S.thud(),.7)],mus=[]),
 dict(id='menage',pre=1.2,post=1.9,segs=[('u1',.6),('u2',2.3),('u3',0)],
  fx=[('u1',-.75,S.whistle(1300,500,.35),.25),('u1',-.35,S.crash(),.4),('u1',-.25,S.pour(.6),.4),(('u2',.7),-.05,S.zip_(),.45),(('u2',.7),.1,S.boing(150,.5),.35),*[('u2f',.25+.27*i,S.whistle(*((900,1500) if i%2 else (1500,900)),.17),.16) for i in range(7)],
      ('u3',-.1,S.sparkle(),.4),(('u3',.55),.0,S.boing(110,.6),.35),('u3f',.1,S.buzz(.35),.22)],mus=[]),
]
# --- version anglaise : mêmes séquences, phrases de voix/en/. rep : repères de l'animation, placés comme les fx
def en(c,**k):
    c={**c,**k};c['fx']=[(w,d,x,g) for w,d,x,g in c['fx']];return c
PAR={c['id']:c for c in CLIPS}
CLIPS_EN=[
 en(PAR['intro'],voix=None,segs=[('b1',.25),('b2',.3),('b3',.4),('b4',.35),('b5',.2),('b6',.95),('b7',.3),('b8',.35),('b9',0)],
  rep=dict(bonsoir='b1',bienvenue='b2',principe='b3',montez='b4',scene=('b4',.42),presente=('b4',.5),trick=('b4f',.05),reussi='b5',public=('b5',.5),impress='b5f',gagnez='b6',biere=('b6f',.05),rate=('b7',.45),encore='b8',essais=('b8',.3),dignite='b9',rembourse=('b9',.55),ticket=('b9f',-.05))),
 en(PAR['next'],voix=None,segs=[('q1',.25),('q2',.8),('q3',.3),('q4',.65),('q5',0)],
  rep=dict(attention='q1',crie=('q1',.6),cri='q2',next=('q2f',.05),termine='q3',sourire='q4',sourit=('q4',.25),saluer=('q4',.3),salue=('q4',.55),partir=('q4',.62),quitte=('q4f',.05),mechant='q5',juste=('q5',.6),definitif=('q5f',-.2))),
 en(PAR['photo'],voix=None,segs=[('h1',.8),('h3',.95),('h2',0)],
  rep=dict(enfin='h1',photo=('h1f',.0),video=('h3f',.05),passe='h2',reste=('h2',.57),cadenas=('h2f',-.05))),
 en(PAR['fin'],voix=None,segs=[('z1',.75),('z2',.95),('z3',0)],
  rep=dict(canape=('z1f',.05),ridicule=('z2f',.05),place=('z1',.35),surtout='z2',peur=('z2',.4),nous='z3',venus=('z3',.4),fin=('z3f',-.05))),
 *[c for c in CLIPS if 'segs' in c]]
_ref=voix('voix-C-seule.wav');NIV=np.sqrt((_ref[abs(_ref)>.03]**2).mean())
def phrase(k,d='voix'): # silences de bord coupés, même niveau que la voix de référence
    v=rd(f'{d}/{k}.wav');e=np.sqrt(np.convolve(v**2,np.ones(441)/441,'same'));i=np.where(e>.06*np.percentile(e,97))[0];v=v[max(0,i[0]-700):i[-1]+1800].copy()
    v*=NIV/np.sqrt((v[abs(v)>.03*abs(v).max()]**2).mean());v[:400]*=np.linspace(0,1,400);v[-900:]*=np.linspace(1,0,900);return np.clip(v,-1.1,1.1)
def remplace(v,l):
    pts=[(0,0)];parts=[];p=0;n=0
    for a,b,k in l:
        x=phrase(k)*abs(v).max();y=v[int(p*SR):int(a*SR)];parts+=[y,x];n+=len(y);pts.append((a,n/SR));n+=len(x);pts.append((b,n/SR));p=b
    pts.append((len(v)/SR,(n+len(v)-int(p*SR))/SR));return np.concatenate(parts+[v[int(p*SR):]]),lambda t:float(np.interp(t,*zip(*pts)))
def lieu(ev,w): # un repère : nom, (phrase, fraction) ou (fin de phrase, décalage)
    if isinstance(w,str):return ev[w]
    if w[0]+'f' in ev:return ev[w[0]]+w[1]*(ev[w[0]+'f']-ev[w[0]])
    return ev[w[0]]+w[1]
tout={}
for langue,clips,dv,sortie in(('fr',CLIPS,'voix','out/fr'),('en',CLIPS_EN,'voix/en','out/en')):
  if len(sys.argv)>1 and langue not in sys.argv[1:]:continue
  os.makedirs(sortie,exist_ok=True);meta=tout[langue]={}
  for q,c in enumerate(clips):
    c=dict(c);st=[] # st : début, fin et phrase de chaque sous-titre (src/textes.json)
    if 'segs' in c:
      ev={};parts=[];t=c['pre']
      for k,g in c['segs']:
          x=phrase(k,dv);ev[k]=t;t+=len(x)/SR;ev[k+'f']=t;st.append((ev[k],t,k));t+=g;parts+=[x,np.zeros(int(g*SR))]
      w=np.concatenate(parts);ev|={n:lieu(ev,p) for n,p in c.get('rep',{}).items()}
    else:
      v,ou=remplace(voix(c['voix']),c.get('rempl',[]));c|=dict(a=ou(c['a']),b=ou(c['b']),pauses=[(ou(p[0]),*p[1:]) for p in c['pauses']],rep={n:ou(t) for n,t in c['rep'].items()},st=[(ou(x),ou(y),k) for x,y,k in c['st']])
      h=int(.02*SR);rms=np.sqrt(np.convolve(v**2,np.ones(h)/h,'same'));cuts=[]
      for t,g,n,*l in c['pauses']:
          l=l[0] if l else .2;a,b=int((t-l)*SR),int((t+l)*SR);i=a+rms[a:b].argmin();cuts.append((i,g,n))
      A,B=int(c['a']*SR),int(c['b']*SR)
      at=lambda t:c['pre']+t-c['a']+sum(g for i,g,_ in cuts if i/SR<t)
      ev={n:c['pre']+i/SR-c['a']+sum(x for _,x,_ in cuts[:k]) for k,(i,g,n) in enumerate(cuts)}
      ev|={n:at(t) for n,t in c['rep'].items()};st=[(at(x),at(y),k) for x,y,k in c['st']]
      parts=[];p=A
      def bord(x,g,d): # bords adoucis : pas de claquement quand la voix ne s'arrête pas tout à fait
          x=x.copy();n=int(.012*SR)
          if g:x[:n]*=np.linspace(0,1,n)
          if d:x[-2*n:]*=np.linspace(1,0,2*n)
          return x
      for i,g,_ in cuts:parts+=[bord(v[p:i],p>A,True),np.zeros(int(g*SR))];p=i
      w=np.concatenate(parts+[bord(v[p:B],p>A,False)]);f=int(.01*SR);w[:f]*=np.linspace(0,1,f);w[-f:]*=np.linspace(1,0,f)
    # durée arrondie à 1/12 s : les séquences s'enchaînent image par image
    dur=np.ceil((c['pre']+len(w)/SR+c['post'])*12)/12;N=int(round(dur*SR));V=np.zeros(N);V[int(c['pre']*SR):int(c['pre']*SR)+len(w)]=w
    lip=[int(np.sqrt((V[int(k*SR/12):int((k+1)*SR/12)]**2).mean())>.055) for k in range(int(round(dur*12)))]
    V=np.tanh(1.3*bp(V,130,6800))*.8;M=np.zeros(N);F=np.zeros(N)
    for b0,b1,w0,fi,fo in c['mus']:
        t=w0 if isinstance(w0,(int,float)) else ev[w0] if isinstance(w0,str) else ev[w0[0]]+w0[1]
        x=O[int(b0*2*SR):int(b1*2*SR)].copy()
        i=int(t*SR)
        if i<0:x=x[-i:];i=0
        a,b=int(fi*SR),int(fo*SR);x[:a]*=np.linspace(0,1,a);x[-b:]*=np.linspace(1,0,b);e=min(N,i+len(x));M[i:e]+=x[:e-i]
    for w0,d,x,g in c['fx']:
        w0=lieu(ev,w0)
        i=int((w0+d)*SR);e=min(N,i+len(x));F[i:e]+=x[:e-i]*g
    k=N//441+1;e=np.zeros(k);x=abs(V[::441])>.03;e[:len(x)]=x;e=np.minimum(1,np.convolve(e,np.ones(50)/50,'same')*2.5);e=np.interp(np.arange(N)/441,np.arange(k),e)
    M=np.tanh(1.1*bp(M,90,6200))*(.62*(1-e)+.19*e);F=bp(F,70,7500)
    r=np.random.default_rng(3+q);ns=bp(r.normal(0,1,N),500,6000)*.0022;cr=np.zeros(N);i=r.integers(0,N,int(N/SR*3));cr[i]=r.uniform(-.3,.3,len(i))
    X=V+M+F+ns+bp(cr,800,7000);t=np.arange(N)/SR;X=np.interp(np.arange(N)+14*np.sin(2*np.pi*.55*t),np.arange(N),X)
    pk=abs(X).max();X*=.82;pk2=abs(X).max()   # même volume pour toutes les séquences
    if pk2>.97:X=np.where(abs(X)>.8,np.sign(X)*(.8+.17*np.tanh((abs(X)-.8)/.17)),X)
    wavfile.write(f"{sortie}/{c['id']}.wav",SR,(X*32767).astype(np.int16))
    subprocess.run(['ffmpeg','-v','error','-y','-i',f"{sortie}/{c['id']}.wav",'-b:a','80k',f"{sortie}/{c['id']}.mp3"],check=True)
    meta[c['id']]=dict(dur=round(dur,4),ev={k:round(x,3) for k,x in ev.items()},lip=''.join(map(str,lip)),st=[(round(x,2),round(y,2),k) for x,y,k in st])
    print(langue,c['id'],round(dur,2),'crête',round(pk,2))
  json.dump(meta,open(f'{sortie}/meta.json','w'))

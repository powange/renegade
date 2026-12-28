# Bruitages cartoon fabriqués par code (aucun échantillon externe)
import os,numpy as np
from scipy.io import wavfile
from scipy.signal import butter,sosfilt
SR=44100;R=np.random.default_rng(11)
T=lambda d:np.arange(int(SR*d))/SR
def bp(x,lo,hi):return sosfilt(butter(2,[lo,hi],'bandpass',fs=SR,output='sos'),x)
def env(n,a=.005,r=.03):
    e=np.ones(n);i,j=int(a*SR),int(r*SR);e[:i]=np.linspace(0,1,i);e[-j:]*=np.linspace(1,0,j);return e
def ph(f):return 2*np.pi*np.cumsum(f)/SR
def norm(x,g=1):return x/abs(x).max()*g
def seq(items,d):
    o=np.zeros(int(SR*d))
    for t,x in items:
        i=int(t*SR);e=min(len(o),i+len(x));o[i:e]+=x[:e-i]
    return o
def whistle(f0,f1,d,vib=.012,curve=1.):
    t=T(d);u=(t/d)**curve;f=f0*(f1/f0)**u*(1+vib*np.sin(2*np.pi*7*t));p=ph(f)
    x=np.sin(p)+.18*np.sin(2*p)+.08*np.sin(3*p);b=bp(R.normal(0,1,len(t)),900,5000)*.05
    return norm((x+b)*env(len(t),.02,.05))
def boing(f=130,d=.75,wob=11):
    t=T(d);fr=f*(1+.35*np.exp(-3*t)*np.sin(2*np.pi*wob*t*(1+.5*t)))*(1+.25*t/d);p=ph(fr);x=0
    for k in range(1,16):
        c=1100+900*np.sin(2*np.pi*wob*t*(1+.5*t));x=x+np.sin(k*p)/k**.4*np.exp(-((k*fr-c)/500)**2)
    return norm((x+.5*np.sin(p))*np.exp(-3.6*t)*env(len(t)))
def pop():
    t=T(.09);x=np.sin(ph(350+9500*t))*np.exp(-45*t);c=bp(R.normal(0,1,len(t)),1500,8000)*np.exp(-160*t)*.7;return norm(x+c)
def pour(d=.8):
    t=T(d);x=bp(R.normal(0,1,len(t)),2500,9000)*np.exp(-3*t)*.35
    for _ in range(26):
        s=R.uniform(0,d-.08);q=T(.05);f=R.uniform(500,900)*(1+s)
        i=int(s*SR);x[i:i+len(q)]+=np.sin(ph(f*(1+6*q)))*np.exp(-70*q)*.5
    return norm(x*env(len(t),.01,.15))
def bell(f,d=.8,k=6):
    t=T(d);return norm(sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-k*r**.5*t) for r,a in((1,1),(2.76,.5),(5.4,.25),(8.9,.12))))
def clink():return seq([(0,bell(2300,.5,9)),(.05,bell(2900,.5,9)*.7)],.6)
def thud(f=90,d=.35,n=.4):
    t=T(d);return norm(np.sin(ph(f*(1+1.5*np.exp(-30*t))))*np.exp(-11*t)+n*bp(R.normal(0,1,len(t)),200,2500)*np.exp(-28*t))
def balls():
    o=[]
    for b,s in enumerate((0,.07,.15)):
        t,g,v=s,.22,1.
        while g>.03:
            o.append((t,thud(260+60*b,.09,.5)*v));t+=g;g*=.62;v*=.68
    return norm(seq(o,.8))
def shutter():
    c=lambda k:bp(R.normal(0,1,int(.05*SR)),1200,7000)*np.exp(-k*T(.05));return norm(seq([(0,c(120)),(.075,c(80)*.8),(.02,thud(300,.05)*.2)],.16))
def flash(): # vieil appareil à ampoule : déclic, « pouf » de la lampe, grésillement
    t=T(.75);k=bp(R.normal(0,1,int(.04*SR)),900,6000)*np.exp(-110*T(.04));n=R.normal(0,1,len(t))
    pouf=norm(bp(n,250,2200))*np.exp(-6*t)+.7*norm(bp(n,2200,7500))*np.exp(-15*t)+.8*np.sin(ph(55+130*np.exp(-22*t)))*np.exp(-10*t)
    g=np.where(R.random(len(t))<.004,R.uniform(-1,1,len(t)),0);gres=norm(bp(g,2500,7500))*np.exp(-5*t)*.16
    return norm(seq([(0,norm(k)*.6),(.07,(pouf+gres)*env(len(t),.003,.1))],.85))
def register():
    k=bp(R.normal(0,1,int(.04*SR)),800,5000)*np.exp(-90*T(.04));return norm(seq([(0,norm(k)*.5),(.05,norm(k)*.6),(.11,bell(1900,.8,5)),(.12,bell(2400,.8,5)*.6)],.9))
def whoosh(d=.35):
    t=T(d);n=R.normal(0,1,len(t));u=t/d;lo,mi,hi=bp(n,300,900),bp(n,900,2500),bp(n,2500,7000)
    return norm((lo*(1-u)+mi*np.sin(np.pi*u)+hi*u)*np.sin(np.pi*u)**1.5)
def slam():
    t=T(.7);return norm(thud(62,.7,.9)+.35*bp(R.normal(0,1,len(t)),80,900)*np.exp(-9*t)+.18*bell(410,.7,8))
def lock():
    k=bp(R.normal(0,1,int(.05*SR)),600,4500)*np.exp(-70*T(.05));return norm(seq([(0,norm(k)*.6),(.13,norm(k)*.8),(.2,slam()*.9)],.95))
def feet(n=9,g=.06):return norm(seq([(i*g,thud(420 if i%2 else 330,.07,.25)*(1-.07*i)) for i in range(n)],n*g+.1))
def honk():
    def h(f,d):
        t=T(d);p=ph(f*(1+.04*np.exp(-20*t)));x=np.tanh(4*np.sin(p)+2*np.sin(2*p+.5));return bp(x,350,3200)*env(len(t),.008,.04)
    return norm(seq([(0,h(330,.13)),(.17,h(247,.24))],.45))
def sparkle():return norm(seq([(0,bell(3136,.7,7)),(.07,bell(4186,.7,7)*.7)],.8))
def couch():return norm(seq([(0,thud(110,.25,.3)*.5),(.03,boing(95,.55,14)),(.2,boing(150,.35,17)*.5)],.65))
def steps():return norm(seq([(i*.11,norm(bell(523.25*2**(s/12),.25,16)+.4*thud(500,.25,.2))) for i,s in enumerate((0,4,7,12))],.62))
def crash():
    t=T(.9);return norm(bp(R.normal(0,1,len(t)),1500,9000)*np.exp(-5*t)+.7*thud(80,.9)+.3*bell(700,.9,9))
# --- sons ajoutés pour les règles suivantes
def tick(f=2100):return norm(bp(R.normal(0,1,int(.03*SR)),f*.7,f*1.5)*np.exp(-160*T(.03)))
def ticktock(n=6,g=.24):return norm(seq([(i*g,tick(2300 if i%2 else 1700)) for i in range(n)],n*g+.05))
def wheel(d=1.4,n=22):return norm(seq([(d*(1-(1-i/n)**.5),thud(700,.04,.8)*(.6+.4*i/n)) for i in range(n)],d+.1))   # roue qui ralentit
def ding():return norm(seq([(0,bell(1568,1.1,4))],1.1))
def buzz(d=.45):
    t=T(d);return norm(bp(np.sign(np.sin(2*np.pi*118*t))+.6*np.sign(np.sin(2*np.pi*125*t)),90,2600)*env(len(t),.01,.05))
def slurp(d=.8):
    t=T(d);u=t/d;f=500*(1+1.6*u)*(1+.25*np.sin(2*np.pi*23*t));return norm((np.sin(ph(f))*.5+bp(R.normal(0,1,len(t)),900,4200)*(.6+.4*np.sin(2*np.pi*23*t)))*env(len(t),.08,.12))
def zip_():return whistle(500,2300,.16,vib=0)
def air():return norm(seq([(a,whistle(f,f*1.01,d,.02)) for a,f,d in((0,784,.16),(.18,988,.16),(.36,1175,.16),(.54,1568,.34))],.95))
def thunder():
    t=T(1.1);return norm(bp(R.normal(0,1,len(t)),50,900)*np.exp(-3.4*t)*(1+.6*np.sin(2*np.pi*9*t))+.8*np.concatenate([thud(55,.7,.9),np.zeros(len(t)-int(.7*SR))]))
def enreg(nom,_lus={}): # vrai enregistrement (origines dans le README), ramené à un volume moyen fixe
    if nom not in _lus:
        x=wavfile.read(os.path.join(os.path.dirname(os.path.abspath(__file__)),nom+'.wav'))[1]/32768;_lus[nom]=x/x.std()*.15
    return _lus[nom]
def clap(d=1.,a=0.): # vrais applaudissements : d secondes à partir de l'instant a, puis ils s'éteignent
    x=enreg('applaudissements')[int(a*SR):int((a+d+.7)*SR)];return np.tanh(x*env(len(x),.06,.9))
def grillons(d=1.6):
    t=T(d);return norm(np.sin(2*np.pi*4300*t)*(np.sin(2*np.pi*38*t)>0)*(np.sin(2*np.pi*2.6*t)>.1)*env(len(t),.05,.1))
def berceuse():return norm(seq([(i*.22,bell(f,.7,5)) for i,f in enumerate((1319,1319,1568,1319,1319,1568))],2.0))
def foule(d=2.2): # vrai public qui crie de joie
    x=enreg('foule')[:int(d*SR)];return np.tanh(x*env(len(x),.03,.8))
def splash(): # tomate qui s'écrase : choc mou, jus, puis quelques gouttes. Tirage à part, pour ne pas changer les sons fabriqués ensuite
    r=np.random.default_rng(5);t=T(.8);b=r.normal(0,1,len(t));q=T(.05)
    x=.9*np.sin(ph(110*(1+1.8*np.exp(-28*t))))*np.exp(-15*t)+.8*norm(bp(b,350,2600))*np.exp(-13*t)*(1+.5*np.sin(2*np.pi*31*t))+.3*norm(bp(b,2500,8000))*np.exp(-26*t)
    return norm(x+seq([(a,np.sin(ph(f*(1+5*q)))*np.exp(-65*q)*v) for a,f,v in((.2,620,.3),(.29,480,.24),(.38,760,.2),(.52,540,.15))],.8)[:len(t)])

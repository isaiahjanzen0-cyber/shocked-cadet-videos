"""Score + sound effects + narration -> out/mix.wav at -14 LUFS. Usage: see mix.py"""
import os,sys,json,re,subprocess,numpy as np,soundfile as sf,soxr
LIB=os.environ['LIB'];sys.path.insert(0,LIB)
from core.audio import sampler as S, sfx as F
from scipy.signal import butter,sosfilt
SR=F.SR;HERE=os.path.dirname(os.path.abspath(__file__));S.seed(4);R=np.random.default_rng(3)
_j=json.load(open(HERE+'/events.json'));EV=_j.get('EV') or _j.get('ev') or _j.get('events') or []
T=lambda d:np.arange(int(d*SR))/SR
DUR=json.load(open(HERE+'/events.json')).get('dur') or json.load(open(HERE+'/events.json')).get('DUR');N=int(DUR*SR)
SCORE=[];fx=np.zeros((N,2),np.float32)
def n(t,inst,pitch,dur,vel,pan=0,g=1):SCORE.append((t,inst,pitch,dur,vel,pan,g))   # pitched note, sharps only ('A#2')
def h(t,inst,vel,dur=2,pan=0,g=1,var=None):SCORE.append((t,inst,var,dur,vel,pan,g))  # unpitched hit
HITS={'bass_drum','gran_cassa','log_drum','woodblock','snare','gong','crash','tambourine','claves','cowbell','sleighbells'}
def add(x,t,g=1,pan=0):
    if t<DUR:F.add(fx,np.asarray(x,dtype=np.float32),max(0,t),g,pan)
def bed(f0,f1,t0,t1,g,sw=.13):  # wind / sea / room air
    t1=min(t1,DUR);d=t1-t0;m=int(d*SR);b=butter(2,[f0,f1],'band',fs=SR,output='sos');z=np.stack([sosfilt(b,R.standard_normal(m)) for _ in (0,1)],1);tt=np.arange(m)/SR
    en=(.6+.4*np.sin(2*np.pi*sw*tt+1)*np.sin(2*np.pi*sw*2.7*tt))*np.clip(tt/.3,0,1)*np.clip((d-tt)/.3,0,1);s=int(t0*SR);z=z[:N-s];z/=np.abs(z).max();fx[s:s+len(z)]+=(z*en[:len(z),None]*g)
def knife(v=1):d=.13;return sosfilt(butter(2,[900,4200],'band',fs=SR,output='sos'),R.standard_normal(int(d*SR)))*np.exp(-T(d)/.035)*.35*v
def ice(v=1,d=.5):
    x=np.zeros(int(d*SR))
    for _ in range(26):
        a=int(abs(R.normal(0,.09))*SR);f=R.uniform(900,5200);m=min(len(x)-a,int(.09*SR))
        if m>0:x[a:a+m]+=np.sin(2*np.pi*f*np.arange(m)/SR)*np.exp(-np.arange(m)/SR/R.uniform(.006,.03))*R.uniform(.1,.5)
    return x*v*.3
def bark(f=420):
    d=.17;t=T(d);ph=2*np.pi*np.cumsum(f*(1+.5*np.exp(-t/.03)-.6*t/d))/SR;x=sum(np.sin(ph*k)/k**.8 for k in range(1,12));x=np.tanh(x*1.4+.4*R.standard_normal(len(t))*np.exp(-t/.05));return sosfilt(butter(2,[350,2600],'band',fs=SR,output='sos'),x)*np.sin(np.pi*np.clip(t/d,0,1))**.5*.5
def groan(d,f=62):
    t=T(d);w=f*(1+.18*np.sin(2*np.pi*.7*t)+.25*t/d);ph=np.cumsum(w)/SR;saw=((ph%1)*2-1)+.5*((ph*1.51%1)*2-1);rough=saw*(.6+.4*np.sign(np.sin(2*np.pi*np.cumsum(17+9*np.sin(t*2.1))/SR)));y=sum(sosfilt(butter(2,[a,b],'band',fs=SR,output='sos'),rough)*g for a,b,g in((90,190,1),(330,480,.9),(760,1000,.45)));return y*np.sin(np.pi*t/d)**.7*.7

def master(silences=()):  # silences: [(t0,t1)] where the music stops
    mus=np.zeros((N+SR*4,2),np.float32)
    for t,i,p,d,v,pan,g in SCORE:
        x=np.asarray(S.hit(i,p,v,d) if i in HITS else S.note(i,p,d,v));a=int(t*SR);x=x[:len(mus)-a];th=(pan+1)*np.pi/4
        mus[a:a+len(x),0]+=x*g*np.cos(th);mus[a:a+len(x),1]+=x*g*np.sin(th)
    mus=S.room(mus,size=.55,mix=.2)[:N];fade=np.ones(N)
    for a,b in silences:
        i,k=int(a*SR),int((a+.25)*SR);fade[i:k]=np.linspace(1,0,k-i);fade[k:int(b*SR)]=0
    mus=mus*fade[:,None]
    v,vr=sf.read(HERE+'/voice.wav');v=soxr.resample(v,vr,SR);v=sosfilt(butter(2,85,'high',fs=SR,output='sos'),v);v=F.compress(v/np.abs(v).max()*.8,thr=.2,ratio=3)
    vo=np.zeros(N);vo[:min(N,len(v))]=v[:N]
    en=np.sqrt(np.convolve(vo**2,np.ones(int(.12*SR))/int(.12*SR),'same'));act=np.convolve(np.clip(en/.03,0,1),np.ones(int(.18*SR))/int(.18*SR),'same');sp=en>.02
    rms=lambda x:np.sqrt(np.mean(x**2)) if len(x) else 0
    vr_=rms(vo[sp]);mm=mus.mean(1);mus=mus*(vr_*.62/max(1e-9,rms(mm[np.abs(mm)>1e-4])));f=fx*(vr_*.40/max(1e-9,rms(fx.mean(1))))
    mus=sosfilt(butter(2,38,'high',fs=SR,output='sos'),mus,axis=0);M=mus*(1-.6*act)[:,None];X=f*(1-.45*act)[:,None];mix=vo[:,None]+M+X;e=int(.35*SR);mix[-e:]*=np.linspace(1,0,e)[:,None]
    db=lambda x:20*np.log10(vr_/max(1e-9,rms(x.mean(1)[sp])));print(f'music sits {db(M):.1f} dB under the voice, effects {db(X):.1f} dB (want 9 or more)')
    g=1
    for _ in range(4):
        y=np.stack([F.limit(mix[:,c]*g,.86) for c in(0,1)],1);sf.write('/tmp/_m.wav',y,SR);o=subprocess.run('ffmpeg -hide_banner -i /tmp/_m.wav -af ebur128=peak=true -f null -',shell=True,capture_output=True,text=True).stderr;l=float(re.findall(r'I:\s+(-?[\d.]+) LUFS',o)[-1]);g*=10**((-14-l)/20)
    os.makedirs(HERE+'/out',exist_ok=True);sf.write(HERE+'/out/mix.wav',y,SR);print('LUFS',l)

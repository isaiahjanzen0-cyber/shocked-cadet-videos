import sys,json,numpy as np,soundfile as sf
LIB='/tmp/lemo-lib';sys.path.insert(0,LIB)
from core.audio import sampler as S, sfx as F
from scipy.signal import butter,sosfilt
SR=F.SR;DUR=47.4;N=int(DUR*SR);S.seed(4)
ev=json.load(open('events.json'));ev=ev.get('EV') or ev.get('ev') or ev.get('events')
R=np.random.default_rng(3)
E=[];n=lambda t,i,p,d,v,pan=0,g=1:E.append((t,i,p,d,v,pan,g))
H=lambda t,i,v,d=2,pan=0,g=1,var=None:E.append((t,i,var,d,v,pan,g))
# 1 hook: low D, a rising fifth
for p,pan in(('D2',-.2),('A2',.2),('D3',0)):n(0,'cellos',p,2.75,.6,pan)
n(0,'contrabass','D2',2.8,.7);H(0,'bass_drum',.75,2)
n(1.3,'horn','A3',1.3,.45,.2,.7);H(2.66,'bass_drum',.85,2.5);n(2.66,'cellos','C#3',1.9,.55,-.2);n(2.66,'cellos','G2',1.9,.55,.2);H(3.66,'timpani',.7,2,0,.8,None) if False else n(3.66,'timpani','A2',1.6,.75)
# 2 setting sail: 6/8 spiccato, horn tune  (step .1725 s so the cut to the dogs lands on a bar)
st=(9.805-4.625)/30;ost=['D2','A2','D3','F3','D3','A2'];ob=['Bb1','F2','Bb2','D3','Bb2','F2'];oc=['C2','G2','C3','E3','C3','G2']
for k in range(30):
    o=[ost,ost,ob,oc,ost][k//6];p=o[k%6].replace('Bb1','A#2').replace('Bb2','A#2')
    n(4.625+k*st,'cellos_spic',p,.3,.62 if k%6 in(0,3) else .42,-.25+.1*(k%2))
    if k%6==0:n(4.625+k*st,'contrabass_pizz',{0:'D2',1:'D2',2:'A#1',3:'C2',4:'D2'}[k//6],.8,.7)
    if k%6 in(0,3):H(4.625+k*st,'log_drum',.35,.5,.35,.5)
for k,(b,p,d) in enumerate([(3,'D4',3),(6,'F4',4.5),(10.5,'E4',1.5),(12,'D4',3),(15,'A#3',3),(18,'C4',4.5),(22.5,'E4',1.5),(24,'D4',6)]):n(4.625+b*st,'horn',p,d*st*1.05,.5,.15,.75)
# dogs
for k in range(8):n(9.805+k*.1825,'cellos_spic',['D3','A3'][k%2],.2,.55,-.2);H(9.805+k*.1825,'snare',.22,.2,.3,.4,'off')
# cat: pizzicato, deadpan
for t,p in((11.3,'D3'),(11.65,'F3'),(12.0,'G#3'),(12.35,'A3'),(12.95,'F3'),(13.25,'D3')):n(t,'cellos_pizz',p,.5,.55,-.1)
for t in(14.005,):n(t,'cellos_pizz','D2',1,.8);n(t,'violins_pizz','G#4',.6,.6,.3);H(t,'woodblock',.5,.4,.3,.6)
# 3 warning: tremolo
for p,pan in(('D3',-.3),('G#3',.3)):n(14.8,'cellos',p,4.0,.42,pan)
n(14.8,'contrabass','D2',4.0,.55);n(14.8,'violins_trem','A3',4.0,.32,.35,.6)
for t in(16.7,17.17,17.55):n(t,'timpani','D3',1,.5,.1,.7)
# 4 ramming: driving 8ths
q=(22.793-18.866)/20
for k in range(20):
    n(18.866+k*q,'cellos_spic',['D2','D2','F2','D2','G#2','D2','A2','F2'][k%8],.25,.72 if k%4==0 else .5,-.2)
    if k%2==0:H(18.866+k*q,'log_drum',.5,.4,.35,.55)
for e in ev:
    if e['type']=='ram':H(e['t'],'bass_drum',.95,1.6);n(e['t'],'horn','D3',.7,.75,.2,.8);n(e['t'],'horn','G#3',.7,.7,.3,.7)
# 5 closing: ticking that slows, strings that narrow to one note
t=22.8;d=.13
while t<25.1:H(t,'woodblock',.42,.3,.25,.5);t+=d;d*=1.13
n(22.8,'violins_trem','D4',2.38,.45,.3,.8);n(22.8,'cellos','A#2',1.2,.5,-.3);n(24.0,'cellos','C3',1.15,.55,-.3);n(22.8,'contrabass','D2',2.36,.6)
n(25.183,'timpani','D3',1.2,.95);H(25.183,'bass_drum',1,.42)
# 25.58-27.5: only wind
# 6 almond: pizz
for t,p in((27.6,'D3'),(27.98,'A3'),(28.36,'F3'),(28.74,'A3'),(29.12,'E3')):n(t,'cellos_pizz',p,.5,.5,-.15)
n(29.531,'violins_pizz','D5',.6,.65,.25);n(29.531,'cellos_pizz','D2',1,.7);n(30.1,'cellos_pizz','F3',.5,.45);n(30.5,'cellos_pizz','E3',.5,.45);n(30.9,'cellos_pizz','D3',.7,.5)
# 7 work song
for k in range(9):
    t=31.468+k*.25;n(t,'cellos_spic',['D2','A2','F2','A2','D2','A2','G2','A2','D2'][k],.25,.55,-.2)
n(31.468,'contrabass','D2',2.2,.5);n(33.798,'violins_trem','G#4',1.0,.4,.35,.7);n(33.798,'cellos','G#2',1.0,.5)
# 8 sun goes down: falling line
for t,p,d in((34.85,'A4',.95),(35.75,'F4',.95),(36.679,'D4',2.3)):n(t,'horn',p,d,.42,.15,.75)
for p,pan in(('D3',-.25),('A3',.25),('F3',0)):n(34.85,'cellos',p,1.85,.42,pan)
for p,pan in(('D2',-.2),('A2',.2)):n(36.679,'cellos',p,2.5,.5,pan)
n(36.679,'contrabass','D2',2.5,.6);H(36.679,'gong',.32,3,0,.6)
# 9 squeeze: drone, heartbeat
n(39.137,'contrabass','D2',3.5,.62);n(39.137,'cellos','D2',3.5,.45,-.3);n(39.137,'cellos','D#3',3.5,.3,.3)
t=39.3;d=.62;v=.45
while t<42.55:n(t,'timpani','D3',.8,v);n(t+.16,'timpani','D3',.6,v*.6);t+=d;d*=.93;v=min(.95,v*1.12)
n(41.0,'violins_trem','D#4',1.65,.5,.3,.8)
# 10 card
for p in('D2','A2','D3'):n(42.711,'cellos',p,1.3,.7,-.1)
H(42.711,'bass_drum',.9,1.3);H(44.011,'bass_drum',1,2.5);H(44.011,'gong',.55,3.3,0,.8);n(44.011,'timpani','D3',2,.95)
for p in('D2','G#2'):n(44.011,'cellos',p,2.4,.62,.1)
n(44.011,'contrabass','D2',2.6,.75)
mus=np.zeros((N+SR*4,2),np.float32)
for t,i,p,d,v,pan,g in E:
    x=S.hit(i,p,v,d) if i in('bass_drum','log_drum','woodblock','snare','gong') else S.note(i,p,d,v)
    a=int(t*SR);x=np.asarray(x)[:len(mus)-a];th=(pan+1)*np.pi/4
    mus[a:a+len(x),0]+=x*g*np.cos(th);mus[a:a+len(x),1]+=x*g*np.sin(th)
mus=S.room(mus,size=.55,mix=.2)[:N] if mus.ndim==2 else mus
k=int(25.62*SR);e=int(27.55*SR);mus[k:e]*=np.linspace(1,0,int(.12*SR)).tolist()[-1] if False else 0.0 if False else 1
fade=np.ones(N);a,b=int(25.45*SR),int(25.72*SR);fade[a:b]=np.linspace(1,0,b-a);fade[b:int(27.58*SR)]=0;mus=mus*fade[:,None]
# foley
fx=np.zeros((N,2),np.float32);T=lambda d:np.arange(int(d*SR))/SR
def bed(f0,f1,t0,t1,g,sw=.13):
    d=t1-t0;m=int(d*SR);x=sosfilt(butter(2,[f0,f1],'band',fs=SR,output='sos'),R.standard_normal(m));y=sosfilt(butter(2,[f0,f1],'band',fs=SR,output='sos'),R.standard_normal(m));tt=np.arange(m)/SR
    en=(.6+.4*np.sin(2*np.pi*sw*tt+1)*np.sin(2*np.pi*sw*2.7*tt))*np.clip(tt/.3,0,1)*np.clip((d-tt)/.3,0,1);s=int(t0*SR);z=np.stack([x,y],1)[:N-s];z/=np.abs(z).max();fx[s:s+len(z)]+=(z*en[:len(z),None]*g)
bed(250,900,0,2.7,.2);bed(120,700,4.6,9.8,.17,.4);bed(300,1100,14.8,18.9,.13);bed(150,800,18.9,22.8,.15,.5)
bed(350,1400,25.55,27.7,.30,.4);bed(300,1000,31.4,34.8,.15);bed(300,1100,34.8,42.7,.17,.2)
def add(x,t,g=1,pan=0):F.add(fx,np.asarray(x,dtype=np.float32),t,g,pan)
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
for i,e in enumerate(ev):
    t,k=e['t'],e['type']
    if k=='cut':add(knife(),t-.01,.45,.25*(-1)**i)
    if k=='thud':add(F.thump(1,60),t,.8)
    if k=='bark':add(bark([430,560,360][i%3]),t,.5,[-.5,.5,.1][i%3])
    if k=='ram':add(F.crash(1),t,.38,.3);add(ice(1,.7),t,1.1,.35);add(F.thump(1,48),t,.9)
    if k=='lock':add(F.thump(1,42),t,1);add(ice(1,.5),t,1.2)
    if k=='pick':add(ice(.8,.25),t+.04,1,.4*(-1)**i);add(F.clack(1.3,1),t+.04,.35,.4*(-1)**i)
    if k=='saw':
        for j in range(6):add(knife(1.2)*1,t+j*.3125,.5,.1)
    if k=='freeze':
        for j in range(5):add(ice(.6,.4),t+j*.11,.8,-.4+j*.2)
    if k=='groan':add(groan(2.0),t,.55,-.3);add(groan(1.6,78),t+1.3,.6,.35)
    if k in('crack','crack2'):add(F.crash(1),t,.42);add(ice(1,.9),t,1.2);add(F.thump(1,40),t,1)
v,vr=sf.read('voice.wav')
import soxr;v=soxr.resample(v,vr,SR)
v=sosfilt(butter(2,85,'high',fs=SR,output='sos'),v);v=F.compress(v/np.abs(v).max()*.8,thr=.2,ratio=3)
vo=np.zeros(N);vo[:min(N,len(v))]=v[:N]
en=np.sqrt(np.convolve(vo**2,np.ones(int(.12*SR))/int(.12*SR),'same'));act=np.clip(en/.03,0,1);act=np.convolve(act,np.ones(int(.18*SR))/int(.18*SR),'same')
rms=lambda x,m=None:np.sqrt(np.mean((x if m is None else x[m])**2))
sp=en>.02;vr_=rms(vo,sp)
mm=mus.mean(1);mus=mus*(vr_*.62/rms(mm,np.abs(mm)>1e-4));fx=fx*(vr_*.40/rms(fx.mean(1)))
mus=sosfilt(butter(2,38,'high',fs=SR,output='sos'),mus,axis=0)
mix=vo[:,None]+mus*(1-.60*act)[:,None]+fx*(1-.45*act)[:,None]
mix[-int(.35*SR):]*=np.linspace(1,0,int(.35*SR))[:,None]
print('voice/music dB under voice',20*np.log10(vr_/rms((mus*(1-.6*act)[:,None]).mean(1),sp)),'fx',20*np.log10(vr_/rms((fx*(1-.45*act)[:,None]).mean(1),sp)))
import subprocess,re
def lufs(x):
    sf.write('/tmp/v/m.wav',x,SR);o=subprocess.run('ffmpeg -hide_banner -i /tmp/v/m.wav -af ebur128=peak=true -f null -',shell=True,capture_output=True,text=True).stderr;return float(re.findall(r'I:\s+(-?[\d.]+) LUFS',o)[-1]),float(re.findall(r'Peak:\s+(-?[\d.]+)',o)[-1])
g=1
for _ in range(4):
    y=np.stack([F.limit(mix[:,c]*g,.86) for c in(0,1)],1);l,p=lufs(y);g*=10**((-14-l)/20)
print('LUFS',l,'peak',p);import os;os.makedirs('out',exist_ok=True);sf.write('out/mix.wav',y,SR)

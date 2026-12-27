# Shared helpers on top of mixlib: word times, chords, two band patterns, and sound effects by event name.
from mixlib import *
W=json.load(open(HERE+'/timing.json'));L={l['id']:l['t0'] for l in W['lines']}
wt=lambda id,w,k=0:[x['t0'] for x in W['words'] if x['line']==id and re.sub(r"[^a-z0-9']","",x['w'].lower())==w][k]
N_=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];nm=lambda m:N_[int(m)%12]+str(int(m)//12-1)
CH={'C':(36,[60,64,67]),'G7':(31,[59,62,65]),'F':(41,[57,60,65]),'A7':(33,[57,61,67]),'D7':(38,[60,62,66]),'D':(38,[57,62,66]),'G':(31,[59,62,67]),'Am':(33,[57,60,64]),'E7':(40,[56,62,64]),'Em':(40,[55,59,64]),'Dm':(38,[57,62,65]),'Gm':(31,[58,62,67]),'Fm':(41,[56,60,65]),'Bb':(34,[58,62,65]),'Eb':(39,[58,63,67]),'Cm':(36,[60,63,67]),'B7':(35,[57,63,66])}
def comp(t0,t1,prog,beat,steps,bass,chord,mel=None,vel=.5,seed=1,perc=None,mpat=None,minst2=None,oct=12):
    """one bar = `steps` steps of `beat` s. bass on step 0 (and middle), chord on the others; mel follows chord tones on mpat"""
    r=np.random.default_rng(seed);t=t0;b=0
    while t<t1-.05:
        ro,ch=CH[prog[b%len(prog)]]
        for q in range(steps):
            tt=t+q*beat
            if tt>=t1-.03:break
            if q in(0,steps//2 if steps%2==0 else 0):n(tt,bass,nm(ro if q==0 else ro+(7 if ro<40 else -5)),beat*1.6,vel*.95,-.15)
            elif chord:
                for c in ch:n(tt,chord,nm(c),beat*.8,vel*.55,.1)
            if perc:
                for ins,at_,v in perc:
                    if q in at_:h(tt,ins,vel*v,.3,.3)
        if mel:
            pat=(mpat or [[0,1,2,3,5],[0,2,3,4,5]])[b%len(mpat or [0,0])];up=[c+oct for c in ch]+[ch[0]+oct+12]
            for i,p in enumerate(pat):
                tt=t+p*beat
                if tt>=t1-.03:break
                m=up[(i*2+b+int(r.integers(0,2)))%4];n(tt,mel,nm(m),beat*(1.0 if i<len(pat)-1 else 1.5),vel*(1.05 if p==0 else .85),.2)
                if minst2:n(tt,minst2,nm(m),beat,vel*.5,.4)
        t+=steps*beat;b+=1
def bandn(d,a,b,at_=.05,rel=.3):x=sosfilt(butter(2,[a,b],'band',fs=SR,output='sos'),R.standard_normal(int(d*SR)));t=T(d);return x*np.clip(t/at_,0,1)*np.clip((d-t)/rel,0,1)
def cheer(d):
    x=bandn(d,500,2600,.15,.6)*.55;t=T(d)
    for _ in range(26):
        f=R.uniform(280,760);s=R.uniform(0,d*.5);dd=R.uniform(.4,.9);u=np.clip((t-s)/dd,0,1);en=np.sin(np.pi*u)**.6;ph=2*np.pi*np.cumsum(f*(1+.18*np.sin(np.pi*u)+.012*np.sin(2*np.pi*6*t)))/SR;x+=en*(np.sin(ph)+.6*np.sin(2*ph)+.4*np.sin(3*ph))*.05
    return x*.8
def motor(d):
    t=T(d);p=(t*13)%1;x=np.exp(-p/.12)*np.sin(2*np.pi*74*t)+.5*np.exp(-p/.05)*R.standard_normal(len(t));return sosfilt(butter(2,[60,1500],'band',fs=SR,output='sos'),x)*np.clip(t/.05,0,1)*np.clip((d-t)/.15,0,1)*.6
def slide(f0,f1,d,a=.4):t=T(d);return np.sin(2*np.pi*np.cumsum(f0*(f1/f0)**(t/d))/SR)*np.sin(np.pi*t/d)**.5*a
def crunch(k=14):
    x=np.zeros(int(.16*SR))
    for _ in range(k):a=int(R.uniform(0,.1)*SR);m=int(.012*SR);x[a:a+m]+=R.standard_normal(m)*np.exp(-np.arange(m)/m*4)
    return sosfilt(butter(2,[700,5000],'band',fs=SR,output='sos'),x)*.8
def ping(f,d=.25,a=.4):t=T(d);return (np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*f*2.76*t)*np.exp(-t/.03)+.3*np.sin(2*np.pi*f*5.4*t)*np.exp(-t/.015))*np.exp(-t/(d/4))*a
def effects():
    for i,e in enumerate(EV):
        t,k=e['t'],e['type'];pan=.25*(-1)**i;d=e.get('d',1.5);v=e.get('v',0);g=e.get('g',1)
        if k=='cut':add(knife(),t-.01,.45,pan)
        elif k in('thud','stamp'):add(F.thump(1,60),t,(.9 if k=='thud' else 1.3)*g);add(knife(1.4),t,.7)
        elif k=='gong':add(F.thump(1,45),t,1.2);h(t,'gong',.5,2.5)
        elif k=='bell':n(t,'tubular_bells','D4',2.5,.7)
        elif k=='plop':add(slide(420,130,.12,.55),t,.8*g,pan);add(F.thump(.5,90),t,.35*g,pan)
        elif k=='squelch':add(slide(300,90,.2,.5),t,.8*g,pan);add(crunch(),t,.55*g,pan)
        elif k=='belt':[add(ping(300,.06,.3),t+j*.2,.4,-.2) for j in range(int(d/.2))]
        elif k=='creak':add(groan(1.0,95),t-.25,.7)
        elif k=='nibble':add(crunch(6),t,.7,pan)
        elif k=='squeak':add(slide(2300,3100,.08,.25),t,.8);add(slide(2700,2100,.1,.25),t+.12,.7,.2)
        elif k=='sad':[n(t+.1+j*.28,'trombone',p,.34 if j<2 else .8,.6,.2) for j,p in enumerate(('F3','E3','D#3'))]
        elif k=='motor':add(motor(d),t,.7,-.2)
        elif k=='mic':add(slide(900,1250,.35,.14),t,.6)
        elif k=='huh':n(t+.05,'bassoon','C3',.3,.6);n(t+.35,'bassoon','F#3',.7,.6)
        elif k=='ding':n(t,'glockenspiel','E6',.6,.55)
        elif k=='pluck':n(t,'glockenspiel','G5' if v else 'C6',.6,.5)
        elif k=='coin':add(ping(2100,.4,.4),t,.7*g,pan);add(ping(2750,.45,.35),t+.07,.6*g,pan)
        elif k=='chisel':add(ping(1500+v*180,.14,.5),t,.9,pan);add(crunch(5),t+.01,.5,pan)
        elif k=='dig':add(bandn(.22,300,2200,.02,.16),t,.8,pan);add(F.thump(.5,80),t+.16,.4,pan)
        elif k=='clunk':add(ping(420,.35,.5),t,1.0);add(F.thump(1,70),t,1.0)
        elif k=='cheer':add(cheer(d),t,.7*g)
        elif k=='gasp':add(bandn(.55,700,3200,.35,.15),t,.6)
        elif k=='flap':[add(bandn(.12,150,1100,.03,.08),t+j*.17,.8*g,pan) for j in range(int(d/.17))]
        elif k=='screech':add(np.tanh(3*slide(1500,800,.4,.6))*.35,t,.7,pan)
        elif k=='retch':add(groan(.5,130),t-.1,1.1);add(slide(300,90,.25,.5),t+.3,.8)
        elif k=='whoosh':add(bandn(d,300,2600,d*.6,d*.3),t,.6*g,pan)
        elif k=='bubble':[add(slide(500+R.uniform(0,300),900,.06,.4),t+j*.13,.5,pan) for j in range(int(d/.13))]
        elif k=='glass':add(ping(3300,.5,.35),t,.7);add(ping(4700,.35,.2),t+.02,.5)
        elif k=='sizzle':add(bandn(.9,3000,9000,.05,.5),t,.3)
        elif k=='tick':h(t,'woodblock',.6,.3,pan)
        elif k=='wind':add(bandn(d,200,900,d*.4,d*.5),t,.7*g)
        else:print('no sound for',k)

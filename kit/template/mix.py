# STARTER: write a score for your own story. A full one: ../example-endurance-1/mix.py
from mixlib import *
for p,pan in(('D2',-.2),('A2',.2),('D3',0)):n(0,'cellos',p,3.5,.6,pan)
n(0,'contrabass','D2',3.5,.7);h(0,'bass_drum',.75)
for k in range(24):n(3.6+k*.17,'cellos_spic',['D2','A2','D3','F3','D3','A2'][k%6],.3,.6 if k%3==0 else .42)
bed(250,900,0,DUR,.2)
for i,e in enumerate(EV):
    if e['type']=='cut':add(knife(),e['t']-.01,.45,.25*(-1)**i)
    if e['type']=='thud':add(F.thump(1,60),e['t'],.8)
master()

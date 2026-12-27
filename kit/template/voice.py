import sys,json,re,numpy as np,soundfile as sf
import os;LIB=os.environ['LIB']; sys.path.insert(0,LIB+'/core/tts')
from kokoro_onnx import Kokoro
import librosa, pocketsphinx as ps
import os
HERE=os.path.dirname(os.path.abspath(__file__));J=json.load(open(HERE+'/script.json'));speed=J.get('speed',1.08)
L=[(l['id'],l['text'],'',l.get('gap',.4)) for l in J['lines']];NUM=J.get('numbers',{});PRON=J.get('pron',{})
k=Kokoro(LIB+'/core/tts/kokoro-v1.0.onnx',LIB+'/core/tts/voices-v1.0.bin')
voice=.5*k.get_voice_style('af_bella')+.5*k.get_voice_style('af_heart')
SR=24000; out=[np.zeros(int(.25*SR))]; t=.25; W=[]; S=[]
def norm(w): return re.sub(r"[^a-z']","",w.lower())
for id,text,_,gap in L:
    a,sr=k.create(text,voice=voice,speed=speed,lang='en-us'); a,_i=librosa.effects.trim(a,top_db=38)
    b=librosa.resample(a,orig_sr=SR,target_sr=16000); pcm=(np.clip(b/np.abs(b).max()*.8,-1,1)*32767).astype('int16').tobytes()
    toks=text.replace('-',' ').split(); words=[{'mrs.':'missus','mr.':'mister'}.get(w.lower(),norm(w)) for w in toks]
    d=ps.Decoder(samprate=16000,lm=None,loglevel='FATAL')
    for w,p in {'missus':'M IH S IH Z','mister':'M IH S T ER',**PRON}.items():
        if d.lookup_word(w) is None: d.add_word(w,p,True)
    miss=[w for w in words if d.lookup_word(w) is None]; assert not miss,f'add these words to "pron" in script.json as CMU phonemes (e.g. "endurance":"EH N D UH R AH N S"): {miss}'
    d.set_align_text(' '.join(words)); d.start_utt(); d.process_raw(pcm,full_utt=True); d.end_utt()
    seg=[(s.start_frame/100,s.end_frame/100) for s in d.seg() if not re.match(r'[<\[]',s.word)]
    assert len(seg)==len(words),(id,len(seg),len(words))
    S.append(dict(id=id,t0=t,t1=t+len(a)/SR,text=text))
    i=0
    while i<len(toks):
        n=1; w=toks[i]
        for key,val in sorted(NUM.items(),key=lambda x:-len(x[0].split())):
            m=len(key.split()); got=' '.join(toks[i:i+m]).lower().rstrip('.,:;?!')
            if got==key.lower(): w=val+re.search(r'[.,:;?!]*$',toks[i+m-1]).group(); n=m; break
        W.append(dict(w=w,t0=round(t+seg[i][0],3),t1=round(t+seg[i+n-1][1],3),line=id)); i+=n
    out+= [a,np.zeros(int(gap*SR))]; t+=len(a)/SR+gap
sf.write(HERE+'/voice.wav',np.concatenate(out),SR)
json.dump(dict(dur=round(t,3),lines=S,words=W),open(HERE+'/timing.json','w'),indent=0)
print(round(t,2)); [print(s['id'],round(s['t0'],2),round(s['t1'],2)) for s in S]

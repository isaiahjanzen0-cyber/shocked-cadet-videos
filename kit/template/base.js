// Film frame: print block, captions, cuts. See ../GUIDE.md
import {WC,PW,PH,cl,lerp,ss,cv,mulberry} from './lib.js';
export function makeFilm({T,color='#C9540F',tail=2.4,X=50,Y=440}){
 const DUR=+(T.dur+tail).toFixed(2),P=WC.makePrinter(1080,1920),[mask,m]=WC.canvas(1080,1920),[colr,c]=WC.canvas(1080,1920),[lay,l]=cv(),[clay,q]=cv();
 const EV=[],S=[];
 const wt=(line,word,nth=0)=>{const w=T.words.filter(w=>w.line===line&&w.w.toLowerCase().replace(/[^a-z0-9']/g,'')===String(word).toLowerCase());if(!w[nth])throw new Error(`no word "${word}" in line ${line}`);return w[nth].t0};
 const ln=id=>{const L=T.lines.find(l=>l.id===id);if(!L)throw new Error('no line '+id);return L.t0};
 const ev=(t,type,o={})=>EV.push({t:+t.toFixed(3),type,...o});
 // f(g,t,k,u): g = ink layer (white = cut away, black = ink), k = colour layer (paint black where the one colour prints), u = seconds since the cut
 const shot=(t0,f)=>{S.push({t0,f});if(t0>0)ev(t0,'cut')};
 const CAPS=[];{let cur=[];const fl=()=>{if(cur.length)CAPS.push(cur);cur=[]};T.words.forEach((w,i)=>{if(cur.length&&cur[0].line!==w.line)fl();cur.push(w);const nx=T.words[i+1],len=cur.map(x=>x.w).join(' ').length;if((/[.,:;?!]$/.test(w.w)&&!/^(Mr|Mrs|Dr|St)\.$/.test(w.w))||cur.length>=3||(nx&&len+nx.w.length+1>17))fl()});fl()}
 const capT=CAPS.map((k,i)=>({k,t0:k[0].t0-.04,t1:Math.min(CAPS[i+1]?CAPS[i+1][0].t0-.04:DUR,k[k.length-1].t1+.55)}));
 if(capT[0])capT[0].t0=0; // the very first frame (the cover) already has words
 function caption(g,k,t){const C=capT.find(c=>t>=c.t0&&t<c.t1);if(!C)return;g.save();k.save();let fs=138;const tx=C.k.map(w=>w.w.toUpperCase()),sp=30;g.font=`400 ${fs}px Anton`;const W=()=>tx.reduce((a,s)=>a+g.measureText(s).width,0)+sp*(tx.length-1);while(W()>900&&fs>60){fs-=4;g.font=`400 ${fs}px Anton`}
  const pop=1+.07*(1-ss(0,.1,t-C.t0));for(const G of[g,k]){G.translate(540,378);G.scale(pop,pop);G.font=`400 ${fs}px Anton`;G.textAlign='left'}
  let x=-W()/2;C.k.forEach((w,i)=>{const nx=C.k[i+1],on=t>=w.t0-.03&&t<(nx?nx.t0-.03:99),G=on?k:g;G.fillStyle='#000';G.fillText(tx[i],x,0);x+=g.measureText(tx[i]).width+sp});g.restore();k.restore()}
 const edge=(()=>{const r=mulberry(1),o=[],e=(a,b,c,d)=>{for(let i=0;i<40;i++){const u=i/40;o.push([lerp(a,c,u)+(r()-.5)*7,lerp(b,d,u)+(r()-.5)*7])}};e(X,Y,X+PW,Y);e(X+PW,Y,X+PW,Y+PH);e(X+PW,Y+PH,X,Y+PH);e(X,Y+PH,X,Y);return o})();
 const path=G=>{G.beginPath();edge.forEach((p,i)=>i?G.lineTo(...p):G.moveTo(...p));G.closePath()};
 function render(out,t){t=cl(t,0,DUR-.001);let i=0;S.forEach((s,j)=>{if(t>=s.t0)i=j});const s=S[i],n=t-s.t0;
  l.setTransform(1,0,0,1,0,0);l.fillStyle='#000';l.fillRect(0,0,PW,PH);q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,PW,PH);
  s.f(l,t,q,n);m.fillStyle='#fff';m.fillRect(0,0,1080,1920);c.clearRect(0,0,1080,1920);
  for(const[G,L]of[[m,lay],[c,clay]]){G.save();path(G);G.clip();G.drawImage(L,X,Y);G.restore()}
  m.strokeStyle='#000';m.lineWidth=16;m.lineJoin='round';path(m);m.stroke();caption(m,c,t);
  out.drawImage(P.render(mask,colr,{seed:4,inkSeed:4+i,plate:color,reg:i&&n<.09?(n<.045?[9,-6]:[-5,4]):[3,2],edge:.9}),0,0)}
 const done=()=>{S.sort((a,b)=>a.t0-b.t0);EV.sort((a,b)=>a.t-b.t)};
 return{DUR,EV,S,wt,ln,ev,shot,render,done};}
// camera: zoom z on (cx,cy), never showing outside the plate
export const cam=(g,z,cx,cy,dx=0,dy=0)=>{const hx=PW/2/z,hy=PH/2/z;cx=cl(cx,Math.min(hx,PW/2),Math.max(PW-hx,PW/2));cy=cl(cy,Math.min(hy,PH/2),Math.max(PH-hy,PH/2));g.translate(PW/2+dx,PH/2+dy);g.scale(z,z);g.translate(-cx,-cy)};
export const two=t=>Math.floor(t*12+1e-6)/12; // figures move on twos
export const rng=s=>mulberry(s);
const SN=(()=>{const r=mulberry(77);return Array.from({length:260},()=>[r(),r(),r(),r()])})();
export function snow(g,t,wind=1,n=80){g.fillStyle='#fff';for(let i=0;i<n;i++){const[a,b,s,d]=SN[i],w=PW*1.2,x=((a*w+t*(90+d*170)*wind)%w+w)%w-90,y=((b*PH+t*(120+s*160))%PH+PH)%PH,R=2.2+s*4;g.beginPath();g.ellipse(x,y,R*1.5,R*.8,.5,0,7);g.fill()}}

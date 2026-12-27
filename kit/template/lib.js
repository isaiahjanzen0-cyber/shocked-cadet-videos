import * as WC from './engine/index.js';
import { mulberry } from '/core/lib.js';
export { WC, mulberry };
export const PW=980, PH=1380, TAU=Math.PI*2;
export const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)), lerp=(a,b,u)=>a+(b-a)*u, ss=(a,b,x)=>{const u=cl((x-a)/(b-a));return u*u*(3-2*u)};
export const gray=v=>{const n=Math.round(cl(v)*255);return `rgb(${n},${n},${n})`};
export function cv(w=PW,h=PH){return WC.canvas(w,h)}
export function poly(g,P,c){g.fillStyle=typeof c==='number'?gray(c):c;g.beginPath();P.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fill()}
export function line(g,P,w,c){g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();P.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke()}
// tonal painting -> knife cuts, carved in from t0 to t1, then cached
export function carve(paint,o={}){let st=null,done=null;const t0=o.t0??-9,t1=o.t1??-8;
 return (g,t)=>{ if(!st){const [c,q]=cv(o.w||PW,o.h||PH);q.fillStyle='#000';q.fillRect(0,0,c.width,c.height);paint(q);
   st=WC.woodcutFilter(c,{rect:[0,0,c.width,c.height],sp:o.sp??8,res:o.res??3,seed:o.seed??3,gamma:o.gamma??1,black:o.black,white:o.white,wmax:o.wmax,tensor:o.tensor,a0:o.a0,seg:[90,260],gap:[1,3],lineGamma:o.lg,jit:.12,reveal:{t0,t1,mode:o.mode||'light',cx:o.cx,cy:o.cy,speed:1600}}).strokes;}
  if(t>t1+1.3){ if(!done){const [c,q]=cv(o.w||PW,o.h||PH);q.fillStyle='#000';q.fillRect(0,0,c.width,c.height);WC.drawStrokes(q,st,{t:99});done=c;} g.drawImage(done,0,0);}
  else {g.fillStyle='#000';g.fillRect(0,0,o.w||PW,o.h||PH);WC.drawStrokes(g,st,{t});} } }
// sprite cache
export function sprite(w,h,draw){let c=null;return ()=>{if(!c){const [a,q]=cv(w,h);draw(q);c=a}return c}}
// black silhouette with white knife halo: f(g, grow, color)
export function sil(g,f,halo=5){f(halo*2,'#fff');f(0,'#000')}
// irregular ice block: lit top, dim front
export function block(g,x,y,w,h,r,o={}){const j=(a)=>(r()-.5)*a;const k=o.k??(r()*.5+.25);
 const a=[x-w/2+j(w*.2),y],b=[x-w*.42+j(w*.2),y-h*(.7+r()*.3)],c=[x+w*.1+j(w*.3),y-h*(.95+r()*.25)],d=[x+w*.45+j(w*.1),y-h*(.55+r()*.3)],e=[x+w/2+j(w*.2),y],m=[x+w*(k-.4),y-h*.42+j(h*.2)];
 poly(g,[a,b,m,[x+w*(k-.45),y]],o.dark??.16);poly(g,[b,c,d,m],o.top??.97);poly(g,[m,d,e,[x+w*(k-.45),y]],o.front??.55);
 line(g,[a,b,c,d,e],5,'#000');line(g,[b,m,d],3,'#000');line(g,[m,[x+w*(k-.45),y]],3,'#000');}
export function limb(g,P,w,grow,c){line(g,P,w+grow,c)}

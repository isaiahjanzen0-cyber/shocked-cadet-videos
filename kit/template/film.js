// STARTER: replace the shots with your own story. A full film: ../example-endurance-1/film.js
import {WC,PW,PH,TAU,cl,lerp,ss,gray,poly,line,carve,sprite,sil,block} from './lib.js';
import {ship,man,husky} from './figures.js';
import {makeFilm,cam,two,rng,snow} from './base.js';
const T=await (await fetch('timing.json')).json();
const F=makeFilm({T,color:'#C9540F'}),{shot,ev,wt,ln}=F;
{const bg=carve(g=>{const gr=g.createRadialGradient(490,600,20,490,600,900);gr.addColorStop(0,gray(1));gr.addColorStop(.4,gray(.6));gr.addColorStop(1,gray(.06));g.fillStyle=gr;g.fillRect(0,0,PW,PH);g.fillStyle=gray(.85);g.fillRect(0,900,PW,PH)},{t0:-1,t1:.3,sp:9});
 shot(0,(g,t,k,u)=>{g.save();cam(g,1.04+.02*u,490,800);bg(g,t);man(g,{x:300,y:1160,s:2.3,a:[lerp(.2,1.7,ss(.4,.8,two(u))),.1]});husky(g,690,1170,1.4,{tilt:Math.sin(two(t)*3)*.15,tongue:1});g.restore()})}
{const t0=ln('two')-.12,bg=carve(g=>{g.fillStyle=gray(.75);g.fillRect(0,0,PW,850);g.fillStyle=gray(.2);g.fillRect(0,850,PW,PH);const r=rng(2);for(let i=0;i<70;i++){g.fillStyle=gray(r()<.5?.9:.02);g.beginPath();g.ellipse(r()*PW,870+r()*480,30+r()*120,3+r()*6,0,0,TAU);g.fill()}},{t0:t0-.6,t1:t0+.4,sp:8});
 const S=sprite(1000,640,g=>{g.translate(470,540);ship(g,{halo:6,sails:1})});
 shot(t0,(g,t,k,u)=>{g.save();cam(g,1.06,490,760);bg(g,t);g.translate(380+u*50,1010+Math.sin(t*2)*7);g.rotate(Math.sin(t*2+.8)*.02);g.drawImage(S(),-470,-540);g.restore()});ev(wt('two','sea'),'thud')}
F.done();export const DUR=F.DUR,EV=F.EV,render=F.render;

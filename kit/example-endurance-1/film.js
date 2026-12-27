import {WC,PW,PH,TAU,cl,lerp,ss,gray,cv,poly,line,carve,sprite,sil,block,mulberry} from './lib.js';
import {ship,shipGlow,man,husky} from './ship.js';
const T=await (await fetch('timing.json')).json(), LAND=await (await fetch('land.json')).json();
const wt=(line,n)=>T.words.filter(w=>w.line===line)[n].t0, ln=id=>T.lines.find(l=>l.id===id);
const X=50,Y=440,DUR=47.4;
const two=t=>Math.floor(t*12+1e-6)/12;
const P=WC.makePrinter(1080,1920),[mask,m]=WC.canvas(1080,1920),[colr,c]=WC.canvas(1080,1920);
const [lay,l]=cv(),[clay,q]=cv();           // plate-local ink and colour
const EV=[];const ev=(t,type,o={})=>EV.push({t:+t.toFixed(3),type,...o});
const sprS=sprite(1000,640,g=>{g.translate(470,540);ship(g,{halo:6})});
const sprSail=sprite(1000,640,g=>{g.translate(470,540);ship(g,{halo:6,sails:1})});
const sprLit=sprite(1000,640,g=>{g.translate(470,540);ship(g,{halo:6,lit:1})});
const put=(g,s,x,y,k,r=0,f=1)=>{g.save();g.translate(x,y);g.rotate(r);g.scale(k*f,k);g.drawImage(s(),-470,-540);g.restore()};
const cam=(g,z,cx,cy,dx=0,dy=0)=>{const hx=PW/2/z,hy=PH/2/z;cx=cl(cx,Math.min(hx,PW/2)+0,Math.max(PW-hx,PW/2));cy=cl(cy,Math.min(hy,PH/2),Math.max(PH-hy,PH/2));g.translate(PW/2+dx,PH/2+dy);g.scale(z,z);g.translate(-cx,-cy)};
const over=(paint)=>sprite(PW,PH,paint);
// ---------- tonal pieces
function iceField(g,hor,r,o={}){const gr=g.createLinearGradient(0,hor,0,PH);gr.addColorStop(0,gray(o.a??.8));gr.addColorStop(.35,gray(o.b??.95));gr.addColorStop(1,gray(o.c??.62));g.fillStyle=gr;g.fillRect(0,hor,PW,PH-hor);
 for(let i=0;i<(o.n??60);i++){const u=Math.pow(r(),1.5),y=lerp(hor+6,PH+60,u),s=lerp(8,170,u),x=r()*PW*1.1-40;if(o.clear&&Math.abs(x-o.clear[0])<o.clear[1]&&y>o.clear[2]&&y<o.clear[3])continue;
  g.fillStyle=gray(.3);g.beginPath();g.ellipse(x+s*.2,y+2,s*.7,s*.09,0,0,TAU);g.fill();block(g,x,y,s,s*.42*(.6+r()*.8),r);}}
function skyRays(g,x,y,h,o={}){g.fillStyle=gray(o.base??.1);g.fillRect(0,0,PW,h);const gr=g.createRadialGradient(x,y,20,x,y,o.R??900);gr.addColorStop(0,gray(o.hi??1));gr.addColorStop(.35,gray(o.mid??.62));gr.addColorStop(1,gray(o.lo??.06));g.fillStyle=gr;g.fillRect(0,0,PW,h);}
const rng=s=>mulberry(s);
// ---------- plates
const S=[]; const shot=(t0,t1,f)=>S.push({t0,t1,f});
const H=ln('hook'),cuts={map:wt('hook',6)-.08,leave:ln('leave').t0-.15,dogs:wt('leave',11)-.18,cat:wt('leave',13)+.02,warn:ln('warn').t0-.12,ram:ln('ram').t0-.12,shut:ln('shut').t0-.12,wide:wt('shut',10)-.12,alm:ln('almond').t0-.12,bar:wt('almond',9)-.06,saws:ln('saws').t0-.12,sun:ln('sun').t0-.14,sq:ln('squeeze').t0-.2,end:ln('end').t0-.12};

{ // 1 hook: the ship, locked, huge
 const bg=carve(g=>{const r=rng(5);skyRays(g,520,760,960,{hi:1,mid:.7,lo:.05,R:820});iceField(g,900,r,{n:34,clear:[500,420,900,1010]});},{t0:-1.2,t1:.35,sp:9,mode:'radial',cx:520,cy:760});
 const fg=over(g=>{const r=rng(11);for(const[x,y,w,h]of[[60,1000,190,110],[225,1018,170,62],[390,1012,150,50],[545,1016,170,64],[710,1010,170,56],[890,1004,230,120],[130,1085,240,84],[420,1092,220,70],[690,1096,260,88]]){block(g,x,y,w,h,r,{front:.85})}
  for(let i=0;i<40;i++){const x=r()*PW,y=960+r()*110;line(g,[[x,y],[x+20+r()*30,y+4]],3,'#000')}});
 shot(0,cuts.map,(g,t)=>{const z=1.04+.09*t/2.7;g.save();cam(g,z,490,800);bg(g,t);put(g,sprS,455,950,1.2,-.05);g.drawImage(fg(),0,0);
  snow(g,t,3,90,1);g.restore();});}
const snowP=(()=>{const r=rng(77);return Array.from({length:260},()=>[r(),r(),r(),r()])})();
function snow(g,t,wind=1,n=80,k=1,col='#fff'){g.fillStyle=col;for(let i=0;i<n;i++){const[a,b,s,d]=snowP[i];const sp=90+d*170;const x=((a*PW*1.2+t*sp*wind)%(PW*1.2)+PW*1.2)%(PW*1.2)-90,y=((b*PH+t*(120+s*160))%PH+PH)%PH;const R=(2.2+s*4)*k;g.beginPath();g.ellipse(x,y,R*1.5,R*.8,.5,0,TAU);g.fill();}}

// maps: polar projection, South America side up
const RT=(lon,lat)=>{const a=lon*Math.PI/180,k=Math.tan((90+lat)*Math.PI/360)*1000;return[k*Math.sin(a),-k*Math.cos(a)]};
{const K=2.05,CX=560,CY=850,mp=([x,y])=>{const a=.35;return[CX+(x*Math.cos(a)-y*Math.sin(a))*K*.86,CY+(x*Math.sin(a)+y*Math.cos(a))*K*.86]};
 const LP=LAND.map(p=>p.map(mp));const pole=mp([0,0]);
 const bg=carve(g=>{g.fillStyle=gray(.05);g.fillRect(0,0,PW,PH);
   for(const p of LP){g.strokeStyle=gray(.42);g.lineJoin='round';for(const w of[78,50,24]){g.lineWidth=w;g.strokeStyle=gray(w>60?.16:w>40?.3:.05);g.beginPath();p.forEach((a,i)=>i?g.lineTo(...a):g.moveTo(...a));g.closePath();g.stroke();}}
   for(const p of LP){const gr=g.createRadialGradient(...pole,40,...pole,470);gr.addColorStop(0,gray(1));gr.addColorStop(.7,gray(.93));gr.addColorStop(1,gray(.7));g.fillStyle=gr;g.beginPath();p.forEach((a,i)=>i?g.lineTo(...a):g.moveTo(...a));g.closePath();g.fill();}},{t0:cuts.map-.7,t1:cuts.map+.35,sp:8,mode:'light'});
 const plan=[RT(-35,-77.8),RT(-40,-82),RT(-60,-87),[0,0],RT(170,-86),RT(168,-82),RT(166,-77.8)].map(mp);
 const route=[RT(-36.5,-54.3),RT(-27,-58),RT(-20,-63),RT(-18,-68),RT(-20,-72.5),RT(-27,-75.4),RT(-31.5,-76.57)].map(mp);
 const along=(P,u)=>{const Q=WC.spline?WC.resample(WC.spline(P),6):P;return Q.slice(0,Math.max(2,Math.round(Q.length*u)))};
 shot(cuts.map,cuts.leave,(g,t,k)=>{const u=t-cuts.map;g.save();k.save();const z=1.0+.12*ss(0,1.8,u);cam(g,z,520,700);cam(k,z,520,700);bg(g,t);
  const pl=along(plan,1);for(let i=2;i<pl.length;i+=9){const q=pl.slice(i,i+6);if(q.length>3){line(g,q,30,'#fff');line(g,q,13,'#000')}}
  const R=along(route,ss(.1,1.0,u));line(g,R,26,'#000');line(g,R,14,'#fff');line(k,R,16,'#000');
  const e=route[route.length-1],on=u>1.0;if(on){const s=1+.6*(1-ss(1.0,1.15,u));for(const d of[1,-1]){const A=[[e[0]-34*s,e[1]-34*s*d],[e[0]+34*s,e[1]+34*s*d]];line(g,A,34,'#000');line(g,A,18,'#fff');line(k,A,20,'#000');}}
  g.restore();k.restore();});ev(cuts.map+1.0,'thud');}

{ // 2 leaving South Georgia
 const bg=carve(g=>{const r=rng(21);skyRays(g,760,300,780,{hi:1,mid:.8,lo:.3,R:900});
   for(const[px,py,w,lit,dk]of[[150,330,300,1,.3],[420,230,330,1,.25],[700,390,300,.95,.3],[930,300,300,1,.3],[40,520,240,.9,.12],[290,500,230,.95,.1],[560,560,260,.95,.1],[840,540,270,.95,.1]]){const kx=px+w*.08,ky=py+(830-py)*.45;poly(g,[[px,py],[px-w,830],[px+w,830]],lit);poly(g,[[px,py],[px+w*.2,py+(830-py)*.25],[kx-w*.08,ky],[px+w*.22,py+(830-py)*.72],[px-w*.02,830],[px+w,830]],dk);poly(g,[[px-w*.3,py+(830-py)*.42],[px-w*.18,py+(830-py)*.62],[px-w*.34,830],[px-w*.62,830]],dk+.2);line(g,[[px-w,830],[px,py],[px+w,830]],5,'#000')}
   const gr=g.createLinearGradient(0,790,0,PH);gr.addColorStop(0,gray(.75));gr.addColorStop(.25,gray(.32));gr.addColorStop(1,gray(.05));g.fillStyle=gr;g.fillRect(0,790,PW,PH);
   for(let i=0;i<130;i++){const u=Math.pow(r(),1.3),y=805+u*560,w=20+u*170,x=r()*PW;g.fillStyle=gray(r()<.5?.9:.02);g.beginPath();g.ellipse(x,y,w,2+u*8,0,0,TAU);g.fill()}},{t0:cuts.leave-.6,t1:cuts.leave+.5,sp:8});
 shot(cuts.leave,cuts.dogs,(g,t)=>{const u=t-cuts.leave;g.save();cam(g,1.08+.02*u,490+u*6,760);bg(g,t);
   const bx=330+u*52,by=1010+Math.sin(t*1.9)*7,r=Math.sin(t*1.9+.8)*.022;put(g,sprSail,bx,by,1.12,r);
   // bow wave and hull water
   for(let i=0;i<9;i++){const x=bx-330+i*82,yy=by+30+Math.sin(two(t)*5+i*1.7)*6;poly(g,[[x-60,yy+26],[x-20,yy-6],[x+30,yy+2],[x+70,yy+26],[x+60,yy+70],[x-60,yy+70]],'#000');line(g,[[x-44,yy+10],[x-8,yy-2],[x+36,yy+8]],7,'#fff');line(g,[[x-20,yy+30],[x+40,yy+34]],5,'#fff');}
   for(let i=0;i<5;i++){const a=two(t)*1.4+i;line(g,[[bx+300+i*13,by+22-i*2],[bx+322+i*16+Math.sin(a)*8,by-12-i*9]],8-i,'#fff')}
   g.restore();for(let i=0;i<5;i++){const x=(i*230+t*46)%1100-60,y=170+i*37%140+Math.sin(t+i)*14,f=Math.sin(two(t)*7+i*2)*16;line(g,[[x-34,y-f],[x-10,y+4],[x,y+8],[x+10,y+4],[x+34,y-f]],7,'#000')}});}

{ // dogs
 const bg=carve(g=>{skyRays(g,500,520,900,{hi:1,mid:.92,lo:.35,R:900});g.fillStyle=gray(.85);g.fillRect(0,880,PW,PH);const r=rng(3);for(let i=0;i<30;i++){g.fillStyle=gray(.35);g.beginPath();g.ellipse(r()*PW,900+r()*460,40+r()*120,5+r()*9,0,0,TAU);g.fill()}},{t0:cuts.dogs-.8,t1:cuts.dogs+.1,sp:9});
 shot(cuts.dogs,cuts.cat,(g,t)=>{const u=t-cuts.dogs;g.save();cam(g,1.06-.05*u,490,840);bg(g,t);const r=rng(8);
  for(let row=0;row<5;row++){const n=[8,7,6,4,3][row],sc=[.62,.82,1.08,1.5,2.05][row],y=[905,985,1090,1230,1420][row];for(let i=0;i<n;i++){const x=490+(i-(n-1)/2)*[128,150,182,252,335][row]+(r()-.5)*[20,26,30,30,20][row];const ph=r()*9,h=Math.sin(two(t)*5+ph)>.62&&row<4?1:0;husky(g,x,y,sc*(.94+r()*.12),{howl:h,tilt:Math.sin(two(t)*2.6+ph)*.16*(1-h),tongue:r()<.45?1:0,wag:Math.sin(two(t)*18+ph)*12});}}
  g.restore();});ev(cuts.dogs+.12,'bark');ev(cuts.dogs+.42,'bark');ev(cuts.dogs+.95,'bark');}

{ // Mrs Chippy
 const bg=carve(g=>{skyRays(g,500,560,1120,{hi:1,mid:.78,lo:.04,R:760});g.fillStyle=gray(.12);g.fillRect(0,1090,PW,300);for(let i=0;i<6;i++){g.fillStyle=gray(.5);g.fillRect(0,1130+i*44,PW,10+i*2)}},{t0:cuts.cat-.5,t1:cuts.cat+.4,sp:9,mode:'radial',cx:500,cy:560});
 const boy=wt('leave',22);
 shot(cuts.cat,cuts.warn,(g,t,k)=>{const u=t-cuts.cat;g.save();k.save();const pz=ss(boy-.05,boy+.12,t);const z=1+.03*u+.32*pz;cam(g,z,500,lerp(720,560,pz));cam(k,z,500,lerp(720,560,pz));bg(g,t);
  const tl=Math.sin(two(t)*3.2)*46;
  sil(g,(d,c)=>{const L=(P,w)=>line(g,P,w+d,c);L([[640,1060],[770,1050],[830,960],[800+tl,850],[850+tl*1.5,790]],44);
   g.fillStyle=c;g.beginPath();g.ellipse(500,930,165+d/2,190+d/2,0,0,TAU);g.fill();g.beginPath();g.ellipse(500,1010,205+d/2,105+d/2,0,0,TAU);g.fill();
   g.beginPath();g.ellipse(500,640,150+d/2,128+d/2,0,0,TAU);g.fill();poly(g,[[366,610],[372,470],[470,540]],c);poly(g,[[634,610],[628,470],[530,540]],c);if(d){line(g,[[366,610],[372,470],[470,540]],d,c);line(g,[[634,610],[628,470],[530,540]],d,c)}
   L([[440,900],[436,1090]],62);L([[560,900],[564,1090]],62);},8);
  // tabby cuts
  for(let s of[-1,1]){for(let i=0;i<5;i++){line(g,[[500+s*(112+i*7),800+i*46],[500+s*(150+i*9-(i>3?14:0)),822+i*46]],9-i,'#fff')}
   for(let i=0;i<3;i++)line(g,[[500+s*(98-i*6),690+i*17],[500+s*(136-i*8),682+i*20]],6,'#fff');
   poly(g,[[500+s*122,500],[500+s*112,560],[500+s*72,545]],'#fff');
   for(let i=0;i<3;i++)line(g,[[500+s*60,686+i*12],[500+s*(210+i*4),660+i*30]],3.5,'#fff')}
  for(let i=-1;i<2;i++)line(g,[[500+i*24,536],[500+i*17,582]],8,'#fff');
  const bl=Math.abs(t-(boy-.12))<.07||Math.abs(t-(cuts.cat+.9))<.06;
  for(const s of[-1,1]){const x=500+s*62;if(bl)line(g,[[x-32,640],[x+32,640]],7,'#fff');else{for(const G of[g,k]){G.fillStyle=G===g?'#fff':'#000';G.beginPath();G.ellipse(x,636,35,27,s*.18,0,TAU);G.fill()}g.fillStyle='#000';g.beginPath();g.ellipse(x,636,8,24,0,0,TAU);g.fill()}}
  poly(g,[[484,684],[516,684],[500,702]],'#fff');line(g,[[500,702],[500,716],[478,730]],4,'#fff');line(g,[[500,716],[522,730]],4,'#fff');
  for(let i=0;i<7;i++)line(g,[[470+i*10,770+(i%2)*12],[468+i*10.5,826+(i%3)*12]],7,'#fff');
  g.restore();k.restore();});ev(boy,'pluck');}

{ // whaler's warning
 const bg=carve(g=>{const r=rng(31);skyRays(g,560,640,860,{hi:1,mid:.8,lo:.2,R:900});
   g.fillStyle=gray(.25);g.fillRect(0,850,PW,PH);for(let i=0;i<60;i++){g.fillStyle=gray(r()<.6?.8:.03);g.beginPath();g.ellipse(r()*PW,860+r()*200,30+r()*90,2+r()*5,0,0,TAU);g.fill()}
   for(const[x,w,h]of[[690,330,330],[930,240,210],[480,150,120],[300,90,60]])block(g,x,862,w,h,r,{front:.6,dark:.3});
   for(let i=0;i<7;i++){g.fillStyle=gray(i%2?.12:.3);g.fillRect(0,1120+i*40,PW,34)}},{t0:cuts.warn-.7,t1:cuts.warn+.3,sp:8});
 shot(cuts.warn,cuts.ram,(g,t)=>{const u=t-cuts.warn,v=two(u);g.save();cam(g,1.24+.03*u,470,900);bg(g,t);
  const a=ss(.25,.62,v);man(g,{x:300,y:1190,s:2.35,f:1,hat:'sou',beard:1,lean:.06+.05*a,a:[lerp(.2,1.75,a)+(a==1?Math.sin(v*14)*.03:0),lerp(.3,-.05,a)],b:[-.35,.5],legs:[.14,-.2]});
  man(g,{x:610,y:1200,s:2.25,f:1,lean:-.02+.03*ss(1.6,2.2,v),a:[.35,1.1],b:[-.3,.9],legs:[.08,-.14]});
  g.restore();snow(g,t,1.4,40)});}

{ // six weeks of ramming
 const bg=carve(g=>{const r=rng(41);skyRays(g,820,420,840,{hi:1,mid:.7,lo:.1,R:850});g.fillStyle=gray(.05);g.fillRect(0,820,PW,PH);for(let i=0;i<9;i++)block(g,i*130+r()*30,846,120+r()*60,30+r()*40,r)},{t0:cuts.ram-.7,t1:cuts.ram+.3,sp:8});
 const floes=sprite(2600,420,g=>{const r=rng(43);for(let row=0;row<3;row++)for(let x=60;x<2600;x+=150+row*70+r()*90){const w=130+row*80+r()*60,y=90+row*120+r()*20;g.save();const P=[];for(let i=0;i<9;i++){const a=i/9*TAU;P.push([x+Math.cos(a)*w*(.45+r()*.14),y+Math.sin(a)*(16+row*13)*(.8+r()*.5)])}poly(g,P.map(p=>[p[0],p[1]+16+row*7]),'#fff');line(g,[...P,P[0]].map(p=>[p[0],p[1]+16+row*7]),4,'#000');for(let i=0;i<w/14;i++){const xx=x-w*.4+i*13;line(g,[[xx,y+14],[xx,y+30+row*8]],4,'#000')}poly(g,P,'#fff');line(g,[...P,P[0]],5,'#000');for(let i=0;i<5;i++){const xx=x-w*.25+r()*w*.4,yy=y+(r()-.5)*18;line(g,[[xx,yy],[xx+18+r()*24,yy+2]],3,'#000')}g.restore()}});
 const hits=[wt('ram',4),wt('ram',7),wt('ram',10)];
 shot(cuts.ram,cuts.shut,(g,t)=>{const u=t-cuts.ram;let x=0,sh=0,n=0;for(const h of hits){x+=ss(h-.42,h,t);if(t>=h){const d=t-h;sh+=Math.exp(-d*9)*Math.sin(d*60);n=d<.6?h:n}}
  const back=hits.reduce((a,h)=>a+ss(h+.18,h+.62,t)*.45,0),adv=x-back;
  g.save();cam(g,1.05,490+sh*9,820+sh*12);bg(g,t);const sx=-adv*330-u*20;
  g.save();g.translate(0,0);g.drawImage(floes(),0,0,2600,150,sx*.7-80,890,2600,150);g.restore();
  put(g,sprSail,400+adv*50,1010+sh*8,1.16,-.03*sh-.02+.05*Math.max(0,sh));
  g.drawImage(floes(),0,60,2600,360,sx-200,985,2860,396);
  for(const h of hits){const d=t-h;if(d>0&&d<.7){const r=rng(Math.round(h*100));for(let i=0;i<26;i++){const a=-.2-r()*2.3,v=260+r()*620,X0=740+adv*50,Y0=1000;const px=X0+Math.cos(a)*v*d,py=Y0+Math.sin(a)*v*d+900*d*d,s=(7+r()*20)*(1-d*.8);g.save();g.translate(px,py);g.rotate(d*9*r());poly(g,[[-s-5,-s*.6-4],[s+5,-s-4],[s*.6+4,s+4],[-s,s*.7+4]],'#000');poly(g,[[-s,-s*.6],[s,-s],[s*.6,s],[-s*.8,s*.7]],'#fff');g.restore()}}}
  g.restore();snow(g,t,-2.2,60)});hits.forEach(h=>ev(h,'ram'));}

// top view floes: Voronoi cells that close up
const CELLS=(()=>{const r=rng(61),pts=[];for(let j=0;j<11;j++)for(let i=0;i<8;i++)pts.push([(i+.5+(r()-.5)*.75)*150-110,(j+.5+(r()-.5)*.75)*150-120]);
 return pts.map((p,i)=>{let P=[[-300,-300],[1300,-300],[1300,1700],[-300,1700]];pts.forEach((q,j)=>{if(i===j)return;const mx=(p[0]+q[0])/2,my=(p[1]+q[1])/2,nx=q[0]-p[0],ny=q[1]-p[1],s=a=>(a[0]-mx)*nx+(a[1]-my)*ny;const o=[];P.forEach((a,k)=>{const b=P[(k+1)%P.length],sa=s(a),sb=s(b);if(sa<=0)o.push(a);if(sa*sb<0){const u=sa/(sa-sb);o.push([lerp(a[0],b[0],u),lerp(a[1],b[1],u)])}});P=o});return{p,P,k:r()}})})();
function shipTop(g,x,y,s,a){g.save();g.translate(x,y);g.rotate(a);g.scale(s,s);const h=[[0,-150],[22,-112],[33,-50],[34,60],[26,130],[0,142],[-26,130],[-34,60],[-33,-50],[-22,-112]];poly(g,h,'#fff');line(g,[...h,h[0]],14,'#fff');poly(g,h,'#000');line(g,[[0,-150],[0,-196]],9,'#000');for(const yy of[-62,10,80]){line(g,[[-50,yy],[50,yy]],7,'#000');g.fillStyle='#fff';g.beginPath();g.arc(0,yy,7,0,TAU);g.fill()}for(const e of[-1,1])for(let i=0;i<8;i++)line(g,[[e*24,-88+i*25],[e*26,-74+i*25]],3.4,'#fff');g.fillStyle='#fff';g.fillRect(-10,40,20,24);g.restore()}
const cellSp=CELLS.map((C,i)=>{return sprite(420,420,g=>{const o=C.P.map(a=>[a[0]-C.p[0]+210,a[1]-C.p[1]+210]);poly(g,o,'#fff');g.save();g.beginPath();o.forEach((a,k)=>k?g.lineTo(...a):g.moveTo(...a));g.clip();const r=rng(i+200);for(let k=0;k<o.length;k++){const a=o[k],b=o[(k+1)%o.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/L,ny=(b[0]-a[0])/L;if(ny*.8+nx*.4<0)for(let s=4;s<L;s+=9){const u=s/L,q=12+r()*22;const x=lerp(a[0],b[0],u),y=lerp(a[1],b[1],u);line(g,[[x,y],[x+nx*q,y+ny*q]],3.6,'#000');}}
   for(let k=0;k<5;k++){const x=150+r()*120,y=150+r()*120;line(g,[[x,y],[x+20+r()*26,y+6]],3,'#000')}g.restore();line(g,[...o,o[0]],5,'#000')})});
function pack(g,open,t){CELLS.forEach((C,i)=>{const d=Math.hypot(C.p[0]-490,(C.p[1]-690)*.7);const lead=Math.exp(-d*d/30000);const k=1-open*(.12+C.k*.14)-open*lead*.35;g.save();g.translate(C.p[0]+Math.sin(t*.7+i)*4*open+(C.p[0]-490)*lead*open*.45,C.p[1]+Math.cos(t*.6+i)*4*open);g.rotate((C.k-.5)*.25*open);g.scale(k,k);g.drawImage(cellSp[i](),-210,-210);g.restore()})}
const lock=wt('shut',9);
shot(cuts.shut,cuts.wide,(g,t)=>{const u=t-cuts.shut;const op=1-ss(.5,lock-cuts.shut+.12,two(u));g.fillStyle='#000';g.fillRect(0,0,PW,PH);g.save();const sh=t>lock?Math.exp(-(t-lock)*10)*Math.sin((t-lock)*70):0;cam(g,1.15+.03*u,490+sh*8,690);const r=rng(9);for(let i=0;i<50;i++){const x=r()*PW,y=r()*PH;line(g,[[x,y],[x+16+r()*40,y+2]],3,'#fff')}
 pack(g,op,t);shipTop(g,490,690+18*(1-Math.min(1,u/1.6)),1.15,.35);g.restore()});ev(lock+.1,'lock');

{ // never let go: tiny ship, enormous white
 const bg=carve(g=>{const r=rng(71);skyRays(g,490,520,560,{base:.02,hi:.6,mid:.28,lo:.02,R:900});iceField(g,540,r,{n:95,a:.9,b:1,c:.72,clear:[490,130,540,640]})},{t0:cuts.wide-.9,t1:cuts.wide-.1,sp:8});
 shot(cuts.wide,cuts.alm,(g,t)=>{const u=t-cuts.wide;g.save();cam(g,1.5-.42*ss(0,2,u),490,lerp(560,680,ss(0,2,u)));bg(g,t);put(g,sprS,490,592,.27,-.03);g.restore();snow(g,t,.5,50)});ev(cuts.wide,'silence');}

// almond in a chocolate bar
shot(cuts.alm,cuts.bar,(g,t)=>{const u=t-cuts.alm;g.fillStyle='#000';g.fillRect(0,0,PW,PH);g.save();cam(g,1.35+.12*u,490,690);pack(g,0,t);shipTop(g,490,690,1.15,.35);g.restore()});
{const bar=sprite(PW,PH,g=>{g.fillStyle='#fff';g.fillRect(0,0,PW,PH);const r=rng(5);for(let i=0;i<60;i++){const x=r()*PW,y=r()*PH;line(g,[[x,y],[x+50+r()*90,y+3]],4,'#000')}
  g.save();g.translate(490,690);g.rotate(-.06);poly(g,[[-372,-552],[372,-552],[372,552],[-372,552]],'#000');for(let j=0;j<5;j++)for(let i=0;i<3;i++){const x=-360+i*242,y=-540+j*218,w=234,h=206;line(g,[[x+16,y+h-14],[x+16,y+16],[x+w-16,y+16]],7,'#fff');for(let k=0;k<9;k++){line(g,[[x+30+k*21,y+26],[x+30+k*21,y+44+(k*17%23)]],4.5,'#fff');line(g,[[x+26,y+32+k*18],[x+42+(k*11%17),y+32+k*18]],4,'#fff')}line(g,[[x+34,y+h-30],[x+w-34,y+h-30],[x+w-34,y+34]],2.5,'#fff')}g.restore()});
 const alm=(g,d,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(0,-150-d);g.bezierCurveTo(62+d,-70,112+d,20,84+d,92);g.bezierCurveTo(58+d,150+d,-58-d,150+d,-84-d,92);g.bezierCurveTo(-112-d,20,-62-d,-70,0,-150-d);g.fill()};
 shot(cuts.bar,cuts.saws,(g,t,k)=>{const u=t-cuts.bar;g.save();k.save();const z=1.5-.5*ss(0,.5,u)+.02*u;for(const G of[g,k])cam(G,z,490,690);g.drawImage(bar(),0,0);const s=1+.25*(1-ss(0,.16,two(u)));for(const G of[g,k]){G.translate(490,690);G.rotate(.35);G.scale(s,s)}alm(g,16,'#000');alm(g,0,'#fff');alm(k,0,'rgba(0,0,0,.95)');for(let i=-3;i<=3;i++){const b=i*17;g.strokeStyle='#000';g.lineWidth=4.5;g.lineCap='round';g.beginPath();g.moveTo(b*.3,-112+Math.abs(i)*14);g.quadraticCurveTo(b*1.5,10,b*1.25,112-Math.abs(i)*10);g.stroke()}g.restore();k.restore()});ev(cuts.bar+.1,'pluck');}

{ // saws and picks
 const bg=carve(g=>{const r=rng(81);skyRays(g,240,420,840,{hi:1,mid:.75,lo:.12,R:900});iceField(g,800,r,{n:40,clear:[520,420,800,1290]})},{t0:cuts.saws-.7,t1:cuts.saws+.25,sp:8});
 const back=wt('saws',10),strike=[.28,.78,1.28,1.78];
 shot(cuts.saws,cuts.sun,(g,t)=>{const u=t-cuts.saws,v=two(u);g.save();cam(g,1.02+.02*u,490,800);bg(g,t);put(g,sprS,300,960,1.5,-.03);
  const r=rng(3);for(let i=0;i<9;i++)block(g,-20+i*125,975+r()*14,150,50+r()*30,r,{front:.9});
  // the channel they cut, black water, then frozen over
  const op=ss(.1,1.7,v)*(1-ss(back-cuts.saws-.05,back-cuts.saws+.55,v));const w=74*op+3;const C=[[150,1120],[330,1100],[520,1124],[700,1102],[900,1130]];
  const up=C.map(([x,y],i)=>[x,y-w*(.8+.3*(i%2))]),dn=C.map(([x,y],i)=>[x,y+w*(.6+.3*((i+1)%2))]).reverse();poly(g,[...up,...dn],'#000');if(op>.2)for(let i=0;i<8;i++)line(g,[[210+i*84,1112+(i%3)*9],[250+i*84,1114+(i%3)*9]],4,'#fff');
  if(t>back-.1)for(let i=0;i<26;i++){const x=170+i*28,k=ss(back-cuts.saws+i%5*.05,back-cuts.saws+.4+i%5*.05,u)*44;line(g,[[x,1112-k*.7],[x+12,1112],[x-4,1112+k*.7]],3.4,'#000')}
  const sw=p=>{const c=((v+p)%.5)/.5;return c<.55?ss(0,.55,c):1-ss(.55,.8,c)};const tired=ss(back-cuts.saws,back-cuts.saws+.3,v);
  const M=(x,y,s,f,p)=>{const k=(1-tired)*sw(p);man(g,{x,y,s,f,tool:'pick',toolLen:120,lean:lerp(.5,-.06,k),a:[lerp(.95,2.55,k),lerp(.2,.45,k)],b:[lerp(1.15,2.35,k),.3],toolA:lerp(1.15,3.6,k),legs:[.38,-.34]})};
  M(150,1086,1.5,1,.22);M(850,1082,1.5,-1,-.03);
  const sy=(1-tired)*Math.sin(v*TAU*1.6)*30,sx=560;poly(g,[[sx-24,1010+sy],[sx+26,1010+sy],[sx+12,1300+sy],[sx-12,1300+sy]],'#fff');poly(g,[[sx-16,1010+sy],[sx+17,1010+sy],[sx+5,1290+sy],[sx-5,1290+sy]],'#000');for(let i=0;i<13;i++)poly(g,[[sx+15-i*.9,1040+sy+i*18],[sx+27-i*.9,1049+sy+i*18],[sx+14-i*.9,1058+sy+i*18]],'#000');line(g,[[sx-44,1006+sy],[sx+50,1006+sy]],25,'#fff');line(g,[[sx-44,1006+sy],[sx+50,1006+sy]],14,'#000');
  const reach=1.32-sy*.006;man(g,{x:sx-158,y:1262,s:1.95,f:1,lean:.34-sy*.003,a:[reach-.1,.3],b:[reach+.12,.15],legs:[.42,-.36]});
  g.restore();snow(g,t,1.2,60)});strike.forEach((s,i)=>ev(cuts.saws+s,'pick',{v:i}));ev(cuts.saws+.1,'saw');ev(back,'freeze');}

// the sun goes, night
const stars=(()=>{const r=rng(99);return Array.from({length:150},()=>[r()*PW,r()*820,1.5+r()*4,r()])})();
{const sky=carve(g=>{g.fillStyle='#000';g.fillRect(0,0,PW,PH);skyRays(g,490,850,860,{hi:1,mid:.8,lo:.12,R:980})},{t0:cuts.sun-.8,t1:cuts.sun-.1,sp:9});
 const ice=carve(g=>{const r=rng(91);iceField(g,850,r,{n:46,a:.95,b:.9,c:.45,clear:[490,330,850,1010]})},{sp:8});
 const iceN=carve(g=>{const r=rng(91);iceField(g,850,r,{n:46,a:.95,b:.9,c:.45,clear:[490,330,850,1010]});g.globalCompositeOperation='multiply';const gr=g.createLinearGradient(0,850,0,PH);gr.addColorStop(0,gray(.5));gr.addColorStop(1,gray(.2));g.fillStyle=gr;g.fillRect(0,0,PW,PH)},{sp:8});
 const base=(sc)=>sprite(PW,PH,g=>{sc(g,99);g.globalCompositeOperation='destination-out';g.fillRect(0,0,PW,848)});const day=base(ice),nite=base(iceN);
 const down=wt('sun',5),D0=cuts.sun+.1;
 shot(cuts.sun,cuts.sq,(g,t,k)=>{const u=ss(D0,down+.75,t),y=lerp(700,1030,u),R=150;g.save();k.save();for(const G of[g,k])cam(G,1.0+.02*(t-cuts.sun),490,760);sky(g,99);
  const dk=ss(down-.3,down+1.1,t);if(dk>0){ // ink closes over the sky from the edges
   const rad=lerp(1250,0,dk);g.save();g.beginPath();g.rect(-60,-60,PW+120,911);g.moveTo(490+rad,850);for(let i=0;i<=60;i++){const a=-i/60*TAU,j=1+.02*Math.sin(i*5.3);g.lineTo(490+Math.cos(a)*rad*j,850+Math.sin(a)*rad*j)}g.closePath();g.fillStyle='#000';g.fill('evenodd');g.restore();
   g.fillStyle='#fff';for(const[x,yy,s,p]of stars){const d=Math.hypot(x-490,yy-850);if(d>rad*1.05+30){const b=s*(.75+.25*Math.sin(t*3+p*20));poly(g,[[x-b,yy],[x,yy-b*1.6],[x+b,yy],[x,yy+b*1.6]],'#fff')}}}
  if(y<1010)for(const G of[g,k]){if(G===g){g.fillStyle='#000';g.beginPath();g.arc(490,y,R+12,0,TAU);g.fill()}G.fillStyle=G===g?'#fff':'#000';G.beginPath();G.arc(490,y,R,0,TAU);G.fill()}
  k.clearRect(-60,848,PW+120,PH);
  g.drawImage(dk>.6?nite():day(),0,0);const lit=t>down+1.0;put(g,lit?sprLit:sprS,470,985,.98,-.03);if(true){k.save();k.globalCompositeOperation='destination-out';k.translate(470,985);k.rotate(-.03);k.scale(.98,.98);k.fillRect(-300,-104,612,140);k.restore();if(lit){k.save();k.translate(470,985);k.rotate(-.03);k.scale(.98,.98);shipGlow(k,ss(down+1,down+1.2,t));k.restore()}}
  frontIce(g);g.restore();k.restore()});ev(down+.75,'dark');
 // squeeze
 const rid=(s,dir)=>sprite(700,620,g=>{const r=rng(s);for(let j=0;j<6;j++)for(let i=0;i<5-(j>>1);i++){const w=170-j*8+r()*60;block(g,(dir>0?60:120)+i*118+(dir>0?0:j*34)+r()*30,600-(5-j)*66*(1-.0*i)+(dir>0?i:4-i)*34-20,w,110+r()*60,r,{front:.3,top:.96,dark:.02})}});
 const L=rid(5,1),Rr=rid(8,-1);const sq=wt('squeeze',10);
 shot(cuts.sq,cuts.end,(g,t,k)=>{const u=t-cuts.sq,p=.55*ss(.2,2.2,u)+.45*ss(sq-cuts.sq-.05,sq-cuts.sq+.35,u);const sh=t>sq?Math.sin(two(t)*77)*4*Math.exp(-(t-sq)*1.6)+Math.sin(two(t)*31)*1.5:0;
  g.save();k.save();for(const G of[g,k])cam(G,1.05+.13*ss(0,3.2,u),480+sh,820);g.fillStyle='#000';g.fillRect(-60,-60,PW+120,PH+120);
  for(const[x,yy,s,q]of stars){const b=s*(.75+.25*Math.sin(t*3+q*20));poly(g,[[x-b,yy],[x,yy-b*1.6],[x+b,yy],[x,yy+b*1.6]],'#fff')}
  g.drawImage(nite(),0,0);const r=-.03-.055*p+sh*.002,sy=985-24*p;put(g,sprLit,470,sy,.98,r);k.save();k.translate(470,sy);k.rotate(r);k.scale(.98,.98);shipGlow(k,.85+.15*Math.sin(two(t)*21));k.restore();
  frontIce(g);
  for(const G of[g,k]){if(G===k)k.globalCompositeOperation='destination-out';G.drawImage(L(),lerp(-640,-215,p)+sh*2,620);G.drawImage(Rr(),lerp(980,560,p)-sh*2,620)}k.globalCompositeOperation='source-over';
  // ridges hide the lamp plate too
  g.restore();k.restore()});ev(cuts.sq+.2,'groan');ev(sq,'crack');}
function frontIce(g){frontSp=frontSp||over(g=>{const r=rng(12);for(let i=0;i<9;i++)block(g,30+i*118,1022+(i%2)*16,150,52+r()*42,r,{front:.55})});g.drawImage(frontSp(),0,0)} var frontSp;
{ // end card: carved
 const cr=wt('end',2);const crack=[[-20,640],[120,610],[210,668],[330,600],[420,690],[520,612],[640,676],[740,604],[850,668],[1000,612]];
 shot(cuts.end,99,(g,t,k)=>{const u=t-cuts.end;g.fillStyle='#000';g.fillRect(0,0,PW,PH);g.save();k.save();const br=wt('end',4),sh=t>br?Math.exp(-(t-br)*8)*Math.sin((t-br)*70)*10:0;for(const G of[g,k]){G.translate(sh,sh*.6)}
  const o=26*ss(br,br+.14,t);g.textAlign='center';g.textBaseline='alphabetic';
  const txt=(s,y,f,x=490)=>{g.font=f;g.fillStyle='#fff';g.fillText(s,x,y)};
  // two halves pushed apart by the crack
  g.save();g.beginPath();g.moveTo(-20,-20);g.lineTo(1000,-20);[...crack].reverse().forEach(p=>g.lineTo(...p));g.closePath();if(o>0)g.clip();g.translate(-o*.4,-o);card(g,txt);g.restore();
  if(o>0){g.save();g.beginPath();g.moveTo(-20,PH);g.lineTo(1000,PH);[...crack].reverse().forEach(p=>g.lineTo(...p));g.closePath();g.clip();g.translate(o*.4,o);card(g,txt);g.restore();const n=Math.max(2,Math.round(crack.length*ss(br,br+.12,t)));line(g,crack.slice(0,n),11,'#fff');line(k,crack.slice(0,n),13,'#000')}
  g.restore();k.restore()});ev(wt('end',4),'crack2');
 function card(g,txt){for(let i=0;i<46;i++){const a=i/46*TAU+.03,r0=560+((i*53)%60),r1=r0+130+((i*71)%240);WC.drawStrokes(g,[...WC.cutAlong([[490+Math.cos(a)*r0*.86,620+Math.sin(a)*r0],[490+Math.cos(a)*r1*.86,620+Math.sin(a)*r1]],{w:12,kind:'v',seg:[900,1000],seed:i})],{t:9})}
  txt('PART TWO',735,'400 232px "Anton"');line(g,[[130,800],[850,800]],6,'#fff');txt('The ice breaks the ship',895,'400 74px "IM Fell English SC"');txt('Shackleton’s Endurance',430,'400 74px "IM Fell English SC"');line(g,[[130,466],[850,466]],6,'#fff');}
}
// ---------- captions: two or three words at a time, spoken word in colour
const CAPS=[];{let cur=[];const flush=()=>{if(cur.length)CAPS.push(cur);cur=[]};for(const w of T.words){if(cur.length&&cur[0].line!==w.line)flush();cur.push(w);const len=cur.map(x=>x.w).join(' ').length;const nx=T.words[T.words.indexOf(w)+1];if(/[.,:]$/.test(w.w)&&w.w!=='Mrs.'||cur.length>=3||(nx&&len+nx.w.length+1>17))flush()}flush();}
const capT=CAPS.map((k,i)=>({k,t0:k[0].t0-.04,t1:Math.min(CAPS[i+1]?CAPS[i+1][0].t0-.04:DUR,k[k.length-1].t1+.55)}));
function caption(g,k,t){const C=capT.find(c=>t>=c.t0&&t<c.t1);if(!C)return;g.save();k.save();let fs=138;const tx=C.k.map(w=>w.w.toUpperCase());g.font=`400 ${fs}px Anton`;const sp=30;const W=()=>tx.reduce((a,s)=>a+g.measureText(s).width,0)+sp*(tx.length-1);while(W()>900&&fs>60){fs-=4;g.font=`400 ${fs}px Anton`}
 const pop=1+.07*(1-ss(0,.1,t-C.t0));for(const G of[g,k]){G.translate(540,378);G.scale(pop,pop);G.font=`400 ${fs}px Anton`;G.textAlign='left'}
 let x=-W()/2;C.k.forEach((w,i)=>{const nx=C.k[i+1],on=t>=w.t0-.03&&t<(nx?nx.t0-.03:99);if(on){k.fillStyle='#000';k.fillText(tx[i],x,0)}else{g.fillStyle='#000';g.fillText(tx[i],x,0)}x+=g.measureText(tx[i]).width+sp});g.restore();k.restore()}
const edgeP=(()=>{const r=rng(1),o=[];const e=(x0,y0,x1,y1)=>{for(let i=0;i<40;i++){const u=i/40;o.push([lerp(x0,x1,u)+(r()-.5)*7,lerp(y0,y1,u)+(r()-.5)*7])}};e(X,Y,X+PW,Y);e(X+PW,Y,X+PW,Y+PH);e(X+PW,Y+PH,X,Y+PH);e(X,Y+PH,X,Y);return o})();
export function render(out,t){t=cl(t,0,DUR-.001);const s=S.find(s=>t>=s.t0&&t<s.t1)||S[S.length-1];
 l.setTransform(1,0,0,1,0,0);l.fillStyle='#000';l.fillRect(0,0,PW,PH);q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,PW,PH);
 s.f(l,t,q);
 m.fillStyle='#fff';m.fillRect(0,0,1080,1920);c.clearRect(0,0,1080,1920);
 for(const[G,L]of[[m,lay],[c,clay]]){G.save();G.beginPath();edgeP.forEach((p,i)=>i?G.lineTo(...p):G.moveTo(...p));G.closePath();G.clip();G.drawImage(L,X,Y);G.restore()}
 m.strokeStyle='#000';m.lineWidth=16;m.lineJoin='round';m.beginPath();edgeP.forEach((p,i)=>i?m.lineTo(...p):m.moveTo(...p));m.closePath();m.stroke();
 caption(m,c,t);
 const n=t-s.t0,mis=s.t0>0&&n<.09?(n<.045?[9,-6]:[-5,4]):[3,2];
 out.drawImage(P.render(mask,colr,{seed:4,inkSeed:4+(S.indexOf(s)),plate:'#C9540F',reg:mis,edge:.9}),0,0);}
for(const s of S)if(s.t0>0)ev(s.t0,'cut');
EV.sort((a,b)=>a.t-b.t);
export{DUR,EV,cuts};

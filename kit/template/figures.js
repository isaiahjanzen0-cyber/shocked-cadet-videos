import {WC,poly,line,sil,TAU,gray} from './lib.js';
const HULL=[[-300,-78],[-240,-70],[-120,-60],[40,-60],[180,-72],[312,-104],[296,-60],[274,-10],[262,34],[-262,34],[-282,-6],[-292,-40]];
const M=[[165,430],[0,452],[-165,390]];   // fore, main, mizzen
// side view, bow to the right, origin at the waterline amidships
export function ship(g,o={}){const {sails=0,halo=5,cuts=1,snow=0}=o;
 const rig=(d,c)=>{const L=(P,w)=>line(g,P,w+d,c);
  L([[300,-98],[425,-150]],8);
  for(const [x,h] of M){L([[x,-60],[x,-h]],9);L([[x,-h],[x,-h-34]],4);}
  [[-188,120],[-255,104],[-318,84],[-374,62]].forEach(([y,w])=>L([[165-w,y+4],[165+w,y-6]],6));
  for(const x of[0,-165]){L([[x,-92],[x-140,-102]],6);L([[x,-262],[x-112,-338]],6);}
 };
 const ropes=c=>{const L=(P)=>line(g,P,2.4,c);
  L([[165,-456],[425,-150]]);L([[165,-330],[380,-134]]);L([[0,-470],[165,-300]]);L([[-165,-410],[0,-300]]);L([[-165,-400],[-292,-80]]);
  for(const [x,h] of M)for(const s of[-34,-20,20,34])L([[x,-h*.86],[x+s,-62]]);};
 if(!o.noRopeHalo)ropes(o.ropes||'#fff');
 const hull=(d,c)=>{poly(g,HULL,c);if(d)line(g,[...HULL,HULL[0]],d,c);
  poly(g,[[-108,-60],[-108,-146],[-78,-146],[-78,-60]],c);if(d)line(g,[[-108,-60],[-108,-146],[-78,-146],[-78,-60]],d,c);
  for(const[x,y,w,h] of[[-250,-104,70,40],[40,-88,70,30],[-60,-82,40,24]]){poly(g,[[x,y],[x+w,y],[x+w,y+h],[x,y+h]],c);if(d)line(g,[[x,y+h],[x,y],[x+w,y],[x+w,y+h]],d,c);}};
 if(halo){rig(halo*2,'#fff');hull(halo*2,'#fff');}
 if(sails){const S=(P,k)=>{poly(g,P,'#fff');line(g,[...P,P[0]],3.5,'#000');
    // cloth seams
    for(let i=1;i<k;i++){const u=i/k,a=[P[0][0]+(P[1][0]-P[0][0])*u,P[0][1]+(P[1][1]-P[0][1])*u],b=[P[3][0]+(P[2][0]-P[3][0])*u,P[3][1]+(P[2][1]-P[3][1])*u];
     const m=.55+.2*Math.sin(i*7);line(g,[[a[0]+(b[0]-a[0])*(1-m),a[1]+(b[1]-a[1])*(1-m)],b],2.6,'#000');}};
  [[-374,62,-318,84],[-318,84,-255,104],[-255,104,-188,120],[-188,120,-104,112]].forEach(([y,w,y2,w2])=>S([[165-w,y+8],[165+w,y+2],[175+w2,y2-6],[172-w2,y2]],7));
  for(const x of[0,-165])S([[x-6,-258],[x-108,-330],[x-134,-108],[x-6,-98]],6);
  S([[172,-430],[176,-430],[410,-150],[250,-150]],5);}
 rig(0,'#000');hull(0,'#000');
 if(cuts){ // knife light along the planks
  const c='#fff';const seg=(x0,x1,f,w)=>{let x=x0,i=0;while(x<x1){const l=26+((i*37)%41);WC.drawStrokes(g,WC.cutAlong([[x,f(x)],[Math.min(x+l,x1),f(Math.min(x+l,x1))]],{w,kind:'k',seg:[200,300],seed:i+3}),{t:9});x+=l+6+((i*13)%9);i++;}};
  const sheer=x=>-60-(x>40?Math.pow((x-40)/272,1.6)*44:Math.pow((-x+40)/340,2)*16);
  seg(-280,296,x=>sheer(x)+13,4);seg(-272,282,x=>sheer(x)*.72+4,3);seg(-150,272,x=>sheer(x)*.42+2,2.4);seg(60,262,x=>sheer(x)*.12+4,2);
  line(g,[[-100,-138],[-100,-70]],3,c);line(g,[[-108,-130],[-78,-130]],3,c);
  for(const[x,h] of M)line(g,[[x-2,-80],[x-2,-h+6]],1.8,c);}
 if(o.lit!=null)for(const x of[-225,-196]){g.fillStyle='#fff';g.fillRect(x,-98,17,20);}
 if(o.lit!=null)for(const x of[-140,-60,20,100]){g.fillStyle='#fff';g.beginPath();g.arc(x,-28,8,0,TAU);g.fill();}
}
export function shipGlow(c,a){c.fillStyle=`rgba(0,0,0,${a})`;for(const x of[-225,-196])c.fillRect(x-1,-99,19,22);for(const x of[-140,-60,20,100]){c.beginPath();c.arc(x,-28,9,0,TAU);c.fill();}}

const blob=(g,P,c,d)=>{g.beginPath();const n=P.length;for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n],m=[(a[0]+b[0])/2,(a[1]+b[1])/2];if(!i){const z=P[n-1];g.moveTo((z[0]+a[0])/2,(z[1]+a[1])/2)}g.quadraticCurveTo(a[0],a[1],m[0],m[1])}g.closePath();g.fillStyle=c;g.fill();if(d){g.strokeStyle=c;g.lineWidth=d;g.lineJoin='round';g.stroke()}};
// polar figure in side view, facing right, feet at the origin, about 205 px tall
export function man(g,o){const {x,y,s=1,f=1,lean=0,a=[.6,.3],b=[-.5,.4],legs=[.18,-.2],tool,toolLen=120,toolA=0,halo=5}=o;
 g.save();g.translate(x,y);g.scale(s*f,s);
 const ca=Math.cos(lean),sa=Math.sin(lean),hip=[0,-88],R=([px,py])=>[hip[0]+px*ca-py*sa,hip[1]+px*sa+py*ca]; // body space: up = -y
 const sh=R([0,-66]),hd=R([7,-97]);
 const arm=p=>{const e=[sh[0]+Math.sin(p[0])*35,sh[1]+Math.cos(p[0])*35],q=p[0]+p[1];return[sh,e,[e[0]+Math.sin(q)*34,e[1]+Math.cos(q)*34]]};
 const A=arm(a),B=arm(b),leg=l=>{const kn=[Math.sin(l)*44+7,-46];return[hip,kn,[Math.sin(l)*84,-6]]};
 const d0=[Math.sin(toolA),Math.cos(toolA)],h=A[2],p0=[h[0]-d0[0]*toolLen*.35,h[1]-d0[1]*toolLen*.35],p1=[h[0]+d0[0]*toolLen*.65,h[1]+d0[1]*toolLen*.65],nn=[-d0[1],d0[0]];
 const coat=[[-15,-76],[2,-81],[17,-72],[22,-44],[19,-12],[27,22],[4,27],[-25,23],[-21,-10],[-23,-46]].map(R);
 const head=o.hat==='sou'?[[-13,-118],[2,-125],[15,-116],[26,-108],[17,-100],[17,-86],[4,-79],[-12,-82],[-30,-84],[-17,-104]]:[[-12,-116],[3,-122],[18,-113],[20,-98],[16,-83],[2,-76],[-15,-79],[-19,-98]];
 const all=(d,c)=>{const L=(P,w)=>line(g,P,w+d,c);
  L(B,15);g.fillStyle=c;g.beginPath();g.arc(B[2][0],B[2][1],9+d/2,0,TAU);g.fill();
  for(const l of legs){const q=leg(l);L([q[0],q[1]],22);L([q[1],q[2]],16);L([[q[2][0]-3,-5],[q[2][0]+17,-4]],12)}
  blob(g,coat,c,d);blob(g,head.map(R),c,d);
  if(tool){L([p0,p1],6);if(tool==='pick')L([[p1[0]+nn[0]*40-d0[0]*16,p1[1]+nn[1]*40-d0[1]*16],[p1[0]+nn[0]*18-d0[0]*2,p1[1]+nn[1]*18-d0[1]*2],[p1[0]-nn[0]*18-d0[0]*2,p1[1]-nn[1]*18-d0[1]*2],[p1[0]-nn[0]*40-d0[0]*16,p1[1]-nn[1]*40-d0[1]*16]],7)}};
 all(halo*2/s,'#fff');all(0,'#000');
 // near arm keeps its own knife line over the coat
 line(g,A,15+5/s*1.4,'#fff');line(g,A,15,'#000');g.fillStyle='#000';g.beginPath();g.arc(A[2][0],A[2][1],9,0,TAU);g.fill();
 blob(g,[[8,-108],[17,-107],[18,-98],[14,-88],[8,-90]].map(R),'#fff');line(g,[R([12,-101]),R([14,-100])],3,'#000');
 if(o.beard)blob(g,[[7,-96],[19,-95],[17,-80],[6,-80]].map(R),'#000');
 line(g,[R([-20,-12]),R([18,-13])],3,'#fff');
 for(let i=0;i<4;i++)line(g,[R([14-i*4,-60+i*2]),R([16-i*4,-22-i*7])],2.8-i*.4,'#fff');
 for(let i=0;i<3;i++)line(g,[R([18-i*5,-4]),R([21-i*6,17-i*4])],2.5,'#fff');
 {const q=leg(legs[0]);line(g,[[q[1][0]+4,q[1][1]+4],[q[2][0]+4,-16]],2.6,'#fff')}
 line(g,[[A[1][0]+3,A[1][1]-1],[(A[1][0]+A[2][0])/2+3,(A[1][1]+A[2][1])/2-2]],2.4,'#fff');
 g.restore();}
const DOG=[[121,-109],[104,-121],[90,-134],[86,-160],[70,-140],[50,-122],[28,-106],[-20,-101],[-60,-98],[-78,-104],[-90,-128],[-74,-148],[-52,-140],[-56,-158],[-84,-164],[-108,-136],[-98,-102],[-92,-74],[-84,-50],[-50,-50],[-10,-52],[34,-50],[62,-60],[72,-84],[84,-98],[106,-97]];
export function dog(g,x,y,s,f,o={}){g.save();g.translate(x,y);g.scale(s*f,s);const st=o.st||0,h=(o.howl||0);
 // the head tips up to howl
 const P=DOG.map(([a,b],i)=>{if((i<5||i>23)&&h){const u=-h*.55,X0=64,Y0=-104,dx=a-X0,dy=b-Y0;return[X0+dx*Math.cos(u)-dy*Math.sin(u),Y0+dx*Math.sin(u)+dy*Math.cos(u)]}return[a,b]});
 const legs=[[[-82,-66],[-92+st,-34],[-84+st,-3]],[[-66,-62],[-72-st,-32],[-64-st,-3]],[[40,-64],[36+st,-32],[38+st,-3]],[[56,-66],[58-st,-32],[58-st,-3]]];
 const D=(d,c)=>{for(const L of legs){line(g,[L[0],L[1]],19+d,c);line(g,[L[1],L[2],[L[2][0]+7,-3]],11+d,c)}g.beginPath();P.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.fillStyle=c;g.fill();g.strokeStyle=c;g.lineWidth=8+d;g.lineJoin='round';g.stroke()};
 D(10/s,'#fff');D(0,'#000');
 // husky mask, chest and coat
 for(let i=0;i<11;i++){const X=-78+i*12;line(g,[[X,-94+(i%2)*3],[X+9,-82+(i%3)*4]],3.4,'#fff')}
 for(let i=0;i<5;i++)line(g,[[40+i*6,-100+i*2],[46+i*5,-70+i*3]],3.4,'#fff');
 for(let i=0;i<6;i++)line(g,[[-60+i*17,-56],[-50+i*17,-52]],3,'#fff');
 const H=(a,b)=>{const u=-h*.55,dx=a-64,dy=b+104;return[64+dx*Math.cos(u)-dy*Math.sin(u),-104+dx*Math.sin(u)+dy*Math.cos(u)]};
 poly(g,[H(114,-104),H(100,-114),H(90,-110),H(84,-101),H(104,-99)],'#fff');line(g,[H(92,-123),H(97,-121)],5,'#fff');line(g,[H(83,-148),H(84,-140)],4,'#fff');
 if(h)line(g,[H(100,-106),H(116,-103)],4,'#000');
 for(const L of legs)line(g,[[L[1][0]+2,-24],[L[2][0]+2,-8]],3,'#fff');
 g.restore();}

// sitting husky, face on, feet at the origin, about 250 tall. howl 0..1 tips the muzzle up; tilt in radians
export function husky(g,x,y,s,o={}){const {tilt=0,howl=0,tongue=0,wag=0,mask=0}=o;g.save();g.translate(x,y);g.scale(s,s);
 const head=(d,c)=>{g.save();g.translate(0,-178);g.rotate(tilt);
  for(const e of[-1,1]){const E=[[e*20,-34],[e*44,-88],[e*56,-20]];poly(g,E,c);line(g,[...E,E[0]],6+d,c)}
  blob(g,[[-34,-44],[34,-44],[64,-18],[62,14],[40,34],[22,54],[-22,54],[-40,34],[-62,14],[-64,-18]],c,d);g.restore()};
 const body=(d,c)=>{blob(g,[[-34,-150],[34,-150],[54,-110],[60,-60],[78,-26],[66,2],[-66,2],[-78,-26],[-60,-60],[-54,-110]],c,d);for(const e of[-1,1])line(g,[[e*19,-90],[e*20,-4]],24+d,c);line(g,[[60,-14],[96,-26+wag*.4],[106,-58+wag]],20+d,c)};
 body(11/s,'#fff');head(11/s,'#fff');body(0,'#000');
 poly(g,[[-30,-128],[30,-128],[22,-84],[8,-58],[-8,-58],[-22,-84]],'#fff');for(let i=-2;i<3;i++)line(g,[[i*9,-120+(i&1)*6],[i*6,-84+Math.abs(i)*3]],3,'#000');
 line(g,[[0,-56],[0,-4]],3,'#fff');for(const e of[-1,1]){line(g,[[e*20,-34],[e*20,-10]],7,'#fff');for(let i=0;i<4;i++)line(g,[[e*(48+i*2),-104+i*20],[e*(38+i*2),-90+i*20]],3.4,'#fff')}
 head(5/s,'#fff');head(0,'#000');
 g.save();g.translate(0,-178);g.rotate(tilt);
 for(const e of[-1,1]){poly(g,[[e*30,-36],[e*43,-70],[e*49,-32]],'#fff');
  blob(g,[[e*10,-20],[e*30,-30],[e*48,-14],[e*50,10],[e*32,30],[e*16,20],[e*6,0]],'#fff');
  if(howl>.5)line(g,[[e*18,-8],[e*34,-11]],5,'#000');else{g.fillStyle='#000';g.beginPath();g.ellipse(e*27,-6,8,9,0,0,TAU);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(e*27+2,-9,2.6,0,TAU);g.fill()}
  line(g,[[e*15,-24],[e*36,-27]],5,'#000')}
 const u=howl*22;blob(g,[[-20,10-u],[20,10-u],[26,30-u*.4],[14,48],[-14,48],[-26,30-u*.4]],'#fff');blob(g,[[-13,12-u],[13,12-u],[8,26-u],[-8,26-u]],'#000');
 if(howl>.5){g.fillStyle='#000';g.beginPath();g.ellipse(0,27,10,14,0,0,TAU);g.fill()}else{line(g,[[0,24],[0,34]],3.4,'#000');line(g,[[-14,38],[0,34],[14,38]],3.4,'#000');if(tongue){blob(g,[[-8,37],[8,37],[8,58],[0,64],[-8,58]],'#fff',0);line(g,[[-8,38],[-8,56],[0,62],[8,56],[8,38]],3,'#000');line(g,[[0,42],[0,54]],2.4,'#000')}}
 g.restore();g.restore();}

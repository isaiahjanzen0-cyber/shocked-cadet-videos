// People, animals and props for any era. Facing right, feet at the origin. Everything has its own white knife halo.
// Colour: white in g + black in k. paint(g,k,f) does both; hide(k,f) lets something stand in front of a coloured thing.
import {WC,PW,PH,TAU,cl,lerp,ss,gray,poly,line,carve,sprite,mulberry} from './lib.js';
const B='#000',W='#fff';
export const blob=(g,P,c,d,dc)=>{g.beginPath();const n=P.length;for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n],m=[(a[0]+b[0])/2,(a[1]+b[1])/2];if(!i){const z=P[n-1];g.moveTo((z[0]+a[0])/2,(z[1]+a[1])/2)}g.quadraticCurveTo(a[0],a[1],m[0],m[1])}g.closePath();if(d){g.strokeStyle=dc||c;g.lineWidth=d;g.lineJoin='round';g.stroke()}if(c){g.fillStyle=c;g.fill()}};
export const disc=(g,x,y,r,c,ry)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,ry||r,0,0,TAU);g.fill()};
export const ring=(g,x,y,r,w,c)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(x,y,r,0,TAU);g.stroke()};
export const both=(g,k,f)=>{f(g,W);if(k)f(k,B)};
export const hide=(k,f)=>{if(!k)return;k.save();k.globalCompositeOperation='destination-out';f(k,B);k.restore()};
export const at=(g,k,x,y,s,r,f)=>{for(const G of[g,k])if(G){G.save();G.translate(x,y);G.rotate(r||0);Array.isArray(s)?G.scale(...s):G.scale(s,s)}f(g,k);g.restore();if(k)k.restore()};
export const text=(g,s,x,y,px,c=B,font='Anton',al='center')=>{g.font=`400 ${px}px "${font}"`;g.textAlign=al;g.textBaseline='alphabetic';g.fillStyle=c;g.fillText(s,x,y)};
// a limb: halo, black, and (for skin or pale cloth) a white core
export const limb=(g,P,w,white,h=5)=>{line(g,P,w+h*2,W);line(g,P,w,B);if(white)line(g,P,w-7,W)};
export const run=(ph,amp=1)=>{const L=p=>[Math.sin(p)*.95*amp,.25+1.35*amp*Math.max(0,Math.cos(p))];return{legs:[L(ph),L(ph+Math.PI)],a:[-Math.sin(ph)*.95*amp-.15,1.45],b:[Math.sin(ph)*.95*amp-.15,1.45],bob:-Math.abs(Math.cos(ph))*9*amp}};
export const walk=ph=>{const L=p=>[Math.sin(p)*.42,.08+.5*Math.max(0,Math.cos(p))];return{legs:[L(ph),L(ph+Math.PI)],a:[-Math.sin(ph)*.4,.25],b:[Math.sin(ph)*.4,.25],bob:-Math.abs(Math.cos(ph))*3}};
export const hats={
 none:(g,c,d)=>{},
 mob:(g,c,d)=>{blob(g,[[-25,30],[-36,22],[-40,-8],[-30,-42],[0,-56],[30,-42],[40,-8],[36,22],[25,30],[23,4],[17,-14],[0,-20],[-17,-14],[-23,4]],c,d)},
 cap:(g,c,d)=>{blob(g,[[-28,-12],[-26,-30],[-4,-40],[20,-32],[24,-18],[0,-16]],c,d);line(g,[[18,-19],[40,-15]],6+d,c)},
 bowler:(g,c,d)=>{blob(g,[[-24,-16],[-24,-46],[0,-56],[24,-46],[24,-16]],c,d);line(g,[[-36,-18],[36,-18]],8+d,c)},
 top:(g,c,d)=>{poly(g,[[-22,-18],[-25,-76],[25,-76],[22,-18]],c);if(d)line(g,[[-22,-18],[-25,-76],[25,-76],[22,-18]],d,c);line(g,[[-38,-18],[38,-18]],8+d,c)},
 straw:(g,c,d)=>{poly(g,[[-22,-18],[-20,-42],[20,-42],[22,-18]],c);if(d)line(g,[[-22,-18],[-20,-42],[20,-42],[22,-18]],d,c);line(g,[[-52,-14],[52,-16]],8+d,c)},
 beret:(g,c,d)=>{blob(g,[[-34,-20],[-30,-38],[0,-44],[28,-34],[26,-20],[0,-17]],c,d);line(g,[[-4,-42],[-2,-50]],5+d,c)},
 chef:(g,c,d)=>{blob(g,[[-22,-14],[-22,-34],[-42,-52],[-28,-80],[0,-78],[28,-82],[42,-54],[22,-34],[22,-14]],c,d)},
 bonnet:(g,c,d)=>{blob(g,[[-10,30],[-34,18],[-42,-14],[-26,-42],[4,-46],[24,-34],[14,-22],[-2,-8]],c,d)}};
// o: x,y,s,f(1 right,-1 left),lean,headA; legs [[thigh,knee],[thigh,knee]], a (near arm) / b (far arm) [shoulder,elbow];
// dress: 'coat' | 'shirt' (white) | 'run' (black vest, bare legs) | 'gown'; hat, white (white hat), stache, beard, num, numK, noLegs, hold(g,k) drawn at the near hand
export function person(g,k,o){const {x,y,s=1,f=1,lean=0,headA=0,legs=[[.12,.05],[-.14,.05]],a=[.15,.2],b=[-.15,.2],dress='coat',hat='cap',bob=0}=o;
 at(g,k,x,y+bob*s,[s*f,s],0,(g,k)=>{
 const hip=o.noLegs?[0,-60]:[0,-104],R=([px,py])=>[hip[0]+px*Math.cos(lean)-py*Math.sin(lean),hip[1]+px*Math.sin(lean)+py*Math.cos(lean)],sh=R([1,-70]),nk=R([4,-84]),hd=R([8,-112]);
 const bare=dress==='run'||o.bare,wSl=dress==='shirt'||dress==='run'||o.sleeve;
 const J=(p,q,l1,l2,dir)=>{const e=[p[0]+Math.sin(q[0])*l1,p[1]+Math.cos(q[0])*l1],r=q[0]+dir*q[1];return[p,e,[e[0]+Math.sin(r)*l2,e[1]+Math.cos(r)*l2],r]};
 const leg=q=>{const L=J(hip,q,52,50,-1),an=L[2],r=L[3],toe=[an[0]+Math.cos(r)*20,an[1]-Math.sin(r)*20];
  if(bare){limb(g,[L[0],L[1],an],19,1);const m=[lerp(hip[0],L[1][0],.62),lerp(hip[1],L[1][1],.62)];line(g,[hip,m],34,W);line(g,[hip,m],27,B)}else limb(g,[L[0],L[1],an],22,o.paleLegs);
  line(g,[an,toe],24,W);line(g,[an,toe],15,B);if(!bare&&!o.paleLegs)line(g,[[L[1][0]+5,L[1][1]+6],[an[0]+5,an[1]-8]],2.6,W)};
 const arm=q=>{const A=J(sh,q,38,36,1);limb(g,[A[0],A[1],A[2]],17,wSl);disc(g,A[2][0],A[2][1],12,W);disc(g,A[2][0],A[2][1],10,B);disc(g,A[2][0],A[2][1],6.5,W);return A};
 const Ab=arm(b);if(o.holdB)at(g,k,Ab[2][0],Ab[2][1],1,0,o.holdB);
 if(dress==='gown'){const P=[[-16,-72],[16,-72],[17,-30],[44,100],[-48,100],[-19,-30]].map(R);blob(g,P,B,16,W);blob(g,P,B);for(let i=0;i<6;i++)line(g,[R([-24+i*10,30+i%2*14]),R([-36+i*15,92])],3,W);if(o.apron){const Q=[[4,-28],[18,-26],[36,78],[4,84]].map(R);blob(g,Q,W);for(let i=0;i<3;i++)line(g,[R([12+i*6,0]),R([14+i*8,66])],2.4,B)}}
 else if(!o.noLegs){leg(legs[1]);leg(legs[0])}
 const T=(dress==='coat'?[[-15,-80],[4,-86],[19,-76],[24,-44],[21,-12],[25,18],[2,24],[-24,18],[-21,-12],[-24,-46]]:[[-14,-80],[4,-85],[18,-76],[23,-44],[18,4],[-17,4],[-23,-46]]).map(R);
 if(dress!=='gown'){blob(g,T,W,12);blob(g,T,B,dress==='shirt'?5:0);if(dress==='shirt'){blob(g,T,W);for(let i=0;i<4;i++)line(g,[R([-14+i*3,-58+i*13]),R([-3+i*3,-54+i*13])],2.6,B);line(g,[R([-18,3]),R([18,3])],6,B)}
  else if(dress==='coat'){for(let i=0;i<4;i++)line(g,[R([15-i*4,-62+i*3]),R([17-i*4,-20-i*7])],2.6,W);line(g,[R([12,-8]),R([14,14])],2.6,W)}
  else line(g,[R([-17,-2]),R([17,-2])],3,W)}
 if(o.num!=null){const c=R([2,-42]);at(g,o.numK?k:null,c[0],c[1],[f,1],lean*f,(g,k)=>{both(g,k,(G,c)=>{G.fillStyle=c;G.fillRect(-15,-15,30,30)});text(g,String(o.num),0,11,28);})}
 // head
 line(g,[sh,nk],24,W);line(g,[R([2,-74]),nk],17,B);line(g,[R([2,-74]),nk],10,W);
 at(g,k,hd[0],hd[1],1.12,lean*.6+headA,(g,k)=>{const F=[[-20,-22],[2,-30],[22,-22],[25,-7],[36,5],[25,9],[25,17],[17,28],[0,29],[-14,18],[-23,4]];
  const H=hats[hat];blob(g,F,W,13);if(H)H(g,W,9);if(k)hide(k,G=>{blob(G,F,B,8);if(H)H(G,B,4)});
  blob(g,F,W,7,B);blob(g,[[-27,-18],[-8,-33],[21,-26],[22,-17],[4,-14],[-3,0],[-9,16],[-21,14],[-28,0]],B);disc(g,-3,2,5,W);disc(g,-3,2,2,B);
  if(o.sleep)line(g,[[11,-2],[20,-1]],3.5,B);else if(o.dizzy){line(g,[[11,-8],[20,1]],3.5,B);line(g,[[20,-8],[11,1]],3.5,B)}else{line(g,[[16,-7],[16,-1]],5,B);line(g,[[9,-15],[21,-14+(o.brow||0)]],3.4,B)}
  if(o.open)disc(g,19,17,5,B);else line(g,[[14,17],[23,16]],3,B);if(o.stache)blob(g,[[8,17],[18,8],[31,12],[30,18],[20,15]],B);
  if(o.beard)blob(g,[[-12,8],[-2,12],[12,14],[26,13],[25,26],[12,42],[-6,32]],B);
  if(H&&hat!=='none'){H(g,B,o.white?7:0);if(o.white)H(g,W,0);else line(g,hat==='bonnet'?[[-30,-14],[-20,-32]]:[[-17,hat==='top'?-30:-25],[-14,hat==='cap'||hat==='beret'?-32:-38]],3,W);if(hat==='chef')for(const X of[-10,2,14])line(g,[[X,-20],[X,-32]],2.6,B)}});
 const A=arm(a);if(o.hold)at(g,k,A[2][0],A[2][1],1,0,o.hold);
 });}
// big face, front on, about 420 tall at s=1, centre of the head at the origin. A type, never a likeness.
export function face(g,k,o){const {x,y,s=1,look=0,tilt=0,mouth='flat',brow=0,hat,hair=1,blink}=o;
 at(g,k,x,y,s,tilt,(g,k)=>{
 const bust=[[-210,330],[-190,215],[-70,170],[70,170],[190,215],[210,330],[230,700],[-230,700]];blob(g,bust,W,22);blob(g,bust,B);
 if(o.dress==='run'){both(g,k,(G,c)=>{G.fillStyle=c;G.fillRect(-85,265,170,150)});text(g,String(o.num),0,392,140)}else{poly(g,[[-62,165],[62,165],[0,300]],W);poly(g,[[-16,196],[16,196],[10,280],[-10,280]],B);for(const e of[-1,1]){line(g,[[e*66,172],[e*8,330]],7,W);for(let i=0;i<5;i++)line(g,[[e*(110+i*18),225+i*6],[e*(100+i*22),330+i*18]],6,W)}}
 poly(g,[[-48,100],[48,100],[56,196],[0,232],[-56,196]],W);line(g,[[-50,120],[-58,196],[0,232],[58,196],[50,120]],7,B);for(let i=0;i<6;i++)line(g,[[-40+i*4,150+i*9],[30-i*3,146+i*11]],5,B);
 const F=[[-108,-120],[0,-160],[108,-120],[122,-10],[100,90],[44,160],[-44,160],[-100,90],[-122,-10]];
 for(const e of[-1,1]){disc(g,e*122,4,27,B,40);disc(g,e*122,4,19,W,31);line(g,[[e*126,-10],[e*118,14]],5,B)}
 blob(g,F,W,26);blob(g,F,W,11,B);
 for(let i=0;i<11;i++){const Y=-62+i*17;line(g,[[-104+Math.abs(i-4)*3,Y],[-68-i%3*8+Math.max(0,i-6)*7,Y+9]],5,B)} // shade side
 if(hair){blob(g,[[-124,-6],[-128,-110],[-60,-182],[60,-182],[128,-110],[124,-6],[104,-56],[70,-104],[-20,-118],[-90,-86],[-106,-50]],B);for(let i=0;i<6;i++)line(g,[[-60+i*24,-160+Math.abs(i-2)*3],[-74+i*30,-128+Math.abs(i-2)*3]],5,W)}
 for(const e of[-1,1]){const X=e*46;if(blink)line(g,[[X-22,-14],[X+22,-14]],8,B);else{blob(g,[[X-32,-14],[X,-40],[X+32,-14],[X,8]],W,7,B);disc(g,X+look*11,-15,12.5,B);disc(g,X+look*11+4,-19,3.5,W);line(g,[[X-28,-19],[X,-32],[X+28,-19]],8,B)}
  line(g,[[X-e*30,-54+brow*13],[X+e*32,-62-brow*6]],14,B)}
 line(g,[[6,-8],[22,48],[-6,58]],7,B);line(g,[[-18,54],[-12,60]],6,B);
 if(o.stache)for(const e of[-1,1])blob(g,[[0,72],[e*30,64],[e*70,92],[e*92,76],[e*76,112],[e*34,104],[0,92]],B);
 if(o.beard)blob(g,[[-114,20],[-88,60],[-50,76],[0,70],[50,76],[88,60],[114,20],[100,120],[50,200],[-50,200],[-100,120]],B);
 const m=o.stache?116:102;if(mouth==='o'){disc(g,0,m+6,20,B,24)}else if(mouth==='grin'){blob(g,[[-50,m-8],[0,m+6],[50,m-8],[30,m+26],[-30,m+26]],W,7,B);line(g,[[-38,m+9],[38,m+9]],4,B)}else if(mouth==='sad')line(g,[[-30,m+10],[0,m],[30,m+10]],8,B);else if(mouth==='smirk')line(g,[[-30,m+4],[10,m+6],[36,m-8]],8,B);else line(g,[[-30,m+2],[30,m+2]],8,B);
 if(hat){at(g,null,0,-84,4.2,0,g=>{hats[hat](g,W,5);hats[hat](g,B,o.white?3:0);if(o.white)hats[hat](g,W,0)})}
 });}
// rows of faces. t bounces them; open = cheering share
export function crowd(g,t,o={}){const {y0=300,rows=5,h=92,seed=4,cheer=0,w=PW,women=.3}=o,r=mulberry(seed);
 for(let j=0;j<rows;j++){const S=.8+j*.11,n=Math.ceil(w/(76*S))+1;for(let i=0;i<n;i++){const X=i*76*S+(j%2)*38*S-20+(r()-.5)*14,p=r()*9,q=r(),c=r()<cheer,Y=y0+j*h+(r()-.5)*12-(c?Math.abs(Math.sin(t*7+p))*20:Math.sin(t*1.5+p)*2);
  g.save();g.translate(X,Y);g.scale(S,S);blob(g,[[-44,120],[-38,44],[0,28],[38,44],[44,120]],B,8,W);blob(g,[[-44,130],[-38,44],[0,28],[38,44],[44,130]],B);
  if(c)for(const e of q<.5?[-1,1]:[1]){line(g,[[e*34,58],[e*46,-8],[e*38,-58]],24,W);line(g,[[e*34,58],[e*46,-8],[e*38,-54]],15,B);disc(g,e*38,-58,8,W)}else line(g,[[-10,48],[0,74],[10,48]],4,W);
  disc(g,0,0,32,W,36);disc(g,0,0,27,B,32);disc(g,0,1,23,W,28);disc(g,-9,-3,3.4,B);disc(g,9,-3,3.4,B);if(c)disc(g,0,13,6,B,8);else line(g,[[-6,14],[6,14]],3,B);
  if(q<women){blob(g,[[-34,-8],[-38,-30],[0,-52],[38,-30],[34,-8],[0,-18]],W,6);blob(g,[[-34,-8],[-38,-30],[0,-52],[38,-30],[34,-8],[0,-18]],B);line(g,[[-14,-32],[8,-36]],3,W)}else{const H=['bowler','straw','cap','bowler'][Math.floor(r()*4)];g.translate(0,2);hats[H](g,W,8);hats[H](g,B,0);if(H==='straw'){hats[H](g,B,3);line(g,[[-20,-24],[20,-24]],4,W)}}
  g.restore()}}}
// dust or smoke: puffs of white with a cut underneath
const LOBE=[[0,0,.74],[-.62,.16,.46],[.6,.2,.5],[-.28,-.42,.5],[.36,-.36,.46]];
export function puff(g,x,y,r){for(const[a,b,q]of LOBE)disc(g,x+a*r,y+b*r,q*r+4,B);for(const[a,b,q]of LOBE)disc(g,x+a*r,y+b*r,q*r,W);g.strokeStyle=B;g.lineWidth=Math.max(2,r*.08);g.lineCap='round';for(let i=0;i<3;i++){g.beginPath();g.arc(x,y,r*(.72-i*.2),.4+i*.15,1.7-i*.1);g.stroke()}}
export function dust(g,x,y,t,o={}){const {n=9,s=1,dir=-1,life=.9}=o;const L=[];for(let i=0;i<n;i++){const p=((t/life+i/n)%1+1)%1,z=Math.floor(t/life+i/n),h=((i*73+z*37)%100)/100;L.push([p,h])}L.sort((a,b)=>b[0]-a[0]);for(const[p,h]of L)puff(g,x+dir*p*(150+h*130)*s,y-(p*70*h+10)*s,(10+38*Math.sin(Math.min(1,p*1.25)*Math.PI*.8))*s)}
// early motor car, wheels on the origin line. ph turns the wheels; seats(g,k) draws who is in it. body prints in colour
export function car(g,k,x,y,s,ph,seats,o={}){at(g,k,x,y,s,o.r||0,(g,k)=>{
 const wh=X=>{disc(g,X,-62,70,W);disc(g,X,-62,63,B);disc(g,X,-62,49,W);for(let i=0;i<10;i++){const a=ph+i*TAU/10;line(g,[[X,-62],[X+Math.cos(a)*50,-62+Math.sin(a)*50]],6,B)}disc(g,X,-62,14,B);disc(g,X,-62,5,W);g.strokeStyle=W;g.lineWidth=3;g.beginPath();g.arc(X,-62,56,-2.6,-1.5);g.stroke()};
 if(seats)seats(g,k);
 const body=[[-222,-104],[-214,-214],[-190,-226],[-176,-150],[-30,-146],[-10,-196],[34,-196],[46,-150],[196,-146],[226,-126],[226,-86],[-214,-84]];
 poly(g,body,W);line(g,[...body,body[0]],22,W);hide(k,G=>poly(G,body,B));both(g,k,(G,c)=>poly(G,body,c));line(g,[...body,body[0]],8,B);
 for(let i=0;i<9;i++)line(g,[[-200+i*46,-98],[-176+i*46,-98]],4,B);line(g,[[-170,-132],[30,-128]],4,B);line(g,[[60,-128],[206,-122]],4,B);for(let i=0;i<5;i++)line(g,[[96+i*20,-138],[98+i*20,-108]],5,B);for(let i=0;i<4;i++)line(g,[[-208+i*3,-200+i*24],[-190+i*2,-196+i*24]],4,B);
 line(g,[[-2,-170],[-34,-206]],16,W);line(g,[[-2,-170],[-34,-206]],7,B);line(g,[[-52,-190],[-20,-222]],18,W);line(g,[[-52,-190],[-20,-222]],10,B);
 disc(g,214,-160,24,W);disc(g,214,-160,19,B);disc(g,220,-160,10,W);
 wh(-140);wh(140);for(const X of[-140,140]){g.strokeStyle=W;g.lineWidth=18;g.beginPath();g.arc(X,-62,80,-2.9,-.25);g.stroke();g.strokeStyle=B;g.lineWidth=10;g.stroke()}});}
// a running or standing hound
export function hound(g,k,x,y,s,f,ph,o={}){at(g,k,x,y,[s*f,s],0,(g,k)=>{const st=o.stand,R=st?0:1,yy=-Math.abs(Math.sin(ph))*12*R,sq=Math.sin(ph)*R;g.translate(0,yy);if(k)k.translate(0,yy);g.rotate(sq*.07);
 const L=(X,Y,a,b)=>{const e=[X+Math.sin(a)*36,Y+Math.cos(a)*36],q=[e[0]+Math.sin(a+b)*36,e[1]+Math.cos(a+b)*36];return[[X,Y],e,q,[q[0]+10,q[1]+1]]};
 const legs=st?[L(-56,-74,-.15,.3),L(-44,-74,.05,.05),L(46,-74,.05,0),L(60,-74,.12,-.05)]:[L(-58,-74,sq*1.1-.1,.55),L(-46,-74,sq*1.0+.2,.5),L(50,-74,-sq*1.1+.1,-.4),L(62,-74,-sq*1.0-.2,-.4)];
 const bodyP=[[-78,-96],[-40,-116],[20,-114],[66,-122],[84,-96],[70,-64],[30,-62],[-30,-74],[-66,-62],[-84,-76]];
 const headP=[[56,-106],[62,-150],[88,-172],[112,-160],[122,-142],[152,-138],[158,-122],[124,-114],[98,-102],[78,-86]],jaw=[[96,-112],[144,-98+(o.bite||0)*5],[138,-86+(o.bite||0)*5],[96,-92]],ear=[[92,-164],[70,-178],[38,-158],[34,-120],[52,-112],[68,-134]];
 const D=(d,c)=>{for(const l of legs){line(g,l.slice(0,2),18+d,c);line(g,l.slice(1),10+d,c)}line(g,[[-76,-92],[-112,-118+sq*14],[-140,-146+sq*24]],9+d,c);blob(g,bodyP,c,d);blob(g,headP,c,d);blob(g,jaw,c,d);blob(g,ear,c,d)};
 D(11,W);D(0,B);both(g,k,(G,c)=>line(G,[[108,-107],[136,-99+(o.bite||0)*2]],9,c));
 for(const X of[132,141,150])poly(g,[[X-4,-121],[X+4,-121],[X,-109]],W);disc(g,104,-146,7,W);disc(g,106,-146,3,B);blob(g,ear,null,4,W);disc(g,152,-134,3,W);
 for(let i=0;i<8;i++)line(g,[[-62+i*16,-104-(i%2)*3],[-54+i*16,-92]],3.4,W);for(let i=0;i<4;i++)line(g,[[66-i*8,-84],[60-i*8,-72]],3.4,W)});}
// ---- skies and grounds for carve()
export function sky(g,x,y,h,o={}){g.fillStyle=gray(o.base??.1);g.fillRect(0,0,o.w||PW,h);const gr=g.createRadialGradient(x,y,20,x,y,o.R??900);gr.addColorStop(0,gray(o.hi??1));gr.addColorStop(.35,gray(o.mid??.75));gr.addColorStop(1,gray(o.lo??.1));g.fillStyle=gr;g.fillRect(0,0,o.w||PW,h)}
export function ground(g,y,r,o={}){const w=o.w||PW;g.fillStyle=gray(o.v??.3);g.fillRect(0,y,w,PH-y);for(let i=0;i<(o.n??90)*w/PW;i++){const u=Math.pow(r(),1.3);g.fillStyle=gray(r()<.5?(o.hi??.8):.03);g.beginPath();g.ellipse(r()*w,y+8+u*(PH-y),20+u*110,2+u*8,0,0,TAU);g.fill()}}
export function hills(g,y,r,o={}){const w=o.w||PW;for(let j=0;j<3;j++){g.fillStyle=gray([.7,.42,.18][j]);g.beginPath();g.moveTo(0,y+4);for(let X=0;X<=w;X+=20)g.lineTo(X,y-(110-j*36)*(.55+.45*Math.sin(X*.006*(1+j*.3)+j*2+(o.p||0))));g.lineTo(w,y+4);g.fill()}}
export function tree(g,x,y,s,r,o={}){const c=[];for(let i=0;i<16;i++){const a=r()*TAU,q=Math.sqrt(r())*120;c.push([x+Math.cos(a)*q*1.25*s,y-300*s+Math.sin(a)*q*s,(52+r()*34)*s])}const tr=[[x-24*s,y],[x-12*s,y-90*s],[x-20*s,y-230*s],[x+20*s,y-230*s],[x+14*s,y-90*s],[x+30*s,y]];for(const q of c)disc(g,q[0],q[1],q[2]+8*s,W);poly(g,tr,W);line(g,[...tr,tr[0]],14*s,W);poly(g,tr,B);for(let i=0;i<4;i++)line(g,[[x-8*s+i*6*s,y-20*s],[x-6*s+i*4*s,y-(110+i*18)*s]],3,W);for(const q of c)disc(g,...q,B);for(let i=0;i<70;i++){const a=r()*TAU,q=Math.sqrt(r())*150*s,X=x+Math.cos(a)*q*1.2,Y=y-310*s+Math.sin(a)*q*.95;line(g,[[X,Y],[X+16*s,Y-8*s],[X+26*s,Y+3*s]],4*s,W)}}
export const Z=(g,x,y,t)=>{for(let i=0;i<3;i++){const p=((t*.55+i/3)%1+1)%1,q=26+p*60,X=x+p*120+Math.sin(p*7)*14,Y=y-p*230;const P=[[X,Y-q],[X+q*.8,Y-q],[X,Y],[X+q*.8,Y]];line(g,P,24,W);line(g,P,11,B)}};

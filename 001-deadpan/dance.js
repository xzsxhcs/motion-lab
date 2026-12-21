'use strict';
const {createCanvas, Path2D}=require('@napi-rs/canvas'),fs=require('fs')
const {sin,cos,sqrt,atan2,PI,abs,min,max,hypot,pow,floor,exp}=Math, T=2*PI, r=PI/180
const clamp=(x,a=0,b=1)=>min(b,max(a,x)), lerp=(a,b,u)=>a+(b-a)*u
const easy=u=>clamp(u)**2*(3-2*clamp(u)), ease=(x,a,b)=>easy((x-a)/(b-a))
const cosin=u=>.5-.5*cos(PI*clamp(u)),pulse=(u,x,w)=>exp(-(((u-x)/w)**2))
const add=([x,y],[a,b])=>[x+a,y+b], sub=([x,y],[a,b])=>[x-a,y-b],mul=([x,y],v)=>[x*v,y*v],len=([x,y])=>hypot(x,y),unit=a=>mul(a,1/(len(a)||1)),perp=([x,y])=>[-y,x],bet=(a,b,t=.5)=>add(a,mul(sub(b,a),t)),at=(rad,t)=>[rad*cos(t),rad*sin(t)],rot=([x,y],t)=>[x*cos(t)-y*sin(t),x*sin(t)+y*cos(t)],arg=([x,y])=>atan2(y,x)
function track(x,k,mode=0){if(x<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++){if(x<=k[i][0]){let u=(x-k[i-1][0])/(k[i][0]-k[i-1][0]);return lerp(k[i-1][1],k[i][1],mode?u:easy(u))}}return k[k.length-1][1]}
const ink='#17182b',rubber='#202038',paper='#fff9e7',satin='#e0e0d4',scarlet='#fc452b',shade='#d92b2c',sun='#ffbc24', carmine='#c62630'
const W=1600,H=900,Y=779
let g,canvas,bg,k=1
function init(w=1920,scheme=0){
 k=w/W;canvas=createCanvas(w,Math.round(k*H));g=canvas.getContext('2d')
 bg=createCanvas(canvas.width,canvas.height);let b=bg.getContext('2d'),w0=bg.width,h0=bg.height
 const colors=[['#abe5db','#81d5ce','#5dbeC1'],['#ffe49a','#ffce64','#ffbb46'],['#ffecc2','#fbe1b6','#f7d9ad'],['#c3e6fb','#92d1f7','#74b6ec']][scheme]
 let grd=b.createRadialGradient(w0*.52,h0*.51,0,w0*.51,h0*.45,w0*.69)
 grd.addColorStop(0,colors[0]);grd.addColorStop(.67,colors[1]);grd.addColorStop(1,colors[2])
 b.fillStyle=grd;b.fillRect(0,0,w0,h0)
 let pix=b.getImageData(0,0,w0,h0),d=pix.data
 let seed=17913;function noise(){seed=seed*16807%2147483647;return seed/2147483647}
 for(let i=0;i<d.length;i+=4){let v=Math.round((noise()+noise()-1)*6);for(let j=i;j<i+3;j++)d[j]+=v}
 b.putImageData(pix,0,0)
}
function tx(x,y,a=0,sx=1,sy=sx){g.save();g.translate(x,y);if(a)g.rotate(a);g.scale(sx,sy)}
function end(){g.restore()}
function paint(fill,stroke,lw=7,path=null){
 if(fill){g.fillStyle=fill; path?g.fill(path):g.fill()}
 if(stroke){g.lineWidth=lw;g.strokeStyle=stroke;path?g.stroke(path):g.stroke()}
}
const pathCache={}
function P(d,c=null,s=null,w=7){let p=pathCache[d]||(pathCache[d]=new Path2D(d));paint(c,s,w,p)}
function path(v,c=null,s=null,w=7,closed=false){
 g.beginPath();g.moveTo(...v[0]);for(let i=1;i<v.length;i++){
  let z=v[i];if(z.length===2)g.lineTo(...z);else if(z.length===4)g.quadraticCurveTo(...z);else g.bezierCurveTo(...z)
 }if(closed)g.closePath();paint(c,s,w)
}
function ellipse(x,y,rx,ry,c,s=null,w=7,a=0){
 g.beginPath();g.ellipse(x,y,abs(rx),abs(ry),a,0,T);paint(c,s,w)
}
function line(a,b,c=ink,w=5){g.beginPath();g.moveTo(...a);g.lineTo(...b);paint(null,c,w)}
function head(p,L){
 const {C,tilt,fac,spin}=L
 const sc=p.headsize, hy=p.hy,hx=1/sqrt(hy), yaw=L.yaw
 tx(...C,tilt,hx*sc,hy*sc)
 const flick=p.tuft
 // Two ink curls that drag behind the head.
 tx(1,98,-.12+flick)
 P('M -5 -4 C -3 14 -9 39 -32 38 C -28 49 3 46 3 1 Z',ink,ink,3)
 P('M -1 -3 C -2 8 5 31 28 27 C 20 39 -4 33 -7 0 Z',ink,ink,3)
 end()
 ellipse(0,0,107,105,paper,ink,8)
 if(fac>0){
  let ey=1-.9*p.blink
  tx(yaw*79+fac*p.look,2+p.gaze,0,fac,1)
  for(let s of [-1,1])ellipse(s*33,7,7.7,13.2*ey,ink)
  line([-14,-24],[14,-24],ink,6)
  end()
 }
 end()
}
function shoe(){
 // retro canvas sneaker, cream bumper and sole
 P('M -38 -16 Q -40 8 -31 20 Q -25 26 -13 21 Q 6 13 23 21 Q 27 24 35 11 Q 46 8 59 8 C 83 8 95 -5 94 -24 L 79 -37 L -36 -37 Z',scarlet,ink,7)
 P('M 41 -29 C 39 -6 48 8 63 8 C 82 8 94 -7 94 -25 L 79 -35 Z',paper,ink,5.5)
 P('M -38 -24 Q -13 -30 29 -29 Q 69 -30 94 -21 Q 101 -31 95 -41 Q 91 -50 48 -50 L -32 -50 Q -44 -49 -42 -35 Q -42 -27 -38 -24 Z',paper,ink,7)
 P('M -39 -37 Q 16 -42 58 -39 Q 87 -37 97 -34',null,ink,3.8)
 line([18,10],[8,-2],paper,6.5);line([32,6],[22,-6],paper,6.5)
}
function glove(style){
 // local positive X follows wrist towards fingers. Thumb faces positive Y.
 if(style===2){ // one extended finger
  P('M -4 19 Q 9 41 34 41 Q 50 40 54 26 L 103 26 C 129 26 126 1 106 0 L 64 -1 C 76 -13 64 -23 57 -23 C 60 -42 44 -44 28 -39 Q 6 -35 -6 -19 Z',paper,ink,7)
  P('M 36 -17 Q 60 -25 55 -6 M 35 -2 Q 67 -10 63 2 M 12 14 C 23 34 53 33 50 15 Q 49 7 31 7',null,ink,4.8)
 }else if(style===1){ // open jazz hand
  P('M -5 19 C 10 27 16 55 35 55 Q 50 52 41 29 L 73 41 C 93 48 99 24 83 18 L 64 10 L 91 11 C 113 10 111 -15 92 -15 L 63 -15 L 78 -24 C 97 -38 77 -56 61 -46 L 42 -36 Q 21 -31 -6 -20 Z',paper,ink,7)
  P('M 21 15 Q 35 17 38 3',null,ink,4.4)
 }else if(style===3){ // bendy paddle
  P('M -4 18 Q 19 39 43 34 C 73 31 108 10 97 -10 Q 92 -17 86 -17 C 84 -29 73 -31 63 -28 Q 52 -38 35 -32 L -5 -19 Z',paper,ink,7)
  P('M 86 -17 Q 78 -10 63 -6 M 65 -29 Q 59 -20 47 -18',null,ink,4.5)
 }else{ // closed
  P('M -4 19 Q 5 35 26 38 Q 51 44 58 29 C 77 27 80 11 74 4 Q 84 -14 68 -21 C 62 -41 41 -42 25 -36 Q 2 -33 -4 -19 Z',paper,ink,7)
  P('M 15 20 C 29 34 57 31 55 12 Q 54 1 32 5 M 57 -13 Q 43 -13 43 3 M 56 -13 Q 68 -11 73 5 M 34 -13 Q 48 -28 65 -21',null,ink,5)
 }
 P('M -13 26 Q -23 15 -20 -15 Q -19 -27 -11 -28 L 5 -28 Q 13 -27 10 -20 Q 5 0 10 21 Q 11 28 2 28 Z',paper,ink,6)
}
function trunk(p,L){
 let {S,B,spread,front}=L
 const mid=bet(S,B),h=len(sub(S,B)),ang=arg(sub(S,B))-PI/2
 tx(...B,ang,(.78+.22*spread)*p.wide*(147/h)**.28,h/147)
 // shorts
 P('M -87 23 C -93 -32 -57 -52 2 -52 C 65 -52 98 -27 86 31 Z',rubber,ink,7.5)
 // t-shirt
 P('M -87 5 C -101 16 -69 37 -75 105 Q -82 148 -40 157 Q 0 166 43 156 Q 83 149 76 100 C 73 40 98 22 88 8 C 76 -6 -66 -10 -87 5 Z',scarlet,ink,8)
 P('M -82 9 Q -2 -3 83 11 L 78 23 Q 2 10 -82 22 Z',shade)
 P('M -73 90 Q 0 77 73 90 L 73 66 Q 0 53 -73 66 Z',sun)
 P('M -73 60 Q 0 47 73 60 L 74 53 Q 0 40 -74 53 Z',paper)
 // ribbed collar
 P('M -43 153 Q 0 136 43 153 L 36 166 L -37 166 Z',shade,ink,6)
 end()
}
function hose(curve,width,arm=false){
 function trace(w,c){
  g.lineWidth=w;g.strokeStyle=c;g.beginPath();g.moveTo(...curve[0])
  for(let i=1;i<curve.length;i++) {
   let pt=curve[i];if(pt.length===4)g.quadraticCurveTo(...pt);else if(pt.length===6)g.bezierCurveTo(...pt);else g.lineTo(...pt)
  }g.stroke()
 }
 trace(width,ink);trace(width-8,rubber)
}
function upper(p,L,i,justHand=false){
 const a=L.arms[i],{O,A,ang,shape,cur,tan,s}=a
 if(!justHand) {
  hose(cur,33,true)
  tx(...O,arg(tan),1,1)
  P('M -20 27 Q 9 48 47 31 Q 51 0 46 -31 Q 13 -44 -19 -24',scarlet,ink,7)
  P('M 37 33 Q 42 0 36 -33',null,shade,5)
  end()
 }else{
  tx(...A,ang,p.palm*shape,p.palm*s*a.flip);glove(p.hand[i]);end()
 }
}
function lower(p,L,i,justFoot=false){
 const {s,A,cur,foot,ang,tail,shape}=L.legs[i]
 if(!justFoot)hose(cur,40)
 else{
  const a=arg(tail)
  tx(...A,a)
  P('M -6 21 L 40 21 Q 47 28 53 22 Q 60 0 53 -21 Q 48 -28 41 -21 L -5 -21 Z',paper,ink,6)
  line([32,18],[32,-18],scarlet,5)
  end()
  tx(...A,ang,s*p.shoe*shape,p.shoe);shoe();end()
 }
}
const ARM=(x,y,u=0,v=0,d=null,flip=1)=>[x,y,u,v,d,flip], LEG=(x,y=53,u=0,v=0,a=0)=>[x,y,u,v,a]
function base(){return {x:0,h:311,dx:0,dy:148,cx:0,cy:122,tilt:0,look:0,gaze:0,
 hy:1,wide:1,headsize:1,tuft:0,blink:0,palm:1,shoe:1,turn:0,angle:0,ax:0,ay:350,fly:0,
 a:[ARM(-158,-188,-35,30,-80),ARM(158,-188,35,30,-100)],hand:[0,0],
 l:[LEG(-90,53,-22,0),LEG(90,53,22,0)],coil:0,aw:[0,0],lw:[0,0],freq:1,phase:0,front:0,depth:0,
 shx:null,shadow:0,opacity:1}}
function rig(p){
 let ca=cos(p.turn),sa=sin(p.turn),spread=abs(ca)
 let B=[p.x,p.h],S=add(B,[p.dx,p.dy]),C=add(S,[p.cx,p.cy])
 let L={B,S,C,tilt:p.tilt*r,yaw:sa,fac:ca>0?min(1,ca*1.45):0,spread,front:ca>0,arms:[],legs:[]}
 for(let i=0;i<2;i++){
  let s=i*2-1
  for(let arm of [true,false]){
   let [x,y,bx,by,d,flip]=(arm?p.a:p.l)[i], wave=(arm?p.aw:p.lw)[i]
   const O=arm?add(S,rot([s*ca*57*p.wide,-26],atan2(-p.dx,p.dy))):add(B,[s*ca*48*p.wide,-9])
   const A=arm?add(S,[x,y]):[p.x+x,y]
   const M=add(bet(O,A),[bx*2,by*2])
   const cur=[O]
   if(abs(wave)>.01) {
    let u=sub(A,O),b=perp(unit(u)),N=64,cycles=p.freq
    for(let j=1;j<=N;j++){
     let t=j/N,f=sin(t*PI)**.7
     let z=add(add(O,mul(u,t)),mul([bx,by],4*t*(1-t)))
     const th=p.phase+s*1.1+T*cycles*t
     let ds=mul(b,sin(th)*wave*f)
     if(p.coil)ds=add(ds,mul(unit(u),cos(th)*abs(wave)*p.coil*f))
     cur.push(add(z,ds))
    }
   }else cur.push([...M,...A])
   const tan=unit(sub(cur[1],O)),tail=unit(sub(wave?cur[cur.length-2]:M,A))
   let ang=d!=null?r*d:arg(mul(tail,-1))
   let shape=1
   if(arm)L.arms.push({O,A,ang,shape,cur,tan,s,flip})
   else L.legs.push({O,A,cur,ang,tail,shape,s:p.turn!==0?(ca>=0?s:-s):s})
  }
 }
 return L
}
function world(p,v){return add([p.ax,p.ay+p.fly],rot(sub(v,[p.ax,p.ay]),p.angle*r))}
function shadow(p,L,sch){
 let feet=L.legs.map(k=>world(p,k.A)),hands=L.arms.map(k=>world(p,k.A)),b=world(p,L.B)
 let floor=min(...feet.map(x=>x[1]-53),...hands.map(x=>x[1]-48),world(p,L.C)[1]-105,b[1]-70)
 let w=223+min(193,abs(feet[1][0]-feet[0][0])*.27)+p.shadow
 let x=p.shx??(b[0]*.46+(feet[0][0]+feet[1][0])*.27)
 let fade=(1-.57*clamp(floor/290))
 g.save();g.globalAlpha=.26*fade
 const col=['#135465','#a94722','#ae6256','#293f7b'][sch]
 ellipse(x+10,0,w*fade**.4,25*fade,col)
 g.globalAlpha=.20
 for(let v of [...feet,...hands])if(v[1]<119)ellipse(v[0],0,86*clamp((120-v[1])/67),10*clamp((120-v[1])/67),col)
 g.restore()
}
function figure(p,L) {
 tx(p.ax,p.ay+p.fly,p.angle*r);g.translate(-p.ax,-p.ay)
 let order=sin(p.turn)>0?[1,0]:[0,1]
 for(let i of order)lower(p,L,i)
 if(!p.depth)for(let i of order)lower(p,L,i,true)
 for(let i of order)if(!(p.front&(1<<i)))upper(p,L,i)
 trunk(p,L)
 for(let i of order)if(p.front&(1<<i))upper(p,L,i)
 head(p,L)
 if(p.depth)for(let i of order)lower(p,L,i,true)
 for(let i of order)upper(p,L,i,true)
 end()
}
function raw(t){return t<19.61?section1(t):t<39.66?section2(t):section3(t)}
function blend(x,y,f){
 if(f<=0)return x;if(f>=1)return y
 let z={}
 for(let [k,v] of Object.entries(x)){
  let b=y[k]
  if(k==='a'||k==='l')z[k]=v.map((q,i)=>q.map((q0,j)=>{
   let q1=b[i][j]
   if(j===5||q0==null||q1==null)return f<.5?q0:q1
   if(j===4){if(q1-q0>180)q1-=360;else if(q1-q0< -180)q1+=360}
   return lerp(q0,q1,f)
  }))
  else if(['hand','depth','front','shx'].includes(k))z[k]=f<.5?v:b
  else if(Array.isArray(v))z[k]=v.map((w,i)=>lerp(w,b[i],f))
  else z[k]=lerp(v,b,f)
 }
 return z
}
let A=ARM,F=LEG
function key(values=[],a,b,l,m,hand=[0,0],extra={}){
 let p=base(), names=['x','h','dx','dy','cx','cy','tilt','hy','look','wide']
 values.forEach((n,j)=>{if(n!=null)p[names[j]]=n})
 if(a)p.a[0]=a;if(b)p.a[1]=b;if(l)p.l[0]=l;if(m)p.l[1]=m
 p.hand=hand;return Object.assign(p,extra)
}
function tween(t,poses){
 if(t<=poses[0][0])return poses[0][1]
 for(let j=1;j<poses.length;j++)if(t<=poses[j][0]){
  let [a,p]=poses[j-1],[b,q,e=0]=poses[j],v=(t-a)/(b-a)
  return blend(p,q,lerp(easy(v),v,e))
 }
 return poses[poses.length-1][1]
}
function mirror(p){
 let v={...p};for(let k of ['x','dx','cx','tilt','look','tuft','angle','ax','turn'])v[k]*=-1
 for(let k of ['a','l'])v[k]=p[k].slice().reverse().map(([x,y,u,w,d,s])=>k==='a'?[-x,y,-u,w,d==null?null:180-d,s]:[-x,y,-u,w,-d])
 v.hand=p.hand.slice().reverse()
 return v
}
const rest=base()
const toe=key([-9,309,-2,149,1,122,0,1,0],null,A(140,-195,28,20,-96),F(-81,53,-16),F(106,80,50,6,35))
const tap=key([7,302,5,148,-6,125,0,1,0],A(-164,-175,-44,27,-95),null,F(-102,53,-25),F(87,53,31))
const cock=key([44,283,-27,143,-3,125,-3,.98,-7],A(-103,-191,-83,5,-50),A(142,-103,64,47,-121),F(-132,55,-8),F(51,53,69))
const wind=key([94,185,-77,110,-41,109,15,.92,-8,1.09],A(-215,-100,-21,85,-75),A(45,-157,119,31,-142),F(-186,54,-39),F(7,53,115,21))
const disco=key([-40,326,-79,137,-47,120,13,1.04,-2],A(-256,-216,-43,64,-136),A(254,165,45,-45,47),F(-51,53,-52,4),F(301,66,-53,-37,18),[2,2])
const discolock=key([-52,294,-65,139,-22,116,9,1,5],A(-240,-201,10,-8,-138),A(230,194,14,-10,43),F(-36,53,-76,3),F(284,57,-30,-19,6),[2,2])
const wilt=key([-56,216,66,109,65,86,-31,.93,4],A(-203,-106,-31,-22,-85),A(211,-93,21,84,-62),F(-31,53,-82),F(233,53,49,25),[3,3])
const shuffleStart=key([-17,252,32,135,14,115,-4],A(-190,-81,-26,43,-55),A(146,-132,76,43,-106),F(-93,53,-79),F(93,53,79),[3,3])
function intro(t){return tween(t,[[0,rest],[.41,rest],[.77,toe],[1,tap],[1.37,cock],[1.73,wind],[2,disco],[2.24,discolock],[3.02,discolock],[3.35,wilt],[3.62,wilt],[4,shuffleStart]])}
function shuffle(t){
 const u=t-4, a=u*PI,b=a*2,s=cos(a),d=sin(a), dip=cos(b+.25)
 let x=83*u+22*sin(a-.2)-10,h=269-30*dip,lean=42+48*cos(a-.75)
 let p=key([x,h,lean,138-9*dip,-17-23*cos(a-1.6),125+7*cos(b-.7),-6-6*d,1-.042*dip,6])
 for(let i=0;i<2;i++){
  let j=i*2-1,q=u+i,from=floor(q/2)*2-i
  let stride=clamp(u-from-1),sl=ease(stride,.04,.89)
  let lift=sin(stride*PI),fx=(from+.54+sl*2)*83-19
  p.l[i]=F(fx-x+j*81,53+66*lift+5*lift**2,j*(60-22*dip)+lift*17,-10*d, j*(18*lift)+28*sin(stride*2*PI)*lift)
  let a0=a+i*PI
  p.a[i]=A(j*(171-42*cos(a0)),-110+78*sin(a0-.45),j*(65-32*cos(a0-.8)),46+19*sin(a0),-90-j*32+27*sin(a0-.8))
 }
 p.hand=[3,3];p.gaze=-4
 return p
}
function skid(t){
 let u=t-8,v=u/3,s=sin(u*2*PI),c=cos(u*2*PI)
 let x=320-715*ease(v,-.16,1.19),h=238-42*c
 let p=key([x,h,106+9*s,108-13*c,25,122-14*s,-19+5*s,1-.07*c,-9],
  A(-242+40*c,36+45*s,28,47+14*c,-101+29*c),A(262-20*c,-67-65*s,-18,-55,43-35*c),null,null,[3,3])
 for(let i=0;i<2;i++){
  let j=i*2-1,w=u*T+i*PI,q=max(0,-sin(w))
  p.l[i]=F(j*62+126*cos(w),53+112*q, -66+26*sin(w),34*cos(w),-30*q)
 }
 return p
}
const brake=key([-353,209,95,95,66,116,-28,.95,-5],A(-284,-86,21,71,-152),A(244,103,-58,20,31),F(-265,78,-20,8,-43),F(54,53,88),[1,1])
const jack=key([-276,303,-42,156,17,126,10,1.06,-4],A(-196,127,-32,-84,103),A(210,152,20,-82,74),F(-225,161,-37,57,25),F(197,143,29,60,-42),[1,1])
const splat=key([-188,209,19,129,-24,98,-7,.9],A(-252,-116,5,-70,-174),A(266,-114,-11,-69,-3),F(-160,53,-58,23),F(163,53,76,23),[1,1])
function helicopter(t){
 const u=t-12,wind= u*1.1+u*u*.155, vel=1+u*.31,q=T*wind
 const mix=ease(u,1.4,2.4),s=sin(PI*u),c=cos(T*u)
 let x=-182+51*u+51*s,h=252-46*c
 let p=key([x,h,63*sin(PI*u-1),133-21*c,-22*s,113+6*sin(q),-14*sin(PI*u-1.7),1-.05*c,3])
 p.hand=[1,1]
 for(let i=0;i<2;i++){
  let j=2*i-1,phase=q+(i?PI:0),rad=242+47*sin(u*PI-.4+j*2)
  let w=i?phase+.2:phase+.2-T*3.22*max(0,u-1.44)*ease(u,1.25,1.75)
  let speed=i?1:1-2*ease(u,1.27,1.59)
  let ex=j*(219+52*mix)+rad*.71*cos(w),ey=-26+rad*.81*sin(w)
  let bx=sin(w)*72*speed,by=-cos(w)*85*speed
  ex=lerp(ex,j*max(j*ex,227),ease(ey,-70,80))
  p.a[i]=A(ex,ey,bx,by,(w/r-44*speed)%360)
  p.l[i]=F(j*168-46*s,53+64*max(0,j*s),j*(39+39*c),13, -j*19*max(0,j*s))
 }
 return p
}
const halt=key([-40,286,82,131,24,115,-12,1,3],A(-285,0,32,98,176),A(195,145,49,-20,75),F(-326,369,0,-88,-72),F(53,53,39,0),[2,2],{depth:1})
const preload=key([36,177,-76,117,-36,105,17,.94],A(-276,6,-18,52,-172),A(-106,-198,125,-81,-148),F(-111,53,-92),F(36,53,117),[0,0],{front:2})
function pirouette(u,x=0,final=false){
 let phase
 phase=T*(final?5:3)*(u-.47*sin(u*T)/T)
 const d=cos(phase),s=sin(phase), w=sin(PI*u),high=sin(PI*u)**2
 let p=key([x+29*s,267+29*w-18*cos(phase*2),-14*s,137+21*high,8*s,123,5*s,1.02+.045*sin(phase*2),0,.89])
 p.turn=phase;p.hand=[3,3];p.shoe=.95
 for(let i=0;i<2;i++){
  let j=2*i-1
  p.a[i]=A(j*d*(311+50*w)-26*s, -47+j*33*w+35*sin(phase+.6),j*67*s,-29*s,-90+87*j*d)
 }
 p.l=[F(-271*d+42*s,166+103*high-26*d,-43*d+49*s,49,-31*d),F(27*d,53,13*d,-6)]
 if(final){
  let m=ease(u,.15,1),w=sin(PI*u)
  p.h+=25-181*m;p.dy-=77*m;p.cy-=45*m;p.hy=1.04-.32*m
  for(let i=0;i<2;i++){p.a[i][1]=p.a[i][1]*(1-m*.74);p.a[i][0]*=1-.58*m}
  p.l[0][1]=lerp(p.l[0][1],57,m);p.l[1][2]+=67*m*d
 }
 return p
}
const squat=key([21,131,38,102,36,90,-3,.85,0,1.13],A(-336,10,14,15,167),A(332,-7,-18,9,6),F(-130,53,-88,37),F(123,53,97,35),[1,1])
function section1(t){
 if(t<3.88)return intro(t)
 if(t<4.28)return blend(intro(t),shuffle(t),ease(t,3.88,4.28))
 if(t<7.62)return shuffle(t)
 if(t<8.14)return blend(shuffle(t),skid(t),ease(t,7.62,8.14))
 if(t<10.55)return skid(t)
 if(t<11.01)return blend(skid(t),brake,ease(t,10.55,11))
 if(t<12)return tween(t,[[11,brake],[11.46,jack],[11.58,jack],[12,splat]])
 if(t<12.35)return blend(splat,helicopter(t),ease(t,12,12.35))
 if(t<15.58)return helicopter(t)
 if(t<16)return blend(helicopter(t),halt,ease(t,15.58,16))
 if(t<17)return tween(t,[[16,halt],[16.44,halt],[16.86,preload],[17,preload]])
 if(t<17.26)return blend(preload,pirouette((t-17)/2),ease(t,17,17.26))
 if(t<18.85)return pirouette((t-17)/2)
 if(t<19.19){let p=pirouette(min(1,(t-17)/2));p.turn-=3*T;return blend(p,squat,ease(t,18.85,19.14))}
 return squat
}
function render(t,scheme=0){
 g.resetTransform();g.globalAlpha=1;g.drawImage(bg,0,0);g.setTransform(k,0,0,-k,800*k,Y*k);g.lineJoin='round';g.lineCap='round'
 if(t>=71.28){g.fillStyle="black";g.fillRect(-800,-140,1600,960);return canvas}
 let p=pose(t),L=rig(p);shadow(p,L,scheme)
 trails(t,p,L)
 accents(t,p,L)
 figure(p,L)
 accents(t,p,L,true)
 return canvas
}
module.exports={init,render,pose,rig,world}
const flattened=key([0,101,-22,74,-10,74,0,.72,-3,1.25],A(-202,-93,-58,20,-14),A(209,-98,64,21,202),F(-152,53,-106,50),F(141,53,107,58),[0,0])
const stork=key([-147,347,-13,132,22,108,10,1.03,13],
 A(-130,-168,-98,45,-20),A(247,108,21,-111,42),F(-55,53,-42,-3),F(411,591,57,-263,72),[2,2],{depth:1})
const stork2=key([-147,304,-17,136,35,114,5,.98,9],A(-121,-164,-98,46,-6),A(226,75,-27,-84,48),F(-55,53,-83,1),F(393,560,111,-218,77),[2,2],{depth:1})
const sweep=key([-69,223,-49,137,28,116,10],A(-245,-63,15,87,-152),A(275,-127,26,60,-15),F(-119,53,-56),F(458,113,-91,150,12),[1,1])
const swat=key([16,165,54,112,45,91,-14,.82,-8,1.1],A(-298,-55,-18,-33,143),A(231,-94,-13,21,55),F(-163,53,-61,31),F(156,53,85,36),[1,1])
const halfsplit=key([79,212,-74,109,-51,94,20],A(-221,-40,-31,-80,88),A(204,-102,31,-14,40),F(-397,93,43,76,-32),F(64,53,108,24),[0,0])
const split=key([0,62,-2,135,4,113,0,.9,0,1.03],A(-166,172,-78,-56,86),A(166,172,78,-55,94),F(-516,53,0,-6,-51),F(516,53,0,-6,51),[0,0],{shadow:50})
const crumple=key([0,57,0,86,3,75,0,.74,0,1.18],A(-200,27,-30,-57,108),A(200,27,30,-57,72),F(-536,53,0,-3,-65),F(536,53,0,-3,65),[0,0],{shadow:75})
function pedal(t){
 let u=t-24,theta=T*(.716*u+.073*u*u)+.9,q=cos(theta*2)
 let p=key([174-139*u+17*cos(theta),218+18*q,95*sin(theta*.5),112-15*q,23*sin(theta*.5-.6),110+8*q,-18*sin(theta*.5),.96-.055*q],
 null,null,null,null,[0,0],{depth:1})
 for(let i=0;i<2;i++){
  let s=i*2-1,ang=theta+PI*i
  p.a[i]=A(s*(203+59*cos(ang)),-18+54*sin(ang),s*40,-78+28*cos(ang),80+s*16+35*cos(ang))
  let fy=166+116*sin(ang)
  p.l[i]=F(s*79-269*cos(ang),fy,s*102*cos(ang-.6)-55,90+39*sin(ang),34*s+37*cos(ang))
 }
 return p
}
function zipper(t){
 let u=t-28,m=sin(PI*u),s=sin(T*u),c=cos(PI*u),x=315*m,h=74+13*s*s
 let p=key([x,h,-111*c,134+29*m*m,-45*c,108+8*m*m,18*c,.96+.06*s,10*c],
 A(-228+37*s,72+117*c,-73,43,-85),A(228+37*s,72-117*c,73,43,-95),F(-514-x,53,0,10,-62),F(514-x,53,0,10,62),[3,3],{shadow:46,shx:0})
 return p
}
const frog=key([-112,130,14,134,13,106,3,.87,-8],A(-190,-200,-71,11,-161),A(190,-200,71,11,-19),F(-94,53,-109,61),F(97,53,109,61),[3,3])
// Flip about the waist, pulling both knees in before the handstand.
const tuck=key([0,331,43,94,47,89,-12,.9],A(-153,-126,-36,31,-86),A(154,-105,51,-33,-72),F(-161,223,-56,31,-39),F(166,219,41,37,32),[0,0],{ax:0,ay:353,fly:18})
function invert(t) {
 let u=t-32,q=u*PI,s=sin(q),c=cos(q),f=sin(T*u),feet=q*1.46
 let x=16+71*u+38*s,h=268+21*f,dx=50*s
 let p=key([x,h,dx,126+13*f,12*sin(q-.68),113-4*f,11*sin(q-.5),.96+.064*f,0],
 null,null,null,null,[3,3],{angle:180,ax:x,ay:350,depth:1})
 for(let i=0;i<2;i++){
  let j=i*2-1,z=feet+i*PI,up=max(0,j*s)
  p.a[i]=A(j*213+33*sin(q+i*PI)-dx*.3,641-h-p.dy-106*up,j*(41+54*max(0,f)),0,j<0?166:14)
  p.l[i]=F(j*(120+84*cos(z))+86*sin(z),43+166*max(0,sin(z)),j*69,45*cos(z),j*26+42*cos(z))
 }
 return p
}
const upside=key([252,288,-51,134,-21,117,12,1,-4],
 A(-152,156,-66,0,90),A(245,-114,83,68,-162),
 F(-269,53,-21,177,3),F(195,147,112,-73,-46),[2,2],{angle:180,ax:252,ay:350})
const land=key([-65,153,-26,108,-3,91,9,.79,0,1.13],A(-227,-153,-15,48,-161),A(214,-160,44,52,-22),F(-147,53,-82,43),F(147,53,83,43),[1,1])
function flip(t,entry) {
 let u=entry?(t-30.46)/1.54:(t-36.79)/1.39
 let a=entry?frog:upside,b=entry?invert(32):land
 let p=tween(u,[[0,a],[.38,tuck],[.65,tuck],[1,b]])
 p.angle=(entry?0:180)+180*easy(u)
 p.x=entry?lerp(-112,16,easy(u)):lerp(252,-65,easy(u))
 p.ax=p.x;p.ay=350;p.fly=38*sin(PI*u)
 return p
}
const upright=key([-47,311,-15,148,7,127,0,1.06],A(-132,-208,-25,18,-92),A(136,-210,35,-7,-75),F(-72,53,4,0),F(145,83,25,0,24))
const composed=key([-44,304,0,148,0,122,0,1,0],A(-138,-190,-26,18,-89),A(133,-190,26,18,-91),F(-77,53,-15),F(77,53,15))
function section2(t){
 if(t<23.48)return tween(t,[[19.61,squat],[20,flattened],[20.25,flattened],[20.55,sweep],[21,stork],[21.22,stork2],[21.46,stork2],[21.82,sweep],[22,swat],[22.28,mirror(sweep)],[22.84,mirror(stork)],[23.1,mirror(stork2)],[23.48,mirror(stork2)]])
 if(t<24)return tween(t,[[23.48,mirror(stork2)],[23.77,halfsplit],[24,pedal(24)]])
 if(t<26.56)return pedal(t)
 if(t<27.92)return tween(t,[[26.56,pedal(26.56)],[26.76,halfsplit],[27,crumple],[27.22,split]])
 if(t<28.18)return blend(split,zipper(t),ease(t,27.92,28.18))
 if(t<29.85)return zipper(t)
 if(t<30.46)return blend(zipper(min(30,t)),frog,ease(t,29.85,30.36))
 if(t<32)return flip(t,true)
 if(t<35.41)return invert(t)
 if(t<36.79){
  let p=blend(invert(35.41),upside,ease(t,35.41,35.91))
  p={...p,l:p.l.map(w=>w.slice())}
  p.l[0][4]+=32*pulse(t,36.52,.093)
  return p
 }
 if(t<38.18)return flip(t,false)
 return tween(t,[[38.18,land],[38.55,upright],[38.98,composed],[40,composed]])
}
// Pinball: a hand arrives, then a shoe, then the rest of the body.
const yankprep=key([-94,212,-88,109,-42,102,22,.93,4],A(-183,-114,-45,50,-73),A(144,-124,80,61,-92),F(-46,53,-99),F(137,53,44),[0,0])
const wall=key([-104,222,67,132,55,116,-16,.95,7],A(-233,-85,23,77,-164),A(649,62,-33,-27,49),F(-112,53,-77),F(220,53,-2,54),[0,1],{aw:[0,42],freq:1.32,phase:2})
const run=key([138,289,156,88,78,89,-29,1.03,7],A(-403,-109,5,-62,167),A(322,49,-6,-21,47),F(-332,119,-12,66,34),F(336,76,-74,96,43),[1,1])
const impact=key([358,235,60,125,28,107,-21,.87,6],A(-372,16,-52,-51,163),A(175,33,-32,-44,66),F(-296,61,-13,78,-14),F(122,53,2,69),[1,1])
const recoil=key([298,281,-117,95,-79,95,27,1.06,-6],A(-198,-126,-18,56,-149),A(392,38,0,68,63),F(-124,53,-115),F(194,53,48,3),[1,1],{aw:[0,38],freq:1.4})
const strung=key([136,232,-144,112,-41,87,32,.94,-7],A(-586,47,33,-23,122),A(584,47,-33,-27,58),F(-276,78,4,107,-27),F(244,85,13,106,27),[1,1],{aw:[54,-47],freq:1.55,phase:1.35})
function noodles(t){
 let u=t-44,ph=PI*u,s=sin(ph),c=cos(ph),cl=cos(ph*2),waves=sin(ph*1.5)
 let x=103*s,h=235-60*cl
 let p=key([x,h,119*cos(ph+.71),128-11*cl,37*cos(ph-.08),117+14*waves,-26*cos(ph-.07),1-.092*cl,7*c],
 null,null,null,null,[1,1],{aw:[80-21*c,-76+18*s],lw:[33,33],freq:1.44+.42*waves,phase:-ph*2.5})
 for(let i=0;i<2;i++){
  let j=i*2-1,up=max(0,j*s)
  p.a[i]=A(j*563-x-p.dx,-14+j*124*sin(2*ph-.6)+22*cl,0,70*j*cos(ph*.9),j>0?53-28*cl:127+28*cl)
  p.l[i]=F(j*177-x,53+104*up,j*(62+25*cl),-8,-31*j*up)
 }
 return p
}
const crunch=key([-67,123,2,77,8,77,0,.73,3,1.25],A(-421,-24,45,43,-139),A(420,-28,-48,42,-41),F(-158,53,-76,43),F(158,53,76,43),[0,0],{aw:[67,67],freq:1.65,phase:-(19+T*.23)})
function spring(t){
 let stops=[[-.55,-67],[0,-290],[1.25,214],[2.3,-186],[3.22,151],[4,0]]
 let u=t-48,j=0;while(u>stops[j+1][0]&&j<stops.length-2)j++
 let [a,x0]=stops[j],[b,x1]=stops[j+1],k=clamp((u-a)/(b-a)),v=sin(PI*k)**1.32,tr=easy(k)
 let x=lerp(x0,x1,tr),sw=sin(T*k)*Math.sign(x1-x0),h=143+215*v,stretch=sin(PI*min(1,k*1.55))
 let p=key([x,h,54*sw,89+44*v,12*sw,88+18*v,-8*sw,.8+.19*v,sw*6,1.16-.23*v],
 null,null,null,null,[0,0],{lw:[46,46],freq:2.12,phase:-2.1,coil:.58})
 for(let i=0;i<2;i++){
  let s=i*2-1,wave=sin(u*PI+1.4)
  p.a[i]=A(s*(170+104*v+32*wave),-117+v*(145+s*92*wave),s*(51-76*stretch),32-102*v,-90+s*(62+68*v+16*wave))
  p.l[i]=F(s*(131+54*v)-101*sw,53+100*v*v,s*24,8,-27*s*v)
 }
 return p
}
const launch=key([5,115,-51,78,-27,71,12,.71,0,1.32],A(-157,-113,-72,27,-124),A(179,-121,80,45,-65),F(-123,53,-92,29),F(123,53,106,33),[0,0],{lw:[29,29],freq:1.55,coil:.44})
const shot=key([0,315,-24,152,0,121,4,1.05],A(-147,-327,-58,15,-75),A(157,-297,72,-14,-108),F(-72,118,-28,18,39),F(72,103,37,15,-46),[3,3],{aw:[21,21],freq:1.06})
function midair(t){
 let u=t-52.88,theta=(u+.15*u*u)*T
 let p=key([0,332+12*sin(theta),65*sin(theta),126-20*cos(2*theta),14*cos(theta),110,9*cos(theta),1-.048*cos(theta*2)],
 null,null,null,null,[1,1],{aw:[46,-46],lw:[36,-36],freq:1.06,phase:theta*1.4,depth:1})
 for(let i=0;i<2;i++){
  let j=2*i-1,u1=theta+i*PI,z=sin(u1)
  p.a[i]=A(j*(358+125*cos(u1)),8+127*z,19,-45*cos(u1),j>0?50*z:180-50*z)
  p.l[i]=F(j*(316-126*cos(u1)),211-115*z,58*sin(u1),32*cos(u1),j*(42*sin(u1)-17))
 }
 return p
}
const star=key([-24,334,33,139,27,108,-8,1,0],A(-464,163,51,16,154),A(425,136,-46,3,28),F(-411,158,-40,48,13),F(445,130,41,61,-12),[1,1],{shadow:125})
const fold=key([0,303,-7,93,-10,86,7,.83],A(-155,-154,-76,12,-22),A(143,-147,78,17,203),F(-180,172,-75,48,-49),F(190,199,62,33,39),[0,0],{depth:1})
function wheel(t) {
 const u=(t-56)/4, angle=-1080*(u-.48*sin(u*T)/T),theta=angle*r
 const radius=sin(PI*u),cx=255*sin(2*PI*u-.44)*radius,cy=362+10*radius
 let p=key([cx,cy,17*sin(theta*2),119-12*cos(theta),0,114, -angle+sin(theta)*7,1,0],
 null,null,null,null,[1,1],{angle,ax:cx,ay:cy,fly:11,shadow:41,depth:1})
 for(let i=0;i<2;i++){
  let j=i*2-1,an=theta+.5+j*1.32
  p.a[i]=A(j*(211+43*sin(an)),8+37*cos(an),-13+30*sin(an),j*76, j>0?-17:209)
  p.l[i]=F(j*(154+33*cos(an)),cy-174+34*sin(an),-j*31+20*cos(an),j*55,j*10-45)
 }
 return p
}
const stamp=key([0,151,-34,103,1,84,12,.78],A(-288,-78,-2,64,146),A(284,-135,5,71,47),F(-163,53,-57,44),F(156,53,74,39),[1,1])
const glitch1=key([-114,264,-89,126,-36,100,24,1],A(-195,151,-86,-31,85),A(387,-53,-90,-98,11),F(-87,53,-36,37),F(321,341,53,-234,41),[2,2],{aw:[0,44],freq:1.35})
const glitch2=key([127,226,114,140,2,128,-20,1.03],A(-351,67,-17,138,138),A(187,-174,109,46,-155),F(-434,92,56,143,-35),F(54,53,78,18),[2,2],{lw:[41,0],freq:1.8})
const wide=key([0,200,4,142,-5,122,0,1],A(-542,37,-29,-13,168),A(542,37,29,-13,12),F(-312,65,-36,75,-4),F(312,65,36,75,4),[1,1],{aw:[72,-72],lw:[55,-55],freq:1.91,phase:-2.32})
const scrunch=key([0,94,3,81,0,63,0,.68,0,1.34],A(-126,-97,-47,7,-123),A(126,-97,47,7,-57),F(-113,53,-98,35),F(113,53,98,35),[0,0])
const lift=key([-137,313,43,154,12,113,-9,1.1,-5],A(-221,-192,-58,18,-133),A(193,78,17,-68,47),F(-226,117,37,48,33),F(143,246,36,47,-39),[1,0])
const bow=key([-87,225,100,110,61,88,-28,.91,2],A(-250,17,-24,79,170),A(238,75,40,-94,48),F(-324,136,-43,69,-21),F(191,97,12,89,24),[1,2])
const finalhit=key([69,125,-111,148,-53,137,23,1.02,8,1],A(-379,-87,42,69,-175),A(387,325,44,-48,41),F(-485,65,-46,8,-30),F(216,53,56,124),[1,2],{shadow:87})
const finalpose=key([145,151,-123,122,-65,116,17,1,9],A(-373,-53,-16,20,-170),A(381,312,16,-4,42),F(-508,64,0,-18,-25),F(182,53,59,110),[1,2],{shadow:90})
function section3(t){
 if(t<44.1)return tween(t,[[39.66,composed],[40,yankprep],[40.25,wall],[40.55,run],[41,impact],[41.31,recoil],[41.56,strung],[41.93,mirror(impact)],[42.18,mirror(recoil)],[42.51,mirror(strung)],[42.85,impact],[43.08,recoil],[43.3,strung],[43.53,mirror(impact)],[43.84,mirror(strung)],[44.1,noodles(44.1)]])
 if(t<46.72)return noodles(t)
 if(t<47.45)return tween(t,[[46.72,noodles(46.72)],[47.06,crunch],[47.3,crunch],[47.45,{...spring(47.45),phase:-2.1-3*T}]])
 if(t<52)return spring(t)
 if(t<52.88)return tween(t,[[52,spring(52)],[52.24,launch],[52.65,shot],[52.88,midair(52.88)]])
 if(t<54.68)return midair(t)
 if(t<56)return tween(t,[[54.68,midair(54.68)],[55,star],[55.49,star],[55.8,fold],[56,wheel(56)]])
 if(t<59.88)return wheel(t)
 if(t<64){
  let roll=wheel(59.88);roll.angle+=1080;roll.tilt-=1080
  return tween(t,[[59.88,roll],[60.12,stamp],[60.45,glitch1],[60.79,glitch1],[61.05,glitch2],[61.31,glitch2],[61.53,crumple],[61.79,mirror(glitch1)],[62.14,mirror(glitch1)],[62.39,wide],[62.65,flattened],[62.92,wide],[63.2,mirror(glitch2)],[63.41,preload],[63.68,preload],[64,pirouette(0,0,true)]])
 }
 if(t<67.62)return pirouette((t-64)/3.62,0,true)
 let spun=pirouette(1,0,true);spun.turn=0
 return tween(t,[[67.62,spun],[67.85,scrunch],[68.03,scrunch],[68.4,lift],[68.72,bow],[69,finalhit],[69.31,finalpose]])
}
function pose(t){
 const p=Object.assign({},raw(t))
 if((t>12.05&&t<16)||(t>16.43&&t<16.85)){
  p.a=p.a.map((a,i)=>{
   let v=a.slice(),j=i*2-1
   v[0]+=j*max(0,210-j*(v[0]-p.cx))*ease(v[1],-95,53)*ease(t,12,12.3)*(t<16?1:ease(t,16.84,16.65))
   if(j*(v[0]-p.cx)<115&&v[1]<0)p.front|=(1<<i)
   return v
  })
 }
 const x=raw(t-.048),dx=clamp((p.x+p.dx+p.cx)-(x.x+x.dx+x.cx),-52,52)
 p.tuft=.0078*dx
 for(let b of [2.04,11.98,16,19.15,21,22.8,27,32,35.9,38.17,40.97,41.93,42.82,43.54,47.16,48,49.25,50.3,51.22,52,55,60.12,62.38,67.82,69]){
  if(t>b&&t<b+.58) p.tuft+=.48*sin((t-b)*22)*exp(-5*(t-b))
 }
 p.blink=clamp(pulse(t,39.32,.083)*1.35+pulse(t,3.3,.062))
 return p
}
function spark(x,y,rad,c,ang=0){
 tx(x,y,ang,rad/100)
 P('M 0 100 C 9 21 12 12 80 0 C 13 -10 7 -19 0 -100 C -9 -21 -14 -12 -80 0 C -13 13 -9 19 0 100Z',c)
 end()
}
function streak(pts,weight,color,opacity=1){
 if(!pts.length||weight<.29||opacity<=0)return
 let left=[],right=[]
 for(let j=0;j<pts.length;j++){
  let t=j/(pts.length-1)
  let n=perp(unit(sub(pts[min(pts.length-1,j+1)],pts[max(0,j-1)])))
  let delta=mul(n,weight*pow(max(0,sin(t*PI)),.7)*(.31+.9*t))
  left.push(add(pts[j],delta));right.push(sub(pts[j],delta))
 }
 g.save();g.globalAlpha*=opacity;path([...left,...right.reverse()],color,null,0,true);g.restore()
}
function streakArc(x,y,w,h,angle,range,sw=4,col=paper,alpha=.85,slant=0){
 let pts=[]
 for(let i=0;i<=28;i++){let a=angle+range*i/28;pts.push(add([x,y],rot([w*cos(a),h*sin(a)],slant)))}
 streak(pts,sw,col,alpha)
}
function tip(p,L,i,front=0){
 const a=i<2?L.arms[i]:L.legs[i-2]
 return world(p,add(a.A,i<2?at((front?101:35)*p.palm,a.ang):rot([a.s*33,-22],a.ang)))
}
function trails(t,p,L){
 let rapid= (t>=11.08&&t<16.15)||(t>20.1&&t<23.78)||(t>24.1&&t<27.01)||(t>=40.15&&t<44)||(t>52.4&&t<55)||(t>=56&&t<60.19)||(t>60.23&&t<63.49)||(t>68.02&&t<69.1)
 if(rapid){
  let history=[]
  for(let j=7;j>=0;j--){let q=pose(t-j*.016);history.push([q,rig(q)])}
  for(let i=0;i<4;i++){
   let pts=history.map(([q,ll])=>tip(q,ll,i))
   let delta=sub(pts[7],pts[0]),d=len(delta), op=ease(d,128,253)
   if(op<.015)continue
   let n=perp(unit(delta)),width=i<2?30:-33
   // A pair of tapered dry-brush marks, cut as soon as the limb stops.
   op*=ease(len(sub(pts[7],pts[5])),10,33)
   streak(pts,16+9*op,i<2?paper:scarlet,op*(i<2?.42:.29))
   streak(pts.slice(1,7).map(p=>add(p,mul(n,width))),4,paper,op*.92)
  }
 }
 if((t>17&&t<19.07)||(t>64&&t<67.65)){
  let q=t<20?(t-17)/2:(t-64)/3.62
  let scale=sin(PI*clamp(q))**.45
  let v=abs(p.a[0][0])*.1,xx=p.x,yy=p.h+p.dy-44,wd=t<20?415:417-135*q
  for(let i=0;i<3;i++){
   let a=-p.turn*.84+i*2.1
   streakArc(xx,yy+i*23-23,wd+v-29*i,54+i*12,a,2.23,6-i*.8,paper,scale*(.96-i*.19),.035)
  }
  streakArc(xx,yy-35,wd+15,49,-p.turn+.3,1.45,4,ink,.35*scale,.044)
  streakArc(xx,yy-142,wd*.75,47,-p.turn*1.37,2.24,6,paper,scale*.8,-.07)
 }
 if(t>56.14&&t<59.95){
  let q=(t-56)/4,op=sin(q*PI)**.65
  for(let i=0;i<3;i++)
   streakArc(p.x,p.h+p.fly,351+i*11,339+i*6,p.angle*r*1.32+2.1*i,-1.65+i*.23,6-i,paper,op*(.99-i*.18))
 }
}
function burst(x,y,rad,ratio,n=12,angle=0,col=paper){
 let points=[]
 for(let i=0;i<2*n;i++){
  let rr=rad*(i%2?.49+.07*sin(i*37):1+.125*sin(i*22.13))
  let a=PI*i/n+angle+.035*sin(i*9)
  points.push([x+cos(a)*rr,y+sin(a)*rr*min(ratio,(sin(a)<0?y+13:751-y)/rad*.90)])
 }
 path(points,col,null,1,true)
}
const hits=[[2,0,.24,0],[12,2,.29,1],[16,2,.22,0],[19.12,2,.22,1],[21,3,.22,0],[22.84,2,.22,0],[27,4,.38,1],[35.92,0,.23,1],[38.16,4,.31,1],[41,1,.21,0],[41.92,0,.21,0],[42.84,1,.21,0],[43.52,0,.21,0],[48,4,.19,1],[49.24,4,.19,1],[50.28,4,.19,1],[51.2,4,.19,1],[52,4,.22,1],[55,5,.36,0],[60.12,4,.27,1],[61.52,4,.17,1],[69,6,.45,1]]
function accents(t,p,L,above=false){
 for(let [b,id,duration,ground] of hits){
  let u=(t-b)/duration
  if(u<-.0001||u>1)continue
  let q=pose(b),l=rig(q),focus=id<4?tip(q,l,id):world(q,l.B)
  if(!above&&[27,55,60.12,69].includes(b)&&t-b<.105){
   let w=b===27?642:b===69?640:500,ratio=b===27?.31:b===69?.65:.72
   let y=b===27?63:b===69?269:b===55?417:215
   g.save();g.globalAlpha=.92*(1-.68*ease(u,0,.29));g.beginPath();g.rect(-795,-15,1590,790);g.clip()
   burst(focus[0],y,w*(1+u*.24),ratio,16,.12,paper)
   burst(focus[0],y,w*.81,ratio*.81,16,.21,sun)
   g.restore()
  }
  if(!above&&ground){
   let center=id===4||id===6?focus[0]:focus[0]
   let width=id===4||id===6?261:120
   if(b===27||b===69)width=492
   for(let j of [-1,1]){
    let fx=center+j*width*(.76+u*.36)
    let v=u**.56
    if(b===69&&j>0)fx=center+270+u*71
    tx(fx,8,0,j,1)
    g.globalAlpha=1-u
    for(let i=0;i<3;i++){
     let a= .105+i*.35,x=22+v*62,length=71*(1-v*.81)*(i===2?.64:1)
     let mid=at(x+length,a)
     path([at(x,a),add(mid,at(7,a+1.6)),at(x+length+13,a),add(mid,at(-7,a+1.6))],paper,null,0,true)
    }
    end()
   }
  }
  if(above&&!ground&&id<4){
   if(b===2)focus=tip(q,l,1,1)
   let a=arg(sub(focus,world(q,l.B)))
   for(let i=-1;i<=1;i++){
    let z=a+i*.67,rad=(b===2?23:78)+u*47,du=34*(1-u)
    let pt=add(focus,at(rad,z))
    if(pt[1]+du>752||pt[1]<12)continue
    line(pt,add(pt,at(du,z)),paper,7*(1-u))
   }
  }
 }
 if(above&&t>69.57&&t<70.67){
  let u=(t-69.57)/1.1,v=pulse(u,.35,.205),pt=add(tip(p,L,1,1),[25,29])
  if(v>.02){
   spark(...pt,59*v,paper,u*.8)
   spark(...pt,30*v,sun,u*.8)
   spark(pt[0]+60,pt[1]-35,23*pulse(u,.53,.14),paper,.36)
  }
 }
}

const {createCanvas}=require('@napi-rs/canvas'),d=require('./dance.js')
let [w,n,first,last,delta,name='board',sch=0,...times]=process.argv.slice(2)
w=+w;n=+n;first=+first;last=+last;delta=+delta;sch=+sch
let h=Math.round(w*9/16)
if(times.length==0)for(let i=first;i<=last+.0001;i+=delta)times.push(i)
d.init(w,sch)
let c=createCanvas(n*w,Math.ceil(times.length/n)*h),g=c.getContext('2d');g.font='13px sans-serif'
for(let i=0;i<times.length;i++){
 let x=(i%n)*w,y=Math.floor(i/n)*h,t=+times[i]
 g.drawImage(d.render(t,sch),x,y)
 g.fillStyle='#112442';g.fillText(t.toFixed(2),x+8,y+18)
}
c.savePng(name+'.png')

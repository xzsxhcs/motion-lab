const d=require('./dance'),fs=require('fs')
let [size,from,to]=process.argv.slice(2).map(Number)
d.init(size)
const t0=Date.now()
for(let i=from;i<to;i++){
 let canvas=d.render(i/25),buf=canvas.data()
 for(let j=0;j<buf.length;)j+=fs.writeSync(1,buf,j,buf.length-j)
 if(i%120===0)console.error(i,((Date.now()-t0)/1000).toFixed(1),Math.round(process.memoryUsage().rss/1024/1024))
}

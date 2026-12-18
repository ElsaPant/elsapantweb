(()=>{
 const canvas=document.querySelector('#ribbon'),ctx=canvas.getContext('2d')
 const mobile=matchMedia('(max-width: 760px), (pointer: coarse)').matches
 const count=mobile?216:520, sides=mobile?32:76
 const size=mobile?800:1200
 canvas.width=canvas.height=size
 ctx.setTransform(size/10,0,0,size/10,size/2,size/2)
 const {sin,cos,PI}=Math
 // Two laps with three half-twists per lap join both strands into one loop.
 const vertices=[[0,-3.85],[3.82,2.77],[-3.82,2.77]]
 function point(t){
   const phase=t*3/PI,side=Math.floor(phase),u=phase-side
   const prev=vertices[(side+2)%3],corner=vertices[side%3],next=vertices[(side+1)%3]
   const bend=.19
   const axis=k=>{
     const incoming=corner[k]-prev[k],outgoing=next[k]-corner[k]
     if(u<bend){
       const f=u/bend
       return [corner[k]+bend*.5*(outgoing*f*f-incoming*(1-f)**2),incoming*(1-f)+outgoing*f]
     }
     return [corner[k]+(u-bend*.5)*outgoing,outgoing]
   }
   const [x,dx]=axis(0),[y,dy]=axis(1)
   const twist=3*t-PI*bend/2,offset=.49*cos(twist)/Math.hypot(dx,dy)
   return [x+dy*offset,y-dx*offset,.67*sin(twist)]
 }
 const segments=[]
 for(let i=0;i<count;i++){
   const t=i*2*PI/count,[x,y,z]=point(t),[a,b,c]=point(t+.001)
   const d=Math.hypot(a-x,b-y,c-z),u=(a-x)/d,v=(b-y)/d,w=(c-z)/d,r=Math.hypot(u,v)
   segments.push(Array.from({length:sides},(_,j)=>{
     const f=j*PI*2/sides+t*3, s=cos(f)*.42,h=sin(f)*.42
     return [x+(-s*v-h*u*w)/r,y+(s*u-h*v*w)/r,z+h*r]
   }))
 }
 function draw(time){
   const angle=.075*sin(time*.00036), tilt=.12+.14*cos(time*.00045)
   const lines=segments.map(row=>row.map(([x,y,z])=>{
     const h=y*cos(tilt)-z*sin(tilt)
     return [x*cos(angle)-h*sin(angle),x*sin(angle)+h*cos(angle),z*cos(tilt)+y*sin(tilt)]
   }))
   ctx.clearRect(-5,-5,10,10)
   const order=lines.map((row,i)=>i).sort((a,b)=>lines[a][0][2]+lines[a][sides/2][2]-lines[b][0][2]-lines[b][sides/2][2])
   for(const i of order){
     const row=lines[i],next=lines[(i+1)%lines.length]
     let left=0,right=0
     for(let j=1;j<sides;j++){
       if(row[j][2]>row[right][2])right=j
       if(row[j][2]<row[left][2])left=j
     }
     const start=(right+3*sides/4)%sides,end=(right+sides/4)%sides
     ctx.beginPath()
     for(let j=0;j<=sides/2;j++)ctx.lineTo(...row[(start+j)%sides])
     for(let j=sides/2;j>=0;j--)ctx.lineTo(...next[(start+j)%sides])
     ctx.closePath()
     ctx.lineWidth=12.48/count
     ctx.fillStyle=ctx.strokeStyle='#470518'
     ctx.fill();ctx.stroke()
     for(let k=0;k<=sides/2;k++){
       const j=(start+k)%sides,[x,y,z]=row[j]
       const shine=Math.pow(.5+.5*cos(k*(18.24/sides)+i*6*PI/count-time*.00055),4)
       ctx.strokeStyle='hsl('+(350+shine*12)+' 94% '+(32+z*9+shine*27)+'%)'
       ctx.lineWidth=1.14/sides
       ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(...next[j]);ctx.stroke()
     }
   }
 }
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 const gate=document.querySelector('#arrival')
 let last=-Infinity,visible=false,raf
 function frame(t){
   if(t-last>48){draw(t*1.25);last=t}
   if(!motion.matches)raf=requestAnimationFrame(frame)
 }
 function sync(){
   cancelAnimationFrame(raf)
   if(visible&&!document.hidden&&!gate?.open)raf=requestAnimationFrame(frame)
 }
 gate?.addEventListener('close',sync)
 document.addEventListener('visibilitychange',sync)
 motion.addEventListener('change',sync)
 new IntersectionObserver(([entry])=>{
   visible=entry.isIntersecting
   sync()
 }).observe(canvas)
})()

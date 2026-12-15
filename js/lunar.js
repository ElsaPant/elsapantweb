(()=>{
 const root=document.querySelector('.mission'), q=s=>root.querySelector(s)
 const form=q('#transmit'),intro=q('.launch-copy'),replay=q('.replay')
 const reduced=matchMedia('(prefers-reduced-motion:reduce)')
 const sky=document.querySelector('#constellations'),ctx=sky.getContext('2d')
 let route=[],length=0,width,height,visible=false,raf,last=-100
 function resize(){
   width=sky.clientWidth;height=sky.clientHeight
   const scale=Math.min(devicePixelRatio,2)
   sky.width=width*scale;sky.height=height*scale;ctx.setTransform(scale,0,0,scale,0,0)
   const top=42,bottom=height-40
   const points=[[.02,top],[.21,top-19],[.42,top+8],[.66,top-22],[.98,top],[.965,height*.44],[.985,bottom],[.72,bottom+17],[.48,bottom-10],[.23,bottom+15],[.018,bottom],[.035,height*.59]].map(([x,y])=>[Math.max(11,Math.min(width-11,x*width)),y])
   length=0
   route=points.map(([x,y],i)=>{
     const [a,b]=points[(i+1)%points.length],dx=a-x,dy=b-y
     const start=length,size=Math.hypot(dx,dy)
     length+=size
     return {x,y,dx,dy,start,size}
   })
   paint(0)
 }
 function paint(t){
   if(!length)return
   const light=document.documentElement.dataset.theme==='light'
   ctx.clearRect(0,0,width,height)
   ctx.strokeStyle=light?'#a00a37':'#ff627e'
   ctx.fillStyle=light?'#ae1033':'#ffb2b9'
   for(const a of route){
     ctx.globalAlpha=.22
     ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(a.x+a.dx,a.y+a.dy);ctx.stroke()
     ctx.globalAlpha=.6
     ctx.beginPath();ctx.arc(a.x,a.y,1.35,0,Math.PI*2);ctx.fill()
   }
   for(let star=0;star<3;star++){
   const head=t*.085+length*star/3
   ctx.save()
   ctx.shadowColor='#ff2248';ctx.shadowBlur=9
   for(let i=32;i>=0;i--){
     const d=(head-i+length)%length
     const a=route.find(seg=>d<seg.start+seg.size)
     const u=(d-a.start)/a.size,x=a.x+a.dx*u,y=a.y+a.dy*u
     ctx.globalAlpha=(1-i/32)**2
     if(i){ctx.fillRect(x-1,y-1,2,2);continue}
     ctx.fillStyle=light?'#c80e36':'#fff4ee'
     ctx.beginPath()
     ctx.moveTo(x,y-7);ctx.lineTo(x+1.5,y-1.5);ctx.lineTo(x+6,y)
     ctx.lineTo(x+1.5,y+1.5);ctx.lineTo(x,y+7);ctx.lineTo(x-1.5,y+1.5)
     ctx.lineTo(x-6,y);ctx.lineTo(x-1.5,y-1.5);ctx.fill()
   }
   ctx.restore()
   }
 }
 function loop(t){
   if(t-last>40){paint(t);last=t}
   if(visible&&!reduced.matches)raf=requestAnimationFrame(loop)
 }
 function refresh(){cancelAnimationFrame(raf);last=-100;loop(0)}
 new ResizeObserver(resize).observe(sky)
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh()}).observe(sky)
 reduced.addEventListener('change',refresh)
 new MutationObserver(refresh).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']})
 const trigger=q('.launch'),cipher=q('.cipher'),message='Is anybody out there?'
 let busy=false,tick
 function scramble(n=0){
   cipher.textContent=message.slice(0,n)+Array.from(message.slice(n),ch=>ch===' '?' ':'01Δ7F3X90E+/<>#'[Math.floor(Math.random()*15)]).join('')
 }
 function reset(){
   busy=false
   root.classList.remove('decoded','opening','received')
   intro.hidden=false;form.hidden=true;replay.hidden=false
   scramble()
   if(!reduced.matches)tick=setInterval(()=>{if(!document.hidden && root.getBoundingClientRect().top<innerHeight)scramble()},170)
 }
 const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
 async function decode(){
   if(busy)return
   busy=true;clearInterval(tick)
   if(!reduced.matches)for(let i=1;i<message.length;i++){
     scramble(i);await wait(36)
   }
   cipher.textContent=message
   root.classList.add('decoded')
   await wait(1250)
   root.classList.add('opening')
   if(!reduced.matches)await wait(650)
   const focus=document.activeElement===trigger && trigger.matches(':focus-visible')
   intro.hidden=true;form.hidden=false
   root.classList.add('received')
   if(focus)form.querySelector('input').focus({preventScroll:true})
 }
 trigger.onpointerenter=e=>{if(e.pointerType==='mouse')decode()}
 trigger.onclick=decode
 replay.onclick=()=>{reset();trigger.focus({preventScroll:true})}
 reset()
})()

(()=>{
 const list=document.querySelector('.expertise')
 const lines=[...list.querySelectorAll('dt')]
 const ship='<g class="craft" fill="var(--bg)" stroke="currentColor" stroke-width="1.45" stroke-linejoin="round"><path d="M-9 -4L-15 -11L-3 -8L2 -4M-9 4L-15 11L-3 8L2 4"/><path d="M-12 -3L-6 -5H5L16 0 5 5H-6L-12 3ZM5 -5V5M-6 -5V5M-12 -3V3"/><path d="M-3 -2L1 0 -3 2Z" stroke="var(--ink)"/><path d="M-15 -1H-22M-15 2H-19" stroke="var(--ink)"/></g>'
 const resize=new ResizeObserver(entries=>{
   for(const {target,contentRect} of entries){
     const w=contentRect.width
     if(w<50)continue
     const points=[...target.dataset.altitudes].map((n,i)=>[23+(w-41)*i/8,9+Number(n)*2.8])
     const d='M'+points.join('L')
     target.querySelectorAll('path[data-route]').forEach(p=>p.setAttribute('d',d))
     target.style.setProperty('--flight-path','path("'+d+'")')
     target.querySelector('.nodes').innerHTML=points.map(([x,y])=>'<rect x="'+(x-1.6)+'" y="'+(y-1.6)+'" width="3.2" height="3.2"/>').join('')
   }
 })
 const observer=new IntersectionObserver(entries=>{
   for(const e of entries)if(e.isIntersecting){
     e.target.classList.add('online')
     observer.unobserve(e.target)
   }
 },{threshold:.18})
 observer.observe(document.querySelector('.holo'))
 lines.forEach((dt,i)=>{
   const dd=dt.nextElementSibling,row=document.createElement('div')
   row.className='flight-row'
   dt.dataset.title=dt.textContent
   dt.style.setProperty('--sweep',i*.78+'s')
   const [delay,duration]=[[0,5.6],[1.35,4.2],[.55,6.3],[2.1,5.1],[1,3.8]][i]
   row.style.setProperty('--delay',delay+'s')
   row.style.setProperty('--duration',duration+'s')
   dt.before(row);row.append(dt,dd)
   const text=document.createElement('span')
   text.textContent=dd.textContent;dd.replaceChildren(text)
   dd.insertAdjacentHTML('beforeend','<svg class="route" aria-hidden="true"><path data-route opacity=".24"/><path data-route class="burn" pathLength="1"/><g class="nodes"/>'+ship+'</svg>')
   const svg=dd.lastElementChild
   const rocket=svg.querySelector('.craft')
   for(let j=0;j<12;j++){
     const star=document.createElementNS(svg.namespaceURI,'path')
     star.setAttribute('class','engine-spark')
     star.setAttribute('d','M0 -5L1 -1 4 0 1 1 0 5 -1 1 -4 0 -1 -1Z')
     star.style.setProperty('--lag',(j+1)*44+'ms')
     star.style.setProperty('--size',(1-j/14)*(j%3===0?1:.6))
     star.style.setProperty('--drift',((j%2?1:-1)*(2+j%5))+'px')
     svg.insertBefore(star,rocket)
   }
   svg.dataset.altitudes=['616235416','524613524','362514631','624153625','351624513'][i]
   rocket.addEventListener('animationstart',event=>{
     if(event.animationName!=='flyPath'||row.dataset.decoded)return
     row.dataset.decoded='true'
     const originals=[dt,text].map(el=>el.textContent)
     const groups=[dt,text].map((el,k)=>{
       const letters=Array.from(originals[k],ch=>{
         if(ch===' ')return ch
         const glyph=document.createElement('span')
         glyph.className='encoded'
         glyph.textContent=ch
         return glyph
       })
       el.replaceChildren(...letters)
       return letters
     })
     row.classList.add('reading')
     const start=performance.now()
     const timer=setInterval(()=>{
       const t=(performance.now()-start)/(duration*1000)
       groups.forEach((letters,k)=>letters.forEach((letter,j)=>{
         if(typeof letter==='string'||!letter.className)return
         if(t>.06+k*.04+.79*j/letters.length){
           letter.className=''
           letter.removeAttribute('data-code')
         }else letter.dataset.code='01Δ7F3X90E'[Math.floor(Math.random()*10)]
       }))
       if(t>=.91||matchMedia('(prefers-reduced-motion: reduce)').matches){
         clearInterval(timer)
         dt.textContent=originals[0];text.textContent=originals[1]
         row.classList.remove('reading')
       }
     },74)
   })
   let ready=false
   rocket.addEventListener('animationend',e=>{
     if(e.animationName==='flyPath'||e.animationName==='refly'){
       ready=true
       row.classList.add('arrived')
     }
   })
   row.addEventListener('pointerenter',e=>{
     if(!ready||e.pointerType!=='mouse')return
     ready=false
     row.classList.toggle('relaunch')
   })
   resize.observe(svg);observer.observe(row)
 })
})()

// Project a braided triangular mesh into the glass above the profile.
;(()=>{
 const panel=document.querySelector('.holo'),canvas=panel.querySelector('.projection')
 const g=canvas.getContext('2d'),motion=matchMedia('(prefers-reduced-motion:reduce)')
 const {cos,sin,PI}=Math, tau=2*PI
 let w,h,visible=false,id,last=-100,px=0,py=0
 const vertices=[[0,-.96],[.95,.66],[-.95,.66]]
 function point(i){
   const t=(i+480)%480/80,k=Math.floor(t),u=t-k
   const a=vertices[k%3],b=vertices[(k+1)%3],c=vertices[(k+2)%3]
   const v=u/.22
   const axis=j=>u<.22?a[j]+.11*((c[j]-a[j])*(1-v)**2+(b[j]-a[j])*v*v):a[j]+(b[j]-a[j])*(u-.11)
   return [axis(0),axis(1),.23*sin(PI*(t-.11))]
 }
 const mesh=Array.from({length:480},(_,i)=>{
   const [x,y,z]=point(i),a=point(i-1),b=point(i+1)
   const f=Math.atan2(b[1]-a[1],b[0]-a[0]),r=.107*cos(PI*(i/80-.11))
   return Array.from({length:16},(_,j)=>{
     const q=j*tau/16,s=r+.068*cos(q)
     return [x+s*sin(f),y-s*cos(f),z+.068*sin(q)]
   })
 })
 function draw(ms){
   const t=ms/1000,light=document.documentElement.dataset.theme==='light'
   const red=light?'#b0002a':'#ff3856',hot=light?'#d41239':'#ffadb2'
   const scale=Math.min(h*.403,w*.39),yaw=.72*sin(t*.71)+px*.46,pitch=.2*cos(t*.93)+py*.25
   const cy=h*.46+sin(t*1.6)*3
   g.clearRect(0,0,w,h)
   function project([x,y,z]){
     const a=x*cos(yaw)+z*sin(yaw),b=z*cos(yaw)-x*sin(yaw)
     const depth=y*sin(pitch)+b*cos(pitch),p=scale/(1-depth*.19)
     return [w/2+a*p,cy+(y*cos(pitch)-b*sin(pitch))*p,depth]
   }
   const base=h*.895
   const glow=g.createRadialGradient(w/2,base,0,w/2,base,scale*1.12)
   glow.addColorStop(0,red+'55');glow.addColorStop(1,red+'00')
   g.fillStyle=glow;g.beginPath();g.moveTo(w/2-25,base);g.lineTo(w/2-scale,h*.15);g.lineTo(w/2+scale,h*.15);g.lineTo(w/2+25,base);g.fill()
   for(let i=0;i<4;i++){
     g.beginPath();g.ellipse(w/2,base,scale*(.29+i*.18),3+i*2.7,0,0,tau)
     g.strokeStyle=i===0?hot:red;g.globalAlpha=1-i*.19;g.lineWidth=i===0?2:1
     g.setLineDash(i===2?[14,5,2,4]:[]);g.lineDashOffset=-24*t;g.stroke()
   }
   g.setLineDash([])
   const dissolve=motion.matches?0:Math.pow(Math.max(0,cos(t*.55+PI)),16)
   const rows=mesh.map(row=>row.map(project))
   const order=rows.map((_,i)=>i).sort((a,b)=>rows[a][0][2]-rows[b][0][2])
   for(const i of order){
     const row=rows[i],next=rows[(i+1)%480],z=row[0][2]
     const shine=(.5+.5*cos(i*tau/80-t*3))**6
     g.strokeStyle=shine>.65?hot:red
     g.globalAlpha=(.36+.19*z+.23*shine)*(1-dissolve)
     g.lineWidth=.85;g.beginPath()
     for(const p of row)g.lineTo(p[0],p[1])
     g.closePath()
     for(let j=0;j<16;j+=2){g.moveTo(row[j][0],row[j][1]);g.lineTo(next[j][0],next[j][1])}
     g.stroke()
     if(i%3===0||dissolve>.02){
       const [x,y]=row[i%16]
       g.globalAlpha=.5+.48*sin(i*7+t*3);g.fillStyle=hot
       g.fillRect(x+dissolve*scale*sin(i*11+t),y+dissolve*scale*.72*cos(i*19+t),1.6,1.6)
     }
   }
   for(let i=0;i<64;i++){
     const phase=(i*.618+t*.16)%1,x=w/2+sin(7*i+t)*scale*(.45+phase)
     g.globalAlpha=sin(PI*phase)*.72;g.fillStyle=red
     g.fillRect(x,base-phase*base,1.5,1.5)
   }
   g.globalAlpha=1
 }
 function frame(t){
   if(t-last>32){draw(t);last=t}
   if(visible&&!motion.matches)id=requestAnimationFrame(frame)
 }
 function refresh(){cancelAnimationFrame(id);last=-100;if(visible&&w)frame(performance.now())}
 new ResizeObserver(()=>{
   const d=Math.min(devicePixelRatio,2)
   w=canvas.clientWidth;h=canvas.clientHeight;canvas.width=w*d;canvas.height=h*d;g.setTransform(d,0,0,d,0,0);refresh()
 }).observe(canvas)
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;refresh()}).observe(canvas)
 motion.addEventListener('change',refresh)
 new MutationObserver(refresh).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']})
 function tilt(x,y){
   px=x;py=y;panel.style.setProperty('--pitch',-y*1.4+'deg');panel.style.setProperty('--yaw',x*2+'deg')
 }
 panel.onpointermove=e=>{
   if(motion.matches||e.pointerType!=='mouse')return
   const r=panel.getBoundingClientRect()
   tilt((e.clientX-r.left)*2/r.width-1,(e.clientY-r.top)*2/r.height-1)
 }
 panel.onpointerleave=()=>tilt(0,0)
})()

// Follow the actual scan animation, including after resizing or font loading.
;(()=>{
 const panel=document.querySelector('.holo')
 const words=[],motion=matchMedia('(prefers-reduced-motion: reduce)')
 for(const block of panel.querySelectorAll('h3,p,li,li > span')){
   for(const node of [...block.childNodes]){
     if(node.nodeType!==3)continue
     const parts=node.data.split(/(\s+)/).map(token=>{
       if(!token.trim())return token
       const word=document.createElement('span')
       word.className='scan-word'
       word.dataset.copy=word.textContent=token
       words.push(word)
       return word
     })
     node.replaceWith(...parts)
   }
 }
 let positions=[],id,active=false,scan,last=-100
 function measure(){
   positions=words.map(word=>{
     const parent=word.offsetParent
     const top=word.offsetTop+(parent===panel?0:parent.offsetTop)
     return (top+word.offsetHeight/2)/panel.clientHeight
   })
 }
 function update(t){
   if(!active||motion.matches)return
   id=requestAnimationFrame(update)
   if(t-last<42)return
   last=t
   if(!scan||scan.playState==='idle')scan=panel.getAnimations({subtree:true}).find(a=>a.animationName==='project')
   if(!scan)return
   const elapsed=scan.currentTime%13000
   words.forEach((word,i)=>{
     const age=elapsed-1300-(positions[i]+.1)*6890/1.2
     const x=(word.offsetLeft+(word.offsetParent===panel?0:word.offsetParent.offsetLeft))/panel.clientWidth
     const progress=(age-90-x*340)/220
     const decoding=age>=0&&progress<1
     if(decoding){
       const n=word.textContent.length
       word.dataset.code=Array.from({length:n*2},()=>'01Δ7F3X90E'[Math.floor(Math.random()*10)]).join('')
       word.style.setProperty('--typed',Math.max(0,Math.floor(progress*n))*100/n+'%')
     }
     word.classList.toggle('decoding',decoding)
   })
 }
 function restart(){
   cancelAnimationFrame(id)
   words.forEach(w=>w.classList.remove('decoding'))
   measure();update(performance.now())
 }
 new ResizeObserver(measure).observe(panel)
 document.fonts.ready.then(measure)
 new IntersectionObserver(([entry])=>{active=entry.isIntersecting;restart()}).observe(panel)
 motion.addEventListener('change',restart)
})()

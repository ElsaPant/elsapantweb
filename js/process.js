(()=>{
 const root=document.querySelector('#experience')
 const get=s=>root.querySelector(s)
 const board=get('.optics'),steps=get('.steps'),cards=[...steps.children]
 const next=get('.advance'),hint=get('.assist'),reset=get('.restart'),skip=get('.bypass')
 // Entry, intended turning points and receiver. Coordinates are in grid units.
 const paths=[
 [[0,4],[2,4],[2,2],[6,2]],
 [[0,2],[1,2],[1,4],[4,4],[4,1],[6,1]],
 [[0,5],[2,5],[2,1],[4,1],[4,3],[6,3]],
 [[0,3],[1,3],[1,1],[4,1],[4,5],[2,5],[2,4],[6,4]],
 [[0,1],[5,1],[5,3],[1,3],[1,5],[3,5],[3,2],[4,2],[4,4],[6,4]]
 ]
 const grid=n=>n*100+50
 const number=n=>String(n+1).padStart(2,'0')
 let level=0,count=0,moves,mirrors,goal,won,source
 function show(i){
   get('.readout').innerHTML='<b>'+number(i)+' · '+cards[i].querySelector('h3').textContent+'</b>'+cards[i].querySelector('p').textContent
 }
 const tabs=cards.map((card,i)=>{
   const tab=document.createElement('button')
   tab.onclick=()=>show(i)
   get('.track').append(tab)
   return tab
 })
 function progress(){
   tabs.forEach((tab,i)=>{
     tab.disabled=i>=count
     tab.classList.toggle('active',i===level)
     tab.textContent=i<count?'✓ '+number(i):number(i)
     tab.setAttribute('aria-label',i<count?'Review '+cards[i].querySelector('h3').textContent:'Step '+number(i)+' locked')
   })
   get('.level').textContent='Level '+number(level)+' / 05 · '+count+' unlocked'
 }
 function trace(){
   let [x,y]=source,dx=1,dy=0
   const points=[[x,y]]
   let first
   for(let i=0;i<120;i++){
     x+=dx;y+=dy
     if(x<=0||x>=6||y<=0||y>=6){points.push([x,y]);break}
     const mirror=mirrors.find(m=>m.x===x&&m.y===y)
     if(!mirror)continue
     points.push([x,y])
     if(!first&&mirror.sign!==mirror.solution)first=mirror
     const k=mirror.sign
     ;[dx,dy]=[dy*k,dx*k]
   }
   board.querySelectorAll('polyline').forEach(line=>line.setAttribute('points',points.map(p=>p.map(grid).join(',')).join(' ')))
   won=x===goal[0]&&y===goal[1]
   get('.readout').textContent=moves+(moves===1?' move · ':' moves · ')+(first?'Follow the beam from the left.':'Find the diamond.')
   if(won){
     if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
       for(let n=0;n<28;n++){
         const spark=document.createElement('span')
         spark.className='spark'
         spark.style.left=grid(goal[0])/7+'%'
         spark.style.top=grid(goal[1])/6+'%'
         board.append(spark)
         const radius=board.clientWidth*(.06+Math.random()*.23)
         const angle=1.1+Math.random()*4.1
         spark.animate([{opacity:1},{transform:'translate('+Math.cos(angle)*radius+'px,'+Math.sin(angle)*radius+'px)',opacity:0}],{duration:500+Math.random()*500,easing:'ease-out'}).onfinish=()=>spark.remove()
       }
     }
     count=level+1
     board.querySelector('.target').classList.add('lit')
     board.querySelector('.target').setAttribute('fill','#ffbf7f')
     mirrors.forEach(m=>m.button.disabled=true)
     show(level)
     progress()
     next.hidden=false
     next.textContent=count===5?'Play again ↻':'Next level →'
     get('.console h3').textContent=count===5?'All steps unlocked':'Step unlocked'
     get('.guide').textContent='Path complete in '+moves+(moves===1?' move.':' moves.')+' Select a checked step to revisit it.'
     reset.hidden=hint.hidden=true
     next.focus({preventScroll:true})
   }
   return first
 }
 function start(){
   const path=paths[level]
   source=path[0];goal=path[path.length-1]
   moves=0;won=false
   next.hidden=true;hint.hidden=reset.hidden=false
   get('.console h3').textContent='Light the path'
   get('.guide').textContent='Rotate the mirrors to guide the red beam into the diamond. Tap a mirror or use Tab and Enter.'
   progress()
   let dots=''
   for(let i=1;i<=5;i++)for(let j=1;j<=5;j++)dots+='<circle cx="'+grid(i)+'" cy="'+grid(j)+'" r="4" fill="#986875"/>'
   board.innerHTML=`<svg viewBox="0 0 700 600" aria-hidden="true">
   <rect x="100" y="100" width="500" height="400" rx="36" fill="#150e1780" stroke="#573040"/>
   ${dots}
   <g class="beam" fill="none" stroke-linejoin="round"><polyline stroke="#fa153f" stroke-width="10"/><polyline stroke="#ffb5af" stroke-width="4"/><polyline class="current" stroke="white" stroke-width="5"/></g>
   <g transform="translate(50 ${grid(source[1])})"><circle r="25" fill="#c81536" stroke="#ff879e" stroke-width="3"/><path d="M-6 -11L10 0 -6 11Z" fill="white"/></g>
   <g transform="translate(650 ${grid(goal[1])})"><path class="target" d="M0 -32L28 0 0 32 -28 0Z" stroke="#ffcf97" stroke-width="5" fill="#361826"/><path d="M0 -14L12 0 0 14 -12 0Z" fill="#fff1cd"/></g></svg>`
   mirrors=path.slice(1,-1).map(([x,y],i)=>{
     const [a,b]=path[i],[c,d]=path[i+2]
     const solution=Math.sign((c-a)*(d-b))
     const button=document.createElement('button')
     const m={x,y,solution,button,sign:i%3===1&&level>0?solution:-solution}
     button.style.left=grid(x)/7+'%'
     button.style.top=grid(y)/6+'%'
     function paint(){
       button.style.setProperty('--angle',m.sign*45+'deg')
       button.setAttribute('aria-label','Rotate mirror, row '+y+', column '+x+', '+(m.sign===1?'descending':'ascending'))
     }
     button.onclick=()=>{
       if(won)return
       mirrors.forEach(item=>item.button.classList.remove('hint'))
       m.sign*=-1;moves++;paint();trace()
     }
     paint();board.append(button);return m
   })
   trace()
 }
 hint.onclick=()=>{
   const m=trace()
   if(!m)return
   m.button.classList.add('hint')
   m.button.focus({preventScroll:true})
   get('.readout').textContent='Turn the highlighted mirror in row '+m.y+', column '+m.x+'.'
 }
 reset.onclick=start
 next.onclick=()=>{
   level=(level+1)%paths.length
   if(!level)count=0
   start()
   mirrors[0].button.focus({preventScroll:true})
 }
 skip.onclick=()=>{
   steps.hidden=!steps.hidden
   skip.textContent=steps.hidden?'Read all steps without playing ↓':'Hide process notes ↑'
   if(!steps.hidden)steps.scrollIntoView({block:'nearest'})
 }
 start()
 steps.hidden=true
 get('.arcade').hidden=false
})()

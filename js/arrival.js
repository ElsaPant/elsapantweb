(()=>{
 const gate=document.querySelector('#arrival')
 if((location.hash&&location.hash!=='#home')||!gate.showModal)return
 const q=s=>gate.querySelector(s),button=q('button')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let seed=127,started=false
 const random=()=>((seed=seed*16807%2147483647)/2147483647)
 let stars='',ticks='',mesh='',prev
 for(let i=0;i<290;i++){
   const x=random()*2800-1400,y=40+random()*435
   if(Math.abs(x)<130)continue
   stars+='<circle cx="'+x+'" cy="'+y+'" r="'+(.3+random()*.95)+'" opacity="'+(.15+random()*.65)+'"/>'
 }
 for(let y=-120;y<=120;y+=10){
   const n=y%40?7:17
   ticks+='M-224 '+y+'h'+n+'M224 '+y+'h-'+n
 }
 for(let r=0;r<20;r++){
   const row=[]
   for(let c=-60;c<=60;c++){
     const x=c*(25+r*1.6),ridge=Math.min(1,Math.abs(x)/295)**2
     const y=490+r*4+r*r*.34-ridge*(66+28*Math.sin(c*.54+r*.37)+random()*48)*Math.max(0,1-r/15)
     row.push([x,Math.round(y)])
   }
   mesh+='M'+row.join('L')
   if(prev)row.forEach((p,i)=>{mesh+='M'+p+'L'+prev[i];if(i)mesh+='L'+row[i-1]})
   prev=row
 }
 q('.gridMoon').innerHTML='<path d="'+mesh+'"/>'
 q('.dustSky').innerHTML=stars
 q('.altitude').innerHTML='<path d="'+ticks+'"/>'
 function enter(){
   gate.close()
   const home=document.querySelector('#home')
   home.tabIndex=-1
   home.focus({preventScroll:true})
   if(!reduced.matches)document.querySelector('.intro').animate([{opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'none'}],{duration:540,easing:'ease-out'})
 }
 async function takeOff(){
   if(started)return
   started=true
   if(reduced.matches||!gate.animate){enter();return}
   const fade=(el,duration)=>el.animate([{opacity:1},{opacity:0}],{duration,fill:'forwards'})
   fade(button,300);fade(q('.guidance'),750)
   const rocket=q('.ship-drop')
   q('.exhaust').animate([{opacity:0},{opacity:1}],{duration:190,fill:'forwards'})
   const flight=rocket.animate([
     {transform:'translate(0,0)'},{transform:'translate(-1px,-1px)',offset:.08},
     {transform:'translate(1px,-3px)',offset:.14,easing:'cubic-bezier(.58,.01,.89,.66)'},
     {transform:'translate(0,-635px)'}
   ],{duration:1760,fill:'forwards'})
   for(let i=0;i<56;i++){
     const spark=document.createElementNS('http://www.w3.org/2000/svg','path')
     spark.setAttribute('d','M-2 0H2M0 -2V2')
     q('.impact').append(spark)
     const x=(random()-.5)*520
     spark.animate([{transform:'none'},{transform:'translate('+x*.65+'px,-'+(random()*65+5)+'px)'},{transform:'translate('+x+'px,12px)',opacity:0}],{duration:400+random()*440,fill:'forwards',easing:'ease-out'})
   }
   q('.landing-wave').animate([{transform:'scale(1)',opacity:1},{transform:'scale(5)',opacity:0}],{duration:660})
   await flight.finished
   const glitch=document.createElement('div')
   glitch.className='screen-break'
   glitch.setAttribute('aria-hidden','true')
   for(let i=0;i<26;i++){
     const strip=document.createElement('i')
     strip.style.cssText='top:'+random()*100+'%;height:'+(random()*6+.25)+'%;--shift:'+(random()-.5)*95+'px;animation-delay:-'+random()*.2+'s'
     glitch.append(strip)
   }
   document.body.append(glitch)
   glitch.onanimationend=e=>{if(e.target===glitch)glitch.remove()}
   await gate.animate([{transform:'none'},{transform:'translateX(-1.5%) skewX(2deg)',opacity:.78},{transform:'translateX(2%)',opacity:.5},{opacity:0}],{duration:190,easing:'steps(5)',fill:'forwards'}).finished
   enter()
 }
 button.onclick=takeOff
 gate.oncancel=e=>{e.preventDefault();if(!started)enter()}
 gate.showModal()
})()

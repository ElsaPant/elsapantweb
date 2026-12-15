(()=>{
 const stage=document.querySelector('.fura-stage')
 const sheep=stage.querySelector('.fura-sheep')
 stage.onclick=()=>{
   const still=matchMedia('(prefers-reduced-motion: reduce)').matches
   if(!still)sheep.animate([{scale:'1'},{scale:'1.1 .86'},{scale:'.95 1.06'},{scale:'1'}],500)
   stage.querySelectorAll('i').forEach(item=>item.remove())
   for(let j=0;j<(still?1:14);j++){
     const heart=document.createElement('i')
     heart.setAttribute('aria-hidden','true')
     heart.textContent=j%3?'✦':'♥'
     stage.append(heart)
     const angle=j*Math.PI/7
     const radius=stage.clientWidth*(.29+Math.random()*.15)
     const transform=still?'none':'translate('+radius*Math.cos(angle)+'px,'+radius*Math.sin(angle)*.8+'px) scale(1.6)'
     heart.animate([{opacity:1},{transform,opacity:0}],{duration:1100,easing:'ease-out'}).onfinish=()=>heart.remove()
   }
 }
})()

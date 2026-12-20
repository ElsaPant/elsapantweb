(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const bursts=new Set()
 const toggle=document.querySelector('#sfx')
 let audio,bus
 // Exploration Theme by Cleyton Kauffman, CC0, https://opengameart.org/content/exploration-theme
 const music=new Audio()
 music.preload='none'
 music.autoplay=false
 music.loop=true
 music.volume=.32
 let enabled=true,away=document.hidden,fallback=false,failed=false,playing=false
 function sync(){
   toggle.setAttribute('aria-pressed',String(enabled))
   toggle.title=enabled?'Turn off background music':'Turn on background music'
 }
 function startMusic(){
   if(!music.src||!enabled||away||document.hidden||failed||playing)return
   music.play().catch(error=>{
     if(error.name==='NotAllowedError'&&enabled&&!playing){
       toggle.title='Music enabled. Your browser requires interaction before playback.'
     }
   })
 }
 function suspend(){
   music.autoplay=false
   away=true
   playing=false
   music.pause()
   sync()
 }
 function resume(){
   if(document.hidden)return
   away=false
   startMusic()
 }
 music.addEventListener('playing',()=>{
   if(!enabled||away||document.hidden){music.pause();return}
   playing=!music.paused
   sync()
 })
 music.addEventListener('pause',()=>{if(music.paused)playing=false;sync()})
 music.addEventListener('waiting',()=>{playing=false;sync()})
 music.addEventListener('error',()=>{
   playing=false
   if(fallback){failed=true;sync();return}
   fallback=true
   music.src='exploration.ogg'
   startMusic()
 })
 // Wait for a user gesture before fetching the soundtrack.
 function loadMusic(){
   if(!music.src)music.src='exploration.mp3'
 }
 for(const type of ['pointerdown','keydown','click']){
   document.addEventListener(type,loadMusic,{once:true,capture:true})
 }
 window.addEventListener('blur',suspend)
 window.addEventListener('focus',resume)
 window.addEventListener('pagehide',suspend)
 window.addEventListener('pageshow',resume)
 document.addEventListener('visibilitychange',()=>document.hidden?suspend():resume())
 function prepareAudio(){
   if(!window.AudioContext)return
   if(!audio){
     audio=new AudioContext()
     bus=audio.createGain()
     bus.gain.value=.038
     bus.connect(audio.destination)
     sync()
   }
   if(audio.state==='suspended')audio.resume().catch(()=>{})
 }
 function play(kind,project=false){
   prepareAudio()
   if(!audio)return
   function tone(from,to,delay,duration,level){
     const t=audio.currentTime+delay,osc=audio.createOscillator(),gain=audio.createGain()
     osc.type='sine'
     osc.frequency.setValueAtTime(from,t)
     osc.frequency.exponentialRampToValueAtTime(to,t+duration)
     gain.gain.setValueAtTime(0,t)
     gain.gain.linearRampToValueAtTime(project?level*2.6:level,t+.004)
     gain.gain.exponentialRampToValueAtTime(.001,t+duration)
     osc.connect(gain).connect(bus)
     osc.start(t);osc.stop(t+duration+.01)
   }
   tone(240,75,0,.085,.85)
   tone(940,620,0,.055,.5)
   if(kind==='action')tone(1175,1320,.035,.13,.36)
   if(kind==='signal'){
     tone(440,880,.025,.18,.55)
     tone(1320,1320,.13,.22,.35)
   }
 }
 sync()
 toggle.onclick=()=>{
   enabled=!enabled
   music.autoplay=enabled&&!document.hidden
   if(enabled&&failed){failed=false;fallback=false;music.src='exploration.mp3'}
   if(enabled)resume()
   else {playing=false;music.pause()}
   sync()
 }
 startMusic()
 function unlock(event){
   if(event.target.closest('#projects button[aria-controls],#veta-file,#veria-file,#prometheus-file,#brand-file,#games-file,#models-file,#art-view'))prepareAudio()
   if(!toggle.contains(event.target)&&event.isTrusted&&enabled&&!playing)resume()
 }
 document.addEventListener('pointerdown',unlock,true)
 document.addEventListener('pointerup',unlock,true)
 document.addEventListener('touchend',unlock,{capture:true,passive:true})
 document.addEventListener('keydown',event=>{
   if(!event.repeat && event.target!==toggle && event.key!=='Escape')resume()
 })
 document.addEventListener('click',event=>{
   if(!toggle.contains(event.target))resume()
   if(event.target.closest('input,textarea,[contenteditable="true"]'))return

   const project=!!event.target.closest('#projects button[aria-controls],#veta-file,#veria-file,#prometheus-file,#brand-file,#games-file,#models-file,#art-view')
   if(toggle.contains(event.target))play('tap')
   else{
     const action=event.target.closest('button,a,summary,[onclick]')
     play(action?.matches('.launch,.lander,#projects button[aria-controls]')?'signal':action||project?'action':'tap',project)
   }
   if(reduced.matches||!event.detail)return
   if(bursts.size>=5){
     const first=bursts.values().next().value
     first.remove();bursts.delete(first)
   }
   const burst=document.createElement('div')
   burst.className='click-stars'
   burst.setAttribute('aria-hidden','true')
   burst.style.left=event.clientX+'px'
   burst.style.top=event.clientY+'px'
   const phase=Math.random()*Math.PI
   for(let i=0;i<9;i++){
     const ray=document.createElement('span')
     const angle=phase+2*Math.PI*i/9
     const distance=38+Math.random()*48
     ray.style.transform='rotate('+angle+'rad)'
     const head=document.createElement('i')
     head.style.setProperty('--diameter',(i%3===0?12:7)+'px')
     ray.append(head);burst.append(ray)
     head.animate([
       {transform:'translateX(2px) scale(.25)',opacity:0},
       {transform:'translateX('+distance*.55+'px) scale(1)',opacity:1,offset:.28},
       {transform:'translateX('+distance+'px) scale(.15)',opacity:0}
     ],{duration:480+Math.random()*300,easing:'ease-out',fill:'both'})
   }
   bursts.add(burst)
   // Let the click open or close its dialog before choosing the top layer.
   requestAnimationFrame(()=>{
     if(!bursts.has(burst))return
     const panel=document.querySelector('dialog[open]')
     if(project && burst.showPopover){
       burst.setAttribute('popover','manual')
       burst.style.cssText+=';margin:0;padding:0;border:0;background:transparent;overflow:visible;right:auto;bottom:auto'
       document.body.append(burst)
       burst.showPopover()
     }else (panel||document.body).append(burst)
   })
   setTimeout(()=>{burst.remove();bursts.delete(burst)},820)
 },true)
})()

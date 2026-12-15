(()=>{
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const observer=new IntersectionObserver(entries=>{
   for(const {target,isIntersecting} of entries){
     target.classList.toggle('flowing',isIntersecting)
   }
 },{rootMargin:'50px'})
 document.querySelectorAll('.intro h1').forEach(title=>{
   title.classList.add('liquid-title')
   observer.observe(title)
 })
})()
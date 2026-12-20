;(()=>{
 for(const folder of document.querySelectorAll('#projects button[aria-controls]')){
   const file=document.getElementById(folder.getAttribute('aria-controls'))
   folder.onclick=()=>{file.showModal();file.scrollTop=0}
   file.querySelector('.file-bar button').onclick=()=>file.close()
   file.addEventListener('click',event=>{if(event.target===file)file.close()})
 }
 if(location.hash==='#portfolio')location.replace('#projects')
})()
;(()=>{
 const viewer=document.querySelector('#art-view'), pic=viewer.querySelector('img')
 let group,index
 function show(i){
   index=(i+group.length)%group.length
   const item=group[index],thumb=item.querySelector('img')
   pic.alt=thumb.alt
   pic.src=thumb.src
   viewer.querySelector('small').textContent=(index+1)+' / '+group.length+'　'+thumb.alt
   viewer.querySelector('a').href=item.dataset.original
   if(!viewer.open)viewer.showModal()
   const full=new Image()
   full.onload=()=>{if(viewer.open&&group[index]===item)pic.src=full.src}
   full.src=item.dataset.original
 }
 document.querySelectorAll('.brand-grid,.model-grid').forEach(grid=>{
   const items=[...grid.children]
   items.forEach((item,i)=>item.onclick=()=>{group=items;show(i)})
 })
 viewer.querySelector('.file-bar button').onclick=()=>viewer.close()
 viewer.querySelector('.art-controls button').onclick=()=>show(index-1)
 viewer.querySelector('.art-controls button:last-child').onclick=()=>show(index+1)
 viewer.addEventListener('keydown',e=>{
   if(e.key==='ArrowRight')show(index+1)
   if(e.key==='ArrowLeft')show(index-1)
 })
 viewer.onclick=e=>{if(e.target===viewer)viewer.close()}
 viewer.onclose=()=>pic.removeAttribute('src')
})()

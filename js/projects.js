;(()=>{
 for(const folder of document.querySelectorAll('#projects button[aria-controls]')){
   const file=document.getElementById(folder.getAttribute('aria-controls'))
   folder.onclick=()=>{file.showModal();file.scrollTop=0}
   file.querySelector('.file-bar button').onclick=()=>file.close()
   file.addEventListener('click',event=>{if(event.target===file)file.close()})
 }
 if(location.hash==='#portfolio')location.replace('#projects')
})()

;(()=>{
 const folder=document.querySelector('#veta-folder')
 const file=document.querySelector('#veta-file')
 folder.onclick=()=>{file.showModal();file.scrollTop=0}
 file.querySelector('.file-bar button').onclick=()=>file.close()
 file.addEventListener('click',event=>{if(event.target===file)file.close()})
 if(location.hash==='#portfolio')location.replace('#projects')
})()

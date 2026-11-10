(function(){
 document.querySelectorAll('[data-software]').forEach(button=>{
  const dialog=document.getElementById(button.dataset.software);if(!dialog)return;
  button.addEventListener('click',()=>dialog.showModal());
  dialog.addEventListener('click',event=>{if(event.target!==dialog)return;const box=dialog.getBoundingClientRect();if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom)dialog.close();});
 });
})();

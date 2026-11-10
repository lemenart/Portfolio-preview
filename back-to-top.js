(function(){
 const button=document.querySelector('.back-to-top');if(!button)return;
 const update=()=>{button.hidden=window.scrollY<Math.min(480,window.innerHeight*.6);};
 window.addEventListener('scroll',update,{passive:true});window.addEventListener('resize',update);update();
 button.addEventListener('click',()=>{window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});});
})();

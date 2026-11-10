(function(){
 const video=document.querySelector('.hero-video');if(!video)return;
 video.muted=true;video.defaultMuted=true;
 let visible=true;
 function update(){if(visible&&!document.hidden){const play=video.play();if(play)play.catch(()=>{});}else video.pause();}
 if('IntersectionObserver' in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;update();},{threshold:.05}).observe(video);
 document.addEventListener('visibilitychange',update);update();
})();

(function () {
 'use strict';
 const states=new WeakMap(),players=new Set();
 function attach(video){
  if(states.has(video)||video.closest('.hero-viewer'))return;
  const hero=video.classList.contains('hero-video');
  const frame=document.createElement('div');frame.className='video-frame'+(hero?' hero-media':'')+(video.classList.contains('case-video-visual-motion')?' case-video-visual-motion-frame':'');
  video.parentNode.insertBefore(frame,video);frame.append(video);
  const w=Number(video.getAttribute('width')),h=Number(video.getAttribute('height'));
  if(w>0&&h>0)frame.style.setProperty('--video-ratio',w+' / '+h);
  const poster=video.getAttribute('poster')||video.dataset.poster;
  if(poster){video.poster=poster;const image=document.createElement('img');window.applyPortfolioImageSizes?.(image,poster,'100vw');image.src=poster;image.alt='';image.className='video-fallback';image.setAttribute('aria-hidden','true');frame.append(image);}
  const state={video,frame,automatic:video.autoplay,wanted:video.autoplay,visible:false,failed:false,blocked:false,pending:false,managedPauses:0};
  states.set(video,state);players.add(state);
  const controls=document.createElement('div');controls.className='video-controls'+(hero?' hero-video-controls':'');
  const loading=document.createElement('span');loading.className='video-loading';loading.setAttribute('role','status');loading.setAttribute('aria-label',window.portfolioText('Видео загружается'));loading.hidden=true;
  const play=document.createElement('button');play.type='button';play.className='video-play';play.setAttribute('aria-label',window.portfolioText('Воспроизвести видео'));play.hidden=true;
  play.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 11 7-11 7z"/></svg>';
  controls.append(loading,play);(hero?frame.parentNode:frame).append(controls);
  let loadingTimer;
  function ui(busy=false){
   const playing=!video.paused&&!video.ended&&video.readyState>=3;
   loading.hidden=!busy||state.blocked||state.failed||!state.visible;
   play.hidden=playing||!state.visible||!loading.hidden;
   play.setAttribute('aria-label',state.failed?window.portfolioText('Повторить загрузку видео'):window.portfolioText('Воспроизвести видео'));
  }
  function stopLoading(){clearTimeout(loadingTimer);ui();}
  function showLoading(){ui(true);clearTimeout(loadingTimer);loadingTimer=setTimeout(()=>ui(),8000);}
  play.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();state.blocked=false;state.wanted=true;if(state.failed){state.failed=false;video.load();}state.update();});

  const fallback=()=>frame.classList.remove('video-playing');
  function pauseManaged(){if(!video.paused){state.managedPauses++;video.pause();}}
  video.removeAttribute('autoplay');pauseManaged();
  if(state.automatic){video.muted=true;video.defaultMuted=true;}
  function update(){
   if(!state.visible||document.hidden||(hero&&document.querySelector('.hero-viewer[open]'))){pauseManaged();stopLoading();return;}
   if(!state.wanted||state.failed||state.blocked){stopLoading();return;}
   if(state.pending)return;
   if(video.ended&&video.loop)video.currentTime=0;
   if(!video.paused&&!video.ended)return;
   state.pending=true;showLoading();
   try{
    Promise.resolve(video.play()).catch(error=>{
     if(error?.name!=='AbortError'){state.blocked=error?.name==='NotAllowedError';fallback();stopLoading();}
    }).finally(()=>{state.pending=false;stopLoading();});
   }catch(error){state.pending=false;state.blocked=error?.name==='NotAllowedError';fallback();stopLoading();}
  }
  state.update=update;
  if(hero){
   const viewer=document.querySelector('.hero-viewer');
   viewer?.addEventListener('close',update);
   window.addEventListener('portfolio-hero-video-open',update);
  }
  video.addEventListener('playing',()=>{if(state.visible&&!document.hidden){state.wanted=true;state.blocked=false;frame.classList.add('video-playing');stopLoading();}else pauseManaged();});
  video.addEventListener('waiting',()=>{fallback();showLoading();});
  video.addEventListener('stalled',()=>{if(video.readyState<3)fallback();});
  video.addEventListener('error',()=>{state.failed=true;pauseManaged();fallback();stopLoading();});
  video.querySelectorAll('source').forEach(source=>source.addEventListener('error',()=>{if(video.networkState===3){state.failed=true;fallback();}}));
  video.addEventListener('pause',()=>{
   if(state.managedPauses){state.managedPauses--;return;}
   // Browser-initiated pauses must not permanently disable decorative autoplay.
   if(video.controls&&state.visible&&!document.hidden)state.wanted=false;
   if(state.automatic)fallback();stopLoading();
  });
  video.addEventListener('play',()=>{state.wanted=true;if(!state.visible||document.hidden)pauseManaged();});
  video.addEventListener('ended',update);
  video.addEventListener('canplay',update);
  if('IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>{state.visible=entries[0].isIntersecting;update();},{threshold:0});observer.observe(frame);}
  else{const check=()=>{const rect=frame.getBoundingClientRect();state.visible=rect.bottom>0&&rect.top<innerHeight;update();};addEventListener('scroll',check,{passive:true});addEventListener('resize',check);check();}
 }
 const refresh=()=>{for(const state of players){if(!state.video.isConnected){players.delete(state);continue;}state.update();}};
 document.addEventListener('visibilitychange',refresh);
 addEventListener('pageshow',refresh);addEventListener('focus',refresh);
 function unlock(){for(const state of players){state.blocked=false;if(state.automatic)state.wanted=true;}refresh();}
 document.addEventListener('pointerdown',unlock,{passive:true});document.addEventListener('keydown',unlock);
 // Recover visible autoplay clips after a browser/power-saving pause, without hot polling.
 setInterval(()=>{if(!document.hidden)refresh();},4000);
 document.querySelectorAll('video').forEach(attach);
 new MutationObserver(records=>{for(const record of records)for(const node of record.addedNodes){if(node.nodeType!==1)continue;if(node.matches('video'))attach(node);node.querySelectorAll('video').forEach(attach);}}).observe(document.documentElement,{childList:true,subtree:true});
})();

(() => {
 const opener = document.querySelector('.hero-open');
 const dialog = document.querySelector('.hero-viewer');
 const preview = document.querySelector('.hero-video');
 const video = dialog.querySelector('video');
 const mobile = matchMedia('(max-width: 900px)');
 let playing = false;
 let watchingSince = null;
 let watched = 0;

 function updateWatchTime() {
  const now = performance.now();
  if (watchingSince !== null) watched += now - watchingSince;
  watchingSince = dialog.open && playing && !document.hidden && document.hasFocus() ? now : null;
 }

 function finishWatch() {
  playing = false;
  updateWatchTime();
  const seconds = Math.floor(watched / 1000);
  if (seconds > 0) window.dispatchEvent(new CustomEvent('portfolio-hero-video-watch', {detail: {seconds}}));
  watched = 0;
  video.pause();
 }

 opener.addEventListener('click', event => {
  if (!mobile.matches) return;
  dialog.showModal();
  video.src = preview.currentSrc || preview.querySelector('source').src;
  video.muted = true;
  window.dispatchEvent(new CustomEvent('portfolio-hero-video-open', {
   detail: {placement: event.detail === 0 || event.target.closest('.hero-open-label') ? 'button' : 'video'}
  }));
  video.play().catch(() => {});
 });
 mobile.addEventListener('change', () => {
  if (!mobile.matches && dialog.open) dialog.close();
 });
 video.addEventListener('playing', () => {
  playing = true;
  updateWatchTime();
 });
 for (const event of ['pause', 'waiting', 'seeking', 'ended', 'error']) {
  video.addEventListener(event, () => {
   playing = false;
   updateWatchTime();
  });
 }
 video.addEventListener('seeked', () => {
  if (video.paused || video.ended || video.readyState < 3) return;
  playing = true;
  updateWatchTime();
 });
 document.addEventListener('visibilitychange', updateWatchTime);
 window.addEventListener('blur', updateWatchTime);
 window.addEventListener('focus', updateWatchTime);
 window.addEventListener('pagehide', finishWatch);
 dialog.addEventListener('close', () => {
  finishWatch();
  video.removeAttribute('src');
  video.load();
 });
})();

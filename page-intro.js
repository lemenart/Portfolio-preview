(() => {
 const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
 if (reduced) return;
 // Internal navigation stays immediate; animate only a fresh entry or reload.
 const key = 'portfolio-internal-navigation';
 try {
  const next = JSON.parse(sessionStorage.getItem(key) || 'null');
  sessionStorage.removeItem(key);
  if (next && next.url === location.href && Date.now() - next.time < 10000) {
   document.addEventListener('click', markNavigation, true);
   return;
  }
 } catch (_) {}
 function markNavigation(event) {
  const link = event.target.closest?.('a[href]');
  if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target || link.hasAttribute('download')) return;
  const url = new URL(link.href, location.href);
  if (url.origin !== location.origin || url.pathname === location.pathname || !url.pathname.endsWith('.html')) return;
  try { sessionStorage.setItem(key, JSON.stringify({url:url.href,time:Date.now()})); } catch (_) {}
 }
 document.addEventListener('click', markNavigation, true);
 const html = document.documentElement;
 html.classList.add('page-intro-loading');
 let overlay;
 const cleanup = () => {
  html.classList.remove('page-intro-loading');
  overlay?.remove();
 };
 const safety = setTimeout(cleanup, 4500);
 addEventListener('pageshow', event => { if(event.persisted) cleanup(); });
 document.addEventListener('DOMContentLoaded', async () => {
  overlay = document.createElement('div'); overlay.className = 'page-intro'; overlay.setAttribute('aria-hidden','true');
  const label = document.createElement('span'); label.className = 'page-intro-name';
  overlay.append(label); document.body.append(overlay);
  try {
   await Promise.race([document.fonts.ready, new Promise(resolve => setTimeout(resolve, 500))]);
   const name = 'Загрузка';
   for (let i=1; i<=name.length; i++) {
    if (!overlay.isConnected) return;
    label.textContent = name.slice(0,i);
    await new Promise(resolve => setTimeout(resolve, 22));
   }
   await new Promise(resolve => setTimeout(resolve, 100));
   if (!overlay.isConnected) return;
   html.classList.remove('page-intro-loading');
   const flight = overlay.animate([
    {transform:'translateY(0)'},
    {transform:'translateY(-100%)'}
   ],{duration:760,easing:'cubic-bezier(.22,1,.36,1)',fill:'forwards'});
   await flight.finished;
  } catch (_) {} finally {clearTimeout(safety);cleanup();}
 }, {once:true});
})();

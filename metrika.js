(() => {
 'use strict';
 if(location.protocol!=='https:'||location.hostname!==new URL(window.PortfolioSite.profile.siteUrl).hostname||!location.pathname.startsWith(new URL(window.PortfolioSite.profile.siteUrl).pathname))return;
 if(window.portfolioMetrikaInstalled)return;
 window.portfolioMetrikaInstalled=true;
 const ID=window.PortfolioSite.profile.counterId;
 const sitePath=new URL(window.PortfolioSite.profile.siteUrl).pathname;
 window.ym=window.ym||function(){(window.ym.a=window.ym.a||[]).push(arguments);};
 window.ym.l=Date.now();
 const script=document.createElement('script');script.async=true;script.src='https://mc.yandex.ru/metrika/tag.js?id='+ID;document.head.append(script);
 window.ym(ID,'init',{ssr:true,webvisor:true,clickmap:true,referrer:document.referrer,url:location.href,accurateTrackBounce:true,trackLinks:true});
 const page=location.pathname.slice(sitePath.length)||'index.html';
 const caseId=/^cases\/([^/]+)\.html$/.exec(page)?.[1];
 const articleId=/^stories\/([^/]+)\.html$/.exec(page)?.[1];
 const goal=(name,details={})=>window.ym(ID,'reachGoal',name,{page,...details});
 let language = document.documentElement.lang;
 goal('language_open', {language});
 window.addEventListener('portfolio-language-change', () => {
  const next = document.documentElement.lang;
  if (next !== language) goal('language_switch', {from_language: language, to_language: next});
  language = next;
 });
 window.addEventListener('portfolio-gallery-open', event => {
  goal('gallery_item_view', {item_id: event.detail.id, item_title: event.detail.title});
 });
 if (caseId || page === 'resume.html') {
  const thresholds = caseId ? [30, 60] : [30, 60, 300];
  let elapsed = 0;
  let previous = performance.now();
  let active = !document.hidden && document.hasFocus();
  function updateTime() {
   const now = performance.now();
   if (active) elapsed += Math.min(now - previous, 2000);
   previous = now;
   active = !document.hidden && document.hasFocus();
   while (thresholds.length && elapsed >= thresholds[0] * 1000) {
    const seconds = thresholds.shift();
    goal((caseId ? 'case_' : 'resume_') + seconds + 's', caseId ? {case_id: caseId} : {});
   }
  }
  setInterval(updateTime, 1000);
  document.addEventListener('visibilitychange', updateTime);
  window.addEventListener('focus', updateTime);
  window.addEventListener('blur', updateTime);
 }
 if(caseId)goal('case_view',{case_id:caseId});
 if(articleId)goal('article_view',{article_id:articleId});
 if(page==='resume.html')goal('resume_view');
 function getCaseId(link) {
  const url = new URL(link.href, location.href);
  if (url.origin !== location.origin || !url.pathname.startsWith(sitePath)) return;
  return /^cases\/([^/]+)\.html$/.exec(url.pathname.slice(sitePath.length))?.[1];
 }
 if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
   for (const entry of entries) {
    if (entry.intersectionRatio < 0.5) continue;
    goal('case_card_impression', {case_id: getCaseId(entry.target)});
    observer.unobserve(entry.target);
   }
  }, {threshold: 0.5});
  document.querySelectorAll('.case-card[href]').forEach(card => {
   if (getCaseId(card)) observer.observe(card);
  });
 }
 document.addEventListener('click',event=>{
  const link=event.target.closest?.('a[href]');
  if(!link||link.getAttribute('aria-disabled')==='true')return;
  let url;try{url=new URL(link.href,location.href);}catch(_){return;}
  const context={placement:link.closest('header')?'header':link.closest('footer')?'footer':'content'};
  if (url.origin === location.origin && url.pathname.startsWith(sitePath)) {
   const target = url.pathname.slice(sitePath.length);
   const article = /^stories\/([^/]+)\.html$/.exec(target);
   if (article && target !== page) goal('article_click', {...context, article_id: article[1]});
   if (target === 'gallery.html' && target !== page) goal('gallery_click', context);
  }
  const destinationCase = getCaseId(link);
  if (destinationCase && destinationCase !== caseId) {
   const details = {...context, case_id: destinationCase};
   if (link.matches('.case-card')) goal('case_card_click', details);
   if (articleId) goal('article_case_click', {...details, article_id: articleId});
   if (page === 'gallery.html' && link.dataset.galleryItemId) {
    goal('gallery_case_click', {...details, item_id: link.dataset.galleryItemId, item_title: link.dataset.galleryItemTitle});
   }
  }
  if(url.protocol==='tel:')goal('phone_click',context);
  else if(url.hostname==='t.me')goal('telegram_click',context);
  else if(url.hostname==='behance.net'||url.hostname.endsWith('.behance.net'))goal('behance_click',context);
  else if(url.origin===location.origin&&/\/assets\/resume\.pdf$/.test(url.pathname))goal('resume_download',context);
 });
 if(caseId||articleId){
  const sent=new Set();let scheduled=false;
  function depth(){
   scheduled=false;
   const content=articleId?document.querySelector('main'):document.querySelector('.case-photo-stack')||document.querySelector('.case-main');if(!content)return;
   const rect=content.getBoundingClientRect();if(rect.height<=0)return;
   const progress=(innerHeight-rect.top)/rect.height*100;
   for(const threshold of [50,90])if(progress>=threshold&&!sent.has(threshold)){sent.add(threshold);goal((articleId?'article_scroll_':'case_scroll_')+threshold,articleId?{article_id:articleId}:{case_id:caseId});}
  }
  addEventListener('scroll',()=>{if(!scheduled){scheduled=true;requestAnimationFrame(depth);}},{passive:true});
 }
})();

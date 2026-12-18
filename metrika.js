(function startMetrika() {
 'use strict';
 if(location.protocol!=='https:'||location.hostname!==new URL(window.PortfolioSite.profile.siteUrl).hostname||!location.pathname.startsWith(new URL(window.PortfolioSite.profile.siteUrl).pathname))return;
 if (!window.portfolioAnalyticsAllowed?.()) {
  window.addEventListener('portfolio-analytics-allowed', startMetrika, {once: true});
  return;
 }
 if(window.portfolioMetrikaInstalled)return;
 window.portfolioMetrikaInstalled=true;
 const ID=window.PortfolioSite.profile.counterId;
 const sitePath=new URL(window.PortfolioSite.profile.siteUrl).pathname;
 window.ym=window.ym||function(){(window.ym.a=window.ym.a||[]).push(arguments);};
 window.ym.l=Date.now();
 const script=document.createElement('script');script.async=true;script.src='https://mc.yandex.ru/metrika/tag.js?id='+ID;document.head.append(script);
 window.ym(ID,'init',{ssr:true,params:{consent_version:window.portfolioConsentVersion},webvisor:true,clickmap:true,referrer:document.referrer,url:location.href,accurateTrackBounce:true,trackLinks:true});
 const page=location.pathname.slice(sitePath.length)||'index.html';
 const caseId=/^cases\/([^/]+)\.html$/.exec(page)?.[1];
 const articleId=/^stories\/([^/]+)\.html$/.exec(page)?.[1];
 const goal=(name,details={})=>{
  if (window.portfolioAnalyticsAllowed()) window.ym(ID,'reachGoal',name,{page,...details});
 };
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
 const resumeSections = '.resume-page > [data-resume-section], .resume-page > .resume-section[id]';
 if (page === 'index.html' || page === 'resume.html') {
  const homeSections = '.intro-video, .bento-about, .bento-software, .bento-experience, .bento-resume-action, main > #work, main > #stories';
  const sections = [...document.querySelectorAll((page === 'resume.html' ? resumeSections : homeSections) + ', footer#contacts')];
  let lastSelection;
  let selectionTimer;

  function selectedPart(range, element) {
   if (!range.intersectsNode(element)) return '';
   const part = range.cloneRange();
   const bounds = document.createRange();
   bounds.selectNodeContents(element);
   if (part.compareBoundaryPoints(Range.START_TO_START, bounds) < 0) part.setStart(element, 0);
   if (part.compareBoundaryPoints(Range.END_TO_END, bounds) > 0) part.setEnd(element, element.childNodes.length);
   return part.toString().trim();
  }

  function reportTextRange(event, range) {
   for (const section of sections) {
    const text = selectedPart(range, section);
    if (!text) continue;
    const section_id = section.dataset.resumeSection || section.id ||
     [...section.classList].find(name => name.startsWith('bento-')) || 'intro-video';
    const details = {section_id};
    const contactTypes = [];
    for (const link of section.querySelectorAll('a[href^="tel:"], a[href^="mailto:"], a[href^="https://t.me/"]')) {
     const selected = selectedPart(range, link);
     if (link.protocol === 'tel:' && /\d/.test(selected)) contactTypes.push('phone');
     if (link.protocol === 'mailto:' && selected) contactTypes.push('email');
     if (link.hostname === 't.me' && selected) contactTypes.push('telegram');
    }
    if (section.id === 'contacts' || section.id === 'resume-contacts') {
     const emails = /[\w.+-]+@[\w.-]+\.[a-z]{2,}/gi;
     if (text.replace(emails, '') !== text) contactTypes.push('email');
     if (/@[\w]{3,}/.test(text.replace(emails, ''))) contactTypes.push('telegram');
     if (/(?:\+?\d[\s().-]*){7,}/.test(text)) contactTypes.push('phone');
    }
    if (contactTypes.length) details.contact_types = [...new Set(contactTypes)].sort().join(',');
    goal(event, details);
   }
  }

  function getTextRange() {
   const selection = window.getSelection();
   return selection?.rangeCount && !selection.isCollapsed ? selection.getRangeAt(0) : null;
  }

  function reportSelection(range) {
   if (!range) {
    lastSelection = null;
    return;
   }
   if (lastSelection && range.compareBoundaryPoints(Range.START_TO_START, lastSelection) === 0 &&
       range.compareBoundaryPoints(Range.END_TO_END, lastSelection) === 0) return;
   lastSelection = range.cloneRange();
   reportTextRange('text_select', range);
  }

  document.addEventListener('selectionchange', () => {
   clearTimeout(selectionTimer);
   selectionTimer = setTimeout(() => reportSelection(getTextRange()), 350);
  });
  document.addEventListener('copy', () => {
   const range = getTextRange();
   if (!range) return;
   reportSelection(range);
   reportTextRange('text_copy', range);
  });
 }
 function trackActiveTime(kind, details, thresholds, {isVisible = () => true, getSection} = {}) {
  let elapsed = 0;
  let previous = performance.now();
  const isActive = () => !document.hidden && document.hasFocus() && isVisible();
  let active = isActive();
  let suspended = false;
  let section = active ? getSection?.() : null;
  const sectionTime = new Map();
  function updateTime() {
   const now = performance.now();
   if (active) {
    const delta = Math.min(now - previous, 2000);
    elapsed += delta;
    if (section) sectionTime.set(section, (sectionTime.get(section) ?? 0) + delta);
   }
   previous = now;
   active = !suspended && isActive();
   section = active ? getSection?.() : null;
   while (thresholds.length && elapsed >= thresholds[0] * 1000) {
    const seconds = thresholds.shift();
    goal(kind + '_' + seconds + 's', details);
   }
  }
  setInterval(updateTime, 1000);
  document.addEventListener('visibilitychange', updateTime);
  window.addEventListener('focus', updateTime);
  window.addEventListener('blur', updateTime);
  window.addEventListener('pagehide', () => {
   suspended = true;
   updateTime();
   const seconds = Math.floor(elapsed / 1000);
   if (seconds > 0) goal(kind + '_view_time', {...details, seconds});
   for (const [section_id, duration] of sectionTime) {
    const seconds = Math.floor(duration / 1000);
    if (seconds > 0) goal('resume_section_view_time', {section_id, seconds});
   }
   sectionTime.clear();
   elapsed = 0;
  });
  window.addEventListener('pageshow', () => {
   suspended = false;
   updateTime();
  });
  return updateTime;
 }
 if (caseId) trackActiveTime('case', {case_id: caseId}, [30, 60, 300]);
 if (articleId) trackActiveTime('article', {article_id: articleId}, [30, 60, 300]);
 if (page === 'resume.html') {
  const sections = [...document.querySelectorAll(resumeSections)];
  function getSection() {
   let visibleHeight = 0;
   let sectionId;
   for (const section of sections) {
    const {top, bottom} = section.getBoundingClientRect();
    const height = Math.min(innerHeight, bottom) - Math.max(0, top);
    if (height <= visibleHeight) continue;
    visibleHeight = height;
    sectionId = section.dataset.resumeSection || section.id;
   }
   return sectionId;
  }
  trackActiveTime('resume', {}, [30, 60, 300], {getSection});
 }
 const contacts = document.querySelector('footer#contacts');
 if (contacts && 'IntersectionObserver' in window) {
  let contactsVisible = false;
  const updateContactsTime = trackActiveTime('contacts', {}, [5, 15], {isVisible: () => contactsVisible});
  new IntersectionObserver(([entry]) => {
   contactsVisible = entry.intersectionRatio >= 0.25;
   updateContactsTime();
  }, {threshold: 0.25}).observe(contacts);
 }
 if (page === 'index.html') {
  window.addEventListener('portfolio-hero-video-open', event => {
   goal('hero_video_open', {placement: event.detail.placement});
  });
  window.addEventListener('portfolio-hero-video-watch', event => {
   goal('hero_video_watch', {seconds: event.detail.seconds});
  });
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

(() => {
 'use strict';
 if(location.protocol!=='https:'||location.hostname!=='lemenart.github.io'||!location.pathname.startsWith('/Portfolio-preview/'))return;
 if(window.portfolioMetrikaInstalled)return;
 window.portfolioMetrikaInstalled=true;
 const ID=114181370;
 window.ym=window.ym||function(){(window.ym.a=window.ym.a||[]).push(arguments);};
 window.ym.l=Date.now();
 const script=document.createElement('script');script.async=true;script.src='https://mc.yandex.ru/metrika/tag.js?id='+ID;document.head.append(script);
 window.ym(ID,'init',{ssr:true,webvisor:true,clickmap:true,referrer:document.referrer,url:location.href,accurateTrackBounce:true,trackLinks:true});
 const page=location.pathname.slice('/Portfolio-preview/'.length)||'index.html';
 const caseId=/^cases\/([^/]+)\.html$/.exec(page)?.[1];
 const articleId=/^stories\/([^/]+)\.html$/.exec(page)?.[1];
 const goal=(name,details={})=>window.ym(ID,'reachGoal',name,{page,...details});
 if(caseId)goal('case_view',{case_id:caseId});
 if(articleId)goal('article_view',{article_id:articleId});
 if(page==='resume.html')goal('resume_view');
 document.addEventListener('click',event=>{
  const link=event.target.closest?.('a[href]');
  if(!link||link.getAttribute('aria-disabled')==='true')return;
  let url;try{url=new URL(link.href,location.href);}catch(_){return;}
  const context={placement:link.closest('header')?'header':link.closest('footer')?'footer':'content'};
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

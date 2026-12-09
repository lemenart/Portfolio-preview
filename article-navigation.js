(() => {
 const root=new URL('./',document.currentScript.src),key='portfolio-article-return';
 const article=url=>url.origin===root.origin&&url.pathname.startsWith(root.pathname+'stories/')&&/\/[^/]+\.html$/.test(url.pathname);
 const current=new URL(location.href);
 const casePage=url=>url.origin===root.origin&&url.pathname.startsWith(root.pathname+'cases/')&&/\/[^/]+\.html$/.test(url.pathname);
 const back=document.querySelector('[data-article-back], [data-case-back]');
 if(back){
  let previous;
  const isCase = back.hasAttribute('data-case-back');
  if (!isCase || current.protocol === 'file:') {
   const storageKey = isCase ? key+'-case' : key;
   try {
    const saved = JSON.parse(sessionStorage.getItem(storageKey) || 'null');
    if (isCase) sessionStorage.removeItem(storageKey);
    if (saved && new URL(saved.target).pathname === current.pathname) {
     const url = new URL(saved.from);
     if (url.origin === root.origin && url.pathname.startsWith(root.pathname) && url.pathname !== current.pathname) previous = url;
    }
   } catch (_) {}
  }
  if(document.referrer){try{const ref=new URL(document.referrer);if(ref.origin===root.origin&&ref.pathname.startsWith(root.pathname)&&ref.pathname!==current.pathname)previous=ref;}catch(_){}}
  if(previous){back.href=previous.href;back.addEventListener('click',event=>{if(event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;if(history.length>1){event.preventDefault();history.back();}});}
 }
 document.addEventListener('click',event=>{
  const link=event.target.closest?.('a[href]');if(!link||event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||link.target||link.hasAttribute('download'))return;
  try{const next=new URL(link.href,location.href);if((article(next)||(current.protocol==='file:'&&casePage(next)))&&next.pathname!==current.pathname)sessionStorage.setItem(casePage(next)?key+'-case':key,JSON.stringify({target:next.href,from:location.href}));}catch(_){}
 });
})();

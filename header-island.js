(function(){
 const header=document.querySelector('body > header'),nav=header?.querySelector('nav'),brand=header?.querySelector('.brand');if(!header||!nav||!brand)return;
 brand.setAttribute('aria-label','Владислав Лементарь');
 brand.innerHTML='<span class="island-given">Владислав </span><span class="island-surname">Лементарь</span>';
 const given=brand.querySelector('.island-given');
 const desktop=matchMedia('(min-width: 901px)'),overlayHero=!!document.querySelector('.intro-video');
 const spacer=document.createElement('div');spacer.className='header-spacer';spacer.hidden=true;header.before(spacer);
 nav.id='site-navigation';
 const button=document.createElement('button');button.type='button';button.className='island-toggle';button.hidden=true;button.setAttribute('aria-controls',nav.id);button.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 6h14M5 12h14M5 18h14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';const navigation=document.createElement('div');navigation.className='island-navigation';header.append(navigation);navigation.append(button,nav);
 const root=new URL('./',document.currentScript.src);
 const actions=document.createElement('div');actions.className='island-actions';actions.setAttribute('role','group');actions.setAttribute('aria-label','Быстрые ссылки');
 const quickLinks=[
  {key:'behance',label:'Открыть Behance',url:'https://www.behance.net/3305a215',icon:'behance'},
  {key:'resume',label:'Резюме',url:new URL('resume.html',root).href},
  {key:'contacts',label:'Контакты',url:new URL('#contacts',location.href).href}
 ];
 for(const item of quickLinks){
  const a=document.createElement('a');a.className='island-action action-'+item.key;a.href=item.url;a.setAttribute('aria-label',item.label);a.title=item.label;
  if(item.icon){a.target='_blank';a.rel='noopener noreferrer';}
  if(item.icon){const img=document.createElement('img');img.src=new URL('assets/icons/'+item.icon+'.svg',root).href;img.alt='';img.width=20;img.height=20;a.append(img);}
  else a.textContent=item.label;
  actions.append(a);
 }
 const actionItems=document.createElement('div');actionItems.className='island-action-items';
 while(actions.firstChild)actionItems.append(actions.firstChild);actions.append(actionItems);
 header.append(actions);
 const mobileContact=document.createElement('a');mobileContact.className='mobile-header-contact';mobileContact.href='#contacts';mobileContact.textContent='Контакты';header.insertBefore(mobileContact,navigation);
 const caseDetails=nav.querySelector('details');
 if(caseDetails){caseDetails.classList.add('desktop-case-menu');const caseLink=document.createElement('a');caseLink.href=new URL('index.html#work',root).href;caseLink.textContent='Кейсы';caseLink.className='mobile-case-link';caseDetails.after(caseLink);}
 nav.querySelectorAll(':scope > a').forEach(a=>{const text=a.textContent.trim();if(text==='Резюме'||text==='Контакты')a.classList.add('island-moved-link');});

 let mobile=false;
 let atTop=null,active=false,queued=false;
 function setOpen(open){button.querySelector('path').setAttribute('d',open&&!desktop.matches?'M6 6l12 12M6 18L18 6':'M5 6h14M5 12h14M5 18h14');document.documentElement.classList.toggle('mobile-menu-open',open&&!desktop.matches);nav.inert=!open;actions.inert=!open;actions.setAttribute('aria-hidden',String(!open));header.classList.toggle('island-open',open);button.setAttribute('aria-expanded',String(open));button.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню');if(!open)nav.querySelectorAll('details[open]').forEach(x=>x.open=false);}
 function update(){queued=false;header.style.setProperty('--given-width',given.offsetWidth+'px');
  if(!desktop.matches){
   if(!mobile){header.classList.remove('header-island');header.classList.add('header-mobile');spacer.hidden=true;button.hidden=false;active=false;mobile=true;atTop=null;setOpen(false);}
   button.hidden=false;header.classList.toggle('mobile-scrolled',scrollY>32);return;
  }
  document.documentElement.classList.remove('mobile-menu-open');
  if(mobile){header.classList.remove('header-mobile','mobile-scrolled');mobile=false;setOpen(false);} 
  if(!active){spacer.style.height=header.getBoundingClientRect().height+'px';spacer.hidden=overlayHero;header.classList.add('header-island');header.style.setProperty('--given-width',given.offsetWidth+'px');button.hidden=false;active=true;}
  header.style.setProperty('--nav-width',Math.ceil(nav.scrollWidth+2)+'px');
  header.style.setProperty('--actions-width',Math.ceil(actionItems.scrollWidth+2)+'px');
  const next=scrollY<=120;
  if(next!==atTop){atTop=next;setOpen(next);}
 }
 let hoverCloseTimer,nearHeader=false;
 const hoverPointer=matchMedia('(hover: hover) and (pointer: fine)');
 function cancelHoverClose(){clearTimeout(hoverCloseTimer);hoverCloseTimer=null;}
 function hoverOpen(){if(!desktop.matches||!hoverPointer.matches)return;cancelHoverClose();setOpen(true);}
 button.addEventListener('pointerenter',hoverOpen);
 brand.addEventListener('pointerenter',hoverOpen);
 header.addEventListener('pointerenter',cancelHoverClose);
 header.addEventListener('pointerleave',()=>{
  if(!desktop.matches||!hoverPointer.matches||scrollY<=120)return;
  cancelHoverClose();hoverCloseTimer=setTimeout(()=>{if(desktop.matches&&scrollY>120&&!nearHeader&&!header.matches(':hover')&&!header.contains(document.activeElement))setOpen(false);},350);
 });
 // Proximity uses the expanded footprint without placing an invisible layer over links.
 let pointerFrame=0,pointerX=0,pointerY=0;
 document.addEventListener('pointermove',event=>{
  if(!desktop.matches||!hoverPointer.matches||event.pointerType==='touch')return;
  pointerX=event.clientX;pointerY=event.clientY;
  if(pointerFrame)return;
  pointerFrame=requestAnimationFrame(()=>{
   pointerFrame=0;
   const rect=header.getBoundingClientRect(),style=getComputedStyle(header);
   const gap=parseFloat(style.getPropertyValue('--island-gap'))*parseFloat(getComputedStyle(document.documentElement).fontSize)||8;
   const givenWidth=given.offsetWidth,actionsWidth=parseFloat(style.getPropertyValue('--actions-width'))||actionItems.scrollWidth;
   const navWidth=parseFloat(style.getPropertyValue('--nav-width'))||nav.scrollWidth;
   const padding=16;
   const left=rect.left-givenWidth-gap-actionsWidth-padding,right=rect.right+gap+navWidth+padding;
   const midpoint=(left+right)/2,halfWidth=(right-left)/2;
   const centerWeight=Math.max(0,1-Math.pow((pointerX-midpoint)/halfWidth,2));
   const bottomPadding=padding*(1+2*centerWeight);
   nearHeader=pointerX>=left&&pointerX<=right&&pointerY>=rect.top-padding&&pointerY<=rect.bottom+bottomPadding;
   if(nearHeader){cancelHoverClose();if(!header.classList.contains('island-open'))setOpen(true);}
   else if(scrollY>120&&!header.matches(':hover')&&!header.contains(document.activeElement)){
    if(!hoverCloseTimer)hoverCloseTimer=setTimeout(()=>{hoverCloseTimer=null;if(!nearHeader&&!header.matches(':hover'))setOpen(false);},350);
   }
  });
 },{passive:true});
 button.onclick=()=>{cancelHoverClose();setOpen(!header.classList.contains('island-open'));};
 document.addEventListener('click',e=>{if((active||mobile)&&!header.contains(e.target))setOpen(false);});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&header.classList.contains('island-open')){setOpen(false);button.focus();}});
 nav.addEventListener('click',e=>{if(e.target.closest('a'))setOpen(false);});
 addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(update);}},{passive:true});
 addEventListener('resize',update);desktop.addEventListener('change',update);update();if(document.fonts)document.fonts.ready.then(update);
})();

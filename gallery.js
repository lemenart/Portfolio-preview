(function () {
 'use strict';
 const $ = id => document.getElementById(id);
 const seeds = (window.GallerySeeds || []).map(GalleryCore.normalize);
 function show(record) {
  $('lightbox-image').src=record.image;
  $('lightbox-image').alt=record.title || 'Фрагмент работы';
  $('lightbox-title').textContent=record.title;
  const link=$('lightbox-link');link.hidden=!record.link;
  if(record.link){link.href=record.link;link.innerHTML=record.link==='cases/tetk.html'?'Смотреть кейс ТЭТК <svg class="ui-arrow" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 12h16m-6-6 6 6-6 6"/></svg>':'Смотреть кейс <svg class="ui-arrow" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 12h16m-6-6 6 6-6 6"/></svg>';link.target=/^https?:/.test(record.link)?'_blank':'_self';link.rel='noopener noreferrer';}
  $('pin-lightbox').showModal();
 }
 function render(records) {
  const grid=$('pin-grid');grid.replaceChildren();$('pins-empty').hidden=records.length>0;
  for(const record of [...records].sort((a,b)=>b.createdAt-a.createdAt)) {
   const card=document.createElement('article');card.className='pin';
   const view=document.createElement('button');view.type='button';view.className='pin-image';view.setAttribute('aria-label','Посмотреть: '+(record.title || 'изображение'));view.onclick=()=>show(record);
   const img=document.createElement('img');img.src=record.image;img.alt=record.title || 'Фрагмент работы';img.loading='lazy';view.append(img);card.append(view);
   if(record.title){const h=document.createElement('h2');h.textContent=record.title;card.append(h);}
   if(record.link){const a=document.createElement('a');a.href=record.link;a.className='pin-project';a.innerHTML=record.link==='cases/tetk.html'?'Смотреть кейс ТЭТК <svg class="ui-arrow" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 12h16m-6-6 6 6-6 6"/></svg>':'Смотреть кейс <svg class="ui-arrow" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 12h16m-6-6 6 6-6 6"/></svg>';if(/^https?:/.test(record.link)){a.target='_blank';a.rel='noopener noreferrer';}card.append(a);}
   grid.append(card);
  }
 }
 $('close-lightbox').onclick=()=>$('pin-lightbox').close();
 render(seeds);
 // Read previously saved images without changing the user's gallery data.
 if(!window.indexedDB)return;
 let request;try{request=indexedDB.open('lementar-portfolio-gallery',2);}catch(_){return;}
 request.onupgradeneeded=()=>{const db=request.result;if(!db.objectStoreNames.contains('pins'))db.createObjectStore('pins',{keyPath:'id'});if(!db.objectStoreNames.contains('seeds'))db.createObjectStore('seeds');};
 request.onsuccess=()=>{const db=request.result;try{const tx=db.transaction('pins');const query=tx.objectStore('pins').getAll();query.onsuccess=()=>{try{const records=new Map(seeds.map(x=>[x.id,x]));for(const item of query.result){try{const record=GalleryCore.normalize(item);if(!records.has(record.id))records.set(record.id,record);}catch(_){}}render([...records.values()]);}finally{db.close();}};query.onerror=()=>db.close();}catch(_){db.close();}};
})();

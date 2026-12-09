(function () {
 'use strict';
 const $ = id => document.getElementById(id);
 const hiddenGalleryIds=new Set(window.PortfolioSite.galleryHiddenIds);
 const isVisible=record=>!hiddenGalleryIds.has(record.id)&&!window.PortfolioSite.galleryHiddenIds.some(id=>record.image.split('/').pop().split('?')[0]===id+'.webp');
 let layoutFrame=0;
 function scheduleLayout(){
  cancelAnimationFrame(layoutFrame);
  layoutFrame=requestAnimationFrame(()=>{
   const grid = $('pin-grid');
   const gap = parseFloat(getComputedStyle(grid).columnGap);
   const cards = [...grid.children];
   const spans = cards.map(card => Math.ceil(card.getBoundingClientRect().height + gap));
   cards.forEach((card,i)=>{card.style.gridRowEnd='span '+spans[i];});
  });
 }
 const sizeObserver=new ResizeObserver(scheduleLayout);
 window.addEventListener('resize',scheduleLayout);window.addEventListener('portfolio-language-change',scheduleLayout);
 document.fonts.ready.then(scheduleLayout);
 const seeds = (window.GallerySeeds || []).map(GalleryCore.normalize);
 const croppedWallpaperImages = new Set(['assets/gallery/brand-wallpaper-blue.webp', 'assets/gallery/brand-wallpaper-pink.webp']);
 const publishedIds = new Set(seeds.map(record => record.id));
 function labelProjectLink(link, record) {
  link.dataset.galleryItemId = publishedIds.has(record.id) ? record.id : '';
  link.dataset.galleryItemTitle = publishedIds.has(record.id) ? record.title : '';
 }
 function createImage(source, title, sizes) {
  const img = document.createElement('img');
  window.applyPortfolioImageSizes?.(img, source, sizes);
  img.src = source;
  img.alt = window.portfolioText(title || 'Фрагмент работы');
  img.classList.toggle('wallpaper-portrait', croppedWallpaperImages.has(source));
  return img;
 }
 const dialog = $('pin-lightbox');
 const headerControls = [$('lightbox-title'), $('close-lightbox')];
 const contrastCanvas = document.createElement('canvas');
 contrastCanvas.width = 12;
 contrastCanvas.height = 4;
 const contrastContext = contrastCanvas.getContext('2d', {willReadFrequently: true});
 let contrastFrame = 0;

 function scheduleHeaderContrast() {
  if (!dialog.open || contrastFrame || !contrastContext) return;
  contrastFrame = requestAnimationFrame(() => {
   contrastFrame = 0;
   if (!dialog.open) return;
   const images = Array.from($('lightbox-images').children, image => ({
    image,
    bounds: image.getBoundingClientRect()
   }));
   const {width, height} = contrastCanvas;
   for (const control of headerControls) {
    const box = control.getBoundingClientRect();
    let light = false;
    if (box.width && box.height) {
     contrastContext.setTransform(width / box.width, 0, 0, height / box.height, 0, 0);
     contrastContext.fillStyle = '#222';
     contrastContext.fillRect(0, 0, box.width, box.height);
     for (const {image, bounds} of images) {
      if (!image.complete || !image.naturalWidth ||
          bounds.right <= box.left || bounds.left >= box.right ||
          bounds.bottom <= box.top || bounds.top >= box.bottom) continue;
      const scale = Math.max(bounds.width / image.naturalWidth, bounds.height / image.naturalHeight);
      const imageWidth = image.naturalWidth * scale;
      const imageHeight = image.naturalHeight * scale;
      const x = bounds.left - box.left;
      const y = bounds.top - box.top;
      contrastContext.save();
      contrastContext.beginPath();
      contrastContext.rect(x, y, bounds.width, bounds.height);
      contrastContext.clip();
      contrastContext.drawImage(image, x + (bounds.width - imageWidth) / 2,
       y + (bounds.height - imageHeight) / 2, imageWidth, imageHeight);
      contrastContext.restore();
     }
     const pixels = contrastContext.getImageData(0, 0, width, height).data;
     let brightness = 0;
     for (let i = 0; i < pixels.length; i += 4) {
      brightness += .2126 * pixels[i] + .7152 * pixels[i + 1] + .0722 * pixels[i + 2];
     }
     light = brightness / (width * height) > 145;
    }
    control.classList.toggle('lightbox-dark-ink', light);
   }
  });
 }
 dialog.addEventListener('scroll', scheduleHeaderContrast, {passive: true});
 window.addEventListener('resize', scheduleHeaderContrast);
 function show(record) {
  const images = $('lightbox-images');
  images.classList.toggle('lightbox-series', record.additionalImages.length > 0);
  images.replaceChildren(...[record.image, ...record.additionalImages].map((source, index) => {
   const img = createImage(source, record.title, '100vw');
   if (index > 0) img.loading = 'lazy';
   img.addEventListener('load', scheduleHeaderContrast);
   return img;
  }));
  $('lightbox-title').textContent=window.portfolioText(record.title || '');
  const link=$('lightbox-link');link.hidden=!record.link;labelProjectLink(link,record);
  if(record.link){link.href=record.link;link.innerHTML=record.link==='cases/tetk.html'?window.portfolioText('Смотреть кейс ТЭТК')+' <svg class="ui-arrow" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 12h16m-6-6 6 6-6 6"/></svg>':window.portfolioText('Смотреть кейс')+' <svg class="ui-arrow" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 12h16m-6-6 6 6-6 6"/></svg>';link.target=/^https?:/.test(record.link)?'_blank':'_self';link.rel='noopener noreferrer';}
  headerControls.forEach(control => control.classList.remove('lightbox-dark-ink'));
  dialog.showModal();
  dialog.scrollTop = 0;
  scheduleHeaderContrast();
  if (publishedIds.has(record.id)) window.dispatchEvent(new CustomEvent('portfolio-gallery-open', {detail: {id: record.id, title: record.title}}));
 }
 const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
 let previews = [];
 function advancePreviews() {
  if (document.hidden || dialog.open || reducedMotion.matches) return;
  for (const preview of previews) {
   const {top, bottom} = preview.view.getBoundingClientRect();
   if (bottom <= 0 || top >= window.innerHeight) continue;
   const nextIndex = (preview.index + 1) % preview.frames.length;
   const next = preview.frames[nextIndex];
   if (!next.complete || !next.naturalWidth) continue;
   const previous = preview.frames[preview.index];
   previous.classList.remove('pin-preview-current');
   next.classList.add('pin-preview-current');
   previous.animate([
    {transform: 'translateX(0)', visibility: 'visible', zIndex: 1},
    {transform: 'translateX(-100%)', visibility: 'visible', zIndex: 1}
   ], {duration: 500, easing: 'ease-in-out'});
   next.animate([
    {transform: 'translateX(100%)'},
    {transform: 'translateX(0)'}
   ], {duration: 500, easing: 'ease-in-out'});
   preview.index = nextIndex;
  }
 }
 let previewTimer;
 function render(records) {
  records=records.filter(isVisible);
  previews = [];
  const grid=$('pin-grid');sizeObserver.disconnect();grid.replaceChildren();$('pins-empty').hidden=records.length>0;
  for(const record of [...records].sort((a,b)=>b.createdAt-a.createdAt)) {
   const card=document.createElement('article');card.className='pin';
   const view=document.createElement('button');view.type='button';view.className='pin-image';view.setAttribute('aria-label',window.portfolioText('Посмотреть:')+' '+window.portfolioText(record.title || 'изображение'));view.onclick=()=>show(record);
   const img = createImage(record.image, record.title, '(max-width:900px) 50vw, 25vw');
   img.loading = 'lazy';
   img.addEventListener('load', scheduleLayout);
   view.append(img);
   if (record.additionalImages.length) {
    img.classList.add('pin-preview-frame', 'pin-preview-current');
    const frames = [img];
    for (const source of record.additionalImages) {
     const frame = createImage(source, '', '(max-width:900px) 50vw, 25vw');
     frame.alt = '';
     frame.loading = 'lazy';
     frame.classList.add('pin-preview-frame', 'pin-preview-overlay');
     view.append(frame);
     frames.push(frame);
    }
    previews.push({view, frames, index: 0});
    const badge = document.createElement('span');
    badge.className = 'pin-photo-count';
    badge.classList.toggle('pin-photo-count-dark', record.lightCover);
    badge.append(String(record.additionalImages.length + 1), ' ');
    const label = document.createElement('span');
    label.textContent = window.portfolioText('фото');
    badge.append(label);
    view.append(badge);
   }
   card.append(view);
   grid.append(card);sizeObserver.observe(card);
  }
  clearInterval(previewTimer);
  if (previews.length) previewTimer = setInterval(advancePreviews, 3500);
  scheduleLayout();
 }
 $('close-lightbox').onclick=()=>$('pin-lightbox').close();
 render(seeds);
 // Read previously saved images without changing the user's gallery data.
 if(!window.indexedDB)return;
 let request;try{request=indexedDB.open('lementar-portfolio-gallery',2);}catch(_){return;}
 request.onupgradeneeded=()=>{const db=request.result;if(!db.objectStoreNames.contains('pins'))db.createObjectStore('pins',{keyPath:'id'});if(!db.objectStoreNames.contains('seeds'))db.createObjectStore('seeds');};
 request.onsuccess=()=>{const db=request.result;try{const tx=db.transaction('pins');const query=tx.objectStore('pins').getAll();query.onsuccess=()=>{try{const records=new Map(seeds.map(x=>[x.id,x]));for(const item of query.result){try{const record=GalleryCore.normalize(item);if(!records.has(record.id))records.set(record.id,record);}catch(_){}}render([...records.values()]);}finally{db.close();}};query.onerror=()=>db.close();}catch(_){db.close();}};
})();

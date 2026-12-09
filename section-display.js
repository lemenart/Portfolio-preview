(function(){
 const titles=[...document.querySelectorAll('.section-display')];if(!titles.length)return;
 const ns='http://www.w3.org/2000/svg',ctx=document.createElement('canvas').getContext('2d');
 function fit(){
  for(const title of titles){
   const text=title.dataset.display||title.getAttribute('aria-label').toUpperCase();
   const lines=[text];
   if(title.dataset.rendered!==lines.join('|')){
    title.replaceChildren();
    for(const line of lines){
     const svg=document.createElementNS(ns,'svg'),glyph=document.createElementNS(ns,'text');
     svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');
     glyph.setAttribute('x','0');glyph.setAttribute('y','0');glyph.setAttribute('font-size','100');glyph.setAttribute('font-weight','900');glyph.style.letterSpacing='0px';glyph.textContent=line;svg.append(glyph);title.append(svg);
    }
    title.dataset.rendered=lines.join('|');
   }
   for(const svg of title.children){
    const glyph=svg.firstElementChild;
    let box;
    if(ctx){
     ctx.font='900 100px '+getComputedStyle(glyph).fontFamily;
     ctx.textAlign='left';ctx.textBaseline='alphabetic';
     const ink=ctx.measureText(glyph.textContent);
     // SVG getBBox includes font-wide ascender/descender space in some browsers.
     // Canvas actual bounds describe just the painted letter shapes.
     if(Number.isFinite(ink.actualBoundingBoxAscent)&&ink.actualBoundingBoxAscent+ink.actualBoundingBoxDescent>0){
      box={x:-ink.actualBoundingBoxLeft,y:-ink.actualBoundingBoxAscent,width:ink.actualBoundingBoxLeft+ink.actualBoundingBoxRight,height:ink.actualBoundingBoxAscent+ink.actualBoundingBoxDescent};
     }
    }
    if(!box)box=glyph.getBBox();
    if(!box.width||!box.height)continue;
    svg.setAttribute('viewBox',[box.x,box.y,box.width,box.height].join(' '));
    svg.style.aspectRatio=box.width+' / '+box.height;
    // Short translations should fill the width without becoming disproportionately tall.
    const naturalHeight = title.clientWidth * box.height / box.width;
    const height = document.documentElement.lang === 'en' ? Math.min(naturalHeight, title.clientWidth * .24) : naturalHeight;
    svg.setAttribute('preserveAspectRatio', height < naturalHeight ? 'none' : 'xMinYMin meet');
    svg.style.height=height+'px';
   }
   const overlap=title.lastElementChild.getBoundingClientRect().height*.2+'px';
   title.style.setProperty('--title-overlap',overlap);
   if(!title.classList.contains('section-display-contacts')&&title.nextElementSibling)title.nextElementSibling.style.setProperty('--section-overlap',overlap);
  }
 }
 fit();addEventListener('resize',fit);window.addEventListener('portfolio-language-change',fit);if(document.fonts)document.fonts.ready.then(fit);
})();

(function(){
 document.querySelectorAll('.case-related').forEach(section=>{
  const grid=section.querySelector('.case-related-grid');if(!grid)return;
  const all=[...grid.querySelectorAll('.topic-card')];
  const pinned=all.filter(card=>card.hasAttribute('data-pinned-story')).slice(0,4);
  const random=all.filter(card=>!card.hasAttribute('data-pinned-story'));
  for(let i=random.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[random[i],random[j]]=[random[j],random[i]];}
  grid.replaceChildren(...pinned,...random.slice(0,4-pinned.length));
 });
})();

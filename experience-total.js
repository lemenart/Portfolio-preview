(function(){
 const labels=document.querySelectorAll('[data-experience-total]');if(!labels.length)return;
 const month=value=>{const m=/^(\d{4})-(\d{2})$/.exec(value||'');return m&&+m[2]>=1&&+m[2]<=12?+m[1]*12+(+m[2]-1):null;};
 const now=new Date(),current=now.getFullYear()*12+now.getMonth(),months=new Set();
 (window.PortfolioSite.experience||[]).forEach(job=>{
  const start=month(job.start),end=job.end?month(job.end):current;
  if(start===null||end===null)return;
  for(let i=start;i<=Math.min(end,current);i++)months.add(i);
 });
 function word(n,forms){const a=n%100,b=n%10;return a>=11&&a<=14?forms[2]:b===1?forms[0]:b>=2&&b<=4?forms[1]:forms[2];}
 const years=Math.floor(months.size/12),rest=months.size%12;
 function render(){
 const parts=[];
 const english=document.documentElement.lang==='en';
 if(years)parts.push(years+' '+(english?(years===1?'year':'years'):word(years,['год','года','лет'])));
 if(rest)parts.push(rest+' '+(english?(rest===1?'month':'months'):word(rest,['месяц','месяца','месяцев'])));
 labels.forEach(label=>{label.textContent=(label.dataset.experiencePrefix||'')+parts.join(' ')+(english?' of professional experience':label.dataset.experienceSuffix||' (коммерческий опыт)');});
 }
 render();
 addEventListener('portfolio-language-change',render);
})();

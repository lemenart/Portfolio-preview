(function(){
 const label=document.getElementById('experience-total');if(!label)return;
 const month=value=>{const m=/^(\d{4})-(\d{2})$/.exec(value||'');return m&&+m[2]>=1&&+m[2]<=12?+m[1]*12+(+m[2]-1):null;};
 const now=new Date(),current=now.getFullYear()*12+now.getMonth(),months=new Set();
 document.querySelectorAll('.experience-row[data-start]').forEach(row=>{
  const start=month(row.dataset.start),end=row.dataset.end?month(row.dataset.end):current;
  if(start===null||end===null)return;
  for(let i=start;i<=Math.min(end,current);i++)months.add(i);
 });
 function word(n,forms){const a=n%100,b=n%10;return a>=11&&a<=14?forms[2]:b===1?forms[0]:b>=2&&b<=4?forms[1]:forms[2];}
 const years=Math.floor(months.size/12),rest=months.size%12,parts=[];
 if(years)parts.push(years+' '+word(years,['год','года','лет']));
 if(rest)parts.push(rest+' '+word(rest,['месяц','месяца','месяцев']));
 label.textContent=parts.length?'· '+parts.join(' ')+' (коммерческий опыт)':'';
})();

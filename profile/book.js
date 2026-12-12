(()=>{
 const $=s=>document.querySelector(s),menu=$('.cp-tools details'),pdf=$('.cp-tools>a');
 const langs=['fa','en','ar','ckb','ru'];
 const names=['فارسی','English','العربية','کوردی','Русский'];
 const bar=$('.trade-header .nav');
 new ResizeObserver(()=>$('.cp').style.setProperty('--bar',bar.offsetHeight+'px')).observe(bar);
 function refresh(){
 const i=Math.max(0,langs.indexOf(document.documentElement.lang));
 document.querySelectorAll('[data-copy]').forEach(n=>n.textContent=profileData[n.dataset.copy][i]);
 document.title=profileData[0][i]+' | '+profileData[1][i];
 $('meta[name=description]').content=profileData[3][i]+' · '+profileData[4][i];
 menu.querySelector('summary').textContent=['فهرست کاتالوگ','Contents','فهرس الملف','ناوەڕۆک','Содержание'][i];
 pdf.href='TGR-'+langs[i]+'.pdf';
 pdf.textContent=['دانلود PDF فارسی','Download PDF','تحميل PDF','داگرتنی PDF','Скачать PDF'][i];
 pdf.setAttribute('aria-label',pdf.textContent+' · '+names[i]);
 }
 new MutationObserver(refresh).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 refresh();
 document.addEventListener('click',e=>{if(!menu.contains(e.target)||e.target.closest('a'))menu.open=false});
})();

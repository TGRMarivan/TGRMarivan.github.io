(()=>{
 const words={
 trade:['Trade services','خدمات التجارة','خزمەتگوزاریی بازرگانی','Торговые услуги'],
 fields:['Business sectors','مجالات العمل','بوارەکانی کار','Отрасли'],
 source:['Sourcing enquiry','استعلام توريد','داوای دابینکردن','Запрос поставки'],
 invest:['Investment','الاستثمار','وەبەرهێنان','Инвестиции'],
 plans:['Development plans','خطط التطوير','پلانەکانی گەشەپێدان','Планы развития'],
 phonesPlan:['Mobile phone imports','استيراد الهواتف المحمولة','هاوردەکردنی مۆبایل','Импорт мобильных телефонов'],
 fabricPlan:['Fabric imports','استيراد الأقمشة','هاوردەکردنی قوماش','Импорт тканей'],
 lgPlan:['LG home appliance imports','استيراد الأجهزة المنزلية من إل جي','هاوردەکردنی کەلوپەلی ماڵی LG','Импорт бытовой техники LG'],
 samsungPlan:['Samsung home appliance imports','استيراد الأجهزة المنزلية من سامسونج','هاوردەکردنی کەلوپەلی ماڵی Samsung','Импорт бытовой техники Samsung'],
 partsPlan:['Automotive spare parts sourcing','توفير قطع غيار السيارات','دابینکردنی پارچەی یەدەگی ئۆتۆمبێل','Поставка автозапчастей'],
 planned:['Planned','ضمن الخطة','لە پلاندان','В планах'],
 developing:['In development','قيد التطوير','لە قۆناغی گەشەپێدان','В разработке'],
 catalog:['Vehicle catalogue','كتالوج السيارات','کاتەلۆگی ئۆتۆمبێل','Каталог авто'],
 about:['About us','من نحن','دەربارەمان','О нас'],
 contact:['Contact','اتصل بنا','پەیوەندی','Контакты'],
 guide:['Import guide','دليل الاستيراد','ڕێنمایی هاوردە','Импорт авто'],
 mag:['Auto journal','مجلة السيارات','گۆڤاری ئۆتۆمبێل','Автожурнал'],
 media:['Gallery','المعرض','وێنەکان','Галерея'],
 resources:['Trade guides','أدلة التجارة','ڕێنمایی بازرگانی','Справочник'],
 home:['Home','الرئيسية','سەرەکی','Главная'],
 see:['Explore services','عرض الخدمات','خزمەتگوزارییەکان','Все услуги'],
 cars:['Vehicle imports','استيراد السيارات','هاوردەی ئۆتۆمبێل','Импорт авто'],
 mach:['Machinery','الآلات','ئامێرەکان','Техника'],
 profile:['Our company','عن الشركة','دەربارەی کۆمپانیا','О компании'],
 bio:['Tejarat Gostar Rozhman imports and exports goods in the Baneh and Marivan Free Zone.','تعمل شركة تجارت گستر روژمان في الاستيراد والتصدير في المنطقة الحرة بانه ومريوان.','کۆمپانیای تێجارەت گۆستەر ڕۆژمان لە ناوچەی ئازادی بانە و مەریوان لە بواری هاوردە و هەناردە کار دەکات.','Tejarat Gostar Rozhman занимается импортом и экспортом в свободной зоне Бане и Мариван.']
 };
 const nodes=Array.from(document.querySelectorAll('[data-ui]'),n=>[n,n.textContent]);
 function update(){
 const lang=document.documentElement.lang,i=['en','ar','ckb','ru'].indexOf(lang);
 for(const [n,fa] of nodes)n.textContent=words[n.dataset.ui]?.[i]||fa;
 const h=document.querySelector('#home h1');
 if(h&&lang==='fa'){const gold=document.createElement('span');gold.textContent='جهان';h.replaceChildren('از مریوان تا ',gold)}
 }
 new MutationObserver(update).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});update();
 document.addEventListener('click',e=>{
 for(const m of document.querySelectorAll('.branch[open],.section-menu[open]'))if(!m.contains(e.target)||e.target.closest('a'))m.open=false;
 if(e.target.closest('.desktop-paths')&&document.querySelector('#mainmenu.open'))document.querySelector('.nav-toggle').click();
 });
})();

/* Progressive enhancement: never alter downloads, product links or the
   existing gallery. Original image links still work without dialog support. */
(()=>{
 if(typeof HTMLDialogElement==='undefined'||typeof HTMLDialogElement.prototype.showModal!=='function')return;
 const words={
 fa:['بزرگ‌نمایی تصویر','اندازه واقعی','اندازه متناسب','مشاهده فایل اصلی','بستن'],
 ckb:['گەورەکردنی وێنە','قەبارەی ڕاستەقینە','گونجاندن','وێنەی سەرەکی','داخستن'],
 ar:['تكبير الصورة','الحجم الفعلي','ملاءمة الشاشة','الصورة الأصلية','إغلاق'],
 en:['View poster','Actual size','Fit to screen','Open original','Close'],
 ru:['Просмотр изображения','Исходный размер','По размеру экрана','Оригинал','Закрыть']
 };
 const dialog=document.createElement('dialog');
 dialog.className='tgr-poster-dialog';
 dialog.setAttribute('aria-labelledby','tgr-poster-caption');
 dialog.innerHTML='<div class="tgr-poster-toolbar"><button type="button" class="tgr-poster-zoom" aria-pressed="false"></button><a class="tgr-poster-original" target="_blank" rel="noopener"></a><button type="button" class="tgr-poster-close"></button></div><div class="tgr-poster-scroll" tabindex="0"><img alt=""></div><p class="tgr-poster-caption" id="tgr-poster-caption"></p>';
 document.body.append(dialog);
 const zoom=dialog.querySelector('.tgr-poster-zoom'), original=dialog.querySelector('.tgr-poster-original'), close=dialog.querySelector('.tgr-poster-close'), scroll=dialog.querySelector('.tgr-poster-scroll'), img=scroll.querySelector('img'), caption=dialog.querySelector('.tgr-poster-caption');
 let opener=null;
 img.addEventListener('load',()=>{if(img.naturalWidth)img.style.setProperty('--tgr-image-width',img.naturalWidth+'px')});
 function labels(){const code=document.documentElement.lang.toLowerCase();return words[code]||words[code.split('-')[0]]||words.fa}
 function update(){const w=labels();zoom.textContent=scroll.classList.contains('is-zoomed')?w[2]:w[1];original.textContent=w[3];close.textContent=w[4];}
 function reset(){scroll.classList.remove('is-zoomed');zoom.setAttribute('aria-pressed','false');scroll.scrollTop=0;scroll.scrollLeft=0;update()}
 zoom.addEventListener('click',()=>{const on=scroll.classList.toggle('is-zoomed');zoom.setAttribute('aria-pressed',String(on));scroll.scrollTop=0;scroll.scrollLeft=0;update()});
 close.addEventListener('click',()=>dialog.close());
 dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
 dialog.addEventListener('close',()=>{img.removeAttribute('src');img.style.removeProperty('--tgr-image-width');reset();if(opener&&opener.isConnected)opener.focus();opener=null;window.dispatchEvent(new Event('tgr-poster-close'))});
 new MutationObserver(update).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});update();
 document.addEventListener('click',e=>{
  if(e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||!(e.target instanceof Element))return;
  const a=e.target.closest('a.poster-open,a.tgr-visual-frame,#posters .poster-gallery figure>a,#plates a.zero-open,.zero-actions a:not([download]),#plates a.poster-link');
  if(!a||a.hasAttribute('download'))return;
  const url=new URL(a.href,location.href);
  if(url.origin!==location.origin||!/[.](png|jpe?g|webp|avif)$/i.test(url.pathname))return;
  if(dialog.open)return;
  try{dialog.showModal()}catch{return}
  e.preventDefault();opener=a;reset();
  const picture=a.querySelector('img');const figure=a.closest('figure');const name=figure?.querySelector('figcaption>span:first-child')?.textContent?.trim()||picture?.alt||figure?.querySelector('figcaption')?.textContent?.trim()||a.textContent.trim()||labels()[0];
  caption.textContent=name;img.alt=name;original.href=url.href;img.src=url.href;
  close.focus();
  window.dispatchEvent(new Event('tgr-poster-open'));
 });
})();

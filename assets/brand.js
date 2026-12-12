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

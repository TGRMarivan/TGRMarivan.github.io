(()=>{
 const root=document.querySelector('#plates'),out=root.querySelector('output');
 function show(){
 const values=[...root.querySelectorAll('select')].map(e=>e.value);
 out.textContent=values.includes('')?'':window.autoText(values.some(x=>['14','17','19'].includes(x))?'ابتدا پلاک ملی را بررسی کنید. پیش از خرید، امکان شماره‌گذاری همان تیپ و سال ساخت را استعلام کنید.':'پلاک منطقه آزاد را بررسی کنید. پیش از پرداخت، مسیرهای معمول، مجوز سفر و هزینه نهایی را کتبی تأیید کنید.');
 }
 root.addEventListener('change',show);window.addEventListener('auto-language-change',show);
 window.addEventListener('pageshow',show);
})();

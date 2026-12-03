'use strict';
(() => {
  const box = document.getElementById('costForm');
  const result = document.getElementById('estimate');
  const print = document.getElementById('printEstimate');
  const refresh = document.getElementById('refreshRates');
  const status = document.getElementById('rateStatus');
  const text = s => window.autoText ? window.autoText(s) : s;
  const format = n => new Intl.NumberFormat(document.documentElement.lang, {maximumFractionDigits: 0}).format(n);
  let quotes = null;
  let busy = false;
  function showQuotes() {
    if (!quotes) return;
    for (const [key, q] of Object.entries(quotes)) {
      document.getElementById(key).textContent = format(q.price * 10) + ' ' + text('ریال');
      const time = new Intl.DateTimeFormat(document.documentElement.lang, {dateStyle:'short',timeStyle:'short',timeZone:'Asia/Tehran'}).format(new Date(q.timestamp));
      document.getElementById(key + 'Time').textContent = time + (q.stale || Date.now()-Date.parse(q.timestamp)>3600000 ? ' · '+text('آخرین نرخ ثبت‌شده') : '');
    }
  }
  async function load() {
    if (busy) return;
    busy = true;
    refresh.disabled = true;
    const controller = new AbortController();
    const timeout = setTimeout(()=>controller.abort(),12000);
    try {
      const response = await fetch('https://raw.githubusercontent.com/iran-market/iran-market.github.io/main/data/popular.json', {cache:'no-cache',signal:controller.signal});
      if (!response.ok) throw Error();
      const {data} = await response.json();
      const next = {};
      for (const key of ['usd','eur']) {
        const q = data.find(row => row.symbol === key.toUpperCase()+'_IRR_FREE' && row.currency==='IRT' && row.market==='iran_free' && row.unit_size===1);
        if (!q || !(q.price>0) || !Number.isFinite(Date.parse(q.timestamp))) throw Error();
        next[key]=q;
      }
      quotes=next;
      showQuotes();
      if (!box.elements.usdRate.value && !box.dataset.edited) box.elements.usdRate.value=String(next.usd.price*10);
      status.textContent=text('زمان نمایش، زمان اعلام منبع است. بررسی خودکار هر یک دقیقه انجام می‌شود.');
    } catch {
      status.textContent=text('ارتباط با منبع نرخ برقرار نشد. برای محاسبه می‌توانید نرخ را دستی وارد کنید.');
    } finally {clearTimeout(timeout); refresh.disabled=false; busy=false;}
  }
  function number(field) {
    const raw=field.value.trim().replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[٬,]/g,'').replace(/٫/g,'.');
    return !raw && !field.required ? 0 : /^\d+(\.\d+)?$/.test(raw) ? Number(raw) : NaN;
  }
  function clear(){result.textContent=''; print.hidden=true;}
  box.addEventListener('input',event=>{event.target.setCustomValidity('');if(event.target.name==='usdRate')box.dataset.edited='1';clear();});
  box.addEventListener('reset',()=>{clear();for (const el of box.querySelectorAll('input')) el.setCustomValidity('');});
  box.addEventListener('submit',event=>{
    event.preventDefault();
    let values={};
    for (const field of box.querySelectorAll('[name]')) {
      const value=number(field);
      if (!Number.isFinite(value)||value<0||(['value','baseRate'].includes(field.name)&&value===0)) {
        field.setCustomValidity(text('عدد معتبر وارد کنید.'));field.reportValidity();return;
      }
      values[field.name]=value;
    }
    const base=values.value*values.baseRate, duty=base*values.percent/100, total=duty+values.plate+values.fees;
    if (!Number.isSafeInteger(Math.round(total))||!Number.isSafeInteger(Math.round(base))) {result.textContent=text('مبلغ خارج از محدوده محاسبه است.');return;}
    const lines=[[text('ارزش مبنا'),base],[text('عوارض'),duty],[text('پلاک و بیمه'),values.plate],[text('سایر هزینه‌ها'),values.fees],[text('جمع برآورد'),total]];
    result.replaceChildren(...lines.map(([label, amount])=>{const p=document.createElement('p');p.textContent=label+' · '+format(amount)+' '+text('ریال');return p;}));
    if(values.usdRate>0){const p=document.createElement('p');p.textContent=text('معادل دلار')+' · '+new Intl.NumberFormat(document.documentElement.lang,{maximumFractionDigits:2}).format(total/values.usdRate);result.append(p);}
    print.hidden=false;
  });
  print.addEventListener('click',()=>window.print());
  refresh.addEventListener('click',load);
  window.addEventListener('auto-language-change',()=>{showQuotes();clear();});
  load();
  setInterval(()=>{if(!document.hidden)load();},60000);
})();

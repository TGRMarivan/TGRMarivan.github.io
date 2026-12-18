'use strict';
(() => {
  const box = document.getElementById('costForm');
  const result = document.getElementById('estimate');
  const print = document.getElementById('printEstimate');
  const refresh = document.getElementById('refreshRates');
  const status = document.getElementById('rateStatus');
  const text = s => window.autoText ? window.autoText(s) : s;
  const format = n => new Intl.NumberFormat(document.documentElement.lang, {maximumFractionDigits: 0}).format(n);
  let quotes = {};
  let busy = false;
  function fresh(quote) {
    if (!quote || quote.stale) return false;
    const age = Date.now() - Date.parse(quote.timestamp);
    return age >= 0 && age <= 3600000;
  }
  function fillDollarRate() {
    if (box && !box.dataset.edited) {
      box.elements.usdRate.value = fresh(quotes.usd) ? String(quotes.usd.price) : '';
    }
  }
  function showQuotes() {
    if (!refresh) return;
    const displayedTimes = [];
    for (const key of ['usd','eur','iqd']) {
      const quote = quotes[key];
      if (!quote) {
        document.getElementById(key).textContent = '—';
        document.getElementById(key+'Time').textContent = '—';
        continue;
      }
      const field = document.getElementById(key);
      if (!field) continue;
      const unit = document.createElement('span');
      unit.className = 'quote-unit';
      unit.textContent = ' ' + text('ریال');
      field.replaceChildren(format(quote.price), unit);
      const time = new Intl.DateTimeFormat(document.documentElement.lang, {dateStyle:'short', timeStyle:'short', timeZone:'Asia/Tehran'}).format(new Date(quote.timestamp));
      const caption = time + (!fresh(quote) ? ' · '+text('آخرین نرخ ثبت‌شده') : '');
      document.getElementById(key+'Time').textContent = caption;
      displayedTimes.push(caption);
    }
    const shared = displayedTimes.length === 3 && new Set(displayedTimes).size === 1;
    document.querySelector('.quote-freshness').hidden = !displayedTimes.length;
    const common = document.getElementById('commonQuoteTime');
    common.hidden = !shared;
    common.textContent = shared ? displayedTimes[0] : '';
    document.getElementById('individualQuoteTimes').hidden = shared;
  }
  async function load() {
    if (busy) return;
    busy = true;
    if (refresh) refresh.disabled = true;
    const controller = new AbortController();
    const timeout = setTimeout(()=>controller.abort(),12000);
    try {
      const response = await fetch('https://raw.githubusercontent.com/iran-market/iran-market.github.io/main/data/latest.json', {cache:'no-cache',signal:controller.signal});
      if (!response.ok) throw Error();
      const {data} = await response.json();
      const rates = data.categories.currency;
      const next = {};
      let found = 0;
      for (const key of ['usd','eur','iqd']) {
        const q = rates.find(row => row.symbol === key.toUpperCase()+'_IRR_FREE' && row.market==='iran_free');
        if (!q || !['IRT','IRR'].includes(q.currency) || !(q.unit_size>0) || !(q.price>0) || !Number.isFinite(Date.parse(q.timestamp))) continue;
        const price = q.price * (q.currency==='IRT' ? 10 : 1) / q.unit_size;
        if (!Number.isFinite(price) || price <= 0) continue;
        next[key] = {price,timestamp:q.timestamp,stale:q.stale};
        found++;
      }
      if (!found) throw Error();
      quotes = next;
      showQuotes();
      if (!result?.textContent) fillDollarRate();
      if (status) status.textContent = text(found===3 ? 'زمان نمایش، زمان اعلام منبع است. بررسی خودکار هر یک دقیقه انجام می‌شود.' : 'برخی نرخ‌ها هنوز از منبع دریافت نشده‌اند.');
    } catch {
      if (status) {
        status.textContent=text('ارتباط با منبع نرخ برقرار نشد. برای محاسبه می‌توانید نرخ را دستی وارد کنید.');
        if (!Object.keys(quotes).length) status.closest('details').open = true;
      }
    } finally {clearTimeout(timeout); if(refresh) refresh.disabled=false; busy=false;}
  }
  refresh?.addEventListener('click',load);
  window.addEventListener('auto-language-change',showQuotes);
  const target = refresh ? document.getElementById('rates') : box;
  if (target) {
    let visible = false;
    let lastAttempt = 0;
    function loadWhenVisible() {
      if (!visible || document.hidden || Date.now() - lastAttempt < 60000) return;
      lastAttempt = Date.now();
      load();
    }
    const observer = new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;
      loadWhenVisible();
    }, {rootMargin:'100px'});
    observer.observe(target);
    document.addEventListener('visibilitychange',loadWhenVisible);
    if (refresh) setInterval(loadWhenVisible,15000);
  }
  if (!box) return;
  function number(field) {
    const raw = field.value.trim()
      .replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))
      .replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
      .replace(/٫/g, '.');
    if (!raw) return field.required ? NaN : 0;
    // Only strip verified thousands groups in amounts. Rates in percent use
    // a single decimal separator, so 12,5 must never become 125.
    if (field.name !== 'percent') {
      if (/^[1-9]\d{0,2}(,\d{3})+(\.\d+)?$/.test(raw)) return Number(raw.replace(/,/g, ''));
      if (/^[1-9]\d{0,2}(٬\d{3})+([.,،]\d+)?$/.test(raw)) {
        return Number(raw.replace(/٬/g, '').replace(/[,،]/, '.'));
      }
    }
    return /^\d+([.,،]\d+)?$/.test(raw) ? Number(raw.replace(/[,،]/, '.')) : NaN;
  }
  function clear(){result.textContent=''; print.hidden=true;}
  box.addEventListener('input',event=>{event.target.setCustomValidity('');if(event.target.name==='usdRate')box.dataset.edited='1';clear();});
  box.addEventListener('reset',()=>{
    clear();
    delete box.dataset.edited;
    for (const el of box.querySelectorAll('input')) el.setCustomValidity('');
  });
  box.addEventListener('submit',event=>{
    event.preventDefault();
    if (box.elements.usdRate.value && !box.dataset.edited && !fresh(quotes.usd)) {
      box.elements.usdRate.value = '';
    }
    const values={};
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
    if (values.usdRate > 0) {
      const usd = total / values.usdRate;
      const p = document.createElement('p');
      const amount = new Intl.NumberFormat(document.documentElement.lang, {maximumFractionDigits:2});
      const converted = usd > 0 && usd < 0.01 ? '< ' + amount.format(0.01) : amount.format(usd);
      const value = document.createElement('bdi');
      value.dir = 'ltr';
      value.textContent = Number.isFinite(usd) ? converted : '—';
      p.append(text('معادل دلار') + ' · ', value);
      result.append(p);
    }
    print.hidden=false;
  });
  print.addEventListener('click',()=>window.print());
  window.addEventListener('auto-language-change',clear);
})();

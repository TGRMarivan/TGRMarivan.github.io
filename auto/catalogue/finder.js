'use strict';
(() => {
  const panel = document.getElementById('finder');
  const form = document.getElementById('find-car');
  const results = document.getElementById('matches');
  const list = results.querySelector('.finder-list');
  const heading = results.querySelector('h2');
  const t = value => window.autoText ? window.autoText(value) : value;

  // Editorial preferences, not quoted prices. A 7 means a seven-seat
  // configuration exists in the model family, subject to trim verification.
  // [people, budget segment, city preference, family preference, cargo preference]
  const profiles = {
    outlander: [7,2,2,5,0], lc300: [7,3,1,4,0], 'lc79-double': [5,3,0,1,4],
    'santa-fe': [5,2,2,5,0], prado150: [7,3,1,4,0], 'lc79-single': [2,3,0,0,5],
    x5: [5,3,2,4,0], g63: [5,3,1,2,0], elantra: [5,1,5,2,0],
    nx250: [5,3,3,4,0], ux300h: [5,3,5,2,0], sportage: [5,2,3,5,0],
    seltos: [5,1,4,3,0], kicks: [5,1,4,3,0], sentra: [5,1,5,2,0],
    atto3: [5,2,4,4,0], tiggo4: [5,1,4,3,0], 'cs55-phev': [5,2,3,4,0],
    'seal-u': [5,2,3,5,0], 'tiggo7-pro': [5,2,3,4,0], hilux: [5,2,1,1,5],
    'land-cruiser': [7,3,1,4,0]
  };
  const vehicles = Array.from(document.querySelectorAll('#carlist .car'));
  function recommend({usage, people, shape, power, budget}) {
    const matches = [];
    for (const card of vehicles) {
      if (!profiles[card.id]) continue;
      const [capacity, tier, city, family, cargo] = profiles[card.id];
      const {fuel,body} = card.dataset;
      if (capacity < Number(people) || (power && fuel !== power) || (shape && body !== shape)) continue;
      if (usage === 'cargo' && !cargo) continue;
      if (usage !== 'cargo' && !shape && cargo) continue;
      const fit = {city, family, cargo}[usage];
      const score = fit - (budget ? 4 * Math.abs(Number(budget) - tier) : 0);
      matches.push({card, score});
    }
    return matches.sort((a,b) => b.score - a.score).slice(0,3);
  }

  function resultCard({card}) {
    const link = document.createElement('a');
    link.className = 'finder-model';
    link.href = '#' + card.id;
    const source = card.querySelector('img');
    const image = new Image();
    image.alt = '';
    image.src = source.src;
    const name = document.createElement('strong');
    name.dir = 'ltr';
    name.lang = 'en';
    name.textContent = card.querySelector('h3').textContent.trim();
    const specs = document.createElement('span');
    specs.textContent = t(card.dataset.body) + ' · ' + t(card.dataset.fuel);
    const capacity = card.querySelector('.spec dd')?.textContent.match(/([۰-۹٫]+) (لیتر|کیلووات‌ساعت)/);
    if (capacity) {
      const decimal = capacity[1].replace(/[۰-۹]/g,n => '۰۱۲۳۴۵۶۷۸۹'.indexOf(n)).replace('٫','.');
      const number = new Intl.NumberFormat(document.documentElement.lang, {maximumFractionDigits:2}).format(+decimal);
      const unit = document.createElement('bdi');
      unit.textContent = number + ' ' + t(capacity[2]);
      specs.append(' · ', unit);
    }
    const more = document.createElement('b');
    more.textContent = t('مشخصات خودرو');
    link.append(image,name,specs,more);
    if (card.querySelector('.illustration-note')) {
      const badge = document.createElement('small');
      badge.textContent = t('تصویرسازی مدل');
      link.append(badge);
    }
    // A previous brand/category search must never hide the selected vehicle.
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      panel.open = false;
      if (card.hidden) document.getElementById('resetFilters').click();
      card.querySelector('details').open = true;
      if (location.hash === link.hash) card.scrollIntoView();
    });
    return link;
  }

  function render() {
    const options = Object.fromEntries(new FormData(form));
    const matches = recommend(options);
    list.replaceChildren(...matches.map(resultCard));
    heading.textContent = t(matches.length ? 'مدل‌های پیشنهادی' : 'مدلی با این شرایط پیدا نشد');
    let note = '';
    if (matches.length && options.people === '7') {
      note = 'فقط نسخهٔ هفت‌نفره را بررسی کنید. تعداد صندلی‌ها را پیش از سفارش تأیید کنید.';
    } else if (!matches.length) {
      note = options.usage !== 'cargo' ? 'نوع بدنه یا سوخت را تغییر دهید یا برای مدل‌های دیگر مشاوره بگیرید.'
        : options.people === '7' ? 'برای حمل بار، پیکاپ‌های این فهرست حداکثر پنج‌نفره‌اند. برای ظرفیت بیشتر مشاوره بگیرید.'
        : 'برای حمل بار، بدنهٔ پیکاپ و سوخت دیزلی را بررسی کنید.';
    }
    const hints = note ? [t(note)] : [];
    if (options.budget && matches.some(({card}) => profiles[card.id][1] !== Number(options.budget))) {
      hints.push(t('بعضی پیشنهادها خارج از ردهٔ بودجهٔ انتخابی هستند.'));
    }
    results.querySelector('.finder-hint').textContent = hints.join(' ');
    results.hidden = false;
  }
  function show(element) {
    element.focus({preventScroll:true});
    element.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  }
  form.addEventListener('submit', event => {
    event.preventDefault();
    render();
    show(heading);
  });
  const clear = () => { results.hidden = true; list.replaceChildren(); };
  form.addEventListener('change',clear);
  form.addEventListener('reset',clear);
  results.querySelector('button').addEventListener('click', () => show(panel.querySelector('summary')));
  window.addEventListener('auto-language-change', () => { if (!results.hidden) render(); });
})();

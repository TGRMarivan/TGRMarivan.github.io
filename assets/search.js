(() => {
  'use strict';
  const base = new URL('../', document.currentScript.src);
  const paths = document.querySelector('.trade-header .desktop-paths');
  if (!paths) return;

  const languages = ['fa', 'en', 'ar', 'ckb', 'ru'];
  const labels = {
    title: ['جست‌وجو در سایت', 'Search this site', 'البحث في الموقع', 'گەڕان لە ماڵپەڕ', 'Поиск по сайту'],
    hint: ['نام خودرو، خدمات یا راهنما', 'Vehicle, service or guide', 'سيارة أو خدمة أو دليل', 'ئۆتۆمبێل، خزمەتگوزاری یان ڕێنما', 'Автомобиль, услуга или руководство'],
    close: ['بستن', 'Close', 'إغلاق', 'داخستن', 'Закрыть'],
    quick: ['دسترسی سریع', 'Quick links', 'روابط سريعة', 'بەستەرە خێراکان', 'Быстрые ссылки'],
    count: ['نتایج جست‌وجو', 'Results', 'نتائج البحث', 'ئەنجامەکان', 'Результаты'],
    empty: ['نتیجه‌ای پیدا نشد. عبارت دیگری بنویسید.', 'No results. Try another term.', 'لا توجد نتائج. جرّب عبارة أخرى.', 'ئەنجامێک نەدۆزرایەوە. وشەیەکی تر بنووسە.', 'Ничего не найдено. Измените запрос.'],
    loading: ['در حال بارگذاری…', 'Loading…', 'جارٍ التحميل…', 'بارکردن…', 'Загрузка…'],
    retry: ['تلاش دوباره', 'Retry', 'حاول مجددًا', 'دووبارە هەوڵ بدە', 'Повторить'],
    error: ['جست‌وجو بارگذاری نشد.', 'Could not load search.', 'تعذر تحميل البحث.', 'گەڕان بار نەکرا.', 'Не удалось загрузить поиск.']
  };
  const shortcuts = ['auto/catalogue/', 'forms/#calculator', 'auto/plates/', 'trade/#services', '#contact'];
  const lens = '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/></svg>';
  const opener = document.createElement('button');
  opener.type = 'button';
  opener.className = 'site-search-open';
  opener.setAttribute('aria-haspopup', 'dialog');
  opener.setAttribute('aria-controls', 'site-search');
  opener.innerHTML = lens;
  paths.before(opener);

  const dialog = document.createElement('dialog');
  dialog.id = 'site-search';
  dialog.setAttribute('aria-labelledby', 'site-search-title');
  dialog.innerHTML = `
    <div class="search-panel">
      <div class="search-top">
        <label id="site-search-title" for="site-query"></label>
        <button type="button" class="search-close"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m4 4 12 12M4 16 16 4"/></svg></button>
      </div>
      <div class="search-field">${lens}
        <input id="site-query" type="search" dir="auto" enterkeyhint="search" maxlength="120"
          autocomplete="off" spellcheck="false" autofocus aria-controls="site-results">
      </div>
      <div class="search-status" role="status" aria-atomic="true"></div>
      <button type="button" class="search-retry" hidden></button>
      <div id="site-results"></div>
    </div>`;
  document.body.append(dialog);
  const field = dialog.querySelector('input');
  const results = dialog.querySelector('#site-results');
  const status = dialog.querySelector('.search-status');
  const close = dialog.querySelector('.search-close');
  const retry = dialog.querySelector('.search-retry');
  let locale, index, pending, submitWhenReady = false;
  const text = key => labels[key][locale];

  function translate() {
    locale = Math.max(0, languages.indexOf(document.documentElement.lang));
    opener.title = text('title');
    opener.setAttribute('aria-label', text('title'));
    dialog.querySelector('label').textContent = text('title');
    close.setAttribute('aria-label', text('close'));
    field.placeholder = text('hint');
    retry.textContent = text('retry');
    if (dialog.open) render();
  }
  new MutationObserver(translate).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  translate();

  function normalize(value) {
    return value.normalize('NFKD').toLowerCase()
      .replace(/[\p{M}\u0640\u200c\u200d]/gu, '').replace(/[يى]/g, 'ی').replace(/ك/g, 'ک')
      .replace(/[۰-۹٠-٩]/g, digit => String(digit.charCodeAt(0) & 15))
      .replace(/(\d)[٬,](?=\d{3}\b)/g, '$1')
      .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  }
  const compact = str => str.replaceAll(' ', '');
  function prepare(entry) {
    const titles = [...entry.titles, entry.model || ''].map(normalize);
    const aliases = normalize(entry.aliases || '');
    return {
      ...entry, names: titles.map(compact), aliases,
      keywords: titles.join(' ') + ' ' + aliases,
      body: entry.content.map(normalize)
    };
  }
  function matches(query) {
    if (!query) return shortcuts.map(key => ({item: index.get(key)})).filter(hit => hit.item);
    const parts = [...new Set(query.split(' '))];
    const phrase = compact(query);
    // Keep short Latin codes such as EPL from matching the middle of "reply".
    const code = /^[a-z]{2,3}$/.test(query);
    const ranked = [];
    for (const item of index.values()) {
      let score = 0, snippet;
      if (item.names.includes(phrase)) score = 100;
      else if (item.names.some(name => name.startsWith(phrase))) score = 85;
      else if (item.names.some(name => name.includes(phrase))) score = 75;
      else if (item.aliases.includes(query)) score = 65;
      else if (parts.every(part => item.keywords.includes(part))) score = 60;
      else {
        const needed = parts.filter(part => !item.keywords.includes(part));
        for (let i = 0; i < item.body.length; i++) {
          const body = item.body[i];
          if (code && !(' ' + body).includes(' ' + query)) continue;
          const exact = body.includes(query);
          const joined = !exact && parts.length > 1 && body.includes(phrase);
          if (!exact && !joined && !needed.every(part => body.includes(part))) continue;
          const weight = (exact ? 47 : joined ? 42 : 30 - 20 * needed.length / parts.length)
            + (locale === i ? 5 : 0);
          if (weight > score) {
            score = weight;
            snippet = {source: item.content[i], body, term: exact ? query : joined ? phrase : needed[0]};
          }
        }
      }
      if (score) ranked.push({item, score, snippet});
    }
    return ranked.sort((a, b) => b.score - a.score);
  }

  // Map a normalized match back to whole words in the original spelling.
  function excerpt({source, body, term}) {
    const start = compact(body.slice(0, body.indexOf(term))).length;
    const end = start + compact(term).length;
    const words = source.split(' ');
    let offset = 0, from = 0, to = 0;
    for (let i = 0; i < words.length; i++) {
      if (offset <= start) from = i;
      offset += compact(normalize(words[i])).length;
      if (offset >= end) { to = i + 1; break; }
    }
    const before = words.slice(Math.max(0, from - 4), from).join(' ');
    const after = words.slice(to, to + 6).join(' ');
    const mark = document.createElement('mark');
    mark.textContent = words.slice(from, to).join(' ');
    const snippet = document.createElement('small');
    snippet.dir = 'auto';
    snippet.append(from > 4 ? '… ' : '', before && before + ' ', mark,
      after && ' ' + after, to + 6 < words.length ? ' …' : '');
    return snippet;
  }
  function resultLink({item, snippet}) {
    const link = document.createElement('a');
    link.href = new URL(item.url, base);
    const title = document.createElement('span');
    title.textContent = item.titles[locale];
    link.append(title);
    const page = item.url.split('#')[0];
    const parent = item.url.startsWith('trade/#plan-') ? 'trade/#import-plans' : page;
    const caption = item.model || (item.url.includes('#') && index.get(parent)?.titles[locale]);
    if (snippet) title.append(excerpt(snippet));
    else if (caption && caption !== title.textContent) {
      const small = document.createElement('small');
      small.dir = 'auto';
      small.textContent = caption;
      title.append(small);
    }
    return link;
  }
  function render() {
    if (!index) return;
    const query = normalize(field.value);
    const items = matches(query);
    status.textContent = !query ? text('quick') : items.length
      ? text('count') + ' · ' + items.length.toLocaleString(languages[locale]) : text('empty');
    results.replaceChildren(...items.map(resultLink));
    results.scrollTop = 0;
  }
  async function load() {
    if (index) return render();
    if (pending) return;
    pending = true;
    retry.hidden = true;
    status.textContent = text('loading');
    try {
      const response = await fetch(new URL('assets/search-index.json', base));
      if (!response.ok) throw new Error('Search index unavailable');
      const data = await response.json();
      index = new Map(data.map(entry => [entry.url, prepare(entry)]));
      render();
      if (submitWhenReady && dialog.open) results.firstElementChild?.click();
    } catch {
      status.textContent = text('error');
      retry.hidden = false;
    } finally {
      submitWhenReady = pending = false;
    }
  }

  function fitKeyboard() {
    if (dialog.open && window.visualViewport) {
      dialog.style.setProperty('--visible-height', Math.round(window.visualViewport.height) + 'px');
    }
  }
  window.visualViewport?.addEventListener('resize', fitKeyboard);
  opener.addEventListener('click', () => {
    document.querySelector('.nav-toggle[aria-expanded="true"]')?.click();
    document.querySelectorAll('.trade-header details[open]').forEach(menu => menu.open = false);
    field.value = '';
    dialog.showModal();
    fitKeyboard();
    field.focus();
    load();
  });
  retry.addEventListener('click', () => { field.focus(); load(); });
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => { submitWhenReady = false; });
  field.addEventListener('input', () => { submitWhenReady = false; render(); });
  dialog.addEventListener('keydown', event => {
    if (event.isComposing || event.altKey || event.ctrlKey || event.metaKey) return;
    const link = event.target.closest('a');
    if (event.key === 'Escape') {
      event.preventDefault();
      dialog.close();
    } else if (event.key === 'Enter' && event.target === field) {
      event.preventDefault();
      if (pending) submitWhenReady = true;
      else results.firstElementChild?.click();
    } else if (link || event.target === field) {
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        (link?.nextElementSibling || results.firstElementChild)?.focus();
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        (link ? link.previousElementSibling || field : results.lastElementChild)?.focus();
      }
    }
  });
  results.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    dialog.close();
    // Keep an in-progress form and the current page state when jumping locally.
    if (link.pathname !== location.pathname || !link.hash) return;
    event.preventDefault();
    const target = document.getElementById(link.hash.slice(1));
    if (target?.matches('.car[hidden]')) document.getElementById('resetFilters').click();
    if (location.hash !== link.hash) location.hash = link.hash;
    else {
      syncSections();
      revealTarget();
      if (target && !target.matches('dialog')) target.scrollIntoView();
    }
  });
  function revealTarget() {
    const target = document.getElementById(location.hash.slice(1));
    if (!target) return;
    if (target.id === 'biz-view' && !target.open) {
      document.querySelector('.biz-poster a')?.click();
      return;
    }
    if (target.matches('.car')) {
      const details = target.querySelector('details');
      if (details) details.open = true;
    }
    if (target.matches('.car, article.card, .biz-plans li, details[open]') || target.querySelector(':scope > .wrap > details[open]')) {
      target.scrollIntoView({ block: 'start' });
    }
  }
  window.addEventListener('hashchange', revealTarget);
  window.addEventListener('pageshow', event => { if (!event.persisted) revealTarget(); });
})();

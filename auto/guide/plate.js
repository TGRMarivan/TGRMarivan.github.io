(() => {
  const panel = document.getElementById('choose');
  const form = document.getElementById('plate-choice');
  if (!form) return;
  const cars = document.querySelector('.plate-contact .choice-cars');
  const fields = [...form.querySelectorAll('select')];
  const output = form.querySelector('output');
  const text = s => window.autoText ? window.autoText(s) : s;
  let validating = false;

  function reveal(element) {
    requestAnimationFrame(() => {
      if (!panel.open || !element.getClientRects().length) return;
      const rect = element.getBoundingClientRect();
      const top = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      const bottom = window.visualViewport?.height || innerHeight;
      if (rect.top < top || rect.bottom > bottom - 12) {
        const fullPanel = panel.offsetHeight + 20 <= bottom - top;
        const target = fullPanel ? panel : element;
        target.scrollIntoView({block: target === panel ? 'start' : 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
      }
    });
  }

  function show() {
    const missing = fields.find(field => !field.value);
    cars.hidden = !panel.open || Boolean(missing);
    fields.forEach(field => {
      if (validating && !field.value) field.setAttribute('aria-invalid', 'true');
      else field.removeAttribute('aria-invalid');
    });
    output.classList.toggle('choice-error', Boolean(validating && missing));
    if (missing) {
      output.textContent = validating ? text('لطفاً به هر سه سؤال پاسخ دهید.') : '';
      return missing;
    }
    validating = false;
    const [where, trips, resale] = fields.map(field => field.value);
    const national = where === '14' || trips === '17' || resale === '19';
    const reason = where === '14' ? 'بیشتر رانندگی شما خارج از منطقه است.'
      : trips === '17' ? 'مرتب از منطقه خارج می‌شوید.'
      : resale === '19' ? 'امکان فروش خودرو خارج از منطقه برایتان مهم است.'
      : 'بیشتر مسیرهای شما داخل منطقه است.';
    const heading = document.createElement('strong');
    heading.textContent = text('پیشنهاد اولیه') + ' · ' + text(national ? 'پلاک ملی' : 'پلاک منطقه آزاد');
    const advice = national
      ? 'پیش از خرید، امکان شماره‌گذاری همان تیپ و سال ساخت را استعلام کنید.'
      : 'پیش از پرداخت، مسیرهای معمول، مجوز سفر و هزینه نهایی را کتبی تأیید کنید.';
    output.replaceChildren(heading, text(reason) + ' ' + text(advice));
  }

  panel.addEventListener('toggle', () => {
    show();
    if (panel.open && location.hash !== '#choose') reveal(panel);
  });
  form.addEventListener('change', () => {
    if (!show()) reveal(output);
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    validating = true;
    const target = show() || output;
    target.focus({preventScroll: true});
    reveal(target);
  });
  form.addEventListener('reset', () => {
    validating = false;
    queueMicrotask(() => {
      show();
      fields[0].focus({preventScroll: true});
      reveal(fields[0]);
    });
  });
  window.addEventListener('auto-language-change', show);
  window.addEventListener('pageshow', show);
  show();
})();

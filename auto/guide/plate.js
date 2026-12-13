(() => {
  const panel = document.getElementById('choose');
  const form = document.getElementById('plate-choice');
  if (!form) return;
  const cars = document.querySelector('.plate-contact .choice-cars');
  const fields = [...form.querySelectorAll('select')];
  const output = form.querySelector('output');
  const text = s => window.autoText ? window.autoText(s) : s;
  const submit = form.querySelector('[type=submit]');
  const edit = form.querySelector('.edit-choice');
  const next = form.querySelector('.next-choice');
  let step = 'questions';

  function setStep(finished) {
    for (const field of fields) field.closest('label').hidden = finished;
    submit.hidden = finished;
    edit.hidden = next.hidden = !finished;
    form.classList.toggle('showing-result', finished);
  }

  function goTo(element) {
    element.focus({preventScroll: true});
    panel.scrollIntoView({block:'start', behavior:'instant'});
    reveal(element);
  }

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

  function render() {
    const missing = fields.find(field => !field.value);
    if (step === 'result' && missing) step = 'questions';
    if (step === 'error' && !missing) step = 'questions';
    const finished = step === 'result';
    setStep(finished);
    cars.hidden = !panel.open || !finished;
    for (const field of fields) {
      if (step === 'error' && !field.value) field.setAttribute('aria-invalid', 'true');
      else field.removeAttribute('aria-invalid');
    }
    output.classList.toggle('choice-error', step === 'error');
    if (!finished) {
      output.textContent = step === 'error' ? text('لطفاً به هر سه سؤال پاسخ دهید.') : '';
      return;
    }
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
    render();
    if (panel.open && location.hash !== '#choose') reveal(panel);
  });
  form.addEventListener('change', () => {
    if (step === 'result') step = 'questions';
    render();
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const missing = fields.find(field => !field.value);
    step = missing ? 'error' : 'result';
    render();
    goTo(missing || output);
  });
  function returnToQuestions() {
    step = 'questions';
    render();
    goTo(fields[0]);
  }
  edit.addEventListener('click', returnToQuestions);
  // Clear the recommendation immediately, even before native reset clears the selects.
  form.addEventListener('reset', returnToQuestions);
  window.addEventListener('auto-language-change', render);
  window.addEventListener('pageshow', render);
  render();
})();

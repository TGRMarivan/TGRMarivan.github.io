'use strict';
// Reject blank required answers and unusable phone numbers before preparing a message.
function validateContact(field) {
  if (!field.required || field.disabled || !field.matches('input,textarea')) return;
  const value = field.value.trim();
  let issue = '';
  if (!value) issue = 'لطفاً این فیلد ضروری را تکمیل کنید.';
  else if (field.type === 'tel') {
    const phone = value.replace(/[\s()\-]/g, '');
    if (!/^\+?[0-9۰-۹٠-٩]{7,15}$/.test(phone)) issue = 'شماره تماس باید بین ۷ تا ۱۵ رقم داشته باشد.';
  }
  field.setCustomValidity(issue ? window.autoText(issue) : '');
}
for (const form of document.querySelectorAll('form[data-mailto], #requestForm')) {
  function checkFields() {
    for (const field of form.querySelectorAll('input,textarea')) validateContact(field);
  }
  form.addEventListener('input', event => {
    validateContact(event.target);
    form.querySelector('[role=status]')?.replaceChildren();
  });
  form.addEventListener('change', checkFields);
  form.addEventListener('submit', event => {
    checkFields();
    if (!form.reportValidity()) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }, true);
  window.addEventListener('auto-language-change', () => {
    form.querySelector('[role=status]')?.replaceChildren();
    checkFields();
  });
}
for (const form of document.querySelectorAll('form[data-mailto]')) {
  form.addEventListener('submit', event => {
    event.preventDefault();
    const lines = [];
    for (const field of form.querySelectorAll('input,select,textarea')) {
      if (field.value.trim()) lines.push(field.labels[0].textContent + ' — ' + field.value.trim());
    }
    const link = document.createElement('a');
    link.href = 'mailto:' + form.dataset.to + '?subject=' + encodeURIComponent(form.dataset.subject) + '&body=' + encodeURIComponent(lines.join('\n'));
    link.textContent = window.autoText('باز کردن ایمیل');
    let feedback = form.querySelector('[role=status]');
    if (!feedback) {
      feedback = document.createElement('p');
      feedback.setAttribute('role','status');
      form.append(feedback);
    }
    feedback.replaceChildren(window.autoText('پیام را در برنامه انتخابی خود ارسال کنید. سایت درخواست را ذخیره نمی‌کند.') + ' ', link);
    link.click();
  });
}

function markEnteredValues() {
  for (const field of document.querySelectorAll('form input,form textarea,form select')) {
    field.classList.toggle('has-value', Boolean(field.value.trim()));
  }
}
markEnteredValues();
document.addEventListener('input',markEnteredValues);
document.addEventListener('change',markEnteredValues);
document.addEventListener('reset',()=>requestAnimationFrame(markEnteredValues));
window.addEventListener('pageshow',markEnteredValues);

const businessAreas = {
  "vehicles": [
    "خودرو و ماشین‌آلات",
    "Vehicles & machinery",
    "ئۆتۆمبێل و ئامێر",
    "السيارات والآليات",
    "Автомобили и техника"
  ],
  "industry": [
    "صنایع و مواد اولیه",
    "Industry & raw materials",
    "پیشەسازی و مادەی خاو",
    "الصناعة والمواد الأولية",
    "Промышленность и сырьё"
  ],
  "appliances": [
    "لوازم خانگی و تجهیزات",
    "Home appliances & equipment",
    "کەلوپەلی ماڵ و ئامێر",
    "الأجهزة المنزلية والمعدات",
    "Бытовая техника и оборудование"
  ],
  "consumer": [
    "کالاهای اساسی و مصرفی",
    "Essential & consumer goods",
    "کاڵای بنەڕەتی و بەکاربەری",
    "السلع الأساسية والاستهلاكية",
    "Продовольствие и товары первой необходимости"
  ],
  "health": [
    "تجهیزات پزشکی و سلامت",
    "Medical & health",
    "ئامێری پزیشکی و تەندروستی",
    "المعدات الطبية والصحية",
    "Медицина и здоровье"
  ],
  "construction": [
    "ساختمان و عمران",
    "Construction & infrastructure",
    "بیناسازی و ئاوەدانی",
    "البناء والإعمار",
    "Строительство"
  ],
  "agriculture": [
    "کشاورزی",
    "Agriculture",
    "کشتوکاڵ",
    "الزراعة",
    "Сельское хозяйство"
  ],
  "supply-chain": [
    "تجارت و زنجیره تأمین",
    "Trade & supply chain",
    "بازرگانی و زنجیرەی دابین",
    "التجارة وسلسلة التوريد",
    "Торговля и цепочка поставок"
  ]
};
const area = new URLSearchParams(location.search).get('area');
if (Object.hasOwn(businessAreas, area)) {
  const group = document.getElementById('or-group');
  const translations = businessAreas[area];
  function fillArea() {
    if (group.value && !translations.includes(group.value)) return;
    const language = ['fa', 'en', 'ku', 'ar', 'ru'].indexOf(window.autoLanguage);
    group.value = translations[language] || translations[0];
    markEnteredValues();
  }
  fillArea();
  window.addEventListener('auto-language-change', fillArea);
}

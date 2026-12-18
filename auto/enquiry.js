'use strict';
const form = document.getElementById('requestForm');
const {brand, model, body, fuel, requestType} = form.elements;
const models = Array.from(document.querySelectorAll('#models option'));
const requestTypes = {new:'صفر', used:'کارکرده', luxury:'لوکس', pickup:'پیکاپ'};
form.hidden = false;

function key(value) {
  return value.normalize('NFKC').toLowerCase().replace(/[يى]/g,'ی').replace(/ك/g,'ک')
    .replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d))
    .replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d))
    .replace(/[\s\u200c\u200dـ-]+/g,'');
}
function labels(option) {
  const name = option.dataset.original || option.textContent.trim();
  return [option.value, name, ...(window.autoTranslations[name] || [])];
}
const modelIndex = new Map();
for (const option of models) {
  const names = labels(option);
  if (option.dataset.id === 'crown') {
    names.push('Toyota Crown', 'Crown Sedan', 'Crown', 'تویوتا کراون', 'کراون', 'کرون');
  }
  for (const name of names) modelIndex.set(key(name), option);
}
const brandNames = new Map();
for (const option of brand.options) {
  if (!option.value || option.value === 'other') continue;
  for (const name of labels(option)) brandNames.set(key(name), option.value);
}
// Models outside the catalogue can still be entered by hand.
function expectedBrand() {
  const name = key(model.value);
  const known = modelIndex.get(name);
  if (known) return known.dataset.brand;
  const firstWord = key(model.value.trim().split(/[\s-]/)[0]);
  return brandNames.get(firstWord);
}
function filterModels() {
  for (const option of models) {
    option.disabled = Boolean(brand.value && option.dataset.brand !== brand.value);
  }
}
function selectModel(option) {
  brand.value = option.dataset.brand;
  body.value = option.dataset.body;
  fuel.value = option.dataset.fuel;
  if (option.dataset.id === 'crown') requestType.value = requestTypes.new;
  filterModels();
  updateFields();
}
function resetSpecs() {
  body.selectedIndex = 0;
  fuel.selectedIndex = 0;
}

const params = new URLSearchParams(location.search);
const category = params.get('category');
if (Object.hasOwn(requestTypes, category)) requestType.value = requestTypes[category];
const initial = models.find(option => option.dataset.id === params.get('model'));
model.value = initial ? initial.value : (params.get('query') || '').slice(0,100);
brand.value = params.get('brand') || '';
let selected = initial || modelIndex.get(key(model.value));
if (selected) selectModel(selected);
else filterModels();

brand.addEventListener('change', () => {
  const expected = expectedBrand();
  if (expected && expected !== brand.value) {
    model.value = '';
    selected = null;
    resetSpecs();
  }
  filterModels();
});
function matchModel() {
  const match = modelIndex.get(key(model.value));
  if (match === selected) return;
  if (match) selectModel(match);
  else if (selected) resetSpecs();
  selected = match;
}
model.addEventListener('input', matchModel);
model.addEventListener('change', matchModel);

form.addEventListener('submit', event => {
  event.preventDefault();
  const expected = expectedBrand();
  if (expected && expected !== brand.value) {
    model.setCustomValidity(window.autoText('مدل خودرو با برند انتخابی مطابقت ندارد. برند یا مدل را اصلاح کنید.'));
    model.reportValidity();
    return;
  }
  const lines = [window.autoText('درخواست اطلاعات واردات خودرو از تجارت گستر روژمان')];
  for (const field of form.querySelectorAll('[name]')) {
    if (field.disabled || !field.value.trim()) continue;
    const value = field.tagName === 'SELECT' ? field.selectedOptions[0].textContent : field.value.trim();
    lines.push(field.labels[0].textContent + ': ' + value);
  }
  const body = encodeURIComponent(lines.join('\n'));
  const channel = document.getElementById('channel').value;
  const feedback = document.getElementById('formFeedback');
  const email = channel === 'mail';
  const destination = email ? 'mailto:' + form.dataset.email
    + '?subject=' + encodeURIComponent(lines[0]) + '&body=' + body
    : 'https://wa.me/' + channel + '?text=' + body;
  const link = document.createElement('a');
  link.href = destination;
  link.textContent = window.autoText(email ? 'باز کردن ایمیل' : 'باز کردن واتساپ');
  feedback.replaceChildren(window.autoText('پیام را در برنامه انتخابی خود ارسال کنید. سایت درخواست را ذخیره نمی‌کند.') + ' ', link);
  link.click();
});
function updateFields(){
  form.elements.mileage.disabled = form.elements.requestType.value !== 'کارکرده';
  form.elements.mileage.closest('.field').hidden = form.elements.mileage.disabled;
  form.elements.customBrand.disabled = form.elements.brand.value !== 'other';
  form.elements.customBrand.required = !form.elements.customBrand.disabled;
  form.elements.customBrand.closest('.field').hidden = form.elements.customBrand.disabled;
}
form.addEventListener('change',updateFields);
updateFields();

'use strict';
const form = document.getElementById('requestForm');
form.hidden = false;
const params = new URLSearchParams(location.search);
const model = Array.from(document.querySelectorAll('#models option')).find(option => option.dataset.id === params.get('model'));
if (model) {
  form.elements.brand.value = model.dataset.brand;
  form.elements.model.value = model.value;
  form.elements.fuel.value = model.dataset.fuel;
  form.elements.body.value = model.dataset.body;
} else {
  const brand = params.get('brand');
  if (brand && Array.from(form.elements.brand.options).some(option => option.value === brand)) form.elements.brand.value = brand;
  form.elements.model.value = (params.get('query') || '').slice(0,100);
}
form.addEventListener('submit', event => {
  event.preventDefault();
  const lines = ['درخواست اطلاعات واردات خودرو از تجارت گستر روژمان'];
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
  link.textContent = email ? 'باز کردن ایمیل' : 'باز کردن واتساپ';
  feedback.replaceChildren('پیام شما آماده است. ', link);
  link.click();
});
form.elements.model.addEventListener('change', () => {
  const match=Array.from(document.querySelectorAll('#models option')).find(option=>option.value===form.elements.model.value);
  if(match){form.elements.brand.value=match.dataset.brand;form.elements.body.value=match.dataset.body;form.elements.fuel.value=match.dataset.fuel;}
});
const requestTypes = {new:'صفر', used:'کارکرده', luxury:'لوکس', pickup:'پیکاپ'};
if (requestTypes[params.get('category')]) form.elements.requestType.value = requestTypes[params.get('category')];
function updateFields(){
  form.elements.mileage.disabled = form.elements.requestType.value !== 'کارکرده';
  form.elements.mileage.closest('.field').hidden = form.elements.mileage.disabled;
  form.elements.customBrand.disabled = form.elements.brand.value !== 'other';
  form.elements.customBrand.required = !form.elements.customBrand.disabled;
  form.elements.customBrand.closest('.field').hidden = form.elements.customBrand.disabled;
}
form.addEventListener('change',updateFields);
updateFields();
form.addEventListener('invalid', event=>{
  const field=event.target;
  field.setCustomValidity(field.validity.valueMissing?'لطفاً این فیلد ضروری را تکمیل کنید.':'لطفاً مقدار واردشده را بررسی کنید.');
},true);
form.addEventListener('input',event=>event.target.setCustomValidity(''));
const clock=document.getElementById('localClock');
const solar=new Intl.DateTimeFormat('fa-IR-u-ca-persian',{dateStyle:'long'});
const gregorian=new Intl.DateTimeFormat('fa-IR-u-ca-gregory',{dateStyle:'long'});
const localTime=new Intl.DateTimeFormat('fa-IR',{timeStyle:'short'});
function showTime(){
  const now=new Date();
  clock.textContent=solar.format(now)+' · '+gregorian.format(now)+' · '+localTime.format(now)+' (ساعت محلی)';
}
showTime();
setInterval(showTime,15000);

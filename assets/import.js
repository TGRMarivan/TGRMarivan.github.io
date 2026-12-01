'use strict';

const dateOutput = document.getElementById('iranDateTime');
const clock = new Intl.DateTimeFormat('fa-IR', {
  dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Tehran'
});
function updateClock() {
  dateOutput.textContent = clock.format(new Date()) + ' به وقت ایران';
}
updateClock();
setInterval(updateClock, 15000);

const slides = Array.from(document.querySelectorAll('.slide'));
const dots = document.querySelector('.dots');
let activeSlide = 0;
const slideButtons = slides.map((slide, index) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.setAttribute('aria-label', slide.querySelector('h1,h2').textContent);
  button.addEventListener('click', () => showSlide(index));
  dots.append(button);
  return button;
});
function showSlide(index) {
  activeSlide = (index + slides.length) % slides.length;
  slides.forEach((slide, position) => {
    const active = position === activeSlide;
    slide.hidden = !active;
    slide.inert = !active;
    slide.classList.toggle('active', active);
    slideButtons[position].setAttribute('aria-current', String(active));
    const video = slide.querySelector('video');
    if (!active && video) video.pause();
  });
}
showSlide(0);
document.querySelector('.prev').addEventListener('click', () => showSlide(activeSlide - 1));
document.querySelector('.next').addEventListener('click', () => showSlide(activeSlide + 1));

const form = document.getElementById('requestForm');
form.hidden = false;
const brandFilter = document.getElementById('brandfilter');
const fuelFilter = document.getElementById('fuel');
const search = document.getElementById('search');
const cards = Array.from(document.querySelectorAll('.car'));
const brandTiles = Array.from(document.querySelectorAll('[data-filter-brand]'));
const empty = document.getElementById('noResults');
const count = document.getElementById('resultCount');
const formatter = new Intl.NumberFormat('fa-IR');

function normalize(text) {
  return text.toLowerCase().normalize('NFKC').replace(/[يى]/g, 'ی').replace(/ك/g, 'ک')
    .replace(/[۰-۹]/g, digit => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit)))
    .replace(/[٠-٩]/g, digit => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)))
    .replace(/[\s\u200c\u200d\u0640-]+/g, '');
}
const searchTerms = cards.map(card => normalize([
  card.querySelector('h3').textContent, card.querySelector('.variant').textContent,
  card.dataset.brand, card.dataset.fuel
].join(' ')));

function filterCars() {
  const term = normalize(search.value);
  let matches = 0;
  cards.forEach((card, index) => {
    const show = (!brandFilter.value || card.dataset.brand === brandFilter.value)
      && (!fuelFilter.value || card.dataset.fuel === fuelFilter.value)
      && searchTerms[index].includes(term);
    card.hidden = !show;
    if (show) matches++;
  });
  count.textContent = formatter.format(matches) + ' خودرو';
  empty.hidden = matches > 0;
  brandTiles.forEach(tile => {
    if (tile.dataset.filterBrand === brandFilter.value) tile.setAttribute('aria-current', 'true');
    else tile.removeAttribute('aria-current');
  });
}
search.addEventListener('input', filterCars);
brandFilter.addEventListener('change', filterCars);
fuelFilter.addEventListener('change', filterCars);
function selectBrand(value) {
  search.value = '';
  fuelFilter.value = '';
  brandFilter.value = value;
  filterCars();
}
brandTiles.forEach(tile => tile.addEventListener('click', () => selectBrand(tile.dataset.filterBrand)));
document.getElementById('resetFilters').addEventListener('click', () => selectBrand(''));
filterCars();

cards.forEach(card => {
  const link = card.querySelector('[data-model]');
  link.addEventListener('click', () => {
    form.elements.brand.value = card.dataset.brand;
    form.elements.model.value = link.dataset.model;
    form.elements.fuel.value = card.dataset.fuel;
    form.elements.body.value = card.dataset.body;
  });
});
document.getElementById('askBrand').addEventListener('click', () => {
  form.elements.brand.value = brandFilter.value;
  form.elements.model.value = search.value.trim();
  form.elements.fuel.value = fuelFilter.value || 'فرقی ندارد';
  form.elements.body.value = 'فرقی ندارد';
});

form.addEventListener('submit', event => {
  event.preventDefault();
  const lines = ['درخواست اطلاعات واردات خودرو از تجارت گستر روژمان'];
  for (const field of form.querySelectorAll('[name]')) {
    if (!field.value.trim()) continue;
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

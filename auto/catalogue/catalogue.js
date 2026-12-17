'use strict';
const brandFilter = document.getElementById('brandfilter');
const fuelFilter = document.getElementById('fuel');
const bodyFilter = document.getElementById('bodyfilter');
const category = document.getElementById("category");
category.value = new URLSearchParams(location.search).get("category") || "";
const search = document.getElementById('search');
const cards = Array.from(document.querySelectorAll('.car'));
const brandTiles = Array.from(document.querySelectorAll('[data-filter-brand]'));
const empty = document.getElementById('noResults');
const count = document.getElementById('resultCount');
const brandNames = new Map(Array.from(brandFilter.options, option => [option.value, option.dataset.original || option.textContent]));

function normalize(text) {
  return text.toLowerCase().normalize('NFKC').replace(/[يى]/g, 'ی').replace(/ك/g, 'ک')
    .replace(/[۰-۹]/g, digit => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit)))
    .replace(/[٠-٩]/g, digit => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)))
    .replace(/[\s\u200c\u200d\u0640-]+/g, '');
}
const searchTerms = cards.map(card => normalize([
  card.querySelector('h3').textContent, card.querySelector('.variant').dataset.original || card.querySelector('.variant').textContent,
  card.id === 'crown' ? 'کرون کراون crown sedan' : '',
  card.dataset.brand, brandNames.get(card.dataset.brand), card.dataset.fuel, card.dataset.body,
  ...(window.autoTranslations?.[card.dataset.fuel] || []),
  ...(window.autoTranslations?.[card.dataset.body] || [])
].join(' ')));

function filterCars() {
  const term = normalize(search.value);
  const query = term.replace(/^(مرسدسبنز|بنز|mercedesbenz|benz)(?=$|g[0-9])/, 'mercedes');
  let matches = 0;
  cards.forEach((card, index) => {
    const show = (!brandFilter.value || card.dataset.brand === brandFilter.value)
      && (!fuelFilter.value || card.dataset.fuel === fuelFilter.value)
      && (!bodyFilter.value || card.dataset.body === bodyFilter.value)
      && (category.value !== 'used' || card.dataset.condition !== 'new')
      && (category.value !== 'pickup' || card.dataset.body === 'پیکاپ')
      && (category.value !== 'luxury' || ['lexus','bmw','mercedes'].includes(card.dataset.brand) || ['land-cruiser','lc300','crown'].includes(card.id))
      && (category.value !== 'new' || card.dataset.body !== 'پیکاپ')
      && (searchTerms[index].includes(query) || normalize(card.querySelector('.variant').textContent).includes(query));
    const order = card.querySelector('[data-model]');
    if (order) {
      const target = new URL(order.href);
      if (category.value) target.searchParams.set('category',category.value);
      else target.searchParams.delete('category');
      order.href = target.href;
    }
    card.hidden = !show;
    if (show) matches++;
  });
  const locale = document.documentElement.lang;
  count.textContent = new Intl.NumberFormat(locale).format(matches) + ' ' + (locale === 'en' && matches === 1 ? 'vehicle' : window.autoText?.('خودرو') || 'خودرو');
  empty.hidden = matches > 0;
  brandTiles.forEach(tile => {
    if (tile.dataset.filterBrand === brandFilter.value) tile.setAttribute('aria-current', 'true');
    else tile.removeAttribute('aria-current');
  });
}
window.addEventListener('auto-language-change', filterCars);
category.addEventListener('change', () => {
  const url = new URL(location.href);
  if (category.value) url.searchParams.set('category',category.value);
  else url.searchParams.delete('category');
  history.replaceState(null,'',url);
  filterCars();
});
search.addEventListener('input', filterCars);
brandFilter.addEventListener('change', () => {
  const url = new URL(location.href);
  if (brandFilter.value) url.searchParams.set('brand', brandFilter.value);
  else url.searchParams.delete('brand');
  history.replaceState(null, '', url);
  filterCars();
});
bodyFilter.addEventListener('change', filterCars);
fuelFilter.addEventListener('change', filterCars);
function selectBrand(value) {
  search.value = '';
  fuelFilter.value = '';
  bodyFilter.value = '';
  brandFilter.value = value;
  filterCars();
}
brandTiles.forEach(tile => tile.addEventListener('click', event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
  event.preventDefault();
  selectBrand(tile.dataset.filterBrand);
  const url = new URL(location.href);
  url.searchParams.set('brand', tile.dataset.filterBrand);
  url.hash = 'cars';
  history.replaceState(null, '', url);
  document.getElementById('cars').scrollIntoView();
}));
document.getElementById('resetFilters').addEventListener('click', () => {
  category.value='';
  selectBrand('');
  const url = new URL(location.href);
  url.searchParams.delete('brand');
  url.searchParams.delete('category');
  history.replaceState(null, '', url);
});
filterCars();


const initialBrand = new URLSearchParams(location.search).get('brand');
if (brandTiles.some(tile => tile.dataset.filterBrand === initialBrand)) selectBrand(initialBrand);
const askBrand = document.getElementById('askBrand');
askBrand.addEventListener('click', () => {
  const url = new URL('../../forms/',location.href);
  if (brandFilter.value) url.searchParams.set('brand',brandFilter.value);
  if (category.value) url.searchParams.set('category',category.value);
  if (search.value.trim()) url.searchParams.set('query',search.value.trim());
  url.hash = 'request';
  askBrand.href = url.href;
});

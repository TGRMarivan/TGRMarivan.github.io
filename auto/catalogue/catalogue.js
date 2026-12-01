'use strict';
const brandFilter = document.getElementById('brandfilter');
const fuelFilter = document.getElementById('fuel');
const bodyFilter = document.getElementById('bodyfilter');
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
      && (!bodyFilter.value || card.dataset.body === bodyFilter.value)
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
  selectBrand('');
  const url = new URL(location.href);
  url.searchParams.delete('brand');
  history.replaceState(null, '', url);
});
filterCars();


const initialBrand = new URLSearchParams(location.search).get('brand');
if (brandTiles.some(tile => tile.dataset.filterBrand === initialBrand)) selectBrand(initialBrand);
const askBrand = document.getElementById('askBrand');
askBrand.addEventListener('click', () => {
  const url = new URL('../',location.href);
  if (brandFilter.value) url.searchParams.set('brand',brandFilter.value);
  if (search.value.trim()) url.searchParams.set('query',search.value.trim());
  url.hash = 'request';
  askBrand.href = url.href;
});

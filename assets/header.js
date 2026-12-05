document.addEventListener('click', event => {
  for (const picker of document.querySelectorAll('.lang-picker[open]')) {
    if (!picker.contains(event.target) || event.target.closest('button')) {
      picker.open=false;
      if(picker.contains(event.target))picker.querySelector('summary').focus();
    }
  }
  const menu=document.querySelector('#mainmenu.open');
  if(menu && !event.target.closest('.nav'))document.querySelector('.nav-toggle').click();
});
const foldSelector = 'details.section-fold,details.guide,details.quote-times,details.gallery-filter,details.form-panel';
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  const panel = event.target.closest('details[open]');
  if (panel) {
    panel.open = false;
    panel.querySelector('summary').focus();
  }
});
function syncSections() {
  const section = document.getElementById(location.hash.slice(1));
  const target = section && (section.closest('details') || section.querySelector(':scope > .wrap > .section-fold'));
  for (const panel of document.querySelectorAll(foldSelector)) {
    if (panel.open && !(target && panel.contains(target))) panel.open = false;
  }
  for (let panel = target; panel; panel = panel.parentElement.closest('details')) panel.open = true;
}
window.addEventListener('hashchange', syncSections);
window.addEventListener('pageshow', event => {
  if (event.persisted) {
    document.querySelectorAll('details[open]').forEach(panel => panel.open = false);
    document.querySelector('.nav-toggle[aria-expanded="true"]')?.click();
  }
  syncSections();
});
syncSections();
document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (link && link.hash === location.hash) syncSections();
});
const header = document.querySelector('.trade-header');
const pinned = header?.querySelector(':scope > .nav,:scope > .mast');
if (pinned) {
  const languageButton = pinned.matches('.mast') && pinned.querySelector('.lang-picker > summary');
  function measureHeader() {
    if (languageButton) {
      const depth = languageButton.getBoundingClientRect().bottom - header.getBoundingClientRect().top + 2;
      header.style.setProperty('--earth-depth', depth + 'px');
    }
    const hiddenHeight = header.offsetHeight - pinned.offsetHeight;
    header.style.setProperty('--header-offset', -hiddenHeight+'px');
    document.documentElement.style.scrollPaddingTop = (pinned.offsetHeight+12)+'px';
  }
  measureHeader();
  const observer = new ResizeObserver(measureHeader);
  observer.observe(header);
  observer.observe(pinned);
  if (languageButton) observer.observe(languageButton);
}
const clockBar = document.querySelector('.trade-clock');
if (clockBar) {
  let calendar = 'persian';
  try { if (localStorage.getItem('tgr-calendar') === 'gregory') calendar = 'gregory'; } catch {}
  const clock = clockBar.querySelector('time');
  function updateClock() {
    const locale = document.documentElement.lang || 'fa';
    const now = new Date();
    clock.dateTime = now.toISOString();
    clock.textContent = new Intl.DateTimeFormat(locale, {calendar, timeZone:'Asia/Tehran', day:'numeric', month:'long', year:'numeric', hour:'2-digit', minute:'2-digit', hourCycle:'h23'}).format(now);
  }
  clockBar.querySelector('button').addEventListener('click', () => {
    calendar = calendar === 'persian' ? 'gregory' : 'persian';
    try { localStorage.setItem('tgr-calendar',calendar); } catch {}
    updateClock();
  });
  new MutationObserver(updateClock).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  updateClock();
  setInterval(updateClock,15000);
}

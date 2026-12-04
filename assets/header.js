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
document.addEventListener('keydown',event=>{
  if(event.key!=='Escape')return;
  for(const picker of document.querySelectorAll('.lang-picker[open],.section-menu[open]')){
    picker.open=false;picker.querySelector('summary').focus();
  }
});

function revealSection() {
  const section = document.getElementById(location.hash.slice(1));
  if (!section) return;
  const panel = section.closest('.form-panel,.section-fold') || section.querySelector('.section-fold');
  if (panel) panel.open = true;
}
window.addEventListener('hashchange', revealSection);
revealSection();
document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (link && link.hash === location.hash) revealSection();
});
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

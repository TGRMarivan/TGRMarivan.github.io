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

/* Align the right edge of posters 3–7 with the left edge of the gold word جهان. */
(()=> {
  'use strict';
  const hero=document.querySelector('#home');
  const title=hero?.querySelector('.hero-copy h1');
  const slider=hero?.querySelector('.slider');
  if(!title||!slider)return;
  let queued=false;
  function align(){
    queued=false;
    const rect=slider.getBoundingClientRect();
    const word=title.querySelector('span');
    if(!word||word.textContent.trim()!=='جهان'||rect.width<1){
      slider.style.removeProperty('--tgr-poster-width');
      return;
    }
    const edge=word.getBoundingClientRect().left;
    const width=Math.max(0,Math.min(rect.width,edge-rect.left));
    slider.style.setProperty('--tgr-poster-width',width+'px');
  }
  function schedule(){if(!queued){queued=true;requestAnimationFrame(align);}}
  if('ResizeObserver' in window){const ro=new ResizeObserver(schedule);ro.observe(title);ro.observe(slider);}
  new MutationObserver(schedule).observe(title,{childList:true,subtree:true,characterData:true});
  window.addEventListener('resize',schedule,{passive:true});
  document.fonts?.ready.then(schedule);
  schedule();
})();

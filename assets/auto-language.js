(() => {
  const keys=['ku','ar','en','ru'];
  const values=window.autoTranslations;
  const nodes=[];
  const tree=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  while (tree.nextNode()) {
    const node=tree.currentNode;
    if (!node.parentElement.closest('.langs,script,style') && values[node.data.trim()]) nodes.push([node,node.data]);
  }
  window.autoText = str => values[str]?.[keys.indexOf(window.autoLanguage)] || str;
  const attributes = [];
  for (const element of document.querySelectorAll('[placeholder],[aria-label],img[alt]')) {
    for (const name of ['placeholder','aria-label','alt']) {
      const original = element.getAttribute(name);
      if (original && Object.hasOwn(values, original)) attributes.push([element,name,original]);
    }
  }
  // Keep the original label searchable even when a visitor arrives in another language.
  for (const label of document.querySelectorAll('.car .variant, #brandfilter option, #models option, #req-brand option')) label.dataset.original=label.textContent;
  function change(code) {
    window.autoLanguage=keys.includes(code)?code:'fa';
    document.documentElement.lang=code==='ku'?'ckb':window.autoLanguage;
    document.documentElement.dir=['en','ru'].includes(code)?'ltr':'rtl';
    for (const [node,original] of nodes) node.data=original.replace(original.trim(),()=>window.autoText(original.trim()));
    for (const [element,name,original] of attributes) element.setAttribute(name,window.autoText(original));
    for (const b of document.querySelectorAll('.langs button')) b.setAttribute('aria-pressed',String(b.dataset.lang===window.autoLanguage));
    try { localStorage.setItem('tgr_lang',window.autoLanguage); } catch {}
    window.dispatchEvent(new Event('auto-language-change'));
  }
  let saved='fa';try{saved=localStorage.getItem('tgr_lang')||saved;}catch{}
  for(const b of document.querySelectorAll('.langs button'))b.addEventListener('click',()=>change(b.dataset.lang));
  change(saved);
})();
document.addEventListener('click', event => {
  const menu=document.querySelector('.section-menu[open]');
  if(menu && (!menu.contains(event.target) || event.target.closest('a')))menu.open=false;
});

function routeLegacyForm() {
  if (!['#request','#calculator'].includes(location.hash)) return;
  const target = new URL('../forms/',location.href);
  target.search = location.search;
  target.hash = location.hash;
  location.replace(target);
}
routeLegacyForm();
window.addEventListener('hashchange', routeLegacyForm);

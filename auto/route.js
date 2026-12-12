const movedSections = {
  "process": "guide/",
  "posters": "guide/",
  "services": "guide/",
  "conditions": "plates/",
  "plates": "plates/",
  "intro": "guide/",
  "magazine": "magazine/",
  "request": "../forms/",
  "calculator": "../forms/"
};
function routeLegacySection() {
  const path = movedSections[location.hash.slice(1)];
  if (typeof path !== 'string') return;
  const target = new URL(path,location.href);
  target.search = location.search;
  target.hash = location.hash;
  location.replace(target);
}
routeLegacySection();
window.addEventListener('hashchange', routeLegacySection);

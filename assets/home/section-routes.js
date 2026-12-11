const sections = {"gallery":"media","posters":"media","about":"company","company":"company","news":"company","intro":"company","why":"company","services": "trade", "fields": "trade", "order": "trade", "freezone": "trade", "invest": "partnerships", "agency": "partnerships", "projects": "partnerships"};
function followMovedSection() {
  const page = sections[location.hash.slice(1)];
  if (typeof page === "string") location.replace(page + "/" + location.search + location.hash);
}
followMovedSection();
window.addEventListener("hashchange", followMovedSection);

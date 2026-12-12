const siteRoot = new URL("../../", document.currentScript.src);
const sections = {"gallery":"media","posters":"auto/guide","about":"company","company":"company","news":"company","intro":"company","why":"company","services": "trade", "fields": "fields", "order": "trade", "freezone": "trade", "invest": "partnerships", "agency": "partnerships", "projects": "partnerships"};
function followMovedSection() {
  const page = sections[location.hash.slice(1)];
  if (typeof page === "string" && !location.pathname.endsWith("/" + page + "/")) location.replace(new URL(page + "/" + location.search + location.hash, siteRoot));
}
followMovedSection();
window.addEventListener("hashchange", followMovedSection);

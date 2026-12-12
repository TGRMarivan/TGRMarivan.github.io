(() => {
  function redirect() {
    if (location.hash === '#plates' || location.hash === '#conditions') {
      location.replace('../plates/' + location.search + (location.hash === '#conditions' ? '#conditions' : ''));
    }
  }
  window.addEventListener('hashchange',redirect);
  redirect();
})();

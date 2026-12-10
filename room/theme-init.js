// Apply saved OwO theme synchronously before first paint (zero inline script, FOUC-free).
(function () {
  try {
    var saved = localStorage.getItem('owo-theme');
    if (saved && /^[a-z0-9_]+$/.test(saved)) {
      document.documentElement.dataset.owoTheme = saved;
    }
  } catch (_) {}
})();

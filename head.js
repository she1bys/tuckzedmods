/**
 * tuckzed mods — Early head script
 * Loaded synchronously at the very top of <head> on every page so it runs
 * before the first paint. Keep this file tiny.
 *
 *  1. Applies the saved colour theme (prevents a light → dark flash).
 *  2. Strips the ".html" suffix from the address bar for clean URLs.
 */
(function () {
  try {
    var theme = localStorage.getItem('theme');
    if (theme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else if (!theme && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      document.documentElement.setAttribute('data-theme', 'dark');
    }
  } catch (_) {}

  try {
    var path = window.location.pathname;
    if (path.endsWith('.html')) {
      var clean = path.replace(/\.html$/, '');
      if (clean.endsWith('/index')) clean = clean.slice(0, -6) || '/';
      window.history.replaceState(null, '', clean + window.location.search + window.location.hash);
    }
  } catch (_) {}

  document.documentElement.classList.add('js');

  function syncCanonical() {
    try {
      var origin = window.location.origin;
      if (!origin || origin === 'null') return;
      var path = window.location.pathname.replace(/\.html$/, '');
      if (path.endsWith('/index')) path = path.slice(0, -5) || '/';
      var href = origin + path + window.location.search;
      var canonical = document.querySelector('link[rel="canonical"]');
      if (canonical) canonical.setAttribute('href', href);
      var ogUrl = document.querySelector('meta[property="og:url"]');
      if (ogUrl) ogUrl.setAttribute('content', href);
    } catch (_) {}
  }

  // Failsafe so the page never stays blank if a later script fails to boot
  function readyFailsafe() {
    if (document.body) document.body.classList.add('is-ready');
  }
  function onReady() {
    syncCanonical();
    setTimeout(readyFailsafe, 2500);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', onReady);
  } else {
    onReady();
  }
})();

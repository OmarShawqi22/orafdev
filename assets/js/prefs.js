/* Runs before first paint: applies the saved theme and language so the page never flashes the wrong one.
   Light is the default: a first visitor who tries the dark switch sees the ink spread. A saved choice wins. */
(function () {
  var d = document.documentElement, theme = null, lang = null;
  d.classList.add('js'); // content waits for its entrance only when scripts run (styles.css .js rules)
  try { theme = localStorage.getItem('orafdev-theme'); lang = localStorage.getItem('orafdev-lang'); } catch (e) {}
  d.setAttribute('data-theme', theme === 'dark' ? 'dark' : 'light');
  // Arabic lives on its own pages under /ar/. A visitor who chose Arabic and opens an English address goes straight to
  // the same page in Arabic. Only English pages do this, and only when they name an Arabic twin, so it can never loop.
  var twin = d.lang === 'en' && lang === 'ar' && document.querySelector('link[rel="alternate"][hreflang="ar"]');
  if (twin) { location.replace(new URL(twin.href).pathname + location.search + location.hash); return; }
  if (d.hasAttribute('data-both') && (lang === 'ar' || (!lang && /^\/ar\//.test(location.pathname)))) { // the 404 page carries both languages in one file
    d.lang = 'ar'; d.dir = 'rtl';
    d.classList.add('i18n-pending');
    setTimeout(function () { d.classList.remove('i18n-pending'); }, 3000);
  }
})();

// Runs before first paint (loaded synchronously in <head>) so the page never flashes the wrong theme.
// Kept as an external file so the Content-Security-Policy can forbid inline scripts.
(function () {
  var d = document.documentElement;
  d.classList.add('js');
  var stored = null;
  try {
    stored = localStorage.getItem('theme');
  } catch {
    /* storage blocked */
  }
  var prefersLight =
    window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
  var theme = stored === 'light' || stored === 'dark' ? stored : prefersLight ? 'light' : 'dark';
  d.classList.toggle('dark', theme === 'dark');
})();

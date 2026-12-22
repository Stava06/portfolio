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
  // Dark is the default look; light only when the visitor picked it with the toggle.
  var theme = stored === 'light' ? 'light' : 'dark';
  d.classList.toggle('dark', theme === 'dark');
})();

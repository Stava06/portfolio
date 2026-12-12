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
  // Light is the default look; dark only when the visitor picked it with the toggle.
  var theme = stored === 'dark' ? 'dark' : 'light';
  d.classList.toggle('dark', theme === 'dark');
})();

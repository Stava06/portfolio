// Small progressive enhancements. The site works fully without JavaScript.

function initThemeToggle() {
  const root = document.documentElement;
  document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]').forEach((btn) => {
    const sync = () => btn.setAttribute('aria-pressed', String(!root.classList.contains('dark')));
    sync();
    btn.addEventListener('click', () => {
      const dark = !root.classList.contains('dark');
      root.classList.toggle('dark', dark);
      try {
        localStorage.setItem('theme', dark ? 'dark' : 'light');
      } catch {
        /* storage blocked — theme still switches for this visit */
      }
      sync();
    });
  });
}

// Email is rendered reversed + split in data attributes so naive scrapers don't pick it up.
function initEmailLinks() {
  document.querySelectorAll<HTMLAnchorElement>('a[data-u][data-d]').forEach((a) => {
    const rev = (s: string) => s.split('').reverse().join('');
    const email = `${rev(a.dataset.u ?? '')}@${rev(a.dataset.d ?? '')}`;
    a.href = `mailto:${email}`;
    const label = a.querySelector<HTMLElement>('[data-email-text]');
    if (label) label.textContent = email;
  });
}

function initReveal() {
  const items = document.querySelectorAll<HTMLElement>('.reveal');
  if (!('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-visible'));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add('is-visible');
          io.unobserve(e.target);
        }
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.05 },
  );
  items.forEach((el) => io.observe(el));
}

// Close the mobile <details> menu after picking a link.
function initMobileMenu() {
  document.querySelectorAll<HTMLDetailsElement>('details[data-menu]').forEach((menu) => {
    menu
      .querySelectorAll('a')
      .forEach((a) => a.addEventListener('click', () => (menu.open = false)));
  });
}

// Prev/next buttons for the horizontal Journey timeline.
function initTimelineScroll() {
  document.querySelectorAll<HTMLElement>('[data-htl]').forEach((root) => {
    const track = root.querySelector<HTMLElement>('[data-htl-track]');
    const prev = root.querySelector<HTMLButtonElement>('[data-htl-prev]');
    const next = root.querySelector<HTMLButtonElement>('[data-htl-next]');
    if (!track || !prev || !next) return;
    const smooth = window.matchMedia('(prefers-reduced-motion: no-preference)').matches;
    const by = (dir: number) =>
      track.scrollBy({ left: dir * track.clientWidth * 0.8, behavior: smooth ? 'smooth' : 'auto' });
    const sync = () => {
      prev.disabled = track.scrollLeft <= 2;
      next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
    };
    prev.addEventListener('click', () => by(-1));
    next.addEventListener('click', () => by(1));
    track.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync);
    // Open at the newest end so the latest role is in view first.
    const toNewest = () => {
      track.scrollLeft = track.scrollWidth;
      sync();
    };
    toNewest();
    // Web fonts can change card sizes after load; re-anchor once they are in.
    void document.fonts?.ready.then(toNewest);
  });
}

// Mark the nav link of the section currently in view.
function initScrollSpy() {
  const links = new Map<string, HTMLAnchorElement[]>();
  document
    .querySelectorAll<HTMLAnchorElement>('a.nav-link[href^="/#"], a.file-link[href^="/#"]')
    .forEach((a) => {
      const id = a.hash.slice(1);
      links.set(id, [...(links.get(id) ?? []), a]);
    });
  if (!links.size || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        links.forEach((list, id) =>
          list.forEach((a) => a.setAttribute('aria-current', String(id === e.target.id))),
        );
      }
    },
    { rootMargin: '-45% 0px -50% 0px' },
  );
  links.forEach((_, id) => {
    const el = document.getElementById(id);
    if (el) io.observe(el);
  });
}

initThemeToggle();
initEmailLinks();
initReveal();
initMobileMenu();
initTimelineScroll();
initScrollSpy();

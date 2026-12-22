// Interactive touches: the hero's commit window, a typed role in the hero pill, cursor-driven light
// and a magnetic button. Positions go through CSS custom properties (CSSOM, so the CSP stays strict).
// Only the commit window runs for people who ask for reduced motion; cursor effects need a mouse.

const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const mouse = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;

function initTypedRoles() {
  const el = document.querySelector<HTMLElement>('[data-rotate]');
  if (!el || calm()) return;
  let words: string[];
  try {
    words = JSON.parse(el.dataset.rotate ?? '[]');
  } catch {
    return;
  }
  if (words.length < 2) return;
  let i = 0;
  const wait = (ms: number) => new Promise((r) => window.setTimeout(r, ms));
  const run = async () => {
    await wait(2600);
    for (;;) {
      const current = words[i];
      for (let n = current.length; n >= 0; n--) {
        el.textContent = current.slice(0, n);
        await wait(45);
      }
      i = (i + 1) % words.length;
      const next = words[i];
      await wait(250);
      for (let n = 1; n <= next.length; n++) {
        el.textContent = next.slice(0, n);
        await wait(85);
      }
      await wait(2400);
    }
  };
  void run();
}

function initPointerEffects() {
  if (calm() || !mouse()) return;

  // One listener for everything; work happens at most once a frame.
  let frame = 0;
  let last: PointerEvent | null = null;
  const hero = document.querySelector<HTMLElement>('[data-spotlight]');
  const lit = document.querySelector<HTMLElement>('.hero-frame');
  const magnets = [...document.querySelectorAll<HTMLElement>('[data-magnetic]')];

  const update = () => {
    frame = 0;
    const e = last;
    if (!e) return;

    const target = e.target instanceof Element ? e.target.closest<HTMLElement>('.card') : null;
    if (target) {
      const r = target.getBoundingClientRect();
      target.style.setProperty('--mx', `${e.clientX - r.left}px`);
      target.style.setProperty('--my', `${e.clientY - r.top}px`);
    }

    if (hero && lit) {
      const h = hero.getBoundingClientRect();
      const r = lit.getBoundingClientRect();
      hero.classList.toggle('is-lit', e.clientY >= h.top && e.clientY <= h.bottom);
      lit.style.setProperty('--hx', `${e.clientX - r.left}px`);
      lit.style.setProperty('--hy', `${e.clientY - r.top}px`);
    }

    for (const m of magnets) {
      const r = m.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const near = Math.abs(dx) < r.width / 2 + 40 && Math.abs(dy) < r.height / 2 + 30;
      m.style.setProperty('--tx', near ? `${(dx * 0.22).toFixed(1)}px` : '0px');
      m.style.setProperty('--ty', near ? `${(dy * 0.3).toFixed(1)}px` : '0px');
    }
  };

  window.addEventListener(
    'pointermove',
    (e) => {
      last = e;
      if (!frame) frame = window.requestAnimationFrame(update);
    },
    { passive: true },
  );
  document.documentElement.addEventListener('pointerleave', () => {
    hero?.classList.remove('is-lit');
    for (const m of magnets) {
      m.style.setProperty('--tx', '0px');
      m.style.setProperty('--ty', '0px');
    }
  });
}

// Hero window: pick a commit to see its diff (click, or arrow keys as in any tab list).
function initCommitWindow() {
  const win = document.querySelector<HTMLElement>('[data-commits]');
  if (!win) return;
  const tabs = [...win.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
  const show = (i: number, focus = false) => {
    tabs.forEach((t, k) => {
      t.setAttribute('aria-selected', String(k === i));
      t.tabIndex = k === i ? 0 : -1;
      const panel = document.getElementById(t.getAttribute('aria-controls') ?? '');
      panel?.classList.toggle('invisible', k !== i);
      // Restart the line-by-line entrance for the commit just opened.
      if (k === i) {
        panel?.querySelectorAll('.line').forEach((l) => {
          l.getAnimations().forEach((a) => {
            a.cancel();
            a.play();
          });
        });
      }
    });
    if (focus) tabs[i].focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => show(i));
    t.addEventListener('keydown', (e) => {
      const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      show((i + step + tabs.length) % tabs.length, true);
    });
  });
}

export function initInteractive() {
  initCommitWindow();
  initTypedRoles();
  initPointerEffects();
}

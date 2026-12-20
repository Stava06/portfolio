// Interactive touches: a typed role in the hero pill, and cursor-driven light, a magnetic button
// and a parallax card. Positions go through CSS custom properties (CSSOM, so the CSP stays strict).
// Nothing here runs for people who ask for reduced motion; cursor effects need a real mouse.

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
  const card = document.querySelector<HTMLElement>('[data-parallax]');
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

    if (hero) {
      const r = hero.getBoundingClientRect();
      const inside = e.clientY >= r.top && e.clientY <= r.bottom;
      hero.classList.toggle('is-lit', inside);
      if (inside) {
        hero.style.setProperty(
          '--hx',
          `${e.clientX - r.left + (window.innerWidth - r.width) / 2}px`,
        );
        hero.style.setProperty('--hy', `${e.clientY - r.top}px`);
        if (card) {
          // Drift gently against the cursor, at most ~10px.
          const dx = (e.clientX / window.innerWidth - 0.5) * -20;
          const dy = ((e.clientY - r.top) / r.height - 0.5) * -14;
          card.style.setProperty('--px', `${dx.toFixed(1)}px`);
          card.style.setProperty('--py', `${dy.toFixed(1)}px`);
        }
      } else if (card) {
        card.style.setProperty('--px', '0px');
        card.style.setProperty('--py', '0px');
      }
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

export function initInteractive() {
  initTypedRoles();
  initPointerEffects();
}

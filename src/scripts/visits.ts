// Anonymous visit notes for the owner's Telegram (see tracker/server.mjs).
// One note when a visit starts, then a summary whenever the tab is hidden or closed: time on the
// site, sections read, highlights opened, links clicked. No cookies and no IP addresses are kept; a
// random ID in localStorage only tells a new visitor from a returning one.
// Off when PUBLIC_TRACKER_URL is unset, for automated browsers, with Do Not Track / Global Privacy
// Control, and for the owner after opening the site once with ?notrack (undo with ?track).

const ENDPOINT = import.meta.env.PUBLIC_TRACKER_URL;

type Summary = {
  secs: number;
  seen: string[];
  opened: string[];
  clicks: string[];
  pages: string[];
};

const store = {
  get(k: string) {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set(k: string, v: string) {
    try {
      localStorage.setItem(k, v);
    } catch {
      /* storage blocked */
    }
  },
};
const session = {
  get(k: string) {
    try {
      return sessionStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set(k: string, v: string) {
    try {
      sessionStorage.setItem(k, v);
    } catch {
      /* storage blocked */
    }
  },
};

function optedOut() {
  const params = new URLSearchParams(location.search);
  if (params.has('notrack')) store.set('notrack', '1');
  if (params.has('track')) {
    try {
      localStorage.removeItem('notrack');
    } catch {
      /* storage blocked */
    }
  }
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
  return (
    store.get('notrack') === '1' ||
    nav.webdriver ||
    nav.doNotTrack === '1' ||
    nav.globalPrivacyControl === true
  );
}

// The arrival note is retried: the free notifier may be waking up, which can take up to a minute.
const RETRY_MS = [3000, 10000, 30000];
function deliver(payload: string, attempt = 0) {
  fetch(ENDPOINT!, {
    method: 'POST',
    body: payload,
    keepalive: true,
    headers: { 'Content-Type': 'text/plain' },
  })
    .then((r) => {
      if (!r.ok) throw new Error(String(r.status));
    })
    .catch(() => {
      if (attempt < RETRY_MS.length)
        window.setTimeout(() => deliver(payload, attempt + 1), RETRY_MS[attempt]);
    });
}

// Summaries go out as the tab hides or closes, when only a beacon is sure to leave.
function send(body: object) {
  const payload = JSON.stringify(body);
  if (!navigator.sendBeacon?.(ENDPOINT!, new Blob([payload], { type: 'text/plain' })))
    deliver(payload);
}

function label(a: HTMLAnchorElement): string | null {
  const href = a.getAttribute('href') ?? '';
  if (a.dataset.u || href.startsWith('mailto:')) return 'Email';
  if (/linkedin\.com/.test(href)) return 'LinkedIn';
  if (/github\.com\/[^/]+\/[^/]+/.test(href)) return `GitHub repo (${href.split('/').pop()})`;
  if (/github\.com/.test(href)) return 'GitHub profile';
  if (/cv\.pdf|\/cv$/.test(href)) return 'CV';
  if (/^\/projects\//.test(href)) return `case study (${href.split('/').filter(Boolean).pop()})`;
  if (/^https?:/.test(href) && !href.includes(location.host)) return new URL(href).hostname;
  return null;
}

// Per-application links: /wix or /check-point serve the homepage (render.yaml rewrite). Read the
// company from the path, then tidy the address bar back to / so in-page links keep working.
function companyFromPath(): string {
  const m = location.pathname.match(/^\/([^/.]{1,80})\/?$/);
  if (!m || !document.getElementById('top')) return '';
  let name = m[1];
  try {
    name = decodeURIComponent(name);
  } catch {
    /* keep it as typed */
  }
  history.replaceState(history.state, '', `/${location.search}${location.hash}`);
  return name
    .replace(/[-_+]+/g, ' ')
    .trim()
    .slice(0, 60);
}

export function initVisits() {
  const fromLink = companyFromPath();
  if (!ENDPOINT || optedOut()) return;

  // The company for this visit: from its link, or remembered from an earlier link.
  if (fromLink) {
    session.set('v-company', fromLink);
    store.set('v-company', fromLink);
  }
  const remembered = store.get('v-company');
  const company =
    session.get('v-company') || (remembered ? `${remembered} (from an earlier link)` : '');

  // Visitor: new or returning (counted once per visit, not per page or reload).
  let vid = store.get('v-id');
  if (!vid) {
    vid = crypto.randomUUID();
    store.set('v-id', vid);
  }
  let visit = session.get('v-visit');
  const fresh = !visit;
  if (!visit) {
    visit = crypto.randomUUID();
    session.set('v-visit', visit);
    store.set('v-n', String(Number(store.get('v-n') ?? 0) + 1));
  }
  const n = Number(store.get('v-n') ?? 1);

  const saved = session.get('v-sum');
  const sum: Summary =
    saved && !fresh ? JSON.parse(saved) : { secs: 0, seen: [], opened: [], clicks: [], pages: [] };
  const add = (list: string[], item: string) => {
    if (item && !list.includes(item)) list.push(item);
  };
  add(sum.pages, location.pathname);

  if (fresh) {
    let ref = '';
    try {
      const r = document.referrer && new URL(document.referrer);
      if (r && r.host !== location.host) ref = r.hostname.replace(/^www\./, '');
    } catch {
      /* no referrer */
    }
    deliver(
      JSON.stringify({
        t: 'arrive',
        id: visit,
        n,
        company,
        ref,
        tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
      }),
    );
  }

  // Sections read: a section counts once a good part of it has been on screen.
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const name = e.target.querySelector('h2')?.textContent?.trim();
          if (name) add(sum.seen, name);
          io.unobserve(e.target);
        }
      },
      { threshold: 0.35 },
    );
    document.querySelectorAll('main section[id]:not(#top)').forEach((s) => io.observe(s));
  }

  // Highlights opened in the Journey, and links clicked anywhere.
  document.addEventListener(
    'toggle',
    (e) => {
      const d = e.target as HTMLDetailsElement;
      if (d.tagName !== 'DETAILS' || !d.open || d.dataset.menu !== undefined) return;
      const title = d
        .closest('li')
        ?.querySelector('h3')
        ?.textContent?.replace(/^\w+:\s*/, '');
      if (title) add(sum.opened, title.trim());
    },
    true,
  );
  document.addEventListener('click', (e) => {
    const a = (e.target as Element).closest?.('a');
    const name = a && label(a);
    if (name) add(sum.clicks, name);
  });

  // Time actually spent looking at the page.
  let since = document.visibilityState === 'visible' ? performance.now() : 0;
  let lastSent = '';
  const flush = () => {
    if (since) {
      sum.secs += (performance.now() - since) / 1000;
      since = 0;
    }
    session.set('v-sum', JSON.stringify(sum));
    const body = JSON.stringify(sum);
    if (body === lastSent) return;
    lastSent = body;
    send({ t: 'update', id: visit, n, company, ...sum, secs: Math.round(sum.secs) });
  };
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flush();
    else since = performance.now();
  });
  window.addEventListener('pagehide', flush);
}

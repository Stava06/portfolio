# Stav Avraham: personal site

Portfolio and CV site for job applications (Backend · AI · Security · Full Stack).
Static [Astro](https://astro.build) + TypeScript + Tailwind CSS. No runtime server, no trackers, and almost no JavaScript.

- **All personal content** lives in [`src/data/profile.ts`](src/data/profile.ts).
- **Projects and posts** are Markdown files in `src/content/` ([CONTENT_GUIDE.md](CONTENT_GUIDE.md)).

## Run locally

Requires Node 22+.

```bash
npm install
npm run dev            # http://localhost:4321 with hot reload
npm run build          # static site in dist/
npm run preview        # serve dist/ (Astro preview, no security headers)
npm run preview:headers  # serve dist/ with the exact headers + redirects from render.yaml (port 4322)
```

Quality checks (CI runs the same ones):

```bash
npm run lint           # ESLint (TS + Astro)
npm run check          # astro check (type-check)
npm run format:check   # Prettier
npm audit --audit-level=high
```

Regenerate the social preview image after changing name or headline: `npm run og`.

## Architecture

```
src/
  data/profile.ts          all personal content (typed): hero, about, skills, timeline, certs
  content.config.ts        schemas for the projects + posts Markdown collections
  content/projects/*.md    one file per project  (files starting with _ are ignored)
  content/posts/*.md       one file per post
  lib/gitlog.ts            git-log layout logic for the Journey section
  components/              Hero, Nav, Section, SkillGroup, GitGraph, Contact, ...
  layouts/                 BaseLayout (SEO, JSON-LD, theme), ArticleLayout (Markdown pages)
  pages/                   index, 404, cv (→ /cv.pdf), projects/[slug], writing/[slug]
  scripts/main.ts          the only client JS: theme toggle, scroll reveal, email de-obfuscation
  scripts/visits.ts        anonymous visit notes for the owner's Telegram (off unless PUBLIC_TRACKER_URL is set)
tracker/
  server.mjs               the visit notifier: a dependency-free Node service that posts to Telegram
public/
  cv.pdf, og-image.png, favicon.svg, robots.txt, theme-init.js, .well-known/security.txt
scripts/
  generate-og.ts           builds og-image.png from profile.ts with sharp
  serve-with-headers.ts    local server that applies render.yaml headers (to test the CSP)
```

**Data-driven, hide-when-empty sections.** The homepage reads `profile.ts` and the content
collections at build time. Projects, Writing and Certifications are not rendered at all, and
drop out of the nav, while they are empty. Adding one Markdown file makes them appear.

**Journey as a git log.** `lib/gitlog.ts` turns the flat `timeline` array into a
`git log --graph` view, newest first. Each category is a branch with a fixed lane (`main` for
work, then `education`, `service`, `community`, `sports`); every item is a commit with a short
hash derived from its text. A lane's line runs from the commit up to the newest row still inside
the item's date range, so periods that overlapped in real life run in parallel. Highlights open as
`+` diff lines. Everything is static HTML with `data-*` tone attributes, so the CSP stays strict.

**Theme.** Dark by default, `prefers-color-scheme: light` respected, and the user's choice is
stored in `localStorage`. A tiny blocking `public/theme-init.js` sets the class before first paint.
It is an external file, so no inline script is needed.

## Security decisions

The site is part of the portfolio, so it is locked down like a production app:

| Control                 | How                                                                                                                                                                                                                                                                                                                                                                                  |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Content-Security-Policy | `default-src 'none'`, `script-src 'self'`, `style-src 'self'`, no `unsafe-inline` anywhere. Made possible by `build.inlineStylesheets: 'never'`, `assetsInlineLimit: 0`, an external theme script, data attributes instead of `style=""`, and Shiki syntax highlighting turned off (it emits inline styles). CI fails if any inline `<script>`/`<style>`/`style=""` reaches `dist/`. |
| Clickjacking            | `frame-ancestors 'none'` + `X-Frame-Options: DENY`                                                                                                                                                                                                                                                                                                                                   |
| Transport               | `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`                                                                                                                                                                                                                                                                                                            |
| Other headers           | `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` denying camera, mic, geolocation, payment, usb, `COOP`/`CORP: same-origin`                                                                                                                                                                                               |
| Third parties           | None. Fonts are self-hosted (Fontsource), with no analytics, CDNs or embeds, so no SRI is needed                                                                                                                                                                                                                                                                                     |
| Email                   | Rendered reversed in `data-*` attributes and assembled client-side, with a `[at]`/`[dot]` fallback                                                                                                                                                                                                                                                                                   |
| Disclosure              | `/.well-known/security.txt` (RFC 9116) with contact and expiry                                                                                                                                                                                                                                                                                                                       |
| Supply chain            | Dependabot (npm + GitHub Actions), `npm audit` in CI, `package-lock.json` committed                                                                                                                                                                                                                                                                                                  |
| Secrets                 | None in the repo; `.env*` ignored; `.env.example` documents future variables                                                                                                                                                                                                                                                                                                         |

All headers live in [`render.yaml`](render.yaml). Test them locally with `npm run build && npm run preview:headers`.

## CI

`.github/workflows/ci.yml` runs on every push and PR:

1. **build**: `npm ci` → Prettier → ESLint → `astro check` → build → `npm audit` → inline-code guard
2. **links**: [lychee](https://github.com/lycheeverse/lychee) over the built HTML (LinkedIn excluded because it returns 999 to bots)
3. **lighthouse**: Lighthouse CI on mobile; fails below 95 in any category

## Deploying to Render (free)

The site is not deployed yet. [`render.yaml`](render.yaml) is a Render Blueprint that sets up two
free services in one go: the site (a static site on Render's CDN, which never sleeps) and the
visit notifier (a free web service).

### 1. Make the Telegram bot (2 minutes, in the Telegram app)

1. Open a chat with **@BotFather**, send `/newbot`, pick a name and a username. It replies with a
   **bot token**. Treat it like a password: it goes into Render only, never into the repo or a chat.
2. Open a chat with your new bot and send it any message (a bot cannot write to you first).
3. In a browser, open `https://api.telegram.org/bot<TOKEN>/getUpdates` and find
   `"chat":{"id":123456789` in the reply. That number is your **chat id**.

### 2. Deploy

1. Push this repo to GitHub.
2. On [render.com](https://render.com), sign in with GitHub, then **New → Blueprint** and pick the repo.
3. Render lists the two services and asks for `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID`. Paste them and apply.
4. Check the two URLs Render gave. If they are not `https://stav-avraham.onrender.com` and
   `https://stav-avraham-visits.onrender.com` (the names may be taken), update `SITE_URL`,
   `ALLOWED_ORIGINS` and the `/api/n` rewrite destination in `render.yaml`, plus
   `public/robots.txt` and `public/.well-known/security.txt`, then push.
5. Open the site once with `?notrack` on every device you use (for example
   `https://stav-avraham.onrender.com/?notrack`) so your own visits are not reported. `?track` undoes it.

### One link per application

Send each company its own link: `https://stav-avraham.onrender.com/<company>`, for example
`/wix` or `/check-point` (hyphens become spaces). It opens the normal homepage, tidies the address
bar back to `/`, and the Telegram message shows `🏢 check point`. A plain link shows `🏢 none`; a
later visit from the same browser without a company shows the earlier one, marked
`(from an earlier link)`. Any path that is not a real page works, so nothing needs to be set up
per company.

### What a Telegram message looks like

One message per visit, edited as the visitor reads:

```
👋 New visitor                      (or: 🔁 Returning visitor · visit #3)
🏢 check point                       (or: none)
📍 🇮🇱 IL · Asia/Jerusalem
💻 desktop · Chrome on Windows
↪️ linkedin.com                      (direct link: email, chat or typed)
⏱ 2m 14s on the site
👀 read: About me, Skills, Journey, Contact
📂 opened: Software Engineer, Backend & Integrations (CTO Office)
🔗 clicked: GitHub profile, LinkedIn
```

**How it works.** `src/scripts/visits.ts` sends one note when a visit starts and a summary
whenever the tab is hidden or closed. A random ID in `localStorage` tells new from returning
visitors; no cookies, and no IP address is stored anywhere (the notifier uses it in memory only,
for rate limiting). Automated browsers, Do Not Track and Global Privacy Control are not reported.
The footer says so in one line. The country flag appears only if Render passes a country header;
the time zone always shows.

**Reliability.** Notes go to the site's own address, `/api/n`, and Render passes them on to the
notifier, so browsers and blockers do not treat them as a third-party tracker. The arrival note is
retried (after 3, 10 and 30 seconds) in case the notifier is waking up, and
`.github/workflows/keep-awake.yml` pings it every 10 minutes so it rarely sleeps. The notifier logs
one line per note in Render → stav-avraham-visits → Logs (`note arrive …`, `telegram sendMessage
ok`, or why a note was skipped), with no IP addresses.

**Test locally** (dry run, prints messages instead of sending them):

```bash
(cd tracker && PORT=8787 node server.mjs)
```

```bash
PUBLIC_TRACKER_URL=/api/n npm run build && NOTIFIER_URL=http://localhost:8787/v npm run preview:headers
```

### 3. Verify after deploying

- `curl -sI https://<your-domain>/ | grep -iE 'content-security|strict-transport|x-frame|referrer|permissions'`
- https://securityheaders.com/?q=https://your-domain (target **A+**)
- `https://<your-domain>/cv` should lead to `/cv.pdf`
- Open DevTools → Console on the homepage and check that there are no CSP violations
- Open the site in a private window (no `?notrack`) and check that a Telegram message arrives

**Custom domain (optional):** Render → the static site → Settings → Custom Domains, set the DNS
records it shows, then update the URLs listed in step 2.4 and push.

## Phase 2 (not built yet)

- Contact form: a small endpoint on the notifier service with Zod validation and length
  limits, a honeypot field, per-IP rate limiting, and Resend for delivery (`RESEND_API_KEY` env var).
  It will return generic errors only. CSP `form-action`/`connect-src` stay `'self'`.
- Hebrew version at `/he` (`dir="rtl"`): the content is already isolated in `profile.ts`, so it
  can become `profile.en.ts` / `profile.he.ts` without touching components.

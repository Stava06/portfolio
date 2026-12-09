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
npm run preview:headers  # serve dist/ with the exact headers + redirects from vercel.json (port 4322)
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
  lib/timeline.ts          pure layout logic for the Journey timeline
  components/              Hero, Nav, Section, SkillGroup, Timeline, TimelineItem, ProjectCard, ...
  layouts/                 BaseLayout (SEO, JSON-LD, theme), ArticleLayout (Markdown pages)
  pages/                   index, 404, cv (→ /cv.pdf), projects/[slug], writing/[slug]
  scripts/main.ts          the only client JS: theme toggle, scroll reveal, email de-obfuscation
public/
  cv.pdf, og-image.png, favicon.svg, robots.txt, theme-init.js, .well-known/security.txt
scripts/
  generate-og.ts           builds og-image.png from profile.ts with sharp
  serve-with-headers.ts    local server that applies vercel.json headers (to test the CSP)
```

**Data-driven, hide-when-empty sections.** The homepage reads `profile.ts` and the content
collections at build time. Projects, Writing and Certifications are not rendered at all, and
drop out of the nav, while they are empty. Adding one Markdown file makes them appear.

**Journey timeline.** `lib/timeline.ts` turns the flat `timeline` array into year rows (newest
first). Each card sits in the row of its start year and sides alternate, so events that start in
the same year sit on opposite sides at the same height. Multi-year events get a colored bar on the
spine (greedy interval "lane" assignment), which makes overlaps such as study, volunteering, work
and reserve duty visible. Below 768px it collapses to one column with the line on the left.
Colors and lanes are applied with `data-*` attributes, not inline styles, so the CSP stays strict.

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

All headers live in [`vercel.json`](vercel.json). Test them locally with `npm run build && npm run preview:headers`.

## CI

`.github/workflows/ci.yml` runs on every push and PR:

1. **build**: `npm ci` → Prettier → ESLint → `astro check` → build → `npm audit` → inline-code guard
2. **links**: [lychee](https://github.com/lycheeverse/lychee) over the built HTML (LinkedIn excluded because it returns 999 to bots)
3. **lighthouse**: Lighthouse CI on mobile; fails below 95 in any category

## Deploying to Vercel

The site is not deployed yet. When you're ready:

1. Push this repo to GitHub (e.g. `github.com/Stava06/portfolio`).
2. On [vercel.com](https://vercel.com), sign in with GitHub, then **Add New → Project → Import** the repo.
3. Vercel detects Astro. Confirm:
   - **Build command:** `npm run build`
   - **Output directory:** `dist`
   - **Install command:** `npm install` (default)
4. **Environment variables:** add `SITE_URL` = your final URL (e.g. `https://stav-avraham.vercel.app` or your custom domain). It sets canonical URLs, the sitemap and Open Graph links.
5. Deploy. Every PR gets a preview URL automatically.
6. **Custom domain (optional):** Project → Settings → Domains → add the domain and set the DNS records Vercel shows you. Then update `SITE_URL`, `public/robots.txt` and the `Canonical` line in `public/.well-known/security.txt`, and redeploy.
7. **Verify after deploying:**
   - `curl -sI https://<your-domain>/ | grep -iE 'content-security|strict-transport|x-frame|referrer|permissions'`
   - https://securityheaders.com/?q=https://your-domain (target **A+**)
   - https://developer.mozilla.org/en-US/observatory (target **A**)
   - `https://<your-domain>/cv` should redirect to `/cv.pdf`
   - Open DevTools → Console on the homepage and check that there are no CSP violations
   - Only after HSTS has worked for a while: consider submitting the domain to hstspreload.org

## Phase 2 (not built yet)

- Contact form: one Vercel serverless function (`@astrojs/vercel`) with Zod validation and length
  limits, a honeypot field, per-IP rate limiting, and Resend for delivery (`RESEND_API_KEY` env var).
  It will return generic errors only. CSP `form-action`/`connect-src` stay `'self'`.
- Hebrew version at `/he` (`dir="rtl"`): the content is already isolated in `profile.ts`, so it
  can become `profile.en.ts` / `profile.he.ts` without touching components.

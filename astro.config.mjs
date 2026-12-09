// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// TODO(owner): set SITE_URL (or change the fallback) once the Vercel URL / custom domain is known.
const site = process.env.SITE_URL ?? 'https://stav-avraham.vercel.app';

export default defineConfig({
  site,
  output: 'static',
  trailingSlash: 'ignore',
  integrations: [sitemap({ filter: (page) => !page.endsWith('/cv/') && !page.endsWith('/404/') })],
  markdown: {
    // Shiki writes inline style="" attributes, which a strict CSP (style-src 'self') blocks.
    syntaxHighlight: false,
  },
  build: {
    // Keep every stylesheet external so the CSP can stay at style-src 'self' (no 'unsafe-inline').
    inlineStylesheets: 'never',
  },
  vite: {
    plugins: [tailwindcss()],
    build: {
      // Never inline scripts/assets as data: URIs or inline <script> blocks (CSP: script-src 'self').
      assetsInlineLimit: 0,
    },
  },
});

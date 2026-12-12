// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// TODO(owner): set SITE_URL (render.yaml does) if the Render URL or a custom domain differs.
const site = process.env.SITE_URL ?? 'https://stav-avraham.onrender.com';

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

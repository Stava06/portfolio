// Generates public/og-image.png (1200x630) from profile.ts. Run with: npm run og
// Uses sharp (already installed with Astro) to rasterise an SVG; no network or external services.
import sharp from 'sharp';
import { profile } from '../src/data/profile.ts';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const roles = profile.targetRoles.join('  ·  ');

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#2dd4bf" stop-opacity="0.18"/>
      <stop offset="1" stop-color="#2dd4bf" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="#09090b"/>
  <rect width="1200" height="630" fill="url(#g)"/>
  <rect x="0" y="0" width="12" height="630" fill="#2dd4bf"/>
  <text x="90" y="150" font-family="Menlo, monospace" font-size="30" fill="#2dd4bf">&gt;_ hi, my name is</text>
  <text x="90" y="270" font-family="Helvetica Neue, Arial, sans-serif" font-size="104" font-weight="800" fill="#f4f4f5">${esc(profile.name)}</text>
  <text x="90" y="350" font-family="Helvetica Neue, Arial, sans-serif" font-size="46" font-weight="600" fill="#a1a1aa">${esc(profile.headline)}</text>
  <text x="90" y="520" font-family="Menlo, monospace" font-size="30" fill="#2dd4bf">Open to: ${esc(roles)}</text>
</svg>`;

await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile('public/og-image.png');
console.log('Wrote public/og-image.png');

// Generates public/og-image.png (1200x630) from profile.ts. Run with: npm run og
// Uses sharp (already installed with Astro) to rasterise an SVG; no network or external services.
import sharp from 'sharp';
import { profile } from '../src/data/profile.ts';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const roles = profile.targetRoles.join('  ·  ');

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <pattern id="d" width="24" height="24" patternUnits="userSpaceOnUse">
      <circle cx="1" cy="1" r="1" fill="#e9edf3" fill-opacity="0.07"/>
    </pattern>
  </defs>
  <rect width="1200" height="630" fill="#0a0d14"/>
  <rect width="1200" height="630" fill="url(#d)"/>
  <text x="90" y="200" font-family="Menlo, monospace" font-size="26" fill="#5ab9fc">Hey, I'm</text>
  <text x="90" y="300" font-family="Helvetica Neue, Arial, sans-serif" font-size="88" font-weight="400" letter-spacing="-3" fill="#e9edf3">${esc(profile.name)}</text>
  <text x="90" y="375" font-family="Helvetica Neue, Arial, sans-serif" font-size="40" fill="#a0a9b8">${esc(profile.headline)}</text>
  <text x="90" y="500" font-family="Menlo, monospace" font-size="24" fill="#a0a9b8">${esc(roles)}</text>
</svg>`;

await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile('public/og-image.png');
console.log('Wrote public/og-image.png');

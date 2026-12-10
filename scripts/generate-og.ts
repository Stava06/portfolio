// Generates public/og-image.png (1200x630) from profile.ts. Run with: npm run og
// Uses sharp (already installed with Astro) to rasterise an SVG; no network or external services.
import sharp from 'sharp';
import { profile } from '../src/data/profile.ts';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const roles = profile.targetRoles.join('  ·  ');

const [first, ...rest] = profile.name.toUpperCase().split(' ');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#0b0b0b"/>
  <rect x="60" y="60" width="1080" height="4" fill="#f1efe9"/>
  <text x="60" y="110" font-family="Menlo, monospace" font-size="24" font-weight="700" letter-spacing="3" fill="#f1efe9">PORTFOLIO</text>
  <rect x="890" y="88" width="20" height="20" fill="#ff5a1f"/>
  <text x="1140" y="110" text-anchor="end" font-family="Menlo, monospace" font-size="24" font-weight="700" letter-spacing="3" fill="#f1efe9">OPEN TO ROLES</text>
  <text x="52" y="300" font-family="Helvetica Neue, Arial, sans-serif" font-size="170" font-weight="900" letter-spacing="-8" fill="#f1efe9">${esc(first)}</text>
  <text x="52" y="440" font-family="Helvetica Neue, Arial, sans-serif" font-size="170" font-weight="900" letter-spacing="-8" fill="#f1efe9">${esc(rest.join(' '))}<tspan fill="#ff5a1f">.</tspan></text>
  <rect x="60" y="490" width="1080" height="4" fill="#f1efe9"/>
  <text x="60" y="560" font-family="Helvetica Neue, Arial, sans-serif" font-size="38" font-weight="800" fill="#f1efe9">${esc(profile.headline.toUpperCase())}</text>
  <text x="60" y="600" font-family="Menlo, monospace" font-size="22" letter-spacing="2" fill="#a8a6a0">${esc(roles.toUpperCase())}</text>
</svg>`;

await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile('public/og-image.png');
console.log('Wrote public/og-image.png');

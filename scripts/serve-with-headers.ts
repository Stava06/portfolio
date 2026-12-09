// Serves dist/ locally with the same headers and redirects as vercel.json, so the CSP can be
// tested before deploying (`npm run build && npm run preview:headers`). Dev tool only.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const root = join(process.cwd(), 'dist');
const config = JSON.parse(await readFile('vercel.json', 'utf8'));
const port = Number(process.env.PORT ?? 4322);
const types: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.pdf': 'application/pdf',
  '.xml': 'application/xml',
  '.txt': 'text/plain; charset=utf-8',
  '.json': 'application/json',
};
const toRegex = (src: string) => new RegExp(`^${src.replace(/\(\.\*\)/g, '.*')}$`);

createServer(async (req, res) => {
  const path = decodeURIComponent(new URL(req.url ?? '/', 'http://x').pathname);
  for (const r of config.redirects) {
    if (toRegex(r.source).test(path)) {
      res.writeHead(r.permanent ? 308 : 307, { Location: r.destination }).end();
      return;
    }
  }
  for (const rule of config.headers) {
    if (toRegex(rule.source).test(path))
      for (const h of rule.headers) res.setHeader(h.key, h.value);
  }
  res.removeHeader('Strict-Transport-Security'); // meaningless over http://localhost
  const safe = normalize(path).replace(/^(\.\.[/\\])+/, '');
  const candidates = [join(root, safe), join(root, safe, 'index.html'), join(root, `${safe}.html`)];
  for (const file of candidates) {
    try {
      if ((await stat(file)).isFile() && file.startsWith(root)) {
        res.writeHead(200, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream' });
        res.end(await readFile(file));
        return;
      }
    } catch {
      /* try next */
    }
  }
  res
    .writeHead(404, { 'Content-Type': types['.html'] })
    .end(await readFile(join(root, '404.html')));
}).listen(port, () =>
  console.log(`Serving dist/ with vercel.json headers on http://localhost:${port}`),
);

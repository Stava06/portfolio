// Serves dist/ locally with the same headers and redirects as render.yaml, so the CSP can be
// tested before deploying (`npm run build && npm run preview:headers`). Dev tool only.
// Rewrites to a full URL are proxied like on Render; NOTIFIER_URL overrides that target locally
// (e.g. NOTIFIER_URL=http://localhost:8787/v for a dry-run notifier).
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const root = join(process.cwd(), 'dist');
const port = Number(process.env.PORT ?? 4322);

// A tiny reader for the static site's block of render.yaml (its routes and headers lists).
type Rule = Record<string, string>;
function readBlueprint(text: string) {
  const site = text.split(/\n {2}- type: /)[1] ?? '';
  const list = (key: string): Rule[] => {
    const block = site.split(new RegExp(`\\n {4}${key}:\\n`))[1]?.split(/\n {4}\w/)[0] ?? '';
    return block
      .split(/\n {6}- /)
      .map((item) => item.replace(/^\s*- /, ''))
      .filter((item) => item.trim())
      .map((item) =>
        Object.fromEntries(
          item.split('\n').map((line) => {
            const [, k, v] = line.trim().match(/^(\w+):\s*(.*)$/) ?? [];
            return [k, v?.replace(/^"(.*)"$/, '$1')];
          }),
        ),
      );
  };
  return { routes: list('routes'), headers: list('headers') };
}
const config = readBlueprint(await readFile('render.yaml', 'utf8'));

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
const toRegex = (src: string) => new RegExp(`^${src.replace(/[.]/g, '\\.').replace(/\*/g, '.*')}$`);

createServer(async (req, res) => {
  const path = decodeURIComponent(new URL(req.url ?? '/', 'http://x').pathname);
  const proxy = config.routes.find(
    (r) => r.type === 'rewrite' && /^https?:/.test(r.destination) && toRegex(r.source).test(path),
  );
  if (proxy) {
    const chunks: Buffer[] = [];
    for await (const c of req) chunks.push(c as Buffer);
    const upstream = await fetch(process.env.NOTIFIER_URL ?? proxy.destination, {
      method: req.method,
      headers: {
        'content-type': String(req.headers['content-type'] ?? 'text/plain'),
        'user-agent': String(req.headers['user-agent'] ?? ''),
        ...(req.headers.origin ? { origin: String(req.headers.origin) } : {}),
      },
      body: req.method === 'GET' || req.method === 'HEAD' ? undefined : Buffer.concat(chunks),
    }).catch(() => null);
    res.writeHead(upstream?.status ?? 502).end(upstream ? await upstream.text() : '');
    return;
  }
  for (const r of config.routes) {
    if (r.type === 'redirect' && toRegex(r.source).test(path)) {
      res.writeHead(301, { Location: r.destination }).end();
      return;
    }
  }
  for (const h of config.headers) {
    if (!toRegex(h.path).test(path) || h.name === 'Strict-Transport-Security') continue;
    let value = h.value;
    if (h.name === 'Content-Security-Policy') {
      value = value.replace('; upgrade-insecure-requests', ''); // plain http on localhost
    }
    res.setHeader(h.name, value);
  }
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
  const rewrite = config.routes.find(
    (r) => r.type === 'rewrite' && !/^https?:/.test(r.destination) && toRegex(r.source).test(path),
  );
  if (rewrite) {
    res.writeHead(200, { 'Content-Type': types['.html'] });
    res.end(await readFile(join(root, rewrite.destination)));
    return;
  }
  res
    .writeHead(404, { 'Content-Type': types['.html'] })
    .end(await readFile(join(root, '404.html')));
}).listen(port, () =>
  console.log(`Serving dist/ with render.yaml headers on http://localhost:${port}`),
);

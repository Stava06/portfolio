// Visit notifier for the portfolio. The site sends one small note when a visit starts and a
// summary as the visitor leaves; this server turns each visit into one Telegram message and keeps
// editing it with what the visitor read and clicked. It stores nothing on disk and never sees or
// keeps an IP address beyond the request itself (used only for rate limiting, in memory).
//
// Env:
//   TELEGRAM_BOT_TOKEN  bot token from @BotFather (secret; set in Render, never in the repo)
//   TELEGRAM_CHAT_ID    your chat id with the bot
//   ALLOWED_ORIGINS     comma-separated site origins allowed to report, e.g. https://stav-avraham.onrender.com
//   PORT                set by Render
// Without the Telegram variables it runs in dry-run mode and prints the messages instead.
import { createServer } from 'node:http';

const TOKEN = process.env.TELEGRAM_BOT_TOKEN ?? '';
const CHAT = process.env.TELEGRAM_CHAT_ID ?? '';
const ORIGINS = (process.env.ALLOWED_ORIGINS ?? '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);
const PORT = Number(process.env.PORT ?? 8787);
const DRY = !TOKEN || !CHAT;

/** visit id -> { messageId, arrive, last, at } (kept in memory for a few hours) */
const visits = new Map();
const VISIT_TTL = 3 * 60 * 60 * 1000;
const MAX_VISITS = 500;

// Rate limits: per client address and overall, so a spammer cannot flood the chat.
const perIp = new Map();
let globalWindow = { start: Date.now(), count: 0 };
function allowed(ip) {
  const now = Date.now();
  if (now - globalWindow.start > 10 * 60 * 1000) globalWindow = { start: now, count: 0 };
  if (++globalWindow.count > 60) return false;
  const w = perIp.get(ip);
  if (!w || now - w.start > 60 * 1000) {
    perIp.set(ip, { start: now, count: 1 });
    return true;
  }
  return ++w.count <= 30;
}
setInterval(() => {
  const now = Date.now();
  for (const [k, w] of perIp) if (now - w.start > 60 * 1000) perIp.delete(k);
  for (const [k, v] of visits) if (now - v.at > VISIT_TTL) visits.delete(k);
}, 60 * 1000).unref();

const BOT_UA = /bot|crawl|spider|slurp|headless|lighthouse|preview|python|curl|wget|httpclient/i;

function device(ua) {
  const kind = /iPad|Tablet/i.test(ua)
    ? 'tablet'
    : /Mobi|iPhone|Android/i.test(ua)
      ? 'phone'
      : 'desktop';
  const os = /iPhone|iPad/.test(ua)
    ? 'iOS'
    : /Android/.test(ua)
      ? 'Android'
      : /Windows/.test(ua)
        ? 'Windows'
        : /Mac OS X/.test(ua)
          ? 'macOS'
          : /Linux/.test(ua)
            ? 'Linux'
            : '';
  const browser = /Edg\//.test(ua)
    ? 'Edge'
    : /Firefox\//.test(ua)
      ? 'Firefox'
      : /Chrome\//.test(ua)
        ? 'Chrome'
        : /Safari\//.test(ua)
          ? 'Safari'
          : '';
  return [kind, [browser, os].filter(Boolean).join(' on ')].filter(Boolean).join(' · ');
}

const flag = (cc) =>
  /^[A-Z]{2}$/.test(cc)
    ? String.fromCodePoint(...[...cc].map((c) => 0x1f1a5 + c.charCodeAt(0)))
    : '';

const clean = (v, max = 80) =>
  String(v ?? '')
    .replace(/\p{Cc}/gu, ' ')
    .slice(0, max)
    .trim();
const list = (v, max = 12) =>
  Array.isArray(v)
    ? v
        .slice(0, max)
        .map((x) => clean(x, 60))
        .filter(Boolean)
    : [];

function duration(secs) {
  const s = Math.max(0, Math.round(Number(secs) || 0));
  if (s < 60) return `${s}s`;
  return `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, '0')}s`;
}

function compose(arrive, last, req) {
  const n = Number(arrive.n) || 1;
  const head = n > 1 ? `🔁 Returning visitor · visit #${n}` : '👋 New visitor';
  const cc = clean(req.headers['cf-ipcountry'], 2).toUpperCase();
  const where = [cc && cc !== 'XX' ? `${flag(cc)} ${cc}` : '', clean(arrive.tz, 40)]
    .filter(Boolean)
    .join(' · ');
  const lines = [head, `🏢 ${clean(arrive.company, 80) || 'none'}`];
  if (where) lines.push(`📍 ${where}`);
  lines.push(`💻 ${device(String(req.headers['user-agent'] ?? ''))}`);
  lines.push(`↪️ ${clean(arrive.ref, 60) || 'direct link (email, chat or typed)'}`);
  if (last) {
    const seen = list(last.seen);
    // Nobody reads three or more sections at under 3 seconds each: that is a tool scrolling the
    // page or taking a full-page screenshot (hiring systems checking the links in a CV).
    const secs = Math.max(0, Math.round(Number(last.secs) || 0));
    if (seen.length >= 3 && secs < seen.length * 3)
      lines.splice(1, 0, `🤖 probably automated (${seen.length} sections in ${duration(secs)})`);
    lines.push(`⏱ ${duration(last.secs)} on the site`);
    if (seen.length) lines.push(`👀 read: ${seen.join(', ')}`);
    const opened = list(last.opened);
    if (opened.length) lines.push(`📂 opened: ${opened.join(', ')}`);
    const clicks = list(last.clicks);
    if (clicks.length) lines.push(`🔗 clicked: ${clicks.join(', ')}`);
    const pages = list(last.pages).filter((p) => p !== '/');
    if (pages.length) lines.push(`📄 also visited: ${pages.join(', ')}`);
  } else {
    lines.push('⏳ still on the site…');
  }
  return lines.join('\n');
}

async function telegram(method, body) {
  if (DRY) {
    console.log(`[dry-run] ${method}\n${body.text}\n`);
    return { ok: true, result: { message_id: Math.floor(Math.random() * 1e9) } };
  }
  const res = await fetch(`https://api.telegram.org/bot${TOKEN}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: CHAT, disable_web_page_preview: true, ...body }),
  });
  const json = await res.json().catch(() => ({ ok: false }));
  if (!json.ok) console.error(`telegram ${method} failed`, json.description ?? res.status);
  else console.log(`telegram ${method} ok`);
  return json;
}

async function handle(note, req) {
  const id = clean(note.id, 64);
  if (!/^[\w-]{8,64}$/.test(id)) return;
  const known = visits.get(id);
  if (note.t === 'arrive') {
    if (known) return; // a reload within the same visit
    const text = compose(note, null, req);
    const sent = await telegram('sendMessage', { text });
    visits.set(id, { messageId: sent.result?.message_id, arrive: note, text, at: Date.now() });
    if (visits.size > MAX_VISITS) visits.delete(visits.keys().next().value);
  } else if (note.t === 'update') {
    const arrive = known?.arrive ?? note; // the server slept or restarted: start a fresh message
    const text = compose(arrive, note, req);
    if (known?.text === text) return;
    if (known?.messageId) {
      await telegram('editMessageText', { message_id: known.messageId, text });
      known.text = text;
      known.at = Date.now();
    } else {
      const sent = await telegram('sendMessage', { text });
      visits.set(id, { messageId: sent.result?.message_id, arrive, text, at: Date.now() });
    }
  }
}

createServer((req, res) => {
  const origin = String(req.headers.origin ?? '');
  // Notes arrive through the site's /api/n rewrite; a proxy may drop Origin, so only a wrong one is refused.
  const okOrigin = !origin || ORIGINS.length === 0 || ORIGINS.includes(origin);
  if (okOrigin && origin) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  const path = (req.url ?? '/').split('?')[0];
  if (req.method === 'GET' && path === '/health') return res.writeHead(200).end('ok');
  if (req.method === 'OPTIONS') return res.writeHead(204).end();
  if (req.method !== 'POST' || path !== '/v') return res.writeHead(404).end();

  // Answer at once; the browser does not wait for Telegram.
  let size = 0;
  const chunks = [];
  req.on('data', (c) => {
    size += c.length;
    if (size > 4096) req.destroy();
    else chunks.push(c);
  });
  req.on('end', () => {
    res.writeHead(204).end();
    const ip = String(req.headers['x-forwarded-for'] ?? req.socket.remoteAddress ?? '')
      .split(',')[0]
      .trim();
    // One log line per note (no IP), so Render's Logs show where a visit went.
    const ua = String(req.headers['user-agent'] ?? '');
    const skip = !okOrigin
      ? `origin not allowed (${clean(origin, 60) || 'none'})`
      : BOT_UA.test(ua)
        ? `automated browser (${clean(ua, 60)})`
        : !allowed(ip)
          ? 'rate limited'
          : '';
    if (skip) return console.log(`note skipped: ${skip}`);
    let note;
    try {
      note = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    } catch {
      return console.log('note skipped: not JSON');
    }
    console.log(
      `note ${clean(note.t, 10)} visit=${clean(note.id, 8)} n=${Number(note.n) || 0} company=${clean(note.company, 40) || 'none'}`,
    );
    handle(note, req).catch((e) => console.error('visit failed', e.message));
  });
}).listen(PORT, () =>
  console.log(`visit notifier on :${PORT}${DRY ? ' (dry run: no Telegram variables set)' : ''}`),
);

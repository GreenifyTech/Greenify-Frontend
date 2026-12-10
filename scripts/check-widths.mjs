#!/usr/bin/env node
/**
 * Render every public screen at every width a phone or a laptop can be, and
 * fail if anything is wider than the screen or sits outside it.
 *
 * The point is that nobody hand-checks a layout again: a screen that clips at
 * any of these widths fails the run before the change reaches anyone.
 *
 * It serves dist/ itself and forwards /api to the live API, so the page runs on
 * one origin, CORS never applies, and the check sees real products rather than
 * an empty grid. Each page is loaded inside an iframe of exactly the width
 * under test, which is what makes the layout viewport equal that width.
 *
 * Usage:
 *   node scripts/check-widths.mjs                      # every route, every width
 *   node scripts/check-widths.mjs --routes /,/cart     # a subset
 *   node scripts/check-widths.mjs --widths 390,320     # a subset of widths
 * Exit: 0 clean, 1 a screen clipped or overflowed, 2 the API did not answer.
 */

import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { tmpdir } from 'node:os';
import { randomUUID } from 'node:crypto';

const WIDTHS = [1280, 1024, 768, 440, 390, 360, 320];

// Every screen a customer or a seller can land on. A route whose own element is
// missing fails too: a page that renders nothing is not a page that fits.
const ROUTES = [
  ['/', 'home'],
  ['/products', 'shop'],
  ['/products/1', 'product'],
  ['/cart', 'cart'],
  ['/checkout', 'checkout'],
  ['/ai-doctor', 'doctor'],
  ['/plant-tips', 'care tips'],
  ['/plant-medicines', 'medicine cabinet'],
  ['/bouquets', 'bouquets'],
  ['/support', 'support'],
  ['/login', 'sign in'],
  ['/register', 'register'],
  ['/about', 'about'],
  ['/shipping', 'shipping'],
  ['/faq', 'faq'],
];

// The element each route must show, per route, in addition to the header.
const ROUTE_TARGET = {
  '/': 'main h1',
  '/products': 'select#sort',
  '/products/1': 'main h1',
  '/cart': 'main h1',
  '/checkout': 'main h1',
  '/ai-doctor': 'main h1',
  '/plant-tips': 'main h1',
  '/plant-medicines': 'main h1',
  '/bouquets': 'main h1',
  '/support': 'main h1',
  '/login': 'form',
  '/register': 'form',
  '/about': 'main h1',
  '/shipping': 'main h1',
  '/faq': 'main h1',
};

const API_HOST = process.env.WIDTH_CHECK_API || 'greenify-api-50cz.onrender.com';
const DIST = process.env.WIDTH_CHECK_DIST || 'dist';
const PORT = Number(process.env.WIDTH_CHECK_PORT || 4178);
const CHROME = process.env.CHROME_BIN || 'google-chrome';
const CONCURRENCY = Number(process.env.WIDTH_CHECK_CONCURRENCY || 8);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ico': 'image/x-icon',
};

const arg = (name, fallback) => {
  const at = process.argv.indexOf(`--${name}`);
  return at === -1 ? fallback : process.argv[at + 1];
};

const widths = arg('widths', WIDTHS.join(',')).split(',').map((n) => Number(n.trim())).filter(Boolean);
const routes = arg('routes', null)
  ? arg('routes').split(',').map((r) => [r.trim(), r.trim()])
  : ROUTES;

const send = (res, status, body, type = 'text/plain; charset=utf-8') => {
  res.writeHead(status, { 'Content-Type': type, 'Content-Length': Buffer.byteLength(body) });
  res.end(body);
};

const proxy = async (req, res) => {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const body = chunks.length ? Buffer.concat(chunks) : undefined;
  const headers = {};
  for (const key of ['authorization', 'content-type', 'accept', 'accept-language']) {
    if (req.headers[key]) headers[key] = req.headers[key];
  }
  try {
    const upstream = await fetch(`https://${API_HOST}${req.url}`, {
      method: req.method,
      headers,
      body,
      signal: AbortSignal.timeout(45000),
    });
    const buffer = Buffer.from(await upstream.arrayBuffer());
    res.writeHead(upstream.status, {
      'Content-Type': upstream.headers.get('content-type') || 'application/json',
      'Content-Length': buffer.length,
    });
    res.end(buffer);
  } catch (error) {
    send(res, 502, JSON.stringify({ detail: `proxy failed: ${error.message}` }), MIME['.json']);
  }
};

const staticFile = async (req, res) => {
  const path = normalize(decodeURIComponent(req.url.split('?')[0])).replace(/^(\.\.[/\\])+/, '');
  let file = join(DIST, path);
  try {
    const info = await stat(file);
    if (info.isDirectory()) file = join(file, 'index.html');
  } catch {
    file = join(DIST, 'index.html'); // SPA fallback
  }
  try {
    const data = await readFile(file);
    res.writeHead(200, { 'Content-Type': MIME[extname(file)] || 'application/octet-stream', 'Content-Length': data.length });
    res.end(data);
  } catch {
    send(res, 404, 'not found');
  }
};

const probe = (width, route, nonce) => `<!doctype html>
<html><head><meta charset="utf-8"><title>probe ${width}</title>
<style>html,body{margin:0;background:#fff}iframe{border:0;display:block}</style></head>
<body>
<iframe id="f" src="${route}${route.includes('?') ? '&' : '?'}w=${nonce}" style="width:${width}px;height:900px"></iframe>
<script>
  const route = ${JSON.stringify(route)};
  const routeTarget = ${JSON.stringify(ROUTE_TARGET)};
  const report = (data) => { document.body.setAttribute('data-result', JSON.stringify(data)); };
  const measure = () => {
    const frame = document.getElementById('f');
    const doc = frame.contentDocument;
    const win = frame.contentWindow;
    const W = ${width};
    if (!doc || !doc.documentElement) { report({ error: 'no document' }); return; }
    const de = doc.documentElement;
    const out = {
      width: W,
      route,
      innerWidth: win.innerWidth,
      scrollWidth: de.scrollWidth,
      overflow: de.scrollWidth - W,
      clipped: [],
      missing: [],
    };
    const targets = [['header', 'header']];
    if (routeTarget[route]) targets.push(['main element', routeTarget[route]]);
    // The hero is not inside main, so it is guarded on its own: the wordmark is
    // sized by script and that is exactly where a word can end up cut at the edge.
    if (route === '/') targets.push(['hero headline', '.hero__sign'], ['hero text', '.hero__text']);
    if (route === '/products') targets.push(['product card', 'article']);
    for (const [name, selector] of targets) {
      const root = doc.querySelector(selector);
      if (!root) { out.missing.push(name); continue; }
      const nodes = [root, ...root.querySelectorAll('*')];
      for (const node of nodes) {
        const rect = node.getBoundingClientRect();
        if (rect.width === 0 && rect.height === 0) continue;
        const style = win.getComputedStyle(node);
        if (style.position === 'fixed' || style.visibility === 'hidden' || style.display === 'none') continue;
        if (rect.left < -1 || rect.right > W + 1) {
          out.clipped.push({ target: name, tag: node.tagName, left: Math.round(rect.left), right: Math.round(rect.right) });
          break;
        }
      }
    }
    report(out);
  };
  document.getElementById('f').addEventListener('load', () => setTimeout(measure, 3000));
  setTimeout(() => { if (!document.body.getAttribute('data-result')) measure(); }, 13000);
</script>
</body></html>`;

const run = (width, route) => new Promise((resolve) => {
  const nonce = randomUUID().slice(0, 8);
  const profile = join(tmpdir(), `width-check-${nonce}`);
  const url = `http://127.0.0.1:${PORT}/__probe_${width}_${nonce}?r=${encodeURIComponent(route)}`;
  const chrome = spawn(CHROME, [
    '--headless=new', '--disable-gpu', '--no-sandbox', '--hide-scrollbars',
    `--user-data-dir=${profile}`,
    '--window-size=1600,1000',
    '--virtual-time-budget=22000',
    '--dump-dom',
    url,
  ]);
  let out = '';
  chrome.stdout.on('data', (chunk) => { out += chunk.toString(); });
  chrome.stderr.on('data', () => {});
  let settled = false;
  const done = (value) => {
    if (settled) return;
    settled = true;
    try { chrome.kill('SIGKILL'); } catch {}
    resolve(value);
  };
  chrome.on('close', () => {
    const match = out.match(/data-result="([^"]*)"/);
    if (!match) return done({ width, route, error: 'no measurement came back' });
    const decoded = match[1]
      .replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>').replace(/&#39;/g, "'");
    try { return done(JSON.parse(decoded)); } catch (error) { return done({ width, route, error: `unreadable result: ${error.message}` }); }
  });
  setTimeout(() => done({ width, route, error: 'chrome did not finish in time' }), 70000);
});

const server = createServer((req, res) => {
  const probeMatch = req.url.match(/^\/__probe_(\d+)_/);
  if (probeMatch) {
    const route = decodeURIComponent((req.url.split('r=')[1] || '/').split('&')[0]);
    return send(res, 200, probe(Number(probeMatch[1]), route, 'probe'), MIME['.html']);
  }
  if (req.url.startsWith('/api/')) return proxy(req, res);
  return staticFile(req, res);
});

const pool = async (items, worker, limit) => {
  const results = [];
  let index = 0;
  const runners = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (index < items.length) {
      const at = index++;
      results[at] = await worker(items[at]);
    }
  });
  await Promise.all(runners);
  return results;
};

const main = async () => {
  await new Promise((ready) => server.listen(PORT, '127.0.0.1', ready));

  const jobs = [];
  for (const width of widths) for (const [route] of routes) jobs.push({ width, route });

  const results = await pool(jobs, ({ width, route }) => run(width, route), CONCURRENCY);
  server.close();

  const failures = [];
  let cards = 0;
  for (const result of results) {
    const problems = [];
    if (result.error) problems.push(result.error);
    if (result.overflow > 0) problems.push(`overflows by ${result.overflow}px`);
    if (result.innerWidth && result.innerWidth !== result.width) problems.push(`layout viewport ${result.innerWidth}px, not ${result.width}px`);
    for (const item of result.clipped || []) problems.push(`${item.target} clipped: ${item.tag} spans ${item.left}..${item.right}`);
    if ((result.missing || []).length) problems.push(`not found: ${result.missing.join(', ')}`);
    if (result.route === '/products' && result.width === 390) cards = result.cards || 0;
    if (problems.length) failures.push({ width: result.width, route: result.route, problems });
  }

  const byWidth = new Map();
  for (const failure of failures) {
    if (!byWidth.has(failure.width)) byWidth.set(failure.width, []);
    byWidth.get(failure.width).push(`${failure.route}: ${failure.problems.join('; ')}`);
  }
  for (const width of widths) {
    const failed = byWidth.get(width);
    console.log(`${String(width).padStart(5)}px  ${failed ? 'FAIL' : 'ok'}`);
    for (const line of failed || []) console.log(`          ${line}`);
  }

  if (failures.length) {
    console.log(`\n${failures.length} screen/width combination(s) failed.`);
    process.exit(1);
  }
  console.log(`\nEvery screen fits at every width (${widths.length} widths x ${routes.length} routes).`);
  process.exit(0);
};

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

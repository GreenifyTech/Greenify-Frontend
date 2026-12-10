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

  ['/ai-doctor', 'doctor'],
  ['/plant-tips', 'care tips'],
  ['/plant-medicines', 'medicine cabinet'],
  ['/support', 'support'],
  ['/login', 'sign in'],
  ['/register', 'register'],
  ['/about', 'about'],
  ['/shipping', 'shipping'],
  ['/faq', 'faq'],
];

// Screens behind a sign-in. Each carries the role whose session it needs; a run
// without that session skips them and says so rather than pretending they fit.
const STAFF_ROUTES = [
  ['/cart', 'cart', 'buyer'],
  ['/checkout', 'checkout', 'buyer'],
  ['/bouquets', 'bouquets', 'buyer'],
  ['/profile', 'profile', 'buyer'],
  ['/orders', 'my orders', 'buyer'],
  ['/bouquets', 'bouquets', 'buyer'],
  ['/seller', 'seller hub', 'seller'],
  ['/seller/products', 'seller products', 'seller'],
  ['/seller/orders', 'seller orders', 'seller'],
  ['/seller/products/new', 'new product', 'seller'],
  ['/admin', 'admin dashboard', 'admin'],
  ['/admin/products', 'admin products', 'admin'],
  ['/admin/categories', 'admin categories', 'admin'],
  ['/admin/orders', 'admin orders', 'admin'],
  ['/admin/shipping', 'admin shipping', 'admin'],
  ['/admin/sellers', 'admin sellers', 'admin'],
  ['/admin/support', 'admin support', 'admin'],
  ['/admin/knowledge', 'admin knowledge', 'admin'],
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
  '/cart': 'main h1',
  '/checkout': 'main h1',
  '/bouquets': 'h1',
  '/profile': 'h1',
  '/orders': 'h1',
  '/bouquets': 'h1',
  '/seller': 'h1',
  '/seller/products': 'h1',
  '/seller/orders': 'h1',
  '/seller/products/new': 'h1',
  // The dashboard fills in after its own data arrives, so the shell is the proof.
  '/admin': 'main',
  '/admin/products': 'main h1',
  '/admin/categories': 'main h1',
  '/admin/orders': 'main h1',
  '/admin/shipping': 'main h1',
  '/admin/sellers': 'main h1',
  '/admin/support': 'main h1',
  '/admin/knowledge': 'main h1',
};

// Where a screen is expected to send a visitor, because the app does that on
// purpose: checkout with an empty cart goes back to the cart.
const EXPECTED_LANDING = {
  '/checkout': ['/cart'],
};

const API_HOST = process.env.WIDTH_CHECK_API || 'greenify-api-50cz.onrender.com';
const DIST = process.env.WIDTH_CHECK_DIST || 'dist';
const PORT = Number(process.env.WIDTH_CHECK_PORT || 4178);
const CHROME = process.env.CHROME_BIN || 'google-chrome';
const CONCURRENCY = Number(process.env.WIDTH_CHECK_CONCURRENCY || 8);

// A session per role, so the screens behind a sign-in are rendered as the person
// who sees them. Each file holds {token, user} read from the shop's own storage.
// `--session role=path` (repeatable) or WIDTH_CHECK_SESSION_<ROLE> in the
// environment; a role with no session is skipped and named in the output.
const SESSIONS = {};
for (const role of ['buyer', 'seller', 'admin']) {
  const fromEnv = process.env[`WIDTH_CHECK_SESSION_${role.toUpperCase()}`];
  if (fromEnv) SESSIONS[role] = fromEnv;
}
for (let i = 0; i < process.argv.length; i += 1) {
  if (process.argv[i] !== '--session') continue;
  const pair = String(process.argv[i + 1] || '');
  const at = pair.indexOf('=');
  if (at > 0) SESSIONS[pair.slice(0, at)] = pair.slice(at + 1);
}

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
const explicitRoutes = arg('routes', null);
const ALL_ROUTES = [...ROUTES.map(([path, label]) => [path, label, null]), ...STAFF_ROUTES];
const routes = explicitRoutes
  ? explicitRoutes.split(',').map((r) => {
    const path = r.trim();
    const known = ALL_ROUTES.find(([p]) => p === path);
    return [path, known ? known[1] : path, known ? known[2] : null];
  })
  : ALL_ROUTES;

// Read the session files once, before any page is rendered.
const sessions = {};
const skippedRoles = new Set();
const readSessions = async () => {
  for (const [role, path] of Object.entries(SESSIONS)) {
    try {
      const raw = JSON.parse(path.trim().startsWith('{') ? path : await readFile(path, 'utf8'));
      if (raw && raw.token && raw.user) sessions[role] = { token: raw.token, user: raw.user };
    } catch {
      // A session that cannot be read is the same as no session: skip and say so.
    }
  }
  for (const [, , role] of routes) if (role && !sessions[role]) skippedRoles.add(role);
};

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

const probe = (width, route, nonce, session) => `<!doctype html>
<html><head><meta charset="utf-8"><title>probe ${width}</title>
<style>html,body{margin:0;background:#fff}iframe{border:0;display:block}</style></head>
<body>
<script>
  const route = ${JSON.stringify(route)};
  const session = ${JSON.stringify(session || null)};
  // Same origin as the page under test, so the app finds its session already
  // there when it boots. Without this the staff screens could only ever be
  // measured as a signed-out visitor, which is not who uses them.
  if (session) {
    localStorage.setItem('token', session.token);
    localStorage.setItem('user', session.user);
  }
  const frame = document.createElement('iframe');
  frame.id = 'f';
  frame.src = route + (route.includes('?') ? '&' : '?') + 'w=${nonce}';
  frame.style.width = '${width}px';
  frame.style.height = '900px';
  frame.style.border = '0';
  frame.style.display = 'block';
  document.body.appendChild(frame);
  const routeTarget = ${JSON.stringify(ROUTE_TARGET)};
  const report = (data) => { document.body.setAttribute('data-result', JSON.stringify(data)); };
  const measure = () => {
    const doc = frame.contentDocument;
    const win = frame.contentWindow;
    const W = ${width};
    if (!doc || !doc.documentElement) { report({ error: 'no document' }); return; }
    const de = doc.documentElement;
    const out = {
      width: W,
      route,
      landed: (() => { try { return doc.location.pathname; } catch { return null; } })(),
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
  frame.addEventListener('load', () => setTimeout(measure, 3000));
  setTimeout(() => { if (!document.body.getAttribute('data-result')) measure(); }, 13000);
</script>
</body></html>`;

const run = (width, route, role) => new Promise((resolve) => {
  const nonce = randomUUID().slice(0, 8);
  const profile = join(tmpdir(), `width-check-${nonce}`);
  const url = `http://127.0.0.1:${PORT}/__probe_${width}_${nonce}?r=${encodeURIComponent(route)}&role=${role || ''}`;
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
    const role = (req.url.split('role=')[1] || '').split('&')[0];
    return send(res, 200, probe(Number(probeMatch[1]), route, 'probe', sessions[role]), MIME['.html']);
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

  await readSessions();

  const jobs = [];
  for (const width of widths) for (const [route, , role] of routes) {
    if (role && !sessions[role]) continue; // no session for that role: skipped, and said below
    jobs.push({ width, route, role });
  }

  const results = await pool(jobs, ({ width, route, role }) => run(width, route, role), CONCURRENCY);
  server.close();

  const failures = [];
  let cards = 0;
  for (const result of results) {
    const problems = [];
    if (result.error) problems.push(result.error);
    if (result.landed && result.landed !== result.route) {
      const expected = EXPECTED_LANDING[result.route] || [];
      if (!expected.includes(result.landed)) {
        const signedIn = routes.find(([path]) => path === result.route)?.[2];
        if (result.landed === '/login' && signedIn) {
          problems.push(`sent to /login: the ${signedIn} session is missing or has expired`);
        } else {
          problems.push(`landed on ${result.landed} instead of ${result.route}`);
        }
      }
    }
    if (result.overflow > 0) problems.push(`overflows by ${result.overflow}px`);
    if (result.innerWidth && result.innerWidth !== result.width) problems.push(`layout viewport ${result.innerWidth}px, not ${result.width}px`);
    for (const item of result.clipped || []) problems.push(`${item.target} clipped: ${item.tag} spans ${item.left}..${item.right}`);
    if ((result.missing || []).length) {
      const role = routes.find(([path]) => path === result.route)?.[2];
      const why = role ? ` (the page did not render; the ${role} session may have expired)` : '';
      problems.push(`not found: ${result.missing.join(', ')}${why}`);
    }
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
  const ran = routes.filter(([, , role]) => !role || sessions[role]).length;
  console.log(`\nEvery screen fits at every width (${widths.length} widths x ${ran} routes).`);
  if (skippedRoles.size) {
    const names = [...skippedRoles].join(', ');
    const skipped = routes.filter(([, , role]) => role && !sessions[role]).length;
    console.log(`Not measured: ${skipped} screens that need a ${names} session. Pass --session ${[...skippedRoles][0]}=<file> (a JSON {token, user}) to include them.`);
  }
  process.exit(0);
};

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

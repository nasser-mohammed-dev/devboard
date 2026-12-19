#!/usr/bin/env node
// ============================================================
// tools/screenshots.mjs — the screenshots shipped with the project
//
// Seeds one demo account, then photographs the real pages at desktop width.
// Nothing is mocked in the page: the same code path a visitor gets, pointed at
// the live DummyJSON and ERP mocks. The stars are clicked on real items, so the
// favorites page shows what the app really keeps, and one member is suspended
// on the real Team page before its picture is taken.
//
//   node tools/screenshots.mjs [outputDir]
// ============================================================
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { existsSync, mkdirSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import puppeteer from 'puppeteer-core';

const ROOT = new URL('../public/', import.meta.url).pathname;
const OUT = process.argv[2] ?? new URL('../screenshots/', import.meta.url).pathname;
const PORT = 5193;
const BASE = `http://127.0.0.1:${PORT}`;
const CHROME = process.env.CHROME ?? '/usr/bin/google-chrome';

const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.png': 'image/png',
};

// Anonymous callback passed to createServer(), inside the module body.
const server = http.createServer(async (req, res) => {
  try {
    const url = decodeURIComponent((req.url ?? '/').split('?')[0]);
    const path = normalize(join(ROOT, url === '/' ? '/index.html' : url));
    const body = await readFile(path);
    res.writeHead(200, { 'content-type': MIME[extname(path)] ?? 'application/octet-stream' });
    res.end(body);
  } catch {
    res.writeHead(404, { 'content-type': 'text/plain' }).end('not found');
  }
});
// Anonymous callback passed to Promise(), inside the module body.
await new Promise((resolve) => server.listen(PORT, '127.0.0.1', resolve));

/**
 * A portrait for the profile page, drawn inline so the set needs no assets
 * Used by: tools/screenshots.mjs:73 (portrait()), tools/screenshots.mjs:74 (portrait())
 */
function portrait(letter, from, to) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs>
    <rect width="480" height="480" fill="url(#g)"/>
    <circle cx="240" cy="190" r="78" fill="rgba(255,255,255,.82)"/>
    <path d="M96 430c0-84 64-140 144-140s144 56 144 140z" fill="rgba(255,255,255,.82)"/>
    <text x="240" y="466" font-family="Inter, sans-serif" font-size="26" font-weight="700"
      fill="rgba(255,255,255,.9)" text-anchor="middle">${letter}</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const now = new Date().toISOString();
const account = {
  id: 'acc_demo',
  name: 'Layla Mansour',
  email: 'layla.mansour@example.com',
  phone: '+20 100 555 0142',
  city: 'Cairo',
  bio: 'Studio manager. Wood, print, and the forms nobody has to explain twice.',
  salt: 'seeded',
  passwordHash: 'seeded',
  images: [
    { id: 'img_seed1', dataUrl: portrait('Layla Mansour', '#1d3557', '#457b9d'), bytes: 900, caption: '', primary: true, addedAt: now },
    { id: 'img_seed2', dataUrl: portrait('Studio', '#3d405b', '#81b29a'), bytes: 900, caption: '', primary: false, addedAt: now },
  ],
  favorites: [],
  createdAt: new Date(Date.now() - 120 * 86400000).toISOString(),
  updatedAt: now,
};

const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-sandbox'] });
if (!existsSync(OUT)) mkdirSync(OUT, { recursive: true });

const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
const problems = [];
// Anonymous callback passed to on(), inside portrait.
page.on('pageerror', (error) => problems.push(`pageerror: ${error.message}`));
// Anonymous callback passed to on(), inside portrait.
page.on('console', (message) => {
  if (message.type() === 'error') problems.push(`console: ${message.text()}`);
});

/**
 * Waits a fixed number of milliseconds before the next step.
 * Used by: tools/screenshots.mjs:120 (wait()), tools/screenshots.mjs:131 (wait()), tools/screenshots.mjs:144 (wait()), tools/screenshots.mjs:154 (wait()), +4 more in docs/CODE-MAP.md
 */
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

await page.goto(`${BASE}/index.html`, { waitUntil: 'domcontentloaded' });
// Anonymous callback passed to evaluate(), inside wait.
await page.evaluate((seeded) => {
  localStorage.clear();
  localStorage.setItem('devboard:accounts', JSON.stringify([seeded]));
  localStorage.setItem('devboard:session', JSON.stringify(seeded.id));
  localStorage.setItem('devboard:theme', 'light');
  localStorage.setItem('devboard:lang', 'en');
  localStorage.setItem('devboard:accent', 'indigo');
}, account);

/**
 * Takes one screenshot of a page, optionally after an action, and saves it under screenshots/.
 * Used by: tools/screenshots.mjs:126 (shot()), tools/screenshots.mjs:135 (shot()), tools/screenshots.mjs:137 (shot()), tools/screenshots.mjs:138 (shot()), +22 more in docs/CODE-MAP.md
 */
async function shot(name, path, { waitFor = '.db-page__title', settle = 1200, fullPage = false, action = null } = {}) {
  await page.goto(`${BASE}/${path}`, { waitUntil: 'networkidle2' });
  // Anonymous catch() handler, inside shot.
  await page.waitForSelector(waitFor, { timeout: 20000 }).catch(() => null);
  if (action) await action();
  await wait(settle);
  await page.screenshot({ path: join(OUT, name), fullPage });
  console.log('shot', name);
}

// Two stars on real items, so the favorites page has both groups
await shot('02-feeds.png', 'feeds.html', {
  waitFor: '.db-item',
  // Anonymous callback inside shot.
  action: async () => {
    await page.click('.db-item [data-star]');
    await wait(4600);
  },
});

await shot('03-feeds-tech.png', 'feeds.html?source=tech', { waitFor: '.db-item', settle: 1400 });

await shot('04-my-feeds.png', 'my-feeds.html', { waitFor: '.db-item' });
await shot('05-lists.png', 'lists.html', { waitFor: '.db-item' });
await shot('06-lists-list-view.png', 'lists.html', {
  waitFor: '.db-item',
  // Anonymous callback inside shot.
  action: async () => {
    await page.click('[data-view-switch] [data-view="list"]');
    await wait(500);
  },
});
await shot('07-list-detail.png', 'list-item.html?id=en_seed_lists_1', { waitFor: '.db-detail__title', fullPage: true });
await shot('08-content.png', 'content.html', { waitFor: '.db-item' });
await shot('09-content-card-view.png', 'content.html', {
  waitFor: '.db-item',
  // Anonymous callback inside shot.
  action: async () => {
    await page.click('[data-view-switch] [data-view="card"]');
    await wait(500);
    await page.click('.db-item [data-star]');
    await wait(4600);
  },
});
await shot('10-content-detail.png', 'content-item.html?id=en_seed_content_1', { waitFor: '.db-detail__title', fullPage: true });
await shot('11-users.png', 'users.html', {
  waitFor: '[data-rows] tr',
  // Anonymous callback inside shot.
  action: async () => {
    await page.click('[data-rows] [data-open]');
    await wait(500);
  },
});

// The team, with one member really suspended, so the block below is real
await shot('12-team.png', 'team.html', {
  waitFor: '.db-team__active tbody tr',
  // Anonymous callback inside shot.
  action: async () => {
    await page.click('.db-team__active tbody tr [data-suspend]');
    await wait(700);
  },
});
await shot('13-team-member.png', 'team-member.html?id=tm_seed2', { waitFor: '.db-detail__title' });
await shot('14-favorites.png', 'favorites.html', { waitFor: '.db-favorites', fullPage: true });
await shot('15-profile.png', 'profile.html', { waitFor: '[data-profile-view]', fullPage: true });
await shot('15-profile-edit.png', 'profile.html', {
  waitFor: '[data-profile-view]', fullPage: true,
  // Anonymous action handler of an element, inside shot.
  action: () => page.click('[data-profile-edit]'),
});

// The dashboard last, so its counters include everything above
await shot('01-dashboard.png', 'index.html', { waitFor: '.db-dash', fullPage: true });

// Settings in both themes, then the same page under two accents
await shot('16-settings-light.png', 'settings.html', { waitFor: '[data-setting="theme"] .db-choice__btn' });
// Anonymous callback passed to evaluate(), inside shot.
await page.evaluate(() => localStorage.setItem('devboard:theme', 'dark'));
await shot('17-settings-dark.png', 'settings.html', { waitFor: '[data-setting="theme"] .db-choice__btn' });
// Anonymous callback passed to evaluate(), inside shot.
await page.evaluate(() => localStorage.setItem('devboard:theme', 'light'));

// Anonymous callback passed to evaluate(), inside shot.
await page.evaluate(() => localStorage.setItem('devboard:accent', 'teal'));
await shot('18-accent-teal.png', 'index.html', { waitFor: '.db-dash', fullPage: true });
// Anonymous callback passed to evaluate(), inside shot.
await page.evaluate(() => {
  localStorage.setItem('devboard:accent', 'rose');
  localStorage.setItem('devboard:theme', 'dark');
});
await shot('19-accent-rose-dark.png', 'feeds.html', { waitFor: '.db-item' });
// Anonymous callback passed to evaluate(), inside shot.
await page.evaluate(() => {
  localStorage.setItem('devboard:accent', 'indigo');
  localStorage.setItem('devboard:theme', 'light');
});

// The developer tools, locked and unlocked
await shot('20-devtools-locked.png', 'devtools.html', { waitFor: '.db-lock' });
await shot('21-devtools-unlocked.png', 'devtools.html', {
  waitFor: '.db-lock',
  // Anonymous callback inside shot.
  action: async () => {
    await page.click('[data-unlock]');
    await wait(600);
  },
  fullPage: true,
});

// The feed in French, to show the second dictionary on real data
// Anonymous callback passed to evaluate(), inside shot.
await page.evaluate(() => localStorage.setItem('devboard:lang', 'fr'));
await shot('22-feeds-french.png', 'feeds.html', { waitFor: '.db-item' });
// Anonymous callback passed to evaluate(), inside shot.
await page.evaluate(() => localStorage.setItem('devboard:lang', 'en'));

// A phone width, and a visitor on a page that needs an account
await page.setViewport({ width: 390, height: 844 });
await shot('23-dashboard-390.png', 'index.html', { waitFor: '.db-dash', fullPage: true });
await page.setViewport({ width: 1440, height: 900 });

// Anonymous callback passed to evaluate(), inside shot.
await page.evaluate(() => localStorage.removeItem('devboard:session'));
await shot('24-gated.png', 'lists.html', { waitFor: '[data-auth-gate]' });
await shot('25-login.png', 'login.html', { waitFor: '#loginForm' });

await browser.close();
server.close();

if (problems.length > 0) {
  console.log('console problems:');
  for (const line of [...new Set(problems)]) console.log(' -', line);
  process.exitCode = 1;
} else {
  console.log('no console errors');
}

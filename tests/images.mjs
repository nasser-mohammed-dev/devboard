#!/usr/bin/env node
// ============================================================
// tests/images.mjs — the pictures of Lists and Content
//
// The bug this file exists for: an entry keeps up to three pictures in
// `images`, but the cards read a single `image`, so every entry showed a
// category icon instead of its picture on Lists, Content, the stars and the
// favorites page, while the detail page showed the picture correctly.
//
// The checks drive the real pages: a fresh account, the seeded samples, a
// real file uploaded through the form, the saved entry after a reload, the
// detail page, the three view modes and the favorites page.
//
//   npm run test:images
// ============================================================
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { writeFileSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { tmpdir } from 'node:os';
import puppeteer from 'puppeteer-core';

const ROOT = new URL('../public/', import.meta.url).pathname;
const PORT = 5194;
const BASE = `http://127.0.0.1:${PORT}`;
const CHROME = process.env.CHROME ?? '/usr/bin/google-chrome';

const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.png': 'image/png',
};

// A 160x100 PNG, written once so the upload check needs no fixture file
const PHOTO = join(tmpdir(), 'devboard-test-photo.png');
writeFileSync(PHOTO, Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAKAAAABkCAIAAACO1KzYAAABAUlEQVR4nO3RAQkAIBDAwC9jMuNbwhQijIMLMNisfQib7wU8ZXCcwXEGxxkcZ3CcwXEGxxkcZ3CcwXEGxxkcZ3CcwXEGxxkcZ3CcwXEGxxkcZ3CcwXEGxxkcZ3CcwXEGxxkcZ3CcwXEGxxkcZ3CcwXEGxxkcZ3CcwXEGxxkcZ3CcwXEGxxkcZ3CcwXEGxxkcZ3CcwXEGxxkcZ3CcwXEGxxkcZ3CcwXEGxxkcZ3CcwXEGxxkcZ3CcwXEGxxkcZ3CcwXEGxxkcZ3CcwXEGxxkcZ3CcwXEGxxkcZ3CcwXEGxxkcZ3CcwXEGxxkcZ3CcwXEGxxkcZ3CcwXEGxxkcZ3CcwXEXBGyYx39YZbIAAAAASUVORK5CYII=',
  'base64'));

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

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
});
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 1000 });

const problems = [];
// Anonymous callback passed to on(), inside the module body.
page.on('console', (message) => { if (message.type() === 'error') problems.push(message.text()); });
// Anonymous callback passed to on(), inside the module body.
page.on('pageerror', (error) => problems.push(error.message));

let passed = 0;
let failed = 0;

/**
 * Records one picture check: its label, whether it passed and an optional detail.
 * Used by: tests/images.mjs:167 (check()), tests/images.mjs:168 (check()), tests/images.mjs:170 (check()), tests/images.mjs:173 (check()), +23 more in docs/CODE-MAP.md
 */
function check(label, ok, detail = '') {
  if (ok) {
    passed += 1;
    console.log(`  ok   ${label}`);
  } else {
    failed += 1;
    console.log(`  FAIL ${label}${detail ? ` — ${detail}` : ''}`);
  }
}

/**
 * Waits a fixed number of milliseconds.
 * Used by: tests/images.mjs:99 (wait()), tests/images.mjs:139 (wait()), tests/images.mjs:154 (wait()), tests/images.mjs:196 (wait()), +5 more in docs/CODE-MAP.md
 */
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Opens one page of the site in the test browser with the feed APIs blocked, then waits.
 * Used by: tests/images.mjs:143 (open()), tests/images.mjs:160 (open()), tests/images.mjs:182 (open()), tests/images.mjs:211 (open()), +7 more in docs/CODE-MAP.md
 */
async function open(file, { waitFor } = {}) {
  await page.goto(`${BASE}/${file}`, { waitUntil: 'networkidle2' });
  if (waitFor) await page.waitForSelector(waitFor, { timeout: 10000 });
  await wait(300);
}

/**
 * Every card: its title, whether it shows a picture, and whether that picture decoded
 * Used by: tests/images.mjs:161 (cards()), tests/images.mjs:183 (cards()), tests/images.mjs:199 (cards()), tests/images.mjs:212 (cards()), +4 more in docs/CODE-MAP.md
 */
const cards = () => page.$$eval('[data-items] .db-item', (nodes) => nodes.map((card) => {
  const img = card.querySelector('img.db-item__img');
  return {
    id: card.dataset.item,
    title: card.querySelector('.db-item__title')?.textContent?.trim() ?? '',
    picture: Boolean(img),
    src: img?.getAttribute('src')?.slice(0, 24) ?? '',
    loaded: img ? img.complete && img.naturalWidth > 0 : false,
    width: img?.naturalWidth ?? 0,
  };
}));

/**
 * The entries as they are stored in localStorage, for comparing what was saved with what is shown.
 * Used by: tests/images.mjs:162 (stored()), tests/images.mjs:206 (stored()), tests/images.mjs:304 (stored())
 */
const stored = () => page.evaluate(() => {
  // Anonymous per-item callback for Object.find(), inside stored.
  const key = Object.keys(localStorage).find((name) => name.startsWith('devboard:entries:'));
  return key ? JSON.parse(localStorage.getItem(key)) : null;
});

/**
 * Drives a real file upload through the picker's file input.
 * Used by: tests/images.mjs:186 (upload()), tests/images.mjs:250 (upload())
 */
async function upload(selector = '.db-media__add') {
  const [chooser] = await Promise.all([
    page.waitForFileChooser({ timeout: 8000 }),
    page.click(selector),
  ]);
  await chooser.accept([PHOTO]);
  await page.waitForSelector('.db-media__slot img', { timeout: 8000 });
  await wait(400);
}

// ---------- a fresh account ----------
await open('register.html', { waitFor: '#registerForm' });
// Anonymous callback passed to $eval(), inside upload.
await page.$eval('#registerForm [name="name"]', (node) => { node.value = ''; });
await page.type('#registerForm [name="name"]', 'Image Check');
await page.type('#registerForm [name="email"]', 'images@example.com');
await page.type('#registerForm [name="password"]', 'cairo2026');
await page.type('#registerForm [name="confirm"]', 'cairo2026');
await Promise.all([
  page.waitForNavigation({ waitUntil: 'networkidle2' }),
  page.click('#registerForm button[type="submit"]'),
]);
await wait(600);

// ---------- 1. the seeded samples show their pictures ----------
console.log('\n# the samples');
for (const [file, surface] of [['lists.html', 'lists'], ['content.html', 'content']]) {
  problems.length = 0;
  await open(file, { waitFor: '[data-items] .db-item' });
  const rows = await cards();
  const data = await stored();
  // Anonymous per-item callback for data[surface].filter(), inside upload.
  const expected = data[surface].filter((entry) => (entry.images ?? []).length > 0).length;
  // Anonymous per-item callback for rows.filter(), inside upload.
  const shown = rows.filter((row) => row.picture).length;
  check(`${surface}: the samples keep their pictures in storage`, expected > 0, `${expected} with a picture`);
  check(`${surface}: every sample with a picture shows it on the card`, shown === expected, `${shown} of ${expected}`);
  // Anonymous per-item callback for rows.filter(), inside upload. Also: per-item callback for rows.every(), inside upload.
  check(`${surface}: every card picture decoded`, rows.filter((row) => row.picture).every((row) => row.loaded),
    // Anonymous per-item callback for rows.filter(), inside upload. Also: per-item callback for rows.map(), inside upload.
    rows.filter((row) => row.picture && !row.loaded).map((row) => row.title).join(', '));
  check(`${surface}: a sample without a picture still shows its icon`,
    // Anonymous per-item callback for rows.filter(), inside upload.
    rows.filter((row) => !row.picture).length === rows.length - shown);
  check(`${surface}: no console error`, problems.length === 0, problems.join(' | ').slice(0, 160));
}

// ---------- 2. create with a picture, on Lists ----------
console.log('\n# a new list entry with a picture');
problems.length = 0;
await open('lists.html', { waitFor: '[data-items] .db-item' });
const before = (await cards()).length;
await page.click('[data-new]');
await page.waitForSelector('[data-entry-form="lists"]');
await upload();
// Anonymous callback passed to $eval(), inside upload.
const preview = await page.$eval('.db-media__slot img', (img) => ({
  src: img.getAttribute('src').slice(0, 22), loaded: img.complete && img.naturalWidth > 0, width: img.naturalWidth,
}));
check('the form previews the chosen picture', preview.loaded && preview.width === 160, JSON.stringify(preview));
check('the preview is the shrunk data URL, not the raw file', preview.src.startsWith('data:image/png') || preview.src.startsWith('data:image/jpeg'), preview.src);

await page.type('[data-entry-form="lists"] [data-field="title"]', 'Entry with a picture');
await page.click('[data-save-entry]');
await wait(700);
check('the form closes after saving', (await page.$('.db-modal')) === null);

let rows = await cards();
// Anonymous per-item callback for rows.find(), inside upload.
const created = rows.find((row) => row.title === 'Entry with a picture');
check('the new card is on the page', Boolean(created));
check('the new card shows its picture', Boolean(created?.picture), JSON.stringify(created));
check('the new card picture decoded', Boolean(created?.loaded), `${created?.width}px wide`);
// Anonymous per-item callback for .lists.find(), inside upload.
check('the entry was stored with one picture', (await stored()).lists.find((entry) => entry.title === 'Entry with a picture')?.images?.length === 1);
check('lists: no console error while creating', problems.length === 0, problems.join(' | ').slice(0, 160));

// ---------- 3. it survives a reload ----------
console.log('\n# after a reload');
await open('lists.html', { waitFor: '[data-items] .db-item' });
rows = await cards();
// Anonymous per-item callback for rows.find(), inside upload.
const reloaded = rows.find((row) => row.title === 'Entry with a picture');
check('the saved picture is still there after a reload', Boolean(reloaded?.picture && reloaded.loaded));
check('the page did not grow a second copy of the entry',
  // Anonymous per-item callback for rows.filter(), inside upload.
  rows.filter((row) => row.title === 'Entry with a picture').length === 1);

// ---------- 4. the detail page and the three view modes ----------
console.log('\n# the detail page and the view modes');
// Anonymous callback passed to $eval(), inside upload.
const href = await page.$eval('[data-items] .db-item__link', (node) => node.getAttribute('href'));
const id = new URLSearchParams(href.split('?')[1]).get('id');
await open(`list-item.html?id=${id}`, { waitFor: '.db-gallery' });
// Anonymous callback passed to $eval(), inside upload.
const gallery = await page.$eval('.db-gallery__main', (img) => ({
  loaded: img.complete && img.naturalWidth > 0, width: img.naturalWidth, height: img.naturalHeight,
}));
check('the detail page shows the picture large', gallery.loaded, JSON.stringify(gallery));
check('the detail page keeps the picture ratio', gallery.width === 160 && gallery.height === 100, JSON.stringify(gallery));

await open('lists.html', { waitFor: '[data-items] .db-item' });
for (const mode of ['card', 'list', 'grid']) {
  await page.click(`[data-view="${mode}"]`);
  await wait(400);
  const modeRows = await cards();
  // Anonymous per-item callback for modeRows.filter(), inside upload. Also: per-item callback for modeRows.filter(), inside upload.
  check(`the ${mode} view shows the pictures`, modeRows.filter((row) => row.picture).length === rows.filter((row) => row.picture).length,
    `${modeRows.filter((row) => row.picture).length} of ${rows.filter((row) => row.picture).length}`);
  // Anonymous per-item callback for modeRows.filter(), inside upload. Also: per-item callback for modeRows.every(), inside upload.
  check(`the ${mode} view decoded them`, modeRows.filter((row) => row.picture).every((row) => row.loaded));
}

// ---------- 5. the same on Content ----------
console.log('\n# a new content entry with a picture');
await open('content.html', { waitFor: '[data-items] .db-item' });
await page.click('[data-new]');
await page.waitForSelector('[data-entry-form="content"]');
await upload();
await page.type('[data-entry-form="content"] [data-field="title"]', 'Article with a picture');
await page.click('[data-save-entry]');
await wait(700);
// Anonymous per-item callback for the list.find(), inside upload.
const contentRow = (await cards()).find((row) => row.title === 'Article with a picture');
check('content: the new card shows its picture', Boolean(contentRow?.picture && contentRow.loaded), JSON.stringify(contentRow));
await open('content.html', { waitFor: '[data-items] .db-item' });
check('content: the picture survives a reload',
  // Anonymous per-item callback for the list.find(), inside upload.
  (await cards()).find((row) => row.title === 'Article with a picture')?.loaded === true);

// ---------- 6. the star and the favorites page ----------
console.log('\n# the star keeps the picture');
await open('lists.html', { waitFor: '[data-items] .db-item' });
// Anonymous callback passed to $eval(), inside upload.
const starCard = await page.$eval('[data-items] .db-item', (card) => card.dataset.item);
// Anonymous callback passed to $eval(), inside upload.
await page.$eval(`[data-items] .db-item[data-item="${starCard}"] [data-star]`, (node) => node.click());
await wait(500);
// Anonymous callback passed to evaluate(), inside upload.
const starred = await page.evaluate((starId) => {
  const key = JSON.parse(localStorage.getItem('devboard:session'));
  // Anonymous per-item callback for JSON.find(), inside upload.
  const account = JSON.parse(localStorage.getItem('devboard:accounts')).find((row) => row.id === key);
  // Anonymous per-item callback for account.favorites.find(), inside upload.
  return account.favorites.find((row) => row.id === starId) ?? null;
}, starCard);
check('the star stored the entry picture', Boolean(starred?.image), starred ? `image ${starred.image.slice(0, 20)}` : 'no star');

await open('favorites.html', { waitFor: '.db-favorites' });
// Anonymous callback passed to $eval(), inside upload.
const favoritePicture = await page.$eval('.db-favorites .db-list__row img.db-favorites__img', (img) => ({
  loaded: img.complete && img.naturalWidth > 0, src: img.getAttribute('src').slice(0, 22),
// Anonymous catch() handler, inside upload.
})).catch(() => null);
check('the favorites row shows the picture', Boolean(favoritePicture?.loaded), JSON.stringify(favoritePicture));

// ---------- 7. a picture removed in the form is gone from the card ----------
console.log('\n# removing a picture');
await open('lists.html', { waitFor: '[data-items] .db-item' });
// Anonymous callback passed to $eval(), inside upload.
await page.$eval('[data-items] .db-item[data-item="' + starCard + '"] [data-edit]', (node) => node.click());
await page.waitForSelector('[data-entry-form="lists"]');
check('the form opens with the saved picture in its slots', (await page.$$('.db-media__slot img')).length === 1);
await page.click('.db-media__remove');
await wait(300);
check('the slot is emptied', (await page.$$('.db-media__slot img')).length === 0);
await page.click('[data-save-entry]');
await wait(700);
// Anonymous per-item callback for the list.find(), inside upload.
const afterRemove = (await cards()).find((row) => row.id === starCard);
check('the card falls back to the icon when the picture is removed', afterRemove && !afterRemove.picture);
// Anonymous per-item callback for .lists.find(), inside upload.
check('storage holds no picture for it', (await stored()).lists.find((entry) => entry.id === starCard)?.images?.length === 0);

console.log(`\n${passed} passed, ${failed} failed`);
await browser.close();
server.close();
process.exit(failed === 0 ? 0 : 1);

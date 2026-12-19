import http from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import puppeteer from "puppeteer-core";

const ROOT = new URL("../public/", import.meta.url).pathname;
const PORT = 5190;
const BASE = `http://127.0.0.1:${PORT}`;
const CHROME = process.env.CHROME ?? "/usr/bin/google-chrome";

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".png": "image/png",
};

const ACCOUNT_PAGES = [
  ["my-feeds.html", "[data-auth-gate]"],
  ["lists.html", "[data-auth-gate]"],
  ["content.html", "[data-auth-gate]"],
  ["list-item.html?id=1", "[data-auth-gate]"],
  ["content-item.html?id=1", "[data-auth-gate]"],
  ["team.html", "[data-auth-gate]"],
  ["team-member.html?id=1", "[data-auth-gate]"],
  ["favorites.html", "[data-auth-gate]"],
  ["profile.html", "[data-auth-gate]"],
  ["devtools.html", "[data-auth-gate]"],
];

const OPEN_PAGES = [
  ["index.html", ".db-dash"],
  ["feeds.html", "[data-items]"],
  ["users.html", "[data-rows] tr"],
  ["settings.html", '[data-setting="theme"] .db-choice__btn'],
  ["login.html", "#loginForm"],
  ["register.html", "#registerForm"],
];

let passed = 0;
let failed = 0;

function check(name, ok, detail = "") {
  if (ok) {
    passed += 1;
    console.log(`  ok   ${name}`);
  } else {
    failed += 1;
    console.log(`  FAIL ${name}${detail ? ` — ${detail}` : ""}`);
  }
}

const server = http.createServer(async (req, res) => {
  try {
    const url = decodeURIComponent((req.url ?? "/").split("?")[0]);
    const path = normalize(join(ROOT, url === "/" ? "/index.html" : url));
    const body = await readFile(path);
    res.writeHead(200, {
      "content-type": MIME[extname(path)] ?? "application/octet-stream",
    });
    res.end(body);
  } catch {
    res.writeHead(404, { "content-type": "text/plain" }).end("not found");
  }
});
await new Promise((resolve) => server.listen(PORT, "127.0.0.1", resolve));

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: "new",
  args: ["--no-sandbox"],
});
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900 });

const problems = [];
page.on("pageerror", (error) => problems.push(`pageerror: ${error.message}`));
page.on("console", (message) => {
  if (message.type() === "error") problems.push(`console: ${message.text()}`);
});

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function open(path, { settle = 400, waitFor = null } = {}) {
  await page.goto(`${BASE}/${path}`, { waitUntil: "networkidle2" });
  if (waitFor)
    await page.waitForSelector(waitFor, { timeout: 20000 }).catch(() => null);
  await wait(settle);
}

const count = (selector) =>
  page.$$eval(selector, (nodes) => nodes.length).catch(() => 0);
const text = (selector) =>
  page.$eval(selector, (node) => node.textContent.trim()).catch(() => "");
const attr = (selector, name) =>
  page
    .$eval(selector, (node, key) => node.getAttribute(key), name)
    .catch(() => null);
const storage = (key) =>
  page.evaluate((name) => localStorage.getItem(name), key);

async function click(selector) {
  await page.click(selector).catch(() => null);
  await wait(350);
}

async function clickAndWait(selector) {
  await Promise.all([
    page.waitForNavigation({ waitUntil: "networkidle2" }).catch(() => null),
    page.click(selector).catch(() => null),
  ]);
  await wait(500);
}

async function type(selector, value) {
  await page.$eval(selector, (node) => {
    node.value = "";
  });
  await page.type(selector, value, { delay: 4 });
}

// ---------- 1. every page loads, signed out ----------
console.log("\n# pages, signed out");
for (const [path, selector] of OPEN_PAGES) {
  problems.length = 0;
  await open(path, { waitFor: selector });
  check(`${path} loads`, (await count(selector)) > 0, "marker missing");
  check(
    `${path} has no console error`,
    problems.length === 0,
    problems.join(" | ").slice(0, 200),
  );
}
for (const [path, selector] of ACCOUNT_PAGES) {
  problems.length = 0;
  await open(path, { waitFor: selector });
  check(`${path} shows the gate`, (await count(selector)) > 0);
  check(
    `${path} has no console error`,
    problems.length === 0,
    problems.join(" | ").slice(0, 200),
  );
}

// ---------- 2. register, sign out, sign in ----------
console.log("\n# the account");
await page.evaluate(() => localStorage.clear());
await open("register.html", { waitFor: "#registerForm" });
await type('#registerForm [name="name"]', "Layla Mansour");
await type('#registerForm [name="email"]', "layla.mansour@example.com");
await type('#registerForm [name="password"]', "cairo2026");
await type('#registerForm [name="confirm"]', "cairo2026");
await Promise.all([
  page.waitForNavigation({ waitUntil: "networkidle2" }),
  click('#registerForm button[type="submit"]'),
]);
await wait(700);
check("register lands signed in", (await storage("devboard:session")) !== null);
check(
  "the dashboard greets the account",
  (await text(".db-chip__name")) === "Layla Mansour",
);

await open("index.html", { waitFor: ".db-dash" });
await click("[data-account-toggle]");
await click('[data-account-action="signout"]');
await wait(700);
check(
  "sign out clears the session",
  (await storage("devboard:session")) === null,
);

await open("login.html", { waitFor: "#loginForm" });
await type('#loginForm [name="email"]', "layla.mansour@example.com");
await type('#loginForm [name="password"]', "cairo2026");
await Promise.all([
  page.waitForNavigation({ waitUntil: "networkidle2" }),
  click('#loginForm button[type="submit"]'),
]);
await wait(700);
check("sign in works again", (await storage("devboard:session")) !== null);

// ---------- 3. the six feed sources ----------
console.log("\n# feeds, six sources");
const SOURCES = ["users", "products", "projects", "tasks", "tech", "events"];
await open("feeds.html", { waitFor: ".db-item" });
check("feeds has six tabs", (await count("[data-source]")) === 6);
for (const source of SOURCES) {
  await click(`[data-source="${source}"]`);
  await wait(1300);
  const items = await count(".db-item");
  const note = await text("[data-source-note]");
  check(`feeds: ${source} loads items`, items > 0, `${items} items`);
  check(`feeds: ${source} says where it comes from`, note.length > 20);
}
check(
  "feeds has no add, edit or delete",
  (await count("[data-new], [data-edit], [data-delete]")) === 0,
);
check(
  "every feed item carries a star",
  (await count(".db-item [data-star]")) === (await count(".db-item")),
);

// ---------- 4. lists: create, edit, reload ----------
console.log("\n# lists");
await open("lists.html", { waitFor: ".db-item" });
const listsBefore = await count(".db-item");
await click("[data-new]");
await page.waitForSelector('[data-entry-form="lists"]');
await page.select(
  '[data-entry-form="lists"] [data-field="category"]',
  "service",
);
await type(
  '[data-entry-form="lists"] [data-field="title"]',
  "Studio photography, half day",
);
await type('[data-entry-form="lists"] [data-field="price"]', "180");
await type(
  '[data-entry-form="lists"] [data-field="description"]',
  "Three hours on location, edited files in a week.",
);
await click("[data-save-entry]");
await wait(600);
check(
  "lists: an entry was created",
  (await count(".db-item")) === listsBefore + 1,
);
check(
  "lists: the new entry shows its title",
  (await text(".db-item__title")).includes("Studio photography"),
);

await click(".db-item [data-edit]");
await page.waitForSelector('[data-entry-form="lists"]');
await type(
  '[data-entry-form="lists"] [data-field="title"]',
  "Studio photography, full day",
);
await click("[data-save-entry]");
await wait(600);
check(
  "lists: the entry was edited",
  (await text(".db-item__title")).includes("full day"),
);

await open("lists.html", { waitFor: ".db-item" });
check(
  "lists: the entry survives a reload",
  (await text(".db-item__title")).includes("full day"),
);

const detailHref = await attr(".db-item__link", "href");
await open(detailHref ?? "lists.html", { waitFor: ".db-detail__title" });
check(
  "lists: the detail page opens by id",
  (await text(".db-detail__title")).length > 3,
);
check(
  "lists: the detail page shows the price",
  (await text(".db-detail__price")).includes("180"),
);

// ---------- 5. content: create, reload ----------
console.log("\n# content");
await open("content.html", { waitFor: ".db-item" });
const contentBefore = await count(".db-item");
await click("[data-new]");
await page.waitForSelector('[data-entry-form="content"]');
await page.select('[data-entry-form="content"] [data-field="category"]', "job");
await type(
  '[data-entry-form="content"] [data-field="title"]',
  "Hiring a workshop assistant",
);
await type(
  '[data-entry-form="content"] [data-field="description"]',
  "Two days a week, finishing and packing.",
);
await type(
  '[data-entry-form="content"] [data-field="extra1"]',
  "https://example.com/jobs",
);
await click("[data-save-entry]");
await wait(600);
check(
  "content: an entry was created",
  (await count(".db-item")) === contentBefore + 1,
);
await open("content.html", { waitFor: ".db-item" });
check(
  "content: the entry survives a reload",
  (await text(".db-item__title")).includes("Hiring a workshop"),
);

// ---------- 6. the three view modes ----------
console.log("\n# view modes");
for (const mode of ["card", "list", "grid"]) {
  await click(`[data-view-switch] [data-view="${mode}"]`);
  const cls = await attr("[data-items]", "class");
  check(
    `lists: the ${mode} mode is applied`,
    String(cls).includes(`db-items--${mode}`),
    String(cls),
  );
}
await open("feeds.html", { waitFor: ".db-item" });
await click('[data-view-switch] [data-view="list"]');
check(
  "feeds: its own view mode is kept apart",
  String(await attr("[data-items]", "class")).includes("db-items--list"),
);
await open("lists.html", { waitFor: ".db-item" });
check(
  "lists: switching the feeds did not change this page",
  String(await attr("[data-items]", "class")).includes("db-items--grid"),
);

// ---------- 7. team: add and suspend ----------
console.log("\n# team");
await open("team.html", { waitFor: ".db-table tbody tr" });
const teamBefore = await count(".db-team__active tbody tr");
await click("[data-new]");
await page.waitForSelector("[data-team-form]");
await type('[data-team-form] [data-field="name"]', "Nadia Kamal");
await type('[data-team-form] [data-field="role"]', "Print assistant");
await type('[data-team-form] [data-field="department"]', "Production");
await type('[data-team-form] [data-field="email"]', "nadia.kamal@example.com");
await click("[data-save-member]");
await wait(600);
check(
  "team: a member was added",
  (await count(".db-team__active tbody tr")) === teamBefore + 1,
);

const activeBefore = await count(".db-team__active tbody tr");
await click(".db-team__active tbody tr [data-suspend]");
await wait(500);
check(
  "team: suspending takes the member out of the active list",
  (await count(".db-team__active tbody tr")) === activeBefore - 1,
);
check(
  "team: the suspended block appears",
  (await count(".db-team__section")) === 1,
);
check(
  "team: the suspended row is marked",
  (await text(".db-team__section .db-badge")) === "Suspended",
);
check(
  "team: the record is kept",
  (await count(".db-team__section tbody tr")) >= 1,
);

// ---------- 8. favorites across both surfaces ----------
console.log("\n# favorites");
await open("feeds.html", { waitFor: ".db-item" });
await click(".db-item [data-star]");
await wait(500);
await open("lists.html", { waitFor: ".db-item" });
await click(".db-item [data-star]");
await wait(500);
await open("favorites.html", { waitFor: ".db-favorites" });
check(
  "favorites: a feed star and an entry star are both listed",
  (await count(".db-favorites .db-list__row")) >= 2,
);
check(
  "favorites: they are grouped by surface",
  (await count(".db-favorites .db-card")) >= 2,
);
const favBefore = await count(".db-list__row");
await click(".db-list__row [data-remove]");
await wait(400);
check(
  "favorites: removing a star works",
  (await count(".db-list__row")) === favBefore - 1,
);

// ---------- 9. the developer tools ----------
console.log("\n# developer tools");
await open("devtools.html", { waitFor: ".db-lock" });
check("devtools: the panel starts locked", (await count(".db-lock")) === 1);
check(
  "devtools: the styleguide is not in the page yet",
  (await count(".db-sg")) === 0,
);
check(
  "devtools: the honest note is shown",
  (await text(".db-lock__warning")).length > 40,
);
await click("[data-unlock]");
await wait(500);
check("devtools: unlocking shows the styleguide", (await count(".db-sg")) > 3);
check(
  "devtools: the storage list is shown",
  (await count(".db-storage__row")) > 0,
);
await open("devtools.html", { waitFor: ".db-sg" });
check("devtools: the unlock lasts for the tab", (await count(".db-sg")) > 0);
await click("[data-lock]");
check("devtools: locking again hides it", (await count(".db-sg")) === 0);

// ---------- 10. settings: where the tools and the sign-out live ----------
console.log("\n# settings, placement");
await open("settings.html", {
  waitFor: '[data-setting="theme"] .db-choice__btn',
});
check(
  "settings: a developer tools row links to devtools.html",
  (await attr("[data-devtools-link]", "href")) === "devtools.html",
);
check(
  "settings: the sign-out row is the last row of the page",
  (await page
    .$eval(".db-settings__end [data-setting]", (node) => node.dataset.setting)
    .catch(() => "")) === "signout",
);
const navLabel = await page
  .$eval('.db-nav__link[href="devtools.html"]', (node) =>
    node.textContent.trim(),
  )
  .catch(() => "");
check(
  "settings: the sidebar keeps the styleguide entry only",
  navLabel.includes("Styleguide"),
  navLabel,
);
check(
  "settings: no separate developer tools entry in the sidebar",
  (await page.$$eval(
    ".db-nav__link",
    (nodes) =>
      nodes.filter((node) => node.textContent.includes("Developer tools"))
        .length,
  )) === 0,
);

// ---------- 11. language, theme, accent, rows ----------
console.log("\n# preferences");
await clickAndWait('[data-lang-pick="fr"]');
check(
  "settings: French is applied",
  (await text(".db-page__title")) === "Réglages",
);
await open("feeds.html", { waitFor: ".db-sources__btn" });
check(
  "feeds: the tabs are translated",
  (await text('[data-source="products"]')).includes("Produits"),
);
await open("settings.html", {
  waitFor: '[data-setting="theme"] .db-choice__btn',
});
await clickAndWait('[data-lang-pick="en"]');
check(
  "settings: back to English",
  (await text(".db-page__title")) === "Settings",
);

await click('[data-theme-pick="dark"]');
check(
  "settings: dark theme is applied",
  (await attr("html", "data-theme")) === "dark",
);
await click('[data-theme-pick="light"]');
check(
  "settings: light theme is applied",
  (await attr("html", "data-theme")) === "light",
);

await click('[data-accent-pick="teal"]');
check(
  "settings: the teal accent is applied",
  (await attr("html", "data-accent")) === "teal",
);
await click('[data-accent-pick="indigo"]');

await click('[data-rows-pick="25"]');
await open("feeds.html", { waitFor: ".db-item" });
check(
  "settings: 25 rows per page",
  (await count(".db-item")) === 25,
  `${await count(".db-item")} items`,
);
await open("settings.html", { waitFor: '[data-rows-pick="10"]' });
await click('[data-rows-pick="10"]');

// ---------- 12. the sign-out row ends the session ----------
console.log("\n# sign out from settings");
await clickAndWait("[data-signout-row]");
await wait(600);
check(
  "settings: signing out clears the session",
  (await storage("devboard:session")) === null,
);
check(
  "settings: signing out lands on the login form",
  (await count("#loginForm")) === 1,
);
check(
  "settings: the entries are still stored after signing out",
  (await page.evaluate(() =>
    Object.keys(localStorage).some((key) =>
      key.startsWith("devboard:entries:"),
    ),
  )) === true,
);

// ---------- 13. the console stayed clean ----------
console.log("\n# the console");
check(
  "no console error during the whole run",
  problems.length === 0,
  problems.slice(0, 3).join(" | "),
);

await browser.close();
server.close();

console.log(`\n${passed} passed, ${failed} failed`);
if (failed > 0) process.exitCode = 1;

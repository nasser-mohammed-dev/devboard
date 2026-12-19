import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { runInNewContext } from "node:vm";

const ROOT = new URL("..", import.meta.url).pathname;

function loadDict(lang) {
  const sandbox = { window: {} };
  runInNewContext(
    readFileSync(join(ROOT, `public/js/i18n/${lang}.js`), "utf8"),
    sandbox,
  );
  return sandbox.window.DB[lang];
}

const en = loadDict("en");
const fr = loadDict("fr");

function walk(dir, files = []) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walk(full, files);
    else if (
      /\.(js|html)$/.test(entry) &&
      !full.includes("/i18n/") &&
      !full.includes("/vendor/")
    )
      files.push(full);
  }
  return files;
}

const used = new Set();
for (const file of walk(join(ROOT, "public"))) {
  const text = readFileSync(file, "utf8");
  for (const match of text.matchAll(/\bt\(\s*'([\w.-]+)'/g)) used.add(match[1]);
  for (const match of text.matchAll(
    /data-i18n(?:-placeholder|-aria-label)?="([\w.-]+)"/g,
  ))
    used.add(match[1]);
}

const KINDS = [
  "product",
  "service",
  "project",
  "ad",
  "freelance",
  "digital",
  "post",
  "article",
  "job",
  "announcement",
  "opportunity",
  "event",
  "news",
  "note",
  "link",
  "update",
  "idea",
];
const COLLECTIONS = ["lists", "content", "mine"];
const dynamic = [
  /^nav\.[\w.]+$/,
  /^accent\.(indigo|teal|amber|rose|blue)$/,
  /^view\.(grid|card|list|label)$/,
  /^(lists|content|mine)\.kind\.(\w+)$/,
  /^(lists|content|mine)\.(title|subtitle|new|count|empty|emptyHint)$/,
  /^form\.(newTitle|editTitle)\.(lists|content|mine)$/,
  /^feeds\.tab\.(users|products|projects|tasks|tech|events)$/,
  /^users\.section\.(users|projects|tasks)$/,
  /^favorites\.(feeds|mine)$/,
  /^team\.status(Active|Suspended)$/,
  /^common\.(star|unstar|page|prev|next|all|actions|save|cancel|close)$/,
  /^errors\.(offline|notFound|generic|server|signIn)$/,
  /^login\.error\.(name|email|password|confirm|taken|noAccount)$/,
  /^profile\.error\.limit$/,
  /^toast\.\w+$/,
];

const problems = [];
for (const key of Object.keys(fr))
  if (!(key in en)) problems.push(`fr has an extra key: ${key}`);
for (const key of Object.keys(en))
  if (!(key in fr)) problems.push(`missing in fr: ${key}`);

for (const key of used) {
  if (!(key in en)) problems.push(`used but not defined: ${key}`);
}

const unresolved = [...used].filter(
  (key) => !(key in en) && !dynamic.some((re) => re.test(key)),
);
const unused = Object.keys(en).filter(
  (key) => !used.has(key) && !dynamic.some((re) => re.test(key)),
);

console.log(`keys: en ${Object.keys(en).length}, fr ${Object.keys(fr).length}`);
console.log(`keys read from the code: ${used.size}`);
console.log(
  `keys only chosen at runtime: ${Object.keys(en).length - used.size - unused.length}`,
);
if (unused.length > 0)
  console.log(
    `not read anywhere (kept for the styleguide or a runtime list): ${unused.join(", ")}`,
  );
for (const key of unresolved) problems.push(`used but not defined: ${key}`);

if (problems.length > 0) {
  for (const problem of [...new Set(problems)]) console.log(`  ${problem}`);
  process.exitCode = 1;
} else {
  console.log("i18n coverage: OK");
}

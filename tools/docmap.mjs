// ============================================================
// tools/docmap.mjs - the code map, and the links in the doc comments
//
// Every function in this project carries a doc comment:
//
//   /**
//    * What the function is for, in one or two sentences.
//    * Used by: public/js/pages/lists.js:63 (ListsPage.mount)
//    */
//
// The first line is written by hand. The "Used by" line is generated from the
// code by this script, because line numbers rot the moment someone edits a file.
//
//   node tools/docmap.mjs            verify every "Used by" link and the map
//   node tools/docmap.mjs --write    rewrite the links and docs/CODE-MAP.md
//   node tools/docmap.mjs --dump     print what the scanner found (debugging)
//
// No dependencies. The scanner is a tokenizer plus the handful of declaration
// shapes this project uses: classes, class methods and fields, object literal
// methods, function declarations, arrow consts, and Python defs in build_pages.py.
// ============================================================
import { readFileSync, writeFileSync, readdirSync, lstatSync, existsSync } from 'node:fs';
import { join, dirname, relative, extname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
/**
 * A path relative to the project root, with forward slashes, which is how every link in this project is
 * written.
 * Used by: tools/docmap.mjs:462 (rel (passed as a value))
 */
const rel = (p) => relative(ROOT, p).split('\\').join('/');
const SKIP_DIRS = new Set(['node_modules', '.git', '.cache']);

// ---------- tokenizer ----------
// a / after any of these starts a regex literal rather than a division
const REGEX_AFTER = new Set([
  '(', ',', '=', ':', '[', '!', '&', '|', '?', '{', '}', ';', '=>', '&&', '||', '??', '+=', '-=',
  '*=', '/=', '%=', '==', '===', '!=', '!==', '<=', '>=', '<', '>', '+', '-', '*', '%', '~', '^',
  'return', 'typeof', 'case', 'in', 'of', 'new', 'delete', 'void', 'throw',
]);

/**
 * Whether a / at this point starts a regex literal rather than a division, judged from the previous token.
 * Used by: tools/docmap.mjs:106 (regexExpected())
 */
function regexExpected(toks) {
  for (let k = toks.length - 1; k >= 0; k--) {
    const t = toks[k];
    if (t.type === 'comment') continue;
    if (t.type === 'id' || t.type === 'punct') return REGEX_AFTER.has(t.value);
    return false;
  }
  return true;
}

const OPS = ['...', '===', '!==', '**=', '<<=', '>>=', '>>>', '&&=', '||=', '??=', '=>', '==', '!=', '<=', '>=', '&&', '||', '??', '?.', '++', '--', '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=', '<<', '>>', '**'];

/**
 * Splits one JavaScript file into tokens, skipping strings, template literals, comments and regex literals so
 * a brace inside them never counts.
 * Used by: tools/docmap.mjs:199 (tokenize())
 */
function tokenize(src) {
  const toks = [];
  let i = 0, line = 1;
  /**
   * Appends one token to the list the tokenizer is building.
   * Used by: tools/docmap.mjs:79 (push()), tools/docmap.mjs:85 (push()), tools/docmap.mjs:92 (push()), tools/docmap.mjs:104 (push()), +7 more in docs/CODE-MAP.md
   */
  const push = (type, value, ln) => toks.push({ type, value, line: ln });
  while (i < src.length) {
    const c = src[i];
    if (c === '\n') { line++; i++; continue; }
    if (c === ' ' || c === '\t' || c === '\r') { i++; continue; }
    if (c === '/' && src[i + 1] === '/') {
      const end = src.indexOf('\n', i);
      const stop = end === -1 ? src.length : end;
      push('comment', src.slice(i, stop), line); i = stop; continue;
    }
    if (c === '/' && src[i + 1] === '*') {
      const end = src.indexOf('*/', i + 2);
      const stop = end === -1 ? src.length : end + 2;
      const text = src.slice(i, stop);
      push('comment', text, line);
      line += (text.match(/\n/g) || []).length;
      i = stop; continue;
    }
    if (c === '"' || c === "'") {
      let j = i + 1;
      while (j < src.length && src[j] !== c) { if (src[j] === '\\') j++; if (src[j] === '\n') line++; j++; }
      push('str', src.slice(i, j + 1), line); i = j + 1; continue;
    }
    if (c === '`') {
      let j = i + 1, depth = 0;
      while (j < src.length) {
        if (src[j] === '\\') { j += 2; continue; }
        if (src[j] === '\n') line++;
        if (src[j] === '$' && src[j + 1] === '{') { depth++; j += 2; continue; }
        if (src[j] === '}' && depth > 0) { depth--; j++; continue; }
        if (src[j] === '`' && depth === 0) break;
        j++;
      }
      push('tpl', src.slice(i, j + 1), line); i = j + 1; continue;
    }
    if (c === '/' && regexExpected(toks)) {
      let j = i + 1, inClass = false;
      while (j < src.length) {
        const d = src[j];
        if (d === '\\') { j += 2; continue; }
        if (d === '[') inClass = true;
        else if (d === ']') inClass = false;
        else if (d === '/' && !inClass) break;
        else if (d === '\n') break;
        j++;
      }
      if (src[j] === '\n') { push('regex', src.slice(i, j), line); i = j; continue; }
      j++;
      while (j < src.length && /[a-z]/i.test(src[j])) j++;
      push('regex', src.slice(i, j), line); i = j; continue;
    }
    if (c === '#' && /[A-Za-z_$]/.test(src[i + 1] ?? '')) {
      let j = i + 2;
      while (j < src.length && /[A-Za-z0-9_$]/.test(src[j])) j++;
      push('id', src.slice(i, j), line); i = j; continue;
    }
    if (/[A-Za-z_$]/.test(c)) {
      let j = i + 1;
      while (j < src.length && /[A-Za-z0-9_$]/.test(src[j])) j++;
      push('id', src.slice(i, j), line); i = j; continue;
    }
    if (/[0-9]/.test(c)) {
      let j = i + 1;
      while (j < src.length && /[0-9a-fx._eE]/.test(src[j])) j++;
      push('num', src.slice(i, j), line); i = j; continue;
    }
    // multi-character operators, so => does not arrive as = then >
    // Anonymous per-item callback for OPS.find(), inside push.
    const op = OPS.find((candidate) => src.startsWith(candidate, i));
    if (op) { push('punct', op, line); i += op.length; continue; }
    push('punct', c, line); i++;
  }
  return toks;
}

/**
 * The index just past the bracket that closes the one at i.
 * Used by: tools/docmap.mjs:174 (skipBalanced()), tools/docmap.mjs:286 (skipBalanced()), tools/docmap.mjs:309 (skipBalanced()), tools/docmap.mjs:330 (skipBalanced()), +4 more in docs/CODE-MAP.md
 */
function skipBalanced(toks, i) {
  const open = toks[i].value;
  const close = open === '(' ? ')' : open === '[' ? ']' : '}';
  let depth = 0;
  for (let k = i; k < toks.length; k++) {
    const t = toks[k];
    if (t.type !== 'punct') continue;
    if (t.value === open) depth++;
    else if (t.value === close) { depth--; if (depth === 0) return k + 1; }
  }
  return toks.length;
}

const MODIFIERS = new Set(['static', 'async', 'get', 'set']);
const KEYWORDS = new Set(['if', 'for', 'while', 'switch', 'catch', 'return', 'function', 'else', 'do', 'try', 'new', 'typeof', 'class', 'await', 'yield', 'delete', 'void', 'in', 'of', 'instanceof', 'case', 'throw', 'with', 'var', 'let', 'const', 'extends', 'super', 'this']);

/**
 * The parameter list of a function, flattened to text for the map.
 * Used by: tools/docmap.mjs:294 (readParams()), tools/docmap.mjs:339 (readParams()), tools/docmap.mjs:376 (readParams()), tools/docmap.mjs:397 (readParams())
 */
function readParams(toks, nameTok) {
  const idx = toks.indexOf(nameTok);
  const open = toks[idx + 1];
  if (!open || open.value !== '(') return '';
  const after = skipBalanced(toks, idx + 1);
  const out = [];
  let depth = 0;
  for (let k = idx + 2; k < after - 1; k++) {
    const t = toks[k];
    if (t.type === 'punct' && t.value === '(') depth++;
    if (t.type === 'punct' && t.value === ')') depth--;
    if (depth === 0 && t.type === 'punct' && t.value === ',') { out.push(','); continue; }
    out.push(t.value);
  }
  return out.join('');
}

// ---------- scanning ----------
const CLASS_DECL_PREV = new Set(['(', '=', '{', '}', ';', ',', 'return', 'default', 'export', 'extends', 'of', 'in', '=>']);

/**
 * Finds every class, method, function and arrow const in one JavaScript file, with the line its doc comment
 * belongs above.
 * Used by: tools/docmap.mjs:473 (scanJs())
 */
function scanJs(src) {
  // comments carry no structure: drop them so the token before a declaration
  // is real code, not the doc block above it
  // Anonymous per-item callback for the list.filter(), inside scanJs.
  const toks = tokenize(src).filter((t) => t.type !== 'comment');
  const functions = [];
  const classes = [];
  const thisCalls = [];
  const braceStack = [];
  let depth = 0;

  /**
   * The class whose body the current token sits in, if any.
   * Used by: tools/docmap.mjs:273 (classAt()), tools/docmap.mjs:321 (classAt())
   */
  const classAt = (i) => {
    for (let k = braceStack.length - 1; k >= 0; k--) {
      if (braceStack[k].kind === 'class' && depth >= braceStack[k].bodyDepth) return braceStack[k];
    }
    return null;
  };
  /**
   * The nearest named object or block, used to name an object literal's methods.
   * Used by: not called anywhere in this project
   */
  const labelAt = (i) => {
    for (let k = braceStack.length - 1; k >= 0; k--) if (braceStack[k].label) return braceStack[k];
    return null;
  };

  for (let i = 0; i < toks.length; i++) {
    const t = toks[i];
    if (t.type === 'punct' && t.value === '{') {
      // label this object/block
      let label = null;
      const prev = toks[i - 1];
      const prev2 = toks[i - 2];
      if (prev && prev.value === '=' && prev2 && prev2.type === 'id') label = prev2.value;
      if (prev && prev.value === ':' && prev2 && prev2.type === 'id') label = prev2.value;
      if (prev && prev.value === ',' && prev2 && prev2.value === 'DB') label = 'DB';
      depth++;
      braceStack.push({ bodyDepth: depth, kind: 'block', label });
      continue;
    }
    if (t.type === 'punct' && t.value === '}') {
      depth--;
      while (braceStack.length && braceStack[braceStack.length - 1].bodyDepth > depth) braceStack.pop();
      continue;
    }
    if (t.type !== 'id') continue;

    // ---- class declaration ----
    if (t.value === 'class') {
      const prev = toks[i - 1];
      const prevOk = !prev || (prev.type === 'punct' && CLASS_DECL_PREV.has(prev.value)) || (prev.type === 'id' && (prev.value === 'return' || prev.value === 'export' || prev.value === 'default'));
      const next = toks[i + 1];
      const nextOk = next && ((next.type === 'id' && next.value !== 'extends') || next.value === '{' || next.value === 'extends');
      if (!prevOk || !nextOk) continue;
      let k = i + 1, name = null, parent = null;
      if (toks[k] && toks[k].type === 'id' && toks[k].value !== 'extends') { name = toks[k].value; k++; }
      if (toks[k] && toks[k].value === 'extends') {
        k++;
        // DB.BasePage -> BasePage: the class that is actually extended
        while (toks[k] && (toks[k].type === 'id' || toks[k].value === '.')) {
          if (toks[k].type === 'id') parent = toks[k].value;
          k++;
        }
      }
      while (k < toks.length && !(toks[k].type === 'punct' && toks[k].value === '{')) k++;
      if (!toks[k]) continue;
      classes.push({ name: name ?? '(anonymous)', line: t.line, parent });
      depth++;
      braceStack.push({ bodyDepth: depth, kind: 'class', label: null, name });
      i = k;
      continue;
    }

    // ---- class body member ----
    const cls = classAt(i);
    if (cls && depth === cls.bodyDepth) {
      let k = i;
      const startTok = t;
      const mods = [];
      while (toks[k] && toks[k].type === 'id' && MODIFIERS.has(toks[k].value)) { mods.push(toks[k].value); k++; }
      if (toks[k] && toks[k].value === '*') k++;
      const nameTok = toks[k];
      if (!nameTok) continue;
      const isName = (nameTok.type === 'id' && !KEYWORDS.has(nameTok.value)) || nameTok.type === 'str';
      if (!isName) continue;
      const after = toks[k + 1];
      if (after && after.value === '(') {
        const afterParams = skipBalanced(toks, k + 1);
        const bodyTok = toks[afterParams];
        if (bodyTok && bodyTok.value === '{') {
          const name = nameTok.value.replace(/^['"]|['"]$/g, '');
          functions.push({
            name, owner: cls.name, ownerKind: 'class',
            kind: name === 'constructor' ? 'constructor' : mods.includes('get') ? 'getter' : mods.includes('set') ? 'setter' : 'method',
            isStatic: mods.includes('static'),
            line: startTok.line, params: readParams(toks, nameTok),
          });
          i = afterParams - 1;
          continue;
        }
      }
      // class field holding a function
      if (after && after.value === '=') {
        let f = k + 2;
        if (toks[f] && toks[f].value === 'async') f++;
        if (toks[f] && toks[f].value === 'function') {
          functions.push({ name: nameTok.value, owner: cls.name, ownerKind: 'class', kind: 'field-function', isStatic: mods.includes('static'), line: startTok.line, params: '' });
          i = f; continue;
        }
        if (toks[f] && toks[f].value === '(') {
          const afterP = skipBalanced(toks, f);
          if (toks[afterP] && toks[afterP].value === '=>') {
            functions.push({ name: nameTok.value, owner: cls.name, ownerKind: 'class', kind: 'field-arrow', isStatic: mods.includes('static'), line: startTok.line, params: '' });
            i = afterP; continue;
          }
        }
      }
      continue;
    }

    // ---- this.name(...) inside a class ----
    if (t.value === 'this' && toks[i + 1] && toks[i + 1].value === '.' && toks[i + 2] && toks[i + 2].type === 'id' && toks[i + 3] && toks[i + 3].value === '(') {
      const c = classAt(i);
      thisCalls.push({ className: c ? c.name : null, name: toks[i + 2].value, line: t.line });
      continue;
    }

    // ---- object literal method: name( ... ) {  after { or , ----
    const prevTok = toks[i - 1];
    const prevIsOpen = prevTok && ((prevTok.type === 'punct' && (prevTok.value === '{' || prevTok.value === ',')) || (prevTok.type === 'id' && (prevTok.value === 'async' || prevTok.value === 'get' || prevTok.value === 'set')));
    if (prevIsOpen && !KEYWORDS.has(t.value) && toks[i + 1] && toks[i + 1].value === '(') {
      const afterParams = skipBalanced(toks, i + 1);
      const bodyTok = toks[afterParams];
      if (bodyTok && bodyTok.value === '{') {
        // only a method of a named object literal: the props objects passed to
        // el() hold inline callbacks, and those are not functions to document
        const obj = braceStack[braceStack.length - 1];
        if (obj && obj.label) {
          functions.push({
            name: t.value, owner: obj.label, ownerKind: 'object',
            kind: 'object-method', isStatic: true, line: t.line, params: readParams(toks, t),
          });
          i = afterParams - 1;
          continue;
        }
      }
    }

    // ---- object property holding an arrow: isEmail: (value) => ... ----
    if (toks[i + 1] && toks[i + 1].value === ':' && !KEYWORDS.has(t.value)) {
      let k = i + 2;
      if (toks[k] && toks[k].value === 'async') k++;
      let ok = false;
      if (toks[k] && toks[k].value === '(') {
        const afterP = skipBalanced(toks, k);
        ok = toks[afterP] && toks[afterP].value === '=>';
      } else if (toks[k] && toks[k].type === 'id' && toks[k + 1] && toks[k + 1].value === '=>') {
        ok = true;
      }
      if (ok) {
        const obj = braceStack[braceStack.length - 1];
        if (obj && obj.label) {
          functions.push({
            name: t.value, owner: obj.label, ownerKind: 'object',
            kind: 'object-arrow', isStatic: true, line: t.line, params: '',
          });
          continue;
        }
      }
    }

    // ---- function declaration ----
    if (t.value === 'function') {
      let k = i + 1;
      if (toks[k] && toks[k].value === '*') k++;
      const nameTok = toks[k];
      if (nameTok && nameTok.type === 'id' && toks[k + 1] && toks[k + 1].value === '(') {
        functions.push({ name: nameTok.value, owner: null, ownerKind: 'module', kind: 'function', isStatic: false, line: t.line, params: readParams(toks, nameTok) });
        i = k;
        continue;
      }
      continue;
    }

    // ---- const name = (...) => / = function ----
    if ((t.value === 'const' || t.value === 'let' || t.value === 'var') && toks[i + 1] && toks[i + 1].type === 'id') {
      const nameTok = toks[i + 1];
      let k = i + 2;
      if (!(toks[k] && toks[k].value === '=')) continue;
      k++;
      if (toks[k] && toks[k].value === 'async') k++;
      if (toks[k] && toks[k].value === 'function') {
        functions.push({ name: nameTok.value, owner: null, ownerKind: 'module', kind: 'function-expression', isStatic: false, line: t.line, params: '' });
        continue;
      }
      if (toks[k] && toks[k].value === '(') {
        const afterP = skipBalanced(toks, k);
        if (toks[afterP] && toks[afterP].value === '=>') {
          functions.push({ name: nameTok.value, owner: null, ownerKind: 'module', kind: 'arrow', isStatic: false, line: t.line, params: readParams(toks, toks[k - 1]) });
          i = afterP;
          continue;
        }
      }
      if (toks[k] && toks[k].type === 'id' && toks[k + 1] && toks[k + 1].value === '=>') {
        functions.push({ name: nameTok.value, owner: null, ownerKind: 'module', kind: 'arrow', isStatic: false, line: t.line, params: toks[k].value });
        continue;
      }
    }
  }
  return { tokens: toks, functions, classes, thisCalls };
}

/**
 * Finds every def in a Python file, with its line.
 * Used by: tools/docmap.mjs:473 (scanPy())
 */
function scanPy(src) {
  const lines = src.split('\n');
  const functions = [];
  // Anonymous per-item callback for lines.forEach(), inside scanPy.
  lines.forEach((line, index) => {
    const m = /^(\s*)def\s+([A-Za-z_]\w*)\s*\(/.exec(line);
    if (m) functions.push({ name: m[2], owner: null, ownerKind: 'module', kind: 'def', isStatic: false, line: index + 1, params: '' });
  });
  return { functions, classes: [], thisCalls: [], tokens: [], lines };
}

/**
 * Every file under a directory, recursively, skipping node_modules and dot directories.
 * Used by: tools/docmap.mjs:442 (walk()), tools/docmap.mjs:453 (walk())
 */
/**
 * // ---------- project ----------
 * Used by: tools/docmap.mjs:454 (walk()), tools/docmap.mjs:465 (walk())
 */
/**
 * Every file under a directory, recursively, skipping node_modules and dot directories.
 * Used by: tools/docmap.mjs:474 (walk()), tools/docmap.mjs:485 (walk())
 */
// ---------- project ----------
/**
 * Every file under a directory, recursively, skipping node_modules and dot directories.
 * Used by: tools/docmap.mjs:451 (walk()), tools/docmap.mjs:462 (walk())
 */
function walk(dir, out = []) {
  for (const entry of readdirSync(dir).sort()) {
    if (entry.startsWith('.')) continue;
    const full = join(dir, entry);
    const st = lstatSync(full);
    if (st.isSymbolicLink()) continue;
    if (st.isDirectory()) {
      if (SKIP_DIRS.has(entry)) continue;
      walk(full, out);
    } else out.push(full);
  }
  return out;
}

/**
 * Reads and scans every first-party file, every HTML page and its script tags, and builds the class index.
 * Used by: tools/docmap.mjs:1582 (loadProject()), tools/docmap.mjs:1607 (loadProject()), tools/docmap.mjs:1609 (loadProject()), tools/docmap.mjs:1611 (loadProject())
 */
function loadProject() {
  const all = walk(ROOT).map(rel);
  // Anonymous per-item callback for all.filter(), inside loadProject.
  const js = all.filter((p) => /\.m?js$/.test(p) && !p.includes('/vendor/') && (p.startsWith('public/js/') || p.startsWith('tools/') || p.startsWith('tests/')));
  // Anonymous per-item callback for all.filter(), inside loadProject.
  const py = all.filter((p) => p.endsWith('.py'));
  // Anonymous per-item callback for all.filter(), inside loadProject.
  const html = all.filter((p) => p.endsWith('.html'));

  const files = new Map();
  for (const p of [...js, ...py]) {
    const src = readFileSync(join(ROOT, p), 'utf8');
    const scan = p.endsWith('.py') ? scanPy(src) : scanJs(src);
    files.set(p, { path: p, src, lines: src.split('\n'), ...scan });
  }

  const pages = new Map();
  for (const p of html) {
    const src = readFileSync(join(ROOT, p), 'utf8');
    const scripts = [];
    // Anonymous per-item callback for src.forEach(), inside loadProject.
    src.split('\n').forEach((line, i) => {
      const m = /<script[^>]*\ssrc="([^"]+)"/.exec(line);
      if (m) scripts.push({ src: m[1], line: i + 1 });
    });
    const attrs = new Set(src.match(/data-[a-z0-9-]+/g) ?? []);
    pages.set(p, { path: p, scripts, attrs, lines: src.split('\n') });
  }

  const classIndex = new Map();
  for (const [, f] of files) {
    for (const c of f.classes) {
      if (c.name === '(anonymous)') continue;
      // Anonymous per-item callback for f.functions.filter(), inside loadProject. Also: per-item callback for f.functions.map(), inside loadProject.
      const methods = new Set(f.functions.filter((fn) => fn.owner === c.name).map((fn) => fn.name));
      classIndex.set(c.name, { file: f.path, parent: c.parent, methods, line: c.line });
    }
  }
  return { all, files, pages, classIndex, js, py, html };
}

/**
 * The HTML pages that load one JavaScript file, from their script tags.
 * Used by: tools/docmap.mjs:1404 (pagesLoading())
 */
function pagesLoading(project, jsPath) {
  const publicPath = jsPath.replace(/^public\//, '');
  const out = [];
  for (const [p, page] of project.pages) {
    for (const s of page.scripts) if (s.src === publicPath) out.push({ page: p, line: s.line });
  }
  return out;
}

/**
 * The variable names in one file that hold an instance of a class, from new Class() and Class.instance /
 * Class.shared.
 * Used by: tools/docmap.mjs:635 (receiversOf())
 */
function receiversOf(file, className) {
  const names = new Set();
  const toks = file.tokens ?? [];
  /**
   * Adds the name on the left of an = when the value on the right is an instance of the class being looked
   * for.
   * Used by: tools/docmap.mjs:536 (assignFrom()), tools/docmap.mjs:537 (assignFrom()), tools/docmap.mjs:539 (assignFrom())
   */
  const assignFrom = (j) => {
    // j is the index of the token before which an  may bind the value to a name
    if (toks[j] && toks[j].value === '=' && toks[j - 1] && toks[j - 1].type === 'id') names.add(toks[j - 1].value);
  };
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i];
    if (t.type !== 'id' || t.value !== className) continue;
    // new Class( | new DB.Class(
    if (toks[i - 1] && toks[i - 1].value === 'new') assignFrom(i - 2);
    if (toks[i - 1] && toks[i - 1].value === '.' && toks[i - 2] && toks[i - 2].type === 'id' && toks[i - 3] && toks[i - 3].value === 'new') assignFrom(i - 4);
    // Class.instance | Class.shared
    if (toks[i + 1] && toks[i + 1].value === '.' && toks[i + 2] && (toks[i + 2].value === 'instance' || toks[i + 2].value === 'shared')) assignFrom(i - 1);
  }
  return names;
}

/**
 * Every place a symbol is called, referenced, overridden or constructed, with how it is reached.
 * Used by: tools/docmap.mjs:812 (findUsages()), tools/docmap.mjs:1307 (findUsages())
 */
function findUsages(project, file, symbol) {
  const hits = [];
  const seen = new Set();
  /**
   * Records one usage, skipping duplicates.
   * Used by: tools/docmap.mjs:530 (names.add()), tools/docmap.mjs:558 (seen.add()), tools/docmap.mjs:574 (add()), tools/docmap.mjs:575 (add()), +20 more in docs/CODE-MAP.md
   */
  const add = (f, line, kind, label) => {
    const key = `${f}:${line}:${kind}:${label}`;
    if (seen.has(key)) return;
    seen.add(key);
    hits.push({ file: f, line, kind, label });
  };
  /**
   * Whether a hit is the symbol's own definition line.
   * Used by: tools/docmap.mjs:573 (isDefinitionLine()), tools/docmap.mjs:613 (isDefinitionLine()), tools/docmap.mjs:678 (isDefinitionLine()), tools/docmap.mjs:686 (isDefinitionLine())
   */
  const isDefinitionLine = (path, line) => path === file.path && line === symbol.line;

  if (symbol.kind === 'class') {
    for (const [path, f] of project.files) {
      const toks = f.tokens ?? [];
      for (let i = 0; i < toks.length; i++) {
        const t = toks[i];
        if (t.type !== 'id' || t.value !== symbol.name) continue;
        if (isDefinitionLine(path, t.line)) continue;
        if (toks[i - 1] && toks[i - 1].value === 'new') add(path, t.line, 'construct', `new ${symbol.name}`);
        else if (toks[i - 1] && toks[i - 1].value === 'extends') add(path, t.line, 'extends', `extends ${symbol.name}`);
        else if (toks[i - 1] && toks[i - 1].value === '.' && toks[i + 1] && toks[i + 1].value === '(') add(path, t.line, 'static-call', `${toks[i - 2] ? toks[i - 2].value + '.' : ''}${symbol.name}()`);
        else if (toks[i + 1] && toks[i + 1].value === '.' && toks[i + 2] && toks[i + 2].value === 'instance') add(path, t.line, 'reference', `${symbol.name}.instance`);
        else if (toks[i + 1] && toks[i + 1].value === '.' && toks[i + 2] && toks[i + 3] && toks[i + 3].value === '(') add(path, t.line, 'static-call', `${symbol.name}.${toks[i + 2].value}()`);
        else if (toks[i - 1].value === '(' && toks[i + 1].value === ')') add(path, t.line, 'reference', `${symbol.name} (passed as a value)`);
        else if (isDbImport(toks, i)) add(path, t.line, 'import', `${symbol.name} (imported from DB)`);
        else if ((toks[i - 1].value === '{' || toks[i - 1].value === ',') && (toks[i + 1].value === '}' || toks[i + 1].value === ',')) add(path, t.line, 'reference', `${symbol.name} (from DB)`);
      }
    }
    return hits;
  }

  if (symbol.owner && symbol.name === 'constructor') {
    for (const [path, f] of project.files) {
      const toks = f.tokens ?? [];
      for (let i = 0; i < toks.length - 1; i++) {
        if (toks[i].value === 'new' && toks[i + 1].value === symbol.owner) {
          add(path, toks[i].line, 'construct', `new ${symbol.owner}()`);
        }
        // BasePage.boot(ListsPage) constructs the page it is given
        if (toks[i].value === 'boot' && toks[i + 1].value === '(' && toks[i + 2].value === symbol.owner) {
          add(path, toks[i].line, 'construct', `${symbol.owner} booted here (new PageClass())`);
        }
        // super(...) in a subclass runs this constructor
        // Anonymous per-item callback for f.classes.some(), inside isDefinitionLine.
        if (toks[i].value === 'super' && toks[i + 1].value === '(' && f.classes.some((c) => c.parent === symbol.owner)) {
          add(path, toks[i].line, 'construct', `super() from a ${symbol.owner} subclass`);
        }
      }
    }
    return hits;
  }

  if (symbol.owner) {
    for (const [path, f] of project.files) {
      const toks = f.tokens ?? [];
      for (let i = 0; i < toks.length - 2; i++) {
        if (toks[i].type === 'id' && toks[i].value === symbol.owner && toks[i + 1].value === '.' && toks[i + 2].value === symbol.name) {
          if (isDefinitionLine(path, toks[i].line)) continue;
          const after = toks[i + 3];
          const isCall = after && after.value === '(';
          add(path, toks[i].line, isCall ? 'static-call' : 'reference', `${symbol.owner}.${symbol.name}${isCall ? '()' : ''}`);
        }
      }
      // new X().method() - the receiver is built inline, its class is unknown
      for (let i = 0; i < toks.length - 5; i++) {
        if (toks[i].value === 'new' && toks[i + 2].value === '(' && toks[i + 3].value === ')'
          && toks[i + 4].value === '.' && toks[i + 5].value === symbol.name) {
          add(path, toks[i].line, 'instance-call', `new ${toks[i + 1].value}().${symbol.name}()`);
        }
      }
      // Class.instance.method() / Class.shared.method(): the singleton receiver itself
      for (let i = 0; i < toks.length - 5; i++) {
        if (toks[i].type === 'id' && toks[i].value === symbol.owner && toks[i + 1].value === '.'
          && (toks[i + 2].value === 'instance' || toks[i + 2].value === 'shared')
          && toks[i + 3].value === '.' && toks[i + 4].value === symbol.name) {
          const call = toks[i + 5] && toks[i + 5].value === '(';
          add(path, toks[i].line, 'instance-call', `${symbol.owner}.${toks[i + 2].value}.${symbol.name}${call ? '()' : ''}`);
        }
      }
      const receivers = receiversOf(f, symbol.owner);
      for (const recv of receivers) {
        for (const name of [recv, `#${recv}`]) {
          for (let i = 0; i < toks.length - 2; i++) {
            if (toks[i].type === 'id' && toks[i].value === name && toks[i + 1].value === '.' && toks[i + 2].value === symbol.name) {
              const call = toks[i + 3] && toks[i + 3].value === '(';
              add(path, toks[i].line, 'instance-call', `${name}.${symbol.name}${call ? '()' : ''}`);
            }
          }
        }
      }
    }
    for (const call of file.thisCalls ?? []) {
      if (call.className === symbol.owner && call.name === symbol.name) add(file.path, call.line, 'this-call', `this.${symbol.name}()`);
    }
    // a method a base class calls as this.mount() / this.bind() is a hook it expects
    const own = project.classIndex.get(symbol.owner);
    if (own && own.parent) {
      const parent = project.classIndex.get(own.parent);
      if (parent) {
        const parentFile = project.files.get(parent.file);
        for (const call of parentFile?.thisCalls ?? []) {
          if (call.className === own.parent && call.name === symbol.name) {
            add(parent.file, call.line, 'override', `this.${symbol.name}() (override)`);
          }
        }
      }
    }
    return hits;
  }

  // module-level function or arrow const
  const exported = exportedNames(file);
  const ownModule = isModuleFile(file);
  for (const [path, f] of project.files) {
    // an ES module or a Python file has its own scope; only the IIFE scripts
    // share one window.DB, so a bare name cannot cross that boundary
    if (ownModule && path !== file.path) continue;
    if (!ownModule && isModuleFile(f)) continue;
    if (path.endsWith('.py')) {
      // Anonymous per-item callback for f.lines.forEach(), inside isDefinitionLine.
      f.lines.forEach((line, i) => {
        const re = new RegExp(`(^|[^.\\w])${symbol.name}\\s*\\(`, 'g');
        if (re.test(line) && !isDefinitionLine(path, i + 1)) add(path, i + 1, 'call', `${symbol.name}()`);
      });
      continue;
    }
    const toks = f.tokens ?? [];
    for (let i = 0; i < toks.length; i++) {
      const t = toks[i];
      if (t.type !== 'id' || t.value !== symbol.name) continue;
      if (isDefinitionLine(path, t.line)) continue;
      const prev = toks[i - 1];
      const next = toks[i + 1];
      if (prev && prev.value === '.') continue;
      if (prev && prev.type === 'id' && ['function', 'const', 'let', 'var'].includes(prev.value)) continue;
      if (next && next.value === ':') continue;                       // object key
      if (prev && prev.value === '{' && next && (next.value === ',' || next.value === '}')) continue; // shorthand key
      const isCall = next && next.value === '(';
      if (!isCall && isDbImport(toks, i)) { add(path, t.line, 'import', `${symbol.name} (imported from DB)`); continue; }
      add(path, t.line, isCall ? 'call' : 'reference', isCall ? `${symbol.name}()` : `${symbol.name} (passed as a value)`);
    }
    // a helper exported on DB as Settings.choices is called as Settings.choices()
    if (exported.has(symbol.name)) {
      for (let i = 0; i < toks.length - 3; i++) {
        if (toks[i].type === 'id' && toks[i + 1].value === '.' && toks[i + 2].value === symbol.name && toks[i + 3].value === '(') {
          add(path, toks[i].line, 'qualified-call', `${toks[i].value}.${symbol.name}()`);
        }
      }
    }
  }
  return hits;
}

/**
 * Whether a file has its own scope: an ES module or a Python file, as opposed to the browser scripts that
 * share window.DB.
 * Used by: tools/docmap.mjs:668 (isModuleFile()), tools/docmap.mjs:673 (isModuleFile())
 */
function isModuleFile(file) {
  if (file.path.endsWith('.mjs') || file.path.endsWith('.py')) return true;
  return /^\s*import\s.+from\s/m.test(file.src);
}

/**
 * The names a script hands out on DB, so a bare helper can also be found as Settings.choices.
 * Used by: tools/docmap.mjs:667 (exportedNames())
 */
function exportedNames(file) {
  const names = new Set();
  const src = file.src;
  const at = src.indexOf('Object.assign(DB');
  if (at === -1) return names;
  const open = src.indexOf('{', at);
  let depth = 0, end = open;
  for (let i = open; i < src.length; i++) {
    if (src[i] === '{') depth++;
    else if (src[i] === '}') { depth--; if (depth === 0) { end = i; break; } }
  }
  for (const m of src.slice(open, end).matchAll(/([A-Za-z_$][\w$]*)/g)) names.add(m[1]);
  return names;
}

// ---------- doc comments ----------
/**
 * The comment block directly above a line, as text and line range, or null.
 * Used by: tools/docmap.mjs:1037 (docAbove()), tools/docmap.mjs:1071 (docAbove())
 */
function docAbove(lines, line) {
  let i = line - 2;
  if (i < 0) return null;
  const trimmed = (lines[i] ?? '').trim();
  if (trimmed.endsWith('*/')) {
    let start = i;
    while (start > 0 && !lines[start].includes('/*')) start--;
    if (!lines[start].includes('/*')) return null;
    return { startLine: start + 1, endLine: i + 1, text: lines.slice(start, i + 1).join('\n') };
  }
  // `// ---- section ----` and the `// ===` file banner are dividers, not docs
  if (/^\/\/\s*[-=]{3,}/.test(trimmed)) return null;
  // `//` in JavaScript, `#` in Python: a run of line comments is the doc block
  const lineStart = trimmed.startsWith('//') ? '//' : trimmed.startsWith('#') ? '#' : null;
  if (lineStart) {
    let start = i;
    while (start > 0 && (lines[start - 1] ?? '').trim().startsWith(lineStart)) start--;
    return { startLine: start + 1, endLine: i + 1, text: lines.slice(start, i + 1).join('\n') };
  }
  return null;
}

const USED_BY_RE = /^\s*(?:\*\s*|#\s*)?Used by:\s*(.*)$/;

/**
 * The "Used by:" text of a doc block, or null when it has none.
 * Used by: tools/docmap.mjs:1051 (readUsedBy())
 */
function readUsedBy(docText) {
  for (const line of docText.split('\n')) {
    const m = USED_BY_RE.exec(line);
    if (m) return m[1].trim();
  }
  return null;
}

/**
 * A symbol as it is written in prose: Owner.name, or name for a module-level function.
 * Used by: not called anywhere in this project
 */
function symbolLabel(symbol) {
  return symbol.owner ? `${symbol.owner}.${symbol.name}` : symbol.name;
}

/**
 * Same-name member accesses whose receiver type cannot be proven, used only when no proven call site exists.
 * Used by: tools/docmap.mjs:814 (looseUsages())
 */
function looseUsages(project, file, symbol) {
  if (!symbol.name || symbol.name === 'constructor') return [];
  const out = [];
  for (const [path, f] of project.files) {
    const toks = f.tokens ?? [];
    for (let i = 1; i < toks.length - 1; i++) {
      if (toks[i].value !== symbol.name || toks[i - 1].value !== '.') continue;
      if (path === file.path && toks[i].line === symbol.line) continue;
      if (toks[i + 1] && toks[i + 1].value === '=') continue;
      const call = toks[i + 1] && toks[i + 1].value === '(';
      out.push({ file: path, line: toks[i].line, kind: 'loose', label: `x.${symbol.name}${call ? '()' : ''} (receiver not checked)` });
    }
  }
  return out;
}

/**
 * The value of one "Used by:" line: up to four places, then a pointer to the map.
 * Used by: tools/docmap.mjs:1063 (usedByText())
 */
function usedByText(project, file, symbol) {
  let hits = findUsages(project, file, symbol);
  if (!hits.length) {
    const loose = looseUsages(project, file, symbol);
    if (loose.length) {
      // Anonymous per-item callback for loose.map(), inside usedByText.
      const shown = loose.slice(0, 2).map((h) => `${h.file}:${h.line} (${h.label})`);
      return `no proven call site; same name reached through a variable at ${shown.join(', ')}` + (loose.length > 2 ? `, +${loose.length - 2} more in docs/CODE-MAP.md` : '');
    }
    return symbol.kind === 'class' ? 'not used anywhere in this project' : 'not called anywhere in this project';
  }
  /**
   * Sort order for usage lines: own file first, then overrides, then other files, then tests.
   * Used by: tools/docmap.mjs:828 (rank())
   */
  const rank = (h) => (h.kind === 'import' ? 4 : h.file === file.path ? 0 : h.kind === 'override' ? 1 : h.file.startsWith('tests/') ? 3 : 2);
  // Anonymous per-item callback for hits.sort(), inside rank.
  hits.sort((a, b) => rank(a) - rank(b) || a.file.localeCompare(b.file) || a.line - b.line);
  // Anonymous per-item callback for hits.map(), inside rank.
  const shown = hits.slice(0, 4).map((h) => `${h.file}:${h.line} (${h.label})`);
  const rest = hits.length - shown.length;
  return shown.join(', ') + (rest > 0 ? `, +${rest} more in docs/CODE-MAP.md` : '');
}

/**
 * Whether a token sits inside a const { ... } = DB destructuring, which is an import rather than a call site.
 * Used by: tools/docmap.mjs:580 (isDbImport()), tools/docmap.mjs:694 (isDbImport())
 */
function isDbImport(toks, i) {
  let depth = 0;
  let open = -1;
  for (let k = i - 1; k >= 0; k--) {
    const v = toks[k].value;
    if (v === '}') depth++;
    else if (v === '{') {
      if (depth === 0) { open = k; break; }
      depth--;
    }
  }
  if (open === -1) return false;
  const after = skipBalanced(toks, open);
  return Boolean(toks[after] && toks[after].value === '=' && toks[after + 1] && toks[after + 1].value === 'DB');
}

// ---------- anonymous functions ----------
// A named function gets a doc block. An anonymous one - the arrow handed to
// addEventListener, the per-item callback of a map, the module wrapper - gets a
// single line comment above the statement it starts, saying what fires it and
// which named function it lives in.
const ITERATORS = new Set(['map', 'filter', 'forEach', 'find', 'findIndex', 'some', 'every', 'flatMap', 'sort', 'reduce', 'reduceRight']);
const PROMISE_METHODS = new Set(['then', 'catch', 'finally']);
const TIMERS = new Set(['setTimeout', 'setInterval', 'requestAnimationFrame']);
const ANON_PREFIX = '// Anonymous ';

/**
 * The named function a line sits inside, or the module body
 * Used by: tools/docmap.mjs:953 (ownerAt())
 */
function ownerAt(file, line) {
  let best = null;
  const all = [
    // Anonymous per-item callback for ...file.classes.filter(), inside ownerAt. Also: per-item callback for ...file.classes.map(), inside ownerAt.
    ...file.classes.filter((c) => c.name !== '(anonymous)').map((c) => ({ label: c.name, line: c.line })),
    // Anonymous per-item callback for ...file.functions.map(), inside ownerAt.
    ...file.functions.map((fn) => ({ label: fn.owner ? `${fn.owner}.${fn.name}` : fn.name, line: fn.line })),
  ];
  for (const entry of all) if (entry.line <= line && (!best || entry.line >= best.line)) best = entry;
  return best ? best.label : 'the module body';
}

/**
 * Every anonymous function in one file, with what wires it up
 * Used by: tools/docmap.mjs:995 (scanAnonymous()), tools/docmap.mjs:1345 (scanAnonymous()), tools/docmap.mjs:1443 (scanAnonymous()), tools/docmap.mjs:1540 (scanAnonymous()), +1 more in docs/CODE-MAP.md
 */
function scanAnonymous(file) {
  const toks = file.tokens;
  const found = [];
  // a callback that is itself a documented symbol (const fail = () => ...) is
  // already covered by that symbol's doc block
  const named = new Set([
    // Anonymous per-item callback for ...file.classes.map(), inside scanAnonymous.
    ...file.classes.map((c) => c.line),
    // Anonymous per-item callback for ...file.functions.map(), inside scanAnonymous.
    ...file.functions.map((fn) => fn.line),
  ]);
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i];
    let start = -1;
    if (t.type === 'punct' && t.value === '(' && toks[i + 1] && toks[i + 1].value === 'function') {
      found.push({ line: t.line, kind: 'iife', callee: null, prop: null, event: null });
      i += 1;
      continue;
    }
    if (t.type === 'id' && t.value === 'function' && toks[i + 1] && toks[i + 1].value === '(') start = i;
    else if (t.type === 'punct' && t.value === '(') {
      const after = skipBalanced(toks, i);
      if (toks[after] && toks[after].value === '=>') start = i;
    } else if (t.type === 'id' && toks[i + 1] && toks[i + 1].value === '=>' && !KEYWORDS.has(t.value)) {
      const prev = toks[i - 1];
      if (!prev || prev.value !== ':') start = i;
    }
    if (start < 0) continue;

    const prev = toks[start - 1];
    let kind = 'callback';
    let callee = null;
    let prop = null;
    let event = null;

    if (prev && prev.value === ':') {
      prop = toks[start - 2] ? toks[start - 2].value : null;
      kind = 'prop';
    } else {
      // the call this callback is an argument of
      let depth = 0;
      let k = start - 1;
      for (; k >= 0; k--) {
        const v = toks[k].value;
        if (v === ')') depth++;
        else if (v === '(') { if (depth === 0) break; depth--; }
        else if (v === ';' || v === '{' || v === '}') { k = -1; break; }
      }
      if (k > 0) {
        const before = toks[k - 1];
        if (before.type === 'id') callee = before.value;
        else if (before.value === '.') callee = toks[k - 2] ? toks[k - 2].value : null;
        if (toks[k + 1] && toks[k + 1].type === 'str') event = toks[k + 1].value.replace(/['"]/g, '');
      }
      if (callee) kind = 'argument';
    }
    if (named.has(toks[start].line)) continue;
    found.push({ line: toks[start].line, kind, callee, prop, event });
  }
  return found;
}

/**
 * One readable line for an anonymous function
 * Used by: tools/docmap.mjs:996 (anonLine())
 */
function anonLine(file, entry) {
  const text = file.lines[entry.line - 1] ?? '';
  const owner = ownerAt(file, entry.line);
  if (entry.kind === 'iife') return `${ANON_PREFIX}module body: runs as soon as this script loads.`;
  if (entry.callee === 'addEventListener' || entry.callee === 'removeEventListener') {
    const m = /(.{0,42}?)\.(add|remove)EventListener\(/.exec(text);
    const target = m ? m[1].trim() : 'an element';
    const verb = entry.callee === 'addEventListener' ? 'listener' : 'removal listener';
    return `${ANON_PREFIX}${entry.event || 'event'} ${verb} on ${target}, inside ${owner}.`;
  }
  if (entry.prop) {
    let tag = /\bel\(\s*'(\w+)'/.exec(text);
    for (let back = 2; !tag && back <= 8; back++) {
      const prev = file.lines[entry.line - back] ?? '';
      if (/;\s*$/.test(prev)) break;
      tag = /\bel\(\s*'(\w+)'/.exec(prev);
    }
    const on = tag ? `a ${tag[1]}` : 'an element';
    return `${ANON_PREFIX}${entry.prop} handler of ${on}, inside ${owner}.`;
  }
  if (entry.callee && ITERATORS.has(entry.callee)) {
    const m = /([\w.$[\]'"]{1,34})\.\w+\(/.exec(text);
    const over = m ? m[1] : 'the list';
    return `${ANON_PREFIX}per-item callback for ${over}.${entry.callee}(), inside ${owner}.`;
  }
  if (entry.callee && PROMISE_METHODS.has(entry.callee)) {
    return `${ANON_PREFIX}${entry.callee}() handler, inside ${owner}.`;
  }
  if (entry.callee && TIMERS.has(entry.callee)) {
    return `${ANON_PREFIX}timer callback for ${entry.callee}(), inside ${owner}.`;
  }
  if (entry.callee) return `${ANON_PREFIX}callback passed to ${entry.callee}(), inside ${owner}.`;
  return `${ANON_PREFIX}callback inside ${owner}.`;
}

/**
 * Inserts or refreshes one comment line above every anonymous function
 * Used by: tools/docmap.mjs:1606 (writeAnonComments())
 */
function writeAnonComments(project) {
  let changed = 0;
  for (const [path, file] of project.files) {
    if (path.endsWith('.py')) continue;
    const byLine = new Map();
    for (const entry of scanAnonymous(file)) {
      const text = anonLine(file, entry);
      byLine.set(entry.line, byLine.has(entry.line) ? `${byLine.get(entry.line)} Also: ${text.slice(ANON_PREFIX.length)}` : text);
    }
    if (!byLine.size) continue;
    const lines = file.lines.slice();
    // Anonymous per-item callback for [...byLine.sort(), inside writeAnonComments.
    const targets = [...byLine.keys()].sort((a, b) => b - a);
    for (const line of targets) {
      const want = byLine.get(line);
      const above = (lines[line - 2] ?? '').trim();
      const indent = (/^\s*/.exec(lines[line - 1] ?? '') ?? [''])[0];
      if (above.startsWith(ANON_PREFIX.trim())) {
        if (above === want.trim()) continue;
        lines[line - 2] = `${indent}${want}`;
        changed++;
        continue;
      }
      lines.splice(line - 1, 0, `${indent}${want}`);
      changed++;
    }
    writeFileSync(join(ROOT, path), lines.join('\n'));
  }
  return changed;
}

// ---------- one symbol, with its doc block ----------
/**
 * Every class and function in the project, each with the doc block above it, its purpose text and its Used by
 * text.
 * Used by: tools/docmap.mjs:1100 (collectSymbols()), tools/docmap.mjs:1321 (collectSymbols()), tools/docmap.mjs:1518 (collectSymbols()), tools/docmap.mjs:1628 (collectSymbols())
 */
function collectSymbols(project) {
  const out = [];
  for (const [path, file] of project.files) {
    const list = [];
    for (const c of file.classes) {
      if (c.name === '(anonymous)') continue;
      list.push({ name: c.name, owner: null, kind: 'class', line: c.line, params: '' });
    }
    list.push(...file.functions);
    for (const symbol of list) {
      const doc = docAbove(file.lines, symbol.line);
      const body = [];
      if (doc) {
        const inner = doc.text.replace(/^\s*\/\*\*?/, '').replace(/\*\/\s*$/, '')
          .split('\n')
          // Anonymous per-item callback for l.map(), inside collectSymbols.
          .map((l) => l.replace(/^\s*(?:\*|#)\s?/, '').trim())
          .filter(Boolean);
        for (const l of inner) if (!USED_BY_RE.test(l)) body.push(l);
      }
      out.push({
        path, file, symbol,
        key: symbol.owner ? `${symbol.owner}.${symbol.name}` : symbol.name,
        doc, body, purpose: body.join(' '),
        usedBy: doc ? readUsedBy(doc.text) : null,
      });
    }
  }
  return out;
}

/**
 * The Used by text for one symbol, with the line numbers as they are in the files right now.
 * Used by: tools/docmap.mjs:1136 (usedByFor())
 */
function usedByFor(project, entry) {
  return usedByText(project, entry.file, entry.symbol);
}

/**
 * Where a symbol's doc block starts and ends, or the line a new block would go above.
 * Used by: tools/docmap.mjs:1086 (blockSpan()), tools/docmap.mjs:1112 (blockSpan())
 */
function blockSpan(path, file, symbol) {
  const doc = docAbove(file.lines, symbol.line);
  const lineText = file.lines[symbol.line - 1] ?? '';
  const indent = (/^\s*/.exec(lineText) ?? [''])[0];
  const hashDoc = path.endsWith('.py') && doc && doc.text.trimStart().startsWith('#');
  if (doc && (doc.text.trimStart().startsWith('/*') || hashDoc)) return { start: doc.startLine, end: doc.endLine + 1, indent, doc };
  if (doc) return { start: doc.startLine, end: doc.startLine, indent, doc }; // a plain line comment stays
  return { start: symbol.line, end: symbol.line, indent, doc: null };
}

/**
 * The lines of a doc block for one symbol: its purpose, then the Used by line.
 * Used by: tools/docmap.mjs:1140 (blockLines())
 */
function blockLines(path, entry, usedBy) {
  const isPy = path.endsWith('.py');
  const { indent } = blockSpan(entry.path, entry.file, entry.symbol);
  const body = entry.body.length ? entry.body : ['TODO: describe what this does.'];
  // Anonymous per-item callback for [...body.map(), inside blockLines.
  if (isPy) return [...body.map((l) => `${indent}# ${l}`), `${indent}# Used by: ${usedBy}`];
  // Anonymous per-item callback for ...body.map(), inside blockLines.
  return [`${indent}/**`, ...body.map((l) => `${indent} * ${l}`), `${indent} * Used by: ${usedBy}`, `${indent} */`];
}

/**
 * Rewrites every Used by line from the current code, in two steps so the numbers account for the blocks
 * themselves.
 * Used by: tools/docmap.mjs:1607 (writeUsedBy())
 */
function writeUsedBy(project) {
  const symbols = collectSymbols(project);
  const byFile = new Map();
  for (const entry of symbols) {
    if (!byFile.has(entry.path)) byFile.set(entry.path, []);
    byFile.get(entry.path).push(entry);
  }
  const plan = new Map();
  for (const [path, entries] of byFile) {
    // Anonymous per-item callback for entries.sort(), inside writeUsedBy.
    entries.sort((a, b) => a.symbol.line - b.symbol.line);
    // Anonymous per-item callback for plan.map(), inside writeUsedBy.
    plan.set(path, entries.map((entry) => {
      const span = blockSpan(entry.path, entry.file, entry.symbol);
      const size = (entry.body.length || 1) + (path.endsWith('.py') ? 1 : 3);
      return { entry, span, size, delta: size - (span.end - span.start) };
    }));
  }
  /**
   * Where an old line number lands after the doc blocks above it are rewritten.
   * Used by: not called anywhere in this project
   */
  const shiftLine = (path, line) => {
    let delta = 0;
    for (const block of plan.get(path) ?? []) {
      if (block.span.start > line) break;
      delta += block.delta;
    }
    return line + delta;
  };

  let changed = 0;
  for (const [path, blocks] of plan) {
    const file = project.files.get(path);
    const lines = file.lines.slice();
    for (const block of [...blocks].reverse()) {
      const { entry, span } = block;
      const raw = usedByFor(project, entry);
      // Anonymous callback passed to replace(), inside shiftLine.
      const usedBy = raw.replace(/([\w./-]+\.(?:m?js|py|html)):(\d+)/g, (m, f, n) => `${f}:${shiftLine(f, Number(n))}`);
      if (span.doc && span.doc.text.includes(`Used by: ${usedBy}`)) continue;
      lines.splice(span.start - 1, span.end - span.start, ...blockLines(path, entry, usedBy));
      changed++;
    }
    writeFileSync(join(ROOT, path), lines.join('\n'));
  }
  return changed;
}

// ---------- the code map ----------
const ROOT_FILES = {
  'package.json': 'The npm manifest: the build, serve, test and screenshot scripts, and the two runtime dependencies (Bootstrap, jQuery) plus the dev dependencies (Sass, Tailwind, puppeteer-core).',
  'package-lock.json': 'The locked dependency tree npm install reads. Generated by npm, not edited by hand.',
  'README.md': 'What the project is, how to run it, the folder layout, the stack and the demo notes.',
  'WALKTHROUGH.md': 'A guided tour of every page and component in the order to look at them.',
  'CODE-MAP.md': 'This file: every folder and file, and every function with where it is called.',
  'build_pages.py': 'Generates the fifteen HTML pages from one shared shell, so the head, the sidebar and the script order are written once.',
};

const DIR_ROLES = {
  '.': 'The project root: the two guides, this map, the npm manifest and the page generator.',
  'public': 'The site as it is served: fifteen HTML pages, the compiled CSS, the JavaScript, the fonts and the vendored libraries.',
  'public/css': 'Compiled stylesheets. Both files are build output; the sources are in src/.',
  'public/js': 'First-party JavaScript, in four layers: core (services and components), views (shared page bodies), pages (one class per page) and i18n (the two dictionaries).',
  'public/js/core': 'Services and components that every page can use: storage, HTTP clients, the auth store, the layout, the DOM helpers.',
  'public/js/views': 'Page bodies shared by more than one page: the entry list, the entry detail page, the two forms and the item renderer.',
  'public/js/pages': 'One class per page. Each file is loaded only by its own HTML page and ends with BasePage.boot(PageClass).',
  'public/js/i18n': 'The English and French dictionaries and the translate helper.',
  'public/vendor': 'Third-party code, copied in as-is: Bootstrap, jQuery and the self-hosted fonts. Not documented function by function.',
  'public/vendor/fonts': 'Self-hosted font files and the @font-face rules that use them.',
  'src': 'Sources that are compiled into public/: the SCSS and the Tailwind entry.',
  'src/scss': 'The 7-1 Sass layout: abstracts (variables, functions, mixins), base, layout, components, pages, themes and the vendor bridge. Compiled to public/css/main.css.',
  'src/scss/abstracts': 'Design tokens and helpers: colours, spacing, the breakpoint mixin and the small functions every partial uses.',
  'src/scss/base': 'What applies to the whole document: the custom properties, typography, the accent colours and the helper classes.',
  'src/scss/layout': 'The shell around a page: the sidebar, the header and the grid that holds them.',
  'src/scss/components': 'One partial per component: buttons, cards, badges, the table, the modal, the toast, the picker, the pager and the rest.',
  'src/scss/pages': 'The parts of a page that are not a shared component.',
  'src/scss/themes': 'The dark theme overrides.',
  'src/scss/vendors': 'The few rules that bend Bootstrap to this design.',
  'src/tailwind': 'The Tailwind entry: the theme tokens and the utilities the markup uses.',
  'tests': 'Four dependency-light checks driven by headless Chrome: i18n coverage, the profile flow, pictures, and the end-to-end pass over every page.',
  'tools': 'Development scripts: the screenshot runner and the tool that keeps this map and the doc comments true.',
  'screenshots': 'Twenty-seven PNGs produced by tools/screenshots.mjs. Build output: regenerate, do not edit.',
};

const PAGE_ROLES = {
  'public/index.html': 'Dashboard: the feed counts, the owner\'s own counts, the favourites and the team, and the newest entries.',
  'public/feeds.html': 'The read-only feeds: one tab per source.',
  'public/my-feeds.html': 'The owner\'s own feed items.',
  'public/lists.html': 'Lists: the six kinds of list entry.',
  'public/list-item.html': 'One Lists entry.',
  'public/content.html': 'Content: the seven kinds of content entry.',
  'public/content-item.html': 'One Content entry.',
  'public/users.html': 'Every person across the feeds, merged by email.',
  'public/team.html': 'The team, active and suspended.',
  'public/team-member.html': 'One team member.',
  'public/favorites.html': 'The starred items, grouped by source.',
  'public/profile.html': 'The account summary and its editor.',
  'public/settings.html': 'Theme, language, accent, page size and the view per section.',
  'public/devtools.html': 'The styleguide and the developer tools, behind a lock.',
  'public/login.html': 'Sign in, and create an account, in two tabs.',
  'public/register.html': 'Create an account on its own page.',
};

const ASSET_ROLES = {
  'public/favicon.svg': 'The tab icon.',
  'src/tailwind/input.css': 'Tailwind entry: theme tokens and the utilities the markup uses. Compiled to public/css/tailwind.css.',
  'public/css/main.css': 'Compiled from src/scss/main.scss by npm run build:scss. Generated: edit the SCSS instead.',
  'public/css/tailwind.css': 'Compiled from src/tailwind/input.css by npm run build:tw. Generated.',
  'public/vendor/fonts/fonts.css': 'The @font-face rules for the self-hosted families.',
};

const SCSS_ROLES = {
  '_variables.scss': 'The tokens: colours, radii, spacing, shadows, breakpoints, z-index layers.',
  '_functions.scss': 'The two helpers: a rem conversion and a colour with an alpha channel.',
  '_mixins.scss': 'The breakpoint mixin and the repeated rules (focus ring, truncation, card surface).',
  '_index.scss': 'Forwards the three abstract partials so a component writes @use "../abstracts" as *.',
  '_root.scss': 'The custom properties on :root, including the accent variable every component reads.',
  '_typography.scss': 'The type scale, the font stacks and the heading rules.',
  '_helpers.scss': 'The small utility classes the markup relies on.',
  '_accents.scss': 'The five accent colours, as the [data-accent] overrides.',
  '_sidebar.scss': 'The navigation column, and the drawer it becomes below the tablet breakpoint.',
  '_header.scss': 'The page header row: title, drawer button and account chip.',
  '_shell.scss': 'The grid that holds the sidebar, the header and the page body, plus the backdrop.',
  '_dark.scss': 'The dark theme overrides, keyed off [data-theme="dark"].',
  '_bootstrap-bridge.scss': 'The rules that make Bootstrap components follow this design.',
  '_auth.scss': 'The sign-in and registration page.',
  '_dashboard.scss': 'The dashboard tiles and the recent list.',
  '_devtools.scss': 'The styleguide page and its lock.',
  '_entries.scss': 'The Lists, Content and My Feeds pages.',
  '_favorites.scss': 'The favourites groups and rows.',
  '_feeds.scss': 'The feeds page: tabs, the source note and the item list.',
  '_profile.scss': 'The profile summary, the editor and the picture grid.',
  '_settings.scss': 'The settings rows and their controls.',
  '_team.scss': 'The team tables and the member page.',
  '_users.scss': 'The users table and the row that expands under a person.',
  '_badge.scss': 'The small tag and status badges.',
  '_button.scss': 'The button variants and their states.',
  '_card.scss': 'The card surface and its head and body.',
  '_empty-state.scss': 'The block shown for an empty list or a failed request.',
  '_form.scss': 'Fields, labels, errors, selects and the toolbar search box.',
  '_gate.scss': 'The panel a visitor sees instead of an account page.',
  '_item.scss': 'The item card and row: picture, title, star, tags, price.',
  '_list-item.scss': 'The detail page of one entry.',
  '_lock.scss': 'The panel that asks for the devtools unlock word.',
  '_media.scss': 'The picture picker: slots, the add button and the controls.',
  '_modal.scss': 'The dialog, its backdrop and its action row.',
  '_pagination.scss': 'The pager under a list.',
  '_rating.scss': 'The five-star rating.',
  '_settings.scss': 'The settings control rows.',
  '_skeleton.scss': 'The loading placeholders.',
  '_storage.scss': 'The devtools storage table.',
  '_switcher.scss': 'The theme, language and accent switchers.',
  '_table.scss': 'The data tables.',
  '_toast.scss': 'The toast host and its messages.',
  '_view-switch.scss': 'The list/grid switch.',
};

const VENDOR_ROLES = {
  'public/vendor/bootstrap': 'Bootstrap 5.3 CSS and bundle (with Popper). Third-party, unmodified.',
  'public/vendor/jquery': 'jQuery 3.7.1 minified. Third-party, unmodified; loaded by the one page that uses it.',
  'public/vendor/fonts': 'Self-hosted font files: Inter, Roboto, Lato, Nunito, Montserrat, Open Sans, Poppins, plus a Material Symbols fallback. Third-party, unmodified.',
};

/**
 * The banner comment at the top of a source file: its one-line title and the paragraph under it.
 * Used by: tools/docmap.mjs:1396 (fileBanner())
 */
function fileBanner(file) {
  const lines = file.lines;
  if (!lines[0] || !/^\/\/ =+$/.test(lines[0].trim())) {
    if (lines[0] && /^# =+$/.test(lines[0].trim())) {
      // Python banner, same shape with #
    } else return { title: '', description: '' };
  }
  const mark = lines[0].trim().startsWith('#') ? '#' : '//';
  const out = [];
  for (let i = 1; i < lines.length && i < 20; i++) {
    const t = lines[i].trim();
    if (t.startsWith(`${mark} ====`)) break;
    if (!t.startsWith(mark)) break;
    out.push(t.slice(mark.length).trim());
  }
  const first = out.shift() ?? '';
  return { title: first.replace(/^js\//, ''), description: out.filter(Boolean).join(' ') };
}

/**
 * A markdown link to one line of one file, the form that works on GitHub and in the VS Code preview.
 * Used by: tools/docmap.mjs:1310 (mdLink()), tools/docmap.mjs:1407 (mdLink())
 */
const mdLink = (path, line, text) => `[${text ?? `${basename(path)}:${line}`}](${path}#L${line})`;

/**
 * The first part of a symbol's purpose, short enough for one table cell in the map.
 * Used by: not called anywhere in this project
 */
function purposeOf(entry) {
  const text = entry.body.join(' ').replace(/\s+/g, ' ').trim();
  return text.length > 220 ? `${text.slice(0, 217)}...` : text;
}

/**
 * The Used by cell of the map's table: up to three linked call sites.
 * Used by: not called anywhere in this project
 */
function usageCell(project, entry, limit = 3) {
  // Anonymous per-item callback for the list.filter(), inside usageCell.
  const hits = findUsages(project, entry.file, entry.symbol).filter((h) => h.kind !== 'import');
  if (!hits.length) return 'not called anywhere';
  // Anonymous per-item callback for hits.map(), inside usageCell.
  const shown = hits.slice(0, limit).map((h) => mdLink(h.file, h.line, `${basename(h.file)}:${h.line}`));
  const rest = hits.length - shown.length;
  return shown.join(', ') + (rest > 0 ? ` +${rest}` : '');
}

/**
 * Builds the whole code map: how to read it, how a page starts, the folders, the pages, every file with its
 * symbols, and what is not covered.
 * Used by: not called anywhere in this project
 */
function mapText(project) {
  const symbols = collectSymbols(project);
  const byFile = new Map();
  for (const entry of symbols) {
    if (!byFile.has(entry.path)) byFile.set(entry.path, []);
    byFile.get(entry.path).push(entry);
  }
  const out = [];
  /**
   * Appends one line to the map being built.
   * Used by: tools/docmap.mjs:32 (p (passed as a value)), tools/docmap.mjs:464 (p (passed as a value)), tools/docmap.mjs:466 (p (passed as a value)), tools/docmap.mjs:468 (p (passed as a value)), +133 more in docs/CODE-MAP.md
   */
  const p = (line = '') => out.push(line);
  // Anonymous per-item callback for symbols.filter(), inside p.
  const functionCount = symbols.filter((s) => s.symbol.kind !== 'class').length;
  // Anonymous per-item callback for symbols.filter(), inside p.
  const classCount = symbols.filter((s) => s.symbol.kind === 'class').length;

  p('# DevBoard - code map');
  p();
  p('Every folder and every file in this project, and every function with a line link to where it');
  p('runs. The same information sits in the code as a doc comment above each function, so you can');
  p('read it where you are editing.');
  p();
  let anonTotal = 0;
  for (const [path, file] of project.files) if (!path.endsWith('.py')) anonTotal += scanAnonymous(file).length;
  p(`This map covers ${symbols.length} named symbols: ${functionCount} functions and ${classCount} classes, plus`);
  p(`${anonTotal} anonymous callbacks, across ${project.files.size} source files and ${project.pages.size} pages. It is generated from the code by`);
  p('`node tools/docmap.mjs --write`; the check mode proves the links still point at the right line.');
  p();
  p('## How to use the links');
  p();
  p('| Where you are | What works |');
  p('| --- | --- |');
  p('| This file on GitHub | Every link below opens the file at that line. |');
  p('| This file in VS Code preview | Same, through the built-in markdown preview. |');
  p('| A comment in the source | `public/js/core/star.js:43` is clickable with Ctrl/Cmd+click; VS Code resolves it from the project root. A bare `Owner.method` in the same comment is the symbol to search for when the line has moved. |');
  p();
  p('Line numbers move when the file changes. `node tools/docmap.mjs --check` reports every link');
  p('whose line no longer holds the symbol, and `--write` refreshes them all, in the code and here.');
  p();
  p('## How a page starts');
  p();
  p('1. The HTML page loads its scripts in order (see each page below). `js/core/*` first: they register themselves on `window.DB`.');
  p('2. `js/pages/<name>.js` defines one class that extends `BasePage` and ends with `DB.BasePage.boot(PageClass)`.');
  p('3. `BasePage.boot` waits for the DOM and calls `start()` on a new instance.');
  p('4. `start()` builds the shell (`Layout.mount`), translates the static text (`I18n.apply`), checks the sign-in gate (`guard`), then calls the page\'s `mount()` and `bind()`.');
  p('5. `mount()` paints; `bind()` attaches listeners, usually one delegated listener per page root.');
  p();
  p('## Folders');
  p();
  p('| Folder | What lives there |');
  p('| --- | --- |');
  for (const [dir, role] of Object.entries(DIR_ROLES)) p(`| \`${dir === '.' ? 'project root' : dir}/\` | ${role} |`);
  p();
  p('## Pages');
  p();
  p('| Page | What it shows | Scripts it loads |');
  p('| --- | --- | --- |');
  for (const [path, role] of Object.entries(PAGE_ROLES)) {
    const page = project.pages.get(path);
    // Anonymous per-item callback for page.scripts.map(), inside p.
    const scripts = page ? page.scripts.map((s) => `\`${s.src}\``).join('<br>') : '';
    p(`| ${mdLink(path, 1, path.replace('public/', ''))} | ${role} | ${scripts} |`);
  }
  p();
  p('Each page also loads the six `js/core` files it needs; the list above is the exact order from the file itself.');
  p();
  p('## Source files and their functions');
  p();
  p('Each section below is one file. The table lists its classes and functions in file order, with');
  p('the line each one starts on and up to three places it is used.');
  p();
  const codeFiles = [...project.files.keys()].sort();
  for (const path of codeFiles) {
    const file = project.files.get(path);
    const banner = fileBanner(file);
    const entries = byFile.get(path) ?? [];
    p(`### \`${path}\``);
    p();
    if (banner.description) p(`> ${banner.description}`);
    else if (ROOT_FILES[path]) p(`> ${ROOT_FILES[path]}`);
    if (banner.description || ROOT_FILES[path]) p();
    if (path.startsWith('public/js/')) {
      const pages = pagesLoading(project, path);
      if (pages.length) {
        // Anonymous per-item callback for pages.map(), inside p.
        const shown = pages.slice(0, 3).map((x) => mdLink(x.page, x.line, x.page.replace('public/', '')));
        const rest = pages.length - shown.length;
        p(`Loaded by: ${shown.join(', ')}${rest > 0 ? ` and ${rest} more page${rest === 1 ? '' : 's'}` : ''}`);
        p();
      }
    }
    if (!entries.length) {
      p('No functions: this file is constants or data only.');
      p();
      continue;
    }
    p('| Symbol | Line | What it does | Used by |');
    p('| --- | --- | --- | --- |');
    for (const entry of entries) {
      const name = entry.symbol.kind === 'class' ? `**${entry.key}** (class)` : entry.key;
      p(`| \`${name}\` | ${mdLink(path, entry.symbol.line, String(entry.symbol.line))} | ${purposeOf(entry)} | ${usageCell(project, entry)} |`);
    }
    p();
  }
  p('## Anonymous callbacks');
  p();
  p(`${anonTotal} functions in this project have no name of their own: the arrow handed to an`);
  p('`addEventListener`, the per-item callback of a `map`, the `then()` of a promise, the module');
  p('wrapper at the top of every file. Each one carries a single line comment above the statement it');
  p('starts, saying what fires it and which named function it lives in:');
  p();
  p('```js');
  p('// Anonymous click listener on this.root, inside ProfilePage.bind.');
  p('```');
  p();
  p('`grep -rn "// Anonymous" public/js` lists them all. Counts per file:');
  p();
  p('| File | Anonymous functions |');
  p('| --- | --- |');
  for (const path of [...project.files.keys()].sort()) {
    if (path.endsWith('.py')) continue;
    const n = scanAnonymous(project.files.get(path)).length;
    if (n) p(`| \`${path}\` | ${n} |`);
  }
  p();
  p('## Styles');
  p();
  p('The stylesheets are compiled, so there are no functions to document here: each partial owns one');
  p('component or one page. Edit the partial, then run `npm run build:scss`.');
  p();
  p('| Partial | What it styles |');
  p('| --- | --- |');
  // Anonymous per-item callback for project.all.filter(), inside p.
  for (const path of project.all.filter((x) => x.startsWith('src/scss/') && x.endsWith('.scss'))) {
    const role = SCSS_ROLES[basename(path)] ?? (basename(path) === 'main.scss' ? 'The entry that imports every partial in order.' : '');
    p(`| \`${path}\` | ${role || 'Part of the stylesheet'} |`);
  }
  p();
  p('## Project files');
  p();
  p('| File | What it is |');
  p('| --- | --- |');
  for (const [path, role] of Object.entries(ROOT_FILES)) p(`| \`${path}\` | ${role} |`);
  for (const [path, role] of Object.entries(ASSET_ROLES)) {
    if (path.startsWith('public/css')) continue;
    p(`| \`${path}\` | ${role} |`);
  }
  p();
  p('## Third-party, generated and binary files');
  p();
  p('These are in the project and are listed here so nothing is unaccounted for, but they are not');
  p('hand-edited and carry no doc comments: a change belongs in the source they are built from, or in');
  p('the library it came from.');
  p();
  p('| Path | What it is | How it is produced |');
  p('| --- | --- | --- |');
  for (const [dir, role] of Object.entries(VENDOR_ROLES)) p(`| \`${dir}/\` | ${role} | Copied in unmodified. |`);
  p(`| \`screenshots/\` | ${project.all.filter((x) => x.startsWith('screenshots/')).length} PNG screenshots of every page and state. | \`npm run shots\` (tools/screenshots.mjs). |`);
  for (const [path, role] of Object.entries(ASSET_ROLES)) {
    const how = path.endsWith('.css') && path.startsWith('public/css') ? 'Build output.' : path.startsWith('src/tailwind') ? 'Source.' : 'Hand-written.';
    p(`| \`${path}\` | ${role} | ${how} |`);
  }
  // Anonymous per-item callback for project.all.filter(), inside p.
  const fonts = project.all.filter((x) => x.startsWith('public/vendor/fonts/') && x.endsWith('.woff2'));
  p(`| \`public/vendor/fonts/ui/*.woff2\` | ${fonts.length} font files. | Third-party. |`);
  p();
  p('## What this map does not cover');
  p();
  p('- **Anonymous callbacks.** A `() => {}` passed straight into `addEventListener`, `map` or a props');
  p('  object is not listed on its own. Its enclosing named function documents it ("binds the click');
  p('  handler", "paints one row"), and that function carries the usage links.');
  p('- **Line-level references inside a string.** A selector such as `[data-star]` is matched to the');
  p('  HTML page by hand, not by this tool; the page table above lists the pages, not every attribute.');
  p('- **Third-party and generated files** listed above, which have no first-party functions.');
  p('- **CSS, HTML and JSON** have no functions, so they are described by role rather than annotated.');
  p();
  p('## Keeping this true');
  p();
  p('```bash');
  p('node tools/docmap.mjs          # verify every link and the coverage of the map');
  p('node tools/docmap.mjs --write  # rewrite the Used by lines and this file');
  p('```');
  p();
  p('The check fails when a function has no doc comment, when a link points past the end of a file,');
  p('or when the line it names no longer holds the symbol it claims.');
  return out.join('\n');
}

// ---------- verification ----------
/**
 * Every problem with the comments and the map: a missing doc block, a link past the end of a file, a line
 * that no longer holds the symbol.
 * Used by: tools/docmap.mjs:1611 (checkProject()), tools/docmap.mjs:1622 (checkProject())
 */
function checkProject(project) {
  const issues = [];
  const symbols = collectSymbols(project);
  for (const entry of symbols) {
    if (!entry.doc) { issues.push(`${entry.path}: ${entry.key} has no doc comment above it`); continue; }
    if (!entry.usedBy) { issues.push(`${entry.path}: ${entry.key} has no "Used by:" line`); continue; }
    for (const m of entry.usedBy.matchAll(/([\w./-]+\.(?:m?js|py|html)):(\d+)/g)) {
      const [, refPath, refLine] = m;
      const target = project.files.get(refPath) ?? project.pages.get(refPath);
      if (!target) { issues.push(`${entry.path}: ${entry.key} points at a missing file ${refPath}`); continue; }
      const lineText = target.lines[refLine - 1];
      if (lineText === undefined) { issues.push(`${entry.path}: ${entry.key} points past the end of ${refPath}:${refLine}`); continue; }
      if (!lineText.trim()) { issues.push(`${entry.path}: ${entry.key} points at the blank line ${refPath}:${refLine}`); continue; }
      const bare = entry.symbol.name.replace(/^#/, '');
      const ok = entry.symbol.kind === 'constructor'
        ? new RegExp(`new\\s+[\\w.]*${entry.symbol.owner}\\b|super\\(|boot\\(`).test(lineText)
        : lineText.includes(bare);
      if (!ok) {
        issues.push(`${entry.path}: ${entry.key} points at ${refPath}:${refLine}, which reads "${lineText.trim().slice(0, 60)}"`);
      }
    }
  }
  for (const [path, file] of project.files) {
    if (path.endsWith('.py')) continue;
    const anon = scanAnonymous(file);
    // Anonymous per-item callback for anon.map(), inside checkProject.
    const anonLines = new Set(anon.map((a) => a.line));
    for (const entry of anon) {
      const above = (file.lines[entry.line - 2] ?? '').trim();
      if (!above.startsWith(ANON_PREFIX.trim())) {
        issues.push(`${path}:${entry.line} anonymous function has no "// Anonymous" line above it`);
      }
    }
    // Anonymous per-item callback for file.lines.forEach(), inside checkProject.
    file.lines.forEach((text, i) => {
      if (!text.trim().startsWith(ANON_PREFIX.trim())) return;
      if (!anonLines.has(i + 2)) issues.push(`${path}:${i + 1} has a "// Anonymous" line but no anonymous function below it`);
    });
  }

  const mapPath = join(ROOT, 'CODE-MAP.md');
  if (!existsSync(mapPath)) {
    issues.push('CODE-MAP.md is missing');
  } else {
    const map = readFileSync(mapPath, 'utf8');
    for (const m of map.matchAll(/\]\(([\w./-]+)#L(\d+)\)/g)) {
      const [, refPath, refLine] = m;
      const target = project.files.get(refPath) ?? project.pages.get(refPath);
      if (!target) { issues.push(`CODE-MAP.md links to a missing file ${refPath}`); continue; }
      if (!target.lines[Number(refLine) - 1]) issues.push(`CODE-MAP.md links past the end of ${refPath}#L${refLine}`);
    }
    for (const entry of symbols) {
      const needle = `\`${entry.key}\``;
      const classNeedle = `\`**${entry.key}** (class)\``;
      if (!map.includes(needle) && !map.includes(classNeedle)) issues.push(`CODE-MAP.md does not list ${entry.key}`);
    }
  }
  return issues;
}

/**
 * Reads the mode from the command line and runs the check, the write or the dump.
 * Used by: tools/docmap.mjs:1633 (main())
 */
function main() {
  const argv = process.argv.slice(2);
  const project = loadProject();

  if (argv.includes('--symbols')) {
    for (const [path, f] of project.files) {
      for (const c of f.classes) if (c.name !== '(anonymous)') console.log(`${path}::${c.name}\tclass\t${c.line}`);
      for (const fn of f.functions) console.log(`${path}::${fn.owner ? `${fn.owner}.${fn.name}` : fn.name}\t${fn.kind}\t${fn.line}`);
    }
    return;
  }

  if (argv.includes('--anon-dump')) {
    let total = 0;
    for (const [path, file] of project.files) {
      const list = scanAnonymous(file);
      if (!list.length) continue;
      total += list.length;
      console.log(`\n## ${path} (${list.length})`);
      for (const entry of list) console.log(`  ${entry.line}\t${anonLine(file, entry)}`);
    }
    console.log(`\nanonymous functions: ${total}`);
    return;
  }

  if (argv.includes('--write')) {
    const anon = writeAnonComments(project);
    const changed = writeUsedBy(loadProject());
    console.log(`anonymous comments: ${anon}`);
    const fresh = loadProject();
    writeFileSync(join(ROOT, 'CODE-MAP.md'), `${mapText(fresh)}\n`);
    const issues = checkProject(loadProject());
    console.log(`used-by lines rewritten: ${changed}`);
    console.log('CODE-MAP.md written');
    if (issues.length) {
      console.log(`still ${issues.length} issue(s):`);
      for (const issue of issues.slice(0, 40)) console.log(`  ${issue}`);
      process.exitCode = 1;
    }
    return;
  }

  const issues = checkProject(project);
  if (issues.length) {
    console.log(`${issues.length} issue(s):`);
    for (const issue of issues.slice(0, 60)) console.log(`  ${issue}`);
    process.exitCode = 1;
  } else {
    const symbols = collectSymbols(project);
    console.log(`ok: ${symbols.length} symbols documented, every link resolves, CODE-MAP.md lists them all`);
  }
}

if (process.argv[1] && process.argv[1].endsWith('docmap.mjs')) main();

#!/usr/bin/env node
/**
 * check-instrument-site.mjs — Zero-dependency static structural & AEO verifier
 * Usage:
 *   node scripts/check-instrument-site.mjs <site-dir> [--skip=draft.html] [--strict-warnings]
 *
 * Verifies across all .html, .css, and .js files in <site-dir>:
 *   1. Balanced CSS braces (ignoring comments & string literals) + reduced-motion rule check
 *   2. JavaScript syntax validity (vm.Script + node --check fallback for ES modules)
 *   3. Duplicate HTML element IDs, broken local href/src paths, missing #anchor & aria-labelledby targets
 *   4. Valid Schema.org JSON-LD (<script type="application/ld+json">) blocks
 *   5. Inline favicon presence (prevents silent /favicon.ico 404s)
 *   6. Shared <header>, mobile <dialog popover>, and <footer> consistency across multi-page sets
 *   7. Anti-slop warnings (pictographic emojis in headings, neon/purple multi-stop gradients)
 */

import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { dirname, join, resolve, relative, extname } from 'node:path';
import { Script } from 'node:vm';
import { execFileSync } from 'node:child_process';

const args = process.argv.slice(2);
const rootArg = args.find((a) => !a.startsWith('--'));
if (!rootArg) {
  console.error('Usage: node check-instrument-site.mjs <site-dir> [--skip=a.html,b.html] [--strict-warnings]');
  process.exit(2);
}

const ROOT = resolve(rootArg);
if (!existsSync(ROOT) || !statSync(ROOT).isDirectory()) {
  console.error(`FAIL  Directory does not exist: ${ROOT}`);
  process.exit(2);
}

const skipArg = args.find((a) => a.startsWith('--skip='));
const SKIP = new Set((skipArg ? skipArg.slice('--skip='.length) : '').split(',').map((s) => s.trim()).filter(Boolean));
const STRICT_WARNINGS = args.includes('--strict-warnings');

const IGNORE_DIRS = new Set([
  'node_modules',
  '.git',
  '.next',
  '.astro',
  'dist',
  'build',
  'out',
  'coverage',
  'skills',
  '.agents',
  '.claude',
  'shots',
  '.qa-shots',
  'review'
]);

const htmlFiles = [];
const cssFiles = [];
const jsFiles = [];

(function walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.') && entry.name !== '.') continue;
    if (entry.isDirectory()) {
      if (IGNORE_DIRS.has(entry.name) || entry.name.startsWith('_')) continue;
      walk(join(dir, entry.name));
    } else if (entry.isFile()) {
      if (SKIP.has(entry.name)) continue;
      const full = join(dir, entry.name);
      const ext = extname(entry.name).toLowerCase();
      if (ext === '.html') htmlFiles.push(full);
      else if (ext === '.css') cssFiles.push(full);
      else if (ext === '.js' || ext === '.mjs') jsFiles.push(full);
    }
  }
})(ROOT, true);

const cache = new Map();
const read = (f) => {
  if (!cache.has(f)) cache.set(f, readFileSync(f, 'utf8'));
  return cache.get(f);
};
const rel = (f) => relative(ROOT, f).replace(/\\/g, '/') || '.';

const errors = [];
const warnings = [];

/* ---------- 1. CSS Brace Balance & Anti-Slop Checks ---------- */
function checkCssBraces(source) {
  let depth = 0;
  let i = 0;
  const n = source.length;
  while (i < n) {
    const ch = source[i];
    const next = source[i + 1];
    if (ch === '/' && next === '*') {
      const end = source.indexOf('*/', i + 2);
      if (end === -1) return { ok: false, reason: 'Unclosed /* comment' };
      i = end + 2;
      continue;
    }
    if (ch === '"' || ch === "'") {
      const quote = ch;
      i++;
      while (i < n && source[i] !== quote) {
        if (source[i] === '\\') i++;
        i++;
      }
      i++;
      continue;
    }
    if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth < 0) return { ok: false, reason: 'Unexpected closing brace "}"' };
    }
    i++;
  }
  return depth === 0
    ? { ok: true }
    : { ok: false, reason: `Unclosed "{" (${depth} remaining at EOF)` };
}

let hasReducedMotionRule = false;
for (const file of cssFiles) {
  const css = read(file);
  const res = checkCssBraces(css);
  if (!res.ok) {
    errors.push(`${rel(file)}: CSS syntax error — ${res.reason}`);
  }
  if (/prefers-reduced-motion\s*:\s*reduce/.test(css)) {
    hasReducedMotionRule = true;
  }
  if (/linear-gradient\([^)]*(?:#[a-f0-9]{3,8}|purple|violet|cyan|magenta)[^)]*(?:cyan|pink|violet|#ec4899|#8b5cf6|#06b6d4)/i.test(css)) {
    warnings.push(`${rel(file)}: Detected multi-stop purple/cyan/pink gradient (violates anti-slop palette contract)`);
  }
}

if (cssFiles.length > 0 && !hasReducedMotionRule) {
  warnings.push('CSS: No @media (prefers-reduced-motion: reduce) rule found across stylesheets');
}

/* ---------- 2. JavaScript Syntax Validation ---------- */
for (const file of jsFiles) {
  const code = read(file);
  const isModule = file.endsWith('.mjs') || /\b(?:import|export)\s/.test(code);
  if (!isModule) {
    try {
      new Script(code, { filename: rel(file) });
    } catch (err) {
      errors.push(`${rel(file)}: JS syntax error — ${err.message.split('\n')[0]}`);
    }
  } else {
    try {
      execFileSync(process.execPath, ['--check', file], { stdio: 'pipe' });
    } catch (err) {
      const msg = (err.stderr ? err.stderr.toString() : err.message).trim().split('\n').slice(-1)[0];
      errors.push(`${rel(file)}: Module syntax error — ${msg}`);
    }
  }
}

/* ---------- 3. HTML Links, IDs, JSON-LD, Favicon & Anti-Slop ---------- */
const stripInert = (html) =>
  html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|style|pre|code|textarea)\b[\s\S]*?<\/\1>/gi, '');

const pageIds = new Map();
let totalLinksChecked = 0;
let totalJsonLdChecked = 0;

// Allowed technical arrows/symbols; warn on cartoon pictographs in headings
const EMOJI_RE = /\p{Extended_Pictographic}/u;

for (const file of htmlFiles) {
  const raw = read(file);
  const live = stripInert(raw);

  // Collect & check duplicate IDs
  const ids = new Set();
  for (const m of live.matchAll(/\bid=["']([^"']+)["']/g)) {
    const id = m[1];
    if (ids.has(id)) {
      errors.push(`${rel(file)}: Duplicate id="${id}"`);
    }
    ids.add(id);
  }
  pageIds.set(file, ids);

  // Validate JSON-LD blocks
  const ldBlocks = [...raw.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
  for (const block of ldBlocks) {
    totalJsonLdChecked++;
    try {
      JSON.parse(block[1]);
    } catch (err) {
      errors.push(`${rel(file)}: Invalid JSON-LD — ${err.message}`);
    }
  }
  if (ldBlocks.length === 0) {
    warnings.push(`${rel(file)}: No <script type="application/ld+json"> block found (recommended for AEO)`);
  }

  // Inline or explicit favicon check
  if (!/<link\b[^>]*rel=["'](?:shortcut\s+)?icon["']/i.test(raw)) {
    warnings.push(`${rel(file)}: Missing <link rel="icon"> in <head> (causes /favicon.ico 404s)`);
  }

  // Heading emoji check
  for (const hm of live.matchAll(/<(h[1-4])\b[^>]*>([\s\S]*?)<\/\1>/gi)) {
    const text = hm[2].replace(/<[^>]+>/g, '').trim();
    if (EMOJI_RE.test(text)) {
      warnings.push(`${rel(file)}: Pictographic emoji found inside <${hm[1]}> ("${text.slice(0, 48)}")`);
    }
  }
}

// Second pass: local href/src targets, #hash anchors, and aria-labelledby
for (const file of htmlFiles) {
  const live = stripInert(read(file));
  const ownIds = pageIds.get(file);

  for (const m of live.matchAll(/\baria-labelledby=["']([^"']+)["']/g)) {
    for (const refId of m[1].trim().split(/\s+/)) {
      if (refId && !ownIds.has(refId)) {
        errors.push(`${rel(file)}: aria-labelledby references missing #${refId}`);
      }
    }
  }

  for (const m of live.matchAll(/\b(?:href|src)=["']([^"']*)["']/g)) {
    const rawUrl = m[1].trim();
    if (!rawUrl || rawUrl === '#' || /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(rawUrl)) continue;
    totalLinksChecked++;

    const [pathPart, hashPart] = rawUrl.split('#');
    const cleanPath = pathPart ? decodeURIComponent(pathPart.split('?')[0]) : '';
    let targetFile = cleanPath ? resolve(dirname(file), cleanPath) : file;

    if (existsSync(targetFile) && statSync(targetFile).isDirectory()) {
      targetFile = join(targetFile, 'index.html');
    }

    if (!existsSync(targetFile)) {
      errors.push(`${rel(file)}: Broken local reference "${rawUrl}"`);
      continue;
    }

    if (hashPart && targetFile.endsWith('.html')) {
      const targetIds = pageIds.get(targetFile) || new Set([...stripInert(read(targetFile)).matchAll(/\bid=["']([^"']+)["']/g)].map((x) => x[1]));
      if (!targetIds.has(hashPart)) {
        errors.push(`${rel(file)}: "${rawUrl}" points to missing #${hashPart} in ${rel(targetFile)}`);
      }
    }
  }
}

/* ---------- 4. Multi-Page Shared Chrome Consistency ---------- */
const normalizeChrome = (fragment) =>
  fragment
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/\saria-current=["'][^"']*["']/g, '')
    .replace(/\s+/g, ' ')
    .trim();

const pickHeader = (html) => {
  const siteHeader = html.match(/<header\b[^>]*class=["'][^"']*site-header[^"']*["'][^>]*>[\s\S]*?<\/header>/i);
  if (siteHeader) return normalizeChrome(siteHeader[0]);
  const firstHeader = html.match(/<header\b[\s\S]*?<\/header>/i);
  return normalizeChrome(firstHeader ? firstHeader[0] : '');
};

const pickDrawer = (html) => {
  const dialogs = html.match(/<dialog\b[\s\S]*?<\/dialog>/gi) || [];
  const navDialog = dialogs.find((d) => /<nav\b/i.test(d)) || '';
  return normalizeChrome(navDialog);
};

const pickFooter = (html) => {
  const siteFooter = html.match(/<footer\b[^>]*class=["'][^"']*site-footer[^"']*["'][^>]*>[\s\S]*?<\/footer>/i);
  if (siteFooter) return normalizeChrome(siteFooter[0]);
  const allFooters = html.match(/<footer\b[\s\S]*?<\/footer>/gi) || [];
  return normalizeChrome(allFooters.length ? allFooters[allFooters.length - 1] : '');
};

const pagesByDir = new Map();
for (const f of htmlFiles) {
  const d = dirname(f);
  if (!pagesByDir.has(d)) pagesByDir.set(d, []);
  pagesByDir.get(d).push(f);
}

let setsChecked = 0;
for (const [dir, pages] of pagesByDir.entries()) {
  const home = pages.find((p) => p.endsWith('index.html'));
  if (!home || pages.length < 2) continue;
  setsChecked++;

  const baseHtml = read(home);
  const wantHeader = pickHeader(baseHtml);
  const wantDrawer = pickDrawer(baseHtml);
  const wantFooter = pickFooter(baseHtml);

  for (const p of pages) {
    if (p === home) continue;
    const pHtml = read(p);
    if (wantHeader && pickHeader(pHtml) !== wantHeader) {
      errors.push(`${rel(p)}: Shared <header> markup differs from ${rel(home)}`);
    }
    if (wantDrawer && pickDrawer(pHtml) !== wantDrawer) {
      errors.push(`${rel(p)}: Shared mobile <dialog> drawer differs from ${rel(home)}`);
    }
    if (wantFooter && pickFooter(pHtml) !== wantFooter) {
      errors.push(`${rel(p)}: Shared <footer> markup differs from ${rel(home)}`);
    }
  }
}

/* ---------- 5. Report & Exit Code ---------- */
for (const w of warnings) {
  console.log(`WARN  ${w}`);
}
for (const e of errors) {
  console.error(`FAIL  ${e}`);
}

const failed = errors.length > 0 || (STRICT_WARNINGS && warnings.length > 0);
if (failed) {
  console.error(
    `\nSummary: ${errors.length} error(s), ${warnings.length} warning(s) across ${htmlFiles.length} HTML, ${cssFiles.length} CSS, ${jsFiles.length} JS files.`
  );
  process.exit(1);
}

console.log(
  `PASS  ${htmlFiles.length} HTML, ${cssFiles.length} CSS, ${jsFiles.length} JS files verified ` +
    `(${totalLinksChecked} local refs, ${totalJsonLdChecked} JSON-LD blocks, ${setsChecked} page set${setsChecked === 1 ? '' : 's'}, ${warnings.length} warning${warnings.length === 1 ? '' : 's'}).`
);

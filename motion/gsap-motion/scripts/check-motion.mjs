#!/usr/bin/env node
// check-motion.mjs: headless checks for a GSAP page.
//
//   node check-motion.mjs path/to/index.html [--ready=html.mk-ready] [--out=dir]
//        [--reveal=".hero h1,.my-card"]  extra selectors for custom reveals (added to the stuck check)
//        [--at=0,1800,4200]              settled screenshots: scroll to each y, wait --settle ms (2000)
//        [--drop=SplitText]              plugin to block in the missing-plugin pass
//
// Needs Playwright in the current project (pnpm add -D playwright &&
// pnpm exec playwright install chromium). Checks, at 1440 and 390 wide:
//   1. no page errors or console errors (missing media files are listed apart)
//   2. no horizontal page scroll; every path-follow section built its line
//   3. after scrolling through, nothing hidden by the motion layer stays hidden
//   4. reduced motion: nothing hidden, nothing pinned, no video loaded
//   5. 1440 -> 700 -> 1440: ScrollTrigger count and DOM size return to the start
//   6. CDN blocked: nothing hidden after the failsafe (fail open)
//   7. SplitText blocked (--drop=SplitText): page still readable after scrolling
// Writes viewport screenshots at a few scroll depths to --out.
import { createRequire } from 'node:module';
import path from 'node:path';
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';

const args = Object.fromEntries(process.argv.slice(2).filter((a) => a.startsWith('--')).map((a) => { const [k, v] = a.slice(2).split('='); return [k, v ?? true]; }));
const file = process.argv.slice(2).find((a) => !a.startsWith('--'));
if (!file) { console.error('usage: node check-motion.mjs page.html [--ready=selector] [--out=dir]'); process.exit(2); }
const ready = args.ready || 'html.mk-ready';
const out = args.out || 'motion-check';
const REVEALS = ['[data-rise]', '[data-split-center]', '[data-read-along]', '[data-bounce]', '[data-stagger-in]', ...(args.reveal ? String(args.reveal).split(',') : [])].join(',');
const settle = +(args.settle || 2000);
fs.mkdirSync(out, { recursive: true });

let chromium;
try { ({ chromium } = createRequire(path.join(process.cwd(), 'package.json'))('playwright')); }
catch { console.error('Playwright not found in this project. Run: pnpm add -D playwright && pnpm exec playwright install chromium'); process.exit(2); }

const url = pathToFileURL(path.resolve(file)).href;
const browser = await chromium.launch();
const problems = [];
const notes = [];

async function open(viewport, opts = {}) {
  const ctx = await browser.newContext({ viewport, reducedMotion: opts.reduce ? 'reduce' : 'no-preference' });
  const page = await ctx.newPage();
  if (opts.block) await page.route(opts.block, (r) => r.abort());
  const errors = [], missing = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && !/ERR_FILE_NOT_FOUND|Failed to load resource/.test(m.text()) && errors.push(m.text()));
  page.on('requestfailed', (r) => missing.push(r.url().split('/').slice(-2).join('/')));
  await page.goto(url);
  if (!opts.block) await page.waitForSelector(ready, { timeout: 8000, state: 'attached' }).catch(() => problems.push(`${viewport.width}: ready selector ${ready} never appeared`));
  await page.waitForTimeout(800);
  return { ctx, page, errors, missing };
}

const hiddenNow = (page) => page.evaluate(() => [...document.querySelectorAll('body *')]
  .filter((el) => { const s = getComputedStyle(el); return (s.visibility === 'hidden' || +s.opacity === 0) && el.getBoundingClientRect().height > 0 && !el.closest('[aria-hidden="true"], [data-path-mover]') && el.tagName !== 'VIDEO'; })
  .map((el) => el.tagName.toLowerCase() + (el.className && typeof el.className === 'string' ? '.' + el.className.split(' ')[0] : '') + [...el.attributes].filter((a) => a.name.startsWith('data-')).map((a) => `[${a.name}]`).join('')));

async function scrollThrough(page, shots, tag) {
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  const step = Math.round((await page.evaluate(() => innerHeight)) * 0.6);
  let n = 0;
  for (let y = 0; y <= h; y += step) {
    await page.evaluate((y) => scrollTo(0, y), y);
    await page.waitForTimeout(140);
    if (shots && n % 3 === 0) await page.screenshot({ path: path.join(out, `${tag}-${String(n).padStart(2, '0')}.png`) });
    n++;
  }
  await page.waitForTimeout(1500);
}

for (const vp of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
  const { ctx, page, errors, missing } = await open(vp);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  if (overflow > 1) problems.push(`${vp.width}: page scrolls sideways by ${overflow}px`);
  const unbuilt = await page.evaluate(() => [...document.querySelectorAll('[data-path-follow] [data-path-line]')].filter((l) => !l.getAttribute('d')).length);
  if (unbuilt) problems.push(`${vp.width}: ${unbuilt} path-follow section(s) never built (the line has no path)`);
  await scrollThrough(page, true, `w${vp.width}`);
  // Elements still hidden after being scrolled past are suspect. Rise
  // reveals reset when below the screen, so check while scrolled to the bottom
  // only those above the fold line.
  const stuck = await page.evaluate((sel) => [...document.querySelectorAll(sel)]
    .filter((el) => el.getBoundingClientRect().bottom < innerHeight && getComputedStyle(el).visibility === 'hidden').length, REVEALS);
  if (stuck) problems.push(`${vp.width}: ${stuck} reveal(s) still hidden after scrolling past`);
  if (errors.length) problems.push(`${vp.width}: errors: ${[...new Set(errors)].join(' | ')}`);
  if (args.at) for (const y of String(args.at).split(',').map(Number)) {
    await page.evaluate((y) => scrollTo(0, y), y); await page.waitForTimeout(settle);
    await page.screenshot({ path: path.join(out, `settled-w${vp.width}-y${y}.png`) });
  }
  if (missing.length) notes.push(`${vp.width}: missing files (expected until media exists): ${[...new Set(missing)].join(', ')}`);
  await ctx.close();
}

{ // reduced motion
  const { ctx, page, errors } = await open({ width: 1440, height: 900 }, { reduce: true });
  const hidden = await hiddenNow(page);
  if (hidden.length) problems.push(`reduced motion: hidden elements: ${hidden.slice(0, 8).join(', ')}`);
  const pins = await page.evaluate(() => document.querySelectorAll('.pin-spacer, .is-pinned, .is-hscroll').length);
  if (pins) problems.push(`reduced motion: ${pins} pinned element(s)`);
  const vids = await page.evaluate(() => [...document.querySelectorAll('video')].filter((v) => v.currentSrc).length);
  if (vids) problems.push(`reduced motion: ${vids} video(s) loaded`);
  if (errors.length) problems.push(`reduced motion: errors: ${errors.join(' | ')}`);
  await ctx.close();
}

{ // breakpoint round trip
  const { ctx, page, errors } = await open({ width: 1440, height: 900 });
  const count = () => page.evaluate(() => ({ st: window.ScrollTrigger ? ScrollTrigger.getAll().length : 0, nodes: document.querySelectorAll('*').length }));
  const a = await count();
  await page.setViewportSize({ width: 700, height: 900 }); await page.waitForTimeout(900);
  await page.setViewportSize({ width: 1440, height: 900 }); await page.waitForTimeout(900);
  const b = await count();
  if (a.st !== b.st) problems.push(`breakpoint round trip: ScrollTriggers ${a.st} -> ${b.st}`);
  if (Math.abs(a.nodes - b.nodes) > 2) problems.push(`breakpoint round trip: DOM nodes ${a.nodes} -> ${b.nodes} (duplicated clones or splits?)`);
  if (errors.length) problems.push(`round trip: errors: ${errors.join(' | ')}`);
  notes.push(`ScrollTriggers: ${a.st}, DOM nodes: ${a.nodes}`);
  await ctx.close();
}

{ // CDN blocked: GSAP never loads, so nothing may stay hidden
  const { ctx, page } = await open({ width: 1440, height: 900 }, { block: /cdn\.jsdelivr\.net|unpkg\.com|cdnjs\.cloudflare\.com|fonts\.(googleapis|gstatic)\.com/ });
  await page.waitForTimeout(3500);
  const hidden = (await hiddenNow(page)).filter((s) => !/mk-word/.test(s));
  if (hidden.length) problems.push(`CDN blocked: hidden elements: ${hidden.slice(0, 8).join(', ')}`);
  await ctx.close();
}

{ // one plugin missing: effects that need it must show their element as is
  const drop = args.drop || 'SplitText';
  const { ctx, page } = await open({ width: 1440, height: 900 }, { block: new RegExp(drop + '(\\.min)?\\.js') });
  await page.waitForTimeout(3500);
  await scrollThrough(page, false);
  const stuck = await page.evaluate((sel) => [...document.querySelectorAll(sel)]
    .filter((el) => el.getBoundingClientRect().bottom < innerHeight && getComputedStyle(el).visibility === 'hidden').length, REVEALS);
  if (stuck) problems.push(`${drop} missing: ${stuck} element(s) stay hidden`);
  await ctx.close();
}

await browser.close();
notes.forEach((n) => console.log('note:', n));
if (problems.length) { problems.forEach((p) => console.log('FAIL:', p)); process.exit(1); }
console.log(`PASS. Screenshots in ${out}/`);

---
name: gsap-motion
description: Build web animation with GSAP 3.13+ (ScrollTrigger, SplitText, DrawSVG, MotionPath, MorphSVG, CustomBounce, Flip, all free from the CDN) - scroll-driven showpieces, pinned and horizontal sections, text reveals, SVG line drawing, path followers, marquees, hover and pointer effects, looping background motion and video slots, plus a method and prompts for seamless looping AI video. Use this skill whenever the user wants anything animated on a web page - "animate this", "add scroll animations", "make the hero move", "GSAP", "ScrollTrigger", "parallax", "pin this section", "text reveal", "marquee", "draw the SVG", "motion design for the landing page", "make it feel alive", "animated template", "loop video for the hero" - even if they never say GSAP, and also when fixing janky, jumping, flashing or broken animations.
license: MIT
metadata:
  author: apsolut
  version: "1.0.0"
---

# GSAP motion

Turn a page into one designed piece of motion: one showpiece the visitor remembers, a few quiet supporting effects, and nothing that breaks on resize, on phones, without JS or under reduced motion.

## What is in this skill

| Need | Go to |
| --- | --- |
| Drop-in effects by data attribute (tested) | `assets/motion-kit.js` + `assets/motion-kit.css`, demo in `assets/starter.html`, attribute docs in `references/effects.md` |
| Tweens, timelines, position parameter, eases, staggers, utils, keyframes, registerEffect, control | `references/core.md` |
| ScrollTrigger: toggles, scrub, pin, off-screen reset, horizontal scroll, containerAnimation, split screen, nav colour, progress | `references/scrolltrigger.md` |
| SVG: DrawSVG, dashes, masks vs clip paths, MotionPath, MorphSVG, filters, patterns, viewBox, creating nodes | `references/svg.md` |
| Text: SplitText, masks, rise, read-along, 3D roll, rotators, split-center, stack-rise, eases as functions | `references/text.md` |
| More effect recipes not in the kit (hotspots, wipes, sawtooth, x-ray, orbit, viewBox camera, goo, pointer scroller) | `references/effects.md`, second half |
| Video slots, the seamless loop method and prompts for AI video | `references/video-loops.md` |
| Headless check: errors, sideways scroll, stuck reveals, reduced motion, breakpoint round trip | `scripts/check-motion.mjs` |

Read only the reference you need for the effect at hand.

## Workflow

1. **Find the one idea.** Before any code, write one sentence: what does the motion *say* about this subject? A night train: "the page is one night; a clock runs 19:42 to 08:10 as the lamp travels the route." A sauna: "the round: heat, sea, rest." The idea picks the showpiece. Motion with no idea is decoration and reads as generated.
2. **Pick one showpiece.** Path follower through the layout, pinned horizontal story, split screen, a scroll-scrubbed SVG drawing, a morphing shape, a camera that follows along an SVG path. One per page. If a page has two templates, give them different showpieces.
3. **Pick two to five supporting effects** that serve the reading, not compete: line rises on headings, read-along on the intro, a ticker for a live-looking detail, dashes marching on a connector, a bounce on a single sticker. Repeat the same reveal across the page rather than inventing a new one per section; consistency is what makes it feel designed.
4. **Plan loops.** Anything that should feel alive while the visitor reads (streaks, particles, marching dashes, a breathing light, background video) loops seamlessly and pauses when off screen. Code loops come first; video replaces them only once it can actually play.
5. **Build.** Start from `assets/starter.html`: copy `motion-kit.js` and `motion-kit.css` next to the page, keep the CDN tags you need, and mark up with the attributes. Write custom effects in the page's own script with the same skeleton (see "Writing a new effect").
6. **Check** with `scripts/check-motion.mjs` (below), then look at screenshots mid-animation, not just the final frames.
7. **Report** what moves and why, what was checked, and what wasn't (real phones, Safari, screen readers, real footage).

## House rules

These come up on every animated page and in every bug report. Each one prevents a specific failure, so keep them even when a shortcut looks harmless.

**Loading and visibility**
- Fail open. Hide animated elements only under a class that JS adds after GSAP has loaded (`html.mk-js`), and remove that class after a 3 s failsafe. If the CDN is blocked, the page must still read perfectly.
- Wait for `document.fonts.ready` before splitting or measuring text; web fonts change line breaks and widths. Call `ScrollTrigger.refresh()` again on `load` when images affect layout.
- Reveal with `autoAlpha` (opacity plus visibility), not opacity alone, so hidden things are not clickable.

**Structure**
- Build every effect inside `gsap.matchMedia()` (or `gsap.context()`), so crossing a breakpoint or switching reduced motion reverts tweens, triggers, splits and inline styles. Give each effect a cleanup function for the DOM it added (clones, generated spans) and the listeners it attached. Put pinned layouts in their own `mm.add()` so a breakpoint change rebuilds only them.
- Write functions that return a tween or timeline and `tl.add()` them. A timeline can have only one parent, so a function is how you reuse a sequence.
- Measure, build, revert, rebuild: anything that reads layout (paths through DOM markers, distances) lives in a `gsap.context()`, is reverted and rebuilt on a debounced (300 ms) resize, and only when the *width* changed (phones change height when the address bar moves).
- Carry state across a rebuild: read `totalProgress()`, `paused()`, `reversed()` and `timeScale()` from the old animation and apply them to the new one, or loops jump on resize.

**ScrollTrigger**
- Trigger on a static wrapper, never on the element being moved: a moving trigger records wrong start and end points on refresh.
- Reveals play on enter and reset only when fully off screen (two triggers, one animation). A reveal that reverses while still visible looks broken.
- Under `scrub`, per-item effects use a timeline of `tl.call()`s (first call at 0.01, a dummy tween at the end), so each item finishes its own tween and nothing freezes half done.
- Distances that depend on layout are functions plus `invalidateOnRefresh: true`.
- Several tweens of one target created up front need `immediateRender: false` on the later ones.

**Motion quality**
- Everything tied to one path or one scrubbed sequence uses `ease: "none"` and a shared duration, or the parts drift apart.
- Hover and pointer effects create their tween once (`fromTo`, `paused: true`) and `play()`/`reverse()`/`restart()` it. A new `from()` per event records half-finished values and shrinks.
- Pointer-driven values use `gsap.quickTo` or `quickSetter`, not `gsap.to` per event.
- Pause and resume loops by tweening `timeScale`, not with a hard `pause()`, when the visitor can see it.
- Prefer transforms and opacity. Animating width, height, top or left forces layout.
- Size whole stages with container query units (`container-type: size`, `cqw`/`cqh` in CSS and in tween values) so layout and motion scale together without resize code.

**Respect the visitor**
- `prefers-reduced-motion: reduce`: show everything at its final state, pin nothing, autoplay nothing, keep meaning (a scroll-linked clock can still update). Stillness, not a broken page.
- Loops and videos pause when off screen. Hover-only interactions get a tap or scroll fallback on touch.
- Keep text real text: split text with SplitText (it keeps `aria-label`s), never animate `<tspan>` per character; generated duplicates get `aria-hidden="true"`.

## Setup

GSAP 3.13+ and every plugin are free. Load from jsdelivr, pinned to an exact version, plugins after the core:

```html
<script src="https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/gsap.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/ScrollTrigger.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/SplitText.min.js"></script>
<!-- as needed: DrawSVGPlugin, MotionPathPlugin, MorphSVGPlugin, CustomEase, CustomBounce (needs CustomEase), Flip, Observer, ScrollToPlugin, TextPlugin, Draggable, InertiaPlugin, EasePack, GSDevTools -->
```

Don't copy `gsap.config({trialWarn: false})` from old demos; it is a leftover from when plugins were paid.

Which plugins the kit's effects need (load only these; an effect whose plugin is missing shows its element unanimated and logs a warning):

| Effects | Plugins |
| --- | --- |
| all | `gsap`, `ScrollTrigger` |
| `data-rise`, `data-read-along`, `data-split-center` | `SplitText` |
| `data-path-follow` | `MotionPathPlugin` + `DrawSVGPlugin` |
| `data-arc` | `DrawSVGPlugin` |
| `data-bounce` | `CustomEase` + `CustomBounce` |
| `data-ticker`, `data-march`, `data-jitter`, `data-stagger-in`, `data-split-screen`, `data-hscroll`, `video[data-video]` | none extra |

## Writing a new effect

Page-specific effects go in the page's own script (loaded after `motion-kit.js`), registered with `MotionKit.add`. The kit runs them after fonts are ready, inside the motion-allowed `matchMedia` context, each in its own try/catch, and reverts them with everything else, so they inherit the rules without editing the kit:

```js
MotionKit.add((fx) => {
  // 1. build (split, clone, measure): fonts are ready here
  const items = document.querySelectorAll('.card');
  // 2. a paused timeline
  const tl = gsap.timeline({ paused: true }).from(items, { y: 30, autoAlpha: 0, stagger: 0.08 });
  // 3. wire it: fx.reveal (play on enter, reset off screen; plays at once if already on screen)
  //    or a scrubbed trigger on a static wrapper; fx.whileVisible(loop, el) pauses loops off screen
  const off = fx.reveal(tl, items[0].parentElement);
  // 4. return a cleanup for anything GSAP won't revert itself (DOM you added, listeners)
  return () => off();
});
document.addEventListener('motion:ready', (e) => { /* e.detail is MotionKit; everything is built */ });
```

If a custom effect hides something before it animates, hide it under `.mk-js` in CSS (so it fails open with the rest) and add its selector to the check with `--reveal`. Effects that should exist under reduced motion too (a scroll-linked readout) go in your own `MotionKit.mm.add('(prefers-reduced-motion: reduce)', ...)` inside a `motion:ready` handler.

For effects other people will chain in their own timelines, wrap them with `gsap.registerEffect({ name, effect, defaults, extendTimeline: true })` (see core.md). One effect, one job, a few options; separate in and out effects rather than a direction flag.

## Checking

```bash
pnpm add -D playwright && pnpm exec playwright install chromium   # once per project
node <skill>/scripts/check-motion.mjs path/to/index.html --out=review/motion --at=0,1800,4200
```

It loads the page at 1440 and 390 wide, scrolls through, and fails on:
- page or console errors; sideways page scroll;
- reveals still hidden after being scrolled past (kit attributes plus any `--reveal=".a,.b"` selectors);
- under reduced motion: anything hidden, anything pinned, any video loaded;
- ScrollTrigger or DOM counts that change after a 1440 → 700 → 1440 round trip (duplicated clones or splits);
- with the CDN and Google Fonts blocked: anything still hidden after the failsafe;
- with one plugin blocked (`--drop=SplitText` by default): reveals that stay hidden.

Missing media files are listed as notes, which is expected until footage exists. `--ready` defaults to `html.mk-ready`; pass another selector for pages not built on motion-kit.

Then look at the screenshots. The scroll-through shots are taken 140 ms after each step, so tweens are often mid-flight; judge finished states from the `settled-*` shots that `--at` takes (each waits `--settle`, default 2000 ms). A full-page capture after scrolling back to the top shows reset reveals as missing, which is correct behaviour, not a bug. Turn on `markers: true` while tuning triggers, and `GSDevTools.create()` to scrub a timeline by hand.

## Troubleshooting quick list

| Symptom | Usual cause |
| --- | --- |
| Finished layout flashes before the intro | Elements not hidden before JS runs; use the `mk-js` class pattern |
| Line breaks wrong after splitting | Split before the web font loaded; wait for `document.fonts.ready`, and `revert()` splits before re-splitting |
| Second `from()` on an element does nothing | `immediateRender`: it recorded the already-hidden value; set `immediateRender: false` on the later one |
| Hover effect shrinks after quick hovers | New `from()` per event; build one `fromTo` and restart it |
| Triggers fire at wrong places after resize | Trigger is the animated element, or distances are not functions with `invalidateOnRefresh` |
| Element on a path drifts off the line | Tweens on the path have different eases or durations |
| 3D rotation looks flat | `perspective` must be on the immediate parent, or use `transformPerspective` per element |
| SVG rotates around the wrong point | Use `transformOrigin` (element-relative) or `svgOrigin` (SVG coordinates); remove stray transforms on `<g>` in the artwork |
| Dashed line won't draw with DrawSVG | DrawSVG uses the dash array itself; draw a solid copy inside a `<mask>` |
| Words stuck half lit in a scrubbed reveal | Use the call-timeline pattern (scrolltrigger.md section 5) |
| Loop jumps on resize | State not carried over (`totalProgress` etc.) |
| Duplicate marquee items or splits after a breakpoint | Effect didn't return a cleanup, or both breakpoints share one context |
| Video never appears | `preload="none"` with no `load()`: `canplay` never fires; set `preload = 'auto'` and call `load()` |

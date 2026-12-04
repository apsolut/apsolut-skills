# Effects

Part A documents the drop-in effects in `assets/motion-kit.js`. Part B is a catalogue of further effects to write by hand, each with the recipe in brief.

## Contents
- A. motion-kit attributes: setup, rise, read-along, ticker, path-follow, split-screen, hscroll, arc, split-center, march, bounce, jitter, stagger-in, video, JS API
- B. Recipes: hotspots, media-reveal edges, sawtooth bars, x-ray lens, path orbit, viewBox camera, pointer scroller, pointer followers, magnetic hover, hover timelines, layered panels, nav colour, rolling headers, stack-rise, Flip layouts, drop with counter-rotation, gradient unfold, background drift, elastic indicator line, linked parts on one playhead, squash-and-stretch hop

---

## A. motion-kit

### Setup

Copy `motion-kit.js` and `motion-kit.css` next to the page; load GSAP, ScrollTrigger and SplitText, plus DrawSVGPlugin and MotionPathPlugin (path-follow, arc) and CustomEase + CustomBounce (bounce). The script adds `html.mk-js` once GSAP loads (hiding elements that will be revealed), and `html.mk-ready` after fonts are ready and effects are built. Use `html.mk-ready` as the check script's ready selector.

Every reveal plays when its wrapper reaches 80% of the screen and resets only once fully below it. Put effect elements inside a wrapper (`<div><h2 data-rise>…</h2></div>`): the wrapper is the trigger.

| Attribute | Element | Options | Notes |
| --- | --- | --- | --- |
| `data-rise` | heading | `data-duration`, `data-start` | Lines rise from SplitText masks. Gradient text: style `.is-split .mk-line` |
| `data-read-along` | paragraph | `data-dim` (0.22), `data-start`, `data-end` | Opacity per word, call-timeline mode; `.accent` or `[data-accent]` spans get a drawn underline |
| `data-ticker` | strip | `data-speed` px/s (50), `data-direction="right"`, `data-hover="none"` | Markup `[data-ticker] > .mk-ticker-track > (one row)`. Clones the row until wider than the screen, keeps its place on resize, eases to a stop on hover. `el.mkTicker.reverse() / pause() / play()` |
| `data-path-follow` | section | `data-curviness` (1.25), `data-scrub` (0.6), `data-at` ("center 58%"), `data-rotate` | Children: `svg[data-path-svg]` with `path[data-path-ghost]` and `path[data-path-line]`, `[data-path-mover]`, two or more `[data-path-point]` (optionally holding a `[data-path-dot]` to aim at). Points get `.is-passed`. Emits `motion:path-progress` `{progress, index, fractions}` |
| `data-split-screen` | section | | Children: a column of `[data-split-chapter]` (each with an optional `.mk-split-inline` picture for phones) and `.mk-split-media > .mk-split-frame > layers`; layers after the first carry `[data-split-layer]`. Desktop (≥ 821px) only; gets `.is-pinned` while active |
| `data-hscroll` | section | `data-colors="#a,#b,#c"` | `[data-hscroll-track] > [data-hscroll-item]…`. Pins and scrolls sideways; items get `.is-active`; emits `motion:hscroll-item` `{index, item}`. Arcs inside items draw when the item arrives |
| `data-arc` | `<circle>` | `data-from`, `data-to` (degrees, 0 = 12 o'clock, clockwise), `data-duration`, `data-ease`, `data-erase` | Needs a stroke; style it with `stroke-linecap: round`. Under reduced motion the kit sets the final arc statically. For a correct ring with no JS at all, add `pathLength="100"` and `style="stroke-dasharray: <to/3.6> 100"` in the markup |
| `data-split-center` | single-line heading | | Grows from its middle; size it to fit on phones |
| `data-march` | stroked path or line | `data-speed` px/s (30), `data-direction="reverse"` | Needs `stroke-dasharray`; seamless |
| `data-bounce` | element | `data-height` (180), `data-strength` (0.6), `data-squash` (2), `data-duration` (1.8) | Drops and lands with a squash (CustomBounce) |
| `data-jitter` | container | `data-amount` px (10), `data-duration` (0.12) | Children shake on x and flicker; new values each pass |
| `data-stagger-in` | container | `data-y` (28), `data-stagger` (0.1) | Children fade up in order |
| `video[data-video]` | video | `data-video-portrait` | `muted loop playsinline preload="none"`. Loads near the screen, gets `.is-live` and fades in only once it can play, pauses off screen, never loads under reduced motion. Emits `motion:video-live`. Put a drawn stand-in behind it |

### Path-follow: layout traps

- The curve is measured from where the points sit at build time. Don't put reveals that move (y, scale) on the points or their parents, or the curve bends to their start positions. Animate an inner element instead.
- The curve goes straight between points, so it can cross text. Put each `[data-path-dot]` on the edge of its text that faces the next point (alternate sides on desktop: right edge for left-hand stops), or leave a column for the line.
- The mover finishes when the last point reaches the `data-at` line (58% down the screen by default), so leave enough space below the last point for that to happen before the section ends.
- The mover is hidden until `html.mk-ready`; without JS it would sit at the corner of the section.
- Phones: stack the points in one column with the dots on one side; the curve then runs as a gentle S.

### Hero intros

`reveal()` plays an animation immediately if its wrapper is already on screen when built, so `data-rise` on a hero headline animates in on load. Use `reveal(tl, wrap, {instant: true})` in custom effects to jump to the end state instead.

### Listening to events

```js
document.querySelector('[data-path-follow]').addEventListener('motion:path-progress', (e) => {
  clock.textContent = timeAt(e.detail.progress);   // e.g. a 19:42 → 08:10 clock
});
document.addEventListener('motion:video-live', (e) => codeLoop.pause());  // retire the code loop
```

### JS API

- `MotionKit.add((fx) => cleanup)`: register a page-specific effect (see SKILL.md, Writing a new effect).
- `document` event `motion:ready` once everything is built.
- `MotionKit.effects`: every effect plus `reveal(tl, wrapper, {start, containerAnimation, instant})` and `whileVisible(anim, trigger)`.
- `MotionKit.mm`: the matchMedia instance; `MotionKit.mm.revert()` tears everything down.

### Extending the kit

Add the function inside the IIFE, register it in the right `mm.add()` with `run('[data-my-effect]', myEffect)`, return a cleanup, and add its hiding rule to the CSS only if it hides something. Re-run `scripts/check-motion.mjs` on `assets/starter.html` after adding it to the demo.

---

## B. Recipes

**Hotspots (pointer zones pick a stage).** Observer or `pointermove` gives x anywhere on the page; `clamp` to the content area, normalise to 0–1, cap it just under 1 (so the far edge doesn't give an out-of-range stage), multiply by the stage count and floor. Keep `current`; only when it changes, reverse the old stage's paused timeline, play the new one, and slide a `drawSVG` highlight segment along a curve to that stage's range. Recompute bounds on resize. Touch: fall back to tabs or scroll.

**Media-reveal edges.** Tween an object of polygon corners and write `clipPath: polygon(...)` in `onUpdate`. Angled: stagger the corners. Pendulum: move only the right-hand corners. Bars: N bar heights staggered `from: "center", ease: "power2.inOut"`, built into one stepped polygon. Scale the image down slightly toward 1 during the wipe.

**Sawtooth bars.** Inline `<clipPath clipPathUnits="objectBoundingBox">` holding a few dozen thin rects; apply to an HTML image with `clip-path: url(#id)`. Rects grow from `scaleY: 0`, staggered from the centre, with origins and small `y` offsets alternating by index (`gsap.utils.wrap([...])`) so neighbours open from slightly different heights: that is the jagged edge. A second staggered tween settles `y` to 0 while the image scales down to 1. Generate the rects in JS and give each instance a unique id.

**X-ray lens.** Two stacked images; the top one sits under a mask with a soft circle. Drag a visible handle with Draggable and copy its x/y into the mask circle (masks get no pointer events). Pointer version: `quickTo` on the mask circle's position.

**Path orbit.** Infinite evenly spaced followers on any path: follower i `start: i / n, end: start + 1`, linear, one repeating timeline; hsl colour spread; smooth pause by tweening `timeScale`.

**viewBox camera.** An invisible rect rides the motion path; `onUpdate` writes the SVG's viewBox from its position; scrub it with ScrollTrigger and zoom out at the end.

**Pointer scroller.** One linear tween moves a strip; pointer distance from the centre maps (`mapRange(-half, half, -max, max)`) to the tween's `timeScale` with `gsap.to(tween, {timeScale, overwrite: true})`. Fast near the edges, reverses on the left, nearly stops in the middle. No new tweens while moving.

**Pointer follower.** `const xTo = gsap.quickTo(dot, "x", {duration: 0.5, ease: "power3"})`, same for y; call them on `pointermove`. Layers at different durations give a trailing chain.

**Magnetic button.** On `pointermove` inside the button, `quickTo` its x/y toward the pointer by 30% of the offset; on leave tween back with an `elastic.out` ease.

**Hover timelines for many items.** One paused timeline per item built in a `forEach`; `mouseenter` play, `mouseleave` reverse. Constant pulse with a smooth reset: a paused yoyo pulse restarted on enter; on leave pause it and tween back to rest.

**Layered panels.** Each panel `pin: true, pinSpacing: false, start: "top top"`; no animation code. Reverse version (panels lift away): one stagger tween with z-index reversed by a function.

**Nav colour per section.** scrolltrigger.md section 9.

**Rolling 3D headers.** text.md section 6.

**Stack-rise with Flip finish.** text.md section 5.

**Flip layout changes.** `const s = Flip.getState(items); container.classList.toggle("grid"); Flip.from(s, {duration: 0.6, ease: "power2.inOut", stagger: 0.03, absolute: true})`. Filters, view toggles, moving an item between containers, expanding cards.

**Crane drop (counter-rotation and duplicate swap).** core.md section 10. Not responsive by nature; use for a single illustrated moment.

**Gradient unfold.** A gradient layer scrubbed `rotationX: 90 → 0` from its top or bottom edge with no perspective: a soft vertical stretch of colour as a section enters.

**Background drift.** Three blended gradient blobs on very long yoyo tweens of different durations, started part-way in with `time(t)`; costs almost nothing and never repeats visibly. A good stand-in until a background video exists.

**Elastic indicator line.** Tween one end of an SVG `<line>` (`attr: {x1}`) quickly to the target and the other end (`x2`) a beat later with `elastic`, so the line stretches and wobbles into place under the chosen item.

**Linked parts on one playhead.** When one thing reacts to another (a wire bending under a weight), build both as linear tweens on one timeline and ease the *playhead* with `tl.tweenTo(tl.duration(), {ease: "power2.inOut", yoyo: true, repeat: 1})`. Easing each tween separately lets them drift apart.

**Squash-and-stretch hop.** stretch on `scaleY` while leaving the ground, a landing squash (shorter and wider) from `transformOrigin: "50% 100%"`, a shadow that shrinks as the character rises; use `">"` so the fall follows the jump, not the end of the longest tween.

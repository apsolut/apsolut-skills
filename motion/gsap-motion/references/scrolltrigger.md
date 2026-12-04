# ScrollTrigger

## Contents
1. Basics: start, end, toggleActions, callbacks
2. Scrub and parallax
3. Pinning
4. Reveals with the off-screen reset
5. Per-item scrubbed effects (call timelines)
6. Responsive: matchMedia, refresh, function values
7. Horizontal scroll and containerAnimation
8. Split screen
9. Recipes: nav colour, progress bar, jump links, video, layered panels, mega follow
10. Gotchas

## 1. Basics

```js
gsap.registerPlugin(ScrollTrigger);
gsap.timeline({ scrollTrigger: {
  trigger: ".wrap",            // a static wrapper, never the moving element
  start: "top 75%",            // trigger's top meets 75% down the viewport
  end: "bottom 25%",           // or "+=700", or a function
  toggleActions: "play none none reverse", // onEnter onLeave onEnterBack onLeaveBack
  markers: true                // while tuning; markers: {startColor: "white", endColor: "white"}
}});
```

- Actions: `play pause resume reset restart complete reverse none`.
- Callbacks, precisely: `onEnter` when start passes the scroller start going down; `onLeave` when end passes going down; `onEnterBack` when end passes going up; `onLeaveBack` when start passes going up. Also `onToggle(self)` (`self.isActive`), `onUpdate(self)` (`self.progress`, `self.direction`, `self.getVelocity()`), `onRefresh`.
- `start: "clamp(top center)"` keeps a trigger from starting before the page top (first marker near the top).
- `endTrigger` lets the end be measured from another element.
- `once: true`, `toggleClass: "active"` (or `{targets, className}`), `fastScrollEnd: true` (completes or resets when you leave faster than 2500 px/s), `preventOverlaps: true` (stops earlier toggles sharing a target).
- `ScrollTrigger.create({...})` without an animation is a scroll listener with great callbacks.
- `ScrollTrigger.isInViewport(el, 0.2)` for "already visible on load".

Four ways to toggle: classic toggleActions; `onToggle` with if/else; `onToggle` with conditional values; or give the trigger an `animation` and in `onToggle` call `self.animation.reversed(!self.isActive)`.

## 2. Scrub and parallax

- `scrub: true` ties progress to the scrollbar; `scrub: 0.6` adds catch-up smoothing. Under scrub, durations only set proportions.
- Parallax: layers move different distances over one trigger, all `ease: "none"` (`gsap.defaults({ease: "none", duration: 1})`). Give the back layer the smallest distance and each nearer layer two to three times the one behind it. Tasteful once; tiring everywhere.
- Wheel that really rolls: `rotation = (distance / (diameter * Math.PI)) * 360`, same duration and position as the move.
- Scenes "push in" as they pass: `fromTo(scene, {scale: 1.12}, {scale: 1, scrollTrigger: {trigger: wrapper, start: "top bottom", end: "bottom top", scrub: true}})`.
- Gradient unfold: `rotationX: 90 → 0` from a top or bottom origin with no perspective reads as a soft vertical stretch of colour.

## 3. Pinning

- `pin: true` (or a selector to pin a child) wraps the element in a `.pin-spacer`; while active it is `position: fixed` (transforms if the scroller isn't the viewport).
- `pinSpacing: true` (default) adds padding so the next content arrives after the pin; `false` lets the page scroll under it.
- Half of pinning is HTML/CSS structure. Inspect the spacer in dev tools; colour it while debugging.
- Avoid `pinReparent` unless a parent's transform breaks fixed positioning.
- Layered panels with no animation code: each panel `pin: true, pinSpacing: false, start: "top top"` so the next one slides over it.
- Prefer CSS `position: sticky` when it does the job (the kit's split screen): no spacer, no jump, and it degrades without JS.
- Lock scroll during a full-screen intro, then enable scroll-driven work in the intro's `onComplete`.

## 4. Reveals with the off-screen reset

`onLeaveBack` fires at the same point as `onEnter`, so toggleActions reverse a reveal while it is still on screen. Use two triggers and one paused animation:

```js
const tl = gsap.timeline({ paused: true }).from(items, { y: 28, autoAlpha: 0, stagger: 0.1 });
ScrollTrigger.create({ trigger: wrap, start: "top 80%", onEnter: () => tl.play() });
ScrollTrigger.create({ trigger: wrap, start: "top bottom", onLeaveBack: () => tl.pause(0) });
if (ScrollTrigger.isInViewport(wrap, 0.2)) tl.progress(1);
```

This is `MotionKit.effects.reveal(tl, wrapper)`. Make it the default for every reveal. For resets triggered by very fast scrolling, short tweens with `overwrite: true` are safer than `set()`.

Line-by-line paragraphs: give each line its own trigger (split twice: animated lines plus static trigger lines), so lines below the fold animate when they arrive, not unseen.

## 5. Per-item scrubbed effects: a timeline of calls

Scrubbing a colour stagger leaves words frozen half lit when scrolling stops. Instead:

```js
const tl = gsap.timeline({ scrollTrigger: { trigger: wrap, start: "top 70%", end: "bottom 40%", scrub: true } });
const light = (w) => gsap.to(w, { opacity: tl.scrollTrigger.direction === 1 ? 1 : 0.2, duration: 0.45, overwrite: true });
words.forEach((w, i) => tl.call(light, [w], i + 0.01));
tl.to({}, { duration: 0.01 }, "+=0.01");   // so the last call fires both ways
```

Highlight mode: words inside an accent span get a second colour or an underline drawn with `backgroundSize: "0% 1px" → "100% 1px"`.

## 6. Responsive

- `gsap.matchMedia()` replaces `ScrollTrigger.matchMedia()` and `saveStyles()`. Everything created inside `mm.add(query, fn)` is reverted when the query stops matching; `fn` may return a cleanup.
- Conditions object: `mm.add({ isDesktop: "(min-width: 800px)", reduce: "(prefers-reduced-motion: reduce)" }, (ctx) => { const { isDesktop, reduce } = ctx.conditions; })`.
- Function-based values plus `invalidateOnRefresh: true` for anything measured: `x: () => -(track.scrollWidth - innerWidth)`, `end: () => "+=" + distance()`, `transformOrigin: () => \`50% 50% -${el.offsetHeight / 2}\``.
- Measure in `refreshInit`: `ScrollTrigger.addEventListener("refreshInit", () => navH = nav.offsetHeight)`; then `start: () => "top " + navH`.
- Rebuild what ScrollTrigger can't: debounce resize (300 ms), `revert()` splits and contexts, rebuild. Don't stack clones: create clones and splits once, rebuild only the animation.
- `ScrollTrigger.refresh()` after layout changes you cause (adding a class that changes heights, images loading).
- Mobile layouts: swap content with CSS (a separate mobile block) instead of moving DOM nodes in JS, and turn the desktop pin off with matchMedia.

## 7. Horizontal scroll and containerAnimation

```js
const distance = () => track.scrollWidth - section.clientWidth;
const move = gsap.to(track, { x: () => -distance(), ease: "none",          // must be linear
  scrollTrigger: { trigger: section, pin: true, scrub: 0.5, start: "top top", end: () => "+=" + distance(), invalidateOnRefresh: true } });

items.forEach((item) => ScrollTrigger.create({
  trigger: item, containerAnimation: move,
  start: "left 60%", end: "right 40%",                                  // x-axis positions
  onToggle: (s) => s.isActive ? itemTl.play() : itemTl.pause(0)
}));
```

- Secondary triggers inside the moving strip use `containerAnimation` and left/right positions.
- To let the last item reach the centre, add `innerWidth / 2 - last.offsetWidth / 2` to the distance. To start the strip off-screen right: `fromTo(track, {x: () => innerWidth}, {x: () => -distance(), ...})`.
- Blend the section background across items with a second scrubbed timeline of `backgroundColor` tweens over the same range (the kit's `data-colors`).
- Without JS or under reduced motion, let the track scroll natively sideways (`overflow-x: auto`).

## 8. Split screen

Text chapters scroll on one side while media stays pinned on the other; each chapter brings in its own picture.

- Pin only the media column: `ScrollTrigger.create({trigger: ".split", start: "top top", end: "bottom bottom", pin: ".media"})`, or CSS sticky (the kit uses sticky plus an `is-pinned` class added by JS, so without JS nothing is wrongly pinned).
- Equal 100vh chapters: one stagger `yPercent: 101 → 0` over all layers but the first. Varying heights: one scrubbed trigger per chapter (`start: "top 95%"`, `end: "top 25%"`), each sliding in its own layer, inner image scaling 1.18 → 1.
- Phones: matchMedia off; show each picture inline in its chapter instead.

## 9. Recipes

- **Nav colour per section:** one trigger per section with `start: "top " + navH`, `end: "bottom " + navH`, each with its own tween of the nav; `immediateRender: false` on all of them, `preventOverlaps: true`; or `onEnter`/`onEnterBack` callbacks tweening to the section colour (`utils.wrap(colors)`).
- **Reading progress:** scrub `scaleX` with `endTrigger: "main"`; never-backwards version raises the tween's progress in `onUpdate` only when `self.progress` is greater; `onLeave` unsticks it.
- **Jump links through a pinned section:** ScrollToPlugin from the trigger's own `start` to its `end` (`gsap.to(window, {scrollTo: st.end, duration: 2})`): values stay correct on resize.
- **Video:** `onEnter`/`onEnterBack` → `video.play()`, `onLeave`/`onLeaveBack` → `pause()`, or one `onToggle`.
- **Back to top:** trigger on body, `start: "75% bottom"`, `toggleClass: "active"`, timeline with `fastScrollEnd: true`.
- **3D rolling headers:** a three-face header (`preserve-3d`, faces at -90/0/90); `onEnter`/`onEnterBack` spin to 0, `onLeave` to 90, `onLeaveBack` to -90. Give the header a `transformPerspective` so the depth shows.
- **Follow down a tall scene:** one long linear tween moves a character down a tall SVG at the same rate the page scrolls (`y: () => sceneHeight - viewportHeight`, start "top top", end "bottom bottom", scrub), so it seems to stay centred while the scene passes; everything it meets on the way has its own toggle trigger.
- **SVG path follower on scroll:** one scrubbed timeline with `defaults: {ease: "none"}`: the line draws (`from({drawSVG: 0})`), a ball rides it with MotionPath (same duration, position 0), and stop markers pop with `elastic` at the times the ball passes. For a path through DOM markers use the kit's `data-path-follow`.
- **Section indicator lines:** a set of coloured lines (`utils.wrap(colors)`) crossing a small window one after another, staggered on one scrubbed trigger that spans the sections.
- **Smooth scrolling:** GSAP's ScrollSmoother, or another library synced with `ScrollTrigger.scrollerProxy()` and `ScrollTrigger.update` on its scroll event. Don't add smooth scrolling by default; it costs accessibility and battery.

## 10. Gotchas

- Animated element as trigger: wrong start/end after refresh. Use the wrapper.
- `onLeaveBack` and `onEnter` share a point; use two triggers for an off-screen reset.
- Many tweens of one target made up front: `immediateRender: false`.
- Pins created in page order. If pins are created out of order, set `refreshPriority` or create them top to bottom.
- Images without dimensions shift layout after load: give them width/height or aspect-ratio, and refresh on `load`.
- Phones fire resize when the address bar moves; rebuild only when the width changed.

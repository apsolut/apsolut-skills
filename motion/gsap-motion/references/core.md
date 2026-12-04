# GSAP core: tweens, timelines, eases, staggers, utils, control

## Contents
1. Tweens
2. Timelines and the position parameter
3. Eases
4. Staggers and distribution
5. Keyframes
6. Control: getter-setters, playheads, tweenTo
7. Utils
8. registerEffect
9. Callbacks
10. Gotchas

## 1. Tweens

- `gsap.to(t, vars)`, `from(t, vars)`, `fromTo(t, from, to)`, `set(t, vars)`. Default duration 0.5 s; change with `gsap.defaults({duration: 1})`.
- GSAP writes inline styles. Transform shorthands: `x, y, xPercent, yPercent, rotation, rotationX/Y, skewX/Y, scale, scaleX/Y`. CSS names are camelCase (`backgroundColor`).
- Prefer transforms and `autoAlpha`. Width, height, padding and top/left animate but force layout.
- String units work in values: `x: "-30cqw"`, `"50vw"`, relative `"+=100"`, `"-=25"`, random `"random(-5, 15)"`, `"random([a, b, c])"`.
- Function-based values: `x: (i, target, targets) => i * 20`. Called once per target.
- Special properties (not animated): `delay, repeat (-1 = forever), yoyo, repeatDelay, repeatRefresh, yoyoEase, paused, overwrite, immediateRender, onStart/onUpdate/onComplete/onRepeat`.
- `transformOrigin`: one string, `"50% 100%"`, `"left center"`, px allowed; a third value is z: `"50% 50% -50"`.
- `clearProps: "all"` (or a list) removes GSAP's inline styles; clearing one transform clears all transforms.
- `overwrite: true` kills other tweens of the same targets immediately; `"auto"` only the conflicting properties.
- `gsap.killTweensOf(t)` or `killTweensOf(t, "rotation")` for one property.

## 2. Timelines and the position parameter

```js
const tl = gsap.timeline({ defaults: { duration: 0.8, ease: "power3.out" }, repeat: 0, paused: false });
tl.from(a, {...})              // appended at the end
  .from(b, {...}, "<")         // with the start of the previous tween
  .from(c, {...}, "<0.2")      // 0.2 s after that start
  .from(d, {...}, ">")         // right after the previous tween ends
  .from(e, {...}, "-=0.4")     // 0.4 s before the END OF THE TIMELINE
  .from(f, {...}, 2)           // at absolute 2 s
  .add("label")                // label at the end
  .from(g, {...}, "label+=0.5");
```

- "End of the timeline" means the end of the longest child so far, not the previous tween. A yoyo that ends late pushes everything after it. Use `">"` to follow the previous tween. This explains most timing surprises.
- Timeline `defaults` remove repeated values; put `ease: "none"` on opacity-only tweens that inherit a `back` ease (overshoot looks wrong on opacity).
- Nest: build `introTl()`, `sceneTl()` as functions and `master.add(introTl()).add(sceneTl(), "-=0.5")`. Easier to retime than one wall of tweens.
- `addPause()` for step-through slideshows (`tl.play()` next, `tl.reverse()` previous); `addPause(">", gsap.delayedCall, [1, () => tl.play()])` holds for one second.
- Labels for non-linear navigation: `tl.play("slide3")` or `tl.tweenTo("slide3")`. Sorted labels: `Object.entries(tl.labels).sort((a, b) => a[1] - b[1])`.

## 3. Eases

- Families: `power1..4` (= quad, cubic, quart, quint), `sine, expo, circ, back(n), elastic(amp, period), bounce, steps(n), none`. Suffix `.in`, `.out` (default), `.inOut`.
- Reading a curve: steep = fast, flat = slow, above 1 or below 0 = overshoot or anticipation.
- `back(4)` stronger overshoot; `elastic(2, 0.2)` big and wiggly (smaller period = more wiggles).
- `steps(15)` on a long x tween over a spritesheet shows one frame at a time and still scrubs.
- EasePack: `slow(linearRatio, power, yoyoMode)`: fast, slow linear middle, fast; with yoyoMode true it goes 0→1→0 (fade in, hold, fade out on the same tween). `rough({strength, points, taper, randomize, clamp})` for flicker and shiver.
- `CustomEase.create("name", "M0,0 C...")` from the visualizer; a curve that dips below 0 first gives anticipation.
- `CustomBounce.create("drop", {strength: 0.7, squash: 2, endAtStart})` registers `drop` and `drop-squash`. Tween `y` with the first and `scaleX/scaleY` with the second at the same position and duration; set `transformOrigin: "50% 100%"`. `endAtStart: true` for jumps (ends where it began), false for drops.
- Any ease is a function: `gsap.parseEase("power2.in")(0.5)` returns a number. Use it to shape durations, delays, distances or colours across a set ("ease-weighted values"): for item i of n, `p = i / n`; add `easeOut(p) * extra` to each duration and build the ease per item as `` `back(${easeIn(p) * maxOvershoot})` ``, so early items are quick and tight and late ones slower with more overshoot.

## 4. Staggers and distribution

- `stagger: 0.1`, or the object `{each | amount, from: "start"|"center"|"end"|"edges"|"random"|index, grid: [rows, cols] | "auto", axis, ease}`. `each` is the gap, `amount` the total spread. The stagger `ease` distributes *start times*: `power2.in` bunches early starts.
- `repeat` on the tween repeats the group together; `repeat` + `yoyo` inside the stagger object makes each item loop on its own: a wave that never lines up again.
- Callbacks inside the stagger object run per item (`this.targets()[0]`).
- Staggered staggers (text rotators): an enter and an exit stagger on the same items offset by one step. No-gap loop maths:

```js
const move = 0.5, hold = 1.2;                       // seconds moving, seconds on screen
const each = move + hold;                           // one item's turn
const repeatDelay = each * (items.length - 1) + hold; // wait for everyone else, then go again
const loop = { each, repeat: -1, repeatDelay };
gsap.timeline()
  .from(items, { yPercent: 100, autoAlpha: 0, duration: move, stagger: loop })
  .to(items, { yPercent: -100, autoAlpha: 0, duration: move, stagger: loop }, each);
```

- `gsap.utils.distribute({base, amount, from, ease, grid})` returns a function for values across a set (rubber-band text: `scale: distribute({base: 0.4, amount: 1, from: "center"})` makes the middle letters smallest).
- `gsap.utils.wrap([a, b])` cycles values by index: alternating directions (`x: wrap([-100, 100])`), colours.

## 5. Keyframes

```js
gsap.to(el, { duration: 1.6, keyframes: {
  "30%": { y: -60, ease: "sine.out" },      // up
  "60%": { y: 0, ease: "sine.in" },         // down
  "100%": { x: 200, ease: "power2.out" },   // then slide away
  easeEach: "none"                           // default ease for segments that don't set one
}});
```

- Percentage keyframes let properties run on their own timings in one tween. Add `stagger` and many elements run the whole sequence offset in time without nested timelines.
- Array form: `keyframes: [{y: -100}, {y: 100, duration: 2}, {y: 0}]`, which combines with `wrap` for alternating paths.
- Harder to edit later than a timeline; use for compact per-item motion (squash-and-stretch hops, wobble).

## 6. Control

- Getter-setters: `time()`, `progress()`, `totalProgress()`, `timeScale()`, `paused()`, `reversed()`, `duration()`. No argument reads, one argument writes; they chain.
- Smart toggle button: `anim.paused(!anim.paused())`; if `progress() === 1` restart; set the label from `paused()`; reset the label in `onComplete`.
- Slider scrub: on input `anim.progress(v).pause()`; in `onUpdate` write `progress()` back.
- Tween the playhead: `gsap.to(anim, {progress: 0.5, ease: "power2.inOut"})`. Every numeric getter-setter can be tweened.
- `tl.tweenTo(timeOrLabel, {duration, ease})` and `tl.tweenFromTo(a, b, vars)` return a tween of the playhead. Use them to: replay a phase at another speed or with a bounce ease on the *whole* sequence (the stagger lands, rebounds, lands again); include one timeline several times in a master ("fake nesting"); play backwards from end to a label.
- Smooth pause: `gsap.to(tl, {timeScale: 0, duration: 1})` and back to 1.
- Everything at once: `gsap.globalTimeline.paused(true)`.
- `GSDevTools.create()` adds a scrubber with speed and loop; `tl.getChildren()` lists children (with `startTime()` and `duration()`) for custom visualisers.

## 7. Utils

Most utils return a reusable function when called without the value.

- `mapRange(inMin, inMax, outMin, outMax, v)`: pointer px to scale or angle; reverse the out range to invert.
- `clamp(min, max, v)`, `normalize(min, max, v)`, `interpolate(a, b, p)` (numbers, colours, objects), `snap(5)` or `snap([..])`, `random(min, max, snap)` or `random(array)`, `wrap`, `wrapYoyo`, `toArray(selector)`, `selector(scope)`, `splitColor`, `distribute`, `shuffle`.
- `pipe(f1, f2, f3)` chains them: `const set = pipe(mapRange(0, stage.offsetWidth, -30, 30), snap(5), gsap.quickSetter(el, "rotation", "deg"))`; the handler is `set(e.offsetX)`.
- `gsap.quickTo(el, "x", {duration: 0.4, ease: "power3"})` for smooth followers; `gsap.quickSetter(el, "x", "px")` for instant writes. Both skip per-call overhead.
- `gsap.getProperty(el, "x")` reads current values (also for SVG attributes and rides on a path).
- Weighted random index: `pipe(Math.random, gsap.parseEase("power2.in"), mapRange(0, 1, -0.5, n - 0.5), snap(1))`.

## 8. registerEffect

```js
gsap.registerEffect({
  name: "popIn", extendTimeline: true,
  defaults: { duration: 0.7, stagger: 0.05, from: 0.6 },
  effect: (targets, config) => gsap.timeline()
    .from(targets, { scale: config.from, duration: config.duration, stagger: config.stagger, ease: "back.out(2)" })
    .from(targets, { autoAlpha: 0, duration: config.duration * 0.3, stagger: config.stagger, ease: "none" }, 0)
});
gsap.timeline().popIn(".card", { stagger: 0.1 }).popIn(".cta", "-=0.3");   // config and position are both optional
```

- With `extendTimeline: true` effects chain on timelines with a position parameter. Split text outside the effect and pass the pieces in, so the effect also works on images and buttons and nothing gets split twice.
- One effect, one job, a few options. Ship `fadeIn`/`fadeOut` rather than `fade({direction})`.
- Presets worth having: an elastic pop (scale up with `elastic`, opacity snapped on almost instantly so the wobble is visible), a burn-in (from a `filter` of heavy blur plus high brightness, slightly small and rotated), and a per-letter shine (each letter pushes forward on `z` and changes colour on a yoyo stagger, with `transformPerspective` per letter).

## 9. Callbacks

- `onCompleteParams: [a, b]`. In a normal-function callback `this` is the tween (`this.targets()[0]`); arrow functions don't get it. In a class, `callbackScope: this`.
- Callbacks at exactly a timeline's start or end don't fire when the playhead turns around on them: place the first at 0.01 and pad the end with `tl.to({}, {duration: 0.01}, "+=0.01")`.

## 10. Gotchas

- **immediateRender.** `from()`/`fromTo()` render their start state on creation; `to()`/`set()` don't. A tween records start values the first time it renders, so a second `from()` on the same property records the already-hidden value and seems to do nothing. Fix: `immediateRender: false` on the later one.
- **from() per event** (hover) records half-finished values; build once with `fromTo` and `restart()`.
- **3D:** `perspective` on the immediate parent of what rotates (body is too far), or `transformPerspective` per element for individual vanishing points. SVG elements don't do 3D.
- **Counter-rotation:** a wrapper rotates 180 around a pivot while its child rotates -180 over the same time; the child travels an arc but stays upright (Ferris-wheel seats, orbit menus).
- **Duplicate swap:** to hand an item from a moving layer to a static one, keep a twin in each and `set()` swap visibility in one frame ("item flies into the cart").
- **Constant motion during a sequence:** run the vehicle in one linear tween whose duration is `tl.duration()` of the event timeline, placed at 0.
- **Misspelt keys fail silently** (`sroll`, `tigger`, `strat`). If a tween or trigger ignores an option, check spelling first.
- **CSS vs GSAP hover:** one property change is fine in CSS transitions; reach for a paused GSAP timeline when several elements need choreography or reverse should differ.

# SVG animation

## Contents
1. Artwork rules
2. Attributes, styles, transforms, origins
3. Drawing strokes (DrawSVG and dashes)
4. Arc draw: circles from any angle
5. Marching dashes
6. Clip paths and masks
7. MotionPath
8. MorphSVG and attribute morphs
9. viewBox camera, patterns, filters
10. Programming SVG

## 1. Artwork rules

Most SVG animation bugs are artwork bugs. Before animating:

- Inline the `<svg>` so every shape is in the DOM. Give animated parts ids or classes.
- Convert text to one path per character for display lettering (perfect rendering, no font load); keep `<text>` only when the words must be editable. Never animate `<tspan>` per character.
- No stray transforms on `<g>` elements: position and scale children before grouping, or GSAP's origins fight the matrix.
- Put split points where a stroke should start (that point becomes 0%).
- Choose `viewBox` and `preserveAspectRatio` on purpose: `meet` = contain, `slice` = cover, `xMidYMin` etc. picks what stays put.
- A point that sits a fraction of a unit off where it should be makes morphs and bouncy eases glitch. Fix the artwork, not the code.
- Big, complex SVG backgrounds can cost more than a JPG. Compare.
- Hide the SVG until JS runs (the kit's `mk-js` class) to avoid a flash of the finished drawing.

## 2. Attributes, styles, transforms, origins

- Transforms (`x, y, scale, rotation`) are the usual pick; `attr: {cx, r, rx, points, d, viewBox, startOffset}` for geometry.
- GSAP tweens presentation attributes like CSS (`fill, stroke, strokeWidth, fillOpacity, strokeOpacity`). Precedence: inline style > external CSS > presentation attribute.
- `transformOrigin` on SVG behaves as on HTML (relative to the element). `svgOrigin: "200 150"` uses SVG coordinates: handy when many parts orbit one point.
- `<g>` has no x/y of its own, only a matrix; transforms are relative to the current position.
- iOS scales a `<circle>` with `vector-effect: non-scaling-stroke` badly; use a `<path>`.
- `shape-rendering: crispEdges` sharpens lines in Chrome but removes anti-aliasing in Firefox.

## 3. Drawing strokes

Plain dash trick:

```js
const len = path.getTotalLength();
gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
gsap.to(path, { strokeDashoffset: 0 });       // draw; to -len erases from the start
```

DrawSVG (`drawSVG: "start end"` in % or length units; works on path, line, polyline, polygon, rect, circle, ellipse with a stroke):

- Draw left to right, erase to the right: `fromTo(p, {drawSVG: 0}, {drawSVG: true})` then `to(p, {drawSVG: "100% 100%"})`. The stroke chases its own tail instead of rewinding.
- From the centre outward: `fromTo(p, {drawSVG: "50% 50%"}, {drawSVG: true})`.
- A segment travelling forever: `fromTo(p, {drawSVG: "0% 10%"}, {drawSVG: "100% 110%", repeat: -1, ease: "none"})`.
- Values past 100% wrap the seam of closed shapes: `"100% 100%" → "150% 50%"` draws from one point both ways.
- Length units start anywhere: with `len = el.getTotalLength()` and a point `p` along it, `` `${p} ${p}` → `${p - len / 2} ${p + len / 2}` `` grows outward from `p` (overlap the ends by a unit to hide a hairline gap).
- Line art: `set(paths, {drawSVG: 0})` then `to(paths, {drawSVG: true, stagger: 0.05})`. Pen-style sequence: `from(paths, {drawSVG: 0, stagger: 0.3, ease: "none", duration: 0.3})` so the pen never pauses; give each segment its own gradient to fake a gradient along the stroke.
- Draw, then fill: CSS `fill-opacity: 0`; draw strokes; then `to(paths, {strokeOpacity: 0, fillOpacity: 1})`; small details pop with `scale: 0, ease: "back"`.
- Independent start and end (line jumpers): tween a plain object and write it to `drawSVG` on every update:

```js
const seg = { head: 0, tail: 0 };                       // both in percent
const write = () => gsap.set(path, { drawSVG: `${seg.tail}% ${seg.head}%` });
gsap.timeline({ onUpdate: write, defaults: { duration: 1.2, ease: "power2.inOut" } })
  .to(seg, { head: 100 })
  .to(seg, { tail: 100 }, 0.3);                         // the tail leaves later, so the line stretches, then catches up
```

- Highlight sliding along a curve: a second copy of the path shows one segment (`drawSVG: "0% 20%"`); tween to another `"start% end%"` to slide the lit part.
- Snake along a path: body paths share one `d` with dash patterns, slide together via `strokeDashoffset`; a copy of the path inside a mask is drawn as a short window in length units that travels to the end; the head rides MotionPath with `start` offset and `autoRotate: 90`. All tweens linear, same duration. High effort; derive offsets from options.

## 4. Arc draw

An SVG circle's stroke starts at 3 o'clock. Rotate it -90 around its centre so 0% is 12 o'clock and degrees read like a clock:

```js
function arc(circle, fromDeg, toDeg) {
  let a = fromDeg / 3.6, b = toDeg / 3.6;   // degrees to %
  if (b <= a) b += 100;                     // wrap past the seam, clockwise
  gsap.set(circle, { rotation: -90, transformOrigin: "50% 50%" });
  return gsap.fromTo(circle, { drawSVG: `${a}% ${a}%` }, { drawSVG: `${a}% ${b}%`, ease: "power2.inOut" });
}
tl.add(arc(c1, 180, 90)).add(arc(c2, 0, 270), "-=0.3");   // returns a tween, so it sequences
```

Erase in the same direction with `to(circle, {drawSVG: \`${b}% ${b}%\`})`. Uses: timers, progress rings, diagram nodes. Put the strokes in a mask to reveal artwork instead of lines. Kit: `data-arc data-from data-to`.

## 5. Marching dashes

Move `strokeDashoffset` by exactly one dash plus one gap (sum of the pattern; twice if the list is odd), linear, repeat forever:

```js
gsap.fromTo(line, { strokeDashoffset: 0 }, { strokeDashoffset: -32, duration: 1, ease: "none", repeat: -1 }); // stroke-dasharray: 12 20
```

- Seamless at any speed; duration = period / px-per-second.
- Design tools sometimes write the offset with the opposite sign; check direction.
- Stroked (outlined) dashes: outline the dashed stroke in the editor; the same loop moves the shapes. Transparent outlined dashes: duplicate the path as a mask (white outline, black fill).
- Kit: `data-march data-speed`.

## 6. Clip paths and masks

- `<clipPath>`: hard edges; strokes inside are ignored; no `<g>` inside; several shapes and text fine; apply with `clip-path: url(#id)`, including on HTML elements.
- `clipPathUnits="objectBoundingBox"` makes coordinates 0–1 so one clip fits any element size (sawtooth reveals on HTML images).
- `<mask>`: alpha. White shows, black hides, grey is partial. May contain groups, gradients, strokes. Use masks for anything with strokes or soft edges.
- Animate the clip/mask shapes, the content, or both in opposite directions: a clip shape scales up with `back` while the image inside scales down toward 1.
- Text passing behind an edge: mask slides in from the left while text slides in from the right; for the exit, `set(mask, {scaleX: -1})` and send both on.
- Spotlight: a radial gradient in a dark-grey (not black) mask; sweep it with x, then scale it up until it lights everything.
- Feathered colourise: a colour copy clipped to the shape over a greyscale copy, with a gradient mask sliding across.
- Dashed line that draws: put a solid copy in a `<mask>` over the dashed line and DrawSVG the copy. It must be a mask, because clip paths ignore strokes. A path inside a mask can't be the motion path; use the visible one.
- Clip the parent, animate the child (isometric bars rising out of a slot).
- Fake mask without SVG: a parent with `overflow: hidden` moves one way while its child moves the other, so the child looks still while uncovered.
- Masks in `<defs>` get no pointer events: drag a visible handle and copy its position to the mask (`Draggable.create(handle, {onDrag() { gsap.set(mask, {x: this.x, y: this.y}) }})`): the x-ray lens.
- HTML clip-path wipes: tween plain objects holding polygon corner coordinates and write `clipPath: polygon(...)` in `onUpdate`. Stagger corners for angled edges, move only one side for a pendulum, build a stepped polygon from N bar heights staggered `from: "center"` for bars.

## 7. MotionPath

```js
gsap.to(el, { duration: 3, ease: "none", motionPath: {
  path: "#route", align: "#route", alignOrigin: [0.5, 0.5], autoRotate: true, start: 0, end: 1
}});
```

- Without `align`, the path is applied relative to where the element already is (the classic surprise).
- `path` also takes an array of points: `[{x, y}, ...]` with `curviness` (1 default, 1.25–1.5 for flowing routes; higher overshoots).
- Points from the layout: each marker's `getBoundingClientRect()` centre minus the container's; turn them into a visible `d` with `MotionPathPlugin.rawPathToString(MotionPathPlugin.arrayToRawPath(pts, {curviness}))`. Rebuild in a `gsap.context()` on resize. Kit: `data-path-follow`.
- A point's position along the path as 0–1: sample `getPointAtLength` ~600 times and take the nearest sample (the kit does this to light stations and drive clocks).
- Infinite evenly spaced followers: follower i gets `start: i / n, end: start + 1`, all linear, same duration, at position 0 in a repeating timeline. Colour with `hsl(${(i / n) * 360}, 80%, 50%)`.
- Wavy followers: one circle per path (`createElementNS`), random durations, yoyo fades with `repeatDelay = duration - 1`, placed at random times.
- `MotionPathHelper.create(el)` edits a path in the browser.

## 8. Morphing

- Attribute morph (no plugin): `attr: {d: "..."}` works only when both paths have the same commands and point count (flat line → curve intro).
- MorphSVG: `gsap.to("#a", {morphSVG: "#b", fill: "#f60"})` between any paths. Keep the original element as the target of every tween in a sequence; morph back with its own id (GSAP stores `data-original`).
- Convert shapes first: `MorphSVGPlugin.convertToPath("circle, rect, ellipse, line, polygon, polyline")`.
- `type: "rotational"` for twisty shapes; `shapeIndex` to fix bad point matching.
- Detailed artwork: pair similar paths (dark with dark, light with light), morph pairs together, scale or fade the small parts instead of morphing them.
- Page-transition curve wipe: curve → bulge → full cover, a second colour copy runs the same two morphs slightly later and faster; each pair is its own linear timeline.
- Ease visualiser: `CustomEase.getSVGData("back", {width: 500, height: 500})` returns a path to morph to.

## 9. viewBox camera, patterns, filters

- viewBox is the camera: `attr: {viewBox: "0 100 100 100"}` pans and zooms within the drawing.
- Camera follows a rider: an invisible rect rides the same motion path; `onUpdate` writes `viewBox: \`${getProperty(box, "x")} ${getProperty(box, "y")} ${w} ${h}\``; zoom out to the full scene at the end.
- Text on a path: `<textPath startOffset>`; tween `attr: {startOffset}`; `yoyoEase: true` mirrors the ease on the way back.
- Patterns fill anything, including live text; animate their contents or tween `attr: {patternTransform: "rotate(30) scale(2) translate(24, 0)"}`. Seamless loop: translate by exactly one tile width (24 here), linear, repeat. Template patterns: one base, several referencing it with their own transform.
- Warp: `feTurbulence` + `feDisplacementMap`; tween `baseFrequency` and `scale` together, yoyo.
- Goo: `feGaussianBlur` then an `feColorMatrix` whose alpha row multiplies alpha strongly and subtracts an offset (the widely used values are `0 0 0 18 -7`), so blurred neighbours merge into blobs. The last two numbers set how gooey it looks. Safari renders it badly; in Firefox the filter's SVG must not be `display: none` (use zero size, absolute). Provide a fallback.
- Background drift: a few blended gradient rects on very long yoyo tweens with durations that don't divide into each other, started part-way in with `.time(t)`; `tl.pause(Math.random() * tl.duration())` freezes a new composition.

## 10. Programming SVG

- Create nodes with `document.createElementNS("http://www.w3.org/2000/svg", "circle")` and `setAttribute` every required attribute (`cx, cy, r`, stroke/fill), or nothing renders.
- `cloneNode(true)` copies groups in place; centre a clone on a click with its `getBBox()`: `x: e.offsetX - box.x - box.width / 2`.
- `getBBox()` measures any element, including groups: build hover outlines (padded rounded `rect`, `prepend` so it sits behind).
- Random colours per call: put GSAP random strings in a template literal: `` `hsl(${"random(0, 360)"} 70% 55%)` ``.
- Particles: a tiny timeline with `repeat: -1, repeatRefresh: true` (re-rolls random values each pass); smooth pause by tweening `timeScale` to 0.
- Speed lines: a small random `x` (`"random(-12, -4)"`) on `stagger: {each: 0, repeat: -1, yoyo: true, repeatRefresh: true}`. Kit: `data-jitter`.
- Distribute items on a curve with CSS `offset-path: path(...)` and `offset-distance: calc(var(--i) / (var(--n) - 1) * 100%)`; it transitions, so items glide to make room when one is added. Guard n = 1.

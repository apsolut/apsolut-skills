# Text effects

## Contents
1. SplitText basics
2. Rise from masks
3. Read-along
4. Split-center
5. Stack-rise (teleprompter)
6. Rotators and 3D
7. Character effects and presets
8. Typewriter, SVG text, gotchas

## 1. SplitText basics

```js
document.fonts.ready.then(() => {
  const split = SplitText.create(el, { type: "lines, words, chars", mask: "lines", linesClass: "line" });
  gsap.from(split.lines, { yPercent: 110, stagger: 0.1, ease: "expo.out", duration: 1.2 });
});
```

- Always after `document.fonts.ready`; a late font changes every line break.
- `mask: "lines"` (or `"words"`, `"chars"`) wraps each piece in an overflow-hidden box: the classic rise-from-a-slot with no extra markup. Don't hand-build wrappers.
- SplitText sets an `aria-label` on the parent and hides the pieces from screen readers.
- Responsive: `split.revert()` before re-splitting on a debounced resize, or use SplitText's `autoSplit: true` with `onSplit(self) { return tween }` so it re-splits and re-animates on its own.
- Gradient-clipped text (`background-clip: text`) breaks when split: apply the gradient to each line (`.split .line`) and remove it from the parent.
- Pad masked lines slightly (`padding-bottom: 0.08em; margin-bottom: -0.08em`) so descenders aren't clipped.

## 2. Rise from masks

The house heading reveal: lines from `yPercent: 112`, `expo.out`, stagger 0.12, on a paused timeline wired with the off-screen reset. Kit: `data-rise`.

Variations:
- Hero intro on load instead of scroll, with the copy drifting up and fading on scroll away (`yPercent: -18, autoAlpha: 0`, scrubbed).
- Words tipping in: each from a tilt, a smaller scale and `autoAlpha: 0` with a `back` ease on a short stagger.
- Lines rotating in 3D: from `rotationX: -90` (plus some `rotationY`) around an origin pushed back on z (`transformOrigin: "50% 50% -150"`); the wrapper needs `perspective`.
- Chars up from a short `y` offset with a strong `back(3)`.
- Bounce the whole build: build the rise as a paused timeline, then `tl.tweenTo(tl.duration(), {ease: "bounce", duration: 2})`: the stagger lands, rewinds a little, lands again.
- Ramp: ease-weighted per letter (see core.md, Eases) so later letters overshoot more.

## 3. Read-along

Words light up as you scroll. Use the call-timeline mode so no word freezes half lit (scrolltrigger.md section 5). Accent spans get a second colour or a drawn underline. Kit: `data-read-along` (opacity based, theme-agnostic; `data-dim` sets the unlit opacity).

## 4. Split-center

A word born at its middle. Split the string at its middle character into two clipped halves; the halves slide out from behind the seam (`xPercent: gsap.utils.wrap([101, -101])` in one tween) while the left letters stagger `from: "end"` and the right `from: "start"`, so both waves begin at the seam.

- Scroll in and out: scrub the build as the block enters; a second trigger scrubs a tween of the same timeline's `progress` 1 → 0 as it leaves (give that tween `paused: true, immediateRender: false`).
- Multiple lines: one shared timeline, each line's tweens at `index * 0.2`.
- Single line only; size it to fit the narrowest screen (`font-size: min(8vw, 120px)` or `cqw`).
- Kit: `data-split-center`.

## 5. Stack-rise (teleprompter)

Headings pop in one at a time and the stack steps up with each new line:

```js
const step = 100 / lines.length;                          // one line's share of the stack height
gsap.set(stack, { yPercent: step * (lines.length - 1) }); // pushed down so line 1 starts where the block will end up
const tl = gsap.timeline({ defaults: { duration: 0.7, ease: "power3.out" } });
lines.forEach((line, i) => {
  tl.from(line, { yPercent: 110, scale: 0.7, autoAlpha: 0 });
  if (i) tl.to(stack, { yPercent: `-=${step}` }, "<");     // the stack steps up as each new line arrives
});
```

Finish with Flip: jump to `progress(1)`, `const state = Flip.getState([stack, ...lines])`, toggle a class that changes the layout (centred → left), `tl.add(Flip.from(state, {duration: 1, ease: "power2.inOut"}))`, then restart. Flip animates any CSS layout change no tween can express.

## 6. Rotators and 3D

- Staggered-stagger rotator: enter and exit staggers offset by one step; no-gap maths in core.md section 4.
- 3D word cube: push the origin back by half the line height (a measured px value as the third `transformOrigin` number) and rotate each word in from `rotationX: -90` and out to `90`; a little `rotationY` on both makes it less mechanical.
- 3D char spin on scroll (cube faces): clone the heading, split original and clone into chars; originals rotate `rotationX: 90` away while clone chars rotate from -90 to 0 on the same stagger, around `transformOrigin: () => \`50% 50% -${header.offsetHeight / 2}\`` with `invalidateOnRefresh: true`. Fade originals out with `power2.in` and clones in fast so no face shows from behind. Clone and split once; rebuild only the animation.
- Rolling headers (three faces) on scroll toggles: scrolltrigger.md section 9.
- Perspective on the immediate parent, or `transformPerspective` per char.

## 7. Character effects and presets

- Rubber band: `scale: distribute({base: 0.4, amount: 1, from: "center", ease: "power1"})` and `x: distribute({base: -w, amount: 2 * w})` (letters fly in from both sides, the middle smallest), staggered from the centre, yoyo.
- Alternating directions and colours: `yPercent: wrap([-100, 100])`, `color: wrap(palette)`.
- Rush, linger, vanish (EasePack `slow`): scale each heading from 0 to several times its size with a `slow(...)` ease, and put opacity on the same stagger with the same ease in yoyo mode (third argument `true`), so it fades in, holds through the slow middle and fades out. The same pair on `x` and `scale` makes words sweep across and swell in passing.
- Flicker (EasePack `rough`): a very short opacity and scale `from()` with a strong, randomised, clamped `rough({...})` ease. Shiver: a few px of `x` over a couple of seconds with many `points` and `taper: "in"`, yoyo.
- Elastic letters: `elastic(amplitude, period)`.
- Presets worth registering as effects: elastic pop, burn-in, per-letter shine (core.md section 8).
- Separate motion and opacity staggers with different stagger eases so letters move and fade on slightly different curves.

## 8. Typewriter, SVG text, gotchas

- TextPlugin: `gsap.to(p, {text: "new words", duration: 2, ease: "none"})`; yoyo for type and delete.
- SVG lettering: chars as paths, stagger `"#text path"`; percentage keyframes with a moving `transformOrigin` give squash-and-stretch hops per letter. One `<text>` per char works too but needs the font loaded and a different natural origin.
- Never animate `<tspan>`s: no transforms, and each char's position depends on the one before.
- Splitting the same element twice gets messy. Split once, pass the pieces to effects.
- Don't animate text the visitor is trying to read for long; rises should finish in about 1–1.5 s.

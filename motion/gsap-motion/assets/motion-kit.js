/* ==================================================================
   motion-kit.js: drop-in GSAP 3.13 effects driven by data attributes.

   Load after GSAP and its plugins (see assets/starter.html). Every
   effect follows the house rules in SKILL.md:
   - fail open: nothing is hidden unless GSAP loaded, 3 s failsafe;
   - measure after document.fonts.ready;
   - every effect lives in gsap.matchMedia(), so reduced motion and
     breakpoints revert cleanly; each effect returns a cleanup for the
     DOM and listeners it added;
   - reveals play on enter and reset only when fully off screen;
   - loops pause when off screen;
   - anything on a path is linear with one shared duration.

   Attributes (details in references/effects.md):
     data-rise                 heading lines rise out of masks
     data-read-along           paragraph lights word by word (call timeline)
     data-ticker data-speed    constant px/s marquee, resize-safe
     data-path-follow          mover travels a curve through data-path-point markers
     data-split-screen         sticky media column, layers slide in per chapter
     data-hscroll              pinned horizontal scroll (containerAnimation)
     data-arc data-from data-to  circle drawn from angle A to B (degrees, 0 = 12 o'clock)
     data-split-center         single-line heading grows out of its middle
     data-march data-speed     dashed stroke marches forever
     data-bounce               drops in and lands with a squash
     data-jitter               children jitter (speed lines), never repeats visibly
     data-stagger-in           children fade up in sequence
     video[data-video]         lazy video that appears only once it can play
   ================================================================== */

(() => {
  const root = document.documentElement;
  const reduceQuery = '(prefers-reduced-motion: reduce)';
  const reduce = matchMedia(reduceQuery).matches;
  const MK = (window.MotionKit = { effects: {}, ready: false, custom: [] });
  // Page scripts add their own effects with MotionKit.add((fx) => { ...; return cleanup; }).
  // They run inside the motion-allowed context after fonts are ready, each
  // in its own try/catch, and are reverted with everything else.
  MK.add = (fn) => { MK.custom.push(fn); if (MK.ready) MK.mm.add('(prefers-reduced-motion: no-preference)', () => fn(MK.effects)); };

  setupVideos(reduce); // independent of GSAP

  if (!window.gsap || !window.ScrollTrigger) return; // fail open: page stays fully visible
  const plugins = ['ScrollTrigger', 'SplitText', 'DrawSVGPlugin', 'MotionPathPlugin', 'CustomEase', 'CustomBounce']
    .map((n) => window[n]).filter(Boolean);
  gsap.registerPlugin(...plugins);

  if (!reduce) root.classList.add('mk-js');
  const failsafe = setTimeout(() => root.classList.remove('mk-js'), 3000);

  document.fonts.ready.then(() => {
    try { init(); }
    catch (e) { console.error('[motion-kit]', e); root.classList.remove('mk-js'); } // fail open
    clearTimeout(failsafe);
    root.classList.add('mk-ready');
    MK.ready = true;
    document.dispatchEvent(new CustomEvent('motion:ready', { detail: MK }));
    window.addEventListener('load', () => ScrollTrigger.refresh());
  });

  /* ------------------------------------------------------------------ */
  function init() {
    const mm = (MK.mm = gsap.matchMedia());
    const $$ = (s) => [...document.querySelectorAll(s)];

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const cleanups = [];
      // Each effect runs on its own: a missing plugin or a bad element
      // shows that element as it is and leaves the rest of the page working.
      const run = (sel, fn, needs = []) => $$(sel).forEach((el) => {
        const missing = needs.filter((n) => !window[n]);
        if (missing.length) { console.warn(`[motion-kit] ${sel} needs ${missing.join(', ')}`); gsap.set(el, { autoAlpha: 1 }); return; }
        try { cleanups.push(fn(el)); }
        catch (e) { console.error('[motion-kit]', sel, e); gsap.set(el, { autoAlpha: 1 }); }
      });
      run('[data-rise]', rise, ['SplitText']);
      run('[data-read-along]', readAlong, ['SplitText']);
      run('[data-ticker]', ticker);
      run('[data-split-center]', splitCenter, ['SplitText']);
      run('[data-march]', march);
      run('[data-bounce]', bounce);
      run('[data-jitter]', jitter);
      run('[data-stagger-in]', staggerIn);
      run('[data-arc]:not([data-hscroll] [data-arc])', (el) => arc(el), ['DrawSVGPlugin']);
      MK.custom.forEach((fn) => { try { cleanups.push(fn(MK.effects)); } catch (e) { console.error('[motion-kit] custom effect', e); } });
      return () => cleanups.forEach((fn) => typeof fn === 'function' && fn());
    });

    // Pinned layouts get their own contexts so crossing a breakpoint
    // rebuilds only them.
    mm.add('(min-width: 821px) and (prefers-reduced-motion: no-preference)', () => {
      const c = $$('[data-split-screen]').map(splitScreen);
      return () => c.forEach((fn) => fn && fn());
    });
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const c = $$('[data-hscroll]').map(hscroll);
      return () => c.forEach((fn) => fn && fn());
    });

    // Without motion, arcs still show their real value (a 1-minute timer is not a full ring).
    mm.add('(prefers-reduced-motion: reduce)', () => { $$('[data-arc]').forEach(arcStatic); });

    // Path-follow measures layout and rebuilds itself on resize; it runs in
    // both motion modes (reduced: full line, mover at the end, events still fire).
    // A conditions object only runs while at least one condition matches, so
    // `any` is there to make it run when motion is allowed too.
    mm.add({ any: 'all', reduced: reduceQuery }, (c) => {
      if (!$$('[data-path-follow]').length) return;
      if (!window.MotionPathPlugin || !window.DrawSVGPlugin) { console.warn('[motion-kit] [data-path-follow] needs MotionPathPlugin and DrawSVGPlugin'); return; }
      const cs = $$('[data-path-follow]').map((el) => { try { return pathFollow(el, c.conditions.reduced); } catch (e) { console.error('[motion-kit] path-follow', e); } });
      return () => cs.forEach((fn) => fn && fn());
    });
  }

  /* ---------------- shared helpers ---------------- */
  const num = (v, d) => (v === undefined || v === '' || isNaN(+v) ? d : +v);
  const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
  const emit = (el, name, detail) => el.dispatchEvent(new CustomEvent('motion:' + name, { bubbles: true, detail }));

  // Play on enter, reset only when the trigger is fully below the screen.
  // Never trigger on the animated element itself: pass its static wrapper.
  function reveal(tl, trigger, opts = {}) {
    const ca = opts.containerAnimation;
    const a = ScrollTrigger.create({ trigger, containerAnimation: ca, start: opts.start || (ca ? 'left 75%' : 'top 80%'), onEnter: () => tl.play() });
    const b = ScrollTrigger.create({ trigger, containerAnimation: ca, start: ca ? 'left right' : 'top bottom', onLeaveBack: () => tl.pause(0) });
    // Already on screen when built (a hero): play it as an intro.
    // Pass {instant: true} to jump to the end state instead.
    if (!ca && ScrollTrigger.isInViewport(trigger, 0.2)) opts.instant ? tl.progress(1) : tl.play();
    return () => { a.kill(); b.kill(); };
  }

  // Pause a looping animation while its element is off screen.
  function whileVisible(anim, trigger) {
    return ScrollTrigger.create({ trigger, start: 'top bottom', end: 'bottom top', onToggle: (s) => anim.paused(!s.isActive) });
  }

  function splitLines(el) {
    const split = SplitText.create(el, { type: 'lines', mask: 'lines', linesClass: 'mk-line' });
    el.classList.add('is-split');
    return split;
  }

  /* ---------------- rise: lines rise out of masks ---------------- */
  function rise(el) {
    const split = splitLines(el);
    gsap.set(el, { autoAlpha: 1 });
    const tl = gsap.timeline({ paused: true })
      .from(split.lines, { yPercent: 112, duration: num(el.dataset.duration, 1.3), ease: 'expo.out', stagger: 0.12 });
    const off = reveal(tl, el.parentElement, { start: el.dataset.start });
    return () => { off(); el.classList.remove('is-split'); };
  }

  /* ---------------- read-along (call timeline) ---------------- */
  // A timeline of calls, scrubbed: each word runs its own short tween,
  // so no word is ever frozen half lit. Pads both ends so the first and
  // last calls fire in both directions.
  function readAlong(p) {
    const split = SplitText.create(p, { type: 'words', wordsClass: 'mk-word' });
    const dim = num(p.dataset.dim, 0.22);
    gsap.set(split.words, { opacity: dim });
    gsap.set(p, { autoAlpha: 1 });
    const accents = [...p.querySelectorAll('.accent, [data-accent]')];
    gsap.set(accents, { backgroundImage: 'linear-gradient(currentColor, currentColor)', backgroundRepeat: 'no-repeat', backgroundPosition: '0 100%', backgroundSize: '0% 1px' });
    const tl = gsap.timeline({ scrollTrigger: { trigger: p.parentElement, start: p.dataset.start || 'top 70%', end: p.dataset.end || 'bottom 40%', scrub: true } });
    const light = (w) => {
      const on = tl.scrollTrigger.direction === 1;
      gsap.to(w, { opacity: on ? 1 : dim, duration: 0.45, overwrite: true });
      const a = w.closest('.accent, [data-accent]');
      if (a) gsap.to(a, { backgroundSize: on ? '100% 1px' : '0% 1px', duration: 0.8, ease: 'power2.out', overwrite: true });
    };
    split.words.forEach((w, i) => tl.call(light, [w], i + 0.01));
    tl.to({}, { duration: 0.01 }, '+=0.01');
  }

  /* ---------------- ticker v2 ---------------- */
  // Markup: [data-ticker] > .mk-ticker-track > (one list or row of items)
  function ticker(el) {
    const track = el.querySelector('.mk-ticker-track') || el.firstElementChild;
    const original = track.firstElementChild;
    const speed = num(el.dataset.speed, 50); // px per second
    const dir = el.dataset.direction === 'right' ? -1 : 1;
    let tween, lastWidth = 0;

    const LAPS = 5000; // finite repeat, started in the middle, so reverse() keeps going
    const build = () => {
      const progress = tween ? tween.progress() : 0; // position within one lap
      const paused = tween ? tween.paused() : false;
      const reversed = tween ? tween.reversed() : false;
      const ts = tween ? tween.timeScale() : 1;
      if (tween) { tween.pause(); tween.kill(); } // pause first: avoids an iOS glitch
      gsap.set(track, { x: 0 });
      track.replaceChildren(original);
      const half = document.createElement('div');
      half.style.display = 'flex';
      half.appendChild(original);
      track.appendChild(half);
      while (half.scrollWidth < innerWidth + 200) { const c = original.cloneNode(true); c.setAttribute('aria-hidden', 'true'); half.appendChild(c); }
      const copy = half.cloneNode(true);
      copy.setAttribute('aria-hidden', 'true');
      track.appendChild(copy);
      const d = half.scrollWidth;
      const dur = d / speed;
      tween = dir === 1
        ? gsap.fromTo(track, { x: 0 }, { x: -d, duration: dur, ease: 'none', repeat: LAPS * 2 })
        : gsap.fromTo(track, { x: -d }, { x: 0, duration: dur, ease: 'none', repeat: LAPS * 2 });
      tween.totalTime(dur * LAPS + progress * dur).timeScale(ts).reversed(reversed).paused(paused);
      lastWidth = innerWidth;
    };
    build();

    const ease = (to) => gsap.to(tween, { timeScale: to, duration: 0.6, ease: 'power2.out', overwrite: true });
    const stop = () => el.dataset.hover !== 'none' && ease(0);
    const go = () => ease(1);
    el.addEventListener('pointerenter', stop);
    el.addEventListener('pointerleave', go);
    const onResize = debounce(() => innerWidth !== lastWidth && build(), 300);
    addEventListener('resize', onResize);
    const st = ScrollTrigger.create({ trigger: el, start: 'top bottom', end: 'bottom top', onToggle: (s) => tween.paused(!s.isActive) });
    el.mkTicker = { reverse: () => tween.reversed(!tween.reversed()).resume(), pause: () => ease(0), play: go };

    return () => {
      removeEventListener('resize', onResize);
      el.removeEventListener('pointerenter', stop);
      el.removeEventListener('pointerleave', go);
      st.kill(); tween && tween.kill();
      track.replaceChildren(original);
      gsap.set(track, { clearProps: 'transform' });
      delete el.mkTicker;
    };
  }

  /* ---------------- path-follow (showpiece) ---------------- */
  // Markup inside [data-path-follow]:
  //   <svg data-path-svg><path data-path-ghost/><path data-path-line/></svg>
  //   <div data-path-mover>…</div>
  //   any number of [data-path-point] elements (stations, steps, cards)
  // Emits motion:path-progress {progress, index} for clocks and counters.
  function pathFollow(section, reduced) {
    const svg = section.querySelector('[data-path-svg]');
    const ghost = section.querySelector('[data-path-ghost]');
    const line = section.querySelector('[data-path-line]');
    const mover = section.querySelector('[data-path-mover]');
    const points = [...section.querySelectorAll('[data-path-point]')];
    if (!svg || !line || points.length < 2) return;
    const curviness = num(section.dataset.curviness, 1.25);
    const at = section.dataset.at || 'center 58%';
    let ctx, fractions = [], lastWidth = 0;

    const centre = (el) => { const t = el.querySelector('[data-path-dot]') || el; return t.getBoundingClientRect(); };
    const update = (p) => {
      let i = 0;
      while (i < fractions.length - 1 && p >= fractions[i + 1] - 0.004) i++;
      points.forEach((pt, k) => pt.classList.toggle('is-passed', p >= fractions[k] - 0.004));
      emit(section, 'path-progress', { progress: p, index: i, fractions });
    };

    const build = () => {
      if (ctx) ctx.revert();
      ctx = gsap.context(() => {
        const box = section.getBoundingClientRect();
        const w = section.clientWidth, h = section.offsetHeight;
        svg.setAttribute('width', w); svg.setAttribute('height', h); svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
        const pts = points.map((el) => { const r = centre(el); return { x: r.left + r.width / 2 - box.left, y: r.top + r.height / 2 - box.top }; });
        const d = MotionPathPlugin.rawPathToString(MotionPathPlugin.arrayToRawPath(pts, { curviness }));
        line.setAttribute('d', d);
        if (ghost) ghost.setAttribute('d', d);

        // Each point's position along the curve, 0–1, by sampling.
        const total = line.getTotalLength(), n = 600, along = [];
        for (let k = 0; k <= n; k++) along.push(line.getPointAtLength((k / n) * total));
        fractions = pts.map((p, i) => {
          if (i === 0) return 0;
          if (i === pts.length - 1) return 1;
          let best = 0, bd = Infinity;
          along.forEach((q, k) => { const dd = (q.x - p.x) ** 2 + (q.y - p.y) ** 2; if (dd < bd) { bd = dd; best = k; } });
          return best / n;
        });

        const first = points[0].querySelector('[data-path-dot]') || points[0];
        const last = points[points.length - 1].querySelector('[data-path-dot]') || points[points.length - 1];
        const trig = { trigger: first, start: at, endTrigger: last, end: at, onUpdate: (s) => update(s.progress), onRefresh: (s) => update(s.progress) };

        if (reduced) {
          if (mover) gsap.set(mover, { x: pts.at(-1).x, y: pts.at(-1).y, xPercent: -50, yPercent: -50 });
          ScrollTrigger.create(trig);
          return;
        }
        const tl = gsap.timeline({ defaults: { ease: 'none', duration: 1 }, scrollTrigger: { ...trig, scrub: num(section.dataset.scrub, 0.6) } })
          .fromTo(line, { drawSVG: '0%' }, { drawSVG: '100%' }, 0);
        if (mover) tl.to(mover, { motionPath: { path: line, align: line, alignOrigin: [0.5, 0.5], autoRotate: section.dataset.rotate !== undefined }, }, 0);
      }, section);
      lastWidth = innerWidth;
    };
    build();
    const onResize = debounce(() => { if (innerWidth !== lastWidth) { build(); ScrollTrigger.refresh(); } }, 300);
    addEventListener('resize', onResize);
    return () => { removeEventListener('resize', onResize); ctx && ctx.revert(); points.forEach((pt) => pt.classList.remove('is-passed')); };
  }

  /* ---------------- split screen ---------------- */
  // [data-split-screen] > [data-split-chapter]… and [data-split-layer]…
  // The media column is sticky in CSS (motion-kit.css); the class
  // is-pinned turns that layout on only while this effect runs.
  function splitScreen(section) {
    section.classList.add('is-pinned');
    ScrollTrigger.refresh();
    const chapters = [...section.querySelectorAll('[data-split-chapter]')];
    const layers = [...section.querySelectorAll('[data-split-layer]')];
    layers.forEach((layer, i) => {
      const ch = chapters[i + 1];
      if (!ch) return;
      gsap.timeline({ scrollTrigger: { trigger: ch, start: 'top 95%', end: 'top 25%', scrub: true } })
        .fromTo(layer, { yPercent: 101 }, { yPercent: 0, ease: 'none' }, 0)
        .fromTo(layer.firstElementChild, { scale: 1.18 }, { scale: 1, ease: 'none' }, 0);
    });
    return () => section.classList.remove('is-pinned');
  }

  /* ---------------- horizontal scroll (containerAnimation) ---------------- */
  // [data-hscroll] > [data-hscroll-track] > [data-hscroll-item]…
  // Items get is-active while centred and emit motion:hscroll-item.
  // [data-arc] inside an item draws when its item arrives.
  // Optional data-colors="#a,#b,#c" blends the section background per item.
  function hscroll(section) {
    const track = section.querySelector('[data-hscroll-track]');
    const items = [...section.querySelectorAll('[data-hscroll-item]')];
    if (!track || !items.length) return;
    section.classList.add('is-hscroll');
    const distance = () => track.scrollWidth - section.clientWidth;
    const tween = gsap.to(track, {
      x: () => -distance(), ease: 'none',
      scrollTrigger: { trigger: section, start: 'top top', end: () => '+=' + distance(), pin: true, scrub: 0.5, invalidateOnRefresh: true },
    });
    const colors = (section.dataset.colors || '').split(',').map((s) => s.trim()).filter(Boolean);
    if (colors.length > 1) {
      const bg = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: section, start: 'top top', end: () => '+=' + distance(), scrub: true, invalidateOnRefresh: true } });
      gsap.set(section, { backgroundColor: colors[0] });
      colors.slice(1).forEach((c) => bg.to(section, { backgroundColor: c }));
    }
    const arcs = [];
    items.forEach((item, i) => {
      ScrollTrigger.create({
        trigger: item, containerAnimation: tween, start: 'left 60%', end: 'right 40%',
        onToggle: (s) => { item.classList.toggle('is-active', s.isActive); if (s.isActive) emit(section, 'hscroll-item', { index: i, item }); },
      });
      if (window.DrawSVGPlugin) item.querySelectorAll('[data-arc]').forEach((a) => arcs.push(arc(a, tween, item)));
    });
    return () => { section.classList.remove('is-hscroll'); arcs.forEach((f) => f && f()); };
  }

  /* ---------------- arc-draw: circle from angle A to angle B ---------------- */
  // <circle data-arc data-from="0" data-to="270"> (degrees, clockwise, 0 = 12 o'clock)
  // data-duration, data-erase (erase in the same direction afterwards)
  function arc(el, containerAnimation, trigger) {
    const a = num(el.dataset.from, 0), b = num(el.dataset.to, 360);
    let pa = (a / 360) * 100, pb = (b / 360) * 100;
    if (pb <= pa) pb += 100;
    gsap.set(el, { rotation: -90, transformOrigin: '50% 50%' }); // stroke starts at 12 o'clock
    const tl = gsap.timeline({ paused: true })
      .fromTo(el, { drawSVG: `${pa}% ${pa}%` }, { drawSVG: `${pa}% ${pb}%`, duration: num(el.dataset.duration, 1.2), ease: el.dataset.ease || 'power2.inOut' })
      .fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.15 }, 0); // a zero-length round cap shows as a dot
    gsap.set(el, { opacity: 0 });
    if (el.dataset.erase !== undefined) tl.to(el, { drawSVG: `${pb}% ${pb}%`, duration: 0.8, ease: 'power2.in' }, '+=0.4');
    return reveal(tl, trigger || el.closest('svg').parentElement, { containerAnimation });
  }

  // Final state without animation or plugins: a dash the length of the arc.
  function arcStatic(el) {
    const a = num(el.dataset.from, 0), b = num(el.dataset.to, 360);
    const len = el.getTotalLength();
    let span = ((b - a) % 360 + 360) % 360 || 360;
    el.style.strokeDasharray = `${(span / 360) * len} ${len}`;
    el.style.strokeDashoffset = `${-(a / 360) * len}`;
    el.style.transformBox = 'fill-box';
    el.style.transformOrigin = '50% 50%';
    el.style.transform = 'rotate(-90deg)';
  }

  /* ---------------- split-center: grows out of its middle ---------------- */
  // A single-line heading. JS splits the string at its middle character
  // into two clipped halves; both slide out from the seam while their
  // letters stagger outward from it.
  function splitCenter(el) {
    const text = el.textContent.trim();
    const original = el.innerHTML;
    let mid = Math.floor(text.length / 2);
    const sp = text.lastIndexOf(' ', mid), sp2 = text.indexOf(' ', mid); // prefer a word gap near the middle
    if (sp > 0 && mid - sp < 4) mid = sp; else if (sp2 > 0 && sp2 - mid < 4) mid = sp2;
    el.setAttribute('aria-label', text);
    el.innerHTML = '';
    const halves = [text.slice(0, mid), text.slice(mid)].map((t, i) => {
      const box = document.createElement('span');
      box.className = 'mk-sc-half';
      box.setAttribute('aria-hidden', 'true');
      const inner = document.createElement('span');
      inner.className = 'mk-sc-inner';
      inner.textContent = t;
      box.appendChild(inner);
      el.appendChild(box);
      return inner;
    });
    gsap.set(el, { autoAlpha: 1 });
    const sl = SplitText.create(halves[0], { type: 'chars' });
    const sr = SplitText.create(halves[1], { type: 'chars' });
    const tl = gsap.timeline({ paused: true, defaults: { duration: 1.1, ease: 'expo.out' } })
      .from(halves, { xPercent: gsap.utils.wrap([101, -101]) }, 0)
      .from(sl.chars, { opacity: 0, yPercent: 30, stagger: { amount: 0.4, from: 'end' } }, 0)
      .from(sr.chars, { opacity: 0, yPercent: 30, stagger: { amount: 0.4, from: 'start' } }, 0);
    const off = reveal(tl, el.parentElement);
    return () => { off(); sl.revert(); sr.revert(); el.innerHTML = original; el.removeAttribute('aria-label'); };
  }

  /* ---------------- march: dashes loop forever ---------------- */
  // A stroked path/line with stroke-dasharray set in CSS or markup.
  // Moves the offset by exactly one full dash pattern, so the loop is seamless.
  function march(el) {
    const dash = getComputedStyle(el).strokeDasharray.split(/[ ,]+/).map(parseFloat).filter((n) => !isNaN(n));
    if (!dash.length) return;
    let period = dash.reduce((s, n) => s + n, 0);
    if (dash.length % 2) period *= 2; // odd lists repeat twice in SVG
    const speed = num(el.dataset.speed, 30); // px per second
    const dir = el.dataset.direction === 'reverse' ? 1 : -1;
    const t = gsap.fromTo(el, { strokeDashoffset: 0 }, { strokeDashoffset: dir * period, duration: period / speed, ease: 'none', repeat: -1 });
    const st = whileVisible(t, el.closest('svg') || el);
    return () => { st.kill(); t.kill(); gsap.set(el, { clearProps: 'strokeDashoffset' }); };
  }

  /* ---------------- bounce-squash: drop and settle ---------------- */
  // data-height (px to fall, default 180), data-strength (0–1), data-squash (1–3)
  let bounceId = 0;
  function bounce(el) {
    if (!window.CustomBounce) { gsap.set(el, { autoAlpha: 1 }); return; }
    const name = 'mk-bounce-' + bounceId++;
    CustomBounce.create(name, { strength: num(el.dataset.strength, 0.6), squash: num(el.dataset.squash, 2) });
    gsap.set(el, { transformOrigin: '50% 100%', autoAlpha: 1 });
    const dur = num(el.dataset.duration, 1.8);
    const tl = gsap.timeline({ paused: true })
      .from(el, { y: -num(el.dataset.height, 180), duration: dur, ease: name }, 0)
      .to(el, { scaleX: 1.35, scaleY: 0.7, duration: dur, ease: name + '-squash' }, 0);
    return reveal(tl, el.parentElement);
  }

  /* ---------------- jitter: speed lines and noise ---------------- */
  // Children shake on x by data-amount px; repeatRefresh picks new values each pass.
  function jitter(el) {
    const amt = num(el.dataset.amount, 10);
    const t = gsap.to(el.children, {
      x: () => gsap.utils.random(-amt, amt), opacity: () => gsap.utils.random(0.4, 1),
      duration: num(el.dataset.duration, 0.12), ease: 'none',
      stagger: { each: 0, repeat: -1, yoyo: true, repeatRefresh: true },
    });
    const st = whileVisible(t, el);
    return () => { st.kill(); t.kill(); gsap.set(el.children, { clearProps: 'transform,opacity' }); };
  }

  /* ---------------- stagger-in: children fade up ---------------- */
  function staggerIn(el) {
    gsap.set(el, { autoAlpha: 1 });
    const tl = gsap.timeline({ paused: true })
      .from(el.children, { y: num(el.dataset.y, 28), autoAlpha: 0, duration: 0.9, ease: 'power3.out', stagger: num(el.dataset.stagger, 0.1) });
    return reveal(tl, el);
  }

  /* ---------------- video slots ---------------- */
  // <video data-video="a.mp4" data-video-portrait="a-9x16.mp4" muted loop playsinline preload="none">
  // Loaded near the screen; gets .is-live only once it can play, so a
  // missing file leaves the drawn stand-in showing. Nothing autoplays
  // under reduced motion. Pauses off screen. Emits motion:video-live.
  function setupVideos(reduced) {
    if (reduced || !('IntersectionObserver' in window)) return;
    const play = new IntersectionObserver((es) => es.forEach((e) => {
      const v = e.target;
      if (v.classList.contains('is-live')) e.isIntersecting ? v.play().catch(() => {}) : v.pause();
    }));
    const load = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      const v = e.target;
      load.unobserve(v);
      v.addEventListener('canplay', () => {
        v.classList.add('is-live');
        v.play().catch(() => {});
        emit(v, 'video-live', { video: v });
        play.observe(v);
      }, { once: true });
      v.preload = 'auto'; // with preload="none", canplay never fires
      v.src = v.dataset.videoPortrait && innerHeight > innerWidth ? v.dataset.videoPortrait : v.dataset.video;
      v.load();
    }), { rootMargin: '300px 0px' });
    document.querySelectorAll('video[data-video]').forEach((v) => load.observe(v));
  }

  Object.assign(MK.effects, { rise, readAlong, ticker, pathFollow, splitScreen, hscroll, arc, splitCenter, march, bounce, jitter, staggerIn, reveal, whileVisible });
})();

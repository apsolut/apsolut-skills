/* ==========================================================================
   apsolut-instrument-sites · Portable 60fps Motion Engine (Zero Dependencies)
   Load deferred before </body>:
     <script src="motion-core.js" defer></script>

   Provides:
   1. Fail-safe [data-reveal] & [data-stagger] IntersectionObserver + passive
      scroll sweep + MutationObserver + window.refreshMotionObservers()
   2. Single-listener rAF pointer pipeline for [data-spotlight] & [data-magnetic]
   3. Tabular-nums [data-counter] number tickers (data-prefix / data-suffix / data-decimals)
   4. Full prefers-reduced-motion: reduce compliance
   ========================================================================== */
(function () {
  'use strict';

  var reducedMotionQuery = window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : { matches: false };
  var finePointerQuery = window.matchMedia
    ? window.matchMedia('(hover: hover) and (pointer: fine)')
    : { matches: false };

  function isReducedMotion() {
    return !!(reducedMotionQuery && reducedMotionQuery.matches);
  }

  function isFinePointer() {
    return !!(finePointerQuery && finePointerQuery.matches);
  }

  /* ---------- 1. Fail-Safe Scroll Reveals ([data-reveal], [data-stagger]) ---------- */
  var revealObserver = null;
  var revealSweepScheduled = false;

  function assignStaggerIndices(container) {
    var children = container.children;
    for (var i = 0; i < children.length; i++) {
      children[i].style.setProperty('--stagger-i', String(Math.min(i, 6)));
    }
  }

  function revealElement(el) {
    if (!el || el.classList.contains('is-revealed')) return;
    el.classList.add('is-revealed');
    if (revealObserver) {
      try { revealObserver.unobserve(el); } catch (e) {}
    }
  }

  function isInOrAboveViewport(el) {
    var rect = el.getBoundingClientRect();
    var vh = window.innerHeight || document.documentElement.clientHeight || 900;
    return rect.top <= vh + 90;
  }

  function sweepVisibleReveals() {
    revealSweepScheduled = false;
    var nodes = document.querySelectorAll('[data-reveal]:not(.is-revealed), [data-stagger]:not(.is-revealed)');
    for (var i = 0; i < nodes.length; i++) {
      if (isReducedMotion() || isInOrAboveViewport(nodes[i])) {
        revealElement(nodes[i]);
      }
    }
  }

  function scheduleSweep() {
    if (!revealSweepScheduled) {
      revealSweepScheduled = true;
      window.requestAnimationFrame(sweepVisibleReveals);
    }
  }

  function observeRevealTargets() {
    var staggers = document.querySelectorAll('[data-stagger]');
    for (var s = 0; s < staggers.length; s++) {
      assignStaggerIndices(staggers[s]);
    }

    var targets = document.querySelectorAll('[data-reveal]:not(.is-revealed), [data-stagger]:not(.is-revealed)');
    for (var i = 0; i < targets.length; i++) {
      var el = targets[i];
      if (isReducedMotion() || !revealObserver || isInOrAboveViewport(el)) {
        revealElement(el);
      } else {
        revealObserver.observe(el);
      }
    }
  }

  function initRevealObserver() {
    if (isReducedMotion() || !('IntersectionObserver' in window)) {
      var all = document.querySelectorAll('[data-reveal], [data-stagger]');
      for (var i = 0; i < all.length; i++) {
        all[i].classList.add('is-revealed');
      }
      return;
    }

    if (!revealObserver) {
      revealObserver = new IntersectionObserver(function (entries) {
        for (var i = 0; i < entries.length; i++) {
          if (entries[i].isIntersecting || entries[i].boundingClientRect.top <= (window.innerHeight || 900)) {
            revealElement(entries[i].target);
          }
        }
      }, {
        threshold: 0.01,
        rootMargin: '100px 0px 100px 0px'
      });

      window.addEventListener('scroll', scheduleSweep, { passive: true });
      window.addEventListener('resize', scheduleSweep, { passive: true });
    }

    observeRevealTargets();
  }

  /* ---------- 2. Tabular Monospace Number Tickers ([data-counter]) ---------- */
  var counterObserver = null;

  function parseCounterSpec(el) {
    var rawAttr = el.getAttribute('data-counter');
    var rawStr = (rawAttr !== null && rawAttr !== '')
      ? String(rawAttr).trim()
      : String(el.textContent || '').trim();
    var target = parseFloat(rawStr.replace(/,/g, ''));
    if (isNaN(target)) return null;

    var prefix = el.getAttribute('data-prefix') || '';
    var suffix = el.getAttribute('data-suffix') || '';
    var decAttr = el.getAttribute('data-decimals');
    var decimals = 0;

    if (decAttr !== null && decAttr !== '') {
      decimals = Math.max(0, parseInt(decAttr, 10) || 0);
    } else {
      var dotIdx = rawStr.indexOf('.');
      if (dotIdx !== -1) {
        decimals = rawStr.slice(dotIdx + 1).replace(/[^0-9]/g, '').length;
      }
    }

    return { target: target, prefix: prefix, suffix: suffix, decimals: decimals };
  }

  function formatCounterValue(val, spec) {
    var negativeInPrefix = spec.prefix.indexOf('-') !== -1;
    var num = negativeInPrefix ? Math.abs(val) : val;
    var formatted = spec.decimals > 0
      ? num.toFixed(spec.decimals)
      : Math.round(num).toLocaleString('en-US');
    return spec.prefix + formatted + spec.suffix;
  }

  function runCounter(el) {
    if (!el || el.getAttribute('data-counter-done') === '1') return;
    var spec = parseCounterSpec(el);
    if (!spec) return;

    el.setAttribute('data-counter-done', '1');
    if (counterObserver) {
      try { counterObserver.unobserve(el); } catch (e) {}
    }

    if (isReducedMotion()) {
      el.textContent = formatCounterValue(spec.target, spec);
      return;
    }

    var duration = 880;
    var startTs = 0;

    function step(ts) {
      if (!startTs) startTs = ts;
      var p = Math.min(1, (ts - startTs) / duration);
      var eased = p === 1 ? 1 : 1 - Math.pow(2, -10 * p);
      el.textContent = formatCounterValue(spec.target * eased, spec);
      if (p < 1) {
        window.requestAnimationFrame(step);
      } else {
        el.textContent = formatCounterValue(spec.target, spec);
      }
    }

    window.requestAnimationFrame(step);
  }

  function observeCounters() {
    var counters = document.querySelectorAll('[data-counter]:not([data-counter-done="1"])');
    if (!counters.length) return;

    if (isReducedMotion() || !('IntersectionObserver' in window)) {
      for (var i = 0; i < counters.length; i++) {
        runCounter(counters[i]);
      }
      return;
    }

    if (!counterObserver) {
      counterObserver = new IntersectionObserver(function (entries) {
        for (var i = 0; i < entries.length; i++) {
          if (entries[i].isIntersecting) {
            runCounter(entries[i].target);
          }
        }
      }, { threshold: 0.15, rootMargin: '40px 0px' });
    }

    for (var j = 0; j < counters.length; j++) {
      var el = counters[j];
      var rect = el.getBoundingClientRect();
      if (rect.top < (window.innerHeight || 900) && rect.bottom > 0) {
        runCounter(el);
      } else {
        counterObserver.observe(el);
      }
    }
  }

  /* ---------- 3. Delegated Pointer Pipeline ([data-spotlight], [data-magnetic]) ---------- */
  function initPointerMicroInteractions() {
    var activeSpotlight = null;
    var activeMagnetic = null;
    var pointerX = 0;
    var pointerY = 0;
    var pointerTarget = null;
    var pointerRaf = 0;

    function resetSpotlight() {
      if (activeSpotlight) {
        activeSpotlight.classList.remove('is-spotlit');
        activeSpotlight = null;
      }
    }

    function resetMagnetic() {
      if (activeMagnetic) {
        activeMagnetic.classList.remove('is-magnetic-active');
        activeMagnetic.style.transform = '';
        activeMagnetic = null;
      }
    }

    function updatePointerEffects() {
      pointerRaf = 0;
      if (isReducedMotion() || !isFinePointer() || !pointerTarget) {
        resetSpotlight();
        resetMagnetic();
        return;
      }

      var spotEl = pointerTarget.closest ? pointerTarget.closest('[data-spotlight]') : null;
      if (spotEl !== activeSpotlight) {
        resetSpotlight();
        activeSpotlight = spotEl;
      }
      if (activeSpotlight) {
        var sr = activeSpotlight.getBoundingClientRect();
        activeSpotlight.style.setProperty('--mx', Math.round(pointerX - sr.left) + 'px');
        activeSpotlight.style.setProperty('--my', Math.round(pointerY - sr.top) + 'px');
        activeSpotlight.classList.add('is-spotlit');
      }

      var magEl = pointerTarget.closest ? pointerTarget.closest('[data-magnetic]') : null;
      if (magEl !== activeMagnetic) {
        resetMagnetic();
        activeMagnetic = magEl;
      }
      if (activeMagnetic) {
        var mr = activeMagnetic.getBoundingClientRect();
        if (mr.width > 0 && mr.height > 0) {
          var dx = ((pointerX - mr.left) / mr.width - 0.5) * 2;
          var dy = ((pointerY - mr.top) / mr.height - 0.5) * 2;
          var tx = Math.max(-5, Math.min(5, dx * 5));
          var ty = Math.max(-4, Math.min(4, dy * 4));
          activeMagnetic.classList.add('is-magnetic-active');
          activeMagnetic.style.transform = 'translate3d(' + tx.toFixed(2) + 'px,' + ty.toFixed(2) + 'px,0)';
        }
      }
    }

    document.addEventListener('pointermove', function (ev) {
      if (ev.pointerType && ev.pointerType !== 'mouse' && ev.pointerType !== 'pen') return;
      if (isReducedMotion() || !isFinePointer()) return;
      pointerX = ev.clientX;
      pointerY = ev.clientY;
      pointerTarget = ev.target;
      if (!pointerRaf) {
        pointerRaf = window.requestAnimationFrame(updatePointerEffects);
      }
    }, { passive: true });

    document.addEventListener('pointerleave', function () {
      pointerTarget = null;
      resetSpotlight();
      resetMagnetic();
    }, { passive: true });

    window.addEventListener('blur', function () {
      pointerTarget = null;
      resetSpotlight();
      resetMagnetic();
    });
  }

  /* ---------- 4. Public Refresh Hook & Dynamic DOM Watcher ---------- */
  var mutationDebounce = 0;

  function refreshAll() {
    observeRevealTargets();
    observeCounters();
  }

  window.refreshMotionObservers = refreshAll;

  function initMutationWatcher() {
    if (!('MutationObserver' in window) || !document.body) return;

    var mo = new MutationObserver(function (mutations) {
      var relevant = false;
      for (var i = 0; i < mutations.length; i++) {
        var m = mutations[i];
        if (!m.addedNodes || !m.addedNodes.length) continue;
        for (var j = 0; j < m.addedNodes.length; j++) {
          var node = m.addedNodes[j];
          if (node.nodeType === 1) {
            if (
              node.hasAttribute('data-reveal') ||
              node.hasAttribute('data-stagger') ||
              node.hasAttribute('data-counter') ||
              (node.querySelector && node.querySelector('[data-reveal],[data-stagger],[data-counter]'))
            ) {
              relevant = true;
              break;
            }
          }
        }
        if (relevant) break;
      }

      if (relevant) {
        if (mutationDebounce) window.clearTimeout(mutationDebounce);
        mutationDebounce = window.setTimeout(refreshAll, 50);
      }
    });

    mo.observe(document.body, { childList: true, subtree: true });
  }

  /* ---------- 5. Bootstrap ---------- */
  function boot() {
    if (!isReducedMotion()) {
      var initialReveals = document.querySelectorAll('[data-reveal], [data-stagger]');
      for (var i = 0; i < initialReveals.length; i++) {
        if (isInOrAboveViewport(initialReveals[i])) {
          initialReveals[i].classList.add('is-revealed');
        }
      }
      document.documentElement.classList.add('motion-js');
    }

    initRevealObserver();
    observeCounters();
    initPointerMicroInteractions();
    initMutationWatcher();

    if (reducedMotionQuery && reducedMotionQuery.addEventListener) {
      reducedMotionQuery.addEventListener('change', function () {
        if (isReducedMotion()) {
          document.documentElement.classList.remove('motion-js');
          sweepVisibleReveals();
          observeCounters();
        }
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();

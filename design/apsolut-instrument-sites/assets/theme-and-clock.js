/* ==========================================================================
   apsolut-instrument-sites · Zero-FOUC Theme Engine & Live Timezone Clock
   Load synchronously inside <head> BEFORE first paint:
     <script src="theme-and-clock.js"></script>

   Features:
   - Paper (light default) & Carbon (html[data-theme="dark"]) switching
   - URL override (?theme=dark|carbon|light|paper) + localStorage persistence
     (customizable via <html data-theme-key="my-site-theme">)
   - Binds all [data-theme-toggle] buttons & dispatches 'theme:change' event
   - Drives configurable live clocks on [data-live-clock="Europe/Berlin"]
     with optional data-clock-prefix="MUC" (pauses when tab is hidden and
     renders static timestamp under prefers-reduced-motion: reduce)
   ========================================================================== */
(function () {
  'use strict';

  var root = document.documentElement;
  var storageKey = root.getAttribute('data-theme-key') || 'instrument-theme';

  function normalize(val) {
    if (!val) return 'light';
    var v = String(val).toLowerCase().trim();
    return (v === 'dark' || v === 'carbon') ? 'dark' : 'light';
  }

  function readInitialTheme() {
    try {
      var q = new URLSearchParams(window.location.search).get('theme');
      if (q !== null) return normalize(q);
    } catch (e) {}
    try {
      var stored = localStorage.getItem(storageKey);
      if (stored) return normalize(stored);
    } catch (e) {}
    var defaultAttr = root.getAttribute('data-default-theme');
    return defaultAttr ? normalize(defaultAttr) : 'light';
  }

  function applyTheme(mode, persist) {
    var next = normalize(mode);
    if (next === 'dark') {
      root.setAttribute('data-theme', 'dark');
    } else {
      root.removeAttribute('data-theme');
    }
    if (persist) {
      try { localStorage.setItem(storageKey, next); } catch (e) {}
    }
    return next;
  }

  // Execute immediately in <head> before body paint (zero FOUC)
  var current = applyTheme(readInitialTheme(), false);

  function syncToggles() {
    var isDark = current === 'dark';
    var buttons = document.querySelectorAll('[data-theme-toggle]');
    for (var i = 0; i < buttons.length; i++) {
      var btn = buttons[i];
      btn.setAttribute('aria-pressed', isDark ? 'true' : 'false');
      btn.setAttribute(
        'title',
        isDark ? 'Switch to Paper (light) theme' : 'Switch to Carbon (dark) theme'
      );
    }
  }

  function derivePrefix(tz, el) {
    var explicit = el.getAttribute('data-clock-prefix');
    if (explicit !== null) return explicit.trim();
    if (!tz || tz.indexOf('/') === -1) return 'UTC';
    var city = tz.split('/').pop().replace(/_/g, ' ').toUpperCase();
    return city.slice(0, 3);
  }

  function initClocks() {
    var nodes = document.querySelectorAll('[data-live-clock]');
    if (!nodes.length) return;

    var entries = [];
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      var tz = el.getAttribute('data-live-clock') || 'UTC';
      var prefix = derivePrefix(tz, el);
      try {
        var fmt = new Intl.DateTimeFormat('en-GB', {
          timeZone: tz,
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
          timeZoneName: 'short'
        });
        entries.push({ el: el, fmt: fmt, prefix: prefix });
      } catch (e) {}
    }

    if (!entries.length) return;

    function tick() {
      var now = new Date();
      for (var j = 0; j < entries.length; j++) {
        var item = entries[j];
        var formatted = item.fmt.format(now).replace(',', '');
        item.el.textContent = item.prefix ? (item.prefix + ' ' + formatted) : formatted;
      }
    }

    tick();
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    var timer = window.setInterval(function () {
      if (!document.hidden) tick();
    }, 1000);

    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) tick();
    });
    window.addEventListener('pagehide', function () {
      window.clearInterval(timer);
    });
  }

  function bindUI() {
    syncToggles();
    var buttons = document.querySelectorAll('[data-theme-toggle]');
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].addEventListener('click', function () {
        current = applyTheme(current === 'dark' ? 'light' : 'dark', true);
        syncToggles();
        try {
          window.dispatchEvent(new CustomEvent('theme:change', { detail: { theme: current } }));
        } catch (e) {}
      });
    }
    initClocks();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindUI);
  } else {
    bindUI();
  }
})();

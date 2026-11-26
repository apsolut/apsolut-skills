#!/usr/bin/env node
/**
 * verify-browser.mjs — Zero-dependency real-browser CDP visual & DOM verifier
 * Usage:
 *   node scripts/verify-browser.mjs <site-dir> [--out=shots] [--pages=index.html,projects.html] [--browser=/path/to/chrome]
 *
 * Uses Node 22+ built-in http + WebSocket + child_process against local Chrome/Edge:
 *   1. Starts an ephemeral static HTTP server for <site-dir>
 *   2. Visits pages at Desktop (1440x900) and Mobile (390x844) in Paper (?theme=light) and Carbon (?theme=dark)
 *   3. Asserts 0 console errors, 0 uncaught page errors, 0 local HTTP >=400s, 0px horizontal overflow, 0 stuck [data-reveal]
 *   4. Saves full-viewport PNG screenshots to --out (when --out is passed or defaults to ./shots if requested)
 */

import { createServer } from 'node:http';
import { readFileSync, readdirSync, existsSync, statSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join, resolve, extname, normalize } from 'node:path';
import { spawn } from 'node:child_process';
import { tmpdir } from 'node:os';

const args = process.argv.slice(2);
const rootArg = args.find((a) => !a.startsWith('--'));
if (!rootArg) {
  console.error('Usage: node verify-browser.mjs <site-dir> [--out=shots] [--pages=index.html,about.html] [--browser=/path/to/chrome]');
  process.exit(2);
}

const ROOT = resolve(rootArg);
if (!existsSync(ROOT) || !statSync(ROOT).isDirectory()) {
  console.error(`FAIL  Directory not found: ${ROOT}`);
  process.exit(2);
}

const outArg = args.find((a) => a.startsWith('--out='));
const OUT_DIR = outArg ? resolve(outArg.slice('--out='.length)) : null;
if (OUT_DIR) mkdirSync(OUT_DIR, { recursive: true });

const pagesArg = args.find((a) => a.startsWith('--pages='));
const requestedPages = pagesArg
  ? pagesArg.slice('--pages='.length).split(',').map((s) => s.trim()).filter(Boolean)
  : readdirSync(ROOT).filter((f) => f.endsWith('.html')).sort((a, b) => (a === 'index.html' ? -1 : b === 'index.html' ? 1 : a.localeCompare(b)));

if (requestedPages.length === 0) {
  console.error(`FAIL  No .html pages found in ${ROOT}`);
  process.exit(2);
}

/* ---------- 1. Locate Chrome / Chromium / Edge Binary ---------- */
function findBrowserBinary() {
  const custom = args.find((a) => a.startsWith('--browser='));
  if (custom) return custom.slice('--browser='.length);
  if (process.env.CHROME_PATH && existsSync(process.env.CHROME_PATH)) return process.env.CHROME_PATH;

  const candidates =
    process.platform === 'win32'
      ? [
          join(process.env.ProgramFiles || 'C:\\Program Files', 'Google\\Chrome\\Application\\chrome.exe'),
          join(process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)', 'Google\\Chrome\\Application\\chrome.exe'),
          join(process.env.LOCALAPPDATA || '', 'Google\\Chrome\\Application\\chrome.exe'),
          join(process.env.ProgramFiles || 'C:\\Program Files', 'Microsoft\\Edge\\Application\\msedge.exe'),
          join(process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)', 'Microsoft\\Edge\\Application\\msedge.exe')
        ]
      : process.platform === 'darwin'
        ? [
            '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
            '/Applications/Chromium.app/Contents/MacOS/Chromium',
            '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge'
          ]
        : [
            '/usr/bin/google-chrome',
            '/usr/bin/google-chrome-stable',
            '/usr/bin/chromium',
            '/usr/bin/chromium-browser',
            '/usr/bin/microsoft-edge'
          ];

  const found = candidates.find((p) => p && existsSync(p));
  if (!found) {
    throw new Error('Could not find Chrome, Chromium, or Edge. Pass --browser=/path/to/chrome or set CHROME_PATH.');
  }
  return found;
}

/* ---------- 2. Ephemeral Static HTTP Server ---------- */
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ico': 'image/x-icon'
};

function startStaticServer(rootDir) {
  return new Promise((resolveServer) => {
    const server = createServer((req, res) => {
      try {
        const u = new URL(req.url || '/', 'http://127.0.0.1');
        let pathname = decodeURIComponent(u.pathname);
        if (pathname === '/') pathname = '/index.html';
        const safePath = normalize(join(rootDir, pathname));
        if (!safePath.startsWith(rootDir) || !existsSync(safePath) || statSync(safePath).isDirectory()) {
          res.writeHead(404, { 'Content-Type': 'text/plain' });
          res.end('Not found');
          return;
        }
        const ext = extname(safePath).toLowerCase();
        res.writeHead(200, {
          'Content-Type': MIME[ext] || 'application/octet-stream',
          'Cache-Control': 'no-store'
        });
        res.end(readFileSync(safePath));
      } catch (_) {
        res.writeHead(500);
        res.end('Server error');
      }
    });
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolveServer({ server, port: addr.port });
    });
  });
}

/* ---------- 3. Minimal Chrome DevTools Protocol (CDP) Client ---------- */
function launchBrowserWithCdp(binaryPath, userDataDir) {
  return new Promise((resolveBrowser, rejectBrowser) => {
    const proc = spawn(
      binaryPath,
      [
        '--headless=new',
        '--remote-debugging-port=0',
        `--user-data-dir=${userDataDir}`,
        '--no-first-run',
        '--no-default-browser-check',
        '--disable-background-networking',
        '--disable-extensions',
        '--disable-sync',
        '--disable-gpu',
        '--hide-scrollbars',
        '--mute-audio',
        'about:blank'
      ],
      { stdio: ['ignore', 'ignore', 'pipe'] }
    );

    let stderrBuf = '';
    const timer = setTimeout(() => {
      proc.kill();
      rejectBrowser(new Error(`Timed out waiting for DevTools WebSocket.\n${stderrBuf}`));
    }, 12000);

    proc.stderr.on('data', (chunk) => {
      stderrBuf += chunk.toString();
      const m = stderrBuf.match(/DevTools listening on (ws:\/\/[^\r\n]+)/);
      if (m) {
        clearTimeout(timer);
        resolveBrowser({ proc, wsUrl: m[1] });
      }
    });

    proc.on('error', (err) => {
      clearTimeout(timer);
      rejectBrowser(err);
    });
  });
}

class CdpConnection {
  constructor(ws) {
    this.ws = ws;
    this.nextId = 1;
    this.pending = new Map();
    this.listeners = new Map();

    ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(typeof ev.data === 'string' ? ev.data : ev.data.toString());
      if (msg.id) {
        const entry = this.pending.get(msg.id);
        if (entry) {
          this.pending.delete(msg.id);
          if (msg.error) entry.reject(new Error(msg.error.message));
          else entry.resolve(msg.result);
        }
      } else if (msg.method) {
        const list = this.listeners.get(msg.method);
        if (list) {
          for (const fn of list) fn(msg.params || {}, msg.sessionId);
        }
      }
    });
  }

  static connect(wsUrl) {
    return new Promise((res, rej) => {
      const ws = new WebSocket(wsUrl);
      ws.addEventListener('open', () => res(new CdpConnection(ws)), { once: true });
      ws.addEventListener('error', (e) => rej(new Error(`WebSocket error: ${e.message || 'failed'}`)), { once: true });
    });
  }

  send(method, params = {}, sessionId = undefined) {
    const id = this.nextId++;
    const payload = { id, method, params };
    if (sessionId) payload.sessionId = sessionId;
    return new Promise((res, rej) => {
      this.pending.set(id, { resolve: res, reject: rej });
      this.ws.send(JSON.stringify(payload));
    });
  }

  on(method, fn) {
    if (!this.listeners.has(method)) this.listeners.set(method, []);
    this.listeners.get(method).push(fn);
  }

  close() {
    try {
      this.ws.close();
    } catch (_) {}
  }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* ---------- 4. Run Desktop & Mobile × Paper & Carbon Verification ---------- */
const VIEWPORTS = [
  { key: 'desktop', width: 1440, height: 900, mobile: false },
  { key: 'mobile', width: 390, height: 844, mobile: true }
];

const THEMES = [
  { key: 'paper', query: 'light' },
  { key: 'carbon', query: 'dark' }
];

async function main() {
  const browserBin = findBrowserBinary();
  const { server, port } = await startStaticServer(ROOT);
  const profileDir = join(tmpdir(), `apsolut-cdp-${process.pid}-${Date.now()}`);
  mkdirSync(profileDir, { recursive: true });

  let browserProc = null;
  let cdp = null;
  const failures = [];
  let checksRun = 0;
  let shotsSaved = 0;

  try {
    const launched = await launchBrowserWithCdp(browserBin, profileDir);
    browserProc = launched.proc;
    cdp = await CdpConnection.connect(launched.wsUrl);

    const { targetId } = await cdp.send('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await cdp.send('Target.attachToTarget', { targetId, flatten: true });

    await cdp.send('Page.enable', {}, sessionId);
    await cdp.send('Runtime.enable', {}, sessionId);
    await cdp.send('Network.enable', {}, sessionId);

    let currentErrors = [];
    cdp.on('Runtime.exceptionThrown', (params, sid) => {
      if (sid !== sessionId) return;
      const desc = params.exceptionDetails?.exception?.description || params.exceptionDetails?.text || 'Uncaught exception';
      currentErrors.push(`PageError: ${desc.split('\n')[0]}`);
    });

    cdp.on('Runtime.consoleAPICalled', (params, sid) => {
      if (sid !== sessionId) return;
      if (params.type === 'error') {
        const text = (params.args || []).map((a) => a.value ?? a.description ?? '').join(' ');
        currentErrors.push(`ConsoleError: ${text}`);
      }
    });

    cdp.on('Network.responseReceived', (params, sid) => {
      if (sid !== sessionId) return;
      const url = params.response?.url || '';
      const status = params.response?.status || 200;
      if (url.startsWith(`http://127.0.0.1:${port}`) && status >= 400) {
        currentErrors.push(`HTTP ${status}: ${url.replace(`http://127.0.0.1:${port}`, '')}`);
      }
    });

    for (const page of requestedPages) {
      for (const vp of VIEWPORTS) {
        await cdp.send(
          'Emulation.setDeviceMetricsOverride',
          { width: vp.width, height: vp.height, deviceScaleFactor: 1, mobile: vp.mobile },
          sessionId
        );

        for (const theme of THEMES) {
          currentErrors = [];
          checksRun++;
          const url = `http://127.0.0.1:${port}/${encodeURIComponent(page)}?theme=${theme.query}`;

          const loadPromise = new Promise((res) => {
            const handler = (_, sid) => {
              if (sid === sessionId) res();
            };
            cdp.on('Page.loadEventFired', handler);
            setTimeout(res, 5000);
          });

          await cdp.send('Page.navigate', { url }, sessionId);
          await loadPromise;
          await sleep(180);

          // Capture above-the-fold viewport screenshot when --out is specified
          if (OUT_DIR) {
            const shotName = `${vp.key}-${theme.key}-${page.replace(/\.html$/i, '')}.png`;
            const shotPath = join(OUT_DIR, shotName);
            const { data } = await cdp.send('Page.captureScreenshot', { format: 'png' }, sessionId);
            writeFileSync(shotPath, Buffer.from(data, 'base64'));
            shotsSaved++;
          }

          // Audit overflow, theme state, above-the-fold workbench fit, and scroll reveals
          const evalRes = await cdp.send(
            'Runtime.evaluate',
            {
              returnByValue: true,
              awaitPromise: true,
              expression: `(async () => {
                if (document.fonts && document.fonts.ready) {
                  await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 800))]);
                }
                const vw = window.innerWidth;
                const sw = document.documentElement.scrollWidth;
                const overflowPx = Math.max(0, sw - vw);

                const wb = document.querySelector('#harness-console, [data-workbench]');
                const wbBottom = wb ? Math.round(wb.getBoundingClientRect().bottom) : null;

                // Scroll through page with instant behavior (bypasses html smooth scroll) to trigger IntersectionObserver reveals
                const totalH = document.documentElement.scrollHeight;
                const step = Math.max(300, Math.floor(window.innerHeight * 0.7));
                for (let y = 0; y <= totalH; y += step) {
                  window.scrollTo({ top: y, left: 0, behavior: 'instant' });
                  await new Promise(r => requestAnimationFrame(() => setTimeout(r, 45)));
                }
                window.scrollTo({ top: totalH, left: 0, behavior: 'instant' });
                await new Promise(r => setTimeout(r, 650));
                window.scrollTo({ top: 0, left: 0, behavior: 'instant' });

                const stuck = [...document.querySelectorAll('[data-reveal]')].filter(el => {
                  const s = getComputedStyle(el);
                  if (s.display === 'none' || s.visibility === 'hidden') return false;
                  if (el.classList.contains('is-revealed')) return false;
                  return parseFloat(s.opacity) === 0;
                }).length;

                return { overflowPx, wbBottom, stuck };
              })()`
            },
            sessionId
          );

          const metrics = evalRes.result?.value || { overflowPx: 0, wbBottom: null, stuck: 0 };
          const label = `${page} [${vp.key} ${vp.width}x${vp.height} · ${theme.key}]`;

          if (metrics.overflowPx > 1) {
            failures.push(`${label}: Horizontal overflow +${metrics.overflowPx}px`);
          }
          if (metrics.stuck > 0) {
            failures.push(`${label}: ${metrics.stuck} [data-reveal] element(s) stuck at opacity:0 after scroll`);
          }
          if (page === 'index.html' && vp.key === 'desktop' && metrics.wbBottom !== null && metrics.wbBottom > 900) {
            failures.push(`${label}: Above-the-fold workbench clips past 900px fold (bottom=${metrics.wbBottom}px)`);
          }
          for (const err of currentErrors) {
            failures.push(`${label}: ${err}`);
          }
        }
      }
    }
  } finally {
    if (cdp) cdp.close();
    if (browserProc) {
      try {
        browserProc.kill();
      } catch (_) {}
    }
    server.close();
    await sleep(150);
    try {
      rmSync(profileDir, { recursive: true, force: true });
    } catch (_) {}
  }

  if (failures.length > 0) {
    for (const f of failures) console.error(`FAIL  ${f}`);
    console.error(`\nSummary: ${failures.length} failure(s) across ${checksRun} viewport/theme checks.`);
    process.exit(1);
  }

  console.log(
    `PASS  ${requestedPages.length} page(s) × 2 viewports × 2 themes = ${checksRun} browser checks spotless` +
      (OUT_DIR ? ` (${shotsSaved} PNGs saved to ${OUT_DIR}).` : '.')
  );
}

main().catch((err) => {
  console.error(`FAIL  ${err.message}`);
  process.exit(1);
});

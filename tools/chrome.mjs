// Drives a private headless Chrome over the DevTools protocol. No npm packages needed.
import { spawn } from 'node:child_process';
import { mkdtemp, rm, writeFile, access } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const CHROMES = [
  process.env.CHROME,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
].filter(Boolean);

const KEYS = {
  Space: [' ', 32], Enter: ['Enter', 13], Escape: ['Escape', 27],
  ArrowLeft: ['ArrowLeft', 37], ArrowUp: ['ArrowUp', 38], ArrowRight: ['ArrowRight', 39], ArrowDown: ['ArrowDown', 40],
};

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function findChrome() {
  for (const p of CHROMES) { try { await access(p); return p; } catch { /* try the next one */ } }
  throw new Error('Chrome or Edge not found. Set the CHROME environment variable to its path.');
}

export async function launch({ width = 1280, height = 720, gpu = true, args = [] } = {}) {
  const profile = await mkdtemp(join(tmpdir(), 'thfc-chrome-'));
  const child = spawn(await findChrome(), [
    '--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, `--window-size=${width},${height}`,
    '--no-first-run', '--no-default-browser-check', '--mute-audio', '--autoplay-policy=no-user-gesture-required',
    '--disable-extensions', '--disable-background-networking', ...(gpu ? [] : ['--disable-gpu']), ...args, 'about:blank',
  ], { stdio: ['ignore', 'ignore', 'pipe'] });

  const endpoint = await new Promise((resolve, reject) => {
    let log = '';
    const timer = setTimeout(() => reject(new Error('Chrome did not start in 20 s:\n' + log)), 20000);
    child.stderr.on('data', (d) => {
      log += d;
      const m = log.match(/DevTools listening on (ws:\S+)/);
      if (m) { clearTimeout(timer); resolve(m[1]); }
    });
    child.on('exit', (c) => { clearTimeout(timer); reject(new Error(`Chrome exited (${c}):\n${log}`)); });
  });

  const ws = new WebSocket(endpoint);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = () => rej(new Error('Cannot connect to Chrome')); });
  let id = 0;
  const waiting = new Map(), pages = new Map();
  ws.onmessage = ({ data }) => {
    const m = JSON.parse(data);
    if (m.id) {
      const w = waiting.get(m.id); waiting.delete(m.id);
      if (m.error) w?.reject(new Error(`${w.method}: ${m.error.message}`)); else w?.resolve(m.result);
    } else pages.get(m.sessionId)?.(m);
  };
  const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
    waiting.set(++id, { resolve, reject, method });
    ws.send(JSON.stringify({ id, method, params, sessionId }));
  });

  /** `phone` gives the page a touch screen in place of a mouse. `first` is a script that runs before the page's own. */
  async function newPage(url, { phone = false, first = '' } = {}) {
    const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    const s = (method, params) => send(method, params, sessionId);
    const errors = [];
    let loaded;
    pages.set(sessionId, (m) => {
      const p = m.params;
      if (m.method === 'Page.loadEventFired') loaded?.();
      if (m.method === 'Runtime.exceptionThrown') errors.push(p.exceptionDetails.exception?.description ?? p.exceptionDetails.text);
      if (m.method === 'Runtime.consoleAPICalled' && ['error', 'warning', 'assert'].includes(p.type)) errors.push(`console.${p.type}: ` + p.args.map((a) => a.value ?? a.description).join(' '));
      if (m.method === 'Log.entryAdded' && p.entry.level === 'error') errors.push(`${p.entry.text} ${p.entry.url ?? ''}`);
    });
    await Promise.all([s('Page.enable'), s('Runtime.enable'), s('Log.enable')]);
    const size = (w, h) => s('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: phone ? 2 : 1, mobile: phone });
    await size(width, height);
    if (phone) await s('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
    // The fingers on the glass, by number.
    const fingers = new Map();
    const glass = (type, ids = [...fingers.keys()]) => s('Input.dispatchTouchEvent', { type, touchPoints: ids.map((id) => ({ id, x: fingers.get(id)[0], y: fingers.get(id)[1] })) });
    const ready = new Promise((r) => { loaded = r; });
    if (first) await s('Page.addScriptToEvaluateOnNewDocument', { source: first });
    const nav = await s('Page.navigate', { url });
    if (nav.errorText) throw new Error(`${url}: ${nav.errorText}`);
    await ready;
    const key = (type, code) => {
      const [k, vk] = KEYS[code] ?? [code.replace(/^Key/, '').toLowerCase(), code.charCodeAt(code.length - 1)];
      const text = type === 'keyDown' && (k.length === 1 || k === 'Enter') ? { text: k === 'Enter' ? '\r' : k } : {};
      return s('Input.dispatchKeyEvent', { type, code, key: k, windowsVirtualKeyCode: vk, ...text });
    };
    const page = {
      errors,
      async eval(expression) {
        const r = await s('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
        if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
        return r.result.value;
      },
      down: (code) => key('keyDown', code),
      up: (code) => key('keyUp', code),
      async press(code, ms = 60) { await page.down(code); await sleep(ms); await page.up(code); },
      point: (x, y) => s('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y }),
      async click(x, y) {
        for (const type of ['mousePressed', 'mouseReleased']) await s('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 });
      },
      async land(id, x, y) { fingers.set(id, [x, y]); await glass('touchStart'); },
      async slide(id, x, y) { fingers.set(id, [x, y]); await glass('touchMove'); },
      async lift(id) { await glass('touchEnd', [id]); fingers.delete(id); },
      async touch(x, y, ms = 50) { await page.land(9, x, y); await sleep(ms); await page.lift(9); },
      resize: size,
      async shot(path) {
        const { data } = await s('Page.captureScreenshot', { format: 'png' });
        await writeFile(path, Buffer.from(data, 'base64'));
      },
      /** Real gaps between animation frames, in milliseconds. */
      async frameTimes(ms = 3000) {
        const gaps = await page.eval(`new Promise(done=>{const g=[];let a=0,t0=performance.now();requestAnimationFrame(function f(t){if(a)g.push(t-a);a=t;performance.now()-t0<${ms}?requestAnimationFrame(f):done(g)})})`);
        gaps.sort((a, b) => a - b);
        const at = (q) => +gaps[Math.min(gaps.length - 1, Math.floor(gaps.length * q))].toFixed(2);
        return { frames: gaps.length, fps: +(1000 * gaps.length / gaps.reduce((a, b) => a + b, 0)).toFixed(1), p50: at(0.5), p95: at(0.95), p99: at(0.99), max: at(1) };
      },
    };
    return page;
  }

  async function close() {
    const gone = new Promise((r) => child.once('exit', r));
    try { await send('Browser.close'); } catch { child.kill(); }
    await Promise.race([gone, sleep(3000).then(() => child.kill())]);
    ws.close();
    await rm(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }).catch(() => {});
  }
  /** Makes the graphics card forget everything, as a phone may do when it is short of memory. */
  const crashGpu = () => send('Browser.crashGpuProcess');
  return { newPage, close, crashGpu };
}

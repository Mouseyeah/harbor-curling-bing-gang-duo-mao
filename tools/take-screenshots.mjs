// Re-take the four entry screenshots by actually playing game/index.html in
// headless Chrome over the DevTools protocol. No dependencies; needs Node 22+
// (global fetch/WebSocket) and a Chrome/Chromium binary.
//
//   node tools/take-screenshots.mjs [path-to-chrome]
//
// Chrome is found via $CHROME, the argument, or common install locations.
// The shots are real renders of the game's own code, driven with mouse and
// keyboard input only: opening -> drag-aim -> sweeping mid-slide -> the end
// summary after a full end (5 stones each) against the Harbor Master.
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const shotsDir = join(root, 'screenshots');
mkdirSync(shotsDir, { recursive: true });

const candidates = [
  process.argv[2], process.env.CHROME,
  '/opt/meta-chromium/chrome', '/usr/bin/google-chrome', '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
].filter(Boolean);
const chromePath = candidates.find((p) => existsSync(p));
if (!chromePath) { console.error('No Chrome found; pass its path as an argument.'); process.exit(1); }

const port = 9333;
const chrome = spawn(chromePath, [
  '--headless=new', '--disable-gpu', '--no-sandbox', '--hide-scrollbars',
  `--remote-debugging-port=${port}`, '--window-size=1280,800', 'about:blank',
], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function pageWsUrl() {
  for (let i = 0; i < 50; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
      const page = list.find((t) => t.type === 'page');
      if (page) return page.webSocketDebuggerUrl;
    } catch { /* not up yet */ }
    await sleep(200);
  }
  throw new Error('Chrome DevTools endpoint never came up');
}

const ws = new WebSocket(await pageWsUrl());
await new Promise((r) => ws.addEventListener('open', r, { once: true }));
let nextId = 1;
const pending = new Map();
ws.addEventListener('message', (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); }
});
const cdp = (method, params = {}) => new Promise((resolve) => {
  const id = nextId++;
  pending.set(id, resolve);
  ws.send(JSON.stringify({ id, method, params }));
});
const evaluate = async (expression) => {
  const res = await cdp('Runtime.evaluate', { expression, returnByValue: true });
  if (res.result?.exceptionDetails) throw new Error(JSON.stringify(res.result.exceptionDetails));
  return res.result?.result?.value;
};
const mouse = (type, x, y, buttons = 0) =>
  cdp('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons, clickCount: type === 'mousePressed' ? 1 : 0 });
const key = (type, k, code) =>
  cdp('Input.dispatchKeyEvent', { type, key: k, code, windowsVirtualKeyCode: code === 'Space' ? 32 : 0 });

async function shot(name) {
  const res = await cdp('Page.captureScreenshot', { format: 'jpeg', quality: 82 });
  const buf = Buffer.from(res.result.data, 'base64');
  writeFileSync(join(shotsDir, name), buf);
  console.log(name, buf.length, 'bytes');
}
// Canvas game coords (1280x720) -> page coords.
async function toPage(gx, gy) {
  const r = await evaluate(`(()=>{const b=document.getElementById('game').getBoundingClientRect();return {x:b.x,y:b.y,w:b.width,h:b.height}})()`);
  return { x: r.x + (gx / 1280) * r.w, y: r.y + (gy / 720) * r.h };
}
async function clickEl(id) {
  const c = await evaluate(`(()=>{const b=document.getElementById('${id}').getBoundingClientRect();return {x:b.x+b.width/2,y:b.y+b.height/2}})()`);
  await mouse('mousePressed', c.x, c.y, 1); await sleep(60); await mouse('mouseReleased', c.x, c.y, 0);
}
const phase = () => evaluate('G.phase');
async function waitPhase(want, timeoutMs = 30000) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeoutMs) {
    const p = await phase();
    if (want.includes(p)) return p;
    await sleep(200);
  }
  throw new Error(`timed out waiting for ${want}, at ${await phase()}`);
}
// One player throw: press near the hack, drag back to (dx,dy) in game coords, release.
async function throwStone(dx, dy, { holdForShot = false } = {}) {
  const start = await toPage(196, 431);
  const end = await toPage(dx, dy);
  await mouse('mousePressed', start.x, start.y, 1);
  for (let i = 1; i <= 8; i++) {
    await mouse('mouseMoved', start.x + ((end.x - start.x) * i) / 8, start.y + ((end.y - start.y) * i) / 8, 1);
    await sleep(40);
  }
  if (holdForShot) { await sleep(350); await shot('2-aim.jpg'); }
  await mouse('mouseReleased', end.x, end.y, 0);
}

try {
  await cdp('Page.enable');
  await cdp('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
  await cdp('Page.navigate', { url: pathToFileURL(join(root, 'game', 'index.html')).href });
  await sleep(1600);
  await shot('1-opening.jpg');

  await clickEl('beginBtn');
  await waitPhase(['aiming']);
  await sleep(2600); // let the "End 1" banner fade
  await throwStone(62, 419, { holdForShot: true }); // draw weight, aimed a touch low: curl left bends it up

  // Sweep the sliding stone and capture the brush trail mid-sheet.
  await key('keyDown', ' ', 'Space');
  const t0 = Date.now();
  while (Date.now() - t0 < 8000) {
    const s = await evaluate('(()=>{const m=G.stones[G.stones.length-1];return {x:m.x,phase:G.phase,sweeping:G.sweeping}})()');
    if (s.phase === 'sliding' && s.sweeping && s.x > 560) break;
    if (s.phase !== 'sliding') break;
    await sleep(80);
  }
  await shot('3-sweep.jpg');
  await key('keyUp', ' ', 'Space');

  // Play out the rest of the end with varied draws/takeouts until the summary.
  const pulls = [[54, 424], [68, 414], [42, 421], [60, 427], [48, 417], [64, 422]];
  for (let turn = 0; turn < 12; turn++) {
    const p = await waitPhase(['aiming', 'summary', 'over'], 60000);
    if (p !== 'aiming') break;
    const [dx, dy] = pulls[turn % pulls.length];
    await throwStone(dx, dy);
    await sleep(400);
  }
  await waitPhase(['summary', 'over'], 60000);
  await sleep(700);
  await shot('4-end-summary.jpg');
  console.log('done, final phase', await phase(),
    'score', await evaluate('G.scores.player + "-" + G.scores.ai'));
} finally {
  ws.close();
  chrome.kill();
}

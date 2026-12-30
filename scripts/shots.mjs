// 重新生成 README 里的图片：node scripts/shots.mjs
// 需要本机装有 Chrome 和 ffmpeg。页面里的时钟换成了假的，每次走固定的毫秒数再截图，所以动图不会掉帧。
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { root } from './load.mjs';

const CHROME = process.env.CHROME || { darwin: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', win32: 'C:/Program Files/Google/Chrome/Application/chrome.exe' }[process.platform] || 'google-chrome';
const only = process.argv.slice(2), FPS = 12, home = pathToFileURL(root + 'index.html').href;
const JOBS = [
  { name: 'trap', gif: 1, url: '#/e/lc42', w: 1130, h: 900, sel: '.work', width: 1000, setup: `document.querySelector('.inp').remove(); player().load({ height: [3, 0, 2, 0, 4, 1, 2] }, true)`, sec: 24, speed: 2 },
  { name: 'sort', gif: 1, url: '#/e/quick', w: 760, h: 900, sel: '.sheet', width: 480, sec: 14, speed: 2.5, setup: `player().play()` },
  { name: 'tree', gif: 1, url: '#/e/rbtree', w: 760, h: 900, sel: '.sheet', width: 480, sec: 16, speed: 2, setup: `player().go(9, 0); player().play()` },
  { name: 'graph', gif: 1, url: '#/e/dijkstra', w: 760, h: 900, sel: '.sheet', width: 480, sec: 16, speed: 2, setup: `player().play()` },
  { name: 'rotten', gif: 1, url: '#/e/lc994', w: 760, h: 900, sel: '.sheet', width: 480, sec: 12, speed: 1.6, setup: `player().play()` },
  { name: 'race', gif: 1, url: '#/race', w: 1440, h: 900, sel: '.lanes', width: 900, sec: 9, setup: `document.querySelector('.racebar .btn').click()` },
  { name: 'entry-dark', url: '#/e/lc25', w: 1360, h: 860, dark: 1, setup: `player().go(6, 0)`, before: 6 },
  { name: 'cards', url: '#/cards', w: 1180, h: 820, setup: `document.querySelector('.rate .show').click()`, before: 4 },
  { name: 'sheet', url: '#/sheet/clue', w: 1180, h: 820, before: 4 },
];

/* 假时钟：定时器、逐帧回调和 CSS 动画都跟着 __step 走；随机数固定，保证每次生成的图一样 */
const CLOCK = `(() => {
  Object.defineProperty(Document.prototype, 'hidden', { get: () => false }); // 同时开几个标签页，后台的也要继续播放
  let now = 0, id = 1, seed = 7; const raf = new Map(), timers = new Map();
  Math.random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  performance.now = () => now;
  requestAnimationFrame = (f) => (raf.set(++id, f), id); cancelAnimationFrame = (i) => raf.delete(i);
  setTimeout = (f, ms = 0, ...a) => (timers.set(++id, { t: now + ms, f, a }), id); clearTimeout = (i) => timers.delete(i);
  window.__step = (ms) => {
    const end = now + ms;
    for (;;) { const due = [...timers].filter(([, x]) => x.t <= end).sort((a, b) => a[1].t - b[1].t)[0]; if (!due) break; timers.delete(due[0]); now = Math.max(now, due[1].t); due[1].f(...due[1].a); }
    now = end; const go = [...raf.values()]; raf.clear(); go.forEach((f) => f(now));
    document.getAnimations().forEach((a) => { if (a.t0 === undefined) { a.t0 = now; a.pause(); } const t = now - a.t0; if (t >= a.effect.getComputedTiming().endTime) a.finish(); else a.currentTime = t; });
  };
})()`;

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'flipbook-'));
const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', '--no-first-run', '--hide-scrollbars', '--allow-file-access-from-files', `--user-data-dir=${dir}/profile`, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const wsUrl = await new Promise((ok, no) => { let s = ''; chrome.stderr.on('data', (d) => { s += d; const m = s.match(/ws:\/\/\S+/); if (m) ok(m[0]); }); chrome.on('exit', () => no(new Error('Chrome 没有启动：' + s))); });
const ws = new WebSocket(wsUrl); await new Promise((ok) => (ws.onopen = ok));
let seq = 0; const waits = new Map();
ws.onmessage = (e) => { const m = JSON.parse(e.data); if (waits.has(m.id)) { const [ok, no] = waits.get(m.id); waits.delete(m.id); m.error ? no(new Error(m.error.message)) : ok(m.result); } };
const send = (method, params = {}, sessionId) => new Promise((ok, no) => { const id = ++seq; waits.set(id, [ok, no]); ws.send(JSON.stringify({ id, method, params, sessionId })); });

async function shoot(job) {
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  const cmd = (m, p) => send(m, p, sessionId);
  const run = async (expression) => { const r = await cmd('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(job.name + ': ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text)); return r.result.value; };
  await cmd('Page.enable');
  await cmd('Emulation.setDeviceMetricsOverride', { width: job.w, height: job.h, deviceScaleFactor: job.gif ? 1.5 : 2, mobile: false });
  await cmd('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: job.dark ? 'dark' : 'light' }, { name: 'prefers-reduced-motion', value: 'no-preference' }] });
  await cmd('Page.addScriptToEvaluateOnNewDocument', { source: CLOCK });
  await cmd('Page.navigate', { url: home + job.url });
  for (let i = 0; i < 100 && !(await run(`document.readyState === 'complete' && !!window.AF && !!document.querySelector('#main > *')`)); i++) await new Promise((r) => setTimeout(r, 50));
  await run(`window.player = () => AF.player; __step(50); __step(600); ${job.speed ? `AF.player.speed = ${job.speed};` : ''} ${job.setup || ''}; 1`);
  const box = async () => { if (!job.sel) return { ...(await run('({ x: scrollX, y: scrollY })')), width: job.w, height: job.h, scale: 1 }; const b = await run(`(() => { const r = document.querySelector('${job.sel}').getBoundingClientRect(); return { x: r.x + scrollX, y: r.y + scrollY, width: r.width, height: r.height }; })()`); return { ...b, scale: 1 }; };
  const snap = async (file) => fs.writeFileSync(file, Buffer.from((await cmd('Page.captureScreenshot', { format: 'png', clip: await box() })).data, 'base64'));
  if (!job.gif) {
    for (let i = 0; i < (job.before || 0); i++) await run('__step(100)');
    await snap(`${dir}/${job.name}.png`);
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', `${dir}/${job.name}.png`, '-vf', 'scale=1600:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=200[p];[b][p]paletteuse=dither=none', `${root}docs/${job.name}.png`]);
  } else {
    const d = `${dir}/${job.name}`; fs.mkdirSync(d);
    for (let i = 0; i < job.sec * FPS; i++) { await run(`__step(${1000 / FPS})`); await snap(`${d}/${String(i).padStart(4, '0')}.png`); }
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(FPS), '-i', `${d}/%04d.png`, '-vf', `scale=${job.width}:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=128[p];[b][p]paletteuse=dither=none:diff_mode=rectangle`, `${root}docs/${job.name}.gif`]);
  }
  await send('Target.closeTarget', { targetId });
  const f = `docs/${job.name}.${job.gif ? 'gif' : 'png'}`; console.log(f, (fs.statSync(root + f).size / 1024).toFixed(0) + ' KB');
}
try {
  fs.mkdirSync(root + 'docs', { recursive: true });
  const jobs = JOBS.filter((j) => !only.length || only.includes(j.name));
  for (let i = 0; i < jobs.length; i += 3) await Promise.all(jobs.slice(i, i + 3).map(shoot));
} catch (e) { console.error(e.message); process.exitCode = 1; }
ws.close(); chrome.kill(); await new Promise((r) => setTimeout(r, 300));
fs.rmSync(dir, { recursive: true, force: true });
process.exit(); // 不等连接自己断开

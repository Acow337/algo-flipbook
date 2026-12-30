// 逐条检查所有动画：
//   1. 每一页引用的代码标签都真实存在，每个标签都被用到
//   2. 每个图元坐标都是有限数，key 不重复，文字里没有 undefined / NaN
//   3. 动画跑出来的结果和暴力参考解一致（默认数据 + 预设 + 随机数据）
//   4. 条目字段齐全，关联链接有效
// 用法：node scripts/check.mjs [id...] [--overlap] [--cases 文件] [--pages]
// 检查分给几个线程同时跑，每个线程负责一部分条目
import fs from 'node:fs';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { loadAF, root } from './load.mjs';

const args = isMainThread ? process.argv.slice(2) : workerData.args, flag = (n) => args.includes(n);
const casesAt = args.indexOf('--cases'), casesFile = casesAt >= 0 ? args[casesAt + 1] : null;
const only = args.filter((a, i) => !a.startsWith('--') && !(casesAt >= 0 && i === casesAt + 1));
const AF = loadAF();
let errs = [], warns = [], pages = {}, cases = [];
const canon = (d, r) => {
  let v = JSON.parse(JSON.stringify(r === undefined ? null : r));
  if (d.unordered) { if (d.unordered === 2) v = v.map((x) => (Array.isArray(x) ? [...x].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0)) : x)); v = v.map((x) => JSON.stringify(x)).sort(); }
  return JSON.stringify(v);
};
const NUMS = ['x', 'y', 'w', 'h', 's', 'o', 'x1', 'y1', 'x2', 'y2', 'bend', 'p1', 'p2', 'rot', 'lift'];
let frames = 0, runs = 0, demos = 0;
const seenOv = new Map();
const todo = AF.entries.filter((e) => !only.length || only.includes(e.id));
const N = isMainThread ? Math.min(4, Math.ceil(todo.length / 8), Math.max(1, Math.floor(os.availableParallelism() / 2))) : 0;

if (isMainThread) {
  const parts = await Promise.all(Array.from({ length: N }, (_, part) => new Promise((done, fail) => {
    const w = new Worker(fileURLToPath(import.meta.url), { workerData: { args, part, of: N } });
    w.once('message', done); w.once('error', fail); w.once('exit', (c) => c && fail(new Error('检查线程异常退出：' + c)));
  })));
  for (const p of parts) { errs = errs.concat(p.errs); warns = warns.concat(p.warns); Object.assign(pages, p.pages); cases = cases.concat(p.cases); p.ov.forEach(([k, v]) => seenOv.set(k, v)); frames += p.frames; runs += p.runs; demos += p.demos; }
  pages = Object.fromEntries(todo.map((e) => [e.id, pages[e.id]]));
  if (Object.values(pages).some((x) => x === undefined)) errs.push('有条目没有检查到');
  if (!only.length) race();
  report();
} else {
  todo.filter((_, i) => i % workerData.of === workerData.part).forEach(check);
  parentPort.postMessage({ errs, warns, pages, cases, ov: [...seenOv], frames, runs, demos });
}

function check(e) {
  const at = (m) => errs.push(`${e.id}: ${m}`);
  for (const f of ['title', 'cat', 'brief', 'key', 'idea']) if (!e[f]) at(`缺少 ${f}`);
  if (!AF.catOf(e.cat)) at('章节不存在 ' + e.cat);
  if (e.no && (!e.slug || !e.diff)) at('力扣题缺少 slug 或 diff');
  if (!e.cx) at('缺少复杂度');
  if (e.qa.length < 2) at('自测问题少于 2 个');
  if (!e.traps.length) at('缺少易错点');
  e.rel.forEach((r) => { if (!AF.byId[r]) warns.push(`${e.id}: 关联条目不存在 ${r}`); });
  if (!e.demos.length) at('没有动画');
  pages[e.id] = 0;

  for (const [k, d] of e.demos.entries()) {
    demos++;
    const name = `${e.id}#${k + 1}`, used = new Set();
    const inputs = [['默认', AF.defaults(d)], ...(d.presets || []).map(([n, v]) => [n, { ...AF.defaults(d), ...v }])];
    if (d.gen) for (let i = 0; i < 25; i++) inputs.push(['随机' + i, { ...AF.defaults(d), ...d.gen() }]);
    for (const [label, input] of inputs) {
      const here = (m) => errs.push(`${name}[${label}] ${m}  输入=${JSON.stringify(input).slice(0, 160)}`);
      for (const f of d.inputs) { const b = AF.checkInput(f, input[f.key]); if (b) here(`输入 ${f.key} 不合自己的校验：${b}`); }
      if (d.check) { const b = d.check(input); if (b) here('输入不合校验：' + b); }
      let rec;
      try { rec = AF.record(d, input); } catch (x) { here('运行出错：' + (x.stack || x).toString().split('\n').slice(0, 3).join(' | ')); continue; }
      runs++;
      if (label === '默认') { pages[e.id] += rec.frames.length; if (rec.w > 860 || rec.h > 560) warns.push(`${name} 画面偏大 ${Math.round(rec.w)}×${Math.round(rec.h)}`); if (rec.frames.length > 160) warns.push(`${name} 页数偏多 ${rec.frames.length}`); if (rec.frames.length < 4) warns.push(`${name} 页数太少 ${rec.frames.length}`); }
      const seenErr = new Set(), once = (key, m) => { if (!seenErr.has(key)) { seenErr.add(key); here(m); } };
      rec.frames.forEach((f, i) => {
        frames++;
        f.tag.forEach((t) => { if (!label.startsWith('随机')) used.add(t); if (!d.parsed.tags[t]) once('tag' + t, `第 ${i + 1} 页引用了不存在的代码标签 ${t}`); });
        if (!f.msg || /undefined|NaN|\[object/.test(f.msg)) once('msg', `第 ${i + 1} 页解说有问题：${f.msg}`);
        for (const v in f.vars) if (/undefined|NaN|\[object/.test(f.vars[v])) once('var' + v, `第 ${i + 1} 页变量 ${v} = ${f.vars[v]}`);
        const keys = new Set();
        if (!f.shapes.length) once('empty', `第 ${i + 1} 页是空的`);
        for (const s of f.shapes) {
          if (keys.has(s.k)) once('dup' + s.k, `第 ${i + 1} 页 key 重复 ${s.k}`);
          keys.add(s.k);
          for (const n of NUMS) if (s[n] !== undefined && !Number.isFinite(s[n])) once('num' + s.k + n, `第 ${i + 1} 页 ${s.k}.${n} = ${s[n]}`);
          for (const q of ['text', 'label', 'sub', 'tag']) if (s[q] != null && /undefined|NaN|\[object/.test(String(s[q]))) once('txt' + s.k, `第 ${i + 1} 页 ${s.k} 文字 ${s[q]}`);
          if (s.t === 'path' && /undefined|NaN/.test(s.d)) once('d' + s.k, `第 ${i + 1} 页 ${s.k} 路径 ${s.d}`);
          if ((s.t === 'icon' && !AF.icon(s.name)) || (s.icon && !AF.icon(s.icon))) once('ic' + s.k, `图标不存在 ${s.name || s.icon}`);
        }
        if (flag('--overlap') && (label === '默认' || label.startsWith('随机') === false)) overlap(name, label, i, f);
      });
      const last = rec.frames[rec.frames.length - 1];
      if (last && !['ok', 'bad'].includes(last.k)) once('last', `最后一页应当标记 ok 或 bad：${last.msg}`);
      if (d.ref) { const a = canon(d, rec.result), b = canon(d, d.ref(AF.U.copy(input))); if (a !== b) here(`结果不对：动画 ${a}，参考 ${b}`); }
      else if (label === '默认' && !d.noref) warns.push(`${name} 没有参考解`);
      if (d.j && d.j.ops) cases.push({ id: e.id, k: k + 1, no: e.no || 0, cls: d.cls, ops: d.j.ops(input), ctor: d.j.ctor ? d.j.ctor(input) : [], un: 0, want: rec.result });
      else if (d.j !== false) cases.push({ id: e.id, k: k + 1, no: e.no || 0, cls: d.cls, m: d.j && d.j.m, a: (d.j && d.j.a ? d.j.a : d.inputs.map((f) => f.key)).map((key) => (typeof key === 'function' ? key(input) : input[key])), r: (d.j && d.j.r) || '', un: d.unordered || 0, want: rec.result === undefined ? null : rec.result });
    }
    for (const t in d.parsed.tags) if (!used.has(t)) warns.push(`${name} 的代码标签 ${t}，默认数据和预设都没有演示到`);
  }
}

function overlap(name, label, i, f) {
  const T = f.shapes.filter((s) => ['text', 'ptr'].includes(s.t) && s.text !== '' && s.o !== 0 && !s.in).map((s) => ({ s, e: s.t === 'ptr' ? [s.x - AF.U.tw(s.text, 14) / 2, s.y + (s.dir === 'down' ? -27 : 13), s.x + AF.U.tw(s.text, 14) / 2, s.y + (s.dir === 'down' ? -13 : 27)] : AF.extent(s) }));
  const C = f.shapes.filter((s) => (s.t === 'cell' || s.t === 'icon') && s.o !== 0 && !s.in && !/empty|bare|ghost/.test(s.c || '')).map((s) => ({ s, e: s.t === 'icon' ? AF.extent(s) : [s.x - s.w / 2, s.y - s.h / 2, s.x + s.w / 2, s.y + s.h / 2] }));
  const hit = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
  const area = (a) => (a[2] - a[0]) * (a[3] - a[1]);
  const add = (a, b, r) => { const key = name + '|' + a.s.k.replace(/\d+/g, '#') + '|' + b.s.k.replace(/\d+/g, '#'); if (!seenOv.has(key)) seenOv.set(key, `${name}[${label}] 第 ${i + 1} 页：“${a.s.text}”(${a.s.k}) 和 “${b.s.text || b.s.k}”(${b.s.k}) 重叠 ${Math.round(r * 100)}%`); };
  for (let a = 0; a < T.length; a++) {
    for (let b = a + 1; b < T.length; b++) { const r = hit(T[a].e, T[b].e) / Math.min(area(T[a].e), area(T[b].e)); if (r > 0.25) add(T[a], T[b], r); }
    for (const c of C) { const r = hit(T[a].e, c.e) / area(T[a].e); if (r > 0.3) add(T[a], c, r); }
  }
  for (let a = 0; a < C.length; a++) for (let b = a + 1; b < C.length; b++) { const r = hit(C[a].e, C[b].e) / Math.min(area(C[a].e), area(C[b].e)); if (r > 0.3 && !/token/.test((C[a].s.c || '') + (C[b].s.c || ''))) add(C[a], C[b], r); }
}

function report() {
  if (seenOv.size) { console.log('\n文字重叠：'); [...seenOv.values()].forEach((x) => console.log('  ' + x)); }
  if (warns.length) { console.log('\n提醒：'); [...new Set(warns)].forEach((x) => console.log('  ' + x)); }
  if (errs.length) { console.log('\n错误：'); errs.slice(0, 60).forEach((x) => console.log('  ' + x)); if (errs.length > 60) console.log(`  …还有 ${errs.length - 60} 条`); }
  if (casesFile) fs.writeFileSync(casesFile, JSON.stringify(cases));
  if (flag('--pages') && !errs.length && !only.length) {
    fs.writeFileSync(root + 'js/content/99-pages.js', '/* 由 scripts/check.mjs --pages 生成：每一篇默认数据的动画页数 */\nwindow.AF.PAGES = ' + JSON.stringify(pages) + ';\n');
  }
  else if (!only.length && Object.keys({ ...pages, ...AF.PAGES }).some((k) => pages[k] !== AF.PAGES[k])) console.log('\n首页显示的页数过期了，请运行 npm run sync');
  const lc = AF.entries.filter((e) => e.no).length;
  console.log(`\n${AF.entries.length} 篇（知识点 ${AF.entries.length - lc}，力扣 ${lc}），${demos} 段动画，默认数据共 ${Object.values(pages).reduce((a, b) => a + b, 0)} 页；本次跑了 ${runs} 组数据、${frames} 页，错误 ${errs.length} 个`);
  process.exitCode = errs.length ? 1 : 0;
}

/* 排序赛跑里的十种排序：每种数据分布都要排对，而且数字在 1 到 99 之间 */
function race() {
  const { RUN, DATA } = AF.race;
  for (const kind in DATA) for (const n of [2, 12, 48, 120]) for (let t = 0; t < 10; t++) {
    const src = [...DATA[kind][1](n)], want = [...src].sort((a, b) => a - b).join();
    if (src.length !== n || src.some((v) => v < 1 || v > 99)) errs.push(`赛跑数据 ${kind} 不合要求：${src}`);
    for (const id in RUN) { const a = src.slice(); for (const op of RUN[id](a)) if (!op) break; if (a.join() !== want) errs.push(`赛跑 ${id} 没有排对（${kind}，${n} 个）：${a}`); }
  }
}

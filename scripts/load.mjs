// 在 Node 里加载整站脚本（不需要浏览器），供检查和生成脚本使用
import fs from 'node:fs';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
export const root = fileURLToPath(new URL('..', import.meta.url));
/* 每一篇的 Java 代码放在哪个包：力扣用题号，知识点用 id */
export const pkgOf = (e) => (e.no ? 'leetcode.p' + String(e.no).padStart(4, '0') : 'basics.' + e.id.replace(/-/g, '_'));
export function loadAF() {
  const box = { console, setTimeout, clearTimeout };
  box.window = box; box.globalThis = box;
  const ctx = vm.createContext(box);
  const run = (p) => vm.runInContext(fs.readFileSync(root + p, 'utf8'), ctx, { filename: p });
  ['ns', 'recorder', 'icons', 'java', 'sound', 'stage', 'player'].forEach((f) => run(`js/core/${f}.js`));
  ['linear', 'graphic', 'special'].forEach((f) => run(`js/views/${f}.js`));
  fs.readdirSync(root + 'js/content').filter((f) => f.endsWith('.js')).sort().forEach((f) => run('js/content/' + f));
  box.AF.pages = {}; run('js/pages/race.js'); // 只为了拿到赛跑用的十种排序
  return box.AF;
}

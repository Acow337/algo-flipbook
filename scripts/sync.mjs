// 内容改动后，更新 index.html 里的脚本列表和 README.md 里的目录。加 --check 只比较，不写文件。
import fs from 'node:fs';
import { loadAF, pkgOf, root } from './load.mjs';
const AF = loadAF(), only = process.argv.includes('--check');
let stale = 0;

function fill(file, blocks) {
  const old = fs.readFileSync(root + file, 'utf8');
  let next = old;
  for (const [name, text] of Object.entries(blocks)) {
    const a = `<!-- ${name}:start -->`, b = `<!-- ${name}:end -->`, i = next.indexOf(a), j = next.indexOf(b);
    if (i < 0 || j < i) throw new Error(`${file} 里找不到 ${a} 和 ${b}`);
    next = next.slice(0, i + a.length) + '\n' + text + '\n' + next.slice(j);
  }
  if (next === old) { console.log(`${file} 是最新的`); return; }
  if (only) { stale++; console.log(`${file} 过期了，请运行 npm run sync`); return; }
  fs.writeFileSync(root + file, next); console.log(`${file} 已更新`);
}

const files = fs.readdirSync(root + 'js/content').filter((f) => f.endsWith('.js')).sort();
fill('index.html', { content: files.map((f) => `<script defer src="js/content/${f}"></script>`).join('\n') });

const lc = AF.entries.filter((e) => e.no), base = AF.entries.filter((e) => !e.no);
const demos = AF.entries.reduce((s, e) => s + e.demos.length, 0), pages = Object.values(AF.PAGES).reduce((a, b) => a + b, 0);
const link = (e) => {
  const dir = 'java/src/' + pkgOf(e).replace(/\./g, '/'), name = e.no ? `${e.no} ${e.title}` : e.title;
  return e.demos.some((d) => !d.nojava) ? `[${name}](${dir})` : name;
};
const table = (head, parts, list) => [`| ${head} | 内容 |`, '| --- | --- |', ...AF.CATS.filter((c) => parts.includes(c.part)).map((c) => [c.name, list.filter((e) => e.cat === c.id)]).filter(([, l]) => l.length).map(([n, l]) => `| ${n} | ${l.map(link).join('、')} |`)].join('\n');
fill('README.md', {
  count: `${base.length} 个知识点，${lc.length} 道力扣经典题，${demos} 段动画，默认数据就有 ${pages.toLocaleString('en-US')} 页。`,
  list: `### 数据结构与算法\n\n${table('章节', ['ds', 'algo'], base)}\n\n### 力扣经典题\n\n${table('套路', ['lc'], lc)}`,
});
process.exitCode = stale ? 1 : 0;

// 从动画内容里抽出 Java 代码，生成可以直接编译的源文件：java/src/**
// 网站和仓库里的 Java 永远来自同一份代码。加 --check 只比较，不写文件。
import fs from 'node:fs';
import path from 'node:path';
import { loadAF, pkgOf, root } from './load.mjs';
const AF = loadAF(), out = root + 'java/src/', only = process.argv.includes('--check');
const files = new Map();
const indent = (s) => s.split('\n').map((l) => (l ? '    ' + l : l)).join('\n');

for (const e of AF.entries) {
  const seen = new Map();
  e.demos.forEach((d, i) => {
    if (d.nojava || seen.has(d.parsed.text)) return;
    let code = d.parsed.text;
    const first = code.split('\n').find((l) => l.trim() && !l.trim().startsWith('//') && !l.trim().startsWith('*') && !l.trim().startsWith('/*'));
    const m = first.match(/^(?:public |final |abstract )*(?:class|interface|enum|record) (\w+)/);
    let cls = m ? m[1] : 'Demo';
    if (!m) code = `class Demo {\n${indent(code)}\n}`;
    const taken = [...seen.values()];
    if (taken.includes(cls)) { let k = 2; while (taken.includes(cls + k)) k++; code = code.replace(new RegExp('\\b' + cls + '\\b', 'g'), cls + k); cls += k; }
    seen.set(d.parsed.text, cls);
    const pkg = pkgOf(e), node = /\b(TreeNode|ListNode)\b/.test(code) && !/class (TreeNode|ListNode)\b/.test(code);
    const head = [`package ${pkg};`, '', 'import java.util.*;', ...(node ? ['import common.*;'] : []), '',
      `// ${e.no ? e.no + '. ' : ''}${e.title}${d.name && d.name !== e.title ? '：' + d.name : ''}`, ...(e.no ? [`// https://leetcode.cn/problems/${e.slug}/`] : []), `// ${AF.U.plain(e.key)}`].join('\n');
    files.set(pkg.replace(/\./g, '/') + '/' + cls + '.java', head + '\n' + code + '\n');
  });
}
/* 速查表里的模板和集合用法，也各自生成一个类，保证能编译 */
for (const t of [...AF.SHEET.tpl, ...AF.SHEET.api]) {
  if (t.from) continue;
  const code = t.code.trim(), body = t.given != null ? `void demo(${t.given}) {\n${indent(code)}\n}` : code, node = /\b(TreeNode|ListNode)\b/.test(code);
  files.set(`templates/${t.cls}.java`, ['package templates;', '', 'import java.util.*;', ...(/IntPredicate/.test(code) ? ['import java.util.function.*;'] : []), ...(node ? ['import common.*;'] : []), '', `// ${t.name}${t.say ? '。' + t.say : ''}`, `class ${t.cls} {`, indent(body), '}', ''].join('\n'));
}
files.set('common/ListNode.java', `package common;

public class ListNode {
    public int val;
    public ListNode next;
    public ListNode() {}
    public ListNode(int val) { this.val = val; }
    public ListNode(int val, ListNode next) { this.val = val; this.next = next; }
}
`);
files.set('common/TreeNode.java', `package common;

public class TreeNode {
    public int val;
    public TreeNode left, right;
    public TreeNode() {}
    public TreeNode(int val) { this.val = val; }
    public TreeNode(int val, TreeNode left, TreeNode right) { this.val = val; this.left = left; this.right = right; }
}
`);
let diff = 0;
if (!only) fs.rmSync(out, { recursive: true, force: true });
for (const [f, s] of files) {
  const p = out + f;
  if (only) { if (!fs.existsSync(p) || fs.readFileSync(p, 'utf8') !== s) { diff++; console.log('不同步：' + f); } continue; }
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, s);
}
console.log(only ? `java/src ${diff ? diff + ' 个文件和网站内容不同步，请运行 npm run sync' : '和网站内容一致'}` : `java/src 已生成 ${files.size} 个文件`);
process.exit(diff ? 1 : 0);

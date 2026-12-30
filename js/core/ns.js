/* 命名空间、内容注册表、通用小工具。
 * 整站用普通 <script> 加载（不用 ES module），这样双击 index.html 也能直接打开。 */
(function (g) {
  'use strict';
  const AF = (g.AF = g.AF || {});
  AF.entries = [];
  AF.byId = Object.create(null);
  AF.V = {}; // 视图：把数据画成一组图形
  AF.S = {}; // 图元：cell / text / link ...
  AF.DIFF = { easy: '简单', mid: '中等', hard: '困难' };

  /* 章节。part: ds 数据结构 / algo 算法 / lc 力扣 */
  AF.CATS = [
    { id: 'linear', part: 'ds', name: '线性结构', note: '一切从一排格子开始' },
    { id: 'tree', part: 'ds', name: '树', note: '每次选择都砍掉一半' },
    { id: 'adv', part: 'ds', name: '进阶结构', note: '为某一种查询而生' },
    { id: 'sort', part: 'algo', name: '排序', note: '十种办法排好同一排数' },
    { id: 'search', part: 'algo', name: '查找与字符串', note: '用已知信息少走回头路' },
    { id: 'graph', part: 'algo', name: '图算法', note: '点、边与最短的路' },
    { id: 'idea', part: 'algo', name: '算法思想', note: '拿到新题时先想哪一招' },
    { id: 'lc-hash', part: 'lc', name: '哈希', note: '用空间换一次查找' },
    { id: 'lc-two', part: 'lc', name: '双指针', note: '每一步排除一批答案' },
    { id: 'lc-win', part: 'lc', name: '滑动窗口', note: '右边进，左边出' },
    { id: 'lc-arr', part: 'lc', name: '数组与前缀和', note: '先算好，再相减' },
    { id: 'lc-mat', part: 'lc', name: '矩阵', note: '盯住边界和下标' },
    { id: 'lc-list', part: 'lc', name: '链表', note: '先接后断，画图别猜' },
    { id: 'lc-tree', part: 'lc', name: '二叉树', note: '想清楚一个节点该做什么' },
    { id: 'lc-graph', part: 'lc', name: '图论', note: '网格也是图' },
    { id: 'lc-back', part: 'lc', name: '回溯', note: '选择、递归、撤销' },
    { id: 'lc-bin', part: 'lc', name: '二分查找', note: '答案在哪一半' },
    { id: 'lc-stack', part: 'lc', name: '栈', note: '最近的那个先处理' },
    { id: 'lc-heap', part: 'lc', name: '堆', note: '只关心最大或最小' },
    { id: 'lc-greedy', part: 'lc', name: '贪心', note: '每步最好，合起来也最好' },
    { id: 'lc-dp', part: 'lc', name: '动态规划', note: '把算过的记下来' },
    { id: 'lc-trick', part: 'lc', name: '技巧', note: '知道就会，不知道就想不到' },
  ];
  AF.catOf = (id) => AF.CATS.find((c) => c.id === id);

  AF.add = function (e) {
    if (AF.byId[e.id]) throw new Error('重复的条目 id: ' + e.id);
    e.demos = e.demos || [];
    e.demos.forEach((d) => {
      d.parsed = AF.parseCode(d.code);
      d.inputs = d.inputs || [];
    });
    e.traps = e.traps || [];
    e.qa = e.qa || [];
    e.rel = e.rel || [];
    e.tags = e.tags || [];
    e.isLc = !!e.no;
    AF.byId[e.id] = e;
    AF.entries.push(e);
  };
  /* also: 同一篇可以同时出现在另一章里（比如 LRU 既是力扣题也是进阶结构） */
  AF.inCat = (cid) => AF.entries.filter((e) => e.cat === cid || e.also === cid);

  /* 代码里的 //@tag 标记：动画用标签而不是行号来高亮，改代码不会错位 */
  AF.parseCode = function (src) {
    const lines = String(src).replace(/^\n+|\s+$/g, '').split('\n');
    const tags = Object.create(null);
    const out = lines.map((ln, i) => {
      const m = ln.match(/\s*\/\/@([\w, ]+)\s*$/);
      if (!m) return ln.replace(/\s+$/, '');
      m[1].split(/[, ]+/).filter(Boolean).forEach((t) => (tags[t] = tags[t] || []).push(i));
      return ln.slice(0, m.index).replace(/\s+$/, '');
    });
    /* 行尾注释：相邻几行对齐，离最长的那行两格。原文要给标记让位置，往往隔得很远 */
    const cm = out.map((ln) => ln.match(/^(.*?\S) {2,}(\/\/.*)$/));
    for (let i = 0; i < out.length; i++) {
      if (!cm[i]) continue;
      let j = i; while (cm[j + 1]) j++;
      const col = Math.max(...cm.slice(i, j + 1).map((m) => m[1].length)) + 2;
      for (; i <= j; i++) out[i] = cm[i][1].padEnd(col) + cm[i][2];
    }
    return { lines: out, tags, text: out.join('\n') };
  };

  /* ---------- 工具 ---------- */
  const U = (AF.U = {});
  U.esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  U.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  U.range = (n, f) => Array.from({ length: n }, (_, i) => (f ? f(i) : i));
  U.rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  U.ints = (n, a, b) => U.range(n, () => U.rnd(a, b));
  U.shuffle = (a) => {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = U.rnd(0, i); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };
  U.uniq = (n, a, b) => U.shuffle(U.range(b - a + 1, (i) => a + i)).slice(0, n);
  U.pick = (a) => a[U.rnd(0, a.length - 1)];
  U.str = (n, chars) => U.range(n, () => chars[U.rnd(0, chars.length - 1)]).join('');
  U.copy = (o) => JSON.parse(JSON.stringify(o));

  /* 估算文字宽度，用来排版（不依赖 DOM，测试脚本里也能跑） */
  U.tw = (s, fs) => {
    let w = 0;
    for (const ch of String(s)) w += /[\u2e80-\u9fff\uff00-\uffef\u3000-\u303f\u2018-\u201d\u2026]/.test(ch) ? 1 : 0.6;
    return w * fs;
  };

  /* 行内格式：**粗体**  `代码`  ==荧光笔== */
  U.inline = (s) =>
    U.esc(s)
      .replace(/`([^`]+)`/g, (_, c) => '<code>' + c + '</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
      .replace(/==([^=]+)==/g, '<mark>$1</mark>');
  U.plain = (s) => String(s).replace(/[`*]/g, '').replace(/==/g, '');

  /* 极简 Markdown：标题、列表、引用、表格、代码块、段落 */
  U.md = function (src) {
    if (!src) return '';
    const L = String(src).replace(/^\n+|\s+$/g, '').split('\n');
    const base = Math.min(...L.filter((l) => l.trim()).map((l) => l.match(/^ */)[0].length));
    const ls = L.map((l) => l.slice(Number.isFinite(base) ? base : 0));
    let h = '', i = 0;
    const special = /^(###? |[-*] |\d+\. |> |\||```)/;
    while (i < ls.length) {
      const l = ls[i];
      if (!l.trim()) { i++; continue; }
      if (l.startsWith('```')) {
        const buf = []; i++;
        while (i < ls.length && !ls[i].startsWith('```')) buf.push(ls[i++]);
        i++;
        h += '<pre class="code-inline"><code>' + (AF.java ? AF.java.html(buf.join('\n')) : U.esc(buf.join('\n'))) + '</code></pre>';
      } else if (/^###? /.test(l)) { h += '<h4>' + U.inline(l.replace(/^#+ /, '')) + '</h4>'; i++; }
      else if (/^[-*] /.test(l)) {
        h += '<ul>';
        while (i < ls.length && /^[-*] /.test(ls[i])) h += '<li>' + U.inline(ls[i++].slice(2)) + '</li>';
        h += '</ul>';
      } else if (/^\d+\. /.test(l)) {
        h += '<ol>';
        while (i < ls.length && /^\d+\. /.test(ls[i])) h += '<li>' + U.inline(ls[i++].replace(/^\d+\. /, '')) + '</li>';
        h += '</ol>';
      } else if (l.startsWith('> ')) {
        const buf = [];
        while (i < ls.length && ls[i].startsWith('> ')) buf.push(ls[i++].slice(2));
        h += '<blockquote>' + U.inline(buf.join(' ')) + '</blockquote>';
      } else if (l.startsWith('|')) {
        const rows = [];
        while (i < ls.length && ls[i].startsWith('|')) rows.push(ls[i++]);
        const cells = (r) => r.replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
        const body = rows.filter((r) => !/^\|[\s:|-]+\|$/.test(r));
        h += '<div class="scroll"><table><thead><tr>' + cells(body[0]).map((c) => '<th>' + U.inline(c) + '</th>').join('') + '</tr></thead><tbody>' +
          body.slice(1).map((r) => '<tr>' + cells(r).map((c) => '<td>' + U.inline(c) + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
      } else {
        const buf = [];
        while (i < ls.length && ls[i].trim() && !special.test(ls[i])) buf.push(ls[i++]);
        if (!buf.length) buf.push(ls[i++]);
        h += '<p>' + U.inline(buf.join('')) + '</p>';
      }
    }
    return h;
  };

  /* 二叉树工具：层序数组 [3,9,20,null,null,15,7] ↔ 节点 {id,v,l,r} */
  U.tree = function (arr) {
    if (!arr.length || arr[0] == null) return null;
    let n = 0;
    const mk = (v) => ({ id: 'n' + n++, v, l: null, r: null });
    const root = mk(arr[0]), q = [root];
    let i = 1;
    while (q.length && i < arr.length) {
      const cur = q.shift();
      if (i < arr.length) { if (arr[i] != null) q.push((cur.l = mk(arr[i]))); i++; }
      if (i < arr.length) { if (arr[i] != null) q.push((cur.r = mk(arr[i]))); i++; }
    }
    return root;
  };
  U.toLevel = function (root) {
    const out = [], q = [root];
    while (q.length) { const n = q.shift(); if (!n) { out.push(null); continue; } out.push(n.v); q.push(n.l, n.r); }
    while (out.length && out[out.length - 1] == null) out.pop();
    return out;
  };
  U.bstFrom = function (nums) {
    let root = null, k = 0;
    for (const v of nums) {
      const n = { id: 'n' + k++, v, l: null, r: null };
      if (!root) { root = n; continue; }
      let c = root;
      for (;;) { if (v === c.v) break; const s = v < c.v ? 'l' : 'r'; if (!c[s]) { c[s] = n; break; } c = c[s]; }
    }
    return root;
  };
  U.isBst = (root) => { let last = -Infinity, ok = true; U.walk(root, (n) => { if (n.v <= last) ok = false; last = n.v; }); return ok; };
  U.randTree = (n, lo, hi) => { const a = [U.rnd(lo, hi)]; let left = n - 1, slots = 2; while (left > 0) { let made = 0; const row = []; for (let i = 0; i < slots; i++) { if (left > 0 && (Math.random() < 0.72 || (made === 0 && i === slots - 1))) { row.push(U.rnd(lo, hi)); left--; made++; } else row.push(null); } a.push(...row); slots = made * 2; } while (a[a.length - 1] == null) a.pop(); return a; };
  U.walk = function (root, f) { (function go(n, d, p) { if (!n) return; go(n.l, d + 1, n); f(n, d, p); go(n.r, d + 1, n); })(root, 0, null); };
  U.cloneTree = (n) => (n ? { ...n, l: U.cloneTree(n.l), r: U.cloneTree(n.r) } : null);

  /* 输入解析 */
  U.parse = function (type, raw) {
    const s = String(raw).trim().replace(/[，、]/g, ',').replace(/[“”]/g, '"').replace(/【/g, '[').replace(/】/g, ']');
    const bad = (m) => { throw new Error(m); };
    if (type === 'str') return s.replace(/^"|"$/g, '');
    if (type === 'int') { if (!/^-?\d+$/.test(s)) bad('要填一个整数'); return parseInt(s, 10); }
    const inner = s.replace(/^\[|\]$/g, '').trim();
    if (type === 'ints') {
      if (!inner) return [];
      return inner.split(/[,\s]+/).filter(Boolean).map((x) => (/^-?\d+$/.test(x) ? parseInt(x, 10) : bad('“' + x + '” 不是整数')));
    }
    if (type === 'tree') {
      if (!inner) return [];
      return inner.split(/[,\s]+/).filter(Boolean).map((x) => (x === 'null' || x === '#' ? null : /^-?\d+$/.test(x) ? parseInt(x, 10) : bad('“' + x + '” 不是整数或 null')));
    }
    if (type === 'strs') return inner ? inner.split(/[,\s]+/).filter(Boolean).map((x) => x.replace(/^["']|["']$/g, '')) : [];
    if (type === 'json') { try { return JSON.parse(s.replace(/'/g, '"')); } catch (e) { bad('格式不对，请参考示例'); } }
    return s;
  };
  U.show = function (type, v) {
    if (type === 'str') return v;
    if (type === 'int') return String(v);
    if (type === 'ints') return '[' + v.join(', ') + ']';
    if (type === 'tree') return '[' + v.map((x) => (x == null ? 'null' : x)).join(', ') + ']';
    if (type === 'strs') return '[' + v.map((x) => '"' + x + '"').join(', ') + ']';
    return JSON.stringify(v);
  };
})(typeof window !== 'undefined' ? window : globalThis);

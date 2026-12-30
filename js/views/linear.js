/* 线性视图：数组、柱子、链表、栈、队列、键值表、桶、标签行、调用栈、二进制位 */
(function () {
  'use strict';
  const AF = window.AF, { V, S, U } = AF;
  const get = (m, i) => (m == null ? undefined : typeof m === 'function' ? m(i) : m instanceof Set ? (m.has(i) ? 1 : undefined) : m[i]);
  AF.get = get;

  /* 指针标签。list: [{name, x, y, c, up}]，同一位置的多个指针自动错开 */
  function pointers(id, list, out) {
    const seen = {};
    for (const p of list) {
      const key = Math.round(p.x) + (p.up ? 'u' : 'd') + Math.round(p.y);
      const n = (seen[key] = (seen[key] ?? -1) + 1);
      out.push(S.ptr(id + ':p:' + p.name, p.x, p.y + (p.up ? -n * 17 : n * 17), p.t || p.name, { dir: p.up ? 'down' : 'up', c: p.c || '', stack: n }));
    }
  }
  /* {i:0} / {i:[0,'a']} / {i:{i:0,c:'a',up:true}} → 统一格式 */
  function normPtr(ptr) {
    return Object.entries(ptr || {}).map(([name, v]) => {
      if (v == null) return null;
      const o = typeof v === 'object' ? (Array.isArray(v) ? { i: v[0], c: v[1], up: v[2] } : v) : { i: v };
      return o.i == null ? null : { name, ...o };
    }).filter(Boolean);
  }
  AF.pointers = pointers; AF.normPtr = normPtr;

  /* 一排格子 */
  V.arr = function (vals, o = {}) {
    const id = o.id || 'a', w = o.w || 50, h = o.h || 50, g = o.gap ?? 8, out = [], n = vals.length;
    const X = (i) => i * (w + g), idx = o.idx !== false;
    if (o.label) out.push(S.text(id + ':lb', -w / 2 - 12, 0, o.label, { fs: 15, a: 'end', c: 'label' }));
    [].concat(o.win || []).filter(Boolean).forEach((q, j) => {
      const ok = q.r >= q.l, x = ok ? (X(q.l) + X(q.r)) / 2 : X(q.l) - (w + g) / 2;
      out.push(S.box(id + ':w' + (q.id ?? j), x, 0, ok ? X(q.r) - X(q.l) + w + 13 : 6, h + 13, { c: 'win ' + (q.c || ''), label: q.label, below: q.below }));
    });
    vals.forEach((v, i) => {
      const empty = v === null || v === undefined || v === '';
      const c = [empty ? 'empty' : '', o.c || '', get(o.hl, i) || ''].join(' ').trim();
      const k = o.ids && o.ids[i] != null ? id + ':' + o.ids[i] : id + ':' + i;
      const ex = o.cell ? o.cell(i, v) || {} : {};
      out.push(S.cell(k, X(i), 0, empty ? '' : v, { w, h, c, lift: get(o.lift, i) ? 1 : 0, arc: get(o.arc, i), fk: get(o.from, i), tag: get(o.tag, i), ...ex }));
      if (idx) out.push(S.text(id + ':i' + i, X(i), h / 2 + 15, o.idxText ? o.idxText(i) : i, { fs: 12, c: 'idx' }));
      const sb = get(o.sub, i);
      if (sb != null) out.push(S.text(id + ':s' + i, X(i), h / 2 + (idx ? 30 : 14), sb, { fs: 13, c: 'subt' }));
    });
    const y0 = h / 2 + (idx ? 24 : 9) + (o.sub ? 16 : 0);
    pointers(id, normPtr(o.ptr).map((p) => ({ ...p, x: X(p.i), y: p.up ? -h / 2 - 9 - (o.win ? 6 : 0) - (o.tag ? 14 : 0) : y0 + (o.win ? 2 : 0) })), out);
    const lw = o.label ? U.tw(o.label, 15) + 14 : 0; // sym：右边留出和左边标签一样的空，方便上下两行对齐
    return AF.block(out, { ...(o.b || {}), ext: o.sym ? [-w / 2 - lw, -h / 2, X(n - 1) + w / 2 + lw, h / 2] : n ? undefined : [-w / 2, -h / 2, w / 2, h / 2] });
  };

  /* 柱状：用高度表示大小 */
  V.bars = function (vals, o = {}) {
    const id = o.id || 'b', w = o.w || 36, g = o.gap ?? 8, H = o.H || 170, mx = o.max || Math.max(1, ...vals.filter((v) => v != null)), out = [];
    const X = (i) => i * (w + g);
    if (o.label) out.push(S.text(id + ':lb', -w / 2 - 12, -20, o.label, { fs: 15, a: 'end', c: 'label' }));
    [].concat(o.win || []).filter(Boolean).forEach((q, j) => {
      if (q.r < q.l) return;
      const bot = o.idx === false ? 7 : 26; // 框的下边要绕开下标，不能从数字中间穿过去
      out.push(S.box(id + ':w' + (q.id ?? j), (X(q.l) + X(q.r)) / 2, (bot - H - 28) / 2, X(q.r) - X(q.l) + w + 10, H + 28 + bot, { c: 'win ' + (q.c || ''), label: q.label }));
    });
    vals.forEach((v, i) => {
      if (v == null) return;
      const k = o.ids && o.ids[i] != null ? id + ':' + o.ids[i] : id + ':' + i;
      out.push(S.bar(k, X(i), get(o.dy, i) || 0, w, Math.max(o.min0 && v === 0 ? 0 : 5, (v / mx) * H), o.hideVal ? '' : v, { c: (get(o.hl, i) || '') + (o.c ? ' ' + o.c : ''), lift: get(o.lift, i) ? 1 : 0, arc: get(o.arc, i), fk: get(o.from, i) }));
    });
    out.push(S.link(id + ':base', -w / 2 - 6, 3, X(vals.length - 1) + w / 2 + 6, 3, { c: 'base', z: 0 }));
    if (o.idx !== false) vals.forEach((_, i) => out.push(S.text(id + ':i' + i, X(i), 17, i, { fs: 12, c: 'idx' })));
    if (o.line != null) out.push(S.link(id + ':line', -w / 2 - 6, -(o.line / mx) * H, X(vals.length - 1) + w / 2 + 6, -(o.line / mx) * H, { c: 'guide', z: 3, label: o.lineLabel }));
    pointers(id, normPtr(o.ptr).map((p) => ({ ...p, x: X(p.i), y: p.up ? -H - 30 : o.idx === false ? 10 : 28 })), out);
    return AF.block(out, { ...(o.b || {}), ext: [-w / 2 - 6, -H - 24, X(vals.length - 1) + w / 2 + 6, 6] });
  };

  /* 链表。nodes:[{id,v,next,x,y,c}]；箭头的 key 跟着出发节点走，所以改 next 时箭头会“甩”过去 */
  V.list = function (nodes, o = {}) {
    const id = o.id || 'l', out = [], dx = o.dx || 86, w = o.w || 48, h = o.h || 44, pos = {};
    nodes.forEach((n, i) => (pos[n.id] = { x: n.x ?? i * dx, y: n.y ?? 0, n }));
    if (o.label) { const f = pos[nodes[0] && nodes[0].id] || { x: 0, y: 0 }; out.push(S.text(id + ':lb', f.x - w / 2 - 14, f.y, o.label, { fs: 15, a: 'end', c: 'label' })); }
    nodes.forEach((n) => {
      const p = pos[n.id], hl = get(o.hl, n.id) || n.c || '';
      out.push(S.cell(id + ':' + n.id, p.x, p.y, n.v, { w, h, round: n.ghost ? 6 : 13, c: (n.ghost ? 'ghost ' : '') + hl, lift: get(o.lift, n.id) ? 1 : 0, tag: get(o.tag, n.id), sub: get(o.sub, n.id), fk: n.fk, en: n.en, arc: n.arc, icon: n.icon }));
      if (n.next === undefined) return;
      const q = n.next && pos[n.next], ec = get(o.eh, n.id) || '';
      if (q) {
        const far = Math.abs(q.y - p.y) < 4 && Math.abs(q.x - p.x) > dx * 1.3;
        const bend = n.bend ?? (far ? (q.x > p.x ? -1 : 1) * (26 + Math.abs(q.x - p.x) * 0.16) : 0);
        out.push(S.link(id + '>' + n.id, p.x, p.y, q.x, q.y, { arrow: 1, bend, p1: far || Math.abs(bend) > 20 ? 25 : w / 2 + 2, p2: far || Math.abs(bend) > 20 ? 26 : w / 2 + 4, c: 'flow ' + ec }));
      } else if (n.next === null && o.nil !== false && n.nilDir === 'd') {
        out.push(S.link(id + '>' + n.id, p.x, p.y, p.x, p.y + h / 2 + 30, { arrow: 1, p1: h / 2 + 2, p2: 10, c: 'nul ' + ec }));
        out.push(S.text(id + ':nil' + n.id, p.x, p.y + h / 2 + 31, '∅', { fs: 17, c: 'nil', en: 'fade' }));
      } else if (n.next === null && o.nil !== false) {
        const s = n.nilDir ?? 1;
        out.push(S.link(id + '>' + n.id, p.x, p.y, p.x + s * (w / 2 + 36), p.y, { arrow: 1, p1: w / 2 + 2, p2: 12, c: 'nul ' + ec }));
        out.push(S.text(id + ':nil' + n.id, p.x + s * (w / 2 + 42), p.y, '∅', { fs: 17, c: 'nil', en: 'fade' }));
      }
    });
    pointers(id, normPtr(o.ptr).map((p) => {
      const q = p.i === 'at' ? p : pos[p.i];
      return q ? { ...p, x: q.x, y: q.y + (p.up ? -h / 2 - 8 : h / 2 + 9) - (p.up && o.tag ? 14 : 0) } : null;
    }).filter(Boolean), out);
    return AF.block(out, o.b);
  };

  /* 栈：一个上面开口的筒，元素从上面掉进来、从上面拿走 */
  V.stack = function (items, o = {}) {
    const id = o.id || 's', w = o.w || 66, h = o.h || 34, g = 5, cap = o.cap || 6, H = cap * (h + g) + 10, out = [];
    out.push(S.path(id + ':tube', `M${-w / 2 - 8} ${-H}L${-w / 2 - 8} 0L${w / 2 + 8} 0L${w / 2 + 8} ${-H}`, { c: 'tube', z: 0 }));
    if (o.label) out.push(S.text(id + ':lb', 0, 17, o.label, { fs: 14, c: 'label' }));
    items.forEach((it, i) => {
      const q = it !== null && typeof it === 'object' ? it : { t: it };
      out.push(S.cell(id + ':' + (q.k ?? i), 0, -(i * (h + g)) - h / 2 - 5, q.t, { w, h, c: q.c || get(o.hl, i) || '', fk: q.fk, en: q.fk ? undefined : 'drop', ex: 'up', fs: q.fs, icon: q.icon }));
    });
    if (o.top && items.length) pointers(id, [{ name: 'top', t: typeof o.top === 'string' ? o.top : '栈顶', x: 0, y: -(items.length * (h + g)) - 9, up: true }], out);
    return AF.block(out, { va: 'bottom', ...(o.b || {}), ext: [-w / 2 - 10, -H - 4, w / 2 + 10, o.label ? 26 : 4] });
  };

  /* 队列：一根横管，左边是队头 */
  V.queue = function (items, o = {}) {
    const id = o.id || 'q', w = o.w || 46, h = o.h || 42, g = 6, cap = o.cap || 7, W = cap * (w + g) + 6, out = [];
    const X = (i) => i * (w + g);
    out.push(S.path(id + ':tube', `M${-w / 2 - 6} ${-h / 2 - 7}L${W - w / 2 - 6} ${-h / 2 - 7}M${-w / 2 - 6} ${h / 2 + 7}L${W - w / 2 - 6} ${h / 2 + 7}`, { c: 'tube', z: 0 }));
    if (o.label) out.push(S.text(id + ':lb', -w / 2 - 16, 0, o.label, { fs: 15, a: 'end', c: 'label' }));
    if (o.ends !== false) { out.push(S.text(id + ':hd', 0, h / 2 + 20, o.head || '队头', { fs: 12, c: 'idx' })); out.push(S.text(id + ':tl', X(cap - 1), h / 2 + 20, o.tail || '队尾', { fs: 12, c: 'idx' })); }
    items.forEach((it, i) => {
      const q = it !== null && typeof it === 'object' ? it : { t: it, k: i };
      out.push(S.cell(id + ':' + (q.k ?? i), X(i), 0, q.t, { w, h, c: q.c || get(o.hl, i) || '', fk: q.fk, en: q.fk ? undefined : 'right', ex: q.ex || 'left', sub: q.sub, tag: q.tag, icon: q.icon }));
    });
    return AF.block(out, { ...(o.b || {}), ext: [-w / 2 - 8, -h / 2 - 12, W - w / 2 - 4, h / 2 + 28] });
  };

  /* 键值表：HashMap 的“结果视图” */
  V.map = function (entries, o = {}) {
    const id = o.id || 'm', kw = o.kw || 42, vw = o.vw || 42, h = o.h || 36, per = o.per || 5, min = o.min ?? 1, out = [];
    const list = entries instanceof Map ? [...entries] : entries;
    const pos = (i) => [(i % per) * (kw + vw + 16), Math.floor(i / per) * (h + 12)];
    if (o.label) out.push(S.text(id + ':lb', -kw / 2 - 14, 0, o.label, { fs: 15, a: 'end', c: 'label' }));
    if (!list.length) out.push(S.text(id + ':no', (kw + vw) / 2 - 20, 0, o.empty || '（空）', { fs: 14, c: 'idx', en: 'fade' }));
    list.forEach(([k, v, c], i) => {
      const [x, y] = pos(i), hc = get(o.hl, k) || c || '';
      out.push(S.cell(id + ':k:' + k, x, y, o.kf ? o.kf(k) : k, { w: kw, h, round: 6, c: 'mk ' + hc, fk: get(o.from, k) }));
      out.push(S.cell(id + ':v:' + k, x + kw / 2 + vw / 2 - 1, y, Array.isArray(v) ? v.join(',') : AF.fmt(v), { w: vw, h, round: 6, c: 'mv ' + hc, en: 'fade' }));
    });
    const rows = Math.ceil(Math.max(min, list.length) / per), cols = Math.min(per, Math.max(min, list.length));
    return AF.block(out, { ...(o.b || {}), ext: [-kw / 2 - 2, -h / 2 - 3, (cols - 1) * (kw + vw + 16) + kw / 2 + vw + 2, (rows - 1) * (h + 12) + h / 2 + 5] });
  };

  /* 一行标签：答案、集合、日志 */
  V.chips = function (list, o = {}) {
    const id = o.id || 'c', h = o.h || 36, g = o.gap ?? 8, out = [], fs = o.fs || 16, per = o.maxW || 560;
    if (o.label) out.push(S.text(id + ':lb', -14, 0, o.label, { fs: 15, a: 'end', c: 'label' }));
    let x = 0, y = 0;
    list.forEach((it, i) => {
      const q = it !== null && typeof it === 'object' && !Array.isArray(it) ? it : { t: Array.isArray(it) ? '[' + it.join(',') + ']' : it };
      const w = Math.max(o.w || 38, U.tw(q.t, fs) + 18);
      if (x + w > per && x > 0) { x = 0; y += h + 10; }
      out.push(S.cell(id + ':' + (q.k ?? i), x + w / 2, y, q.t, { w, h, fs, round: o.round ?? 'ci', c: q.c || get(o.hl, i) || o.c || '', fk: q.fk, icon: q.icon, sub: q.sub }));
      x += w + g;
    });
    if (!list.length) out.push(S.text(id + ':no', 4, 0, o.empty ?? '（空）', { fs: 14, a: 'start', c: 'idx', en: 'fade' }));
    return AF.block(out, { ...(o.b || {}), ext: [0, -h / 2 - 3, 60, h / 2 + 5] });
  };

  /* 把几个视图按固定偏移拼成一个，用来让上下几行严格对齐。parts: [[视图, dx, dy], …] */
  V.join = function (parts, o = {}) {
    const out = [], e = [Infinity, Infinity, -Infinity, -Infinity];
    parts.filter(Boolean).forEach(([b, dx = 0, dy = 0]) => {
      b.shapes.forEach((q) => { if (q.t === 'link') { q.x1 += dx; q.x2 += dx; q.y1 += dy; q.y2 += dy; } else { q.x += dx; q.y += dy; } out.push(q); });
      if (b.ext) { e[0] = Math.min(e[0], b.ext[0] + dx); e[1] = Math.min(e[1], b.ext[1] + dy); e[2] = Math.max(e[2], b.ext[2] + dx); e[3] = Math.max(e[3], b.ext[3] + dy); }
    });
    return AF.block(out, { ext: e[0] < Infinity ? e : undefined, ...o });
  };

  /* 文字说明 */
  V.text = (str, o = {}) => AF.block([S.text(o.id || 't', 0, 0, str, { fs: o.fs || 16, c: o.c || 'say', a: o.a || 'middle' })], o.b);

  /* 递归调用栈：最新一次调用在最上面 */
  V.calls = function (list, o = {}) {
    const id = o.id || 'cs', w = o.w || 150, h = o.h || 30, g = 5, cap = o.cap || 5, H = cap * (h + g), out = [];
    out.push(S.path(id + ':tube', `M${-w / 2 - 8} ${-H - 6}L${-w / 2 - 8} 0L${w / 2 + 8} 0L${w / 2 + 8} ${-H - 6}`, { c: 'tube', z: 0 }));
    out.push(S.text(id + ':lb', 0, 17, o.label || '递归调用栈', { fs: 14, c: 'label' }));
    list.forEach((it, i) => {
      const q = typeof it === 'object' ? it : { t: it };
      out.push(S.cell(id + ':' + i, 0, -(i * (h + g)) - h / 2 - 4, q.t, { w, h, fs: Math.min(14, (w - 10) / Math.max(1, U.tw(q.t, 1))), round: 6, c: q.c || (i === list.length - 1 ? 'cur' : 'vis'), en: 'drop', ex: 'up' }));
    });
    return AF.block(out, { va: 'bottom', ...(o.b || {}), ext: [-w / 2 - 10, -H - 10, w / 2 + 10, 26] });
  };

  /* 二进制位。rows:[{k,label,v,c}] */
  V.bits = function (rows, o = {}) {
    const id = o.id || 'bt', n = o.n || 8, w = o.w || 32, g = 4, out = [];
    rows.forEach((r, j) => {
      const y = j * (w + 12) + (r.dy || 0), k = id + ':' + (r.k ?? j);
      out.push(S.text(k + ':l', -w / 2 - 12, y, r.label, { fs: 15, a: 'end', c: 'label' }));
      for (let i = 0; i < n; i++) {
        const b = (r.v >>> (n - 1 - i)) & 1, hc = typeof r.hl === 'function' ? r.hl(n - 1 - i, b) : '';
        out.push(S.cell(k + ':' + i, i * (w + g), y, b, { w, h: w, round: 6, c: (b ? 'one ' : 'zero ') + (hc || r.c || '') }));
      }
      if (r.note != null) out.push(S.text(k + ':n', n * (w + g) - w / 2 + 6, y, r.note, { fs: 14, a: 'start', c: 'subt' }));
    });
    return AF.block(out, o.b);
  };
})();

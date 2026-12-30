/* 专用视图：堆、一排竖桶、环形队列、哈希表 */
(function () {
  'use strict';
  const AF = window.AF, { V, S, U, get, pointers, normPtr } = AF;

  /* 堆：用数组画成完全二叉树。连线固定在位置上，数值跟着 id 走，所以交换时两个圆真的互换 */
  V.heap = function (a, o = {}) {
    const id = o.id || 'hp', n = o.size ?? a.length, cap = Math.max(1, o.cap || a.length), r = o.r || 21, dy = o.dy || 60, out = [];
    const D = Math.floor(Math.log2(cap)), W = Math.pow(2, D) * (o.dx || 58);
    const P = (i) => { const d = Math.floor(Math.log2(i + 1)), k = i + 1 - (1 << d); return [((2 * k + 1) / (2 << d)) * W, d * dy]; };
    if (o.label) out.push(S.text(id + ':lb', W / 2, (o.idx === false ? -r - 16 : -r - 18), o.label, { fs: 15, c: 'label' }));
    for (let i = 1; i < n; i++) { const p = (i - 1) >> 1, [x1, y1] = P(p), [x2, y2] = P(i); out.push(S.link(id + ':ln' + i, x1, y1, x2, y2, { p1: r, p2: r, c: get(o.eh, i) || '' })); }
    for (let i = 0; i < n; i++) {
      const [x, y] = P(i), v = o.fmt ? o.fmt(a[i], i) : a[i];
      out.push(S.cell(id + ':' + (o.ids ? o.ids[i] : i), x, y, v, { w: r * 2, h: r * 2, round: 'ci', c: get(o.hl, i) || '', lift: get(o.lift, i) ? 1 : 0, fk: get(o.from, i), ex: 'up', fs: o.fs }));
      if (o.idx !== false) out.push(S.text(id + ':i' + i, x + r + 6, y + r - 4, i, { fs: 11, a: 'start', c: 'idx' }));
    }
    if (!n) out.push(S.text(id + ':no', W / 2, 0, o.empty || '（空堆）', { fs: 14, c: 'idx' }));
    pointers(id, normPtr(o.ptr).filter((p) => p.i < n && p.i >= 0).map((p) => { const [x, y] = P(p.i); return { ...p, x, y: y + r + 6 }; }), out);
    return AF.block(out, { ...(o.b || {}), ext: [W / 2 - Math.max(W / 2, 30), -r - (o.label ? 28 : 4), W / 2 + Math.max(W / 2, 30), D * dy + r + 6] });
  };

  /* 一排竖桶。cols:[{t:标签, items:[{k,t,c,fk}], c}] */
  V.tubes = function (cols, o = {}) {
    const id = o.id || 'tb', w = o.w || 46, h = o.h || 30, g = 4, gap = o.gap ?? 16, cap = o.cap || 5, H = cap * (h + g) + 6, out = [];
    if (o.label) out.push(S.text(id + ':lb', -w / 2 - 20, -H / 2, o.label, { fs: 15, a: 'end', c: 'label' }));
    cols.forEach((col, j) => {
      const x = j * (w + gap);
      out.push(S.path(id + ':t' + j, `M${x - w / 2 - 5} ${-H}L${x - w / 2 - 5} 0L${x + w / 2 + 5} 0L${x + w / 2 + 5} ${-H}`, { c: 'tube' + (col.c ? ' ' + col.c : ''), z: 0 }));
      out.push(S.text(id + ':n' + j, x, 15, col.t, { fs: o.lfs || 13, c: 'head ' + (col.c || '') }));
      col.items.forEach((it, i) => out.push(S.cell(id + ':' + (it.k ?? j + '-' + i), x, -(i * (h + g)) - h / 2 - 4, it.t, { w, h, c: it.c || '', fk: it.fk, en: it.fk ? undefined : 'drop', fs: it.fs })));
    });
    return AF.block(out, { ...(o.b || {}), ext: [-w / 2 - 8, -H - 4, (cols.length - 1) * (w + gap) + w / 2 + 8, 24] });
  };

  /* 环形队列 */
  V.ring = function (slots, o = {}) {
    const id = o.id || 'rg', n = slots.length, R = o.R || 92, r = 24, out = [];
    const P = (i, k = 1) => { const t = (i / n) * Math.PI * 2 - Math.PI / 2; return [Math.cos(t) * R * k, Math.sin(t) * R * k]; };
    out.push(S.path(id + ':c', `M${-R} 0A${R} ${R} 0 1 1 ${R} 0A${R} ${R} 0 1 1 ${-R} 0`, { c: 'dash', z: 0, ext: [-R, -R, R, R] }));
    slots.forEach((s, i) => {
      const [x, y] = P(i), [ix, iy] = P(i, 1.4), v = s && typeof s === 'object' ? s : { t: s };
      const e = v.t == null || v.t === '';
      out.push(S.cell(id + ':s' + i, x, y, '', { w: r * 2, h: r * 2, round: 'ci', c: 'empty ' + (e ? get(o.hl, i) || '' : '') }));
      if (!e) out.push(S.cell(id + ':v' + (v.k ?? i), x, y, v.t, { w: r * 2, h: r * 2, round: 'ci', c: get(o.hl, i) || v.c || '', fk: v.fk, z: 2 }));
      out.push(S.text(id + ':i' + i, ix * 0.97, iy * 0.97, i, { fs: 12, c: 'idx' }));
    });
    const by = {};
    (o.ptr || []).forEach((p) => { const i = ((p.i % n) + n) % n, m = (by[i] = (by[i] ?? -1) + 1), [x, y] = P(i, 1.66 + m * 0.26), [tx, ty] = P(i, 1.29); out.push(S.link(id + ':pl' + p.name, x * 0.94, y * 0.94, tx, ty, { arrow: 1, p1: 10, c: p.c === 'b' ? 'vis' : 'cur' })); out.push(S.text(id + ':pt' + p.name, x * 1.04, y * 1.04, p.name, { fs: 15, c: 'big ' + (p.c === 'b' ? 'blu' : 'red') })); });
    if (o.center) out.push(S.text(id + ':ct', 0, 0, o.center, { fs: 15, c: 'label' }));
    const E = R * 2.05;
    return AF.block(out, { ...(o.b || {}), ext: [-E, -R * 1.8, E, R * 1.8] });
  };

  /* 双向链表。next 走上面，prev 走下面 */
  V.dlist = function (nodes, o = {}) {
    const id = o.id || 'dl', w = o.w || 50, h = o.h || 44, dx = o.dx || 92, out = [], pos = {};
    nodes.forEach((n, i) => (pos[n.id] = { x: n.x ?? i * dx, y: n.y ?? 0, n }));
    if (o.label) out.push(S.text(id + ':lb', -w / 2 - 14, 0, o.label, { fs: 15, a: 'end', c: 'label' }));
    nodes.forEach((n) => {
      const p = pos[n.id];
      const edge = (to, kind, off) => {
        const q = pos[to]; if (!q) return;
        const c = get(o.eh, n.id + ':' + kind) || (kind === 'prev' ? 'vis' : ''), flat = Math.abs(q.y - p.y) < 3, far = flat && Math.abs(q.x - p.x) > dx * 1.4, s = q.x >= p.x ? 1 : -1;
        if (far) out.push(S.link(id + ':' + kind + n.id, p.x + s * 8, p.y + off * 2.4, q.x - s * 8, q.y + off * 2.4, { arrow: 1, bend: (kind === 'next' ? -1 : 1) * s * 46, c }));
        else if (flat) out.push(S.link(id + ':' + kind + n.id, p.x + s * w / 2, p.y + off, q.x - s * w / 2, q.y + off, { arrow: 1, p1: 1, p2: 3, c }));
        else { const o2 = kind === 'next' ? -7 : 7; out.push(S.link(id + ':' + kind + n.id, p.x + o2, p.y, q.x + o2, q.y, { arrow: 1, p1: 26, p2: 28, c })); }
      };
      if (n.next) edge(n.next, 'next', -8);
      if (n.prev) edge(n.prev, 'prev', 8);
      out.push(S.cell(id + ':' + n.id, p.x, p.y, n.v, { w: n.w || w, h, round: 11, fs: n.fs, c: (n.ghost ? 'ghost ' : '') + (get(o.hl, n.id) || n.c || ''), lift: get(o.lift, n.id) ? 1 : 0, fk: n.fk, ex: 'down', arc: n.arc, tag: get(o.tag, n.id), sub: get(o.sub, n.id) }));
    });
    pointers(id, normPtr(o.ptr).map((p) => { const q = pos[p.i]; return q ? { ...p, x: q.x, y: q.y + (p.up ? -h / 2 - 8 : h / 2 + 9) } : null; }).filter(Boolean), out);
    return AF.block(out, o.b);
  };

  /* 哈希表：左边一列桶，每个桶后面拉一条链 */
  V.hash = function (buckets, o = {}) {
    const id = o.id || 'ht', h = o.h || 34, g = 7, w = o.w || 46, cw = o.cw || 58, out = [];
    buckets.forEach((list, i) => {
      const y = i * (h + g);
      out.push(S.cell(id + ':b' + i, 0, y, i, { w: 40, h, round: 5, fs: 14, c: 'soft ' + (get(o.hl, i) || '') }));
      let px = 0, pw = 20;
      list.forEach((it, j) => {
        const x = 40 + cw * 0.62 + j * (cw + 24);
        out.push(S.link(id + ':l' + i + '-' + j, px, y, x, y, { arrow: 1, p1: pw, p2: w / 2 + 3, c: it.lc || '' }));
        out.push(S.cell(id + ':n' + it.k, x, y, it.t, { w, h, round: 10, c: it.c || '', fk: it.fk, lift: it.lift ? 1 : 0 }));
        px = x; pw = w / 2 + 1;
      });
    });
    if (o.label) out.push(S.text(id + ':lb', 0, -h / 2 - 14, o.label, { fs: 14, c: 'label' }));
    const len = o.len || Math.max(2, ...buckets.map((b) => b.length));
    return AF.block(out, { ...(o.b || {}), ext: [-22, -h / 2 - (o.label ? 24 : 3), 40 + len * (cw + 24), (buckets.length - 1) * (h + g) + h / 2 + 5] });
  };
})();

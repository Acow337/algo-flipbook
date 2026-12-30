/* 二维视图：二叉树、多叉树、图、网格/表格、区间轴 */
(function () {
  'use strict';
  const AF = window.AF, { V, S, U, get, pointers, normPtr } = AF;

  /* 二叉树。横坐标 = 中序序号，所以 BST 从左到右天然有序；旋转、插入时节点平滑移动 */
  V.tree = function (root, o = {}) {
    const id = o.id || 'tr', dx = o.dx || 44, dy = o.dy || 64, r = o.r || 21, out = [], pos = {};
    if (o.slot) {
      const D = o.slot;
      (function go(n, d, i) { if (!n) return; const cnt = 1 << d; pos[n.id] = { x: ((2 * i + 1) / (2 * cnt)) * (1 << D) * dx, y: d * dy, n, off: ((1 << D) * dx) / (cnt * 4) }; go(n.l, d + 1, 2 * i); go(n.r, d + 1, 2 * i + 1); })(root, 0, 0);
    } else {
      let i = 0;
      (function go(n, d) { if (!n) return; go(n.l, d + 1); pos[n.id] = { x: (o.xi ? o.xi(n) : i++) * dx, y: d * dy, n }; go(n.r, d + 1); })(root, 0);
    }
    const nd = (n) => {
      if (!n) return;
      const p = pos[n.id];
      for (const [ch, side] of [[n.l, 'l'], [n.r, 'r']]) {
        if (ch) {
          const q = pos[ch.id]; q.side = side;
          out.push(S.link(id + ':e' + ch.id, p.x, p.y, q.x, q.y, { p1: r, p2: r + (o.arrow ? 2 : 0), arrow: o.arrow, c: get(o.eh, ch.id) || '' }));
          nd(ch);
        } else if (o.nulls && (o.nulls === 'all' || (o.nulls.has && o.nulls.has(n.id + side)))) {
          const x = p.x + (side === 'l' ? -1 : 1) * (p.off || dx * 0.55), y = p.y + dy * 0.72;
          out.push(S.link(id + ':e' + n.id + side, p.x, p.y, x, y, { p1: r, p2: 9, c: 'faint' }));
          out.push(S.cell(id + ':z' + n.id + side, x, y, '∅', { w: 18, h: 18, round: 4, fs: 12, c: 'nilbox ' + (get(o.nh, n.id + side) || '') }));
        }
      }
      const c = [get(o.hl, n.id) || '', n.c || ''].join(' ').trim();
      out.push(S.cell(id + ':' + n.id, p.x, p.y, o.fmt ? o.fmt(n) : n.v, { w: r * 2, h: r * 2, round: 'ci', c, lift: get(o.lift, n.id) ? 1 : 0, fk: get(o.from, n.id), arc: get(o.arc, n.id), fs: o.fs }));
      // 角标贴在远离父边的一侧：左孩子放左上，右孩子和根放右上，这样不会被连线压住
      const sd = p.side === 'l' ? -1 : 1, corner = (key, t, c, fs) => out.push(S.text(id + key + n.id, p.x + sd * (r + 3), p.y - r + 2, t, { fs, a: sd < 0 ? 'end' : 'start', c }));
      const bg = get(o.tag, n.id);
      if (bg != null) corner(':b', bg, 'badge ' + (get(o.tagc, n.id) || ''), 13);
      const sb = get(o.sub, n.id);
      if (sb != null) out.push(S.text(id + ':u' + n.id, p.x, p.y + r + 11, sb, { fs: 12, c: 'idx' }));
      const nt = get(o.note, n.id); // 较长的说明：叶子写在下面，其他节点写在肩上
      if (nt != null) { if (n.l || n.r) corner(':m', nt, 'subt', 13); else out.push(S.text(id + ':m' + n.id, p.x, p.y + r + 12, nt, { fs: 13, c: 'subt' })); }
    };
    nd(root);
    [].concat(o.also || []).filter(Boolean).forEach((a) => out.push(a(pos)));
    pointers(id, normPtr(o.ptr).map((p) => { const q = pos[p.i]; return q ? { ...p, x: q.x, y: q.y + (p.up ? -r - 7 : r + 8) } : null; }).filter(Boolean), out);
    return AF.block(out, { ...(o.b || {}), ext: o.ext });
  };

  /* 多叉树（决策树 / 递归树 / Trie）。先用完整的树排版，再只画 visible 里的节点，位置始终不变 */
  V.ntree = function (root, o = {}) {
    const id = o.id || 'nt', dx = o.dx || 48, dy = o.dy || 66, out = [], pos = {};
    let leaf = 0;
    (function go(n, d) {
      n.kids = n.kids || [];
      if (!n.kids.length) { pos[n.id] = { x: leaf++ * dx, y: d * dy }; return; }
      n.kids.forEach((k) => go(k, d + 1));
      pos[n.id] = { x: (pos[n.kids[0].id].x + pos[n.kids[n.kids.length - 1].id].x) / 2, y: d * dy };
    })(root, 0);
    const vis = o.visible, ok = (n) => !vis || vis.has(n.id);
    const w = o.w || 40, h = o.h || 34;
    (function go(n) {
      if (!ok(n)) return;
      if (n.virtual) { n.kids.forEach(go); return; } // 虚拟根：只用来把多棵树排在一起
      const p = pos[n.id];
      n.kids.forEach((k) => {
        if (!ok(k)) return;
        const q = pos[k.id];
        out.push(S.link(id + ':e' + k.id, p.x, p.y + (o.r ? 0 : h / 2), q.x, q.y - (o.r ? 0 : h / 2), { p1: o.r || 0, p2: o.r || 0, label: k.edge, c: get(o.eh, k.id) || get(o.hl, k.id) || '' }));
        go(k);
      });
      const t = o.fmt ? o.fmt(n) : n.v, ww = o.r ? o.r * 2 : Math.max(w, U.tw(t, o.fs || 14) + 12);
      out.push(S.cell(id + ':' + n.id, p.x, p.y, t, { w: ww, h: o.r ? o.r * 2 : h, round: o.r ? 'ci' : 8, fs: o.fs || 14, c: get(o.hl, n.id) || '', tag: get(o.tag, n.id), sub: get(o.sub, n.id) }));
    })(root);
    const xs = Object.values(pos), mw = (o.r ? o.r * 2 : w) / 2 + 8;
    pointers(id, normPtr(o.ptr).map((p) => { const q = pos[p.i]; return q ? { ...p, x: q.x, y: q.y + (o.r || h / 2) + 8 } : null; }).filter(Boolean), out);
    return AF.block(out, { ...(o.b || {}), ext: [Math.min(...xs.map((p) => p.x)) - mw, -h / 2 - 4, Math.max(...xs.map((p) => p.x)) + mw, Math.max(...xs.map((p) => p.y)) + h / 2 + 6] });
  };

  /* 图。nodes:[{id,x,y,v}] edges:[{a,b,w}]；边的高亮用 'a-b' */
  V.graph = function (g, o = {}) {
    const id = o.id || 'g', r = o.r || 22, out = [], pos = {};
    g.nodes.forEach((n) => (pos[n.id] = n));
    const both = new Set(g.edges.map((e) => e.a + '-' + e.b));
    g.edges.forEach((e) => {
      const a = pos[e.a], b = pos[e.b], key = e.a + '-' + e.b;
      const c = get(o.eh, key) || (!g.dir && get(o.eh, e.b + '-' + e.a)) || '';
      const twin = g.dir && both.has(e.b + '-' + e.a);
      const pad = (n) => { if (!n.w) return r; const dx = Math.abs(b.x - a.x), dy = Math.abs(b.y - a.y), d = Math.hypot(dx, dy) || 1; return Math.min(dx ? (n.w / 2) * d / dx : 1e9, dy ? ((n.h || r * 2) / 2) * d / dy : 1e9); };
      out.push(S.link(id + ':e' + key, a.x, a.y, b.x, b.y, { p1: pad(a) + 1, p2: pad(b) + (g.dir ? 3 : 1), arrow: g.dir ? 1 : 0, bend: e.bend ?? (twin ? 22 : 0), label: o.w === false ? null : (get(o.ew, key) ?? e.w), c }));
    });
    g.nodes.forEach((n) => {
      out.push(S.cell(id + ':' + n.id, n.x, n.y, n.v ?? n.id, { w: n.w || r * 2, h: n.h || r * 2, round: n.w ? 9 : 'ci', fs: n.fs, c: get(o.hl, n.id) || '', lift: get(o.lift, n.id) ? 1 : 0, icon: n.icon }));
      const t = get(o.tag, n.id);
      if (t != null) out.push(S.text(id + ':t' + n.id, n.x + (n.tx ?? 0), n.y + (n.ty ?? -r - 11), t, { fs: 14, c: 'badge ' + (get(o.tagc, n.id) || '') }));
    });
    if (o.token) { const p = pos[o.token.at]; out.push(S.cell(id + ':tok', p.x, p.y, '', { w: 14, h: 14, round: 'ci', c: 'token', z: 3 })); }
    return AF.block(out, o.b);
  };

  /* 网格 / DP 表 */
  V.grid = function (rows, o = {}) {
    const id = o.id || 'gd', w = o.w || 44, h = o.h || w, g = o.gap ?? 5, out = [];
    const X = (c) => c * (w + g), Y = (r) => r * (h + g), R = rows.length, C = R ? rows[0].length : 0;
    const hl = (r, c, v) => (typeof o.hl === 'function' ? o.hl(r, c, v) : o.hl && o.hl[r + ',' + c]) || '';
    if (o.colHead) o.colHead.forEach((t, c) => t != null && out.push(S.text(id + ':ch' + c, X(c), -h / 2 - 13, t, { fs: 14, c: 'head ' + (get(o.colc, c) || '') })));
    if (o.rowHead) o.rowHead.forEach((t, r) => t != null && out.push(S.text(id + ':rh' + r, -w / 2 - 10, Y(r), t, { fs: 14, a: 'end', c: 'head ' + (get(o.rowc, r) || '') })));
    if (o.title) out.push(S.text(id + ':tt', X((C - 1) / 2), -h / 2 - (o.colHead ? 34 : 14), o.title, { fs: 14, c: 'label' }));
    rows.forEach((row, r) => row.forEach((v, c) => {
      const ex = o.cell ? o.cell(r, c, v) || {} : {};
      const blank = v === null || v === undefined || v === '';
      const k = o.ids ? id + ':' + o.ids[r][c] : id + ':' + r + ',' + c;
      out.push(S.cell(k, X(c), Y(r), o.fmt ? o.fmt(v, r, c) : AF.fmt(blank ? '' : v), { w, h, round: o.round ?? 6, c: ((blank && !o.fmt ? 'empty ' : '') + hl(r, c, v)).trim(), en: 'fade', arc: o.arc ? 18 : 0, ...ex }));
    }));
    (o.arrows || []).forEach((a, i) => {
      const [r1, c1] = a.f, [r2, c2] = a.t;
      out.push(S.link(id + ':ar' + (a.k ?? i), X(c1), Y(r1), X(c2), Y(r2), { arrow: 1, p1: w * 0.3, p2: w * 0.42, bend: a.bend || 0, c: 'arr ' + (a.c || ''), z: 3, label: a.label }));
    });
    if (o.path && o.path.length > 1) o.path.slice(1).forEach((p, i) => { const q = o.path[i]; out.push(S.link(id + ':pt' + i, X(q[1]), Y(q[0]), X(p[1]), Y(p[0]), { c: 'trail', z: 3 })); });
    const pl = [];
    normPtr(o.colPtr).forEach((p) => pl.push({ ...p, x: X(p.i), y: p.up ? -h / 2 - 8 : Y(R - 1) + h / 2 + 8 }));
    pointers(id, pl, out);
    normPtr(o.rowPtr).forEach((p) => out.push(S.text(id + ':rp' + p.name, X(C - 1) + w / 2 + 10, Y(p.i), '◀ ' + (p.t || p.name), { fs: 14, a: 'start', c: 'rowptr ' + (p.c || '') })));
    [].concat(o.boxes || []).filter(Boolean).forEach((b, i) => {
      out.push(S.box(id + ':bx' + (b.id ?? i), (X(b.c1) + X(b.c2)) / 2, (Y(b.r1) + Y(b.r2)) / 2, X(b.c2) - X(b.c1) + w + 9, Y(b.r2) - Y(b.r1) + h + 9, { c: 'win ' + (b.c || ''), label: b.label, z: b.z ?? 3 }));
    });
    return AF.block(out, o.b);
  };

  /* 区间轴。items:[{k,s,e,row,c,t}] */
  V.spans = function (items, o = {}) {
    const id = o.id || 'sp', u = o.u || 30, lo = o.lo ?? 0, hi = o.hi, rh = o.rh || 34, out = [], X = (v) => (v - lo) * u;
    const rows = o.rows || Math.max(1, ...items.map((i) => (i.row || 0) + 1));
    const yb = rows * rh + 6;
    if (o.label) out.push(S.text(id + ':lb', -14, (rows * rh) / 2 - 10, o.label, { fs: 15, a: 'end', c: 'label' }));
    out.push(S.link(id + ':ax', X(lo) - 8, yb, X(hi) + 10, yb, { c: 'base', arrow: 1, z: 0 }));
    for (let v = lo; v <= hi; v += o.tick || 1) { out.push(S.link(id + ':tk' + v, X(v), yb - 3, X(v), yb + 3, { c: 'base', z: 0 })); out.push(S.text(id + ':tl' + v, X(v), yb + 15, v, { fs: 12, c: 'idx' })); }
    items.forEach((it) => out.push(S.cell(id + ':' + it.k, (X(it.s) + X(it.e)) / 2, (it.row || 0) * rh + 12, it.t ?? `[${it.s},${it.e}]`, { w: Math.max(10, X(it.e) - X(it.s)), h: 24, round: 6, fs: 13, c: it.c || '', lift: it.lift ? 1 : 0, en: it.en })));
    if (o.scan != null) out.push(S.link(id + ':scan', X(o.scan), -8, X(o.scan), yb, { c: 'guide', z: 3 }));
    return AF.block(out, o.b);
  };
})();

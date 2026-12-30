/* 图元构造器 + 录制器。
 * 每个算法在录制时一次性跑完，每一步拍一张快照（一页）。
 * 有了全部快照，前翻、倒翻、拖动进度都只是换一页。 */
(function () {
  'use strict';
  const { S, U } = window.AF;
  const AF = window.AF;

  /* ---------- 图元（坐标都是中心点；k 是全局唯一的 key，同 key 的图形会在两页之间平滑移动） ---------- */
  S.cell = (k, x, y, text, o = {}) => ({ t: 'cell', k, x, y, w: o.w || 50, h: o.h || 50, text: text == null ? '' : String(text), ...o });
  S.bar = (k, x, y, w, h, text, o = {}) => ({ t: 'bar', k, x, y, w, h, text: text == null ? '' : String(text), ...o });
  S.text = (k, x, y, text, o = {}) => ({ t: 'text', k, x, y, text: String(text), fs: 14, a: 'middle', ...o });
  S.link = (k, x1, y1, x2, y2, o = {}) => ({ t: 'link', k, x1, y1, x2, y2, bend: 0, p1: 0, p2: 0, ...o });
  S.path = (k, d, o = {}) => ({ t: 'path', k, d, x: 0, y: 0, ...o });
  S.icon = (k, name, x, y, o = {}) => ({ t: 'icon', k, name, x, y, ...o });
  S.box = (k, x, y, w, h, o = {}) => ({ t: 'box', k, x, y, w, h, ...o });
  S.ptr = (k, x, y, text, o = {}) => ({ t: 'ptr', k, x, y, text: String(text), ...o });

  /* 每个图元的外接矩形，用来自动排版 */
  function extent(s) {
    switch (s.t) {
      case 'cell': {
        const w = Math.max(s.w, s.tag ? U.tw(s.tag, 12) + 8 : 0) / 2, h = s.h / 2;
        return [s.x - w - 2, s.y - h - (s.lift ? 9 : 2) - (s.tag ? 16 : 0), s.x + w + 4, s.y + h + 5 + (s.sub ? 16 : 0)];
      }
      case 'bar': return [s.x - s.w / 2 - 2, s.y - s.h - (s.text ? 24 : 4), s.x + s.w / 2 + 4, s.y + 4];
      case 'text': {
        const w = U.tw(s.text, s.fs), l = s.a === 'start' ? s.x : s.a === 'end' ? s.x - w : s.x - w / 2;
        return [l, s.y - s.fs * 0.75, l + w, s.y + s.fs * 0.6];
      }
      case 'link': {
        const b = Math.abs(s.bend) / 2 + 4;
        return [Math.min(s.x1, s.x2) - b, Math.min(s.y1, s.y2) - b, Math.max(s.x1, s.x2) + b, Math.max(s.y1, s.y2) + b];
      }
      case 'icon': { const r = 21 * (s.s || 1); return [s.x - r, s.y - r, s.x + r, s.y + r]; }
      case 'box': return [s.x - s.w / 2 - 2, s.y - s.h / 2 - 2 - (s.label ? 20 : 0), s.x + s.w / 2 + 2, s.y + s.h / 2 + 2];
      case 'ptr': {
        const w = U.tw(s.text, 14) / 2 + 3;
        return s.dir === 'down' ? [s.x - w, s.y - 32, s.x + w, s.y] : [s.x - w, s.y, s.x + w, s.y + 32];
      }
      case 'path': {
        if (s.ext) return [s.x + s.ext[0], s.y + s.ext[1], s.x + s.ext[2], s.y + s.ext[3]];
        const n = (s.d.match(/-?\d*\.?\d+/g) || []).map(Number);
        let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity;
        for (let i = 0; i + 1 < n.length; i += 2) { a = Math.min(a, n[i]); c = Math.max(c, n[i]); b = Math.min(b, n[i + 1]); d = Math.max(d, n[i + 1]); }
        return n.length ? [s.x + a, s.y + b, s.x + c, s.y + d] : null;
      }
    }
    return null;
  }
  AF.extent = extent;

  AF.block = (shapes, o = {}) => ({ shapes: shapes.filter(Boolean), ...o });

  class Recorder {
    constructor(demo) {
      this.demo = demo; this.frames = []; this.vars = {}; this._draw = () => [];
      this.limit = 1500;
    }
    /* 注册画法：fn(h) 返回若干行视图，h 是每一步传进来的高亮信息 */
    draw(fn) { this._draw = fn; return this; }
    /* tag: 对应代码标签（空格分隔可多个）；msg: 解说；h: 高亮信息
     * h.v 变量面板  h.k 事件类型(cmp/swap/ok/bad/key/new)  h.fx 特效 */
    step(tag, msg, h = {}) {
      if (this.frames.length >= this.limit) throw new Error('步骤太多了，换一组小一点的数据吧');
      if (h.v) this.vars = { ...this.vars, ...h.v };
      const vars = {};
      for (const k in this.vars) if (this.vars[k] !== undefined) vars[k] = fmt(this.vars[k]);
      this.frames.push({ tag: tag ? String(tag).split(/[ ,]+/).filter(Boolean) : [], msg, rows: this._draw(h), vars, k: h.k || 'step', fx: h.fx });
      return this;
    }
  }
  function fmt(v) {
    if (v === null) return 'null';
    if (Array.isArray(v)) return '[' + v.map(fmt).join(', ') + ']';
    if (v instanceof Map) return '{' + [...v].map(([a, b]) => a + ':' + fmt(b)).join(', ') + '}';
    if (v instanceof Set) return '{' + [...v].join(', ') + '}';
    if (v === Infinity) return '∞';
    if (v === -Infinity) return '-∞';
    if (typeof v === 'object') return 'v' in v ? String(v.v) : JSON.stringify(v);
    return String(v);
  }
  AF.fmt = fmt;

  /* 排版：同一位置的视图在所有页里取最大外框，保证翻页时画面不抖 */
  function layout(frames) {
    const slots = []; // slots[r][c] = [l,t,r,b]
    const opts = [];
    const norm = frames.map((f) => f.rows.filter((x) => x !== undefined).map((r) => (Array.isArray(r) ? r : [r])));
    norm.forEach((rows) => rows.forEach((row, r) => {
      slots[r] = slots[r] || []; opts[r] = opts[r] || [];
      row.forEach((b, c) => {
        if (!b) return;
        const e = (slots[r][c] = slots[r][c] || [Infinity, Infinity, -Infinity, -Infinity]);
        opts[r][c] = { ...(opts[r][c] || {}), ...b, shapes: null };
        const add = (x) => { if (!x) return; e[0] = Math.min(e[0], x[0]); e[1] = Math.min(e[1], x[1]); e[2] = Math.max(e[2], x[2]); e[3] = Math.max(e[3], x[3]); };
        if (b.ext) add(b.ext);
        b.shapes.forEach((s) => add(extent(s)));
      });
    }));
    const GX = 44, GY = 26, pos = [];
    let y = 0, W = 0;
    const rowsM = slots.map((row, r) => {
      let w = 0, h = 0, cnt = 0;
      row.forEach((e, c) => { if (!e || e[0] === Infinity) return; w += e[2] - e[0] + (cnt++ ? (opts[r][c].gap ?? GX) : 0); h = Math.max(h, e[3] - e[1]); });
      W = Math.max(W, w);
      return { w, h, cnt };
    });
    slots.forEach((row, r) => {
      const m = rowsM[r]; pos[r] = [];
      if (!m.cnt) return;
      const first = opts[r].find(Boolean) || {};
      if (y > 0) y += first.mt ?? GY;
      let x = first.align === 'left' ? 0 : (W - m.w) / 2, cnt = 0;
      row.forEach((e, c) => {
        if (!e || e[0] === Infinity) return;
        if (cnt++) x += opts[r][c].gap ?? GX;
        const h = e[3] - e[1], va = opts[r][c].va;
        const dy = va === 'top' ? 0 : va === 'bottom' ? m.h - h : (m.h - h) / 2;
        pos[r][c] = [x - e[0], y + dy - e[1]];
        x += e[2] - e[0];
      });
      y += m.h;
    });
    frames.forEach((f, i) => {
      const out = [];
      norm[i].forEach((row, r) => row.forEach((b, c) => {
        if (!b || !pos[r][c]) return;
        const [ox, oy] = pos[r][c];
        for (const s of b.shapes) {
          const q = { ...s };
          if (q.t === 'link') { q.x1 += ox; q.x2 += ox; q.y1 += oy; q.y2 += oy; } else { q.x += ox; q.y += oy; }
          out.push(q);
        }
      }));
      f.shapes = out;
      f.rows = null;
    });
    return { w: W || 10, h: y || 10 };
  }

  /* 跑一遍 demo，返回 { frames, w, h, result } */
  AF.record = function (demo, input) {
    const R = new Recorder(demo);
    const result = demo.run(R, U.copy(input));
    const size = layout(R.frames);
    return { frames: R.frames, w: size.w, h: size.h, result };
  };
  AF.defaults = (demo) => Object.fromEntries(demo.inputs.map((i) => [i.key, U.copy(i.def)]));
})();

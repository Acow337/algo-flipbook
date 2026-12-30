/* 舞台：把一页（一组图元）画成 SVG，并在两页之间做补间动画。
 * 同一个 key 的图形会从旧位置“走”到新位置；新来的弹出来，离开的淡出去。 */
(function () {
  'use strict';
  const AF = window.AF, NS = 'http://www.w3.org/2000/svg';
  const NUM = {
    cell: ['x', 'y', 'w', 'h', 's', 'o', 'lift', 'rot'],
    bar: ['x', 'y', 'w', 'h', 's', 'o', 'lift'],
    text: ['x', 'y', 's', 'o'],
    link: ['x1', 'y1', 'x2', 'y2', 'bend', 'p1', 'p2', 'o'],
    path: ['x', 'y', 's', 'rot', 'o'],
    icon: ['x', 'y', 's', 'rot', 'o'],
    ptr: ['x', 'y', 'o'],
    box: ['x', 'y', 'w', 'h', 'o'],
  };
  const DEF = { s: 1, o: 1, lift: 0, rot: 0, bend: 0, p1: 0, p2: 0 };
  const LAYER = { box: 0, link: 1, path: 1, cell: 2, bar: 2, icon: 2, text: 3, ptr: 4 };
  const el = (t, a, p) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };
  const cubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const back = (t) => { const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
  const f1 = (n) => Math.round(n * 100) / 100;
  const nums = (d) => (d.match(/-?\d*\.?\d+(?:e-?\d+)?/g) || []).map(Number);
  const skel = (d) => d.replace(/-?\d*\.?\d+(?:e-?\d+)?/g, '#');

  /* ---------- 每种图元怎么建、怎么更新 ---------- */
  const T = {
    cell: {
      make(n) {
        n.sh = el('rect', { class: 'sh' }, n.el);
        n.body = el('g', {}, n.el);
        n.bd = el('rect', { class: 'bd' }, n.body);
        n.tx = el('text', { class: 'tx', 'text-anchor': 'middle' }, n.body);
      },
      still(n, s) {
        n.round = s.round;
        if (n.tx.textContent !== s.text) n.tx.textContent = s.text;
        const len = AF.U.tw(s.text, 1);
        const fs = s.fs || Math.min(20, Math.max(9.5, (s.w - 8) / Math.max(len, 0.6)));
        n.tx.style.fontSize = f1(fs) + 'px';
        n.tx.setAttribute('dy', s.icon ? 0 : '.35em');
        opt(n, 'sub', s.sub, () => ({ y: s.h / 2 + 15 }), 'sub');
        opt(n, 'tag', s.tag, () => ({ y: -s.h / 2 - 6 }), 'tag');
        if ((n.icName || '') !== (s.icon || '')) {
          n.icName = s.icon || '';
          if (!n.ic) n.ic = el('g', { class: 'ic' }, n.body);
          n.ic.innerHTML = s.icon ? AF.icon(s.icon) : '';
        }
        if (n.ic) n.ic.setAttribute('transform', 'scale(' + (s.is || (Math.min(s.w, s.h) / 46)) + ')');
      },
      draw(n, c) {
        const l = c.lift * 7, r = n.round === 'ci' ? Math.min(c.w, c.h) / 2 : n.round != null ? n.round : 7;
        if (n._w !== c.w || n._h !== c.h || n._r !== r) {
          for (const q of [n.sh, n.bd]) { at(q, { x: f1(-c.w / 2), y: f1(-c.h / 2), width: f1(Math.max(0, c.w)), height: f1(Math.max(0, c.h)), rx: f1(r) }); }
          n._w = c.w; n._h = c.h; n._r = r;
        }
        const s = c.s * (1 + n.pulse * Math.min(0.16, 9 / c.w)); // 宽标签少放大一点，免得碰到旁边的
        n.el.setAttribute('transform', `translate(${f1(c.x)} ${f1(c.y)})` + (s !== 1 || c.rot ? ` rotate(${f1(c.rot)}) scale(${f1(s)})` : ''));
        n.body.setAttribute('transform', `translate(0 ${f1(-l)})`);
        n.sh.setAttribute('transform', `translate(${f1(2 + l * 0.35)} ${f1(3 + l * 0.35)})`);
        n.el.style.opacity = f1(c.o);
      },
    },
    bar: {
      make(n) {
        n.sh = el('rect', { class: 'sh' }, n.el);
        n.body = el('g', {}, n.el);
        n.bd = el('rect', { class: 'bd', rx: 4 }, n.body);
        n.tx = el('text', { class: 'tx', 'text-anchor': 'middle' }, n.body);
      },
      still(n, s) {
        n.tx.textContent = s.text;
        n.tx.style.fontSize = (s.fs || Math.min(15, Math.max(9, (s.w - 2) / Math.max(1, AF.U.tw(s.text, 1))))) + 'px';
        n.inside = s.inside;
      },
      draw(n, c) {
        const l = c.lift * 9, h = Math.max(0, c.h);
        at(n.bd, { x: f1(-c.w / 2), y: f1(-h), width: f1(c.w), height: f1(h) });
        at(n.sh, { x: f1(-c.w / 2 + 2 + l * 0.3), y: f1(-h + 3), width: f1(c.w), height: f1(Math.max(0, h - 3)), rx: 4 });
        n.tx.setAttribute('y', f1(n.inside ? -h + 17 : -h - 7));
        n.el.setAttribute('transform', `translate(${f1(c.x)} ${f1(c.y)})` + (c.s !== 1 ? ` scale(${f1(c.s)})` : ''));
        n.body.setAttribute('transform', `translate(0 ${f1(-l)})`);
        n.el.style.opacity = f1(c.o);
      },
    },
    text: {
      make(n) { n.tx = el('text', { class: 'tx' }, n.el); },
      still(n, s) {
        n.tx.textContent = s.text;
        n.tx.setAttribute('text-anchor', s.a || 'middle');
        n.tx.setAttribute('dy', '.35em');
        n.tx.style.fontSize = s.fs + 'px';
      },
      draw(n, c) {
        const s = c.s * (1 + n.pulse * 0.22);
        n.el.setAttribute('transform', `translate(${f1(c.x)} ${f1(c.y)})` + (s !== 1 ? ` scale(${f1(s)})` : ''));
        n.el.style.opacity = f1(c.o);
      },
    },
    link: {
      make(n) {
        n.ln = el('path', { class: 'ln' }, n.el);
        n.hd = el('path', { class: 'hd' }, n.el);
      },
      still(n, s) {
        n.arrow = s.arrow; n.hd.style.display = s.arrow ? '' : 'none';
        if (s.label != null && s.label !== '') {
          if (!n.lb) { n.lb = el('g', { class: 'lb' }, n.el); n.lr = el('rect', { rx: 4 }, n.lb); n.lt = el('text', { 'text-anchor': 'middle', dy: '.35em' }, n.lb); }
          n.lt.textContent = s.label;
          const w = AF.U.tw(s.label, 13) + 8;
          at(n.lr, { x: -w / 2, y: -9, width: w, height: 18 });
          n.lb.style.display = '';
        } else if (n.lb) n.lb.style.display = 'none';
      },
      draw(n, c) {
        const dx = c.x2 - c.x1, dy = c.y2 - c.y1, d = Math.hypot(dx, dy);
        n.el.style.opacity = f1(c.o);
        if (d < 2) { n.ln.setAttribute('d', ''); n.hd.setAttribute('d', ''); if (n.lb) n.lb.style.opacity = 0; return; }
        const nx = -dy / d, ny = dx / d, cx = (c.x1 + c.x2) / 2 + nx * c.bend, cy = (c.y1 + c.y2) / 2 + ny * c.bend;
        const u = unit(cx - c.x1, cy - c.y1, dx, dy), v = unit(cx - c.x2, cy - c.y2, -dx, -dy);
        const k = Math.min(1, d / (c.p1 + c.p2 + 12));
        const ax = c.x1 + u[0] * c.p1 * k, ay = c.y1 + u[1] * c.p1 * k;
        const bx = c.x2 + v[0] * c.p2 * k, by = c.y2 + v[1] * c.p2 * k;
        const hl = n.arrow ? 9 : 0, ex = bx + v[0] * hl * 0.8, ey = by + v[1] * hl * 0.8;
        n.ln.setAttribute('d', Math.abs(c.bend) < 0.5 ? `M${f1(ax)} ${f1(ay)}L${f1(ex)} ${f1(ey)}` : `M${f1(ax)} ${f1(ay)}Q${f1(cx)} ${f1(cy)} ${f1(ex)} ${f1(ey)}`);
        if (n.arrow) {
          const px = -v[1] * 5, py = v[0] * 5;
          n.hd.setAttribute('d', `M${f1(bx)} ${f1(by)}L${f1(bx + v[0] * 10 + px)} ${f1(by + v[1] * 10 + py)}L${f1(bx + v[0] * 10 - px)} ${f1(by + v[1] * 10 - py)}Z`);
        }
        if (n.lb) { n.lb.setAttribute('transform', `translate(${f1((ax + bx) / 4 + cx / 2)} ${f1((ay + by) / 4 + cy / 2)})`); n.lb.style.opacity = 1; }
      },
    },
    path: {
      make(n) { n.p = el('path', { class: 'p' }, n.el); },
      still(n, s, fresh) {
        if (fresh || skel(n.d || '') !== skel(s.d)) { n.d = s.d; n.dA = n.dB = nums(s.d); n.sk = skel(s.d); n.p.setAttribute('d', s.d); }
        else { n.dA = n.dC || n.dB; n.dB = nums(s.d); n.d = s.d; }
      },
      draw(n, c, t) {
        n.el.setAttribute('transform', `translate(${f1(c.x)} ${f1(c.y)})` + (c.rot ? ` rotate(${f1(c.rot)})` : '') + (c.s !== 1 ? ` scale(${f1(c.s)})` : ''));
        n.el.style.opacity = f1(c.o);
        if (n.dA !== n.dB) {
          n.dC = n.dB.map((b, i) => f1(n.dA[i] + (b - n.dA[i]) * t));
          let i = 0;
          n.p.setAttribute('d', n.sk.replace(/#/g, () => { const v = n.dC[i++]; return (v < 0 ? '' : ' ') + v; }));
          if (t >= 1) { n.dA = n.dB; n.dC = null; }
        }
      },
    },
    icon: {
      make(n) { n.g = el('g', { class: 'ic' }, n.el); },
      still(n, s) { if (n.name !== s.name) { n.name = s.name; n.g.innerHTML = AF.icon(s.name); } },
      draw(n, c) {
        const s = c.s * (1 + n.pulse * 0.2);
        n.el.setAttribute('transform', `translate(${f1(c.x)} ${f1(c.y)})` + (c.rot ? ` rotate(${f1(c.rot)})` : '') + ` scale(${f1(s)})`);
        n.el.style.opacity = f1(c.o);
      },
    },
    ptr: {
      make(n) { n.hd = el('path', { class: 'hd' }, n.el); n.tx = el('text', { class: 'tx', 'text-anchor': 'middle', dy: '.35em' }, n.el); },
      still(n, s) {
        const dn = s.dir === 'down', nohead = s.stack > 0;
        n.hd.setAttribute('d', nohead ? '' : dn ? 'M0 0L-7 -10L7 -10Z' : 'M0 0L-7 10L7 10Z');
        n.tx.setAttribute('y', dn ? -20 : 20);
        n.tx.textContent = s.text;
      },
      draw(n, c) { n.el.setAttribute('transform', `translate(${f1(c.x)} ${f1(c.y)})`); n.el.style.opacity = f1(c.o); },
    },
    box: {
      make(n) { n.r = el('rect', { class: 'bd', rx: 10 }, n.el); n.tx = el('text', { class: 'tx', 'text-anchor': 'middle' }, n.el); },
      still(n, s) { n.tx.textContent = s.label || ''; n.below = s.below; if (s.rx != null) n.r.setAttribute('rx', s.rx); },
      draw(n, c) {
        at(n.r, { x: f1(-c.w / 2), y: f1(-c.h / 2), width: f1(Math.max(0, c.w)), height: f1(Math.max(0, c.h)) });
        n.tx.setAttribute('y', f1(n.below ? c.h / 2 + 15 : -c.h / 2 - 7));
        n.el.setAttribute('transform', `translate(${f1(c.x)} ${f1(c.y)})`);
        n.el.style.opacity = f1(c.o);
      },
    },
  };
  function at(e, a) { for (const k in a) e.setAttribute(k, a[k]); }
  function unit(x, y, fx, fy) { let d = Math.hypot(x, y); if (d < 0.01) { x = fx; y = fy; d = Math.hypot(x, y) || 1; } return [x / d, y / d]; }
  function opt(n, name, text, attrs, cls) {
    const has = text != null && text !== '';
    if (!has) { if (n[name]) n[name].style.display = 'none'; return; }
    if (!n[name]) n[name] = el('text', { class: cls, 'text-anchor': 'middle' }, n.body || n.el);
    n[name].style.display = '';
    n[name].textContent = text;
    at(n[name], attrs());
  }

  class Stage {
    constructor(host, o = {}) {
      this.host = host; this.o = o;
      this.svg = el('svg', { class: 'stage-svg', role: 'img', 'aria-label': o.label || '算法动画' });
      this.layers = AF.U.range(5, (i) => el('g', { class: 'L' + i }, this.svg));
      this.fxg = el('g', { class: 'fx' }, this.svg);
      host.appendChild(this.svg);
      this.nodes = new Map(); this.dying = new Set(); this.live = new Set(); this.raf = 0;
      this.size = { w: 400, h: 200 };
      this.tick = this.tick.bind(this);
    }
    /* 根据内容大小设置取景框；返回建议高度 */
    fit(w, h, hostW, o = {}) {
      const pad = this.o.pad ?? 26, maxS = this.o.maxScale ?? 1.28;
      const W = w + pad * 2, H = h + pad * 2;
      const minH = o.minH ?? 240, maxH = o.maxH ?? 520;
      let s = Math.min(maxS, hostW / W);
      if (H * s > maxH) s = maxH / H;
      const hostH = Math.max(minH, Math.min(maxH, H * s));
      const vw = hostW / s, vh = hostH / s;
      at(this.svg, { viewBox: `${f1((w - vw) / 2)} ${f1((h - vh) / 2)} ${f1(vw)} ${f1(vh)}`, width: hostW, height: hostH });
      this.size = { w, h, vw, vh, s };
      return hostH;
    }
    clear() { for (const n of this.nodes.values()) n.el.remove(); for (const n of this.dying) n.el.remove(); this.nodes.clear(); this.dying.clear(); this.live.clear(); this.fxg.innerHTML = ''; }

    show(frame, dur = 480) {
      const now = performance.now(), seen = new Set();
      for (const s of frame.shapes) {
        if (seen.has(s.k)) continue;
        seen.add(s.k);
        let n = this.nodes.get(s.k), fresh = false;
        if (n && n.t !== s.t) { this.leave(n, 0, now); n = null; }
        if (!n) { n = this.make(s, dur); fresh = true; }
        this.aim(n, s, dur, now, fresh);
      }
      for (const [k, n] of [...this.nodes]) if (!seen.has(k)) this.leave(n, dur, now);
      if (dur <= 0) this.tick(now + 1); else this.kick();
    }
    make(s, dur) {
      const z = s.z ?? LAYER[s.t];
      const n = { t: s.t, k: s.k, el: el('g', {}, this.layers[z]), cur: {}, pulse: 0, text: s.text };
      T[s.t].make(n);
      for (const a of NUM[s.t]) n.cur[a] = s[a] ?? DEF[a] ?? 0;
      n.enter = true;
      const src = s.fk && this.nodes.get(s.fk);
      if (dur > 0) {
        if (src && src.cur.x != null) { n.cur.x = src.cur.x; n.cur.y = src.cur.y - (src.t === 'bar' ? src.cur.h / 2 : 0); n.cur.s = 0.9; n.flew = true; }
        else if (s.t === 'link') { n.cur.x2 = s.x1; n.cur.y2 = s.y1; }
        else if (s.t === 'bar') n.cur.h = 0;
        else if (s.en === 'drop') { n.cur.y = s.y - 80; n.cur.o = 0; }
        else if (s.en === 'left') { n.cur.x = s.x - 70; n.cur.o = 0; }
        else if (s.en === 'right') { n.cur.x = s.x + 70; n.cur.o = 0; }
        else if (s.en === 'fade' || s.t === 'path' || s.t === 'box') n.cur.o = 0;
        else if (s.t === 'text') { n.cur.o = 0; n.cur.y = s.y + 7; }
        else if (s.t === 'ptr') { n.cur.o = 0; n.cur.y = s.y + (s.dir === 'down' ? -12 : 12); }
        else { n.cur.s = 0.2; n.cur.o = 0; }
      }
      this.nodes.set(s.k, n);
      return n;
    }
    aim(n, s, dur, now, fresh) {
      n.el.setAttribute('class', s.t + (s.c ? ' ' + s.c : ''));
      T[s.t].still(n, s, fresh);
      n.from = { ...n.cur }; n.to = {};
      let moved = fresh;
      for (const a of NUM[s.t]) { n.to[a] = s[a] ?? DEF[a] ?? 0; if (n.to[a] !== n.from[a]) moved = true; }
      n.arc = !fresh && s.arc && Math.abs(n.to.x - n.from.x) > 1 ? s.arc : n.flew && fresh ? 26 : 0;
      n.flew = false;
      n.bump = !fresh && s.text !== n.text && s.text !== ''; n.text = s.text;
      n.ex = s.ex; n.pop = fresh;
      if (moved || n.bump || n.dA !== n.dB || n.pulse) { n.t0 = now; n.dur = dur; this.live.add(n); }
    }
    leave(n, dur, now) {
      this.nodes.delete(n.k); this.live.delete(n);
      if (dur <= 0) { n.el.remove(); return; }
      n.from = { ...n.cur }; n.to = { ...n.cur, o: 0 };
      if (n.ex === 'up') n.to.y -= 80; else if (n.ex === 'left') n.to.x -= 80; else if (n.ex === 'down') n.to.y += 50;
      else if (n.t === 'cell' || n.t === 'icon') n.to.s = 0.5;
      n.arc = 0; n.bump = false; n.pop = false; n.t0 = now; n.dur = dur * 0.7; n.dead = true;
      this.dying.add(n); this.live.add(n);
    }
    kick() { if (!this.raf) this.raf = requestAnimationFrame(this.tick); }
    tick(now) {
      this.raf = 0;
      for (const n of this.live) {
        const p = n.dur > 0 ? AF.U.clamp((now - n.t0) / n.dur, 0, 1) : 1, e = cubic(p), b = back(p);
        for (const a in n.to) n.cur[a] = n.from[a] + (n.to[a] - n.from[a]) * (a === 's' && n.pop ? b : a === 'o' ? Math.min(1, p * 1.6) : e);
        const y = n.cur.y;
        if (n.arc) n.cur.y -= n.arc * 4 * e * (1 - e);
        n.pulse = n.bump ? Math.sin(Math.PI * p) : 0;
        T[n.t].draw(n, n.cur, e);
        if (n.arc) n.cur.y = y;
        if (p >= 1) { this.live.delete(n); n.pulse = 0; if (n.dead) { n.el.remove(); this.dying.delete(n); } }
      }
      if (this.live.size) this.kick();
    }
    /* 完成时撒一把彩纸 */
    confetti() {
      if (AF.calm && AF.calm()) return;
      const { w, h } = this.size, cs = ['hl-y', 'hl-g', 'hl-b', 'hl-r', 'hl-p'];
      const bits = AF.U.range(34, (i) => {
        const e = el('rect', { class: cs[i % 5], width: 7, height: 11, rx: 1.5 }, this.fxg);
        return { e, x: w / 2 + (Math.random() - 0.5) * w * 0.5, y: h * 0.28, vx: (Math.random() - 0.5) * 7, vy: -5 - Math.random() * 6, r: Math.random() * 360, vr: (Math.random() - 0.5) * 24 };
      });
      let t = 0, last = performance.now();
      const go = (now) => {
        const k = Math.min(3, (now - last) / 16.7); last = now; t += k;
        for (const b of bits) { b.vy += 0.34 * k; b.x += b.vx * k; b.y += b.vy * k; b.r += b.vr * k; b.e.setAttribute('transform', `translate(${f1(b.x)} ${f1(b.y)}) rotate(${f1(b.r)})`); b.e.style.opacity = f1(Math.max(0, 1 - t / 74)); }
        if (t < 74 && this.svg.isConnected) requestAnimationFrame(go); else bits.forEach((b) => b.e.remove());
      };
      requestAnimationFrame(go);
    }
    destroy() { cancelAnimationFrame(this.raf); this.raf = 0; this.live.clear(); this.svg.remove(); }
  }
  AF.Stage = Stage;
})();

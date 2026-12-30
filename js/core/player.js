/* 手翻书播放器：舞台 + 解说 + 书口进度条 + 控制键 + 代码联动 + 换数据 + 猜一步 */
(function () {
  'use strict';
  const AF = window.AF, U = AF.U;
  const calmQ = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  AF.calm = () => calmQ.matches;
  const h = (AF.h = (tag, attrs, ...kids) => {
    const e = document.createElement(tag);
    for (const k in attrs || {}) {
      const v = k.startsWith('aria-') && typeof attrs[k] === 'boolean' ? String(attrs[k]) : attrs[k];
      if (v == null || v === false) continue;
      if (k === 'html') e.innerHTML = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v);
    }
    kids.flat().forEach((c) => c != null && e.append(c));
    return e;
  });
  const svg = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  AF.ui = {
    first: svg('<path d="M6 5v14M19 5L9 12l10 7z"/>'), prev: svg('<path d="M15 5l-8 7 8 7"/>'), next: svg('<path d="M9 5l8 7-8 7"/>'),
    play: svg('<path d="M7 4l13 8-13 8z" fill="currentColor"/>'), pause: svg('<path d="M8 5v14M16 5v14" stroke-width="4"/>'), again: svg('<path d="M4 12a8 8 0 1 0 2.600-5.900M4 4v5h5"/>'),
    sound: svg('<path d="M4 9.500v5h4l5 4v-13l-5 4zM16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11"/>'), mute: svg('<path d="M4 9.500v5h4l5 4v-13l-5 4zM17 9.500l5 5M22 9.500l-5 5"/>'),
    dice: svg('<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8.500 8.500h.01M15.500 8.500h.01M12 12h.01M8.500 15.500h.01M15.500 15.500h.01" stroke-width="3"/>'),
    copy: svg('<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/>'), menu: svg('<path d="M4 7h16M4 12h16M4 17h16"/>'), find: svg('<circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/>'),
    sun: svg('<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600L7 7M17 17l1.400 1.400M5.600 18.400L7 17M17 7l1.400-1.400"/>'), moon: svg('<path d="M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z"/>'),
    out: svg('<path d="M9 6H5v13h13v-4M13 4h7v7M20 4l-9 9"/>'),
  };

  const KIND = { ok: ['--green', 20], swap: ['--red', 17], key: ['--purple', 18], new: ['--blue', 14], bad: ['--amber', 14], cmp: ['--ink-3', 10], step: ['--ink-3', 10] };

  class Player {
    /* o.mini: 只要舞台，自动循环播放（首页用） */
    constructor(host, demo, o = {}) {
      this.host = host; this.demo = demo; this.o = o; this.i = 0; this.playing = false; this.speed = AF.store.get('speed', 1);
      this.guess = { on: false, hit: 0, all: 0, miss: 0 };
      this.build();
      this.input = AF.defaults(demo);
      this.load(this.input);
      this.ro = new ResizeObserver(() => this.resize());
      this.ro.observe(this.stageEl);
      if (!o.mini) AF.player = this; // 给控制台调试和 scripts/shots.mjs 用
    }
    build() {
      const d = this.demo, o = this.o, ui = AF.ui;
      this.stageEl = h('div', { class: 'stage' });
      this.pageNo = h('span', { class: 'pg', 'aria-hidden': 'true' });
      this.say = h('p', { class: 'say' });
      this.cap = h('div', { class: 'cap', 'aria-live': o.mini ? 'off' : 'polite' }, this.say, this.pageNo);
      this.now = h('div', { class: 'now', 'aria-hidden': 'true' }); // 窄屏上代码在下方看不见，这里显示正在执行的那一行
      this.sheet = h('div', { class: 'sheet' }, this.stageEl, this.cap, h('i', { class: 'curl' }));
      this.stage = new AF.Stage(this.stageEl, { label: (o.title || '') + ' 动画', pad: o.pad, maxScale: o.maxScale });
      if (o.mini) { this.host.append(h('div', { class: 'book mini' }, this.sheet)); return; }

      this.cv = h('canvas', {});
      this.range = h('input', { type: 'range', min: 0, value: 0, step: 1, 'aria-label': '翻到第几页', id: 'pageRange' });
      this.tip = h('div', { class: 'tip', hidden: true });
      this.edge = h('div', { class: 'edge' }, this.cv, this.range, this.tip);
      const btn = (cls, label, icon, fn) => h('button', { type: 'button', class: 'cbtn ' + cls, 'aria-label': label, title: label, html: icon, onclick: fn });
      this.bPlay = btn('play', '播放（空格）', ui.play, () => this.toggle());
      this.bSound = btn('', '声音', AF.sound.on ? ui.sound : ui.mute, () => { AF.sound.on = !AF.sound.on; this.bSound.innerHTML = AF.sound.on ? ui.sound : ui.mute; this.bSound.setAttribute('aria-pressed', AF.sound.on); AF.sound.play('ok'); });
      this.bSpeed = h('select', { class: 'speed', 'aria-label': '播放速度', id: 'speedSel', onchange: (e) => { this.speed = +e.target.value; AF.store.set('speed', this.speed); } },
        [[0.5, '0.5×'], [1, '1×'], [1.5, '1.5×'], [2.5, '2.5×'], [5, '5×']].map(([v, t]) => h('option', { value: v, selected: v === this.speed }, t)));
      this.bGuess = h('button', { type: 'button', class: 'gbtn', 'aria-pressed': 'false', title: '先猜下一页会停在哪行代码，再翻页', onclick: () => this.setGuess(!this.guess.on) }, '猜一步');
      this.ctl = h('div', { class: 'ctl' },
        btn('first', '回到第一页（Home）', ui.first, () => { this.pause(); this.go(0); }),
        btn('', '上一页（←）', ui.prev, () => { this.pause(); this.go(this.i - 1); }), this.bPlay,
        btn('', '下一页（→）', ui.next, () => { this.pause(); this.next(true); }),
        h('span', { class: 'grow' }), this.bGuess, this.bSpeed, this.bSound);
      this.inp = this.buildInputs();
      this.book = h('div', { class: 'book' }, this.sheet, this.now, this.edge, this.ctl, this.inp);

      /* 代码面板 */
      this.codeEl = h('div', { class: 'code', role: 'region', 'aria-label': 'Java 代码', tabindex: 0 });
      this.varsEl = h('div', { class: 'vars', 'aria-label': '变量' });
      const copy = h('button', { type: 'button', class: 'copy', title: '复制代码', 'aria-label': '复制代码', html: ui.copy + '<span>复制</span>', onclick: async () => {
        try { await navigator.clipboard.writeText(d.parsed.text); } catch (e) { const t = h('textarea', {}); t.value = d.parsed.text; document.body.append(t); t.select(); document.execCommand('copy'); t.remove(); }
        copy.lastChild.textContent = '已复制'; setTimeout(() => (copy.lastChild.textContent = '复制'), 1400);
      } });
      this.codeHead = h('div', { class: 'code-head' }, h('b', {}, 'Java'), h('span', { class: 'hint' }), copy);
      const lines = AF.java.html(d.parsed.text).split('\n');
      this.lines = lines.map((x, i) => {
        const ln = h('div', { class: 'ln', 'data-i': i }, h('span', { class: 'no', 'aria-hidden': 'true' }, i + 1), h('code', { html: x || ' ' }));
        ln.addEventListener('click', () => this.answer(i));
        ln.addEventListener('keydown', (e) => { if (e.key === 'Enter' && this.guess.on) { e.preventDefault(); this.answer(i); } });
        return ln;
      });
      this.codeEl.append(...this.lines);
      this.codebox = h('div', { class: 'codebox' }, this.codeHead, this.codeEl, this.varsEl);
      this.host.append(h('div', { class: 'work' }, this.book, this.codebox));

      this.range.addEventListener('input', () => { this.pause(); this.go(+this.range.value, 220); });
      this.edge.addEventListener('pointermove', (e) => this.peek(e));
      this.edge.addEventListener('pointerleave', () => (this.tip.hidden = true));
      this.onKey = (e) => {
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
        const t = e.target;
        if (t.closest && t.closest('input:not([type=range]),textarea,select,dialog')) return;
        if (e.key === ' ' && !(t.closest && t.closest('button,a,summary'))) { e.preventDefault(); this.toggle(); }
        else if (e.key === 'ArrowRight') { e.preventDefault(); this.pause(); this.next(true); }
        else if (e.key === 'ArrowLeft') { e.preventDefault(); this.pause(); this.go(this.i - 1); }
        else if (e.key === 'Home') { e.preventDefault(); this.pause(); this.go(0); }
        else if (e.key === 'End') { e.preventDefault(); this.pause(); this.go(this.rec.frames.length - 1); }
      };
      document.addEventListener('keydown', this.onKey);
    }
    buildInputs() {
      const d = this.demo;
      if (!d.inputs.length && !(d.presets || []).length) return null;
      this.err = h('p', { class: 'err', role: 'alert' });
      this.fields = {};
      const row = d.inputs.map((f, j) => {
        const inp = h('input', { type: 'text', id: 'in-' + f.key, value: U.show(f.type, f.def), title: '改成自己的数据，按回车', spellcheck: 'false', autocomplete: 'off', inputmode: f.type === 'int' ? 'numeric' : null, size: f.type === 'int' ? 5 : 16 });
        this.fields[f.key] = inp;
        return h('label', { class: f.type === 'int' ? 'short' : inp.value.length > 22 ? 'wide' : '', for: 'in-' + f.key }, h('span', {}, f.label || f.key), inp);
      });
      const go = h('button', { type: 'submit', class: 'run' }, '换成这组数据');
      const form = h('form', { class: 'inp', onsubmit: (e) => { e.preventDefault(); this.applyForm(); } }, row, d.inputs.length ? go : null);
      if (d.gen) form.append(h('button', { type: 'button', class: 'rand', title: '随机一组数据', html: AF.ui.dice + '<span>随机</span>', onclick: () => this.fill(d.gen()) }));
      if ((d.presets || []).length) form.append(h('div', { class: 'presets' }, d.presets.map(([name, v]) => h('button', { type: 'button', onclick: () => this.fill(v) }, name))));
      form.append(this.err);
      return form;
    }
    fill(v) {
      const all = { ...AF.defaults(this.demo), ...v };
      for (const f of this.demo.inputs) this.fields[f.key].value = U.show(f.type, all[f.key]);
      this.err.textContent = ''; this.input = all; this.load(all, true);
    }
    applyForm() {
      try {
        const v = {};
        for (const f of this.demo.inputs) {
          const x = U.parse(f.type, this.fields[f.key].value);
          const bad = check(f, x);
          if (bad) throw new Error((f.label || f.key) + '：' + bad);
          v[f.key] = x;
        }
        const e = this.demo.check && this.demo.check(v);
        if (e) throw new Error(e);
        this.err.textContent = ''; this.input = v; this.load(v, true);
      } catch (e) { this.err.textContent = e.message; }
    }
    load(input, play) {
      let rec;
      try { rec = AF.record(this.demo, input); } catch (e) { if (this.err) { this.err.textContent = e.message; return; } throw e; }
      this.rec = rec; this.i = 0; this.pause(); this.stage.clear();
      if (this.range) this.range.max = rec.frames.length - 1;
      this.resize(true);
      this.go(0, 0);
      if (play) this.play();
    }
    resize(force) {
      const w = this.stageEl.clientWidth;
      if (!w || (!force && w === this._w)) return;
      this._w = w;
      const vh = window.innerHeight || 800, top = this.stageEl.getBoundingClientRect().top + (window.scrollY || 0); // 尽量让播放按钮留在第一屏
      this.stage.fit(this.rec.w, this.rec.h, w, this.o.mini ? { minH: this.o.minH || 260, maxH: this.o.maxH || 330 } : { minH: Math.min(260, w * 0.7), maxH: U.clamp(vh - top - 250, 300, 560) });
      this.drawEdge();
    }
    go(i, dur) {
      const F = this.rec.frames;
      i = U.clamp(i, 0, F.length - 1);
      const back = i < this.i, f = F[i], jump = Math.abs(i - this.i) > 1, same = i === this.i;
      this.i = i;
      const d = AF.calm() ? 0 : dur != null ? dur : this.playing ? Math.min(560, this.wait(f) * 0.55) : jump ? 260 : 420;
      this.stage.show(f, d);
      this.say.innerHTML = U.inline(f.msg);
      this.pageNo.textContent = `${i + 1} / ${F.length}`;
      if (!same && !this.o.mini && d > 0) { this.sheet.classList.remove('flip', 'flop'); void this.sheet.offsetWidth; this.sheet.classList.add(back ? 'flop' : 'flip'); }
      if (this.o.mini) return;
      this.range.value = i;
      this.range.setAttribute('aria-valuetext', `第 ${i + 1} 页，共 ${F.length} 页`);
      this.lightCode(f.tag);
      this.showVars(f.vars, i > 0 ? F[i - 1].vars : {});
      this.drawEdge();
      const last = i === F.length - 1;
      this.bPlay.innerHTML = this.playing ? AF.ui.pause : last ? AF.ui.again : AF.ui.play;
      if (!same && !back) { AF.sound.play(f.k); if (last && f.k === 'ok' && d > 0) this.stage.confetti(); }
      if (this.guess.on) this.ask();
    }
    wait(f) { return U.clamp(650 + U.plain(f.msg).length * 46, 950, 3800) / this.speed; }
    next(manual) {
      if (this.guess.on && manual) { this.codebox.classList.remove('nudge'); void this.codebox.offsetWidth; this.codebox.classList.add('nudge'); return; }
      if (this.i < this.rec.frames.length - 1) this.go(this.i + 1); else this.pause();
    }
    play() {
      if (this.guess.on) this.setGuess(false);
      if (this.i >= this.rec.frames.length - 1) this.go(0, 200);
      this.playing = true;
      if (this.bPlay) { this.bPlay.innerHTML = AF.ui.pause; this.bPlay.setAttribute('aria-label', '暂停（空格）'); }
      this.arm();
    }
    arm() {
      clearTimeout(this.timer);
      if (!this.playing) return;
      this.timer = setTimeout(() => {
        if (!this.playing) return;
        if (document.hidden) return this.arm();
        if (this.i >= this.rec.frames.length - 1) { this.pause(); if (this.o.onEnd) this.o.onEnd(); return; }
        this.go(this.i + 1); this.arm();
      }, this.wait(this.rec.frames[this.i]));
    }
    pause() {
      this.playing = false; clearTimeout(this.timer);
      if (this.bPlay && this.rec) { this.bPlay.innerHTML = this.i >= this.rec.frames.length - 1 && this.i > 0 ? AF.ui.again : AF.ui.play; this.bPlay.setAttribute('aria-label', '播放（空格）'); }
    }
    toggle() { this.playing ? this.pause() : this.play(); }

    lightCode(tags) {
      const on = new Set(); tags.forEach((t) => (this.demo.parsed.tags[t] || []).forEach((i) => on.add(i)));
      let first = null;
      this.lines.forEach((l, i) => { const v = on.has(i); l.classList.toggle('on', v && !this.guess.on); l.classList.remove('yes', 'nope', 'was'); if (v) { first = first ?? l; if (this.guess.on) l.classList.add('was'); } });
      const lit = this.guess.on ? [] : [...on].sort((a, b) => a - b);
      this.now.innerHTML = lit.length ? `<b>${lit[0] + 1}</b><code>${this.lines[lit[0]].querySelector('code').innerHTML.replace(/^\s+/, '')}</code>${lit.length > 1 ? `<span>等 ${lit.length} 行</span>` : ''}` : '';
      if (first) {
        const c = this.codeEl, top = first.offsetTop - c.offsetTop, view = c.clientHeight;
        if (top < c.scrollTop + 30 || top > c.scrollTop + view - 60) c.scrollTo({ top: Math.max(0, top - view * 0.4), behavior: AF.calm() ? 'auto' : 'smooth' });
      }
    }
    showVars(v, prev) {
      this.varsEl.replaceChildren(...Object.keys(v).map((k) => h('span', { class: 'var' + (prev[k] !== undefined && prev[k] !== v[k] ? ' chg' : '') }, h('b', {}, k), h('span', {}, v[k]))));
      this.varsEl.hidden = !Object.keys(v).length;
    }
    /* 书口：每一页一条细线，关键的页是彩色标签 */
    drawEdge() {
      if (!this.cv || !this.rec) return;
      const cv = this.cv, W = cv.clientWidth, H = 34, r = window.devicePixelRatio || 1, F = this.rec.frames, n = F.length;
      if (!W) return;
      cv.width = W * r; cv.height = H * r;
      const g = cv.getContext('2d'), cs = getComputedStyle(this.edge), col = (v) => cs.getPropertyValue(v).trim();
      g.scale(r, r); g.clearRect(0, 0, W, H);
      const st = W / n, lw = Math.min(3, Math.max(0.8, st * 0.42));
      F.forEach((f, i) => {
        const [c, hh] = KIND[f.k] || KIND.step;
        g.globalAlpha = i <= this.i ? 1 : c === '--ink-3' ? 0.38 : 0.55;
        g.fillStyle = col(c);
        const x = (i + 0.5) * st;
        g.fillRect(x - lw / 2, H - hh - 2, lw, hh);
      });
      g.globalAlpha = 1; g.fillStyle = col('--red');
      const x = (this.i + 0.5) * st;
      g.fillRect(x - 1.6, 2, 3.2, H - 4); g.beginPath(); g.arc(x, 5, 4.6, 0, 7); g.fill();
    }
    peek(e) {
      const b = this.edge.getBoundingClientRect(), F = this.rec.frames, i = U.clamp(Math.floor(((e.clientX - b.left) / b.width) * F.length), 0, F.length - 1);
      const m = U.plain(F[i].msg);
      this.tip.hidden = false; this.tip.textContent = `第 ${i + 1} 页　${m.length > 30 ? m.slice(0, 30) + '…' : m}`;
      const w = this.tip.offsetWidth; this.tip.style.left = U.clamp(e.clientX - b.left - w / 2, 0, b.width - w) + 'px';
    }

    /* 猜一步：先点出下一页会执行的代码行 */
    setGuess(on) {
      this.pause(); this.guess = { on, hit: 0, all: 0, miss: 0 };
      this.bGuess.setAttribute('aria-pressed', on); this.host.classList.toggle('guessing', on);
      this.lines.forEach((l) => (on ? l.setAttribute('tabindex', '0') : l.removeAttribute('tabindex')));
      this.go(this.i, 0);
      if (!on) this.codeHead.querySelector('.hint').textContent = '';
    }
    ask() {
      const n = this.rec.frames[this.i + 1], hint = this.codeHead.querySelector('.hint'), g = this.guess;
      g.miss = 0;
      if (!n) { hint.textContent = `猜完了：第一次就猜中 ${g.hit} / ${g.all}`; return; }
      hint.textContent = (n.tag.some((t) => this.demo.parsed.tags[t]) ? '下一页停在哪一行？点出来' : '下一页是小结，点一下代码继续') + (g.all ? `　猜中 ${g.hit}/${g.all}` : '');
    }
    answer(i) {
      if (!this.guess.on) return;
      const n = this.rec.frames[this.i + 1]; if (!n) return;
      const ok = n.tag.flatMap((t) => this.demo.parsed.tags[t] || []), g = this.guess;
      if (!ok.length) { this.go(this.i + 1); return; }
      if (ok.includes(i)) {
        if (g.miss === 0) g.hit++;
        g.all++; AF.sound.play('ok'); this.lines[i].classList.add('yes');
        clearTimeout(this.gt); this.gt = setTimeout(() => this.go(this.i + 1), 260);
      } else {
        g.miss++; AF.sound.play('bad'); this.lines[i].classList.add('nope');
        if (g.miss >= 2) ok.forEach((j) => this.lines[j].classList.add('yes'));
      }
    }
    destroy() { this.pause(); clearTimeout(this.gt); this.ro.disconnect(); this.stage.destroy(); if (this.onKey) document.removeEventListener('keydown', this.onKey); }
  }

  /* 通用校验：min/max 是长度或大小，lo/hi 是元素范围 */
  function check(f, x) {
    if (f.type === 'int') { if (f.min != null && x < f.min) return '不能小于 ' + f.min; if (f.max != null && x > f.max) return '不能大于 ' + f.max; return ''; }
    if (x.length != null) {
      if (f.min != null && x.length < f.min) return '至少要 ' + f.min + ' 个';
      if (f.max != null && x.length > f.max) return '最多 ' + f.max + ' 个，再多画面就放不下了';
      if (Array.isArray(x)) {
        if (f.lo != null && x.some((v) => v != null && v < f.lo)) return '每个数不能小于 ' + f.lo;
        if (f.hi != null && x.some((v) => v != null && v > f.hi)) return '每个数不能大于 ' + f.hi;
        if (f.sorted && x.some((v, i) => i && v < x[i - 1])) return '需要从小到大排好序';
        if (f.uniq && new Set(x).size !== x.length) return '不能有重复的数';
      }
    }
    if (f.re && !f.re.test(x)) return f.reMsg || '格式不对';
    return f.check ? f.check(x) || '' : '';
  }
  AF.checkInput = check;
  AF.Player = Player;

  /* localStorage 小封装（隐私模式下不报错） */
  AF.store = {
    get(k, d) { try { const v = localStorage.getItem('af.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('af.' + k, JSON.stringify(v)); } catch (e) { /* 存不了就算了 */ } },
  };
})();

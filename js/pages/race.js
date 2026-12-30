/* 排序赛跑：十种排序同时跑同一组数据。比较一次算一步，写一次也算一步，所有跑道速度相同 */
(function () {
  'use strict';
  const AF = window.AF, U = AF.U, h = AF.h;
  const K = 99;

  /* 每个生成器每走一步 yield 一次：[类型, 下标…]，c 是比较，w 是写入 */
  function* swap(a, i, j) { const t = a[i]; a[i] = a[j]; yield ['w', i, j]; a[j] = t; yield ['w', i, j]; }
  const RUN = {
    * bubble(a) { for (let n = a.length, i = 0; i < n - 1; i++) { let sw = false; for (let j = 0; j < n - 1 - i; j++) { yield ['c', j, j + 1]; if (a[j] > a[j + 1]) { yield* swap(a, j, j + 1); sw = true; } } if (!sw) break; } },
    * selection(a) { for (let n = a.length, i = 0; i < n - 1; i++) { let m = i; for (let j = i + 1; j < n; j++) { yield ['c', m, j]; if (a[j] < a[m]) m = j; } if (m !== i) yield* swap(a, i, m); } },
    * insertion(a) { yield* gapped(a, 1); },
    * shell(a) { for (let g = a.length >> 1; g > 0; g >>= 1) yield* gapped(a, g); },
    * quick(a, lo = 0, hi = a.length - 1) {
      if (lo >= hi) return;
      const r = U.rnd(lo, hi); if (r !== hi) yield* swap(a, r, hi);
      const p = a[hi]; let i = lo;
      for (let j = lo; j < hi; j++) { yield ['c', j, hi]; if (a[j] < p) { if (i !== j) yield* swap(a, i, j); i++; } }
      if (i !== hi) yield* swap(a, i, hi);
      yield* RUN.quick(a, lo, i - 1); yield* RUN.quick(a, i + 1, hi);
    },
    * mergesort(a, lo = 0, hi = a.length - 1) {
      if (lo >= hi) return;
      const m = (lo + hi) >> 1; yield* RUN.mergesort(a, lo, m); yield* RUN.mergesort(a, m + 1, hi);
      const t = []; let i = lo, j = m + 1;
      while (i <= m && j <= hi) { yield ['c', i, j]; t.push(a[i] <= a[j] ? a[i++] : a[j++]); yield ['w', i, j]; }
      while (i <= m) { t.push(a[i]); yield ['w', i++]; }
      while (j <= hi) { t.push(a[j]); yield ['w', j++]; }
      for (let k = lo; k <= hi; k++) { a[k] = t[k - lo]; yield ['w', k]; }
    },
    * heapsort(a) {
      const down = function* (i, n) { for (let c; (c = 2 * i + 1) < n; i = c) { if (c + 1 < n) { yield ['c', c, c + 1]; if (a[c + 1] > a[c]) c++; } yield ['c', i, c]; if (a[i] >= a[c]) return; yield* swap(a, i, c); } };
      const n = a.length; for (let i = (n >> 1) - 1; i >= 0; i--) yield* down(i, n);
      for (let e = n - 1; e > 0; e--) { yield* swap(a, 0, e); yield* down(0, e); }
    },
    * counting(a) {
      const cnt = new Array(K + 1).fill(0), src = a.slice();
      for (let i = 0; i < a.length; i++) { cnt[a[i]]++; yield ['w', i]; }
      for (let v = 1; v <= K; v++) { cnt[v] += cnt[v - 1]; yield ['w']; }
      for (let i = src.length - 1; i >= 0; i--) { const p = --cnt[src[i]]; a[p] = src[i]; yield ['w', p]; }
    },
    * bucket(a) {
      const b = U.range(5, () => []); for (let i = 0; i < a.length; i++) { b[Math.floor((a[i] * 5) / (K + 1))].push(a[i]); yield ['w', i]; }
      let p = 0; for (const s of b) { for (const v of s) { a[p++] = v; yield ['w', p - 1]; } yield* gapped(a, 1, p - s.length, p); }
    },
    * radix(a) {
      for (let x = 1; x <= K; x *= 10) { const q = U.range(10, () => []); for (let i = 0; i < a.length; i++) { q[Math.floor(a[i] / x) % 10].push(a[i]); yield ['w', i]; } let p = 0; for (const s of q) for (const v of s) { a[p] = v; yield ['w', p++]; } }
    },
  };
  function* gapped(a, g, lo = 0, hi = a.length) {
    for (let i = lo + g; i < hi; i++) { const key = a[i]; let j = i; while (j - g >= lo) { yield ['c', j - g, i]; if (a[j - g] <= key) break; a[j] = a[j - g]; yield ['w', j]; j -= g; } if (j !== i) { a[j] = key; yield ['w', j]; } }
  }

  const DATA = {
    random: ['随机', (n) => U.ints(n, 1, K)],
    nearly: ['几乎有序', (n) => { const a = U.range(n, (i) => 1 + Math.round((i * (K - 1)) / Math.max(1, n - 1))); for (let t = 0; t < Math.max(1, n / 12); t++) { const i = U.rnd(0, n - 2), j = Math.min(n - 1, i + U.rnd(1, 3)); [a[i], a[j]] = [a[j], a[i]]; } return a; }],
    reversed: ['完全倒序', (n) => U.range(n, (i) => K - Math.round((i * (K - 1)) / Math.max(1, n - 1)))],
    few: ['大量重复', (n) => { const v = [18, 40, 63, 90]; return U.range(n, () => U.pick(v)); }],
  };
  /* 为什么是这个名次：* 是通用的解释，其他是换了数据之后不一样的地方 */
  const WHY = {
    bubble: { '*': '一次只能挪一格，远处的小数要一路换过来', nearly: '有一趟没有交换就提前结束', reversed: '每一对都要交换，最坏情况' },
    selection: { '*': '不管什么数据，比较次数都一样多，但写入很少' },
    insertion: { '*': '平均要越过一半排好的数', nearly: '每个数只挪一两步，接近 O(n)', reversed: '每个数都要挪到最前面，最坏情况', few: '相等的不用越过，比随机时少挪一些' },
    shell: { '*': '先大步挪，最后小步时已经差不多有序', nearly: '几乎不用挪，但每一种步长都要检查一遍', reversed: '大步长很快就把小数送到前面' },
    quick: { '*': '每次大致切成两半，只在原地交换', nearly: '基准是随机选的，有序数据也不会退化', reversed: '基准是随机选的，倒序数据也不会退化', few: '相等的全分到一边，切得很不均匀。换成三路分区就好了' },
    mergesort: { '*': '每一层都要把全部数据抄出去再抄回来，写入多' },
    heapsort: { '*': '每次把末尾的小数换到堆顶，又要一路沉下去' },
    counting: { '*': `不比较。数一遍、累加 ${K} 个格子、放一遍`, small: `不比较，但累加 ${K} 个格子的步数固定，数很少的时候不划算` },
    bucket: { '*': '先分到 5 个桶，每个桶里数很少，插入排序就快', few: '同一个桶里几乎都是一样的数，不用再排', nearly: '桶里本来就差不多有序', reversed: '桶里还是倒序的，插入排序要多挪很多次' },
    radix: { '*': '不比较。每一位分一次、收一次，和数据的顺序无关' },
  };
  AF.race = { RUN, DATA }; // 给检查脚本用
  const IDS = ['bubble', 'selection', 'insertion', 'shell', 'quick', 'mergesort', 'heapsort', 'counting', 'bucket', 'radix'];

  AF.pages.race = function (main) {
    document.title = '排序赛跑 - 算法手翻书';
    const o = Object.assign({ n: 48, speed: 5, kind: 'random' }, AF.store.get('race', {}));
    let lanes = [], raf = 0, last = 0, carry = 0, rank = 0, going = false, place = 0, prevAt = -1;
    const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
    let C = {};
    const colors = () => { C = { bar: css('--hb'), cmp: css('--hy'), wr: css('--hr'), ok: css('--hg'), ink: css('--ink') }; };

    const paint = (l) => {
      const c = l.cv, r = window.devicePixelRatio || 1, W = c.clientWidth, H = c.clientHeight; if (!W) return;
      if (c.width !== Math.round(W * r) || c.height !== Math.round(H * r)) { c.width = Math.round(W * r); c.height = Math.round(H * r); }
      const g = c.getContext('2d'), n = l.a.length, w = W / n; g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, W, H);
      for (let i = 0; i < n; i++) {
        const on = l.op && l.op.indexOf(i, 1) > 0, bh = 4 + (l.a[i] / K) * (H - 6);
        g.fillStyle = l.end ? C.ok : on ? (l.op[0] === 'c' ? C.cmp : C.wr) : C.bar;
        g.fillRect(i * w, H - bh, Math.max(1, w - (w > 4 ? 1 : 0)), bh);
        if (on && !l.end) { g.fillStyle = C.ink; g.fillRect(i * w, H - bh - 2, Math.max(1, w - (w > 4 ? 1 : 0)), 2); }
      }
    };
    const label = (l) => { l.num.textContent = `比较 ${l.c}，写入 ${l.w}`; };
    const grid = h('div', { class: 'lanes' }), board = h('div', { class: 'board' });

    const reset = () => {
      stop(); rank = place = 0; prevAt = -1; carry = 0; const data = DATA[o.kind][1](o.n);
      lanes = IDS.map((id) => {
        const e = AF.byId[id], a = data.slice(), l = { id, a, it: RUN[id](a), c: 0, w: 0, steps: 0, op: null, end: false };
        l.cv = h('canvas', { role: 'img', 'aria-label': e.title + '的进度' }); l.num = h('p', {}); l.no = h('span', { class: 'rank' });
        l.el = h('div', { class: 'lane' }, h('header', {}, h('b', {}, h('a', { href: AF.url(id) }, e.title)), l.no), l.cv, l.num); label(l);
        return l;
      });
      grid.replaceChildren(...lanes.map((l) => l.el)); board.replaceChildren(); colors(); lanes.forEach(paint); label2();
    };
    const step = (l) => {
      const x = l.it.next();
      if (x.done) { l.end = true; l.op = null; rank++; if (l.steps !== prevAt) { place = rank; prevAt = l.steps; } l.place = place; l.no.textContent = `第 ${place}`; l.el.classList.add('done'); return; }
      l.op = x.value; l.steps++; if (l.op[0] === 'c') l.c++; else l.w++;
    };
    const rate = () => 24 * Math.pow(1.62, o.speed);
    const tick = (t) => {
      if (!going) return;
      carry += Math.min(0.1, (t - last) / 1000) * rate(); last = t;
      const k = Math.floor(carry); carry -= k;
      for (let i = 0; i < k; i++) lanes.forEach((l) => { if (!l.end) step(l); });
      lanes.forEach((l) => { if (!l.shown) { paint(l); label(l); l.shown = l.end; } });
      if (lanes.every((l) => l.end)) { stop(); result(); } else raf = requestAnimationFrame(tick);
    };
    const stop = () => { going = false; cancelAnimationFrame(raf); label2(); };
    const play = () => { if (lanes.every((l) => l.end)) reset(); going = true; last = performance.now(); label2(); raf = requestAnimationFrame(tick); };
    const result = () => {
      const top = lanes.slice().sort((a, b) => a.steps - b.steps), max = top[top.length - 1].steps;
      board.replaceChildren(h('h2', {}, '为什么是这个名次'), h('div', { class: 'scroll' }, h('table', {},
        h('thead', {}, h('tr', {}, ['名次', '排序', '步数', '', '原因'].map((t) => h('th', {}, t)))),
        h('tbody', {}, top.map((l) => h('tr', {}, h('td', { class: 'no' }, String(l.place)), h('td', {}, h('a', { href: AF.url(l.id) }, AF.byId[l.id].title)), h('td', { class: 'num' }, String(l.steps)),
          h('td', { class: 'sum', 'aria-label': `比较 ${l.c}，写入 ${l.w}` }, h('i', { class: 'c', style: `width:${(l.c / max) * 100}%` }), h('i', { class: 'w', style: `width:${(l.w / max) * 100}%` })), h('td', {}, (o.n < 30 && WHY[l.id].small) || WHY[l.id][o.kind] || WHY[l.id]['*'])))))),
      h('p', { class: 'fine' }, h('i', { class: 'c' }), '比较', h('i', { class: 'w' }), '写入。真实的程序还受缓存和常数影响：步数差不多时，快速排序通常比归并和堆排序更快。'));
    };

    const bGo = h('button', { type: 'button', class: 'btn y', onclick: () => (going ? stop() : play()) });
    const label2 = () => { const st = lanes.some((l) => l.steps); bGo.textContent = going ? '暂停' : lanes.length && lanes.every((l) => l.end) ? '换一组再跑' : st ? '继续' : '开跑'; };
    const slide = (key, t, min, max) => h('label', {}, t, h('input', { type: 'range', min, max, value: o[key], oninput: (e) => { o[key] = +e.target.value; AF.store.set('race', o); if (key === 'n') { out.textContent = o.n; reset(); } } }), key === 'n' ? (out = h('output', {}, String(o.n))) : null);
    let out;
    const kinds = h('div', { class: 'filters', role: 'group', 'aria-label': '数据' });
    const drawKinds = () => kinds.replaceChildren(...Object.entries(DATA).map(([k, [t]]) => h('button', { type: 'button', 'aria-pressed': o.kind === k, onclick: () => { o.kind = k; AF.store.set('race', o); drawKinds(); reset(); } }, t)));
    drawKinds();
    main.append(h('section', { class: 'bench race' }, h('div', { class: 'bench-head' }, h('h1', {}, '排序赛跑'), h('p', { class: 'lede' }, '十种排序同时排同一组数。比较一次算一步，写一次也算一步，所有跑道每秒走的步数相同。先猜谁第一、谁最后，再开跑。')),
      kinds, h('div', { class: 'racebar' }, bGo, h('button', { type: 'button', class: 'btn', onclick: reset }, '换一组数据'), slide('n', '个数', 12, 120), slide('speed', '速度', 1, 10)), grid),
    h('section', { class: 'band' }, board));
    reset();
    const redo = () => { colors(); lanes.forEach(paint); };
    addEventListener('af-theme', redo); addEventListener('resize', redo);
    return () => { stop(); removeEventListener('af-theme', redo); removeEventListener('resize', redo); };
  };
})();

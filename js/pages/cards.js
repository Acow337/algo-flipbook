/* 记忆卡片：忘掉的很快再出现，记住的隔得越来越久 */
(function () {
  'use strict';
  const AF = window.AF, U = AF.U, h = AF.h;
  const GAP = [0, 2, 4, 8, 16, 32, 64], ROUND = 20;
  const today = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5);
  const days = (n) => (n <= 0 ? '今天' : n === 1 ? '明天' : n + ' 天后');

  /* 每一篇出一张“核心”卡，再加上它的问答 */
  const build = () => AF.order().flatMap((e) => {
    const cx = e.cx && e.cx.length ? '\n\n' + e.cx.map((r) => `- ${r[0]}：时间 \`${r[1]}\`` + (r[2] && r[2] !== '-' ? `，空间 \`${r[2]}\`` : '')).join('\n') : '';
    const core = e.key ? [{ id: e.id + '/k', e, q: e.no ? e.brief : `用一两句话说清楚：${e.title}`, ask: e.no ? '思路是什么？复杂度是多少？' : '', a: e.key + cx }] : [];
    return [...core, ...e.qa.map(([q, a], i) => ({ id: e.id + '/' + i, e, q, a }))];
  });

  AF.pages.cards = function (main) {
    document.title = '记忆卡片 - 算法手翻书';
    const all = build(), f = Object.assign({ part: '', cat: '' }, AF.store.get('deck', {}));
    let log = AF.store.get('cards', {}), queue = [], done = [], shown = false, timer = 0;
    const save = () => AF.store.set('cards', log);
    const pool = () => all.filter((c) => { const cat = AF.catOf(c.e.cat); return f.part === 'weak' ? AF.progress.get(c.e.id) === 1 : (!f.part || cat.part === f.part) && (!f.cat || c.e.cat === f.cat); });
    const due = (c) => log[c.id] && log[c.id][1] <= today();

    const bar = h('div', {}), deck = h('div', { class: 'deck' }), stat = h('p', { class: 'sub' });
    const start = (early) => {
      const p = pool(), old = U.shuffle(p.filter(due)), fresh = p.filter((c) => !log[c.id]);
      queue = early ? p.filter((c) => log[c.id]).sort((a, b) => log[a.id][1] - log[b.id][1]).slice(0, ROUND) : [...old, ...fresh.slice(0, Math.max(0, ROUND - old.length))].slice(0, ROUND);
      done = []; shown = false; draw();
    };
    const rate = (r) => {
      if (!shown || !queue.length) return;
      const c = queue.shift(), [box] = log[c.id] || [0], nb = r === 2 ? Math.min(GAP.length - 1, box + 1) : r === 1 ? Math.max(1, box - 1) : 0;
      log[c.id] = [nb, today() + (r === 2 ? GAP[nb] : r === 1 ? 1 : 0)]; save();
      done = done.filter((x) => x.c !== c).concat({ c, r });
      if (r === 0) queue.splice(Math.min(4, queue.length), 0, c);
      shown = false; draw(1);
    };
    const reveal = () => { if (!queue.length || shown) return; shown = true; draw(); };

    const filters = () => {
      const btn = (on, t, fn) => h('button', { type: 'button', 'aria-pressed': on, onclick: () => { fn(); AF.store.set('deck', f); filters(); start(); } }, t);
      const cats = f.part && f.part !== 'weak' ? AF.CATS.filter((c) => c.part === f.part && all.some((x) => x.e.cat === c.id)) : [];
      bar.replaceChildren(...[
        h('div', { class: 'filters', role: 'group', 'aria-label': '范围' }, [['', '全部'], ['ds', '数据结构'], ['algo', '算法'], ['lc', '力扣'], ['weak', '标了“要再看”的']].map(([v, t]) => btn(f.part === v, t, () => { f.part = v; f.cat = ''; }))),
        cats.length ? h('div', { class: 'filters', role: 'group', 'aria-label': '章节' }, [['', '不限章节'], ...cats.map((c) => [c.id, c.name])].map(([v, t]) => btn(f.cat === v, t, () => { f.cat = v; }))) : null].filter(Boolean));
    };
    const meter = (p) => {
      const n = p.length || 1, part = (lo, hi) => p.filter((c) => log[c.id] && log[c.id][0] >= lo && log[c.id][0] <= hi).length, g = part(3, 9), y = part(1, 2), r = part(0, 0);
      return h('div', { class: 'meterbox' }, h('div', { class: 'meter', role: 'img', 'aria-label': `记牢 ${g} 张，记过 ${y} 张，忘了 ${r} 张，一共 ${p.length} 张` }, [['g', g], ['y', y], ['r', r]].map(([c, v]) => h('i', { class: c, style: `width:${(v / n) * 100}%` }))),
        h('p', {}, h('span', { class: 'g' }, `记牢 ${g}`), h('span', { class: 'y' }, `记过 ${y}`), h('span', { class: 'r' }, `忘了 ${r}`), h('span', {}, `没看过 ${p.length - g - y - r}`)));
    };

    const draw = (next) => {
      const p = pool(), c = queue[0], n = p.filter(due).length;
      stat.textContent = p.length ? `这个范围有 ${p.length} 张卡片，今天该复习 ${n} 张。先自己说出答案，再翻过来看。` : '';
      if (!p.length) { deck.replaceChildren(h('div', { class: 'flash end' }, h('p', { class: 'q' }, '这里还没有卡片'), h('div', { class: 'ans' }, h('p', {}, '在每一篇的右上角点“要再看”，它的卡片就会出现在这里。')))); return; }
      if (!c) { finish(p); return; }
      const [box] = log[c.id] || [0], up = Math.min(GAP.length - 1, box + 1);
      const ans = h('div', { class: 'ans', tabindex: '-1', hidden: !shown, html: shown ? U.md(c.a) : '' });
      const card = h('article', { class: 'flash' + (next ? ' deal' : ''), 'aria-live': 'polite' },
        h('div', { class: 'from' }, h('span', {}, AF.catOf(c.e.cat).name + (c.id.endsWith('/k') && !c.e.no ? '' : `：${c.e.no ? c.e.no + '. ' : ''}${c.e.title}`)), h('a', { href: AF.url(c.e.id) }, '看动画')),
        h('div', { class: 'q' }, h('span', { html: U.inline(c.q) }), c.ask ? h('small', {}, c.ask) : null), ans);
      const show = h('button', { type: 'button', class: 'show', onclick: reveal }, '看答案', h('small', {}, '空格键'));
      const acts = h('div', { class: 'rate' }, shown
        ? [[0, '忘了', '稍后再来'], [1, '模糊', '明天'], [2, '记得', days(GAP[up])]].map(([r, t, s]) => h('button', { type: 'button', class: 'r' + r, onclick: () => rate(r) }, `${r + 1}  ${t}`, h('small', {}, s)))
        : [show]);
      deck.replaceChildren(meter(p), card, acts, h('p', { class: 'left' }, `这一组还剩 ${queue.length} 张`));
      if (shown) ans.focus({ preventScroll: true }); else if (next) show.focus({ preventScroll: true });
    };
    const finish = (p) => {
      const weak = done.filter((x) => x.r < 2), more = p.some((c) => due(c) || !log[c.id]), nextDay = Math.min(...p.map((c) => (log[c.id] ? log[c.id][1] : Infinity)));
      deck.replaceChildren(meter(p), h('div', { class: 'flash end' },
        h('p', { class: 'q' }, done.length ? `这一组 ${done.length} 张看完了` : '今天该看的都看完了'),
        h('div', { class: 'ans' }, weak.length ? h('div', {}, h('p', {}, '这几张还不熟，回去看一眼动画：'), h('div', { class: 'rel' }, [...new Set(weak.map((x) => x.c.e))].map((e) => h('a', { href: AF.url(e.id) }, e.no ? h('span', { class: 'n' }, String(e.no)) : null, h('b', {}, e.title))))) : h('p', {}, done.length ? '全都记得，很好。' : `下一批在${days(nextDay - today())}。`))),
      h('div', { class: 'rate' }, more ? h('button', { type: 'button', class: 'show', onclick: () => start() }, '再来一组') : h('button', { type: 'button', class: 'show', onclick: () => start(true) }, '提前复习一组')));
    };

    const wipe = h('button', { type: 'button', class: 'wipe', onclick: () => {
      if (!wipe.dataset.sure) { wipe.dataset.sure = '1'; wipe.textContent = '再点一次，清空所有卡片记录'; timer = setTimeout(() => { delete wipe.dataset.sure; wipe.textContent = '清空记录'; }, 3000); return; }
      clearTimeout(timer); delete wipe.dataset.sure; wipe.textContent = '清空记录'; log = {}; save(); start();
    } }, '清空记录');
    const key = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey || document.querySelector('dialog[open]') || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
      if (e.key === ' ' && !/BUTTON|A|SUMMARY/.test(e.target.tagName)) { e.preventDefault(); reveal(); }
      else if (shown && /^[123]$/.test(e.key)) { e.preventDefault(); rate(+e.key - 1); }
    };
    document.addEventListener('keydown', key);
    filters(); start();
    main.append(h('section', { class: 'band' }, h('h2', { class: 't' }, '记忆卡片'), stat, bar, deck, h('p', { class: 'fine' }, '记录只存在这个浏览器里。', wipe)));
    return () => { document.removeEventListener('keydown', key); clearTimeout(timer); };
  };
})();

/* 条目页：工作台 + 复习笔记 */
(function () {
  'use strict';
  const AF = window.AF, U = AF.U, h = AF.h;
  AF.pages = AF.pages || {};
  AF.url = (id, k) => '#/e/' + id + (k ? '/' + (k + 1) : '');
  AF.progress = {
    all: () => AF.store.get('progress', {}),
    get: (id) => AF.progress.all()[id] || 0,
    set(id, v) { const p = AF.progress.all(); if (v) p[id] = v; else delete p[id]; AF.store.set('progress', p); document.querySelectorAll('.m[data-id="' + id + '"]').forEach((e) => e.setAttribute('data-m', v)); },
    dot: (id) => { const m = AF.progress.get(id); return h('i', { class: 'm', 'data-id': id, 'data-m': m, title: ['还没标记', '要再看', '已掌握'][m] }); },
  };

  AF.pages.entry = function (main, [id, k]) {
    const e = AF.byId[id];
    if (!e) { main.append(h('section', { class: 'band' }, h('h2', {}, '没有这一页'), h('p', {}, '链接可能写错了。'), h('p', {}, h('a', { href: '#/' }, '回到目录')))); return; }
    const cat = AF.catOf(e.cat);
    document.title = (e.no ? e.no + '. ' : '') + e.title + ' - 算法手翻书';
    let cur = Math.min(e.demos.length, Math.max(1, +k || 1)) - 1, player = null;

    const marks = h('div', { class: 'master', role: 'group', 'aria-label': '掌握程度' });
    const paint = () => {
      const m = AF.progress.get(id);
      marks.replaceChildren(
        ...(e.no ? [h('a', { href: 'https://leetcode.cn/problems/' + e.slug + '/', target: '_blank', rel: 'noopener', html: '力扣原题' + AF.ui.out })] : []),
        ...[[1, '要再看'], [2, '已掌握']].map(([v, t]) => h('button', { type: 'button', 'aria-pressed': m === v, onclick: () => { AF.progress.set(id, m === v ? 0 : v); paint(); } }, h('i', { class: 'm', 'data-m': v }), t)));
    };
    paint();
    const head = h('div', { class: 'bench-head' },
      h('div', { class: 'crumbs', style: 'grid-column:1/-1' }, h('a', { href: e.no ? '#/lc' : '#/' }, e.no ? '力扣题单' : cat.part === 'ds' ? '数据结构' : '算法'), h('span', {}, '/'), h('span', {}, cat.name)),
      h('h1', {}, e.no ? h('span', { class: 'no' }, String(e.no)) : null, h('span', {}, e.title), e.diff ? h('span', { class: 'diff ' + e.diff }, AF.DIFF[e.diff]) : null),
      marks, h('p', { class: 'lede', html: U.inline(e.brief) }));

    const slot = h('div', {});
    const mount = (i) => {
      cur = i;
      if (player) player.destroy();
      slot.replaceChildren();
      player = new AF.Player(slot, e.demos[i], { title: e.title + ' ' + (e.demos[i].name || '') });
      tabs.querySelectorAll('button').forEach((b, j) => b.setAttribute('aria-selected', j === i));
    };
    const tabs = h('div', { class: 'tabs', role: 'tablist', 'aria-label': '动画' }, e.demos.map((d, i) => h('button', { type: 'button', role: 'tab', onclick: () => { history.replaceState(null, '', AF.url(id, i)); mount(i); } }, d.name)));
    if (e.demos.length < 2) tabs.hidden = true;
    main.append(h('section', { class: 'bench' }, head, tabs, slot));
    mount(cur);

    /* ---- 笔记 ---- */
    const left = h('div', {}), right = h('div', {});
    left.append(h('h2', {}, '思路'), h('div', { class: 'prose', html: U.md(e.idea) }));
    if (e.traps.length) left.append(h('h2', {}, '容易写错的地方'), h('ul', { class: 'traps' }, e.traps.map((t) => h('li', { html: '<span>' + U.inline(t) + '</span>' }))));
    if (e.cx && e.cx.length) {
      right.append(h('h2', {}, '复杂度'), h('div', { class: 'scroll' }, h('table', {},
        h('thead', {}, h('tr', {}, h('th', {}, e.cxh || '解法'), h('th', {}, '时间'), h('th', {}, '空间'))),
        h('tbody', {}, e.cx.map((r) => h('tr', {}, h('td', { html: U.inline(r[0]) + (r[3] ? '<br><small style="color:var(--ink-3)">' + U.inline(r[3]) + '</small>' : '') }), h('td', { html: '<code>' + U.esc(r[1]) + '</code>' }), h('td', { html: '<code>' + U.esc(r[2]) + '</code>' })))))));
    }
    const rel = e.rel.map((r) => AF.byId[r]).filter(Boolean);
    if (rel.length) right.append(h('h2', {}, '接着看'), h('div', { class: 'rel' }, rel.map((r) => h('a', { href: AF.url(r.id) }, r.no ? h('span', { class: 'n' }, String(r.no)) : null, h('b', {}, r.title), r.diff ? h('span', { class: 'diff ' + r.diff }, AF.DIFF[r.diff]) : null))));
    const notes = h('section', { class: 'notes' }, e.key ? h('p', { class: 'keyline', html: U.inline(e.key) }) : null, h('div', { class: 'cols' }, left, right));
    if (e.qa.length) notes.append(h('h2', {}, '合上书问自己'), h('div', { class: 'qa' }, e.qa.map(([q, a]) => h('details', {}, h('summary', { html: U.inline(q) }), h('div', { class: 'a', html: U.md(a) })))));
    const list = AF.order(), at = list.indexOf(e), pv = list[at - 1], nx = list[at + 1];
    notes.append(h('nav', { class: 'pager', 'aria-label': '上一篇和下一篇' },
      pv ? h('a', { href: AF.url(pv.id) }, h('small', {}, '上一篇'), pv.title) : h('span', {}),
      nx ? h('a', { href: AF.url(nx.id), style: 'text-align:right' }, h('small', {}, '下一篇'), nx.title) : h('span', {})));
    main.append(notes);
    return () => player && player.destroy();
  };
  /* 全书顺序：按章节排 */
  AF.order = () => [...new Set(AF.CATS.flatMap((c) => AF.inCat(c.id)))];
})();

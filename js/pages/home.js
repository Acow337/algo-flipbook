/* 首页与力扣题单 */
(function () {
  'use strict';
  const AF = window.AF, U = AF.U, h = AF.h;

  AF.pages.home = function (main) {
    document.title = '算法手翻书';
    const reel = [['quick', 0], ['lc42', 0], ['heap', 0], ['dijkstra', 0], ['lc994', 0]].filter(([id]) => AF.byId[id]);
    let at = 0, player = null;
    const slot = h('div', {}), name = h('span', {}), link = h('a', {}, '打开这一篇');
    const spin = () => {
      if (!reel.length) return;
      const [id, k] = reel[at % reel.length], e = AF.byId[id];
      if (player) player.destroy();
      slot.replaceChildren();
      name.textContent = '正在播放：' + e.title; link.href = AF.url(id, k);
      player = new AF.Player(slot, e.demos[k], { mini: true, title: e.title, pad: 22, maxH: 300, minH: 280, onEnd: () => { at++; setTimeout(() => slot.isConnected && spin(), 900); } });
      player.speed = 1.6;
      if (!AF.calm()) player.play();
    };
    const demos = AF.entries.reduce((s, e) => s + e.demos.length, 0), pages = Object.values(AF.PAGES || {}).reduce((a, b) => a + b, 0);
    const lcs = AF.entries.filter((e) => e.no);
    main.append(h('section', { class: 'band hero' }, h('div', {},
      h('div', {}, h('h1', {}, '算法手翻书'),
        h('p', {}, '数据结构、经典算法和力扣高频题，每一题都画成能前翻、倒翻的动画。每一页都标出正在执行的 Java 代码，看不懂就往回翻一页。'),
        h('div', { class: 'go' }, h('a', { class: 'btn y', href: AF.url(AF.order()[0].id) }, '从第一页开始'), h('button', { class: 'btn', type: 'button', onclick: () => (location.hash = AF.url(U.pick(lcs).id)) }, '随机抽一道力扣题')),
        h('p', { class: 'count' }, `${AF.entries.length - lcs.length} 个知识点，${lcs.length} 道力扣题，${demos} 段动画` + (pages ? `，一共 ${pages.toLocaleString('en-US')} 页` : ''))),
      h('div', {}, h('div', { class: 'minihead' }, name, link), slot))));
    spin();
    const secs = (parts) => h('div', { class: 'toc' }, AF.CATS.filter((c) => parts.includes(c.part) && AF.inCat(c.id).length).map((c) => h('section', {}, h('h3', {}, c.name, h('small', {}, c.note)), AF.inCat(c.id).map(row))));
    const row = (e) => h('a', { href: AF.url(e.id) }, e.no ? h('span', { class: 'n' }, String(e.no)) : null, h('b', {}, e.title), h('i', {}), AF.PAGES && AF.PAGES[e.id] ? h('span', { class: 'p', title: '动画页数' }, AF.PAGES[e.id] + ' 页') : null, AF.progress.dot(e.id));
    main.append(h('section', { class: 'band' }, h('h2', {}, '数据结构与算法'), h('p', { class: 'sub' }, '圆点表示掌握程度，在每一篇的右上角标记。'), secs(['ds', 'algo'])));
    main.append(h('section', { class: 'band alt' }, h('h2', {}, '力扣经典题'), h('p', { class: 'sub' }, '按套路分组。同一组里的题解法相近，连着做记得更牢。'), secs(['lc'])));
    const pic = {
      race: '<rect x="4" y="12" width="70" height="12" rx="3" fill="#8bdf9f" stroke="currentColor" stroke-width="2"/><rect x="4" y="38" width="150" height="12" rx="3" fill="#ffe250" stroke="currentColor" stroke-width="2"/><rect x="4" y="64" width="112" height="12" rx="3" fill="#ff9a8c" stroke="currentColor" stroke-width="2"/><path d="M196 4v80" stroke="currentColor" stroke-width="2.500" stroke-dasharray="6 6"/>',
      cards: '<rect x="34" y="16" width="96" height="62" rx="6" fill="#a3cfff" stroke="currentColor" stroke-width="2" transform="rotate(-9 80 46)"/><rect x="56" y="13" width="96" height="62" rx="6" fill="#fff" stroke="#15211b" stroke-width="2"/><path d="M70 33h58M70 46h42" stroke="#15211b" stroke-width="3" stroke-linecap="round"/><path d="M118 60l7 7 15-17" stroke="#0f7a43" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
      sheet: '<path d="M6 10h196M6 32h196M6 54h196M6 76h196M58 10v66M106 10v66M154 10v66" stroke="currentColor" stroke-width="2"/><rect x="59" y="33" width="46" height="20" fill="#8bdf9f"/><rect x="107" y="55" width="46" height="20" fill="#ff9a8c"/><rect x="155" y="33" width="46" height="20" fill="#ffe250"/>',
    };
    const tool = (href, id, t, d) => h('a', { href, html: `<svg viewBox="0 0 208 88" aria-hidden="true" preserveAspectRatio="xMinYMid meet">${pic[id]}</svg><b>${t}</b><span>${d}</span>` });
    main.append(h('section', { class: 'band' }, h('h2', { class: 't' }, '复习工具'), h('p', { class: 'sub' }, '看完动画之后，用它们检查自己记住了多少。'), h('div', { class: 'tools' },
      tool('#/race', 'race', '排序赛跑', '十种排序同时跑同一组数据，看谁先到终点，以及为什么。'),
      tool('#/cards', 'cards', '记忆卡片', '每一篇的关键问题都做成了卡片，忘掉的会更早再出现。'),
      tool('#/sheet', 'sheet', '速查表', '复杂度、解题线索、Java 集合用法和可以直接默写的模板。'))));
    main.append(h('footer', { class: 'foot' }, h('a', { href: 'https://github.com/Acow337/algo-flipbook', target: '_blank', rel: 'noopener' }, 'GitHub 上的源码和 Java 文件'), h('span', {}, '学习进度只存在这个浏览器里。')));
    return () => player && player.destroy();
  };

  AF.pages.lc = function (main) {
    document.title = '力扣题单 - 算法手翻书';
    const f = AF.store.get('filter', { d: '', c: '', m: '' });
    const body = h('tbody', {}), n = h('p', { class: 'sub' });
    const bar = h('div', {});
    const draw = () => {
      AF.store.set('filter', f);
      const grp = (label, key, opts) => h('div', { class: 'filters', role: 'group', 'aria-label': label }, opts.map(([v, t]) => h('button', { type: 'button', 'aria-pressed': f[key] === v, onclick: () => { f[key] = v; draw(); } }, t)));
      bar.replaceChildren(
        grp('套路', 'c', [['', '全部套路'], ...AF.CATS.filter((c) => c.part === 'lc' && AF.inCat(c.id).length).map((c) => [c.id, c.name])]),
        grp('难度', 'd', [['', '全部难度'], ['easy', '简单'], ['mid', '中等'], ['hard', '困难']]),
        grp('掌握程度', 'm', [['', '不限'], ['0', '还没标记'], ['1', '要再看'], ['2', '已掌握']]));
      const list = AF.entries.filter((e) => e.no && (!f.d || e.diff === f.d) && (!f.c || e.cat === f.c) && (f.m === '' || AF.progress.get(e.id) === +f.m)).sort((a, b) => a.no - b.no);
      n.textContent = list.length ? `共 ${list.length} 道` : '没有符合条件的题，换个筛选条件试试。';
      body.replaceChildren(...list.map((e) => h('tr', {}, h('td', {}, String(e.no)), h('td', {}, h('a', { href: AF.url(e.id) }, e.title)), h('td', {}, h('span', { class: 'diff ' + e.diff }, AF.DIFF[e.diff])), h('td', {}, AF.progress.dot(e.id)), h('td', { class: 'say', html: U.inline(e.key || '') }))));
    };
    draw();
    main.append(h('section', { class: 'band' }, h('h2', { class: 't' }, '力扣题单'), n, bar, h('table', { class: 'plist' }, h('thead', {}, h('tr', {}, ['题号', '题目', '难度', '掌握', '一句话记住'].map((t) => h('th', {}, t)))), body)));
  };
})();

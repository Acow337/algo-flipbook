/* 路由、目录、搜索、主题 */
(function () {
  'use strict';
  const AF = window.AF, U = AF.U, h = AF.h, $ = (s) => document.querySelector(s);
  const root = document.documentElement, main = $('#main'), side = $('#side');
  let leave = null;

  function route() {
    const p = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
    if (location.hash === '#main') return;
    const name = !p.length ? 'home' : p[0] === 'e' ? 'entry' : p[0];
    if (leave) leave();
    leave = null; main.replaceChildren(); document.body.classList.remove('menu-open'); $('#menuBtn').setAttribute('aria-expanded', 'false');
    window.scrollTo(0, 0);
    const page = AF.pages[name] || AF.pages.entry;
    leave = page(main, p.slice(1)) || null;
    document.querySelectorAll('.topnav a').forEach((a) => (a.dataset.nav === name ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
    side.querySelectorAll('a').forEach((a) => {
      const on = name === 'entry' && a.dataset.id === p[1];
      if (on) { a.setAttribute('aria-current', 'page'); const d = a.closest('details'); if (d) d.open = true; a.scrollIntoView({ block: 'nearest' }); } else a.removeAttribute('aria-current');
    });
  }

  function buildSide() {
    const part = (id, title) => [h('h2', {}, title), ...AF.CATS.filter((c) => c.part === id && AF.inCat(c.id).length).map((c) => h('details', { open: id !== 'lc' && c.id === 'linear' },
      h('summary', {}, c.name, h('span', {}, String(AF.inCat(c.id).length))),
      AF.inCat(c.id).map((e) => h('a', { href: AF.url(e.id), 'data-id': e.id }, e.no ? h('span', { class: 'n' }, String(e.no)) : null, h('span', {}, e.short || e.title), AF.progress.dot(e.id)))))];
    side.append(h('div', { class: 'sidenav' }, [...document.querySelectorAll('.topnav a')].map((a) => h('a', { href: a.getAttribute('href') }, a.textContent))));
    side.append(...part('ds', '数据结构'), ...part('algo', '算法'), ...part('lc', '力扣'));
  }

  /* 主题：白纸 / 黑板 */
  function theme(t) { root.dataset.theme = t; $('#themeBtn').innerHTML = t === 'dark' ? AF.ui.sun : AF.ui.moon; $('#themeBtn').title = t === 'dark' ? '换成白纸' : '换成黑板'; }
  $('#themeBtn').addEventListener('click', () => { const t = root.dataset.theme === 'dark' ? 'light' : 'dark'; theme(t); AF.store.set('theme', t); window.dispatchEvent(new Event('af-theme')); });
  theme(root.dataset.theme || 'light');
  $('#menuBtn').innerHTML = AF.ui.menu;
  $('#menuBtn').addEventListener('click', () => { const o = document.body.classList.toggle('menu-open'); $('#menuBtn').setAttribute('aria-expanded', o); });
  main.addEventListener('click', (e) => { if (document.body.classList.contains('menu-open')) { document.body.classList.remove('menu-open'); e.preventDefault(); } }, true);

  /* 搜索 */
  const dlg = $('#finder'), inp = $('#finderInput'), ul = $('#finderList');
  let hits = [], sel = 0;
  $('#findBtn').insertAdjacentHTML('afterbegin', AF.ui.find);
  const open = () => { if (dlg.open) return; inp.value = ''; search(); dlg.showModal(); inp.focus(); };
  function score(e, q) {
    if (!q) return AF.progress.get(e.id) === 1 ? 3 : 1;
    if (String(e.no) === q) return 100;
    const t = e.title.toLowerCase();
    if (t === q) return 90; if (t.startsWith(q)) return 70; if (t.includes(q)) return 60;
    if (e.no && String(e.no).startsWith(q)) return 50;
    if ((e.slug || e.id).includes(q.replace(/\s+/g, '-'))) return 40;
    if (e.tags.some((x) => x.toLowerCase().includes(q))) return 30;
    if (AF.catOf(e.cat).name.includes(q)) return 25;
    if ((e.key || '').toLowerCase().includes(q) || e.brief.toLowerCase().includes(q)) return 10;
    return 0;
  }
  /* 常见的英文叫法也能搜到 */
  const ALIAS = { dp: '动态规划', bfs: '广度', dfs: '深度', sort: '排序', hash: '哈希', stack: '栈', queue: '队列', heap: '堆', tree: '树', graph: '图', list: '链表', 'linked list': '链表', array: '数组', matrix: '矩阵', greedy: '贪心', backtracking: '回溯', 'binary search': '二分', 'two pointers': '双指针', 'sliding window': '滑动窗口', trie: '前缀树', '滑窗': '滑动窗口', '动规': '动态规划' };
  function search() {
    const q = inp.value.trim().toLowerCase(), q2 = ALIAS[q];
    hits = AF.order().map((e, i) => [Math.max(score(e, q), q2 ? score(e, q2) : 0), i, e]).filter((x) => x[0]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).slice(0, 40).map((x) => x[2]);
    sel = 0; paint();
  }
  function paint() {
    ul.replaceChildren(...(hits.length ? hits.map((e, i) => h('li', { class: i === sel ? 'sel' : '' }, h('a', { href: AF.url(e.id), onclick: () => dlg.close() }, h('span', { class: 'n' }, e.no ? String(e.no) : ''), h('b', {}, e.title), h('small', {}, AF.catOf(e.cat).name)))) : [h('li', { class: 'none' }, '没有找到，换个词试试')]));
    const s = ul.children[sel]; if (s) s.scrollIntoView({ block: 'nearest' });
  }
  inp.addEventListener('input', search);
  inp.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { sel = Math.min(hits.length - 1, sel + 1); paint(); e.preventDefault(); }
    else if (e.key === 'ArrowUp') { sel = Math.max(0, sel - 1); paint(); e.preventDefault(); }
    else if (e.key === 'Enter' && hits[sel]) { dlg.close(); location.hash = AF.url(hits[sel].id); }
  });
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  $('#findBtn').addEventListener('click', open);
  document.addEventListener('keydown', (e) => {
    if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))) { e.preventDefault(); open(); }
    if (e.key === 'Escape') document.body.classList.remove('menu-open');
  });

  buildSide();
  addEventListener('hashchange', route);
  route();
})();

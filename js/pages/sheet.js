/* 速查表 */
(function () {
  'use strict';
  const AF = window.AF, U = AF.U, h = AF.h;

  /* 复杂度上色：绿快、黄中、红慢 */
  const heat = (s) => (/[²³!ⁿ]|V·E/.test(s) ? 'r' : /^O\((1|k|L|h|log n|α\(n\)|log V)\)$/.test(s) ? 'g' : /^O/.test(s) ? 'y' : '');
  const cx = (s) => h('td', { class: heat(s) }, s);
  const ref = (id) => { const e = AF.byId[id]; return h('a', { href: AF.url(id), title: e.title }, e.no ? String(e.no) : e.short || e.title); };
  const refs = (ids) => h('td', { class: 'refs' }, ids.filter((x) => AF.byId[x]).map(ref));
  const table = (head, rows, cls) => h('div', { class: 'scroll' }, h('table', { class: cls || '' }, h('thead', {}, h('tr', {}, head.map((t) => h('th', {}, t)))), h('tbody', {}, rows.map((r) => h('tr', {}, r)))));
  const td = (t) => h('td', { html: U.inline(t) });
  const own = (id, t) => h('td', {}, AF.byId[id] ? h('a', { href: AF.url(id) }, t) : t);

  AF.pages.sheet = function (main, [sec]) {
    document.title = '速查表 - 算法手翻书';
    const D = AF.SHEET, timers = [];
    const figure = (f) => {
      const e = AF.byId[f.see], text = f.from ? AF.byId[f.from].demos[0].parsed.text : f.code.trim();
      const copy = h('button', { class: 'copy', type: 'button', html: AF.ui.copy + '<span>复制</span>', onclick: async () => {
        const s = copy.querySelector('span');
        try { await navigator.clipboard.writeText(text); s.textContent = '已复制'; } catch (err) { s.textContent = '复制失败，请手动选中'; }
        timers.push(setTimeout(() => (s.textContent = '复制'), 1400));
      } });
      return h('figure', {}, h('figcaption', {}, h('div', {}, h('b', {}, f.name), h('span', {}, f.say || f.use)), copy),
        h('pre', { class: 'code-inline', tabindex: '0', html: '<code>' + AF.java.html(text) + '</code>' }),
        e ? h('a', { class: 'see', href: AF.url(e.id) }, '看动画：' + e.title) : null);
    };
    /* 遮住“先试试”那一列，点一下露出一格 */
    const clue = () => {
      const t = table(['题目里说', '先试试', '例子'], D.clue.map(([a, b, c]) => [td(a), h('td', {}, h('button', { type: 'button', class: 'peek', onclick: (e) => e.currentTarget.classList.add('seen') }, b)), refs(c)]), 'clue');
      const btn = h('button', { type: 'button', class: 'btn cover', onclick: () => { const on = t.classList.toggle('covered'); btn.textContent = on ? '全部显示' : '遮住做法'; t.querySelectorAll('.seen').forEach((x) => x.classList.remove('seen')); } }, '遮住做法');
      return h('div', {}, btn, t);
    };
    const S = [
      ['scale', '数据范围', '看数据范围，猜复杂度', '按一秒大约一亿次简单运算估算。先看 n 有多大，再排除太慢的办法。', () => table(['n 的范围', '最多能用', '常见做法', '例子'], D.scale.map(([a, b, c, d]) => [h('td', { style: 'white-space:nowrap' }, a), cx(b), td(c), refs(d)]))],
      ['clue', '题目线索', '看题目线索，猜套路', '遮住做法，看着线索自己说出来，再点开核对。点题号可以看动画。', clue],
      ['ds', '数据结构', '数据结构', '绿色快，黄色一般，红色慢。没有写明的都是平均情况。', () => h('div', {}, table(['结构', '按下标', '查找', '插入', '删除', '要点'], D.ds.map((r) => [own(r[0], r[1]), cx(r[2]), cx(r[3]), cx(r[4]), cx(r[5]), td(r[6])])),
        h('h3', {}, '专门解决一类问题的'), table(['结构', '擅长', '复杂度', '要点'], D.dsMore.map((r) => [own(r[0], r[1]), td(r[2]), cx(r[3]), td(r[4])])))],
      ['sort', '排序', '排序', '稳定：相等的元素排完之后，先后顺序不变。', () => table(['排序', '最好', '平均', '最坏', '空间', '稳定', '要点'], D.sort.map((r) => [own(r[0], r[1]), cx(r[2]), cx(r[3]), cx(r[4]), h('td', {}, r[5]), h('td', {}, r[6] ? '稳定' : h('span', { style: 'color:var(--ink-3)' }, '不稳定')), td(r[7])]))],
      ['graph', '图', '图算法', 'V 是点数，E 是边数。', () => table(['算法', '解决什么', '复杂度', '要点'], D.graph.map((r) => [own(r[0], r[1]), td(r[2]), cx(r[3]), td(r[4])]))],
      ['rec', '递归', '递归的复杂度', '先写出递推式，再对着查。', () => table(['递推式', '结果', '例子'], D.rec.map((r) => [h('td', {}, h('code', {}, r[0])), cx(r[1]), td(r[2])]))],
      ['api', 'Java 集合', 'Java 集合怎么用', '刷题最常用的九组写法。', () => h('div', { class: 'tpls' }, D.api.map(figure))],
      ['tpl', '模板', '能默写的模板', '每一段都编译并用随机数据测过。复习时先自己写一遍，再对照。', () => h('div', { class: 'tpls' }, D.tpl.map(figure))],
      ['traps', '易错点', 'Java 容易踩的坑', '左边是错在哪里，右边是怎么改。', () => table(['坑', '改法'], D.traps.map((r) => [td(r[0]), td(r[1])]), 'pits')],
    ];
    const go = (id) => { const el = document.getElementById('s-' + id); if (el) el.scrollIntoView({ behavior: AF.calm() ? 'auto' : 'smooth', block: 'start' }); };
    main.append(h('section', { class: 'band ref' },
      h('h2', { class: 't' }, '速查表'), h('p', { class: 'sub' }, '考前翻一遍。点名字或题号可以跳到对应的动画。'),
      h('nav', { class: 'sheet-nav', 'aria-label': '速查表目录' }, S.map(([id, short]) => h('a', { href: '#/sheet/' + id, onclick: (e) => { e.preventDefault(); history.replaceState(null, '', '#/sheet/' + id); go(id); } }, short)), h('button', { type: 'button', onclick: () => window.print() }, '打印')),
      S.map(([id, , t, note, body]) => h('section', { id: 's-' + id }, h('h2', {}, t), h('p', { class: 'sub' }, note), body()))));
    if (sec) { const el = document.getElementById('s-' + sec); if (el) el.scrollIntoView(); }
    return () => timers.forEach(clearTimeout);
  };
})();

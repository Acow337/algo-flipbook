/* 力扣：栈与单调栈 */
(function () {
  'use strict';
  const AF = window.AF, { V, S, U } = AF, J = String.raw;
  const opsRow = (ops, at) => V.chips(ops.map((o, i) => ({ k: i, t: o.length > 1 ? `${o[0]}(${o.slice(1).join(',')})` : o[0] + '()', c: i === at ? 'cur' : i < at ? 'dim' : '' })), { id: 'op', fs: 13, h: 28, round: 6, gap: 5, maxW: 600 });

  AF.add({
    id: 'lc20', no: 20, title: '有效的括号', slug: 'valid-parentheses', diff: 'easy', cat: 'lc-stack', tags: ['栈', '字符串'],
    brief: '字符串只由 `()[]{}` 组成，判断每个左括号是不是都被同类型的右括号按正确顺序关上。',
    key: '==后打开的先关上==，这就是栈。碰到左括号，把它想要的右括号压栈，来了右括号就和栈顶对暗号。',
    idea: `
      括号嵌套的规律是：最近打开的那个，要最先关上。后进先出，正好是栈。

      一个省事的写法：遇到左括号时，直接把**对应的右括号**压进去。这样来了右括号，只要看它和栈顶是不是同一个字符。

      不合法只有三种情况：

      1. 来了右括号，栈是空的：多出一个右括号。
      2. 来了右括号，和栈顶不一样：类型对不上。
      3. 走完了，栈里还有东西：左括号没关上。
    `,
    cx: [['栈', 'O(n)', 'O(n)']],
    traps: ['弹栈之前先判断是否为空。', '最后要检查栈是不是空的，`"(("` 过程中不会出错，但不合法。'],
    qa: [['为什么不能只数左右括号的个数？', '个数相等不代表顺序对，比如 `([)]` 各有一对，但交叉了。只有一种括号时才可以用计数。'], ['长度是奇数能不能提前判断？', '可以，奇数长度一定不合法，直接返回 false。']],
    rel: ['stack', 'lc155', 'lc394', 'lc22'],
    demos: [{
      name: '对暗号', inputs: [{ key: 's', type: 'str', label: 's', def: '{[()]()}', min: 1, max: 12, re: /^[()[\]{}]+$/, reMsg: '只能包含 ()[]{}' }],
      gen: () => { const mk = (d) => { if (d < 1) return ''; const p = U.pick(['()', '[]', '{}']); return Math.random() < 0.5 ? p[0] + mk(d - 1) + p[1] : p + mk(d - 1); }; let s = mk(4); if (Math.random() < 0.5) { const i = U.rnd(0, s.length - 1); s = s.slice(0, i) + U.pick([...'()[]{}']) + s.slice(i + 1); } return { s }; },
      presets: [['交叉了', { s: '([)]' }], ['右括号多了', { s: '())' }], ['左括号没关', { s: '[({}' }]],
      ref: ({ s }) => { let p; do { p = s; s = s.replace('()', '').replace('[]', '').replace('{}', ''); } while (s !== p); return !s; },
      code: J`
class Solution {
    public boolean isValid(String s) {
        Deque<Character> st = new ArrayDeque<>();        //@init
        for (char c : s.toCharArray()) {
            if (c == '(') st.push(')');                  //@push
            else if (c == '[') st.push(']');             //@push
            else if (c == '{') st.push('}');             //@push
            else if (st.isEmpty() || st.pop() != c)      //@match
                return false;                            //@bad
        }
        return st.isEmpty();                             //@end
    }
}`,
      run(R, { s }) {
        const W = { '(': ')', '[': ']', '{': '}' }, C = { ')': 'vis', ']': 'p', '}': 'o' }, st = [], done = new Set(); let at = -1, mx = 0, d = 0; for (const c of s) { d += W[c] ? 1 : -1; mx = Math.max(mx, d); }
        R.draw((h) => [[V.arr([...s], { w: 44, h: 44, gap: 6, hl: (i) => (h.bad && h.bad.includes(i) ? 'bad' : h.pair && h.pair.includes(i) ? 'ok hot' : done.has(i) ? 'ok' : i === at ? 'cur' : st.some((x) => x.i === i) ? C[W[s[i]]] : ''), ptr: { c: at >= 0 && at < s.length ? { i: at } : null } }), V.stack(st.map((x) => ({ k: x.i, t: x.w, c: h.top && x === st[st.length - 1] ? 'cur' : C[x.w], fk: 'a:' + x.i })), { label: '等着的右括号', cap: Math.max(3, mx), w: 60, h: 36 })]]);
        R.step('init', '准备一个空栈，里面放“正在等的右括号”。', { v: {} });
        for (let i = 0; i < s.length; i++) {
          at = i; const c = s[i];
          if (W[c]) { st.push({ i, w: W[c] }); R.step('push', `左括号 ${c}，它在等 **${W[c]}**，压栈。`, { k: 'new', v: { c } }); continue; }
          if (!st.length) { R.step('match bad', `来了 ${c}，但栈是空的，没有谁在等它，返回 false。`, { k: 'bad', bad: [i], v: { c } }); return false; }
          const t = st[st.length - 1]; R.step('match', `来了 ${c}，看看栈顶在等什么：${t.w}。`, { k: 'cmp', top: 1, v: { c } });
          if (t.w !== c) { R.step('bad', `栈顶等的是 ${t.w}，来的是 ${c}，**对不上**，返回 false。`, { k: 'bad', bad: [t.i, i], top: 1 }); return false; }
          st.pop(); done.add(i); done.add(t.i); R.step('match', `**对上了**，弹出，这一对配好了。`, { k: 'key', pair: [t.i, i] });
        }
        at = s.length; const ok = !st.length; R.step('end', ok ? '走完了，栈也空了，全部配对，返回 true。' : `走完了，栈里还剩 ${st.length} 个没等到，返回 false。`, { k: ok ? 'ok' : 'bad', bad: st.map((x) => x.i), v: { c: undefined } });
        return ok;
      },
    }],
  });

  AF.add({
    id: 'lc155', no: 155, title: '最小栈', slug: 'min-stack', diff: 'mid', cat: 'lc-stack', tags: ['栈', '设计'],
    brief: '设计一个栈，除了普通的 push、pop、top，还能在 O(1) 时间里拿到栈里的最小值。',
    key: '再放一个栈，==每一层都记下“到这一层为止的最小值”==，两个栈同进同出。',
    idea: `
      只用一个变量记最小值行不行？不行。最小值被弹出之后，不知道次小的是谁。

      但栈有个特点：某个元素在栈里时，它下面的东西不会变。所以“从栈底到这一层的最小值”在入栈那一刻就**定下来了**，可以跟着它一起存。

      - push(x)：数据栈放 x，最小栈放 \`min(x, 最小栈的栈顶)\`。
      - pop()：两个栈一起弹。
      - getMin()：看最小栈的栈顶。
    `,
    cxh: '操作', cx: [['push / pop / top / getMin', 'O(1)', 'O(n)', '多用一个栈']],
    traps: ['只在变小时才压最小栈也可以，但相等时也要压，否则弹出重复的最小值会出错。', '用 `Deque<Integer>` 比较两个弹出的值时，要用 `equals`，不要用 `==`。'],
    qa: [['能不能不用第二个栈？', '可以存差值：栈里放 x − min，差是负数时说明这里更新过最小值，弹出时能还原出上一个最小值。要小心溢出，用 long。'], ['怎么设计最大栈或最小队列？', '最大栈同理。最小队列可以用两个最小栈拼成队列，或者用单调队列。']],
    rel: ['stack', 'lc20', 'lc239'],
    demos: [{
      name: '同进同出', cls: 'MinStack', inputs: [{ key: 'ops', type: 'json', label: '操作', def: [['push', 5], ['push', 3], ['push', 7], ['getMin'], ['pop'], ['pop'], ['getMin'], ['push', 2], ['top'], ['getMin']], min: 1, max: 14, check: (v) => { let n = 0; if (!Array.isArray(v)) return '写成 [["push",5],["getMin"]] 的形式'; for (const o of v) { if (!Array.isArray(o) || !['push', 'pop', 'top', 'getMin'].includes(o[0]) || (o[0] === 'push') !== (o.length === 2) || (o.length === 2 && !Number.isInteger(o[1]))) return '写成 [["push",5],["getMin"]] 的形式'; if (o[0] === 'push') n++; else if (!n) return '栈空的时候不能 ' + o[0]; else if (o[0] === 'pop') n--; if (n > 6) return '栈里最多 6 个'; } return ''; } }],
      gen: () => { const ops = []; let n = 0; while (ops.length < 10) { const r = Math.random(); if (n < 5 && (!n || r < 0.5)) { ops.push(['push', U.rnd(1, 20)]); n++; } else if (r < 0.7) { ops.push(['pop']); n--; } else ops.push([U.pick(['top', 'getMin'])]); } return { ops }; },
      j: { ops: (i) => i.ops }, ref: ({ ops }) => { const a = []; return ops.map(([o, x]) => (o === 'push' ? (a.push(x), null) : o === 'pop' ? (a.pop(), null) : o === 'top' ? a[a.length - 1] : Math.min(...a))); },
      code: J`
class MinStack {
    private final Deque<Integer> data = new ArrayDeque<>();
    private final Deque<Integer> min = new ArrayDeque<>();  // 到这层为止最小的

    public void push(int x) {
        data.push(x);                                        //@push
        min.push(min.isEmpty() ? x : Math.min(x, min.peek()));  //@pushmin
    }

    public void pop() {
        data.pop();                                          //@pop
        min.pop();                                           //@pop
    }

    public int top() {
        return data.peek();                                  //@top
    }

    public int getMin() {
        return min.peek();                                   //@min
    }
}`,
      run(R, { ops }) {
        const a = [], m = [], res = []; let at = -1, id = 0, mx = 0, n = 0; ops.forEach((o) => { n += o[0] === 'push' ? 1 : o[0] === 'pop' ? -1 : 0; mx = Math.max(mx, n); }); const outs = [];
        R.draw((h) => [opsRow(ops, at), [V.stack(a.map((x, i) => ({ k: x.id, t: x.v, c: h.d && i === a.length - 1 ? 'cur' : 'vis' })), { id: 'd', label: '数据栈', cap: Math.max(4, mx), w: 74 }), V.stack(m.map((x, i) => ({ k: x.id, t: x.v, c: h.m && i === m.length - 1 ? 'ok hot' : 'ok' })), { id: 'm', label: '最小栈', cap: Math.max(4, mx), w: 74 })], V.chips(outs, { id: 'o', label: '返回', c: 'cmp', h: 30, fs: 14 })]);
        R.step(null, '两个栈，左边放数据，右边放“到这一层为止的最小值”。', { v: {} });
        ops.forEach(([o, x], i) => {
          at = i;
          if (o === 'push') { a.push({ v: x, id: ++id }); R.step('push', `push(${x})：先放进数据栈。`, { k: 'new', d: 1 }); const t = m.length ? m[m.length - 1].v : null, v = t == null ? x : Math.min(x, t); m.push({ v, id }); R.step('pushmin', t == null ? `最小栈是空的，也放 ${x}。` : x <= t ? `${x} 不大于原来的最小值 ${t}，最小栈放 **${x}**。` : `${x} 比原来的最小值 ${t} 大，最小栈**再放一个 ${t}**，保持一样高。`, { k: 'new', m: 1 }); res.push(null); }
          else if (o === 'pop') { const v = a.pop().v; m.pop(); R.step('pop', `pop()：${v} 出栈，最小栈也弹一个。${m.length ? `最小值自动变回 ${m[m.length - 1].v}。` : ''}`, { k: 'swap' }); res.push(null); }
          else if (o === 'top') { const v = a[a.length - 1].v; res.push(v); outs.push({ k: i, t: 'top ' + v }); R.step('top', `top()：数据栈的栈顶是 ${v}。`, { k: 'cmp', d: 1 }); }
          else { const v = m[m.length - 1].v; res.push(v); outs.push({ k: i, t: 'min ' + v }); R.step('min', `getMin()：看一眼最小栈的栈顶，**${v}**，不用找。`, { k: 'key', m: 1 }); }
        });
        at = ops.length; R.step(null, '每个操作都是 O(1)。', { k: 'ok' });
        return res;
      },
    }],
  });

  AF.add({
    id: 'lc394', no: 394, title: '字符串解码', slug: 'decode-string', diff: 'mid', cat: 'lc-stack', tags: ['栈', '字符串'],
    brief: '`k[文字]` 表示方括号里的文字重复 k 次，可以嵌套。把字符串展开。',
    key: '碰到 `[`，把==外面的半成品和重复次数存进栈==，进去重新开始；碰到 `]`，取出来拼上。',
    idea: `
      嵌套就是“先放下手里的事，去做里面的，做完再接着做外面的”。栈正好用来存“放下的事”。

      一共记四样东西：

      - \`cur\`：当前这一层已经拼好的文字。
      - \`k\`：刚读到的数字。
      - 数字栈：外面各层等着的重复次数。
      - 文字栈：外面各层拼到一半的文字。

      遇到 \`[\`：把 k 和 cur 存起来，两个都清空。
      遇到 \`]\`：取出次数和外层文字，\`cur = 外层文字 + cur × 次数\`。
    `,
    cx: [['栈', 'O(输出长度)', 'O(输出长度)']],
    traps: ['数字可能不止一位，要 `k = k * 10 + 数字`。', '进入方括号后，k 要清零。'],
    qa: [['用递归怎么写？', '遇到 `[` 就递归调用，遇到 `]` 返回这一层的文字。需要一个全局的下标记录读到哪里。'], ['为什么要两个栈？', '每一层要保存两样东西：重复次数和外层文字。也可以用一个栈存一个小对象。']],
    rel: ['stack', 'lc20', 'recursion'],
    demos: [{
      name: '一层一层展开', inputs: [{ key: 's', type: 'str', label: 's', def: 'x2[a3[b]]y', min: 1, max: 16, re: /^[a-z0-9[\]]+$/, reMsg: '只能用小写字母、数字和方括号', check: (s) => { let p, t = s; do { p = t; t = t.replace(/([1-9]\d*)\[([a-z]*)\]/, (_, n, x) => x.repeat(Math.min(50, +n))); } while (t !== p && t.length < 400); return !/^[a-z]*$/.test(t) ? '格式不对，要写成 3[a2[c]] 这样' : t.length > 24 ? '展开后最多 24 个字母' : ''; } }],
      gen: () => { const L = () => U.pick([...'abcxyz']), N = () => U.rnd(2, 3); return { s: U.pick([() => `${N()}[${L()}]${N()}[${L()}${L()}]`, () => `${N()}[${L()}${N()}[${L()}]]`, () => `${L()}${N()}[${L()}]${L()}`, () => `2[${L()}2[${L()}]${L()}]`, () => `11[${L()}]`])() }; },
      ref: ({ s }) => { let p; do { p = s; s = s.replace(/(\d+)\[([a-z]*)\]/, (_, n, x) => x.repeat(+n)); } while (s !== p); return s; },
      code: J`
class Solution {
    public String decodeString(String s) {
        Deque<Integer> nums = new ArrayDeque<>();
        Deque<StringBuilder> strs = new ArrayDeque<>();
        StringBuilder cur = new StringBuilder();
        int k = 0;                                              //@init
        for (char c : s.toCharArray()) {
            if (Character.isDigit(c)) {
                k = k * 10 + (c - '0');                         //@digit
            } else if (c == '[') {
                nums.push(k);                                   //@open
                strs.push(cur);                                 //@open
                k = 0;                                          //@open
                cur = new StringBuilder();                      //@open
            } else if (c == ']') {
                int times = nums.pop();                         //@close
                StringBuilder prev = strs.pop();                //@close
                for (int i = 0; i < times; i++) prev.append(cur);  //@close
                cur = prev;                                     //@close
            } else {
                cur.append(c);                                  //@char
            }
        }
        return cur.toString();                                  //@end
    }
}`,
      run(R, { s }) {
        const ns = [], ss = []; let cur = '', k = 0, at = -1, col = [], mx = 1, d = 0; for (const c of s) { if (c === '[') mx = Math.max(mx, ++d); if (c === ']') d--; }
        R.draw((h) => [V.arr([...s], { w: 40, h: 42, gap: 5, idx: false, hl: (i) => (i === at ? 'cur' : i < at ? 'dim' : ''), ptr: { c: at >= 0 && at < s.length ? { i: at } : null } }), [V.stack(ns.map((x, i) => ({ k: i, t: '×' + x, c: h.pop && i === ns.length - 1 ? 'cur' : 'cmp' })), { id: 'n', label: '次数', cap: Math.max(2, mx), w: 62, h: 34 }), V.stack(ss.map((x, i) => ({ k: i, t: x === '' ? '空' : x, c: h.pop && i === ss.length - 1 ? 'cur' : 'vis', fs: 14 })), { id: 's', label: '外层拼到一半的文字', cap: Math.max(2, mx), w: 130, h: 34 }), V.chips([{ k: 'k', t: 'k = ' + k, c: h.kk ? 'cur' : '' }], { id: 'k' })], V.chips([...cur].map((c, i) => ({ k: i, t: c, c: col[i] || '' })), { id: 'cur', label: 'cur', w: 26, h: 32, gap: 3, round: 5, maxW: 560, fs: 15, empty: '（空）' })]);
        R.step('init', '从左往右读。cur 是当前这一层拼好的文字。', { v: { k, cur: '""' } });
        [...s].forEach((c, i) => {
          at = i;
          if (/\d/.test(c)) { k = k * 10 + +c; R.step('digit', `读到数字，k = ${k}。`, { kk: 1, v: { k } }); }
          else if (c === '[') { ns.push(k); ss.push(cur); const p = cur; cur = ''; col = []; k = 0; R.step('open', `碰到 [，把外面的“${p || '空'}”和次数 ${ns[ns.length - 1]} **存进栈**，里面重新开始。`, { k: 'new', v: { k, cur: '""' } }); }
          else if (c === ']') { R.step('close', `碰到 ]，这一层拼好了“${cur}”。取出次数和外层文字。`, { k: 'cmp', pop: 1 }); const t = ns.pop(), p = ss.pop(), C = ['ok', 'cmp', 'p', 'o']; col = [...p].map(() => 'vis'); for (let q = 0; q < t; q++) for (let z = 0; z < cur.length; z++) col.push(C[q % 4]); const u = cur; cur = p + cur.repeat(t); R.step('close', `“${p || '空'}” + “${u}” × ${t} = **${cur}**。`, { k: 'key', v: { cur: '"' + cur + '"' } }); }
          else { cur += c; col.push('cur'); R.step('char', `字母 ${c}，接到 cur 后面。`, { v: { cur: '"' + cur + '"' } }); col[col.length - 1] = ''; }
        });
        at = s.length; col = [...cur].map(() => 'ok'); R.step('end', `读完了，结果是 **${cur}**。`, { k: 'ok', v: { k: undefined } });
        return cur;
      },
    }],
  });

  AF.add({
    id: 'lc739', no: 739, title: '每日温度', slug: 'daily-temperatures', diff: 'mid', cat: 'lc-stack', tags: ['单调栈'],
    brief: '给出每天的气温，对每一天，求要等几天才会更暖和。等不到就是 0。',
    key: '==单调栈：栈里是还没等到更暖日子的人==。今天比栈顶暖，栈顶就等到了，弹出并记下天数。',
    idea: `
      暴力做法是对每一天往后找，O(n²)。换个角度：**不是我去找，而是等更暖的那天来通知我**。

      用一个栈存“还没等到”的日子（存下标）。新的一天来了：

      1. 如果比栈顶那天暖，栈顶就等到了：答案 = 今天 − 那天，弹出。
      2. 继续看新的栈顶，直到今天不比栈顶暖。
      3. 今天自己也开始等，入栈。

      栈里的温度从底到顶一定是**从高到低**的，所以叫单调栈。每个日子进栈一次、出栈一次，总共 O(n)。

      > “右边第一个比我大的”“左边第一个比我小的”这类问题，都用单调栈。
    `,
    cx: [['单调栈', 'O(n)', 'O(n)']],
    traps: ['栈里存**下标**，不是温度，因为要算隔了几天。', '一样高不算更暖，比较要用严格大于。'],
    qa: [['为什么两层循环还是 O(n)？', '内层 while 每执行一次就有一个元素出栈，而每个元素最多入栈一次，所以总次数不超过 2n。'], ['栈里为什么一定是递减的？', '如果新来的更大，会把比它小的都弹掉才入栈，所以下面的总是不小于上面的。']],
    rel: ['stack', 'lc84', 'lc42', 'lc239'],
    demos: [{
      name: '等更暖的一天', inputs: [{ key: 't', type: 'ints', label: '气温', def: [23, 24, 25, 21, 19, 22, 26, 23], min: 1, max: 10, lo: 1, hi: 60 }], gen: () => ({ t: U.ints(8, 10, 35) }), presets: [['越来越冷', { t: [30, 28, 25, 20, 15] }], ['最后一天最热', { t: [28, 25, 22, 20, 18, 30] }]], j: { m: 'dailyTemperatures', a: ['t'] },
      ref: ({ t }) => t.map((x, i) => { const j = t.findIndex((y, k) => k > i && y > x); return j < 0 ? 0 : j - i; }),
      code: J`
class Solution {
    public int[] dailyTemperatures(int[] t) {
        int[] ans = new int[t.length];
        Deque<Integer> st = new ArrayDeque<>();   // 还没等到的日子  //@init
        for (int i = 0; i < t.length; i++) {                         //@day
            while (!st.isEmpty() && t[i] > t[st.peek()]) {           //@cmp
                int j = st.pop();                                    //@pop
                ans[j] = i - j;                                      //@pop
            }
            st.push(i);                                              //@push
        }
        return ans;                                                  //@end
    }
}`,
      run(R, { t }) {
        const n = t.length, st = [], ans = Array(n).fill(null), P = 54; let i = -1; const mx = Math.max(...t), mn = Math.min(...t), H = 150, hh = (x) => 30 + ((x - mn) / Math.max(1, mx - mn)) * (H - 30);
        R.draw((h) => {
          const o = []; t.forEach((x, k) => o.push(S.bar('b' + k, k * P, 0, 40, hh(x), x + '°', { c: k === i ? 'cur' : h.j === k ? 'ok' : st.includes(k) ? 'cmp' : ans[k] ? 'ok' : k > i ? 'plain' : '' })));
          o.push(S.link('bs', -28, 3, (n - 1) * P + 28, 3, { c: 'base', z: 0 })); if (h.j != null) { const y1 = -hh(t[h.j]) - 26, y2 = -hh(t[i]) - 26, top = Math.min(y1, y2); o.push(S.link('ar', h.j * P, y1, i * P, y2, { arrow: 1, c: 'cur', bend: -30, p2: 4, z: 4 })); o.push(S.text('al', ((h.j + i) / 2) * P - 14, top - 22, `${i - h.j} 天`, { fs: 15, c: 'big red' })); }
          return [[V.join([[AF.block(o, { ext: [-30, -H - 62, (n - 1) * P + 30, 6] }), 0, 0], [V.arr(ans.map((x) => (x == null ? '' : x)), { id: 'an', w: 42, h: 36, gap: 12, hl: (k) => (h.j === k ? 'cur' : ans[k] != null ? 'ok' : '') }), 0, 40]]), V.stack(st.map((k) => ({ k, t: `第${k}天 ${t[k]}°`, c: h.top && k === st[st.length - 1] ? 'cur' : 'cmp', fs: 13, fk: 'b' + k })), { label: '还在等', cap: Math.max(4, Math.min(n, 6)), w: 96, h: 32 })]];
        });
        R.step('init', '黄色的是还没等到更暖日子的，放在栈里。下面一行是答案。', { v: {} });
        for (i = 0; i < n; i++) {
          R.step('day', `第 ${i} 天，${t[i]} 度。${st.length ? `栈顶是第 ${st[st.length - 1]} 天，${t[st[st.length - 1]]} 度。` : '栈是空的。'}`, { k: 'cmp', top: 1, v: { i } });
          while (st.length && t[i] > t[st[st.length - 1]]) { const j = st.pop(); ans[j] = i - j; R.step('cmp pop', `${t[i]} > ${t[j]}，第 ${j} 天**等到了**，等了 ${i} − ${j} = ${i - j} 天，弹出。`, { k: 'key', j, v: { j } }); }
          st.push(i); R.step('push', st.length > 1 ? `${t[i]} 不比 ${t[st[st.length - 2]]} 暖，第 ${i} 天也入栈等着。` : `第 ${i} 天入栈，开始等。`, { k: 'new', v: { j: undefined } });
        }
        i = n; const left = st.length; st.forEach((k) => (ans[k] = 0)); st.length = 0; R.step('end', `走完了，栈里剩下的 ${left} 天等不到，答案是 0。`, { k: 'ok', v: { i: undefined } });
        return ans;
      },
    }],
  });

  AF.add({
    id: 'lc84', no: 84, title: '柱状图中最大的矩形', short: '最大矩形', slug: 'largest-rectangle-in-histogram', diff: 'hard', cat: 'lc-stack', tags: ['单调栈'],
    brief: '一排宽度为 1 的柱子，求能框出的最大矩形面积。',
    key: '以每根柱子的高度为准，==向两边伸到第一根更矮的为止==。单调递增栈一次找齐左右边界。',
    idea: `
      最大矩形的高，一定等于某根柱子的高（否则还能再高）。所以枚举每根柱子当“最矮的那根”，看它能向左右伸多远。

      向左伸到第一根比它矮的，向右也一样。用**单调递增栈**，在弹出的那一刻两边同时知道：

      - 正准备入栈的 i 比栈顶矮，所以 **i 就是栈顶的右边界**。
      - 栈顶下面的那个，是它左边第一个更矮的，就是**左边界**。
      - 宽 = 右边界 − 左边界 − 1。

      最后补一根高度为 0 的柱子，让栈里剩下的全部弹出来结算。
    `,
    cx: [['单调栈', 'O(n)', 'O(n)'], ['暴力', 'O(n²)', 'O(1)']],
    traps: ['弹出后栈空了，说明左边没有更矮的，左边界是 −1。', '不要忘记末尾补 0，否则一路上升的柱子永远不会结算。'],
    qa: [['有相同高度的柱子会不会算错？', '不会漏。相同高度时，先弹出的那根算得偏小，但最后弹出的那根能覆盖完整的宽度。'], ['最大矩形（LC 85）怎么转化成这题？', '把 0/1 矩阵的每一行当作地面，向上数连续的 1 作为柱高，对每一行做一次本题。']],
    rel: ['lc739', 'lc42', 'stack'],
    demos: [{
      name: '弹出时结算', inputs: [{ key: 'heights', type: 'ints', label: '高度', def: [2, 1, 5, 6, 2, 3], min: 1, max: 9, lo: 0, hi: 12 }], gen: () => ({ heights: U.ints(7, 1, 9) }), presets: [['一路上升', { heights: [1, 2, 3, 4, 5] }], ['中间凹下去', { heights: [6, 5, 2, 5, 6, 5] }]],
      ref: ({ heights: a }) => { let b = 0; for (let i = 0; i < a.length; i++) for (let j = i, m = Infinity; j < a.length; j++) { m = Math.min(m, a[j]); b = Math.max(b, m * (j - i + 1)); } return b; },
      code: J`
class Solution {
    public int largestRectangleArea(int[] heights) {
        int n = heights.length, best = 0;
        Deque<Integer> st = new ArrayDeque<>();   // 下标，高度递增  //@init
        for (int i = 0; i <= n; i++) {
            int h = i == n ? 0 : heights[i];      // 末尾补一根 0    //@cur
            while (!st.isEmpty() && heights[st.peek()] > h) {       //@cmp
                int mid = st.pop();                                 //@pop
                int left = st.isEmpty() ? -1 : st.peek();           //@pop
                best = Math.max(best, heights[mid] * (i - left - 1));  //@area
            }
            st.push(i);                                             //@push
        }
        return best;                                                //@end
    }
}`,
      run(R, { heights: a }) {
        const n = a.length, st = [], P = 58, mx = Math.max(1, ...a), H = 190, u = H / mx; let best = 0, bb = null, i = -1; const hh = (x) => Math.max(4, x * u);
        R.draw((h) => {
          const o = []; [...a, 0].forEach((x, k) => { if (k === n && i < n && !h.z) return; o.push(S.bar('b' + k, k * P, 0, P - 2, hh(x), x, { c: k === i ? 'cur' : h.mid === k ? 'ok' : st.includes(k) ? 'cmp' : k > i ? 'plain' : 'wall' })); o.push(S.text('i' + k, k * P, 17, k, { fs: 12, c: 'idx' })); });
          o.push(S.link('bs', -34, 3, n * P + 34, 3, { c: 'base', z: 0 })); const q = h.rect || (h.end && bb); if (q) o.push(S.path('area', `M${q.l * P - P / 2} 0V${-hh(q.h)}H${q.r * P + P / 2}V0Z`.replace('V', 'L' + (q.l * P - P / 2) + ' ').replace('H', 'L').replace(/L(-?[\d.]+)V0Z/, (_, x) => `L${x} ${-hh(q.h)}L${x} 0Z`), { c: 'area' + (h.end ? ' ok' : ''), z: 3, ext: [q.l * P - P / 2, -hh(q.h), q.r * P + P / 2, 0] }));
          return [[AF.block(o, { ext: [-36, -H - 28, n * P + 36, 26] }), V.stack(st.map((k) => ({ k, t: `${k}：高 ${a[k] ?? 0}`, c: h.top && k === st[st.length - 1] ? 'cur' : 'cmp', fs: 13, fk: 'b' + k })), { label: '高度递增的栈', cap: Math.max(4, Math.min(n + 1, 6)), w: 88, h: 32 })], V.chips([{ k: 'b', t: `best = ${best}`, c: best ? 'ok' : '' }, h.eq ? { k: 'e', t: h.eq, c: 'cmp' } : null].filter(Boolean), { id: 'b' })];
        });
        R.step('init', '栈里放柱子的下标，从底到顶一根比一根高。', { v: { best } });
        for (i = 0; i <= n; i++) {
          const x = i === n ? 0 : a[i], tp = st[st.length - 1];
          R.step('cur', i === n ? '补一根高度为 0 的柱子，让栈里剩下的全部结算。' : `来到第 ${i} 根，高 ${x}。${tp == null ? '栈是空的。' : a[tp] > x ? `比栈顶的 ${a[tp]} **矮**，栈顶没法再往右伸了。` : `不比栈顶的 ${a[tp]} 矮，栈顶还能往右伸。`}`, { k: 'cmp', top: 1, v: { i, h: x, mid: undefined, left: undefined } });
          while (st.length && a[st[st.length - 1]] > x) {
            const mid = st.pop(), left = st.length ? st[st.length - 1] : -1, w = i - left - 1, s = a[mid] * w, up = s > best; if (up) { best = s; bb = { l: left + 1, r: i - 1, h: a[mid] }; }
            R.step('cmp pop area', `弹出第 ${mid} 根（高 ${a[mid]}）：右边到 ${i}，左边到 ${left}，宽 ${w}。面积 ${a[mid]} × ${w} = **${s}**${up ? '，目前最大' : ''}。`, { k: up ? 'key' : 'swap', mid, rect: { l: left + 1, r: i - 1, h: a[mid] }, eq: `${a[mid]} × ${w} = ${s}`, v: { mid, left, best } });
          }
          st.push(i); if (i < n) R.step('push', `第 ${i} 根入栈，等着找它的右边界。`, { k: 'new', v: { mid: undefined, left: undefined } });
        }
        st.length = 0; R.step('end', `最大面积是 **${best}**。`, { k: 'ok', end: 1, v: { i: undefined, h: undefined, mid: undefined, left: undefined } });
        return best;
      },
    }],
  });
})();

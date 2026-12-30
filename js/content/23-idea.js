/* 算法思想：递归、动态规划、背包、贪心、回溯、前缀和、位运算、数论小工具 */
(function () {
  'use strict';
  const AF = window.AF, { V, S, U } = AF, J = String.raw;

  /* ================= 递归 · 汉诺塔 ================= */
  AF.add({
    id: 'recursion', title: '递归与汉诺塔', short: '递归', cat: 'idea', tags: ['递归', '分治', '调用栈'],
    brief: '把 n 个盘子从 A 搬到 C，每次只能搬一个，大盘不能压小盘。它是理解递归最好的例子。',
    key: '写递归只想三件事：==这个函数做什么、什么时候停、怎么用更小的自己拼出答案==。不要在脑子里一层层展开。',
    idea: `
      先把函数的意思说清楚：\`move(n, a, b, c)\` 表示“把 a 上面的 n 个盘子，借助 b，搬到 c”。

      **相信它能做到**，然后用它来解决更大的问题：

      1. 上面 n - 1 个先搬到中转柱 b：\`move(n - 1, a, c, b)\`。
      2. 最大的那个直接搬到 c。
      3. 再把 n - 1 个从 b 搬到 c：\`move(n - 1, b, a, c)\`。

      **什么时候停**：只剩 1 个盘子，直接搬。

      > 计算机怎么记得每一层做到哪了？靠**调用栈**。每次调用压进去一层，返回时弹出，接着做上一层剩下的事。动画右边就是它。
    `,
    cx: [['汉诺塔', 'O(2ⁿ)', 'O(n)', '步数是 2ⁿ - 1，空间是递归深度']],
    traps: ['忘写终止条件，或者每次递归没有让问题变小，都会栈溢出。', '递归太深（通常过万层）也会 `StackOverflowError`，要改成循环加显式栈。', '同一个子问题反复算（比如斐波那契）时，要加记忆化。'],
    qa: [['递归的空间复杂度怎么算？', '看最大递归深度，乘以每层用的额外空间。和总调用次数无关，因为返回后栈帧就释放了。'], ['递归的时间复杂度怎么算？', '画出递归树，把每个节点自己做的事加起来。分治型 T(n) = a·T(n/b) + f(n) 可以用主定理。'], ['任何递归都能改成循环吗？', '能。尾递归直接变成循环，其他的用一个显式的栈保存现场。']],
    rel: ['dp', 'mergesort', 'traversal', 'backtrack'],
    demos: [{
      name: '搬盘子', inputs: [{ key: 'n', type: 'int', label: '盘子数', def: 3, min: 1, max: 4 }], gen: () => ({ n: U.rnd(2, 4) }),
      j: { m: 'hanoi' }, ref: ({ n }) => { const o = []; (function f(k, a, b, c) { if (!k) return; f(k - 1, a, c, b); o.push(a + '->' + c); f(k - 1, b, a, c); })(n, 'A', 'B', 'C'); return o; },
      code: J`
List<String> hanoi(int n) {
    List<String> steps = new ArrayList<>();
    move(n, 'A', 'B', 'C', steps);
    return steps;                          //@end
}

/** 把 a 上面的 n 个盘子，借助 b，搬到 c */
void move(int n, char a, char b, char c, List<String> steps) {
    if (n == 1) {                          //@base
        steps.add(a + "->" + c);           //@base
        return;                            //@base
    }
    move(n - 1, a, c, b, steps);           //@top
    steps.add(a + "->" + c);               //@big
    move(n - 1, b, a, c, steps);           //@rest
}`,
      run(R, { n }) {
        const N = ['A', 'B', 'C'], peg = [U.range(n, (i) => n - i), [], []], st = [], out = [], X = (j) => j * 156, PH = n * 26 + 40;
        R.draw((h) => {
          const o = [];
          [0, 1, 2].forEach((j) => { o.push(S.path('peg' + j, `M${X(j) - 5} ${-PH}L${X(j) + 5} ${-PH}L${X(j) + 5} 0L${X(j) - 5} 0Z`, { c: 'wood', z: 0 }), S.text('pn' + j, X(j), 30, N[j], { fs: 18, c: h.to === j ? 'big red' : h.from === j ? 'big blu' : 'label' })); peg[j].forEach((d, i) => o.push(S.cell('dk' + d, X(j), -13 - i * 26, d, { w: 42 + d * 24, h: 24, round: 8, c: 'disk' + (d - 1) + (h.d === d ? ' hot' : ''), arc: PH + 10 - i * 14, fs: 14 }))); });
          o.push(S.path('floor', `M${-76} 0L${X(2) + 76} 0L${X(2) + 76} 10L-76 10Z`, { c: 'wood', z: 0 }));
          return [[AF.block(o, { ext: [-80, -PH - 60, X(2) + 80, 42] }), V.calls(st.map((s) => `搬 ${s[0]} 个 ${s[1]}→${s[3]}`), { w: 118, cap: n, h: 30 })], V.chips([{ k: 'c', t: `已经搬了 ${out.length} 步`, c: out.length ? 'ok' : '' }, { k: 'm', t: `最少 ${2 ** n - 1} 步` }], { id: 'cnt' })];
        });
        const go = (k, a, b, c) => {
          st.push([k, N[a], N[b], N[c]]);
          const mv = () => { const d = peg[a].pop(); peg[c].push(d); out.push(N[a] + '->' + N[c]); return d; };
          if (k === 1) { const d = mv(); R.step('base', `只剩 1 个，直接把 ${d} 号盘从 ${N[a]} 搬到 ${N[c]}。`, { k: 'swap', d, from: a, to: c, v: { n: k, a: N[a], b: N[b], c: N[c] } }); st.pop(); return; }
          R.step('top', `要把 ${k} 个从 ${N[a]} 搬到 ${N[c]}：先把上面 ${k - 1} 个搬到 ${N[b]} 让路。`, { from: a, to: b, v: { n: k, a: N[a], b: N[b], c: N[c] } });
          go(k - 1, a, c, b);
          const d = mv(); R.step('big', `路让开了，把最大的 ${d} 号盘从 ${N[a]} 搬到 ${N[c]}。`, { k: 'swap', d, from: a, to: c, v: { n: k, a: N[a], b: N[b], c: N[c] } });
          R.step('rest', `再把刚才那 ${k - 1} 个从 ${N[b]} 搬到 ${N[c]}。`, { from: b, to: c });
          go(k - 1, b, a, c); st.pop();
        };
        R.step(null, `把 ${n} 个盘子从 A 搬到 C，大盘不能压在小盘上面。`, { v: {} });
        go(n, 0, 1, 2);
        R.step('end', `搬完了，一共 ${out.length} 步，正好是 2 的 ${n} 次方减 1。`, { k: 'ok', to: 2, v: { n: undefined, a: undefined, b: undefined, c: undefined } });
        return out;
      },
    }],
  });

  /* ================= 动态规划入门 ================= */
  const fibTree = (n) => { let c = 0; const mk = (k) => { const t = { id: 'f' + c++, v: 'f(' + k + ')', n: k, kids: [] }; if (k > 1) t.kids = [mk(k - 1), mk(k - 2)]; return t; }; return mk(n); };
  const fibN = (n) => { let a = 0, b = 1; for (let i = 0; i < n; i++) [a, b] = [b, a + b]; return a; };
  AF.add({
    id: 'dp', title: '动态规划入门', short: '动态规划', cat: 'idea', tags: ['动态规划', '记忆化', '递推'],
    brief: '从斐波那契数列看动态规划是怎么来的：先写递归，发现重复计算，把结果记下来，最后改成从小到大填表。',
    key: '==动态规划 = 递归 + 不重复算==。五步：定义状态 → 写转移 → 定初值 → 定顺序 → 找答案。',
    idea: `
      三种写法是同一个思路的三个阶段，依次点上面的三个动画：

      1. **暴力递归**：直接按定义写，同一个 f(k) 被算了很多遍。
      2. **记忆化搜索**：算过的存进数组，再问就直接返回。
      3. **递推填表**：既然小的总是先算好，那就从小到大循环，连递归都不要。

      遇到一道 DP 题，按五步走：

      1. **状态**：\`dp[i]\` 表示什么？用一句完整的话说清楚。这一步最重要。
      2. **转移**：站在 \`dp[i]\`，最后一步有几种可能？每种从哪个更小的状态来？
      3. **初值**：最小的情况是多少？
      4. **顺序**：保证算 \`dp[i]\` 时，它依赖的都已经算好。
      5. **答案**：是 \`dp[n]\`，还是所有 \`dp[i]\` 的最大值？

      > 想不出转移时，先老老实实写暴力递归。递归函数的参数就是状态，递归式就是转移。
    `,
    cxh: '写法', cx: [['暴力递归', 'O(1.618ⁿ)', 'O(n)', '重复计算'], ['记忆化', 'O(n)', 'O(n)'], ['填表', 'O(n)', 'O(n)'], ['滚动变量', 'O(n)', 'O(1)', '只留前两个']],
    traps: ['状态定义不清楚就开始写转移，十有八九会乱。', '求方案数时初值常常是 `dp[0] = 1`（什么都不选也是一种方案），求最值时通常是 0 或无穷大。', '空间压缩后遍历方向可能要改变，先写对二维再压缩。'],
    qa: [['什么样的问题能用动态规划？', '两个条件：有**重叠子问题**（同一个小问题会被多次用到），有**最优子结构**（大问题的最优解由小问题的最优解组成），并且小问题一旦算出就不受后面影响（无后效性）。'], ['记忆化搜索和递推哪个好？', '记忆化好写，只算用得到的状态；递推没有递归开销，还能压缩空间。复杂度相同，先写自己有把握的。'], ['动态规划和贪心的区别？', '贪心每一步只做当前最优的选择，不回头；动态规划会比较所有选择。贪心需要证明，动态规划更通用。'], ['动态规划和分治的区别？', '分治的子问题互不重叠（如归并排序），动态规划的子问题会重叠，所以要存下来。']],
    rel: ['lc70', 'lc198', 'knapsack', 'recursion'],
    demos: [{
      name: '1 暴力递归', cls: 'Demo', inputs: [{ key: 'n', type: 'int', def: 5, min: 1, max: 6 }], gen: () => ({ n: U.rnd(3, 6) }), j: { m: 'fib' }, ref: ({ n }) => fibN(n),
      code: J`
int fib(int n) {
    if (n <= 1) return n;            //@base
    int a = fib(n - 1);              //@left
    int b = fib(n - 2);              //@right
    return a + b;                    //@ret
}`,
      run(R, { n }) {
        const T = fibTree(n), vis = new Set(), val = {}, seen = {}, cnt = {}; let calls = 0;
        R.draw((h) => [V.ntree(T, { visible: vis, dx: 46, dy: 58, w: 42, h: 30, hl: (id) => (h.at === id ? 'cur' : seen[id] ? (val[id] != null ? 'o' : 'o') : val[id] != null ? 'ok' : 'vis'), fmt: (t) => (val[t.id] != null ? val[t.id] : t.v), sub: (id) => null }), V.chips(U.range(n + 1, (k) => ({ k, t: `f(${k}) 算了 ${cnt[k] || 0} 次`, c: cnt[k] > 1 ? 'o' : '' })), { id: 'ct', fs: 13, h: 30, gap: 6 })]);
        const go = (t) => {
          vis.add(t.id); calls++; cnt[t.n] = (cnt[t.n] || 0) + 1; const rep = cnt[t.n] > 1; if (rep) seen[t.id] = 1;
          if (t.n <= 1) { val[t.id] = t.n; R.step('base', `f(${t.n}) 直接等于 ${t.n}。${rep ? `这已经是第 ${cnt[t.n]} 次算它了。` : ''}`, { at: t.id, v: { n: t.n } }); return t.n; }
          R.step('left', `要算 f(${t.n})，先算 f(${t.n - 1})。${rep ? `**f(${t.n}) 之前算过，又从头算一遍**，这就是浪费。` : ''}`, { k: rep ? 'bad' : 'step', at: t.id, v: { n: t.n } });
          const a = go(t.kids[0]); R.step('right', `回到 f(${t.n})，再算 f(${t.n - 2})。`, { at: t.id, v: { n: t.n } });
          const b = go(t.kids[1]); val[t.id] = a + b; R.step('ret', `f(${t.n}) = ${a} + ${b} = ${a + b}。`, { k: 'new', at: t.id, v: { n: t.n } }); return a + b;
        };
        R.step(null, `f(${n}) = f(${n - 1}) + f(${n - 2})，照着定义写递归。橙色表示重复计算。`, { v: {} });
        const r = go(T);
        R.step(null, `答案是 ${r}，一共调用了 **${calls} 次**。n 每加 1，次数大约变成 1.6 倍。`, { k: 'ok', v: { n: undefined } });
        return r;
      },
    }, {
      name: '2 记忆化', cls: 'Demo2', inputs: [{ key: 'n', type: 'int', def: 6, min: 1, max: 7 }], gen: () => ({ n: U.rnd(4, 7) }), j: { m: 'fib' }, ref: ({ n }) => fibN(n),
      code: J`
int fib(int n) {
    return go(n, new Integer[n + 1]);
}

int go(int n, Integer[] memo) {
    if (n <= 1) return n;                         //@base
    if (memo[n] != null) return memo[n];          //@hit
    int a = go(n - 1, memo);                      //@left
    int b = go(n - 2, memo);                      //@right
    return memo[n] = a + b;                       //@save
}`,
      run(R, { n }) {
        const mk = (k, id) => ({ id, v: 'f(' + k + ')', n: k, kids: [] }); let c = 0;
        const T = mk(n, 'r'); let t = T; while (t.n > 1) { const a = mk(t.n - 1, 'L' + c), b = mk(t.n - 2, 'R' + c); c++; t.kids = [a, b]; t = a; }
        const vis = new Set(), val = {}, hit = {}, memo = Array(n + 1).fill(''); let calls = 0;
        R.draw((h) => [V.ntree(T, { visible: vis, dx: 62, dy: 50, w: 42, h: 30, hl: (id) => (h.at === id ? 'cur' : hit[id] ? 'p' : val[id] != null ? 'ok' : 'vis'), fmt: (q) => (val[q.id] != null ? val[q.id] : q.v) }), V.arr(memo, { id: 'mm', label: 'memo', w: 46, h: 40, hl: h.mh, from: h.from })]);
        const go = (q) => {
          vis.add(q.id); calls++;
          if (q.n <= 1) { val[q.id] = q.n; R.step('base', `f(${q.n}) 直接等于 ${q.n}。`, { at: q.id, v: { n: q.n } }); return q.n; }
          if (memo[q.n] !== '') { val[q.id] = memo[q.n]; hit[q.id] = 1; R.step('hit', `f(${q.n}) 算过了，**直接从表里拿 ${memo[q.n]}**，下面整棵子树都省了。`, { k: 'key', at: q.id, mh: { [q.n]: 'cur' }, v: { n: q.n } }); return memo[q.n]; }
          R.step('left', `f(${q.n}) 没算过，先算 f(${q.n - 1})。`, { at: q.id, v: { n: q.n } });
          const a = go(q.kids[0]); R.step('right', `回到 f(${q.n})，再要 f(${q.n - 2})。`, { at: q.id, v: { n: q.n } });
          const b = go(q.kids[1]); val[q.id] = memo[q.n] = a + b;
          R.step('save', `f(${q.n}) = ${a} + ${b} = ${a + b}，**记进表里**。`, { k: 'new', at: q.id, mh: { [q.n]: 'ok' }, from: { [q.n]: 'nt:' + q.id }, v: { n: q.n } }); return a + b;
        };
        R.step(null, '加一张 memo 表，算过的就记下来。紫色表示直接查表得到。', { v: {} });
        const r = go(T);
        R.step(null, `答案 ${r}，只调用了 **${calls} 次**。递归树从一大片变成了一条线。`, { k: 'ok', v: { n: undefined } });
        return r;
      },
    }, {
      name: '3 填表', cls: 'Demo3', inputs: [{ key: 'n', type: 'int', def: 9, min: 1, max: 12 }], gen: () => ({ n: U.rnd(6, 12) }), j: { m: 'fib' }, ref: ({ n }) => fibN(n),
      code: J`
int fib(int n) {
    int[] dp = new int[n + 1];           //@init
    dp[1] = 1;                           //@init
    for (int i = 2; i <= n; i++) {
        dp[i] = dp[i - 1] + dp[i - 2];   //@step
    }
    return dp[n];                        //@end
}`,
      run(R, { n }) {
        const dp = Array(n + 1).fill(''), w = 46;
        R.draw((h) => { const b = V.arr(dp, { id: 'd', label: 'dp', w, h: 46, hl: h.hl }); if (h.i) [1, 2].forEach((k) => b.shapes.push(S.link('fr' + k, (h.i - k) * 54, -25, h.i * 54, -25, { arrow: 1, bend: k === 1 ? -26 : -60, p1: 4, p2: 6, c: 'p' }))); b.ext = [-30, -74, n * 54 + 30, 30]; return [b]; });
        dp[0] = 0; dp[1] = 1;
        R.step('init', '最小的两个直接写进去：dp[0] = 0，dp[1] = 1。', { hl: { 0: 'ok', 1: 'ok' }, v: {} });
        for (let i = 2; i <= n; i++) { dp[i] = dp[i - 1] + dp[i - 2]; R.step('step', `dp[${i}] = dp[${i - 1}] + dp[${i - 2}] = ${dp[i - 1]} + ${dp[i - 2]} = **${dp[i]}**。`, { k: 'new', i, hl: { [i]: 'cur', [i - 1]: 'p', [i - 2]: 'p' }, v: { i } }); }
        R.step('end', `答案在最后一格：${dp[n]}。每次只用到前两格，所以还可以只留两个变量。`, { k: 'ok', hl: { [n]: 'ok' }, v: { i: undefined } });
        return dp[n];
      },
    }],
  });

  /* ================= 背包 ================= */
  const bagIn = (cap) => [{ key: 'w', type: 'ints', label: '重量', def: [2, 3, 4, 5], min: 1, max: 5, lo: 1, hi: 12 }, { key: 'v', type: 'ints', label: '价值', def: [3, 4, 5, 7], min: 1, max: 5, lo: 1, hi: 99 }, { key: 'cap', type: 'int', label: '背包容量', def: cap, min: 1, max: 12 }];
  const bagCk = (x) => (x.w.length === x.v.length ? '' : '重量和价值的个数要一样');
  const bagGen = () => { const n = U.rnd(3, 4); return { w: U.ints(n, 1, 5), v: U.ints(n, 1, 9), cap: U.rnd(6, 10) }; };
  const bag01 = ({ w, v, cap }) => { let b = 0; for (let m = 0; m < 1 << w.length; m++) { let a = 0, s = 0; w.forEach((x, i) => { if (m >> i & 1) { a += x; s += v[i]; } }); if (a <= cap) b = Math.max(b, s); } return b; };
  const bagRow = (key, fwd) => ({
    gen: bagGen, check: bagCk, inputs: bagIn(8),
    run(R, { w, v, cap }) {
      const n = w.length, dp = Array(cap + 1).fill(0), used = new Set(), W = 46;
      R.draw((h) => {
        const b = V.arr(dp, { id: 'd', label: 'dp', w: 42, h: 44, gap: 6, hl: (j) => (h.j === j ? 'cur' : h.src === j ? 'p' : used.has(j) ? 'ok' : '') });
        if (h.j != null && h.src != null) b.shapes.push(S.link('src', h.src * 48, -24, h.j * 48, -24, { arrow: 1, bend: -(26 + (h.j - h.src) * 5), p1: 4, p2: 6, c: 'p', label: '+' + v[h.i] }));
        b.ext = [-30, -78, cap * 48 + 30, 30];
        return [V.chips(w.map((x, i) => ({ k: i, t: `重 ${x} 值 ${v[i]}`, c: i === h.i ? 'cur' : i < h.i ? 'dim' : '' })), { id: 'it', label: '物品', round: 8 }), b, V.chips([{ k: 'o', t: '白色：还没考虑这件物品的旧值', c: '' }, { k: 'n', t: '绿色：已经考虑过的新值', c: 'ok' }], { id: 'lg', fs: 13, h: 28 })];
      });
      R.step('init', `dp[j] 表示容量为 j 时能装的最大价值，一开始都是 0。`, { v: { cap } });
      for (let i = 0; i < n; i++) {
        used.clear();
        R.step('item', `考虑重 ${w[i]}、值 ${v[i]} 的物品${fwd ? '，它可以拿很多次。容量**从小到大**算' : '，它只能拿一次。容量**从大到小**算'}。`, { k: 'key', i, v: { i, j: undefined } });
        const js = fwd ? U.range(Math.max(0, cap - w[i] + 1), (k) => w[i] + k) : U.range(Math.max(0, cap - w[i] + 1), (k) => cap - k);
        for (const j of js) {
          const s = j - w[i], take = dp[s] + v[i], old = dp[j], isNew = used.has(s);
          dp[j] = Math.max(old, take); used.add(j);
          R.step('set', `容量 ${j}：不拿是 ${old}，拿的话是 dp[${s}] + ${v[i]} = ${take}，取 **${dp[j]}**。${isNew && take > old ? '来源是绿色的新值，等于**又拿了一件**同样的。' : ''}`, { k: take > old ? 'new' : 'step', i, j, src: s, v: { i, j } });
        }
        if (!js.length) R.step('set', `它比背包还重，装不下，跳过。`, { k: 'bad', i });
      }
      R.step('end', `容量 ${cap} 能装的最大价值是 **${dp[cap]}**。`, { k: 'ok', j: cap, v: { i: undefined, j: undefined } });
      return dp[cap];
    },
  });
  AF.add({
    id: 'knapsack', title: '背包问题', cat: 'idea', tags: ['动态规划', '0/1 背包', '完全背包'],
    brief: '背包容量有限，每件东西有重量和价值，怎么装最值钱？很多看起来无关的题，换个说法就是背包。',
    key: '`dp[i][j]` = 前 i 件、容量 j 的最大价值 = ==max(不拿, 拿)==。压成一维后：==每件只能拿一次就倒着算，可以重复拿就正着算==。',
    idea: `
      **0/1 背包**：每件最多拿一次。对第 i 件物品只有两种选择：

      - 不拿：\`dp[i-1][j]\`，就是上面那一格。
      - 拿：先腾出 \`w[i]\` 的容量，再加上它的价值，\`dp[i-1][j-w[i]] + v[i]\`。

      **压成一维**：每行只依赖上一行，用一个数组反复覆盖。要保证用到的 \`dp[j - w]\` 还是上一行的旧值，所以 j 必须**从大到小**。

      **完全背包**：每件可以拿无限次。“拿”之后还能继续拿同一件，所以来源就是本行的新值，j **从小到大**。

      > 换个说法就是背包：能不能选出一些数凑成一半（LC 416，0/1 背包），最少几枚硬币凑出金额（LC 322，完全背包），有几种凑法（LC 518，把 max 换成加法）。
    `,
    cxh: '写法', cx: [['二维', 'O(n·C)', 'O(n·C)', 'C 是背包容量'], ['一维', 'O(n·C)', 'O(C)']],
    traps: ['0/1 背包压成一维后正着算，会把同一件物品拿很多次。', '“恰好装满”和“不超过容量”的初值不同：恰好装满时，除 `dp[0]` 外都要设为负无穷。', '复杂度里的 C 是数值大小，容量很大时（比如 10⁹）这个方法用不了。'],
    qa: [['0/1 背包的一维写法，为什么 j 要从大到小？', '`dp[j]` 要用 `dp[j-w]` 的**上一行**的值。从大到小时，`dp[j-w]` 还没被这一轮覆盖，仍是旧值，保证每件只用一次。'], ['求组合数和求排列数，循环顺序有什么区别？', '外层物品、内层容量，得到组合数（不计顺序，LC 518）；外层容量、内层物品，得到排列数（计顺序，LC 377）。']],
    rel: ['dp', 'lc416', 'lc322', 'lc279'],
    demos: [{
      name: '0/1 背包：二维表', cls: 'Demo', inputs: [{ ...bagIn(7)[0], def: [2, 3, 4], max: 4 }, { ...bagIn(7)[1], def: [3, 4, 6], max: 4 }, { ...bagIn(7)[2], max: 10 }], gen: () => { const g = bagGen(); return { w: g.w.slice(0, 3), v: g.v.slice(0, 3), cap: U.rnd(5, 8) }; }, check: bagCk, ref: bag01, j: { m: 'knapsack' },
      code: J`
int knapsack(int[] w, int[] v, int cap) {
    int n = w.length;
    int[][] dp = new int[n + 1][cap + 1];             //@init
    for (int i = 1; i <= n; i++) {
        for (int j = 0; j <= cap; j++) {
            dp[i][j] = dp[i - 1][j];          // 不拿  //@skip
            if (j >= w[i - 1])                        //@cmp
                dp[i][j] = Math.max(dp[i][j],         //@cmp
                    dp[i - 1][j - w[i - 1]] + v[i - 1]); // 拿 //@cmp
        }
    }
    return dp[n][cap];                                //@end
}`,
      run(R, { w, v, cap }) {
        const n = w.length, dp = U.range(n + 1, (i) => Array(cap + 1).fill(i ? '' : 0));
        R.draw((h) => [V.grid(dp, { w: 42, gap: 5, colHead: U.range(cap + 1), rowHead: U.range(n + 1, (i) => (i ? `重${w[i - 1]} 值${v[i - 1]}` : '没有物品')), title: '背包容量 →', rowc: (i) => (i && i === h.i ? 'cur' : ''), colc: (j) => (j === h.j ? 'cur' : ''), hl: (r, c) => (h.i === r && h.j === c ? 'cur' : (h.a && h.a[0] === r && h.a[1] === c) || (h.b && h.b[0] === r && h.b[1] === c) ? 'p' : h.pk && h.pk[r + ',' + c] ? 'ok' : ''), arrows: [h.a && { k: 'a', f: h.a, t: [h.i, h.j] }, h.b && { k: 'b', f: h.b, t: [h.i, h.j], label: '+' + v[h.i - 1], c: 'cur' }].filter(Boolean), path: h.path })]);
        R.step('init', '第 0 行表示一件都没有，价值都是 0。每一格的问题是：只考虑前几件、容量这么大，最多值多少？', { v: { cap } });
        for (let i = 1; i <= n; i++) for (let j = 0; j <= cap; j++) {
          const a = dp[i - 1][j];
          if (j < w[i - 1]) { dp[i][j] = a; R.step('skip', `容量 ${j} 装不下重 ${w[i - 1]} 的物品，只能照抄上面的 ${a}。`, { i, j, a: [i - 1, j], v: { i, j } }); }
          else { const b = dp[i - 1][j - w[i - 1]] + v[i - 1]; dp[i][j] = Math.max(a, b); R.step('skip cmp', `不拿是 ${a}；拿的话先腾出 ${w[i - 1]}，${dp[i - 1][j - w[i - 1]]} + ${v[i - 1]} = ${b}。取 **${dp[i][j]}**。`, { k: 'cmp', i, j, a: [i - 1, j], b: [i - 1, j - w[i - 1]], v: { i, j } }); }
        }
        const pk = {}, path = [[n, cap]], got = []; let c = cap;
        for (let i = n; i > 0; i--) { pk[i + ',' + c] = 1; if (dp[i][c] !== dp[i - 1][c]) { got.unshift(i); c -= w[i - 1]; } path.push([i - 1, c]); }
        pk['0,' + c] = 1;
        R.step('end', `右下角就是答案 **${dp[n][cap]}**。倒着看，和上面一格不同就说明拿了：拿的是第 ${got.join('、') || '（一件都没拿）'} 件。`, { k: 'ok', pk, path, v: { i: undefined, j: undefined } });
        return dp[n][cap];
      },
    }, {
      name: '0/1 背包：一维倒序', cls: 'Demo2', ref: bag01, j: { m: 'knapsack' }, ...bagRow('a', false),
      code: J`
int knapsack(int[] w, int[] v, int cap) {
    int[] dp = new int[cap + 1];                          //@init
    for (int i = 0; i < w.length; i++)                    //@item
        for (int j = cap; j >= w[i]; j--)   // 从大到小    //@item
            dp[j] = Math.max(dp[j], dp[j - w[i]] + v[i]); //@set
    return dp[cap];                                       //@end
}`,
    }, {
      name: '完全背包：一维正序', cls: 'Demo3', ref: ({ w, v, cap }) => { const f = U.range(cap + 1, () => 0); for (let c = 1; c <= cap; c++) w.forEach((x, i) => { if (x <= c) f[c] = Math.max(f[c], f[c - x] + v[i]); f[c] = Math.max(f[c], f[c - 1]); }); return f[cap]; }, j: { m: 'knapsack' }, ...bagRow('b', true),
      code: J`
int knapsack(int[] w, int[] v, int cap) {
    int[] dp = new int[cap + 1];                          //@init
    for (int i = 0; i < w.length; i++)                    //@item
        for (int j = w[i]; j <= cap; j++)   // 从小到大    //@item
            dp[j] = Math.max(dp[j], dp[j - w[i]] + v[i]); //@set
    return dp[cap];                                       //@end
}`,
    }],
  });

  /* ================= 贪心 ================= */
  const rowsOf = (list) => { const ends = []; return list.map((x) => { let r = ends.findIndex((e) => e <= x[0]); if (r < 0) { r = ends.length; ends.push(0); } ends[r] = x[1] + 0.01; return r; }); };
  AF.add({
    id: 'greedy', title: '贪心：活动安排', short: '贪心', cat: 'idea', tags: ['贪心', '区间', '排序'],
    brief: '一间会议室，很多场会，时间有重叠。最多能安排几场？每次都选最早结束的那场就行。',
    key: '==按结束时间排序，能接上就选==。贪心的难点不是写代码，是证明“局部最优能得到全局最优”。',
    idea: `
      贪心就是每一步都做眼前最好的选择，而且**不反悔**。

      那什么是“眼前最好”？

      - 选最早**开始**的？它可能一直开到晚上，不行。
      - 选**最短**的？它可能正好卡在两场会中间，不行。
      - 选最早**结束**的？它给后面留的时间最多，可以。

      **证明（交换论证）**：任取一个最优方案，把它的第一场换成最早结束的那场。因为结束得更早或一样早，后面的会都不受影响，场数不变，仍是最优。所以第一场选最早结束的，一定不亏。后面同理。

      > 拿不准贪心对不对，就试着举反例。硬币面额是 1、5、11，凑 15：贪心拿 11 + 1 + 1 + 1 + 1 要 5 枚，而 5 + 5 + 5 只要 3 枚。
    `,
    cx: [['排序 + 扫描', 'O(n log n)', 'O(log n)', '空间是排序用的栈']],
    traps: ['区间题先想清楚按左端点还是右端点排序：选最多不重叠用右端点，合并区间用左端点。', '端点相等算不算重叠，看题目怎么规定。'],
    qa: [['怎么证明一个贪心是对的？', '常用两种：交换论证（把最优解一步步换成贪心解，结果不变差），或者归纳法（贪心每一步都不落后于最优解）。'], ['按最短时间排序为什么不对？', '反例：[1,5]、[4,7]、[6,10]。最短的是 [4,7]，选了它就只能安排 1 场，而另外两场可以都安排。']],
    rel: ['lc55', 'lc763', 'lc56', 'dp'],
    demos: [{
      name: '会议室', inputs: [{ key: 'meetings', type: 'json', label: '会议 [开始, 结束]', def: [[1, 4], [3, 5], [0, 6], [5, 7], [3, 9], [6, 10], [8, 11], [12, 14]], min: 1, max: 9, check: (v) => (Array.isArray(v) && v.every((p) => Array.isArray(p) && p.length === 2 && p.every(Number.isInteger) && p[0] >= 0 && p[1] <= 16 && p[0] < p[1]) ? '' : '每场写成 [开始, 结束]，时间在 0 到 16 之间') }],
      gen: () => ({ meetings: U.range(U.rnd(6, 8), () => { const a = U.rnd(0, 11); return [a, a + U.rnd(1, 5)]; }) }), presets: [['最短的反而不能选', { meetings: [[1, 5], [4, 7], [6, 10]] }]],
      j: { m: 'maxMeetings' }, ref: ({ meetings: a }) => { let b = 0; for (let m = 0; m < 1 << a.length; m++) { const s = a.filter((_, i) => m >> i & 1).sort((x, y) => x[0] - y[0]); if (s.every((x, i) => !i || x[0] >= s[i - 1][1])) b = Math.max(b, s.length); } return b; },
      code: J`
int maxMeetings(int[][] meetings) {
    int[][] a = meetings.clone();
    Arrays.sort(a, (x, y) -> Integer.compare(x[1], y[1])); //@sort
    int count = 0, end = Integer.MIN_VALUE;                //@init
    for (int[] m : a) {
        if (m[0] >= end) {                                 //@cmp
            count++;                                       //@take
            end = m[1];                                    //@take
        }
    }
    return count;                                          //@end
}`,
      run(R, { meetings }) {
        let list = meetings.map((m, i) => ({ s: m[0], e: m[1], k: i })); const st = {}; let end = null, cnt = 0;
        const hi = Math.max(...meetings.map((m) => m[1]));
        R.draw((h) => [V.spans(list.map((m, i) => ({ ...m, row: i, c: h.at === m.k ? 'cur' : st[m.k] || '' })), { lo: 0, hi, u: Math.min(34, 460 / hi), rows: list.length, rh: 31, scan: end }), V.chips([{ k: 'c', t: `已安排 ${cnt} 场`, c: cnt ? 'ok' : '' }], { id: 'n' })]);
        R.step(null, '每个横条是一场会。只有一间会议室，时间不能重叠。', { v: {} });
        list.sort((a, b) => a.e - b.e);
        R.step('sort init', '**按结束时间**从早到晚排好。', { k: 'swap', v: { count: 0, end: '还没有' } });
        for (const m of list) {
          const ok = end === null || m.s >= end;
          R.step('cmp', `看 [${m.s}, ${m.e}]：${end === null ? '第一场，最早结束的' : `开始时间 ${m.s} ${ok ? '≥' : '<'} 上一场结束 ${end}`}。`, { k: 'cmp', at: m.k });
          if (ok) { st[m.k] = 'ok'; end = m.e; cnt++; R.step('take', `**安排上**。会议室要到 ${end} 点才空出来。`, { k: 'new', v: { count: cnt, end } }); }
          else { st[m.k] = 'dim'; R.step('cmp', '和上一场重叠，放弃。', { k: 'bad' }); }
        }
        R.step('end', `最多安排 **${cnt}** 场。`, { k: 'ok' });
        return cnt;
      },
    }],
  });

  /* ================= 回溯 ================= */
  AF.add({
    id: 'backtrack', title: '回溯与剪枝', short: '回溯', cat: 'idea', tags: ['回溯', 'DFS', '剪枝'],
    brief: '要列出所有方案时，就像走迷宫：选一条路走到底，走完退回来，换另一条。提前发现走不通就不走，叫剪枝。',
    key: '==选择 → 递归 → 撤销选择==。画出决策树，树枝是选择，叶子是答案。',
    idea: `
      所有回溯题都是同一个模板：

      \`\`\`
      void dfs(路径, 选择列表) {
          if (满足结束条件) { 收集答案; return; }
          for (选择 : 选择列表) {
              做选择;
              dfs(路径, 新的选择列表);
              撤销选择;
          }
      }
      \`\`\`

      三类题的区别只在“选择列表”：

      - **排列**（LC 46）：顺序不同算不同，每次从头挑，用 \`used\` 标记。
      - **组合、子集**（LC 39、78）：顺序不同算同一个，用 \`start\` 保证只往后挑。
      - **切割、棋盘**（LC 131、51）：每一层决定一刀切在哪、一行放在哪。

      **剪枝**：进入分支之前先判断还有没有希望。这个例子里，要从 1..n 选 k 个，如果后面剩的数不够凑满 k 个，就不必进去了。
    `,
    cx: [['组合 C(n, k)', 'O(k·C(n,k))', 'O(k)', '每个答案要复制一次']],
    traps: ['收集答案时必须**复制一份**：`new ArrayList<>(path)`。直接加 `path`，最后全都变成空的。', '做了什么就要原样撤销什么，两者要对称。', '有重复元素时，先排序，再跳过同一层里相同的选择。'],
    qa: [['为什么要撤销选择？', '所有分支共用同一个 `path`。不撤销，上一个分支的选择就会残留到下一个分支。'], ['回溯和 DFS 是什么关系？', '回溯就是在决策树上做 DFS，多了“离开时恢复现场”这一步。'], ['同一层去重和同一条路径去重怎么区分？', '先排序。`i > start && nums[i] == nums[i-1]` 跳过的是同一层的重复，不影响同一条路径上用两个相同的数（LC 40、90）。']],
    rel: ['lc46', 'lc78', 'lc39', 'lc51', 'dfs'],
    demos: [{
      name: '从 1 到 n 选 k 个', inputs: [{ key: 'n', type: 'int', def: 4, min: 1, max: 5 }, { key: 'k', type: 'int', def: 2, min: 1, max: 4 }], check: (v) => (v.k > v.n ? 'k 不能比 n 大' : ''), gen: () => U.pick([{ n: 4, k: 2 }, { n: 4, k: 3 }, { n: 5, k: 3 }, { n: 5, k: 2 }]),
      j: { m: 'combine' }, ref: ({ n, k }) => { const o = []; (function f(s, p) { if (p.length === k) { o.push(p); return; } for (let i = s; i <= n; i++) f(i + 1, [...p, i]); })(1, []); return o; },
      code: J`
List<List<Integer>> combine(int n, int k) {
    List<List<Integer>> res = new ArrayList<>();
    dfs(1, n, k, new ArrayList<>(), res);
    return res;                                      //@end
}

void dfs(int start, int n, int k, List<Integer> path, List<List<Integer>> res) {
    if (path.size() == k) {                          //@hit
        res.add(new ArrayList<>(path));              //@hit
        return;
    }
    for (int i = start; i <= n; i++) {
        if (n - i + 1 < k - path.size()) break; // 剩下的不够了 //@cut
        path.add(i);                                 //@choose
        dfs(i + 1, n, k, path, res);                 //@choose
        path.remove(path.size() - 1);                //@undo
    }
}`,
      run(R, { n, k }) {
        const mk = (p, s) => { const t = { id: 't' + p.join('_'), v: p.length ? p.join(' ') : '空', p, kids: [] }; if (p.length < k) for (let i = s; i <= n; i++) { if (n - i + 1 < k - p.length) { t.kids.push({ id: 'x' + [...p, i].join('_'), v: '✂', cut: 1, edge: i, kids: [] }); break; } const c = mk([...p, i], i + 1); c.edge = i; t.kids.push(c); } return t; };
        const T = mk([], 1), vis = new Set([T.id]), st = {}, path = [], res = []; let at = T.id;
        R.draw((h) => [V.ntree(T, { visible: vis, dx: k > 2 && n > 4 ? 52 : 58, dy: 72, w: 40, h: 32, hl: (id) => (id === at ? 'cur' : st[id] || ''), eh: (id) => (st[id] === 'dim' ? 'dim' : '') }), V.chips(path.map((x, i) => ({ t: x, k: i })), { id: 'pa', label: 'path', c: 'cur', h: 34 }), V.chips(res.map((r) => ({ t: r.join(' '), k: r.join('_'), fk: 'nt:t' + r.join('_') })), { id: 'rs', label: '答案', c: 'ok', round: 7, h: 32, fs: 14, maxW: 460 })]);
        const V2 = (s) => ({ start: s, path: path.slice() });
        R.step(null, `从 1 到 ${n} 里选 ${k} 个。树上每往下走一层，就是多选一个数。`, { v: V2(1) });
        (function go(t, s) {
          at = t.id;
          if (path.length === k) { res.push(path.slice()); st[t.id] = 'ok'; R.step('hit', `凑够 ${k} 个，**复制一份** [${path.join(', ')}] 存进答案。`, { k: 'new', v: V2(s) }); return; }
          for (const c of t.kids) {
            if (c.cut) { vis.add(c.id); st[c.id] = 'dim'; R.step('cut', `从 ${c.edge} 开始只剩 ${n - c.edge + 1} 个数，还要选 ${k - path.length} 个，**不够了，剪掉**。`, { k: 'bad', v: V2(s) }); break; }
            path.push(c.edge); vis.add(c.id); at = c.id;
            R.step('choose', `选 ${c.edge}，往下走。`, { k: 'step', v: { ...V2(c.edge + 1), i: c.edge } });
            go(c, c.edge + 1); path.pop(); at = t.id; if (st[c.id] !== 'ok') st[c.id] = 'vis';
            R.step('undo', `**撤销** ${c.edge}，退回来，再看下一个选择。`, { k: 'swap', v: { ...V2(s), i: c.edge } });
          }
        })(T, 1);
        at = null; R.step('end', `整棵树走完，共 ${res.length} 种选法。`, { k: 'ok', v: { start: undefined, i: undefined, path: undefined } });
        return res;
      },
    }],
  });

  /* ================= 前缀和与差分 ================= */
  AF.add({
    id: 'prefix', title: '前缀和与差分', short: '前缀和', cat: 'idea', tags: ['前缀和', '差分', '区间'],
    brief: '一对互逆的小工具。前缀和让“查一段的和”变成一次减法；差分让“给一段都加上 x”变成改两个数。',
    key: '前缀和：==sum(l..r) = s[r+1] - s[l]==。差分：==d[l] += x，d[r+1] -= x==，最后求一遍前缀和还原。',
    idea: `
      **前缀和**：\`s[i]\` 表示前 i 个数的和，\`s[0] = 0\`。要求 l 到 r 的和，用“前 r+1 个”减去“前 l 个”，中间的就剩下了。

      **差分**：\`d[i] = a[i] - a[i-1]\`，记录每个位置比前一个多了多少。给 [l, r] 整体加 x，只有两处变化：l 比前面多了 x，r+1 比前面少了 x。

      两者是互逆的：对差分数组求前缀和，就得到原数组。

      > 怎么选：数组不变、多次**查询** → 前缀和；多次**修改**、最后只看一次结果 → 差分；又改又查 → 树状数组或线段树。
    `,
    cxh: '操作', cx: [['前缀和：预处理', 'O(n)', 'O(n)'], ['前缀和：查一段', 'O(1)', '-'], ['差分：改一段', 'O(1)', 'O(n)'], ['差分：还原', 'O(n)', '-']],
    traps: ['前缀和数组多开一位、`s[0] = 0`，就不用单独处理 l = 0。', '差分数组也多开一位，r + 1 才不会越界。', '求和可能超过 int 范围，数据大时用 long。'],
    qa: [['为什么 s 要比原数组长一位？', '`s[0] = 0` 表示“一个都不取”。这样从下标 0 开始的区间也能用同一个公式。'], ['怎么找和为 k 的子数组有多少个？', '前缀和配哈希表：边走边统计前面有几个前缀和等于 `s - k`（LC 560）。'], ['二维前缀和怎么算？', '`s[i+1][j+1] = s[i][j+1] + s[i+1][j] - s[i][j] + a[i][j]`，查询时大矩形减去两条边再补回左上角（LC 304）。']],
    rel: ['lc560', 'lc238', 'fenwick', 'segtree'],
    demos: [{
      name: '前缀和：查一段的和', cls: 'Demo', inputs: [{ key: 'nums', type: 'ints', def: [3, 1, 4, 1, 5, 9, 2, 6], min: 1, max: 10, lo: -20, hi: 50 }, { key: 'l', type: 'int', def: 2, min: 0, max: 9 }, { key: 'r', type: 'int', def: 5, min: 0, max: 9 }], check: (v) => (v.l <= v.r && v.r < v.nums.length ? '' : '要满足 l ≤ r，并且不超过数组长度'), gen: () => { const nums = U.ints(8, 1, 9), l = U.rnd(0, 5); return { nums, l, r: U.rnd(l, 7) }; },
      j: { m: 'rangeSum' }, ref: ({ nums, l, r }) => nums.slice(l, r + 1).reduce((a, b) => a + b, 0),
      code: J`
int rangeSum(int[] nums, int l, int r) {
    int[] s = new int[nums.length + 1];     //@init
    for (int i = 0; i < nums.length; i++)
        s[i + 1] = s[i] + nums[i];          //@build
    return s[r + 1] - s[l];                 //@query
}`,
      run(R, { nums, l, r }) {
        const n = nums.length, s = [0, ...Array(n).fill('')], w = 44, g = 8;
        R.draw((h) => {
          const out = [S.text('la', -66, 0, 'nums', { fs: 15, a: 'end', c: 'label' }), S.text('ls', -66, 120, 's', { fs: 15, a: 'end', c: 'label' })], X = (i) => i * (w + g);
          nums.forEach((x, i) => out.push(S.cell('n' + i, X(i), 0, x, { w, h: 44, c: (h.nh && h.nh(i)) || '' }), S.text('ni' + i, X(i), -34, i, { fs: 12, c: 'idx' })));
          s.forEach((x, i) => out.push(S.cell('s' + i, X(i) - (w + g) / 2, 120, x, { w, h: 40, c: (x === '' ? 'empty ' : '') + ((h.sh && h.sh[i]) || '') }), S.text('si' + i, X(i) - (w + g) / 2, 152, i, { fs: 12, c: 'idx' })));
          if (h.b1) out.push(S.box('b1', X((h.b1 - 1) / 2), 46, h.b1 * (w + g) - 6, 22, { c: 'card', rx: 6 }), S.text('b1t', X((h.b1 - 1) / 2), 47, `前 ${h.b1} 个的和 = ${s[h.b1]}`, { fs: 13, c: 'big blu' }));
          if (h.b2) out.push(S.box('b2', X((h.b2 - 1) / 2), 74, h.b2 * (w + g) - 6, 22, { c: 'card', rx: 6 }), S.text('b2t', X((h.b2 - 1) / 2), 75, h.b2 > 1 ? `前 ${h.b2} 个 = ${s[h.b2]}` : s[h.b2], { fs: 13, c: 'big red' }));
          if (h.add != null) out.push(S.link('ad1', X(h.add) - (w + g) / 2, 120, X(h.add) + (w + g) / 2, 120, { arrow: 1, p1: 23, p2: 24, c: 'cur' }), S.link('ad2', X(h.add), 0, X(h.add) + 18, 100, { arrow: 1, p1: 24, p2: 2, c: 'cur' }));
          return [AF.block(out, { ext: [-120, -44, X(n - 1) + w + 6, 162] })];
        });
        R.step('init', 's 比 nums 多一格，s[i] 是“前 i 个数的和”，夹在两个数之间的缝里。s[0] = 0。', { sh: { 0: 'ok' }, v: {} });
        for (let i = 0; i < n; i++) { s[i + 1] = s[i] + nums[i]; R.step('build', `s[${i + 1}] = s[${i}] + nums[${i}] = ${s[i]} + ${nums[i]} = ${s[i + 1]}。`, { nh: (q) => (q === i ? 'cur' : ''), sh: { [i]: 'cmp', [i + 1]: 'cur' }, add: i, v: { i } }); }
        R.step('query', `要 [${l}, ${r}] 的和。先看前 ${r + 1} 个，和是 ${s[r + 1]}。`, { k: 'cmp', nh: (q) => (q <= r ? 'vis' : ''), sh: { [r + 1]: 'vis' }, b1: r + 1, v: { i: undefined, l, r } });
        if (l) R.step('query', `多算了前 ${l} 个，减掉 ${s[l]}。`, { k: 'cmp', nh: (q) => (q < l ? 'cur' : q <= r ? 'vis' : ''), sh: { [r + 1]: 'vis', [l]: 'cur' }, b1: r + 1, b2: l });
        const v = s[r + 1] - s[l]; R.step('query', `${s[r + 1]} - ${s[l]} = **${v}**。以后不管查哪一段，都只要一次减法。`, { k: 'ok', nh: (q) => (q >= l && q <= r ? 'ok' : ''), sh: { [r + 1]: 'vis', [l]: 'cur' } });
        return v;
      },
    }, {
      name: '差分：给一段都加 x', cls: 'Demo2', inputs: [{ key: 'n', type: 'int', label: '长度', def: 9, min: 1, max: 10 }, { key: 'ops', type: 'json', label: '操作 [l, r, x]', def: [[1, 5, 3], [3, 7, 2], [0, 2, 4], [5, 8, -1]], min: 1, max: 6 }], check: (v) => (Array.isArray(v.ops) && v.ops.every((p) => Array.isArray(p) && p.length === 3 && p.every(Number.isInteger) && p[0] >= 0 && p[0] <= p[1] && p[1] < v.n && Math.abs(p[2]) < 50) ? '' : '每个操作写成 [l, r, x]，下标不能超过长度'), gen: () => ({ n: 9, ops: U.range(4, () => { const l = U.rnd(0, 6); return [l, U.rnd(l, 8), U.rnd(1, 5)]; }) }),
      j: { m: 'rangeAdd' }, ref: ({ n, ops }) => { const a = Array(n).fill(0); ops.forEach(([l, r, x]) => { for (let i = l; i <= r; i++) a[i] += x; }); return a; },
      code: J`
int[] rangeAdd(int n, int[][] ops) {
    int[] d = new int[n + 1];              //@init
    for (int[] op : ops) {
        d[op[0]] += op[2];                 //@left
        d[op[1] + 1] -= op[2];             //@right
    }
    int[] res = new int[n];
    for (int i = 0, sum = 0; i < n; i++) {
        sum += d[i];                       //@sum
        res[i] = sum;                      //@sum
    }
    return res;                            //@end
}`,
      run(R, { n, ops }) {
        const d = Array(n + 1).fill(0), res = Array(n).fill(''), real = Array(n).fill(0);
        R.draw((h) => [V.chips(ops.map(([l, r, x], i) => ({ k: i, t: `[${l},${r}] ${x < 0 ? '-' : '+'}${Math.abs(x)}`, c: i === h.op ? 'cur' : i < h.op ? 'dim' : '' })), { id: 'op', label: '操作', round: 8 }), V.arr(d, { id: 'd', label: 'd', w: 42, h: 42, sym: 1, hl: h.dh, win: h.rg ? { l: h.rg[0], r: h.rg[1], c: 'b', label: '这一段都要加' } : null }), V.arr([...res, ''], { id: 'rs', label: 'res', w: 42, h: 42, idx: false, sym: 1, hl: (i) => (i === n ? 'bare' : AF.get(h.rh, i)) })]);
        R.step('init', '差分数组 d 记录“从这里开始，每个数多了多少”。多开一格防止越界。', { v: {} });
        ops.forEach(([l, r, x], i) => {
          for (let q = l; q <= r; q++) real[q] += x;
          d[l] += x; R.step('left', `给 [${l}, ${r}] 都加 ${x}：从 ${l} 开始多了 ${x}，**d[${l}] ${x < 0 ? '-' : '+'}= ${Math.abs(x)}**。`, { k: 'new', op: i, rg: [l, r], dh: { [l]: 'ok' }, v: { l, r, x } });
          d[r + 1] -= x; R.step('right', `到 ${r + 1} 就不再多了，要收回来，**d[${r + 1}] ${x < 0 ? '+' : '-'}= ${Math.abs(x)}**。不管区间多长，都只改两处。`, { k: 'swap', op: i, rg: [l, r], dh: { [r + 1]: 'cur' } });
        });
        let sum = 0;
        for (let i = 0; i < n; i++) { sum += d[i]; res[i] = sum; R.step('sum', `还原：累加到 d[${i}] = ${d[i]}，sum = ${sum}，这就是第 ${i} 个数。`, { op: ops.length, dh: { [i]: 'cmp' }, rh: { [i]: 'ok' }, v: { i, sum, l: undefined, r: undefined, x: undefined } }); }
        R.step('end', `${ops.length} 次区间修改一共只动了 ${ops.length * 2} 个数，再扫一遍就得到结果。`, { k: 'ok', op: ops.length, rh: () => 'ok', v: { i: undefined, sum: undefined } });
        return res;
      },
    }],
  });

  /* ================= 位运算 ================= */
  AF.add({
    id: 'bits', title: '位运算', cat: 'idea', tags: ['二进制', '异或', '状态压缩'],
    brief: '直接操作二进制位。记住几个固定套路，就能写出又短又快的代码。',
    key: '`n & (n - 1)` ==去掉最右边的 1==；`n & -n` ==只留最右边的 1==；`a ^ a = 0` ==相同的数异或会抵消==。',
    idea: `
      先认识六个运算：

      | 运算 | 规则 | 常见用途 |
      | --- | --- | --- |
      | \`&\` | 都是 1 才是 1 | 取某一位、清零 |
      | \`\\|\` | 有 1 就是 1 | 设为 1 |
      | \`^\` | 不同为 1 | 翻转、抵消 |
      | \`~\` | 0 和 1 互换 | 配合 & 清零 |
      | \`<<\` | 左移 | 乘 2 |
      | \`>>\` / \`>>>\` | 右移 / 无符号右移 | 除以 2 |

      为什么 \`n & (n - 1)\` 能去掉最右边的 1？减 1 时，最右边的 1 变成 0，它右边的 0 全变成 1；再和原来的 n 相与，这一段全是 0，左边不变。

      > **状态压缩**：用一个 int 的 32 个位表示一个集合，第 i 位是 1 表示包含 i。判断包含、加入、删除都是一次位运算。
    `,
    cxh: '操作', cx: [['数 1 的个数', 'O(1 的个数)', 'O(1)', 'Integer.bitCount 更快'], ['取、设、清、翻', 'O(1)', 'O(1)']],
    traps: ['位运算的优先级比比较运算低：`(x & 1) == 0` 一定要加括号。', '负数右移用 `>>` 会一直补 1，数位时要用 `>>>`。', '`1 << 31` 是负数，超过 31 位要写 `1L << k`。'],
    qa: [['怎么判断一个数是不是 2 的幂？', '`n > 0 && (n & (n - 1)) == 0`，因为 2 的幂只有一个 1。'], ['异或有哪些性质？', '`a ^ a = 0`，`a ^ 0 = a`，满足交换律和结合律。所以把一堆数全异或起来，成对的会抵消（LC 136）。'], ['为什么 HashMap 的容量是 2 的幂？', '这样 `hash & (n - 1)` 就等于 `hash % n`，位运算比取模快。']],
    rel: ['lc136', 'lc78', 'fenwick', 'hashmap'],
    demos: [{
      name: '数有几个 1', cls: 'Demo', inputs: [{ key: 'n', type: 'int', def: 180, min: 0, max: 255 }], gen: () => ({ n: U.rnd(20, 255) }), j: { m: 'countOnes' }, ref: ({ n }) => n.toString(2).split('').filter((c) => c === '1').length,
      code: J`
int countOnes(int n) {
    int count = 0;            //@init
    while (n != 0) {          //@loop
        n = n & (n - 1);      // 去掉最右边的 1 //@cut
        count++;              //@cut
    }
    return count;             //@end
}`,
      run(R, { n }) {
        let c = 0;
        const low = (x) => (x ? 31 - Math.clz32(x & -x) : -1);
        R.draw((h) => [V.bits([{ k: 'n', label: 'n', v: h.n ?? n, note: '= ' + (h.n ?? n), hl: (b) => (b === h.lo ? 'cur' : '') }, ...(h.m != null ? [{ k: 'm', label: 'n - 1', v: h.m, note: '= ' + h.m, hl: (b) => (b <= h.lo ? 'cmp' : '') }] : []), ...(h.r != null ? [{ k: 'r', label: 'n & (n-1)', v: h.r, note: '= ' + h.r, hl: (b, x) => (x ? 'ok' : b === h.lo ? 'cur' : '') }] : [])], { n: 8, w: 38, b: { ext: [-120, -20, 380, 2 * 50 + 20] } }), V.chips(U.range(c, (i) => ({ k: i, t: '1' })), { id: 'ct', label: '去掉的 1', c: 'ok', empty: '还没有' })]);
        R.step('init', `n = ${n}，写成二进制。蓝色的是 1。`, { v: { count: 0 } });
        while (n) {
          const lo = low(n), m = n - 1, r = n & m;
          R.step('loop', `最右边的 1 在第 ${lo} 位。n - 1 会让它变成 0，**它右边的 0 全变成 1**，左边不动。`, { k: 'cmp', n, m, lo, v: { n } });
          const old = n; n = r; c++;
          R.step('cut', `两个一与，最右边那个 1 就没了，count = ${c}。`, { k: 'new', n: old, m, r, lo, v: { n, count: c } });
        }
        R.step('end', `n 变成 0，一共去掉了 ${c} 次，就有 **${c}** 个 1。`, { k: 'ok' });
        return c;
      },
    }, {
      name: '取、设、清、翻', cls: 'Demo2', inputs: [{ key: 'x', type: 'int', def: 86, min: 0, max: 255 }, { key: 'k', type: 'int', label: '第几位', def: 4, min: 0, max: 7 }], gen: () => ({ x: U.rnd(1, 255), k: U.rnd(0, 7) }), j: { m: 'ops' }, ref: ({ x, k }) => [Math.floor(x / 2 ** k) % 2, Math.floor(x / 2 ** k) % 2 ? x : x + 2 ** k, Math.floor(x / 2 ** k) % 2 ? x - 2 ** k : x, Math.floor(x / 2 ** k) % 2 ? x - 2 ** k : x + 2 ** k],
      code: J`
int[] ops(int x, int k) {
    int get   = (x >> k) & 1;     // 取第 k 位   //@get
    int set   = x | (1 << k);     // 设为 1      //@set
    int clear = x & ~(1 << k);    // 清零        //@clear
    int flip  = x ^ (1 << k);     // 翻转        //@flip
    return new int[]{get, set, clear, flip};     //@end
}`,
      run(R, { x, k }) {
        const m = 1 << k;
        R.draw((h) => [V.bits([{ k: 'x', label: 'x', v: x, note: '= ' + x, hl: (b) => (b === k ? 'cur' : '') }, ...(h.b != null ? [{ k: 'b' + h.t, label: h.bl, v: h.b, hl: (b) => (b === k ? 'cmp' : '') }] : []), ...(h.r != null ? [{ k: 'r' + h.t, label: h.rl, v: h.r, note: '= ' + h.r, hl: (b) => (b === (h.rk ?? k) ? 'ok' : '') }] : [])], { n: 8, w: 38, b: { ext: [-130, -20, 390, 2 * 50 + 20] } })]);
        R.step(null, `x = ${x}，要操作第 ${k} 位（最右边是第 0 位）。`, { v: { x, k } });
        const g = (x >> k) & 1;
        R.step('get', `**取**：右移 ${k} 位，让它跑到最右边。`, { k: 'cmp', t: 'g', b: x >> k, bl: 'x >> k' });
        R.step('get', `再 & 1，只留最后一位，得到 ${g}。`, { k: 'new', t: 'g', b: x >> k, bl: 'x >> k', r: g, rl: '& 1', rk: 0, v: { get: g } });
        R.step('set', `**设为 1**：准备一个只有第 ${k} 位是 1 的数，做**或**运算，得到 ${x | m}。`, { k: 'new', t: 's', b: m, bl: '1 << k', r: x | m, rl: 'x | mask', v: { set: x | m } });
        const nm = ~m & 255; R.step('clear', `**清零**：准备一个只有第 ${k} 位是 0 的数，做**与**运算，得到 ${x & nm}。`, { k: 'new', t: 'c', b: nm, bl: '~(1 << k)', r: x & nm, rl: 'x & mask', v: { clear: x & nm } });
        R.step('flip', `**翻转**：用**异或**，和 1 异或会变，和 0 异或不变，得到 ${x ^ m}。`, { k: 'new', t: 'f', b: m, bl: '1 << k', r: x ^ m, rl: 'x ^ mask', v: { flip: x ^ m } });
        R.step('end', '记住：取用 &，设用 |，清用 & 加取反，翻用 ^。', { k: 'ok' });
        return [g, x | m, x & nm, x ^ m];
      },
    }],
  });

  /* ================= 快速幂 ================= */
  const MOD = 1000000007n;
  AF.add({
    id: 'fastpow', title: '快速幂', cat: 'idea', tags: ['二进制', '分治', '数学'],
    brief: '算 3 的 13 次方要乘 12 次吗？只要 6 次左右。指数再大也不怕，10 亿次方只要约 30 步。',
    key: '==底数不断平方，指数的这一位是 1 就乘进答案==。',
    idea: `
      把指数写成二进制：13 = 1101 = 8 + 4 + 1，所以

      > 3¹³ = 3⁸ × 3⁴ × 3¹

      而 3¹、3²、3⁴、3⁸ 每一个都是前一个的平方，只要一路平方下去就都有了。

      1. \`base\` 从 a 开始，每一轮都平方。
      2. 看指数最低位：是 1，就把当前的 \`base\` 乘进答案；是 0，跳过。
      3. 指数右移一位，直到变成 0。

      同样的思路可以用在矩阵上（矩阵快速幂），把斐波那契第 n 项降到 O(log n)。
    `,
    cx: [['快速幂', 'O(log n)', 'O(1)'], ['逐个相乘', 'O(n)', 'O(1)']],
    traps: ['每次相乘都要取模，而且要用 `long`，两个接近 10⁹ 的数相乘会超出 int。', '指数是负数时（LC 50），先转成 long 再取相反数，因为 `-Integer.MIN_VALUE` 会溢出。'],
    qa: [['为什么是 O(log n)？', '每一轮指数右移一位，也就是减半，循环次数等于指数的二进制位数。'], ['大数取模时，为什么可以边乘边取模？', '因为 (a × b) mod m = ((a mod m) × (b mod m)) mod m，中间取模不影响最后结果。']],
    rel: ['bits', 'gcd', 'recursion'],
    demos: [{
      name: '边平方边挑选', inputs: [{ key: 'a', type: 'int', label: '底数', def: 3, min: 1, max: 99 }, { key: 'n', type: 'int', label: '指数', def: 13, min: 0, max: 255 }], gen: () => ({ a: U.rnd(2, 9), n: U.rnd(5, 40) }), j: { m: 'pow' }, ref: ({ a, n }) => { let r = 1n; for (let i = 0; i < n; i++) r = (r * BigInt(a)) % MOD; return Number(r); },
      code: J`
long pow(long a, int n) {
    final long MOD = 1_000_000_007;
    long base = a % MOD, res = 1;         //@init
    while (n > 0) {
        if ((n & 1) == 1)                 //@bit
            res = res * base % MOD;       //@mul
        base = base * base % MOD;         //@square
        n >>= 1;                          //@shift
    }
    return res;                           //@end
}`,
      run(R, { a, n }) {
        const N = n, L = Math.max(1, n.toString(2).length), pw = []; let base = BigInt(a) % MOD, res = 1n, i = 0; const used = {};
        R.draw((h) => {
          const out = [], w = Math.max(70, 0), X = (k) => (L - 1 - k) * 78;
          for (let k = 0; k < L; k++) {
            const b = (N >> k) & 1;
            out.push(S.cell('b' + k, X(k), 0, b, { w: 44, h: 42, round: 6, c: (b ? 'one ' : 'zero ') + (h.at === k ? 'cur' : used[k] ? 'ok' : '') }), S.text('bw' + k, X(k), -34, 2 ** k, { fs: 13, c: 'idx' }));
            if (pw[k] != null) out.push(S.cell('p' + k, X(k), 74, String(pw[k]), { w: 72, h: 34, round: 8, fs: Math.min(15, 62 / U.tw(String(pw[k]), 1)), c: used[k] ? 'ok' : h.at === k ? 'cmp' : '', fk: k ? 'p' + (k - 1) : null }), S.text('pl' + k, X(k), 104, `${a}^${2 ** k}`, { fs: 13, c: 'subt' }));
            if (k && pw[k] != null) out.push(S.link('sq' + k, X(k - 1), 58, X(k), 58, { arrow: 1, bend: 30, p1: 6, p2: 8, c: h.sq === k ? 'cur' : '' }));
          }
          out.push(S.text('l1', X(L - 1) - 40, 0, '指数的二进制', { fs: 14, a: 'end', c: 'label' }), S.text('l2', X(L - 1) - 48, 74, 'base', { fs: 14, a: 'end', c: 'label' }));
          return [AF.block(out, { ext: [X(L - 1) - 140, -46, 46, 114] }), V.chips([{ k: 'r', t: 'res = ' + res, c: h.rc || 'vis' }], { id: 'rs' })];
        });
        pw[0] = base;
        R.step('init', `${N} 的二进制是 ${N.toString(2)}，所以 ${a} 的 ${N} 次方可以拆成几个“平方数”相乘。`, { v: { n, base: Number(base), res: 1 } });
        while (n > 0) {
          const b = n & 1;
          if (b) { const o = res; res = (res * base) % MOD; used[i] = 1; R.step('bit mul', `这一位是 1，把 ${a}^${2 ** i} = ${base} 乘进来：${o} × ${base}${o * base >= MOD ? ' 取模后' : ''} = **${res}**。`, { k: 'new', at: i, rc: 'ok', v: { n, res: Number(res) } }); }
          else R.step('bit', `这一位是 0，不需要 ${a}^${2 ** i}，跳过。`, { k: 'step', at: i, v: { n } });
          base = (base * base) % MOD; n >>= 1; i++;
          if (n > 0) { pw[i] = base; R.step('square shift', `base 平方，得到 ${a}^${2 ** i} = ${base}；指数右移一位，看下一位。`, { k: 'swap', at: i, sq: i, v: { n, base: Number(base) } }); }
        }
        R.step('end', `指数用完了，${a}^${N}${res !== BigInt(a) ** BigInt(N) ? ' 对 10⁹+7 取模' : ''} = **${res}**。只循环了 ${i} 轮。`, { k: 'ok', rc: 'ok', v: { n: undefined, base: undefined } });
        return Number(res);
      },
    }],
  });

  /* ================= 质数筛 ================= */
  AF.add({
    id: 'sieve', title: '质数筛', cat: 'idea', tags: ['数学', '筛法'],
    brief: '找出 n 以内的所有质数。不用一个个试除，拿到一个质数就把它的倍数全划掉，最后剩下的都是质数。',
    key: '==遇到没被划掉的数就是质数，再从 p×p 开始划掉它的倍数==。',
    idea: `
      1. 从 2 开始往后看。
      2. 没被划掉的数，说明没有更小的数能整除它，它就是质数。
      3. 把它的倍数全部划掉。

      两个小优化：

      - **从 p × p 开始划**。更小的倍数，比如 2p、3p，已经被 2、3 划过了。
      - 外层只需要到 √n：超过 √n 的质数，p × p 已经超过 n，没什么可划。

      > 只判断一个数是不是质数时，试除到 √n 就够了，不需要筛。
    `,
    cx: [['埃氏筛', 'O(n log log n)', 'O(n)', '非常接近线性'], ['线性筛', 'O(n)', 'O(n)', '每个合数只被最小质因子划一次'], ['逐个试除', 'O(n√n)', 'O(1)']],
    traps: ['`i * i` 可能溢出 int，n 接近 2³¹ 时用 `(long) i * i <= n`。', '0 和 1 不是质数。'],
    qa: [['为什么从 p×p 开始划？', '小于 p×p 的倍数是 k×p（k < p），k 的质因子比 p 小，早就被划掉了。'], ['质数大约有多少？', 'n 以内约有 n / ln n 个。10⁶ 以内是 78498 个。']],
    rel: ['gcd', 'fastpow'],
    demos: [{
      name: '埃拉托斯特尼筛', inputs: [{ key: 'n', type: 'int', def: 60, min: 2, max: 100 }], gen: () => ({ n: U.rnd(30, 100) }), j: { m: 'primes' }, ref: ({ n }) => U.range(n + 1).filter((x) => x > 1 && !U.range(x).some((d) => d > 1 && x % d === 0)),
      code: J`
List<Integer> primes(int n) {
    boolean[] cut = new boolean[n + 1];        //@init
    List<Integer> res = new ArrayList<>();
    for (int i = 2; i <= n; i++) {
        if (cut[i]) continue;                  //@skip
        res.add(i);                            //@prime
        for (long j = (long) i * i; j <= n; j += i)
            cut[(int) j] = true;               //@cut
    }
    return res;                                //@end
}`,
      run(R, { n }) {
        const cut = {}, pr = [], per = n > 60 ? 12 : 10, C = ['disk0', 'disk2', 'disk5', 'disk4', 'disk1'];
        R.draw((h) => { const out = []; for (let i = 1; i <= n; i++) out.push(S.cell('x' + i, ((i - 1) % per) * 41, Math.floor((i - 1) / per) * 35, i, { w: 37, h: 31, round: 6, fs: 14, c: h.now && h.now.has(i) ? 'cur' : h.p === i ? 'ok hot' : i === 1 ? 'dim' : pr.includes(i) ? 'ok' : cut[i] ? 'dim' : '' })); return [AF.block(out), V.chips(pr, { id: 'pr', label: '质数', c: 'ok', h: 30, fs: 14, gap: 5, maxW: 440 })]; });
        R.step('init', `把 1 到 ${n} 都列出来。1 不是质数，先去掉。`, { v: { n } });
        for (let i = 2; i * i <= n; i++) {
          if (cut[i]) { R.step('skip', `${i} 已经被划掉了，它是合数，跳过。`, { now: new Set([i]), v: { i } }); continue; }
          pr.push(i); R.step('prime', `**${i} 没被划掉，它是质数**。`, { k: 'new', p: i, v: { i } });
          const ms = []; for (let j = i * i; j <= n; j += i) ms.push(j);
          const half = Math.ceil(ms.length / 2);
          R.step('cut', `从 ${i} × ${i} = ${i * i} 开始，每隔 ${i} 个划掉一个。`, { p: i, now: new Set(ms.slice(0, half)) }); ms.slice(0, half).forEach((m) => (cut[m] = 1));
          if (ms.length > half) { R.step('cut', `一直划到 ${ms[ms.length - 1]}。`, { p: i, now: new Set(ms.slice(half)) }); ms.slice(half).forEach((m) => (cut[m] = 1)); }
        }
        const rest = U.range(n + 1).filter((x) => x > 1 && !cut[x] && !pr.includes(x)); pr.push(...rest);
        R.step('prime', `再往后，i × i 已经超过 ${n}，没有可划的了。剩下没划掉的全是质数。`, { k: 'key', now: new Set(rest), v: { i: undefined } });
        R.step('end', `${n} 以内一共有 **${pr.length}** 个质数。`, { k: 'ok' });
        return pr;
      },
    }],
  });

  /* ================= 最大公约数 ================= */
  AF.add({
    id: 'gcd', title: '最大公约数', short: '辗转相除', cat: 'idea', tags: ['数学', '辗转相除'],
    brief: '两千多年前的算法。想象一块长方形地板，不断切下最大的正方形，最后那块正方形的边长就是答案。',
    key: '==gcd(a, b) = gcd(b, a % b)==，直到余数为 0。',
    idea: `
      一块 a × b 的地板，想用同样大小的正方形瓷砖铺满，瓷砖最大能多大？答案就是 gcd(a, b)。

      - 先切出尽可能多的 b × b 正方形，剩下一条 b × (a % b)。
      - 能铺满剩下这条的瓷砖，也一定能铺满 b × b 的正方形，所以问题变小了：gcd(b, a % b)。
      - 正好切完、没有剩余时，当前的边长就是答案。

      **最小公倍数**：\`lcm(a, b) = a / gcd(a, b) * b\`，先除后乘避免溢出。
    `,
    cx: [['辗转相除', 'O(log min(a, b))', 'O(1)', '循环写法']],
    traps: ['求最小公倍数时先除后乘，否则 `a * b` 可能溢出。', 'a 比 b 小也没关系，第一轮会自动交换。'],
    qa: [['为什么 gcd(a, b) = gcd(b, a % b)？', '设 a = qb + r。同时整除 a 和 b 的数一定整除 r；同时整除 b 和 r 的数也一定整除 a。两边的公约数完全一样，最大的自然也一样。'], ['为什么是 O(log n)？', '每两轮之后，较大的数至少减半，因为 a % b < a / 2。']],
    rel: ['fastpow', 'sieve', 'recursion'],
    demos: [{
      name: '切正方形', inputs: [{ key: 'a', type: 'int', def: 34, min: 1, max: 60 }, { key: 'b', type: 'int', def: 14, min: 1, max: 60 }], check: (v) => { let { a, b } = v, c = 0; while (b) { c += Math.floor(a / b); [a, b] = [b, a % b]; } return c > 40 ? '要切的正方形太多了，换两个接近一点的数' : ''; }, gen: () => { const g = U.rnd(1, 6); return { a: g * U.rnd(5, 10), b: g * U.rnd(2, 5) }; }, presets: [['互质', { a: 21, b: 13 }]],
      j: { m: 'gcd' }, ref: ({ a, b }) => { let g = 1; for (let d = 1; d <= Math.min(a, b); d++) if (a % d === 0 && b % d === 0) g = d; return g; },
      code: J`
int gcd(int a, int b) {
    while (b != 0) {         //@loop
        int r = a % b;       //@mod
        a = b;               //@next
        b = r;               //@next
    }
    return a;                //@end
}`,
      run(R, { a, b }) {
        const A = Math.max(a, b), B = Math.min(a, b), u = Math.min(420 / A, 230 / B), sq = []; let x = 0, y = 0, W = A, H = B, round = 0;
        R.draw((h) => { const out = [S.box('room', (A * u) / 2, (B * u) / 2, A * u, B * u, { c: 'card', z: 0 }), S.text('ra', (A * u) / 2, B * u + 18, A, { fs: 16, c: 'big' }), S.text('rb', -16, (B * u) / 2, B, { fs: 16, c: 'big', a: 'end' })]; sq.forEach((q, i) => out.push(S.cell('sq' + i, (q.x + q.s / 2) * u, (q.y + q.s / 2) * u, q.s * u > 17 ? q.s : '', { w: Math.max(4, q.s * u - 2), h: Math.max(4, q.s * u - 2), round: 3, c: (h.last && q.r === h.last ? 'ok' : 'disk' + (q.r % 6)), fs: Math.min(24, 8 + q.s * u * 0.16) }))); if (h.left) out.push(S.box('left', (x + W / 2) * u, (y + H / 2) * u, W * u, H * u, { c: 'win r', z: 3 })); return [AF.block(out, { ext: [-40, -6, A * u + 6, B * u + 30] }), V.chips([{ k: 'e', t: h.eq || `gcd(${a}, ${b})`, c: h.ec || 'cmp' }], { id: 'eq' })]; });
        R.step('loop', `一块 ${A} × ${B} 的地板，用一样大的正方形铺满，边长最大是多少？`, { v: { a, b } });
        if (a < b) { R.step('mod next', `a 比 b 小，${a} % ${b} = ${a}，这一轮的效果就是交换两个数。`, { eq: `gcd(${b}, ${a})`, v: { a: b, b: a, r: a } }); [a, b] = [b, a]; }
        while (b) {
          round++; const r = a % b, q = Math.floor(a / b), hor = W >= H;
          for (let i = 0; i < q; i++) { sq.push({ x, y, s: b, r: round }); if (hor) { x += b; W -= b; } else { y += b; H -= b; } }
          R.step('mod', `切下 ${q} 块 ${b} × ${b} 的正方形，${r ? `还剩一条宽 ${r} 的（${a} % ${b} = ${r}）` : `**正好切完**，${a} % ${b} = 0`}。`, { k: 'new', left: r > 0, eq: `${a} % ${b} = ${r}`, v: { a, b, r } });
          a = b; b = r;
          if (b) R.step('next', `剩下的是 ${a} × ${b}，问题变成 gcd(${a}, ${b})。`, { left: true, v: { a, b } });
        }
        R.step('end', `余数是 0，最后切的正方形边长 **${a}** 就是最大公约数。用它能铺满整块地板。`, { k: 'ok', last: round, eq: '答案 ' + a, ec: 'ok', v: { a, b: 0, r: undefined } });
        return a;
      },
    }],
  });
})();

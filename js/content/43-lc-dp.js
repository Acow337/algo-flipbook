/* 力扣：动态规划 */
(function () {
  'use strict';
  const AF = window.AF, { V, S, U } = AF, J = String.raw;
  const arc = (k, x1, x2, y, up, o = {}) => S.link(k, x1, y, x2, y, { arrow: 1, bend: (up ? -1 : 1) * (x2 > x1 ? 1 : -1) * Math.min(64, 20 + Math.abs(x2 - x1) * 0.2), p1: 3, p2: 4, z: 4, ...o });

  AF.add({
    id: 'lc70', no: 70, title: '爬楼梯', slug: 'climbing-stairs', diff: 'easy', cat: 'lc-dp', tags: ['动态规划', '斐波那契'],
    brief: '每次可以爬 1 阶或 2 阶，爬到第 n 阶有多少种走法？',
    key: '到第 i 阶，最后一步只能==从 i−1 跨 1 阶，或从 i−2 跨 2 阶==。两种走法数相加。',
    idea: `
      直接数所有走法很乱，换成倒着想：站在第 i 阶，**上一步在哪里**？只有两种可能，第 i−1 阶或第 i−2 阶。

      所以 \`dp[i] = dp[i-1] + dp[i-2]\`，就是斐波那契数列。

      每次只用到前两个数，不需要整个数组，两个变量往前滚就行。

      > 动态规划的四步：
      > 1. 定义：dp[i] 是到第 i 阶的走法数。
      > 2. 转移：dp[i] = dp[i−1] + dp[i−2]。
      > 3. 初值：dp[0] = 1（站着不动算一种），dp[1] = 1。
      > 4. 顺序：从小到大。
    `,
    cx: [['滚动变量', 'O(n)', 'O(1)'], ['矩阵快速幂', 'O(log n)', 'O(1)'], ['暴力递归', 'O(2ⁿ)', 'O(n)', '大量重复计算']],
    traps: ['dp[0] 要当成 1，不是 0。', '先算新值再移动两个变量，顺序不能乱。'],
    qa: [['为什么暴力递归这么慢？', '同一个 f(i) 会被算很多遍。加一个数组记住算过的结果，就从指数级降到 O(n)。'], ['如果某些台阶坏了不能踩，怎么改？', '坏台阶的 dp 值直接设成 0，其他不变。']],
    rel: ['dp', 'recursion', 'fastpow', 'lc198'],
    demos: [{
      name: '最后一步从哪来', inputs: [{ key: 'n', type: 'int', label: 'n', def: 6, min: 1, max: 9 }], gen: () => ({ n: U.rnd(3, 9) }), ref: ({ n }) => { const f = (k) => (k < 2 ? 1 : f(k - 1) + f(k - 2)); return f(n); },
      code: J`
class Solution {
    public int climbStairs(int n) {
        int a = 1, b = 1;          // 到第 0 阶、第 1 阶的走法   //@init
        for (int i = 2; i <= n; i++) {
            int c = a + b;         // 从 i-2 来的 + 从 i-1 来的  //@add
            a = b;                                              //@move
            b = c;                                              //@move
        }
        return b;                                               //@end
    }
}`,
      run(R, { n }) {
        const P = 64, u = Math.min(24, 170 / n), dp = [1, 1], ht = (k) => 30 + k * u; let at = 0;
        R.draw((h) => {
          const o = U.range(n + 1, (k) => S.bar('s' + k, k * P, 0, P, ht(k), dp[k] ?? '', { c: 'wall ' + (h.hl && h.hl[k] ? h.hl[k] : ''), inside: 1, fs: 18 })); U.range(n + 1, (k) => o.push(S.text('i' + k, k * P, 16, '第' + k + '阶', { fs: 12, c: 'idx' })));
          o.push(S.link('bs', -P / 2 - 8, 2, n * P + P / 2 + 8, 2, { c: 'base', z: 0 })); o.push(S.icon('me', 'climber', at * P, -ht(at) - 21, { arc: 26, z: 4 }));
          if (h.from) h.from.forEach((k) => o.push(S.link('f' + (h.to - k), k * P, -ht(k) - 4, h.to * P - 12, -ht(h.to) - 4, { arrow: 1, bend: -26 - (h.to - k) * 9, c: h.to - k === 1 ? 'ok' : 'p', p1: 3, z: 4 })));
          return [AF.block(o, { ext: [-P / 2 - 10, -ht(n) - 72, n * P + P / 2 + 10, 26] }), V.chips(h.from ? [{ k: 'a', t: `跨 2 阶上来：${dp[h.to - 2]} 种`, c: 'p' }, { k: 'b', t: `跨 1 阶上来：${dp[h.to - 1]} 种`, c: 'ok' }, h.eq ? { k: 'e', t: '= ' + dp[h.to], c: 'cur' } : null].filter(Boolean) : [{ k: 'e', t: '台阶上写的是走法数' }], { id: 'e', b: { ext: [0, -20, 400, 22] } })];
        });
        R.step('init', '第 0 阶和第 1 阶都只有 1 种走法。', { v: { a: 1, b: 1 } });
        if (n === 1) at = 1;
        for (let i = 2; i <= n; i++) {
          at = i; R.step('add', `要站上第 ${i} 阶，上一步只能在第 ${i - 1} 阶或第 ${i - 2} 阶。`, { k: 'cmp', from: [i - 1, i - 2], to: i, hl: { [i - 1]: 'ok', [i - 2]: 'p', [i]: 'cur' }, v: { i, a: dp[i - 2], b: dp[i - 1], c: undefined } });
          dp[i] = dp[i - 1] + dp[i - 2]; R.step('add move', `两边的走法加起来：${dp[i - 2]} + ${dp[i - 1]} = **${dp[i]}**。`, { k: 'new', from: [i - 1, i - 2], to: i, hl: { [i - 1]: 'ok', [i - 2]: 'p', [i]: 'cur' }, eq: `${dp[i - 2]} + ${dp[i - 1]} = ${dp[i]}`, v: { c: dp[i] } });
        }
        R.step('end', `爬到第 ${n} 阶一共 **${dp[n]}** 种走法。`, { k: 'ok', hl: { [n]: 'ok' }, v: { i: undefined, c: undefined, a: dp[n - 1], b: dp[n] } });
        return dp[n];
      },
    }],
  });

  AF.add({
    id: 'lc198', no: 198, title: '打家劫舍', slug: 'house-robber', diff: 'mid', cat: 'lc-dp', tags: ['动态规划'],
    brief: '一排房子，每间有一些钱，不能偷相邻的两间。最多能偷多少？',
    key: '每间只有两种选择：==不偷，等于前一间的结果；偷，等于前前一间的结果加上这间的钱==。取大的。',
    idea: `
      走到第 i 间，做决定：

      - **不偷**：和前 i−1 间的最好结果一样，\`dp[i-1]\`。
      - **偷**：第 i−1 间就不能动，只能用前 i−2 间的最好结果，再加上这间的钱，\`dp[i-2] + nums\`。

      两个里取大的。\`dp[i]\` 的意思是“只考虑前 i 间，最多能拿多少”，**不代表一定偷了第 i 间**。

      只用到前两个值，也可以用两个变量滚动，把空间降到 O(1)。
    `,
    cx: [['动态规划', 'O(n)', 'O(n)', '用两个变量滚动可以到 O(1)']],
    traps: ['不是“隔一间偷一间”，有时要连续跳过两间，比如 [5, 1, 1, 5]。', 'dp 数组比 nums 多一格，下标差 1：第 i 间对应 nums[i − 1]。'],
    qa: [['房子围成一圈（LC 213）怎么办？', '首尾不能同时偷，分两次算：不考虑第一间、不考虑最后一间，取较大的。'], ['房子排成二叉树（LC 337）怎么办？', '每个节点返回两个数：偷它时的最大值和不偷它时的最大值，后序遍历往上合并。']],
    rel: ['dp', 'lc70', 'lc53'],
    demos: [{
      name: '偷还是不偷', inputs: [{ key: 'nums', type: 'ints', label: '每间的钱', def: [5, 1, 2, 9, 3, 6], min: 1, max: 8, lo: 0, hi: 50 }], gen: () => ({ nums: U.ints(U.rnd(5, 7), 1, 12) }), presets: [['要连跳两间', { nums: [8, 1, 1, 9, 2] }]],
      ref: ({ nums: a }) => { let b = 0; for (let m = 0; m < 1 << a.length; m++) if (!(m & (m >> 1))) b = Math.max(b, a.reduce((s, x, i) => s + (m >> i & 1 ? x : 0), 0)); return b; },
      code: J`
class Solution {
    public int rob(int[] nums) {
        int n = nums.length;
        int[] dp = new int[n + 1];               // dp[i]：前 i 间最多拿多少
        dp[1] = nums[0];                                       //@init
        for (int i = 2; i <= n; i++) {
            int skip = dp[i - 1];                // 不偷第 i 间 //@skip
            int take = dp[i - 2] + nums[i - 1];  // 偷第 i 间   //@take
            dp[i] = Math.max(skip, take);                      //@max
        }
        return dp[n];                                          //@end
    }
}`,
      run(R, { nums: a }) {
        const n = a.length, P = 78, dp = Array(n + 1).fill(null); let at = 1, lit = [];
        R.draw((h) => {
          const o = []; a.forEach((x, k) => { const X = (k + 1) * P; o.push(S.icon('h' + k, 'house', X, 0, { s: 1.35 })); o.push(S.cell('m' + k, X, 46, x, { w: 44, h: 24, round: 'ci', c: lit.includes(k + 1) ? 'ok hot' : k + 1 === at ? 'cur' : 'gold', fs: 15 })); });
          o.push(S.link('gr', P * 0.45, 27, n * P + P * 0.55, 27, { c: 'base', z: 0 })); lit.forEach((k) => o.push(S.icon('t' + k, 'thief', k * P, -50, { s: 0.85, en: 'drop' }))); if (!lit.length) o.push(S.icon('t', 'thief', at * P, -50, { s: 0.85, arc: 18, z: 4 }));
          const Y = 140; dp.forEach((v, k) => { o.push(S.cell('d' + k, k * P, Y, v ?? '', { w: 48, h: 40, c: (v == null ? 'empty ' : '') + (h.hl && h.hl[k] ? h.hl[k] : '') })); o.push(S.text('x' + k, k * P, Y + 34, k ? `前${k}间` : '0 间', { fs: 12, c: 'idx' })); }); o.push(S.text('lb', -36, Y, 'dp', { a: 'end', fs: 15, c: 'label' }));
          if (h.skip) { o.push(arc('sk', (at - 1) * P, at * P, Y - 24, 1, { c: h.pick === 'take' ? 'dim' : 'vis', bend: -26 })); if (h.pick !== 'take') o.push(S.text('st', (at - 0.5) * P, Y - 50, '不偷', { fs: 14, c: 'big blu' })); }
          if (h.take) { o.push(arc('tk', (at - 2) * P, at * P, Y + 46, 0, { c: h.pick === 'skip' ? 'dim' : 'ok', bend: 44 })); if (h.pick !== 'skip') o.push(S.text('tt', (at - 1) * P, Y + 82, `偷，+${a[at - 1]}`, { fs: 14, c: 'big grn' })); }
          return [AF.block(o, { ext: [-70, -76, n * P + 40, Y + 94] })];
        });
        dp[0] = 0; dp[1] = a[0]; R.step('init', `只看第 1 间，当然偷，拿 ${a[0]}。0 间就是 0。`, { k: 'new', hl: { 1: 'cur' }, v: {} });
        for (let i = 2; i <= n; i++) {
          at = i; const s = dp[i - 1], t = dp[i - 2] + a[i - 1]; R.step('skip', `第 ${i} 间。**不偷**：和前 ${i - 1} 间的结果一样，${s}。`, { k: 'cmp', skip: 1, hl: { [i - 1]: 'vis' }, v: { i, skip: s, take: undefined } });
          R.step('take', `**偷**：前一间不能动，用前 ${i - 2} 间的 ${dp[i - 2]}，加上这间的 ${a[i - 1]}，得 ${t}。`, { k: 'cmp', skip: 1, take: 1, hl: { [i - 1]: 'vis', [i - 2]: 'ok' }, v: { take: t } });
          dp[i] = Math.max(s, t); R.step('max', `取大的：max(${s}, ${t}) = **${dp[i]}**，${t > s ? '偷' : '不偷'}。`, { k: 'new', skip: 1, take: 1, pick: t > s ? 'take' : 'skip', hl: { [i]: 'cur' } });
        }
        for (let i = n; i >= 1;) { if (i === 1 ? dp[1] > 0 : dp[i] !== dp[i - 1]) { lit.unshift(i); i -= 2; } else i--; } at = 0;
        R.step('end', `最多能拿 **${dp[n]}**，偷的是第 ${lit.join('、')} 间：${lit.map((k) => a[k - 1]).join(' + ')}。`, { k: 'ok', hl: { [n]: 'ok' }, v: { i: undefined, skip: undefined, take: undefined } });
        return dp[n];
      },
    }],
  });

  AF.add({
    id: 'lc322', no: 322, title: '零钱兑换', slug: 'coin-change', diff: 'mid', cat: 'lc-dp', tags: ['动态规划', '完全背包'],
    brief: '有几种面额的硬币，每种都有无限个。凑出 amount 最少要几枚？凑不出返回 -1。',
    key: '假设最后一枚是 c，==前面就要凑 i − c==。每种硬币都试一次，取最少的再加 1。',
    idea: `
      定义 \`dp[i]\`：凑出 i 元最少要几枚。

      最后放进去的那枚硬币可能是任何一种面额 c。如果是 c，那之前已经凑好了 i − c 元，用了 \`dp[i-c]\` 枚，加上这一枚就是 \`dp[i-c] + 1\`。所有面额都试一遍，取最小。

      凑不出来的金额记成“无穷大”，代码里用 \`amount + 1\`，因为最多也只会用 amount 枚。

      > 为什么不能贪心，每次拿最大的？面额 [1, 5, 6] 凑 10：贪心是 6+1+1+1+1 = 5 枚，其实 5+5 只要 2 枚。
    `,
    cx: [['动态规划', 'O(amount · n)', 'O(amount)', 'n 是硬币种类']],
    traps: ['无穷大不要用 `Integer.MAX_VALUE`，加 1 会溢出成负数。', '`dp[0] = 0` 是所有计算的起点。'],
    qa: [['求一共有多少种凑法（LC 518）怎么改？', '`dp[j] += dp[j - c]`，并且硬币要放在外层循环，否则会把 1+2 和 2+1 算成两种。'], ['为什么这是完全背包？', '每种硬币可以无限使用，容量是金额，求装满时的最少件数。']],
    rel: ['knapsack', 'dp', 'lc279', 'lc39', 'greedy'],
    demos: [{
      name: '最后一枚是谁', inputs: [{ key: 'coins', type: 'ints', label: '硬币', def: [1, 5, 6], min: 1, max: 4, lo: 1, hi: 12, uniq: true }, { key: 'amount', type: 'int', label: 'amount', def: 10, min: 0, max: 13 }], gen: () => ({ coins: U.uniq(3, 1, 7), amount: U.rnd(6, 12) }), presets: [['凑不出来', { coins: [4, 6], amount: 9 }], ['经典例子', { coins: [1, 2, 5], amount: 11 }]],
      ref: ({ coins, amount }) => { let s = new Set([0]), k = 0; const seen = new Set([0]); while (s.size) { if (s.has(amount)) return k; const t = new Set(); s.forEach((x) => coins.forEach((c) => { if (x + c <= amount && !seen.has(x + c)) { seen.add(x + c); t.add(x + c); } })); s = t; k++; } return -1; },
      code: J`
class Solution {
    public int coinChange(int[] coins, int amount) {
        int[] dp = new int[amount + 1];              // dp[i]：凑 i 元最少几枚
        Arrays.fill(dp, amount + 1);                 // 当作无穷大   //@init
        dp[0] = 0;                                                  //@init
        for (int i = 1; i <= amount; i++)
            for (int c : coins)
                if (c <= i)
                    dp[i] = Math.min(dp[i], dp[i - c] + 1);         //@try
        return dp[amount] > amount ? -1 : dp[amount];               //@end
    }
}`,
      run(R, { coins, amount: A }) {
        const dp = Array(A + 1).fill(Infinity), last = {}, W = Math.min(46, 640 / (A + 1) - 8), P = W + 8; const show = (i) => { const o = []; while (i > 0 && last[i]) { o.push(last[i]); i -= last[i]; } return o.sort((a, b) => b - a); };
        R.draw((h) => {
          const row = V.arr(dp.map((x) => (x === Infinity ? '∞' : x)), { w: W, h: 44, label: 'dp', sym: 1, hl: (k) => (h.i === k ? 'cur' : h.fr && h.fr[k] ? h.fr[k] : dp[k] === Infinity ? 'soft' : k <= (h.i ?? A) ? 'ok' : ''), b: { ext: [-W / 2 - 32, -110, A * P + W / 2 + 32, 44] } });
          if (h.tr) h.tr.slice().sort((x, y) => x.c - y.c).forEach((t, q) => { const n = 30 + q * 27; row.shapes.push(arc('a' + t.c, (h.i - t.c) * P, h.i * P, -26, 1, { bend: -n, c: h.best == null ? 'cmp' : t.c === h.best ? 'ok' : 'dim' })); row.shapes.push(S.cell('ac' + t.c, (h.i - t.c / 2) * P, -26 - n / 2 - (t.c * P < 60 ? 13 : 3), t.c, { w: 24, h: 24, round: 'ci', c: 'gold' + (h.best != null && t.c !== h.best ? ' dim' : ''), fs: 13, z: 4 })); });
          const m = h.show != null ? show(h.show) : []; return [V.chips(coins.map((c) => ({ k: c, t: c, c: 'gold' })), { id: 'co', label: '硬币', w: 42, h: 42, fs: 18 }), row, V.chips(m.map((c, k) => ({ k, t: c, c: 'gold' })), { id: 'ans', label: h.show != null ? `${h.show} 元 =` : '组合', w: 36, h: 36, empty: h.show != null && dp[h.show] === Infinity ? '凑不出来' : '（还没算）', b: { ext: [-80, -20, 240, 22] } })];
        });
        dp[0] = 0; R.step('init', '凑 0 元要 0 枚。其他先记成 ∞，表示还不知道能不能凑出来。', { k: 'new', i: 0, v: {} });
        for (let i = 1; i <= A; i++) {
          const tr = coins.filter((c) => c <= i).map((c) => ({ c, n: dp[i - c] + 1 })); const fr = Object.fromEntries(tr.map((t) => [i - t.c, 'cmp']));
          if (!tr.length) { R.step('try', `凑 ${i} 元：所有硬币都太大，凑不出来。`, { k: 'bad', i, show: i, v: { i } }); continue; }
          R.step('try', `凑 **${i}** 元。最后一枚${tr.length > 1 ? '可能' : '只能'}是 ${tr.map((t) => t.c).join('、')}，看看之前的 ${tr.map((t) => i - t.c).join('、')} 元用了几枚。`, { k: 'cmp', i, tr, fr, v: { i } });
          const b = tr.reduce((p, q) => (q.n < p.n ? q : p)); if (b.n === Infinity) { R.step('try', `前面的都凑不出来，${i} 元也**凑不出来**。`, { k: 'bad', i, tr, fr, show: i }); continue; }
          dp[i] = b.n; last[i] = b.c; R.step('try', `${tr.length > 1 ? `min(${tr.map((t) => AF.fmt(t.n)).join(', ')})` : `${dp[i - b.c]} + 1`} = **${b.n}** 枚，最后一枚用 ${b.c}。`, { k: 'new', i, tr, fr: { [i - b.c]: 'cmp' }, best: b.c, show: i });
        }
        const r = dp[A] === Infinity ? -1 : dp[A]; R.step('end', r < 0 ? `${A} 元凑不出来，返回 -1。` : `凑 ${A} 元最少 **${r}** 枚${r ? `：${show(A).join(' + ')}` : ''}。`, { k: r < 0 ? 'bad' : 'ok', i: A, show: A, v: { i: undefined } });
        return r;
      },
    }],
  });

  AF.add({
    id: 'lc279', no: 279, title: '完全平方数', slug: 'perfect-squares', diff: 'mid', cat: 'lc-dp', tags: ['动态规划', '完全背包', 'BFS'],
    brief: '把 n 拆成几个完全平方数（1、4、9、16……）之和，最少要几个？',
    key: '就是==零钱兑换==，硬币换成了 1、4、9、16……',
    idea: `
      “最少几个数加起来等于 n”，和“最少几枚硬币凑出 amount”完全一样。硬币的面额是所有不超过 n 的平方数。

      \`dp[i] = min(dp[i - k²] + 1)\`，k 从 1 开始，直到 k² 超过 i。

      一定有解，因为 1 也是平方数，最差就是 n 个 1。
    `,
    cx: [['动态规划', 'O(n√n)', 'O(n)'], ['四平方和定理', 'O(√n)', 'O(1)', '答案只可能是 1 到 4']],
    traps: ['贪心每次减最大的平方数是错的：12 = 9+1+1+1 是 4 个，而 4+4+4 只要 3 个。'],
    qa: [['还能用什么方法？', 'BFS：把每个数看成一个点，减去一个平方数就是走一步，第一次走到 0 的步数就是答案。'], ['四平方和定理说了什么？', '每个正整数都能写成至多 4 个平方数之和，所以答案不会超过 4。']],
    rel: ['lc322', 'knapsack', 'bfs'],
    demos: [{
      name: '拼正方形', inputs: [{ key: 'n', type: 'int', label: 'n', def: 12, min: 1, max: 14 }], gen: () => ({ n: U.rnd(5, 14) }),
      ref: ({ n }) => { const q = [1, 4, 9]; for (let k = 1; ; k++) { const f = (l, s) => (l ? q.some((x) => x <= s && f(l - 1, s - x)) : s === 0); if (f(k, n)) return k; } },
      code: J`
class Solution {
    public int numSquares(int n) {
        int[] dp = new int[n + 1];                             //@init
        for (int i = 1; i <= n; i++) {
            dp[i] = i;                       // 最差：全用 1
            for (int k = 1; k * k <= i; k++)                   //@try
                dp[i] = Math.min(dp[i], dp[i - k * k] + 1);    //@try
        }
        return dp[n];                                          //@end
    }
}`,
      run(R, { n }) {
        const dp = Array(n + 1).fill(null), last = {}, W = Math.min(42, 640 / (n + 1) - 7), P = W + 7, C = { 1: 'cmp', 2: 'ok', 3: 'p' }; const parts = (i) => { const o = []; while (i > 0) { o.push(last[i]); i -= last[i] ** 2; } return o.sort((a, b) => b - a); };
        R.draw((h) => {
          const row = V.arr(dp.map((x) => x ?? ''), { w: W, h: 42, label: 'dp', sym: 1, hl: (k) => (h.i === k ? 'cur' : h.fr && h.fr.includes(k) ? 'cmp' : dp[k] != null ? 'ok' : ''), b: { ext: [-W / 2 - 32, -92, n * P + W / 2 + 32, 42] } });
          if (h.tr) h.tr.forEach((t) => { const d = t.k * t.k; const n = Math.min(64, 20 + d * P * 0.2), on = t.k === h.best; row.shapes.push(arc('a' + t.k, (h.i - d) * P, h.i * P, -24, 1, { bend: -n, c: on ? 'ok' : 'dim' })); row.shapes.push(S.text('at' + t.k, (h.i - d / 2) * P, -24 - n / 2 - 11, `−${d}`, { fs: 14, c: on ? 'big grn' : 'idx' })); });
          const o = [], q = h.show != null ? parts(h.show) : []; let x = 0; q.forEach((k, j) => { for (let r = 0; r < k; r++) for (let c = 0; c < k; c++) o.push(S.cell(`t${j}-${r}-${c}`, x + c * 22, -r * 22, '', { w: 21, h: 21, round: 3, c: C[k] })); o.push(S.text('l' + j, x + ((k - 1) * 22) / 2, 24, k * k, { fs: 14, c: 'label' })); if (j < q.length - 1) o.push(S.text('+' + j, x + k * 22 + 5, 24, '+', { fs: 14, c: 'label' })); x += k * 22 + 32; });
          return [row, AF.block(o.length ? o : [S.text('no', 0, 0, '拼图会显示在这里', { fs: 14, c: 'idx' })], { ext: [-60, -58, 200, 36] })];
        });
        dp[0] = 0; R.step('init', '0 不需要任何数。', { k: 'new', i: 0, v: {} });
        for (let i = 1; i <= n; i++) {
          const tr = []; for (let k = 1; k * k <= i; k++) tr.push({ k, n: dp[i - k * k] + 1 }); const b = tr.reduce((p, q) => (q.n < p.n ? q : p)); dp[i] = b.n; last[i] = b.k;
          R.step('try', `${i}：最后一个平方数可以是 ${tr.map((t) => t.k * t.k).join('、')}。${tr.length > 1 ? `min(${tr.map((t) => t.n).join(', ')}) = ` : ''}**${b.n}** 个，${parts(i).map((x) => x * x).join(' + ')}。`, { k: 'new', i, tr, best: b.k, fr: [i - b.k * b.k], show: i, v: { i } });
        }
        R.step('end', `${n} = ${parts(n).map((x) => x * x).join(' + ')}，最少 **${dp[n]}** 个。`, { k: 'ok', i: n, show: n, v: { i: undefined } });
        return dp[n];
      },
    }],
  });

  AF.add({
    id: 'lc300', no: 300, title: '最长递增子序列', slug: 'longest-increasing-subsequence', diff: 'mid', cat: 'lc-dp', tags: ['动态规划', '二分查找', '贪心'],
    brief: '从数组里挑一些数，保持原来的顺序，让它们严格递增。最长能挑几个？',
    key: '==以每个数结尾，能接在谁后面==？或者像玩纸牌一样，==每张牌放到第一个不小于它的堆上==，堆数就是答案。',
    idea: `
      **做法一：动态规划。** \`dp[i]\` 表示**以第 i 个数结尾**的最长长度。往前看所有比它小的数 j，接在谁后面最长：\`dp[i] = max(dp[j]) + 1\`。答案是所有 dp 里的最大值。O(n²)。

      **做法二：纸牌堆。** 把数一张张发出来，每张放到**最左边那个堆顶 ≥ 它**的堆上；没有就新开一堆。最后有几堆，答案就是几。

      为什么对？\`tails[k]\` 记录“长度为 k+1 的递增子序列，**最小的结尾**是多少”。结尾越小，后面越容易接上。tails 永远是递增的，所以能用二分查找，O(n log n)。

      > tails 里的内容不一定是一个真实的子序列，只有它的**长度**是对的。
    `,
    cx: [['动态规划', 'O(n²)', 'O(n)'], ['贪心 + 二分', 'O(n log n)', 'O(n)']],
    traps: ['dp 的答案是所有位置的最大值，不是最后一个。', '严格递增用“第一个 ≥ x”的位置；允许相等（非严格）时用“第一个 > x”。'],
    qa: [['tails 数组为什么是递增的？', '长度为 k+1 的递增子序列去掉最后一个，就是长度为 k 的，它的结尾更小。所以更短的，最小结尾也更小。'], ['怎么输出具体的子序列？', '动态规划里记下每个位置是从哪个 j 接过来的，从最大值处倒着走回去。']],
    rel: ['dp', 'binsearch', 'lc34', 'lc1143'],
    demos: [{
      name: '动态规划 O(n²)', inputs: [{ key: 'nums', type: 'ints', label: 'nums', def: [10, 3, 5, 2, 7, 4, 9, 6], min: 1, max: 10, lo: 0, hi: 60 }], gen: () => ({ nums: U.ints(8, 1, 25) }), presets: [['一路下降', { nums: [9, 7, 5, 3, 1] }]],
      ref: ({ nums: a }) => { let b = 0; for (let m = 1; m < 1 << a.length; m++) { const s = a.filter((_, i) => m >> i & 1); if (s.every((x, i) => !i || x > s[i - 1])) b = Math.max(b, s.length); } return b; },
      code: J`
class Solution {
    public int lengthOfLIS(int[] nums) {
        int best = 0;
        int[] dp = new int[nums.length];            // 以 i 结尾的最长长度
        for (int i = 0; i < nums.length; i++) {
            dp[i] = 1;                              // 只有自己    //@one
            for (int j = 0; j < i; j++)
                if (nums[j] < nums[i])                           //@try
                    dp[i] = Math.max(dp[i], dp[j] + 1);          //@try
            best = Math.max(best, dp[i]);                        //@best
        }
        return best;                                             //@end
    }
}`,
      run(R, { nums: a }) {
        const n = a.length, P = 60, dp = Array(n).fill(null), pre = Array(n).fill(-1), mx = Math.max(...a, 1), H = 130, hh = (x) => 14 + (x / mx) * (H - 14); let best = 0;
        R.draw((h) => {
          const path = h.path || [], o = a.map((x, k) => S.bar('b' + k, k * P, 0, 42, hh(x), x, { c: path.includes(k) ? 'ok' : k === h.i ? 'cur' : h.c && h.c.includes(k) ? 'cmp' : h.i != null && k > h.i ? 'plain' : '' })); o.push(S.link('bs', -28, 3, (n - 1) * P + 28, 3, { c: 'base', z: 0 }));
          (h.c || []).forEach((j) => o.push(arc('l' + j, j * P, h.i * P, 88, 0, { c: h.pk === j ? 'ok' : h.pk != null ? 'dim' : 'cmp' }))); path.slice(1).forEach((k, q) => o.push(arc('p' + q, path[q] * P, k * P, 88, 0, { c: 'ok' })));
          return [V.join([[AF.block(o, { ext: [-30, -H - 26, (n - 1) * P + 30, 124] })], [V.arr(dp.map((x) => x ?? ''), { id: 'd', label: 'dp', sym: 1, w: 46, h: 38, gap: 14, hl: (k) => (path.includes(k) ? 'ok' : k === h.i ? 'cur' : h.c && h.c.includes(k) ? 'cmp' : '') }), 0, 42]]), V.chips([{ k: 'b', t: `best = ${best}`, c: best ? 'ok' : '' }], { id: 'b' })];
        });
        R.step(null, 'dp 写在每根柱子下面：以它结尾的递增子序列最长是多少。', { v: { best } });
        for (let i = 0; i < n; i++) {
          const c = U.range(i).filter((j) => a[j] < a[i]); dp[i] = 1; let pk = null; c.forEach((j) => { if (dp[j] + 1 > dp[i]) { dp[i] = dp[j] + 1; pk = j; } }); pre[i] = pk ?? -1; const up = dp[i] > best, v = dp[i]; if (up) best = v;
          if (!c.length) R.step('one best', `${a[i]} 前面没有更小的，只有自己，长度 1。`, { k: 'step', i, v: { i, best } }); else { dp[i] = null; R.step('try', `${a[i]} 可以接在 ${c.map((j) => a[j]).join('、')} 后面，看谁的 dp 最大。`, { k: 'cmp', i, c, v: { i } }); dp[i] = v; R.step('try best', `接在 ${a[pk]} 后面最长：${dp[pk]} + 1 = **${v}**${up ? '，刷新最长' : ''}。`, { k: up ? 'key' : 'new', i, c, pk, v: { best } }); }
        }
        const path = []; for (let k = dp.indexOf(best); k >= 0; k = pre[k]) path.unshift(k); R.step('end', `最长是 **${best}**，比如 ${path.map((k) => a[k]).join(' < ')}。`, { k: 'ok', path, v: { i: undefined } });
        return best;
      },
    }, {
      name: '纸牌堆 O(n log n)', inputs: [{ key: 'nums', type: 'ints', label: 'nums', def: [10, 3, 5, 2, 7, 4, 9, 6], min: 1, max: 10, lo: 0, hi: 60 }], gen: () => ({ nums: U.ints(8, 1, 25) }), presets: [['一路上升', { nums: [1, 3, 5, 7, 9] }]],
      ref: ({ nums: a }) => { const d = []; a.forEach((x, i) => { d[i] = 1 + Math.max(0, ...a.slice(0, i).map((y, j) => (y < x ? d[j] : 0))); }); return Math.max(...d); },
      code: J`
class Solution {
    public int lengthOfLIS(int[] nums) {
        int[] tails = new int[nums.length];        // 每一堆的堆顶
        int size = 0;                                            //@init
        for (int x : nums) {
            int l = 0, r = size;                   // 二分找第一个堆顶 >= x
            while (l < r) {                                      //@find
                int m = (l + r) >>> 1;                           //@find
                if (tails[m] < x) l = m + 1;                     //@find
                else r = m;                                      //@find
            }
            tails[l] = x;                                        //@put
            if (l == size) size++;                 // 新开一堆    //@grow
        }
        return size;                                             //@end
    }
}`,
      run(R, { nums: a }) {
        const n = a.length, piles = []; let at = -1, mxd = 1, mxp = 1; { const t = [], c = []; a.forEach((x) => { let l = t.findIndex((y) => y >= x); if (l < 0) l = t.length; t[l] = x; c[l] = (c[l] || 0) + 1; }); mxd = Math.max(...c); mxp = t.length; }
        R.draw((h) => {
          const o = []; piles.forEach((p, k) => p.forEach((id, d) => { const top = d === p.length - 1; o.push(S.cell('k' + id, k * 66, d * 36, a[id], { w: 52, h: 32, round: 5, fs: 17, c: top ? (h.hit === k ? 'cur' : h.cmp && h.cmp.includes(k) ? 'cmp' : 'ok') : 'dim', fk: 'a:' + id })); })); U.range(mxp, (k) => o.push(S.text('n' + k, k * 66, -30, `第${k + 1}堆`, { fs: 12, c: 'idx' })));
          return [V.arr(a, { w: 44, h: 44, idx: false, hl: (i) => (i === at ? 'cur' : i < at ? 'dim' : '') }), AF.block(o, { ext: [-30, -40, (mxp - 1) * 66 + 30, (mxd - 1) * 36 + 20] }), V.chips([{ k: 's', t: `${piles.length} 堆`, c: piles.length ? 'cmp' : '' }], { id: 's' })];
        });
        R.step('init', '像发牌一样，一张一张放。规则：放到最左边那个堆顶 ≥ 它的堆上，没有就开新堆。', { v: { size: 0 } });
        a.forEach((x, i) => {
          at = i; const tops = piles.map((p) => a[p[p.length - 1]]); let l = tops.findIndex((y) => y >= x); const nw = l < 0; if (nw) l = piles.length;
          if (piles.length) R.step('find', nw ? `${x} 比所有堆顶都大（${tops.join('、')}），没有能放的堆。` : `堆顶是 ${tops.join('、')}。第一个 ≥ ${x} 的是第 ${l + 1} 堆的 ${tops[l]}。`, { k: 'cmp', cmp: nw ? U.range(piles.length) : [l], v: { x, l } });
          if (nw) piles.push([i]); else piles[l].push(i); R.step(nw ? 'put grow' : 'put', nw ? `**开新堆**，最长长度变成 ${piles.length}。` : `${x} 盖在 ${tops[l]} 上面。同样的长度，**结尾更小**，后面更容易接。`, { k: nw ? 'key' : 'new', hit: l, v: { x, l, size: piles.length } });
        });
        at = n; R.step('end', `一共 ${piles.length} 堆，最长递增子序列的长度就是 **${piles.length}**。`, { k: 'ok', v: { x: undefined, l: undefined } });
        return piles.length;
      },
    }],
  });

  AF.add({
    id: 'lc139', no: 139, title: '单词拆分', slug: 'word-break', diff: 'mid', cat: 'lc-dp', tags: ['动态规划', '字符串'],
    brief: '字符串能不能用词典里的单词拼出来？单词可以重复使用。',
    key: '==dp[i]：前 i 个字符能不能拼出来==。找一个断点 j：前 j 个能拼，而且 j 到 i 正好是个单词。',
    idea: `
      想象在字母之间的缝隙里插旗：\`dp[i]\` 为真，表示“从开头到这个缝隙”能拼出来。

      第 0 个缝隙（最开头）一定为真。对每个缝隙 i，往前找一个已经插了旗的缝隙 j，如果 \`s[j..i)\` 是词典里的单词，就能从 j 跳到 i，在 i 也插上旗。

      最后看末尾那个缝隙有没有旗。
    `,
    cx: [['动态规划', 'O(n² · L)', 'O(n)', '截取子串和哈希要 O(L)']],
    traps: ['贪心地每次取最长的单词是错的，比如 s = "aaab"，词典有 "aaa"、"aa"、"ab"。', 'j 只需要往前看最长单词那么远，这是常用的剪枝。'],
    qa: [['要输出所有拆分方案（LC 140）怎么办？', '记忆化搜索：对每个起点返回所有拆法，先用本题判断能不能拆，避免无用的展开。'], ['为什么也算完全背包？', '单词是物品，可以重复用；字符串是容量，要正好装满，而且讲究顺序，所以容量放外层循环。']],
    rel: ['dp', 'knapsack', 'lc208', 'lc322'],
    demos: [{
      name: '在缝隙里插旗', inputs: [{ key: 's', type: 'str', label: 's', def: 'catsanddog', min: 1, max: 13, re: /^[a-z]+$/, reMsg: '只能用小写字母' }, { key: 'wordDict', type: 'strs', label: '词典', def: ['cat', 'cats', 'and', 'sand', 'dog'], min: 1, max: 6 }], gen: () => { const w = U.shuffle(['an', 'ant', 'tea', 'at', 'eat', 'a', 'ten', 'net']).slice(0, 4); let s = ''; while (s.length < 7) s += U.pick(w); if (Math.random() < 0.35) s = s.slice(0, -1) + U.pick(['x', 't', 'n']); return { s: s.slice(0, 12), wordDict: w }; }, presets: [['拼不出来', { s: 'catsandog', wordDict: ['cats', 'dog', 'sand', 'and', 'cat'] }], ['贪心会错', { s: 'aaab', wordDict: ['aaa', 'aa', 'ab'] }]],
      ref: ({ s, wordDict }) => { const f = (t) => !t || wordDict.some((w) => t.startsWith(w) && f(t.slice(w.length))); return f(s); },
      code: J`
class Solution {
    public boolean wordBreak(String s, List<String> wordDict) {
        Set<String> dict = new HashSet<>(wordDict);
        boolean[] dp = new boolean[s.length() + 1];   // 前 i 个能不能拼
        dp[0] = true;                                              //@init
        for (int i = 1; i <= s.length(); i++)
            for (int j = 0; j < i; j++)
                if (dp[j] && dict.contains(s.substring(j, i))) {   //@try
                    dp[i] = true;                                  //@hit
                    break;                                         //@hit
                }
        return dp[s.length()];                                     //@end
    }
}`,
      run(R, { s, wordDict }) {
        const n = s.length, P = Math.min(54, 620 / n), dp = Array(n + 1).fill(null), from = {};
        R.draw((h) => {
          const o = [], inn = (k) => h.seg && k >= h.seg[0] && k < h.seg[1]; [...s].forEach((c, k) => o.push(S.cell('c' + k, k * P, 0, c, { w: P - 12, h: 42, c: h.path ? ['ok', 'vis', 'p', 'o', 'cmp'][h.path.findIndex((q) => k >= q[0] && k < q[1]) % 5] || '' : inn(k) ? (h.hit ? 'ok' : 'cmp') : '' })));
          dp.forEach((v, k) => { const X = (k - 0.5) * P; o.push(S.link('g' + k, X, -26, X, 34, { c: v ? 'ok' : 'faint', z: 0 })); o.push(S.cell('d' + k, X, 46, v == null ? '' : v ? 'T' : 'F', { w: 26, h: 24, round: 'ci', fs: 13, c: h.i === k ? 'cur' : v ? 'ok' : v == null ? 'empty' : 'soft' })); o.push(S.text('x' + k, X, 68, k, { fs: 11, c: 'idx' })); if (v) o.push(S.icon('f' + k, 'flag', X + 7, -38, { s: 0.62, en: 'drop' })); });
          (h.tr || []).forEach(([j, i, ok]) => o.push(S.link('t' + j, (j - 0.5) * P, 82, (i - 0.5) * P, 82, { arrow: 1, bend: 24 + (i - j) * 7, c: ok ? 'ok' : 'dim', p1: 2, p2: 3 })));
          return [V.chips(wordDict.map((w) => ({ k: w, t: w, c: h.word === w ? 'ok' : '' })), { id: 'di', label: '词典', round: 7, h: 30, fs: 15 }), AF.block(o, { ext: [-P * 0.5 - 16, -58, (n - 0.5) * P + 22, 82 + 22 + Math.min(n, 7) * 5] })];
        });
        dp[0] = true; R.step('init', '在最开头插一面旗：前 0 个字符，不需要任何单词。', { k: 'new', i: 0, v: {} });
        for (let i = 1; i <= n; i++) {
          const js = U.range(i).filter((j) => dp[j]), hit = js.find((j) => wordDict.includes(s.slice(j, i))), t = (hit == null ? js : js.filter((j) => j <= hit));
          if (hit != null) { dp[i] = true; from[i] = hit; const w = s.slice(hit, i); R.step('try hit', `第 ${i} 个缝隙：缝隙 ${hit} 有旗，中间的“${w}”**是个单词**，插旗。`, { k: 'key', i, seg: [hit, i], hit: 1, word: w, tr: [[hit, i, 1]], v: { i, j: hit } }); }
          else { dp[i] = false; R.step('try', `第 ${i} 个缝隙：从有旗的 ${js.join('、')} 出发，${t.map((j) => `“${s.slice(j, i)}”`).join('、')}${t.length > 1 ? '都' : ''}不在词典里。`, { k: 'step', i, tr: t.map((j) => [j, i, 0]), v: { i, j: undefined } }); }
        }
        const path = []; if (dp[n]) for (let i = n; i > 0; i = from[i]) path.unshift([from[i], i]); R.step('end', dp[n] ? `末尾有旗，**能拼**：${path.map(([a, b]) => s.slice(a, b)).join(' + ')}。` : '末尾没有旗，**拼不出来**，返回 false。', { k: dp[n] ? 'ok' : 'bad', path: dp[n] ? path : null, v: { i: undefined, j: undefined } });
        return dp[n];
      },
    }],
  });

  AF.add({
    id: 'lc416', no: 416, title: '分割等和子集', slug: 'partition-equal-subset-sum', diff: 'mid', cat: 'lc-dp', tags: ['动态规划', '0/1 背包'],
    brief: '能不能把数组分成两组，让两组的和相等？',
    key: '转化成 ==0/1 背包：能不能从里面挑一些数，正好凑出总和的一半==。',
    idea: `
      两组相等，每组就都是总和的一半。所以：

      1. 总和是奇数，直接不行。
      2. 否则问：能不能挑一些数，和正好是 \`half\`？

      \`dp[j]\` 表示能不能凑出 j。每来一个数 x，凡是原来能凑出 \`j - x\` 的，现在都能凑出 j。

      每个数只能用一次，所以 j 要**从大到小**更新。如果从小到大，刚更新的结果会被同一个数再用一次。
    `,
    cx: [['0/1 背包', 'O(n · half)', 'O(half)']],
    traps: ['内层循环必须倒着来。', '先判断总和是不是偶数。'],
    qa: [['为什么倒着更新就能保证每个数只用一次？', '算 dp[j] 时，dp[j − x] 在它左边，还没有被这一轮更新过，存的是上一轮的结果。'], ['目标和（LC 494）怎么转化？', '设正数之和为 P，则 P = (总和 + target) / 2，变成“有多少种方法凑出 P”。']],
    rel: ['knapsack', 'lc322', 'dp'],
    demos: [{
      name: '能凑出哪些数', inputs: [{ key: 'nums', type: 'ints', label: 'nums', def: [1, 5, 10, 6], min: 1, max: 6, lo: 1, hi: 20, check: (a) => (a.reduce((x, y) => x + y, 0) > 28 ? '总和不要超过 28，不然画不下' : '') }], gen: () => { for (;;) { const nums = U.ints(U.rnd(4, 5), 1, 8), s = nums.reduce((a, b) => a + b, 0); if (s <= 26 && (s % 2 === 0 || Math.random() < 0.15)) return { nums }; } }, presets: [['凑不出一半', { nums: [2, 2, 3, 9] }], ['总和是奇数', { nums: [1, 2, 4] }]],
      ref: ({ nums: a }) => { const s = a.reduce((x, y) => x + y, 0); for (let m = 0; m < 1 << a.length; m++) if (a.reduce((t, x, i) => t + (m >> i & 1 ? x : 0), 0) * 2 === s) return true; return false; },
      code: J`
class Solution {
    public boolean canPartition(int[] nums) {
        int sum = 0;
        for (int x : nums) sum += x;                     //@sum
        if (sum % 2 == 1) return false;                  //@odd
        int half = sum / 2;
        boolean[] dp = new boolean[half + 1];            // 能不能凑出 j
        dp[0] = true;                                    //@init
        for (int x : nums)                               //@item
            for (int j = half; j >= x; j--)              // 从大到小
                if (dp[j - x]) dp[j] = true;             //@set
        return dp[half];                                 //@end
    }
}`,
      run(R, { nums: a }) {
        const sum = a.reduce((x, y) => x + y, 0), half = Math.floor(sum / 2), W = Math.min(44, 600 / (half + 1) - 5), rows = [U.range(half + 1, (j) => (j ? 0 : 1))], names = ['一个不放']; let hist = [[...rows[0]]], g = null;
        R.draw((h) => [V.arr(a, { w: 44, h: 42, idx: false, label: 'nums', sym: 1, hl: (i) => (g ? (g.includes(i) ? 'ok' : 'p') : i === h.i ? 'cur' : i < (h.i ?? a.length) ? 'dim' : '') }), V.grid(U.range(a.length + 1, (r) => (rows[r] ? rows[r] : Array(half + 1).fill(null))), { w: W, h: 32, colHead: U.range(half + 1), colc: (c) => (c === half ? 'cur' : ''), rowHead: U.range(a.length + 1, (r) => (r ? `放 ${a[r - 1]}` : '开始')), rowc: (r) => (r === (h.i ?? -9) + 1 ? 'cur' : ''), fmt: (v) => (v ? '✓' : ''), hl: (r, c, v) => (v == null ? 'empty' : h.nw && h.nw[0] === r && h.nw[1] === c ? 'cur' : v ? 'ok' : 'soft'), arrows: h.ar ? [{ f: h.ar[0], t: h.ar[1], c: 'cur' }] : [] }), V.chips(g ? [{ k: 'a', t: `${g.map((i) => a[i]).join(' + ')} = ${half}`, c: 'ok' }, { k: 'b', t: `${a.filter((_, i) => !g.includes(i)).join(' + ')} = ${half}`, c: 'p' }] : [{ k: 's', t: `总和 ${sum}，一半是 ${sum / 2}`, c: 'cmp' }], { id: 's' })]);
        if (sum % 2) { R.step('sum odd', `总和 ${sum} 是奇数，不可能平分，返回 false。`, { k: 'bad', v: { sum } }); return false; }
        R.step('sum init', `总和 ${sum}，每组要凑 **${half}**。一开始只能凑出 0。`, { v: { sum, half } });
        for (let i = 0; i < a.length; i++) {
          const x = a[i], p = rows[i], q = [...p]; rows.push(q); R.step('item', `来了 ${x}。原来能凑出的数，都可以再加 ${x}。从大到小看。`, { k: 'cmp', i, v: { x } });
          const nw = []; for (let j = half; j >= x; j--) if (p[j - x] && !p[j]) { q[j] = 1; nw.push(j); R.step('set', `原来能凑 ${j - x}，加上 ${x}，现在能凑 **${j}**${j === half ? '，正好是一半！' : '。'}`, { k: j === half ? 'key' : 'new', i, nw: [i + 1, j], ar: [[i, j - x], [i + 1, j]], v: { j } }); }
          if (!nw.length) R.step('item', '没有新的数能凑出来。', { i });
        }
        const ok = !!rows[a.length][half]; if (ok) { g = []; for (let i = a.length, j = half; i > 0; i--) if (!rows[i - 1][j]) { g.unshift(i - 1); j -= a[i - 1]; } }
        R.step('end', ok ? `能凑出 ${half}，**可以平分**。` : `凑不出 ${half}，不能平分，返回 false。`, { k: ok ? 'ok' : 'bad', v: { x: undefined, j: undefined } });
        return ok;
      },
    }],
  });

  AF.add({
    id: 'lc62', no: 62, title: '不同路径', slug: 'unique-paths', diff: 'mid', cat: 'lc-dp', tags: ['动态规划', '组合数学'],
    brief: '从网格左上角走到右下角，每次只能往右或往下走一步。一共有多少条路？',
    key: '到一个格子，==只能从上面或左边来==，两边的路数相加。',
    idea: `
      \`dp[r][c]\` 是走到这一格的路数。最后一步要么从上面下来，要么从左边过来：

      \`dp[r][c] = dp[r-1][c] + dp[r][c-1]\`

      第一行只能一直往右，第一列只能一直往下，都是 1 条。

      每一行只用到上一行，可以压成一维：\`dp[c] += dp[c-1]\`。

      > 数学做法：总共要走 m+n−2 步，其中 m−1 步往下，答案是组合数 C(m+n−2, m−1)。
    `,
    cx: [['动态规划', 'O(m·n)', 'O(m·n)', '可压缩到 O(n)'], ['组合数', 'O(min(m, n))', 'O(1)']],
    traps: ['第一行和第一列要单独处理，否则下标会越界。', '用组合数时，要边乘边除并用 long，防止溢出。'],
    qa: [['有障碍物（LC 63）怎么改？', '障碍物的格子 dp 是 0。第一行第一列遇到障碍后，后面的也都是 0。'], ['求路上数字之和的最小值（LC 64）呢？', '把相加换成取小：`dp[r][c] = min(上, 左) + 这一格的数`。']],
    rel: ['dp', 'lc70', 'lc1143'],
    demos: [{
      name: '从上面来，从左边来', inputs: [{ key: 'm', type: 'int', label: '行 m', def: 4, min: 1, max: 5 }, { key: 'n', type: 'int', label: '列 n', def: 5, min: 1, max: 7 }], gen: () => ({ m: U.rnd(2, 4), n: U.rnd(3, 6) }), ref: ({ m, n }) => { let r = 1; for (let i = 1; i < m; i++) r = (r * (n - 1 + i)) / i; return Math.round(r); },
      code: J`
class Solution {
    public int uniquePaths(int m, int n) {
        int[][] dp = new int[m][n];
        for (int r = 0; r < m; r++)
            for (int c = 0; c < n; c++)
                if (r == 0 || c == 0) dp[r][c] = 1;             //@edge
                else dp[r][c] = dp[r - 1][c] + dp[r][c - 1];    //@add
        return dp[m - 1][n - 1];                                //@end
    }
}`,
      run(R, { m, n }) {
        const d = U.range(m, () => Array(n).fill(null)), W = 62;
        R.draw((h) => { const b = V.grid(d, { w: W, h: 56, gap: 6, hl: (r, c, v) => (h.at && h.at[0] === r && h.at[1] === c ? 'cur' : h.src && h.src.some((q) => q[0] === r && q[1] === c) ? 'cmp' : h.end && h.path.some((q) => q[0] === r && q[1] === c) ? 'ok' : v != null ? (r && c ? 'ok' : 'vis') : ''), arrows: (h.src || []).map((q, i) => ({ k: i, f: q, t: h.at, c: i ? 'p' : 'cur' })), path: h.path }); const w = h.walk || [0, 0]; b.shapes.push(S.icon('me', 'climber', -W / 2 - 24, 0, { s: 0.9 }), S.icon('fl', 'flag', (n - 1) * (W + 6) + W / 2 + 22, (m - 1) * 62, { s: 0.9 })); return [b]; });
        R.step(null, '小人在左上角，小旗在右下角。每一格写“走到这里有几条路”。', { v: {} });
        for (let c = 0; c < n; c++) d[0][c] = 1; for (let r = 0; r < m; r++) d[r][0] = 1; R.step('edge', '第一行只能一路往右，第一列只能一路往下，都只有 **1** 条路。', { k: 'new' });
        for (let r = 1; r < m; r++) for (let c = 1; c < n; c++) { d[r][c] = d[r - 1][c] + d[r][c - 1]; R.step('add', `从上面来 ${d[r - 1][c]} 条，从左边来 ${d[r][c - 1]} 条，一共 **${d[r][c]}** 条。`, { k: 'new', at: [r, c], src: [[r - 1, c], [r, c - 1]], v: { r, c } }); }
        const path = [[0, 0]]; let r = 0, c = 0; while (r < m - 1 || c < n - 1) { if (c < n - 1 && (r === m - 1 || (r + c) % 3 !== 1)) c++; else r++; path.push([r, c]); } R.step('end', `走到右下角一共 **${d[m - 1][n - 1]}** 条路，画出来的是其中一条。`, { k: 'ok', end: 1, path, v: { r: undefined, c: undefined } });
        return d[m - 1][n - 1];
      },
    }],
  });

  AF.add({
    id: 'lc5', no: 5, title: '最长回文子串', slug: 'longest-palindromic-substring', diff: 'mid', cat: 'lc-dp', tags: ['字符串', '中心扩展', '动态规划'],
    brief: '找出字符串里最长的一段，正着读和倒着读一样。',
    key: '回文都有一个中心。==从每个中心向两边扩==，两边一样就继续。中心可能是一个字母，也可能是两个字母之间。',
    idea: `
      回文左右对称，所以一定有一个中心。把每个位置都当成中心，向两边扩展，扩到两边不一样为止。

      中心有两种：

      - 长度是奇数：中心是一个字母，从 \`(i, i)\` 开始扩。
      - 长度是偶数：中心在两个字母之间，从 \`(i, i+1)\` 开始扩。

      一共 2n − 1 个中心，每个最多扩 n 步，O(n²)。

      > 动态规划的写法：\`dp[l][r] = s[l]==s[r] && dp[l+1][r-1]\`，时间一样，但要 O(n²) 空间。中心扩展更省，也更好写。
    `,
    cx: [['中心扩展', 'O(n²)', 'O(1)'], ['动态规划', 'O(n²)', 'O(n²)'], ['Manacher', 'O(n)', 'O(n)', '面试一般不要求']],
    traps: ['别漏了偶数长度的情况。', '扩展停下来时，l 和 r 已经多走了一步，长度是 `r - l - 1`。', '起点公式 `i - (len - 1) / 2` 对奇偶都成立。'],
    qa: [['统计有多少个回文子串（LC 647）怎么改？', '每成功扩展一次，计数加 1。'], ['最长回文子序列（LC 516）能用中心扩展吗？', '不能，子序列可以不连续。用区间 DP：两端相等就 dp[l+1][r-1] + 2，否则取去掉一端的较大值。']],
    rel: ['dp', 'lc3', 'lc1143'],
    demos: [{
      name: '中心扩展', inputs: [{ key: 's', type: 'str', label: 's', def: 'cbabbad', min: 1, max: 11, re: /^[a-z0-9]+$/, reMsg: '只能用小写字母和数字' }], gen: () => ({ s: U.str(U.rnd(6, 8), 'abc') }), presets: [['整个都是', { s: 'racecar' }], ['全一样', { s: 'aaaa' }]],
      ref: ({ s }) => { for (let L = s.length; L; L--) for (let i = 0; i + L <= s.length; i++) { const t = s.slice(i, i + L); if (t === [...t].reverse().join('')) return t; } return ''; },
      code: J`
class Solution {
    public String longestPalindrome(String s) {
        int start = 0, len = 0;                             //@init
        for (int i = 0; i < s.length(); i++) {
            int a = expand(s, i, i);        // 中心是一个字母 //@odd
            int b = expand(s, i, i + 1);    // 中心在缝隙里   //@even
            int m = Math.max(a, b);
            if (m > len) {                                  //@best
                len = m;                                    //@best
                start = i - (m - 1) / 2;                    //@best
            }
        }
        return s.substring(start, start + len);             //@end
    }

    private int expand(String s, int l, int r) {
        while (l >= 0 && r < s.length() && s.charAt(l) == s.charAt(r)) {  //@grow
            l--;                                            //@grow
            r++;                                            //@grow
        }
        return r - l - 1;                                   //@stop
    }
}`,
      run(R, { s }) {
        const n = s.length, W = 50, G = 8; let st = 0, len = 0;
        R.draw((h) => { const b = V.arr([...s], { w: W, h: W, gap: G, hl: (i) => (h.end ? (i >= st && i < st + len ? 'ok' : 'dim') : h.miss && h.miss.includes(i) ? 'bad' : h.w && i >= h.w[0] && i <= h.w[1] ? (i === h.w[0] || i === h.w[1] ? 'cur' : 'cmp') : len && i >= st && i < st + len ? 'ok' : ''), ptr: h.end || !h.p ? {} : { l: h.p[0] >= 0 ? { i: h.p[0], c: 'b' } : null, r: h.p[1] < n ? { i: h.p[1], c: 'p' } : null }, b: { ext: [-W / 2 - 4, -72, (n - 1) * (W + G) + W / 2 + 4, 66] } }); if (h.mid != null) b.shapes.push(S.link('mid', h.mid * (W + G), -W / 2 - 34, h.mid * (W + G), -W / 2 - 6, { c: 'cur', arrow: 1 })), b.shapes.push(S.text('mt', h.mid * (W + G), -W / 2 - 42, '中心', { fs: 14, c: 'big red' })); return [b, V.chips([{ k: 'b', t: len ? `最长：${s.slice(st, st + len)}（${len}）` : '最长：还没有', c: len ? 'ok' : '' }], { id: 'b' })]; });
        R.step('init', '把每个字母、每条缝隙都当作中心，向两边扩。', { v: { start: st, len } });
        for (let i = 0; i < n; i++) {
          let best = 0; for (const [tag, r0, mid, name] of [['odd', i, i, `字母 ${s[i]}`], ['even', i + 1, i + 0.5, `${s[i]} 和 ${s[i + 1] ?? ''} 之间`]]) {
            let l = i, r = r0; if (r >= n) continue; if (tag === 'even' && s[l] !== s[r]) { R.step('even', `中心在${name}：两边就不一样，不用扩。`, { mid, miss: [l, r], v: { i, l, r } }); continue; }
            R.step(tag, `中心是${name}${tag === 'even' ? '，两边一样' : ''}。`, { k: 'cmp', mid, w: [l, r], p: [l, r], v: { i, l, r } }); let w = [l, r];
            for (;;) { l--; r++; if (l < 0 || r >= n) { R.step('stop', `碰到边了，停。长度 ${r - l - 1}。`, { mid, w, p: [l, r], v: { l, r } }); break; } if (s[l] !== s[r]) { R.step('stop', `${s[l]} 和 ${s[r]} 不一样，停。长度 ${r - l - 1}。`, { mid, miss: [l, r], w, p: [l, r], v: { l, r } }); break; } w = [l, r]; R.step('grow', `两边都是 ${s[l]}，**继续扩**。`, { k: 'step', mid, w, p: [l, r], v: { l, r } }); }
            best = Math.max(best, r - l - 1);
          }
          if (best > len) { len = best; st = i - ((best - 1) >> 1); R.step('best', `比之前的都长，记下 **${s.slice(st, st + len)}**。`, { k: 'key', v: { start: st, len } }); }
        }
        R.step('end', `最长的回文子串是 **${s.slice(st, st + len)}**。`, { k: 'ok', end: 1, v: { i: undefined, l: undefined, r: undefined } });
        return s.slice(st, st + len);
      },
    }],
  });

  AF.add({
    id: 'lc1143', no: 1143, title: '最长公共子序列', slug: 'longest-common-subsequence', diff: 'mid', cat: 'lc-dp', tags: ['动态规划', '字符串'],
    brief: '两个字符串的最长公共子序列有多长？子序列可以不连续，但顺序不能变。',
    key: '==最后一个字母一样，就从左上角 +1；不一样，就取上面和左边较大的==。',
    idea: `
      \`dp[i][j]\`：第一个串的前 i 个字母和第二个串的前 j 个字母，最长公共子序列的长度。

      看两边的**最后一个字母**：

      - 一样：这个字母肯定可以用，长度 = \`dp[i-1][j-1] + 1\`，从**左上角**来。
      - 不一样：至少有一个用不上。丢掉第一个串的最后一个，或者丢掉第二个串的，取大的：\`max(dp[i-1][j], dp[i][j-1])\`。

      第 0 行和第 0 列是空串，都是 0。

      从右下角顺着箭头倒着走，每次走斜线就取一个字母，能还原出子序列。
    `,
    cx: [['动态规划', 'O(m·n)', 'O(m·n)', '只求长度可压缩到 O(n)']],
    traps: ['dp 比字符串多一行一列，字符下标是 i − 1 和 j − 1。', '子序列和子串不同。子串要连续，不相等时 dp 直接变成 0。'],
    qa: [['最长公共子串（要求连续）怎么改？', '不相等时 dp[i][j] = 0，答案取整张表的最大值。'], ['Git 的 diff 和它有什么关系？', '两个版本按行求最长公共子序列，公共的行保留，其余的就是增加和删除。']],
    rel: ['dp', 'lc72', 'lc300'],
    demos: [{
      name: '填表', inputs: [{ key: 'text1', type: 'str', label: '串 1', def: 'abcde', min: 1, max: 6, re: /^[a-z]+$/, reMsg: '只能用小写字母' }, { key: 'text2', type: 'str', label: '串 2', def: 'bace', min: 1, max: 7, re: /^[a-z]+$/, reMsg: '只能用小写字母' }], gen: () => ({ text1: U.str(4, 'abcd'), text2: U.str(5, 'abcd') }),
      ref: ({ text1: a, text2: b }) => { let r = 0; for (let m = 0; m < 1 << a.length; m++) { const t = [...a].filter((_, i) => m >> i & 1); let k = 0; for (const c of b) if (c === t[k]) k++; if (k === t.length) r = Math.max(r, k); } return r; },
      code: J`
class Solution {
    public int longestCommonSubsequence(String text1, String text2) {
        int m = text1.length(), n = text2.length();
        int[][] dp = new int[m + 1][n + 1];                       //@init
        for (int i = 1; i <= m; i++)
            for (int j = 1; j <= n; j++)
                if (text1.charAt(i - 1) == text2.charAt(j - 1))
                    dp[i][j] = dp[i - 1][j - 1] + 1;              //@same
                else
                    dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);  //@diff
        return dp[m][n];                                          //@end
    }
}`,
      run(R, { text1: a, text2: b }) {
        const m = a.length, n = b.length, d = U.range(m + 1, (i) => U.range(n + 1, (j) => (i && j ? null : 0))), path = []; let marks = [];
        R.draw((h) => [V.grid(d, { w: 50, h: 44, colHead: ['∅', ...b], rowHead: ['∅', ...a], colc: (c) => (h.at && h.at[1] === c ? (h.same ? 'ok' : 'cur') : marks.some((q) => q[1] === c) ? 'ok' : ''), rowc: (r) => (h.at && h.at[0] === r ? (h.same ? 'ok' : 'cur') : marks.some((q) => q[0] === r) ? 'ok' : ''), hl: (r, c, v) => (h.at && h.at[0] === r && h.at[1] === c ? 'cur' : marks.some((q) => q[0] === r && q[1] === c) ? 'ok' : h.src && h.src.some((q) => q[0] === r && q[1] === c) ? 'cmp' : v == null ? '' : r && c ? 'vis' : 'soft'), arrows: (h.src || []).map((q, i) => ({ k: i, f: q, t: h.at, c: h.same ? 'ok' : q === h.win ? 'cur' : '' })), path: h.path }), V.chips(marks.map((q) => ({ k: q[0], t: a[q[0] - 1], c: 'ok' })), { id: 's', label: '公共子序列', empty: '（最后倒着找）', b: { ext: [-90, -20, 200, 22] } })]);
        R.step('init', '第一行和第一列是和空串比，都是 0。', { v: {} });
        for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) {
          if (a[i - 1] === b[j - 1]) { d[i][j] = d[i - 1][j - 1] + 1; R.step('same', `最后都是 **${a[i - 1]}**，一样！左上角 ${d[i - 1][j - 1]} + 1 = ${d[i][j]}。`, { k: 'key', same: 1, at: [i, j], src: [[i - 1, j - 1]], v: { i, j } }); }
          else { const u = [i - 1, j], l = [i, j - 1], w = d[i - 1][j] >= d[i][j - 1] ? u : l; d[i][j] = Math.max(d[i - 1][j], d[i][j - 1]); R.step('diff', `${a[i - 1]} 和 ${b[j - 1]} 不一样，取上面 ${d[i - 1][j]} 和左边 ${d[i][j - 1]} 里大的：${d[i][j]}。`, { at: [i, j], src: [u, l], win: w, v: { i, j } }); }
        }
        let i = m, j = n; path.push([i, j]); while (i && j) { if (a[i - 1] === b[j - 1]) { marks.unshift([i, j]); i--; j--; } else if (d[i - 1][j] >= d[i][j - 1]) i--; else j--; path.push([i, j]); }
        R.step('end', d[m][n] ? `从右下角倒着走，每次走斜线就拿一个字母：**${marks.map((q) => a[q[0] - 1]).join('')}**，长度 ${d[m][n]}。` : '没有公共的字母，长度是 0。', { k: 'ok', path, v: { i: undefined, j: undefined } });
        return d[m][n];
      },
    }],
  });

  AF.add({
    id: 'lc72', no: 72, title: '编辑距离', slug: 'edit-distance', diff: 'mid', cat: 'lc-dp', tags: ['动态规划', '字符串'],
    brief: '每次可以插入、删除或替换一个字母，把 word1 变成 word2 最少要几步？',
    key: '最后一个字母一样就不用动，==左上角直接抄下来==；不一样，就在==替换（左上）、删除（上）、插入（左）==里挑最少的，再加 1。',
    idea: `
      \`dp[i][j]\`：把 word1 的前 i 个字母变成 word2 的前 j 个字母，最少几步。

      看最后一个字母：

      - 一样：不用动，等于 \`dp[i-1][j-1]\`。
      - 不一样，有三种办法，取最少的加 1：
        
      | 操作 | 从哪来 | 意思 |
      |---|---|---|
      | 替换 | 左上 | 把最后一个字母改成一样的 |
      | 删除 | 上 | 删掉 word1 的最后一个 |
      | 插入 | 左 | 在 word1 末尾补上 word2 的最后一个 |

      第 0 行：空串变成 j 个字母，要插入 j 次。第 0 列：i 个字母变成空串，要删除 i 次。
    `,
    cx: [['动态规划', 'O(m·n)', 'O(m·n)', '可压缩到 O(n)']],
    traps: ['第一行第一列不是 0，而是 0、1、2、3……', '字母一样时直接抄左上角，不要加 1。'],
    qa: [['三个方向分别对应什么操作？', '左上是替换（或者相同不动），上面是删除，左边是插入。'], ['编辑距离有什么用？', '拼写纠错、搜索框的“您是不是要找”、DNA 序列比对、代码 diff。']],
    rel: ['lc1143', 'dp', 'lc139'],
    demos: [{
      name: '填表', inputs: [{ key: 'word1', type: 'str', label: 'word1', def: 'horse', min: 1, max: 6, re: /^[a-z]+$/, reMsg: '只能用小写字母' }, { key: 'word2', type: 'str', label: 'word2', def: 'ros', min: 1, max: 7, re: /^[a-z]+$/, reMsg: '只能用小写字母' }], gen: () => ({ word1: U.str(4, 'abcd'), word2: U.str(U.rnd(3, 5), 'abcd') }), presets: [['拼写纠错', { word1: 'recieve'.slice(2, 7), word2: 'ceive' }]],
      ref: ({ word1: a, word2: b }) => { const m = new Map(), f = (i, j) => { if (!i || !j) return i + j; const k = i * 99 + j; if (!m.has(k)) m.set(k, a[i - 1] === b[j - 1] ? f(i - 1, j - 1) : 1 + Math.min(f(i - 1, j - 1), f(i - 1, j), f(i, j - 1))); return m.get(k); }; return f(a.length, b.length); },
      code: J`
class Solution {
    public int minDistance(String word1, String word2) {
        int m = word1.length(), n = word2.length();
        int[][] dp = new int[m + 1][n + 1];
        for (int i = 0; i <= m; i++) dp[i][0] = i;     // 全删   //@init
        for (int j = 0; j <= n; j++) dp[0][j] = j;     // 全插   //@init
        for (int i = 1; i <= m; i++)
            for (int j = 1; j <= n; j++)
                if (word1.charAt(i - 1) == word2.charAt(j - 1))
                    dp[i][j] = dp[i - 1][j - 1];                //@same
                else
                    dp[i][j] = 1 + Math.min(dp[i - 1][j - 1],   //@diff
                            Math.min(dp[i - 1][j], dp[i][j - 1]));  //@diff
        return dp[m][n];                                        //@end
    }
}`,
      run(R, { word1: a, word2: b }) {
        const m = a.length, n = b.length, d = U.range(m + 1, (i) => U.range(n + 1, (j) => (i && j ? null : i + j))); let ops = [], path = null;
        R.draw((h) => [[V.grid(d, { w: 52, h: 44, colHead: ['∅', ...b], rowHead: ['∅', ...a], colc: (c) => (h.at && h.at[1] === c ? (h.same ? 'ok' : 'cur') : ''), rowc: (r) => (h.at && h.at[0] === r ? (h.same ? 'ok' : 'cur') : ''), hl: (r, c, v) => (h.at && h.at[0] === r && h.at[1] === c ? 'cur' : path && path.some((q) => q[0] === r && q[1] === c) ? 'ok' : h.src && h.src.some((q) => q[0] === r && q[1] === c) ? 'cmp' : v == null ? '' : r && c ? 'vis' : 'soft'), arrows: (h.src || []).map((q, i) => ({ k: i, f: q, t: h.at, c: h.same ? 'ok' : q === h.win ? 'cur' : '' })), path }), path ? V.chips(ops.map((t, k) => ({ k, t: t.t, c: t.c })), { id: 'op', round: 7, h: 30, fs: 14, maxW: 130, b: { ext: [0, -16, 140, 100] } }) : V.chips([{ k: 'a', t: '左上：替换', c: h.w3 === 0 ? 'cur' : '' }, { k: 'b', t: '上面：删除', c: h.w3 === 1 ? 'cur' : '' }, { k: 'c', t: '左边：插入', c: h.w3 === 2 ? 'cur' : '' }], { id: 'lg', round: 7, h: 30, fs: 14, maxW: 130, b: { ext: [0, -16, 140, 100] } })]]);
        R.step('init', `第一行：空串要插入几个字母。第一列：要删掉几个字母。`, { v: {} });
        for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) {
          const s = [[i - 1, j - 1], [i - 1, j], [i, j - 1]], x = s.map(([r, c]) => d[r][c]);
          if (a[i - 1] === b[j - 1]) { d[i][j] = x[0]; R.step('same', `最后都是 **${a[i - 1]}**，不用动，抄左上角的 ${x[0]}。`, { k: 'key', same: 1, at: [i, j], src: [s[0]], v: { i, j } }); }
          else { const k = x.indexOf(Math.min(...x)); d[i][j] = x[k] + 1; R.step('diff', `${a[i - 1]} 和 ${b[j - 1]} 不同。替换 ${x[0]}、删除 ${x[1]}、插入 ${x[2]}，选最少的${['替换', '删除', '插入'][k]}：${x[k]} + 1 = **${d[i][j]}**。`, { k: 'new', at: [i, j], src: s, win: s[k], w3: k, v: { i, j } }); }
        }
        let i = m, j = n; path = [[i, j]]; while (i || j) { if (i && j && a[i - 1] === b[j - 1]) { ops.unshift({ t: `${a[i - 1]} 不动`, c: 'soft' }); i--; j--; } else if (i && j && d[i][j] === d[i - 1][j - 1] + 1) { ops.unshift({ t: `${a[i - 1]} 换成 ${b[j - 1]}`, c: 'cmp' }); i--; j--; } else if (i && d[i][j] === d[i - 1][j] + 1) { ops.unshift({ t: `删掉 ${a[i - 1]}`, c: 'cur' }); i--; } else { ops.unshift({ t: `插入 ${b[j - 1]}`, c: 'ok' }); j--; } path.push([i, j]); }
        R.step('end', `最少 **${d[m][n]}** 步。从右下角倒着走，能还原出每一步做了什么。`, { k: 'ok', v: { i: undefined, j: undefined } });
        return d[m][n];
      },
    }],
  });
})();

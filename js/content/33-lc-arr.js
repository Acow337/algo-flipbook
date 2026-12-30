/* 力扣：普通数组 */
(function () {
  'use strict';
  const AF = window.AF, { V, S, U } = AF, J = String.raw;

  AF.add({
    id: 'lc560', no: 560, title: '和为 K 的子数组', slug: 'subarray-sum-equals-k', diff: 'mid', cat: 'lc-arr', tags: ['前缀和', '哈希表'],
    brief: '数一数有多少段连续的子数组，它们的和正好等于 k。数组里可能有负数。',
    key: '一段的和 = 两个前缀和相减。所以==边走边查：之前有几个前缀和等于 `sum - k`==。',
    idea: `
      有负数，所以滑动窗口不管用：窗口变大，和不一定变大。

      设 \`sum\` 是从开头到当前位置的和。如果之前某个位置的前缀和是 \`sum - k\`，那么从那里之后到现在这一段，和就是 \`sum - (sum - k) = k\`。

      所以问题变成：**之前出现过几个 \`sum - k\`**？用哈希表记录每种前缀和出现的次数，边走边查。

      一开始要放一个 \`0 → 1\`，表示“什么都没加”时前缀和是 0。这样从下标 0 开始的子数组也能算到。

      > 和“两数之和”是同一个套路：把两重循环里的“往回找”换成查表。
    `,
    cx: [['前缀和 + 哈希', 'O(n)', 'O(n)'], ['枚举所有区间', 'O(n²)', 'O(1)']],
    traps: ['别忘了初始的 `map.put(0, 1)`。', '先查再存。先存的话 k = 0 时会把空的一段也算进去。', '要加的是**次数**，不是 1，同一个前缀和可能出现多次。'],
    qa: [['为什么不能用滑动窗口？', '滑动窗口要求窗口扩大时和变大、缩小时和变小。有负数就不成立了。'], ['如果要求最长的一段，表里存什么？', '存每个前缀和**第一次**出现的下标，只存一次，不覆盖（LC 525）。']],
    rel: ['prefix', 'lc1', 'lc53'],
    demos: [{
      name: '前缀和 + 哈希', inputs: [{ key: 'nums', type: 'ints', def: [3, 4, 7, 2, -3, 1, 4, 2], min: 1, max: 10, lo: -20, hi: 20 }, { key: 'k', type: 'int', def: 7, min: -100, max: 100 }], gen: () => ({ nums: U.ints(8, -4, 6), k: U.rnd(1, 7) }), presets: [['全是 1', { nums: [1, 1, 1, 1], k: 2 }]],
      ref: ({ nums, k }) => { let c = 0; for (let i = 0; i < nums.length; i++) { let s = 0; for (let j = i; j < nums.length; j++) { s += nums[j]; if (s === k) c++; } } return c; },
      code: J`
class Solution {
    public int subarraySum(int[] nums, int k) {
        Map<Integer, Integer> map = new HashMap<>(); // 前缀和 -> 次数
        map.put(0, 1);                               //@init
        int sum = 0, count = 0;                      //@init
        for (int x : nums) {
            sum += x;                                //@add
            count += map.getOrDefault(sum - k, 0);   //@find
            map.merge(sum, 1, Integer::sum);         //@put
        }
        return count;                                //@end
    }
}`,
      run(R, { nums, k }) {
        const map = new Map([[0, 1]]), at = { 0: [-1] }; let sum = 0, cnt = 0;
        R.draw((h) => [V.arr(nums, { label: 'nums', w: 46, h: 46, hl: h.hl || ((i) => (i <= h.i ? 'vis' : '')), ptr: h.i != null ? { i: h.i } : {}, win: (h.seg || []).map((g, j) => ({ id: j, l: g[0], r: g[1], c: 'g line', label: j ? null : '和为 ' + k })) }), V.chips([{ k: 's', t: 'sum = ' + sum, c: 'cmp' }, ...(h.nd != null ? [{ k: 'n', t: `要找 ${sum} - ${k} = ${h.nd}`, c: h.ok ? 'ok' : '' }] : []), { k: 'c', t: 'count = ' + cnt, c: cnt ? 'ok' : '' }], { id: 'ch' }), V.map(map, { label: '前缀和→次数', kw: 44, vw: 34, per: 5, min: 5, hl: h.mh })]);
        R.step('init', '表里先放一个 0，次数是 1，表示“还什么都没加”。', { mh: { 0: 'ok' }, v: { k, sum, count: 0 } });
        nums.forEach((x, i) => {
          sum += x; R.step('add', `加上 ${x}，从开头到这里的和是 ${sum}。`, { i, v: { x, sum } });
          const nd = sum - k, c = map.get(nd) || 0; cnt += c; const seg = c ? at[nd].map((p) => [p + 1, i]) : null;
          R.step('find', c ? `之前有 ${c} 个位置的前缀和是 ${nd}，去掉那一截，剩下的和正好是 ${k}，**count 加 ${c}**。` : `之前没有前缀和等于 ${nd} 的位置。`, { k: c ? 'key' : 'cmp', i, nd, ok: c, seg, mh: c ? { [nd]: 'ok' } : null, v: { count: cnt } });
          map.set(sum, (map.get(sum) || 0) + 1); (at[sum] = at[sum] || []).push(i);
          R.step('put', `把 ${sum} 登记进表里${map.get(sum) > 1 ? `，它出现了 ${map.get(sum)} 次` : ''}。`, { k: 'new', i, mh: { [sum]: 'cur' } });
        });
        R.step('end', `一共 **${cnt}** 段。`, { k: 'ok', v: { x: undefined } });
        return cnt;
      },
    }],
  });

  AF.add({
    id: 'lc53', no: 53, title: '最大子数组和', slug: 'maximum-subarray', diff: 'mid', cat: 'lc-arr', also: 'lc-dp', tags: ['动态规划', '贪心', '前缀和'],
    brief: '在数组里找连续的一段，让它的和最大。至少要选一个数。',
    key: '走到每个数时问一句：==前面的累计是帮忙还是拖累？拖累就从自己重新开始==。',
    idea: `
      设 \`cur\` 是“以当前数结尾”的最大和。对每个数 x 只有两种选择：

      - 接在前面后面：\`cur + x\`。
      - 前面不要了，从自己重新开始：\`x\`。

      取较大的。显然，前面的累计是负数就该扔掉，因为它只会让结果更小。

      每一步都用 \`cur\` 更新全局最大值 \`best\`。这就是 **Kadane 算法**。

      > 用动态规划的话说：\`dp[i] = max(dp[i-1] + nums[i], nums[i])\`，答案是所有 \`dp[i]\` 的最大值。只依赖前一个，所以一个变量就够。
    `,
    cx: [['Kadane', 'O(n)', 'O(1)'], ['分治', 'O(n log n)', 'O(log n)', '左半、右半、跨中间']],
    traps: ['`best` 的初值要用 `nums[0]`，不能是 0。全是负数时，答案是最大的那个负数。', '答案不是最后的 `cur`，是过程中的最大值。'],
    qa: [['为什么 cur 是负数时可以直接扔掉？', '不管后面接什么，带上一个负数都比不带要小。'], ['怎么同时求出这一段的起止位置？', '重新开始时记下起点；刷新 best 时，把起点和当前位置存下来。'], ['环形数组怎么办？', '最大和要么不跨头尾（直接 Kadane），要么跨头尾（总和减去最小子数组和），取较大的（LC 918）。']],
    rel: ['dp', 'lc121', 'lc560'],
    demos: [{
      name: '拖累就重来', inputs: [{ key: 'nums', type: 'ints', def: [-2, 1, -3, 4, -1, 2, 1, -5, 4], min: 1, max: 12, lo: -9, hi: 9 }], gen: () => ({ nums: U.ints(10, -6, 6) }), presets: [['全是负数', { nums: [-3, -1, -4, -2] }]],
      ref: ({ nums }) => { let b = -Infinity; for (let i = 0; i < nums.length; i++) { let s = 0; for (let j = i; j < nums.length; j++) { s += nums[j]; b = Math.max(b, s); } } return b; },
      code: J`
class Solution {
    public int maxSubArray(int[] nums) {
        int cur = nums[0], best = nums[0];            //@init
        for (int i = 1; i < nums.length; i++) {
            cur = Math.max(cur + nums[i], nums[i]);   //@pick
            best = Math.max(best, cur);               //@best
        }
        return best;                                  //@end
    }
}`,
      run(R, { nums }) {
        const n = nums.length, W = 46, u = 9, X = (i) => i * W; let cur = nums[0], best = nums[0], s = 0, bs = [0, 0];
        R.draw((h) => {
          const out = [], up = Math.max(1, ...nums) * u, dn = Math.max(1, ...nums.map((x) => -x)) * u;
          const seg = h.fin ? bs : [s, h.i];
          out.push(S.box('w', (X(seg[0]) + X(seg[1])) / 2, (dn - up) / 2, X(seg[1]) - X(seg[0]) + W - 4, up + dn + 46, { c: 'win ' + (h.fin ? 'g' : 'b'), label: h.fin ? '最大的一段' : `cur = ${cur}` }));
          nums.forEach((v, i) => { const H = Math.max(2, Math.abs(v) * u); out.push(S.bar('b' + i, X(i), v >= 0 ? 0 : H, 32, H, '', { c: h.hl && h.hl[i] ? h.hl[i] : i > h.i ? 'plain' : v >= 0 ? 'ok' : 'o' }), S.text('t' + i, X(i), v >= 0 ? -H - 12 : H + 13, v, { fs: 15, c: 'big' })); });
          out.push(S.link('ax', -W / 2 - 4, 0, X(n - 1) + W / 2 + 4, 0, { c: 'base', z: 0 }));
          return [AF.block(out, { ext: [-34, -up - 50, X(n - 1) + 34, dn + 30] }), V.chips([{ k: 'c', t: 'cur = ' + cur, c: 'vis' }, { k: 'b', t: 'best = ' + best, c: 'ok' }], { id: 'ch' })];
        });
        R.step('init', `从第一个数开始，cur 和 best 都是 ${cur}。`, { i: 0, hl: { 0: 'cur' }, v: { i: 0, cur, best } });
        for (let i = 1; i < n; i++) {
          const o = cur, x = nums[i], re = o + x < x; cur = Math.max(o + x, x); if (re) s = i;
          R.step('pick', re ? `前面的累计是 ${o}，是**拖累**。扔掉，从 ${x} 重新开始。` : `前面的累计是 ${o}，不拖后腿，接上 ${x}，cur = ${cur}。`, { k: re ? 'swap' : 'step', i, hl: { [i]: 'cur' }, v: { i, cur } });
          if (cur > best) { best = cur; bs = [s, i]; R.step('best', `${cur} 比之前都大，**best = ${best}**。`, { k: 'key', i, hl: { [i]: 'cur' }, v: { best } }); }
        }
        R.step('end', `最大的一段是下标 ${bs[0]} 到 ${bs[1]}，和是 **${best}**。`, { k: 'ok', i: n, fin: 1, v: { i: undefined } });
        return best;
      },
    }],
  });

  AF.add({
    id: 'lc56', no: 56, title: '合并区间', slug: 'merge-intervals', diff: 'mid', cat: 'lc-arr', tags: ['排序', '区间'],
    brief: '给出一堆区间，把有重叠的合并成一个，返回合并后互不重叠的区间。',
    key: '==按左端点排序==，之后只要看能不能接上最后一个：接得上就延长，接不上就新开一段。',
    idea: `
      乱序时，一个区间可能和任何一个重叠。**按左端点排序**后，能合并的一定挨在一起。

      依次看每个区间，和结果里的最后一个比：

      - 它的左端点 ≤ 最后一个的右端点：有重叠，合并。右端点取**两者较大的**。
      - 否则：中间断开了，直接加到结果里。

      > 区间题第一步几乎都是排序。合并、插入用左端点；选最多不重叠的用右端点。
    `,
    cx: [['排序 + 扫描', 'O(n log n)', 'O(n)']],
    traps: ['合并时右端点要取 max，不能直接用新区间的右端点。例如 [1, 10] 和 [2, 3]，结果应该是 [1, 10]。', '端点相等算重叠：[1, 4] 和 [4, 5] 要合并成 [1, 5]。'],
    qa: [['为什么排序后只需要和最后一个比较？', '后面的区间左端点都不小于前面的。如果连最后一个（右端点最大的）都接不上，更前面的也接不上。'], ['`list.toArray(new int[0][])` 是什么意思？', '把 `List<int[]>` 转成 `int[][]`，参数只用来告诉它数组的类型。']],
    rel: ['greedy', 'lc763'],
    demos: [{
      name: '排序后一路接', inputs: [{ key: 'intervals', type: 'json', label: '区间', def: [[8, 10], [1, 3], [15, 18], [2, 6], [9, 12], [5, 7]], min: 1, max: 9, check: (v) => (Array.isArray(v) && v.every((p) => Array.isArray(p) && p.length === 2 && p.every(Number.isInteger) && p[0] >= 0 && p[1] <= 20 && p[0] <= p[1]) ? '' : '每个区间写成 [左, 右]，范围 0 到 20') }], gen: () => ({ intervals: U.range(6, () => { const a = U.rnd(0, 16); return [a, Math.min(20, a + U.rnd(1, 5))]; }) }), presets: [['大的包住小的', { intervals: [[1, 12], [2, 4], [6, 8], [14, 16]] }], ['端点相接', { intervals: [[4, 7], [1, 4], [7, 9]] }]],
      ref: ({ intervals }) => { const a = intervals.slice().sort((x, y) => x[0] - y[0]), o = []; a.forEach(([s, e]) => { const l = o[o.length - 1]; if (l && l[1] >= s) l[1] = Math.max(l[1], e); else o.push([s, e]); }); return o; },
      code: J`
class Solution {
    public int[][] merge(int[][] intervals) {
        Arrays.sort(intervals, (a, b) -> Integer.compare(a[0], b[0])); //@sort
        List<int[]> res = new ArrayList<>();
        for (int[] cur : intervals) {
            int[] last = res.isEmpty() ? null : res.get(res.size() - 1);
            if (last != null && cur[0] <= last[1]) {       //@cmp
                last[1] = Math.max(last[1], cur[1]);       //@merge
            } else {
                res.add(cur.clone());                      //@add
            }
        }
        return res.toArray(new int[0][]);                  //@end
    }
}`,
      run(R, { intervals }) {
        let list = intervals.map((m, i) => ({ s: m[0], e: m[1], k: i })); const res = [], done = new Set(), hi = Math.max(...intervals.map((x) => x[1])), n = list.length;
        const W = (s, e) => ({ s, e: Math.max(e, s + 0.3) });
        R.draw((h) => [V.spans([...list.map((m, i) => ({ ...W(m.s, m.e), t: `${m.s},${m.e}`, k: m.k, row: i, c: h.at === m.k ? 'cur' : done.has(m.k) ? 'dim' : '' })), ...res.map((r, i) => ({ ...W(r.s, r.e), k: 'r' + i, row: n + 0.35, t: `${r.s},${r.e}`, c: h.r === i ? 'ok hot' : 'ok' }))], { lo: 0, hi, u: Math.min(30, 480 / Math.max(1, hi)), rows: n + 1.4, rh: 30 })]);
        R.step(null, '每个横条是一个区间，上面是输入，最下面一行放合并的结果。', { v: {} });
        list.sort((a, b) => a.s - b.s);
        R.step('sort', '**按左端点**从小到大排序。', { k: 'swap' });
        for (const m of list) {
          const L = res[res.length - 1];
          if (L && m.s <= L.e) {
            const o = L.e; R.step('cmp', `[${m.s}, ${m.e}] 的左端点 ${m.s} ≤ 最后一段的右端点 ${L.e}，**有重叠**。`, { k: 'cmp', at: m.k, r: res.length - 1, v: { cur: [m.s, m.e], last: [L.s, L.e] } });
            L.e = Math.max(L.e, m.e); done.add(m.k); R.step('merge', m.e > o ? `右端点延长到 ${L.e}。` : `它整个被包在里面，右端点仍是 ${L.e}。`, { k: 'swap', r: res.length - 1, v: { last: [L.s, L.e] } });
          } else {
            R.step('cmp', L ? `[${m.s}, ${m.e}] 的左端点 ${m.s} > ${L.e}，**接不上**。` : `第一个区间直接放进结果。`, { k: 'cmp', at: m.k, r: L ? res.length - 1 : null, v: { cur: [m.s, m.e], last: L ? [L.s, L.e] : null } });
            res.push({ s: m.s, e: m.e }); done.add(m.k); R.step('add', `新开一段 [${m.s}, ${m.e}]。`, { k: 'new', r: res.length - 1 });
          }
        }
        R.step('end', `合并后剩下 ${res.length} 段。`, { k: 'ok', v: { cur: undefined, last: undefined } });
        return res.map((r) => [r.s, r.e]);
      },
    }],
  });

  AF.add({
    id: 'lc189', no: 189, title: '轮转数组', slug: 'rotate-array', diff: 'mid', cat: 'lc-arr', tags: ['数组', '翻转'],
    brief: '把数组整体向右移 k 步，末尾的绕到开头。要求只用 O(1) 的额外空间。',
    key: '==三次翻转==：整体翻一次，前 k 个翻一次，剩下的翻一次。',
    idea: `
      右移 k 步，就是把末尾 k 个搬到前面。

      1. **整体翻转**：末尾 k 个到了前面，但两部分内部都是倒着的。
      2. **翻转前 k 个**：恢复正常顺序。
      3. **翻转剩下的**：也恢复正常。

      > 可以这样记：把一双手掌翻过来，左右手换了位置，再各自翻正。
    `,
    cxh: '方法', cx: [['三次翻转', 'O(n)', 'O(1)'], ['新开数组', 'O(n)', 'O(n)', 'b[(i + k) % n] = a[i]'], ['环状替换', 'O(n)', 'O(1)']],
    traps: ['k 可能比 n 大，先 `k %= n`。'],
    qa: [['左移 k 步怎么办？', '先翻前 k 个，再翻剩下的，最后整体翻。或者看成右移 n - k 步。'], ['反转单词顺序和它有什么关系？', '同一个思路：整句翻转，再把每个单词翻正（LC 151）。']],
    rel: ['array', 'lc206', 'lc48'],
    demos: [{
      name: '三次翻转', inputs: [{ key: 'nums', type: 'ints', def: [1, 2, 3, 4, 5, 6, 7], min: 1, max: 10, lo: -99, hi: 99 }, { key: 'k', type: 'int', def: 3, min: 0, max: 99 }], gen: () => ({ nums: U.range(U.rnd(6, 9), (i) => i + 1), k: U.rnd(1, 5) }), presets: [['k 比 n 大', { nums: [1, 2, 3, 4, 5], k: 12 }]],
      ref: ({ nums, k }) => { const o = []; nums.forEach((x, i) => (o[(i + k) % nums.length] = x)); return o; },
      code: J`
class Solution {
    public void rotate(int[] nums, int k) {
        k %= nums.length;                          //@mod
        reverse(nums, 0, nums.length - 1);         //@all
        reverse(nums, 0, k - 1);                   //@front
        reverse(nums, k, nums.length - 1);         //@back
    }                                              //@end

    private void reverse(int[] a, int l, int r) {
        while (l < r) {
            int t = a[l]; a[l] = a[r]; a[r] = t;   //@swap
            l++; r--;                              //@swap
        }
    }
}`,
      run(R, { nums: a, k: k0 }) {
        const n = a.length, k = k0 % n, ids = a.map((_, i) => i);
        R.draw((h) => [V.arr(a, { label: 'nums', ids, w: 52, h: 52, hl: (i) => (h.hl && h.hl[i]) || (ids[i] >= n - k ? 'p' : 'vis'), arc: h.arc, win: h.w && h.w[1] >= h.w[0] ? { l: h.w[0], r: h.w[1], c: 'line', label: h.lb } : null, ptr: h.p })]);
        R.step('mod', `紫色的是末尾 ${k} 个，要搬到最前面。${k0 >= n ? `k = ${k0} 比长度大，先取余，相当于移 ${k} 步。` : ''}`, { v: { k } });
        const rev = (l, r, tag, lb) => {
          R.step(tag, `**${lb}**：下标 ${l} 到 ${r}。`, { k: 'key', w: [l, r], lb, v: { l, r } }); const w = [l, r];
          while (l < r) { [a[l], a[r]] = [a[r], a[l]]; [ids[l], ids[r]] = [ids[r], ids[l]]; R.step('swap', `两头交换：${a[r]} 和 ${a[l]}。`, { k: 'swap', w, lb, arc: { [l]: 44, [r]: -44 }, p: { l: [l, 'b'], r }, v: { l, r } }); l++; r--; }
        };
        if (n > 1) rev(0, n - 1, 'all', '整体翻转');
        if (k > 1) rev(0, k - 1, 'front', '翻转前 k 个'); else R.step('front', `前 ${k} 个不用翻。`, {});
        if (n - k > 1) rev(k, n - 1, 'back', '翻转剩下的'); else R.step('back', '剩下的不用翻。', {});
        R.step('end', '两部分换了位置，内部顺序都没变。', { k: 'ok', v: { l: undefined, r: undefined } });
        return a;
      },
    }],
  });

  AF.add({
    id: 'lc238', no: 238, title: '除自身以外数组的乘积', short: '除自身以外的乘积', slug: 'product-of-array-except-self', diff: 'mid', cat: 'lc-arr', tags: ['前缀积', '数组'],
    brief: '对每个位置，求出其他所有数的乘积。不许用除法，要求 O(n)。',
    key: '==答案 = 左边所有数的积 × 右边所有数的积==。从左扫一遍，再从右扫一遍。',
    idea: `
      不能用除法（而且数组里可能有 0），那就换个角度：除了自己，剩下的就是**左边一堆**和**右边一堆**。

      1. 从左往右，\`res[i]\` 先存左边所有数的乘积。
      2. 从右往左，用一个变量 \`right\` 累计右边的乘积，乘到 \`res[i]\` 上。

      第二遍直接在结果数组上乘，所以除了答案本身，只用了一个变量。
    `,
    cx: [['左右两遍', 'O(n)', 'O(1)', '不算返回的数组']],
    traps: ['先乘 `right` 再更新 `right`，顺序反了就把自己也乘进去了。'],
    qa: [['数组里有 0 会出问题吗？', '不会，全程没有除法。有一个 0 时，只有它自己的位置可能不是 0；有两个以上，全是 0。'], ['这和前缀和有什么关系？', '是同一个思路，把加法换成乘法，叫前缀积和后缀积。']],
    rel: ['prefix', 'lc42'],
    demos: [{
      name: '左边的积 × 右边的积', inputs: [{ key: 'nums', type: 'ints', def: [2, 3, 4, 5, 1], min: 2, max: 8, lo: -9, hi: 9 }], gen: () => ({ nums: U.ints(6, 1, 6) }), presets: [['有一个 0', { nums: [3, 0, 2, 4] }]],
      ref: ({ nums }) => nums.map((_, i) => nums.reduce((p, x, j) => (i === j ? p : p * x), 1) + 0),
      code: J`
class Solution {
    public int[] productExceptSelf(int[] nums) {
        int n = nums.length;
        int[] res = new int[n];
        res[0] = 1;                                 //@init
        for (int i = 1; i < n; i++)
            res[i] = res[i - 1] * nums[i - 1];      //@left
        int right = 1;                              //@mid
        for (int i = n - 1; i >= 0; i--) {
            res[i] *= right;                        //@mul
            right *= nums[i];                       //@acc
        }
        return res;                                 //@end
    }
}`,
      run(R, { nums }) {
        const n = nums.length, res = Array(n).fill(''), z = (x) => x + 0; let right = null;
        R.draw((h) => [V.arr(nums, { label: 'nums', w: 58, h: 48, idx: true, sym: 1, hl: (i) => (h.i === i ? 'cur' : h.L && i < h.i ? 'vis' : h.Rt && i > h.i ? 'p' : '') }), V.arr(res, { id: 'r', label: 'res', w: 58, h: 48, idx: false, sym: 1, hl: (i) => (h.ri === i ? h.rc || 'cur' : h.fin || (right != null && i > h.i) ? 'ok' : res[i] === '' ? '' : 'vis') }), V.chips(right == null ? [] : [{ k: 'r', t: 'right = ' + right, c: 'p' }], { id: 'rt', empty: '' })]);
        res[0] = 1; R.step('init', '第 0 个数左边什么都没有，积记作 1。', { i: 0, ri: 0, v: {} });
        for (let i = 1; i < n; i++) { res[i] = z(res[i - 1] * nums[i - 1]); R.step('left', `${i} 号左边所有数（蓝色）的积 = ${res[i - 1]} × ${nums[i - 1]} = ${res[i]}。`, { i, L: 1, ri: i, v: { i } }); }
        right = 1; R.step('mid', '第一遍完成，res 里都是左边的积。现在从右往左，right 累计右边的积。', { k: 'key', i: n, v: { i: undefined, right } });
        for (let i = n - 1; i >= 0; i--) {
          const o = res[i]; res[i] = z(o * right); R.step('mul', `${i} 号：左边的积 ${o} × 右边的积 ${right} = **${res[i]}**。`, { k: 'new', i, L: 1, Rt: 1, ri: i, rc: 'ok', v: { i, right } });
          right = z(right * nums[i]); if (i) R.step('acc', `把 ${nums[i]} 乘进 right，变成 ${right}，给下一个用。`, { i: i - 1, Rt: 1, v: { right } });
        }
        R.step('end', '两遍扫完，没有用除法。', { k: 'ok', fin: 1, i: -1, v: { i: undefined, right: undefined } });
        return res;
      },
    }],
  });
})();

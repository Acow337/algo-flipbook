/* 力扣：堆 */
(function () {
  'use strict';
  const AF = window.AF, { V, S, U } = AF, J = String.raw;
  const push = (h, x, less) => { h.push(x); let i = h.length - 1; while (i && less(h[i], h[(i - 1) >> 1])) { const p = (i - 1) >> 1; [h[i], h[p]] = [h[p], h[i]]; i = p; } };
  const pop = (h, less) => { const t = h[0], x = h.pop(); if (h.length) { h[0] = x; let i = 0; for (;;) { let m = i; for (const c of [2 * i + 1, 2 * i + 2]) if (c < h.length && less(h[c], h[m])) m = c; if (m === i) break; [h[i], h[m]] = [h[m], h[i]]; i = m; } } return t; };
  const lt = (a, b) => a.v < b.v, gt = (a, b) => a.v > b.v;

  AF.add({
    id: 'lc215', no: 215, title: '数组中的第K个最大元素', short: '第 K 大元素', slug: 'kth-largest-element-in-an-array', diff: 'mid', cat: 'lc-heap', tags: ['堆', '快速选择'],
    brief: '在没有排序的数组里找第 k 大的数。要求尽量不完整排序。',
    key: '维护==一个大小为 k 的小顶堆==，堆顶就是第 k 大。或者用==快速选择==：分区后只进一边。',
    idea: `
      **做法一：小顶堆。** 想象一个只有 k 个座位的擂台。新人来了先坐上去，如果超过 k 个人，就让**最弱的**下去。最后台上是最强的 k 个，其中最弱的（堆顶）就是第 k 大。

      为什么是小顶堆？因为要随时踢掉最小的那个。

      **做法二：快速选择。** 和快排一样分区，分完之后，基准的位置就是它在排好序的数组里的位置。看看第 k 大在左边、右边，还是正好命中，**只处理那一边**，平均 O(n)。

      > 数据量很大、放不下内存，或者一个一个来的时候，用堆；一次性给全，用快速选择更快。
    `,
    cx: [['大小为 k 的堆', 'O(n log k)', 'O(k)'], ['快速选择', '平均 O(n)', 'O(1)', '最坏 O(n²)，随机选基准可以避免'], ['直接排序', 'O(n log n)', 'O(log n)']],
    traps: ['找第 k **大**用**小**顶堆，别用反了。', '快速选择要随机选基准，否则有序数组会退化。大量重复元素时，要用三路分区。'],
    qa: [['为什么快速选择平均是 O(n)？', '每次大约砍掉一半，n + n/2 + n/4 + … ≈ 2n。'], ['找第 k 小怎么办？', '用大小为 k 的大顶堆，或者快速选择里把目标下标改成 k − 1。']],
    rel: ['heap', 'quick', 'lc347', 'lc295'],
    demos: [{
      name: '大小为 k 的小顶堆', inputs: [{ key: 'nums', type: 'ints', label: 'nums', def: [3, 9, 1, 7, 5, 8, 2, 6], min: 1, max: 10, lo: 0, hi: 99 }, { key: 'k', type: 'int', def: 3, min: 1, max: 7 }], check: (v) => (v.k > v.nums.length ? 'k 不能超过数组长度' : ''), gen: () => ({ nums: U.ints(8, 1, 30), k: U.rnd(1, 5) }), ref: ({ nums, k }) => nums.slice().sort((a, b) => b - a)[k - 1],
      code: J`
class Solution {
    public int findKthLargest(int[] nums, int k) {
        PriorityQueue<Integer> heap = new PriorityQueue<>();  // 小顶堆  //@init
        for (int x : nums) {
            heap.offer(x);                                    //@offer
            if (heap.size() > k) heap.poll();  // 踢掉最小的   //@poll
        }
        return heap.peek();                                   //@end
    }
}`,
      run(R, { nums, k }) {
        const hp = [], out = new Set(); let at = -1;
        R.draw((h) => [V.arr(nums, { w: 46, h: 46, hl: (i) => (i === at ? 'cur' : hp.some((x) => x.id === i) ? 'ok' : out.has(i) ? 'dim' : '') }), V.heap(hp.map((x) => x.v), { ids: hp.map((x) => x.id), cap: k + 1, label: `小顶堆，最多留 ${k} 个`, idx: false, from: (i) => 'a:' + hp[i].id, hl: (i) => (h.top && i === 0 ? 'cmp' : hp[i].id === at ? 'cur' : 'ok') }), V.chips([{ k: 's', t: `堆里 ${hp.length} 个`, c: hp.length > k ? 'cur' : '' }], { id: 's' })]);
        R.step('init', `只留最大的 ${k} 个，谁最小谁下去。`, { v: { k } });
        nums.forEach((x, i) => {
          at = i; push(hp, { v: x, id: i }, lt); R.step('offer', `${x} 进堆，自动上浮到合适的位置。`, { k: 'new', v: { x } });
          if (hp.length > k) { const t = hp[0]; R.step('poll', `超过 ${k} 个了。堆顶 ${t.v} 是最小的，准备踢掉。`, { k: 'cmp', top: 1 }); pop(hp, lt); out.add(t.id); R.step('poll', `踢掉 ${t.v}，**它不可能是前 ${k} 大**。`, { k: 'swap' }); }
        });
        at = -1; R.step('end', `堆里是最大的 ${k} 个，其中最小的就是第 ${k} 大：**${hp[0].v}**。`, { k: 'ok', top: 1, v: { x: undefined } });
        return hp[0].v;
      },
    }, {
      name: '快速选择', inputs: [{ key: 'nums', type: 'ints', label: 'nums', def: [6, 2, 9, 4, 7, 1, 8, 5], min: 1, max: 10, lo: 0, hi: 99 }, { key: 'k', type: 'int', def: 3, min: 1, max: 10 }], check: (v) => (v.k > v.nums.length ? 'k 不能超过数组长度' : ''), gen: () => ({ nums: U.ints(8, 1, 30), k: U.rnd(1, 8) }), presets: [['很多重复', { nums: [5, 3, 5, 5, 1, 5, 9, 5], k: 4 }]], ref: ({ nums, k }) => nums.slice().sort((a, b) => b - a)[k - 1],
      code: J`
class Solution {
    private final Random rnd = new Random();

    public int findKthLargest(int[] a, int k) {
        int l = 0, r = a.length - 1, want = a.length - k;   //@init
        while (true) {
            int x = a[l + rnd.nextInt(r - l + 1)];          //@pivot
            int lt = l, i = l, gt = r;                      //@pivot
            while (i <= gt) {
                if (a[i] < x) swap(a, lt++, i++);           //@less
                else if (a[i] > x) swap(a, i, gt--);        //@more
                else i++;                                   //@same
            }
            if (want < lt) r = lt - 1;                      //@left
            else if (want > gt) l = gt + 1;                 //@right
            else return x;                                  //@hit
        }
    }

    private void swap(int[] a, int i, int j) {
        int t = a[i];
        a[i] = a[j];
        a[j] = t;
    }
}`,
      run(R, { nums, k }) {
        const a = nums.map((v, id) => ({ v, id })), n = a.length, want = n - k; let l = 0, r = n - 1, x = null, L = 0, i = 0, G = n - 1, on = false; const sw = (p, q) => ([a[p], a[q]] = [a[q], a[p]]);
        R.draw((h) => [V.chips([{ k: 'w', t: `排好序后，第 ${k} 大在下标 ${want}`, c: 'cmp' }, x == null ? null : { k: 'x', t: `基准 ${x}`, c: 'o' }].filter(Boolean), { id: 't' }), V.arr(a.map((q) => q.v), { ids: a.map((q) => q.id), w: 48, arc: h.arc, hl: (p) => (h.hit ? (p === want ? 'ok hot' : 'dim') : p < l || p > r ? 'dim' : !on ? '' : p < L ? 'vis' : p > G ? 'p' : p < i ? 'o' : p === i ? 'cur' : ''), ptr: h.hit ? { 答案: { i: want, c: 'g' } } : on ? { lt: { i: L, c: 'b' }, i: i <= G ? { i, up: 1 } : null, gt: { i: G, c: 'p' } } : { 目标: { i: want, c: 'g', up: 1 } } }), V.chips([{ k: 'a', t: '小于基准', c: 'vis' }, { k: 'b', t: '等于基准', c: 'o' }, { k: 'c', t: '大于基准', c: 'p' }], { id: 'lg', fs: 13, h: 28 })]);
        R.step('init', `第 ${k} 大，就是排好序之后下标 ${want} 的那个。不用全排，只要把它放对位置。`, { v: { l, r, want } });
        for (;;) {
          x = a[(l + r) >> 1].v; L = l; i = l; G = r; on = true; R.step('pivot', `在 [${l}, ${r}] 里随机挑一个基准，这次是 **${x}**。`, { k: 'key', v: { l, r, x, lt: L, i, gt: G } });
          while (i <= G) { const c = a[i].v; if (c < x) { const p = L, q = i; sw(L++, i++); R.step('less', `${c} < ${x}，放到左边。`, { k: p === q ? 'step' : 'swap', arc: { [p]: 20, [q]: -20 }, v: { lt: L, i } }); } else if (c > x) { const p = i, q = G; sw(i, G--); R.step('more', `${c} > ${x}，换到右边。`, { k: p === q ? 'step' : 'swap', arc: { [p]: 20, [q]: -20 }, v: { gt: G } }); } else { i++; R.step('same', `${c} 等于基准，留在中间。`, { v: { i } }); } }
          if (want < L) { R.step('left', `目标下标 ${want} 在“小于”那一段，**只去左边**，右边全部不管。`, { k: 'key' }); r = L - 1; } else if (want > G) { R.step('right', `目标下标 ${want} 在“大于”那一段，**只去右边**，左边全部不管。`, { k: 'key' }); l = G + 1; } else { R.step('hit', `目标下标 ${want} 正好落在“等于”那一段，答案就是 **${x}**。`, { k: 'ok', hit: 1 }); return x; }
          on = false;
        }
      },
    }],
  });

  const topk = (nums, k) => { const m = new Map(); nums.forEach((x) => m.set(x, (m.get(x) || 0) + 1)); return [...m].sort((a, b) => b[1] - a[1]); };
  AF.add({
    id: 'lc347', no: 347, title: '前 K 个高频元素', slug: 'top-k-frequent-elements', diff: 'mid', cat: 'lc-heap', tags: ['哈希表', '桶排序', '堆'],
    brief: '找出数组里出现次数最多的 k 个数。保证答案唯一，顺序随意。',
    key: '先数次数，再==按次数放进桶里==，从次数最多的桶往下拿 k 个。',
    idea: `
      第一步一定是用哈希表数出每个数出现几次。第二步怎么取最多的 k 个？

      - **排序**：O(m log m)，m 是不同的数有多少个。
      - **大小为 k 的小顶堆**：O(m log k)，按次数比较，和“第 K 大”一样。
      - **桶**：次数最多是 n，准备 n + 1 个桶，下标就是次数。把每个数丢进对应的桶，再从高往低扫。O(n)。

      动画演示的是桶。它能做到线性，是因为次数的范围有限，不会超过 n。
    `,
    cx: [['桶', 'O(n)', 'O(n)'], ['大小为 k 的堆', 'O(n log k)', 'O(n)']],
    traps: ['桶的个数是 `n + 1`，因为次数可以等于 n。', '用堆时，比较的是次数，不是数字本身。'],
    qa: [['什么情况下堆比桶更好？', '数据是流式到来，或者 n 很大但不同的数很少时，堆更省空间。'], ['如果 k 个名额碰到并列怎么办？', '题目保证答案唯一。实际工程里要先约定并列时怎么取，比如按数字大小。']],
    rel: ['bucket', 'hashmap', 'lc215', 'heap'],
    demos: [{
      name: '按次数装桶', inputs: [{ key: 'nums', type: 'ints', label: 'nums', def: [4, 1, 4, 2, 4, 1, 3, 1, 4], min: 1, max: 10, lo: 0, hi: 99 }, { key: 'k', type: 'int', def: 2, min: 1, max: 6 }], check: (v) => { const t = topk(v.nums, v.k); return v.k > t.length ? 'k 不能超过不同数字的个数' : t[v.k] && t[v.k][1] === t[v.k - 1][1] ? '次数有并列，答案不唯一，换一组数或换个 k' : ''; }, gen: () => { for (;;) { const nums = U.ints(9, 1, 5), t = topk(nums), ks = U.range(t.length, (i) => i + 1).filter((k) => !t[k] || t[k][1] !== t[k - 1][1]); if (ks.length) return { nums, k: U.pick(ks) }; } }, unordered: 1,
      ref: ({ nums, k }) => topk(nums).slice(0, k).map((x) => x[0]),
      code: J`
class Solution {
    public int[] topKFrequent(int[] nums, int k) {
        Map<Integer, Integer> cnt = new HashMap<>();
        for (int x : nums) cnt.merge(x, 1, Integer::sum);        //@count
        List<List<Integer>> bucket = new ArrayList<>();          // 下标 = 次数
        for (int i = 0; i <= nums.length; i++) bucket.add(new ArrayList<>());
        for (int x : cnt.keySet()) bucket.get(cnt.get(x)).add(x);  //@put
        int[] res = new int[k];
        int n = 0;
        for (int f = nums.length; f > 0 && n < k; f--)           //@scan
            for (int x : bucket.get(f))                          //@take
                if (n < k) res[n++] = x;                         //@take
        return res;                                              //@end
    }
}`,
      run(R, { nums, k }) {
        const n = nums.length, cnt = new Map(), bk = U.range(n + 1, () => []), res = []; let at = -1, f = null;
        R.draw((h) => [V.arr(nums, { w: 42, h: 42, gap: 6, idx: false, hl: (i) => (i === at ? 'cur' : i < at ? 'dim' : '') }), V.map(cnt, { label: '次数', hl: (q) => (h.x === q ? 'cur' : ''), min: 3, per: 5 }), V.tubes(U.range(n, (i) => ({ t: i + 1 + ' 次', c: f === i + 1 ? 'cur' : '', items: bk[i + 1].map((x) => ({ k: x, t: x, c: res.includes(x) ? 'ok' : h.x === x ? 'cur' : 'vis', fk: 'm:k:' + x })) })), { w: 36, gap: 20, cap: 3 }), V.chips(res.map((x) => ({ k: x, t: x, fk: 'tb:' + x })), { id: 'rs', label: '答案', c: 'ok' })]);
        R.step(null, `先数每个数出现几次，再按次数装桶。`, { v: { k } });
        nums.forEach((x, i) => { at = i; cnt.set(x, (cnt.get(x) || 0) + 1); R.step('count', `${x} 出现第 ${cnt.get(x)} 次。`, { k: cnt.get(x) === 1 ? 'new' : 'step', x }); }); at = n;
        for (const [x, c] of cnt) { bk[c].push(x); R.step('put', `${x} 出现了 ${c} 次，放进 **${c} 次**的桶。`, { k: 'new', x }); }
        for (f = n; f > 0 && res.length < k; f--) { if (!bk[f].length) { R.step('scan', `${f} 次的桶是空的，往左看。`, { v: { f } }); continue; } for (const x of bk[f]) { if (res.length === k) break; res.push(x); R.step('take', `从 ${f} 次的桶里拿出 **${x}**，已经有 ${res.length} 个。`, { k: 'key', v: { f } }); } }
        f = null; R.step('end', `拿够 ${k} 个，结束。`, { k: 'ok', v: { f: undefined } });
        return res;
      },
    }],
  });

  AF.add({
    id: 'lc295', no: 295, title: '数据流的中位数', slug: 'find-median-from-data-stream', diff: 'hard', cat: 'lc-heap', tags: ['堆', '设计'],
    brief: '数字一个一个到来，随时能问当前所有数字的中位数。',
    key: '==两个堆顶着头==：小的一半放大顶堆，大的一半放小顶堆，中位数就在两个堆顶。',
    idea: `
      把所有数从小到大排开，从中间切一刀。中位数只和刀口两边的数有关：左半的**最大值**，右半的**最小值**。

      - 左半用**大顶堆**，堆顶是左半最大的。
      - 右半用**小顶堆**，堆顶是右半最小的。
      - 保持左半和右半一样多，或者左半多一个。

      加一个新数时，不用判断它属于哪边，走固定的三步：

      1. 先放进左边。
      2. 把左边最大的挪到右边。这样保证右边的都不小于左边的。
      3. 如果右边比左边多了，就把右边最小的挪回来。
    `,
    cxh: '操作', cx: [['addNum', 'O(log n)', 'O(n)', '最多三次堆操作'], ['findMedian', 'O(1)', '—']],
    traps: ['两个堆的方向别弄反：小的一半用大顶堆，大的一半用小顶堆。', '求平均写 `/ 2.0`，写 `/ 2` 会丢掉小数。', '两个大数相加可能溢出，极端情况用 long。'],
    qa: [['为什么要先放左边再挪到右边？', '新数可能很大，本来该在右边。先放左边再把左边最大的挪过去，经过一次比较，保证放对了位置。'], ['如果所有数都在 0 到 100 之间怎么优化？', '用长度 101 的计数数组，求中位数时扫一遍，O(1) 空间和时间。']],
    rel: ['heap', 'lc4', 'lc215'],
    demos: [{
      name: '对顶堆', cls: 'MedianFinder', inputs: [{ key: 'nums', type: 'ints', label: '依次到来', def: [5, 2, 8, 9, 1, 6], min: 1, max: 9, lo: -99, hi: 99 }], gen: () => ({ nums: U.ints(6, 1, 30) }), j: { ops: (i) => i.nums.flatMap((x) => [['addNum', x], ['findMedian']]) },
      ref: ({ nums }) => { const a = []; return nums.flatMap((x) => { a.push(x); a.sort((p, q) => p - q); const n = a.length; return [null, n % 2 ? a[(n - 1) / 2] : (a[n / 2 - 1] + a[n / 2]) / 2]; }); },
      code: J`
class MedianFinder {
    // 小的一半，大顶堆；大的一半，小顶堆
    private final PriorityQueue<Integer> small =
        new PriorityQueue<>(Comparator.reverseOrder());
    private final PriorityQueue<Integer> large = new PriorityQueue<>();

    public void addNum(int num) {
        small.offer(num);                      //@add
        large.offer(small.poll());             //@move
        if (large.size() > small.size())       //@back
            small.offer(large.poll());         //@back
    }

    public double findMedian() {
        if (small.size() > large.size())       //@odd
            return small.peek();               //@odd
        return (small.peek() + large.peek()) / 2.0;  //@even
    }
}`,
      run(R, { nums }) {
        const A = [], B = [], res = [], outs = [], cap = Math.max(3, Math.ceil(nums.length / 2) + 1); let at = -1;
        R.draw((h) => { const all = [...A.map((x) => ({ ...x, s: 0 })), ...B.map((x) => ({ ...x, s: 1 }))].sort((p, q) => p.v - q.v || p.s - q.s || p.id - q.id), hs = (arr, side) => arr.map((x) => ({ ...x })), hl = (arr, c) => (i) => (h.top && i === 0 && h.top.includes(c) ? 'cmp' : arr[i].id === h.mv ? 'cur' : c);
          return [V.arr(nums, { w: 40, h: 40, idx: false, label: '到来', sym: 1, hl: (i) => (i === at ? 'cur' : i < at ? 'dim' : '') }), [V.heap(hs(A).map((x) => x.v), { id: 'hp', ids: A.map((x) => x.id), cap, idx: false, dx: 50, label: '小的一半（大顶堆）', from: (i) => 'a:' + A[i].id, hl: hl(A, 'vis') }), V.heap(hs(B).map((x) => x.v), { id: 'hp2', ids: B.map((x) => x.id), cap, idx: false, dx: 50, label: '大的一半（小顶堆）', from: (i) => 'a:' + B[i].id, hl: hl(B, 'p') })], V.arr(all.map((x) => x.v), { id: 'so', w: 38, h: 38, gap: 5, idx: false, label: '排开看', sym: 1, ids: all.map((x) => x.id), hl: (i) => { const x = all[i]; return h.top && ((A[0] && x.id === A[0].id && h.top.includes('vis')) || (B[0] && x.id === B[0].id && h.top.includes('p'))) ? 'cmp' : x.s ? 'p' : 'vis'; }, b: { ext: [-60, -24, (nums.length - 1) * 43 + 60, 24] } }), V.chips(outs.map((x, i) => ({ k: i, t: x })), { id: 'o', label: '中位数', c: 'ok', fs: 14, h: 30 })];
        });
        R.step(null, '左边放小的一半，右边放大的一半，两个堆顶挨着中间。', { v: {} });
        nums.forEach((v, i) => {
          at = i; const x = { v, id: i }; push(A, x, gt); R.step('add', `来了 ${v}，先放进左边。`, { k: 'new', mv: i, v: { num: v } });
          const t = pop(A, gt); push(B, t, lt); R.step('move', `把左边最大的 **${t.v}** 挪到右边，保证右边的都不比左边小。`, { k: 'swap', mv: t.id });
          if (B.length > A.length) { const u = pop(B, lt); push(A, u, gt); R.step('back', `右边比左边多了，把右边最小的 **${u.v}** 挪回来。`, { k: 'swap', mv: u.id }); }
          const odd = A.length > B.length, m = odd ? A[0].v : (A[0].v + B[0].v) / 2; res.push(null, m); outs.push(m); R.step(odd ? 'odd' : 'even', odd ? `一共 ${i + 1} 个，左边多一个，中位数是左堆顶 **${m}**。` : `一共 ${i + 1} 个，两边一样多，中位数是 (${A[0].v} + ${B[0].v}) / 2 = **${m}**。`, { k: 'key', top: odd ? ['vis'] : ['vis', 'p'] });
        });
        at = nums.length; R.step(null, '每次加数只要几次堆操作，查中位数只看两个堆顶。', { k: 'ok', v: { num: undefined } });
        return res;
      },
    }],
  });
})();

/* 力扣：二分查找 */
(function () {
  'use strict';
  const AF = window.AF, { V, S, U } = AF, J = String.raw;
  const rot = (a, k) => a.slice(k).concat(a.slice(0, k));

  AF.add({
    id: 'lc34', no: 34, title: '在排序数组中查找元素的第一个和最后一个位置', short: '查找左右边界', slug: 'find-first-and-last-position-of-element-in-sorted-array', diff: 'mid', cat: 'lc-bin', tags: ['二分查找', '边界'],
    brief: '有序数组里有重复元素，找出 target 第一次和最后一次出现的下标，没有就返回 [-1, -1]。',
    key: '只写一个函数：==第一个 ≥ x 的位置==。左边界是 lower(target)，右边界是 lower(target + 1) − 1。',
    idea: `
      把两个边界统一成一个问题：\`lower(x)\` = 第一个**大于等于 x** 的下标。

      - 左边界 = lower(target)。
      - 右边界 = lower(target + 1) − 1。也就是第一个比 target 大的位置，再往前一个。

      二分时把数组想成两段：左边都是“< x”，右边都是“≥ x”，要找的就是分界线。

      - \`a[m] < x\`：m 和它左边都在左段，\`l = m + 1\`。
      - 否则 m 可能就是答案，但左边也许还有，\`r = m\`。

      l 和 r 碰头的位置就是分界线。
    `,
    cx: [['两次二分', 'O(log n)', 'O(1)']],
    traps: ['找到以后要验证：`left` 可能等于 n，或者那个位置的值不是 target。', '用半开区间时，r 的初值是 `n`，循环条件是 `l < r`，两个要配套。', '`target + 1` 在 target 等于 `Integer.MAX_VALUE` 时会溢出，可以改成单独写一个“第一个大于 x”。'],
    qa: [['找到一个 target 后，向两边扩展行不行？', '最坏情况数组全是 target，扩展要 O(n)，不满足 O(log n)。'], ['怎么求 target 出现了几次？', 'lower(target + 1) − lower(target)。']],
    rel: ['binsearch', 'lc33', 'lc875'],
    demos: [{
      name: '找分界线', inputs: [{ key: 'nums', type: 'ints', label: 'nums', def: [2, 4, 5, 7, 7, 7, 8, 9, 10], min: 1, max: 11, lo: 0, hi: 99, sorted: true }, { key: 'target', type: 'int', def: 7, min: 0, max: 99 }], gen: () => { const a = U.ints(9, 1, 7).sort((x, y) => x - y); return { nums: a, target: U.pick([...a, U.rnd(1, 9)]) }; }, presets: [['不存在', { target: 6 }], ['全是 target', { nums: [7, 7, 7, 7, 7, 7], target: 7 }]],
      ref: ({ nums, target }) => [nums.indexOf(target), nums.lastIndexOf(target)],
      code: J`
class Solution {
    public int[] searchRange(int[] nums, int target) {
        int left = lower(nums, target);                       //@first
        if (left == nums.length || nums[left] != target)      //@check
            return new int[]{-1, -1};                         //@check
        return new int[]{left, lower(nums, target + 1) - 1};  //@second
    }

    // 第一个 >= x 的下标，没有则返回 n
    private int lower(int[] a, int x) {
        int l = 0, r = a.length;                              //@init
        while (l < r) {
            int m = l + (r - l) / 2;                          //@mid
            if (a[m] < x) l = m + 1;                          //@right
            else r = m;                                       //@left
        }
        return l;                                             //@ret
    }
}`,
      run(R, { nums: a, target }) {
        const n = a.length; let l = 0, r = n, x = target, L = null, Rr = null;
        R.draw((h) => [V.text(h.end ? `target = ${target}` : `找第一个 ≥ ${x} 的位置`, { id: 'ti', c: 'label' }), V.arr([...a, 'n'], { w: 48, hl: (i) => (i === h.m ? (h.c || 'cur') : h.end && L != null && i >= L && i <= Rr ? 'ok' : i === n ? 'ghost ' + (l === n && r === n ? 'cmp' : '') : h.end ? '' : i < l ? 'dim' : i >= r ? 'vis' : ''), ptr: h.end ? (L != null ? { 左: { i: L, c: 'g' }, 右: { i: Rr, c: 'g' } } : {}) : { l: { i: l, c: 'b' }, r: { i: r, c: 'p' }, m: h.m != null ? { i: h.m, up: 1 } : null }, idxText: (i) => (i === n ? '' : i) }), V.chips([{ k: 'a', t: `灰：< ${x}`, c: 'soft' }, { k: 'b', t: `蓝：≥ ${x}`, c: 'vis' }], { id: 'lg', fs: 13, h: 28 })]);
        const lower = (v, tag, why) => {
          l = 0; r = n; x = v; R.step(tag + ' init', why, { v: { x, l, r, m: undefined } });
          while (l < r) { const m = (l + r) >> 1; R.step('mid', `看中间 m = ${m}，值是 ${a[m]}。`, { k: 'cmp', m, v: { m } }); if (a[m] < x) { l = m + 1; R.step('right', `${a[m]} < ${x}，m 和左边都不是，**l = ${l}**。`, { v: { l } }); } else { r = m; R.step('left', `${a[m]} ≥ ${x}，它可能就是答案，但左边也许还有，**r = ${r}**。`, { v: { r } }); } }
          R.step('ret', `l 和 r 碰头，分界线在 **${l}**。`, { k: 'key', v: { m: undefined } }); return l;
        };
        const p = lower(target, 'first', `第一次二分：找左边界，第一个 ≥ ${target} 的位置。`);
        if (p === n || a[p] !== target) { R.step('check', p === n ? `分界线在末尾，所有数都比 ${target} 小，返回 [-1, -1]。` : `位置 ${p} 上是 ${a[p]}，不是 ${target}，说明不存在，返回 [-1, -1]。`, { k: 'bad' }); return [-1, -1]; }
        L = p; const q = lower(target + 1, 'second', `左边界是 ${p}。第二次二分：找第一个 ≥ ${target + 1} 的位置，它的前一个就是右边界。`); Rr = q - 1;
        R.step('second', `右边界是 ${q} − 1 = ${Rr}。答案是 **[${L}, ${Rr}]**。`, { k: 'ok', end: 1, v: { x: undefined, l: undefined, r: undefined } });
        return [L, Rr];
      },
    }],
  });

  AF.add({
    id: 'lc33', no: 33, title: '搜索旋转排序数组', slug: 'search-in-rotated-sorted-array', diff: 'mid', cat: 'lc-bin', tags: ['二分查找'],
    brief: '升序数组从某处切开，前后两段对调。在里面找 target 的下标，要求 O(log n)。',
    key: '从中间切一刀，==至少有一半是有序的==。看 target 在不在有序的那一半里，决定去哪边。',
    idea: `
      旋转后的数组像两段上坡：前一段整体更高，后一段整体更低。

      从中间切开，断崖只会落在其中一半，所以**另一半一定是有序的**。

      1. \`a[l] <= a[m]\`：左半边有序。
         - target 在 \`[a[l], a[m])\` 里，去左边。
         - 否则去右边。
      2. 否则右半边有序。
         - target 在 \`(a[m], a[r]]\` 里，去右边。
         - 否则去左边。

      在有序的一半里判断“在不在”很容易，不在就一定在另一半。
    `,
    cx: [['二分查找', 'O(log n)', 'O(1)']],
    traps: ['判断左半有序要用 `<=`，因为 l 可能等于 m。', '范围比较时，a[m] 已经比较过了，所以一边是严格的，另一边带等号。', '有重复元素时（LC 81），`a[l] == a[m] == a[r]` 分不清哪边有序，只能两端各缩一格，最坏 O(n)。'],
    qa: [['怎么找旋转数组里的最小值（LC 153）？', '比较 a[m] 和 a[r]：a[m] > a[r]，最小值在右边，l = m + 1；否则 r = m。'], ['为什么至少有一半有序？', '数组只有一处断崖，中点把数组分成两半，断崖只能在其中一半里。']],
    rel: ['binsearch', 'lc34', 'lc4'],
    demos: [{
      name: '哪一半有序', inputs: [{ key: 'nums', type: 'ints', label: 'nums', def: [15, 17, 20, 23, 2, 4, 6, 8, 11, 13], min: 1, max: 12, lo: 1, hi: 60, uniq: true, check: (a) => (a.filter((x, i) => x > a[(i + 1) % a.length]).length <= 1 ? '' : '要是一个升序数组旋转之后的样子') }, { key: 'target', type: 'int', def: 6, min: 0, max: 99 }], gen: () => { const a = rot(U.uniq(9, 1, 40).sort((x, y) => x - y), U.rnd(0, 8)); return { nums: a, target: Math.random() < 0.8 ? U.pick(a) : U.rnd(1, 40) }; }, presets: [['目标在前一段', { target: 20 }], ['找不到', { target: 5 }], ['没有旋转', { nums: [1, 3, 5, 7, 9, 11], target: 9 }]],
      ref: ({ nums, target }) => nums.indexOf(target),
      code: J`
class Solution {
    public int search(int[] a, int target) {
        int l = 0, r = a.length - 1;                          //@init
        while (l <= r) {
            int m = l + (r - l) / 2;                          //@mid
            if (a[m] == target) return m;                     //@hit
            if (a[l] <= a[m]) {                    // 左半有序 //@lsort
                if (a[l] <= target && target < a[m]) r = m - 1;  //@lin
                else l = m + 1;                               //@lout
            } else {                               // 右半有序 //@rsort
                if (a[m] < target && target <= a[r]) l = m + 1;  //@rin
                else r = m - 1;                               //@rout
            }
        }
        return -1;                                            //@none
    }
}`,
      run(R, { nums: a, target }) {
        const n = a.length; let l = 0, r = n - 1;
        R.draw((h) => [V.chips([{ k: 't', t: `找 ${target}`, c: 'cmp' }], { id: 't' }), V.bars(a, { H: 170, w: Math.min(44, 460 / n), hl: (i) => (i === h.m ? (h.hit ? 'ok' : 'cur') : i < l || i > r ? 'dim' : h.s && i >= h.s[0] && i <= h.s[1] ? 'ok' : ''), win: h.s ? { l: h.s[0], r: h.s[1], c: 'g', label: '有序' } : null, ptr: { l: { i: Math.min(l, n - 1), c: 'b' }, r: { i: Math.max(r, 0), c: 'p' }, m: h.m != null ? { i: h.m } : null } })]);
        R.step('init', '两段上坡，中间有一处断崖。', { v: { l, r } });
        while (l <= r) {
          const m = (l + r) >> 1; R.step('mid', `看中间 m = ${m}，值是 ${a[m]}。`, { k: 'cmp', m, v: { l, r, m } });
          if (a[m] === target) { R.step('hit', `正好是 ${target}，找到了，下标 **${m}**。`, { k: 'ok', m, hit: 1 }); return m; }
          if (a[l] <= a[m]) { const inn = a[l] <= target && target < a[m]; R.step('lsort', `a[l] = ${a[l]} ≤ a[m] = ${a[m]}，**左半边是有序的**。`, { m, s: [l, m] }); if (inn) r = m - 1; else l = m + 1; R.step(inn ? 'lin' : 'lout', inn ? `${target} 在这一段的范围里，去左边。` : `${target} 不在这一段的范围里，那就在右边。`, { k: 'key', v: { l, r } }); }
          else { const inn = a[m] < target && target <= a[r]; R.step('rsort', `a[l] = ${a[l]} > a[m] = ${a[m]}，断崖在左边，所以**右半边是有序的**。`, { m, s: [m, r] }); if (inn) l = m + 1; else r = m - 1; R.step(inn ? 'rin' : 'rout', inn ? `${target} 在这一段的范围里，去右边。` : `${target} 不在这一段的范围里，那就在左边。`, { k: 'key', v: { l, r } }); }
        }
        R.step('none', `范围空了，${target} 不存在，返回 -1。`, { k: 'bad', v: { m: undefined } });
        return -1;
      },
    }],
  });

  AF.add({
    id: 'lc4', no: 4, title: '寻找两个正序数组的中位数', short: '两个有序数组的中位数', slug: 'median-of-two-sorted-arrays', diff: 'hard', cat: 'lc-bin', tags: ['二分查找', '分割线'],
    brief: '两个有序数组合在一起，求中位数，要求 O(log(m + n))。',
    key: '在两个数组上各切一刀，==左边总数固定是一半==。只要两边交叉满足“左 ≤ 右”，刀口处就是中位数。',
    idea: `
      中位数的意思是：把所有数分成一样多的左右两半，左半的都不大于右半的。

      在短数组 A 上切一刀，左边留 i 个；因为左半总数固定是 half，B 的左边就必须留 \`j = half − i\` 个。所以**只要决定 i**。

      切得对不对，看刀口两侧的四个数：

      - \`A左 ≤ B右\` 而且 \`B左 ≤ A右\`：切对了。
      - \`A左 > B右\`：A 留多了，刀往左移。
      - \`B左 > A右\`：A 留少了，刀往右移。

      对 i 做二分就行。总数是奇数，中位数 = 左半的最大值；偶数，再加上右半的最小值取平均。
    `,
    cx: [['二分刀口', 'O(log min(m, n))', 'O(1)'], ['归并到一半', 'O(m + n)', 'O(1)']],
    traps: ['一定要在**短**的数组上二分，否则 j 可能越界。', '刀口在最边上时，没有的那个数用 ±∞ 代替。', '`half = (m + n + 1) / 2`，加 1 让奇数时中位数落在左半。'],
    qa: [['为什么只对一个数组二分就够了？', '左半总数固定，A 留几个决定了 B 留几个，只有一个自由度。'], ['怎么推广到求第 k 小？', '把 half 换成 k，左半的最大值就是第 k 小。']],
    rel: ['binsearch', 'lc33', 'lc295'],
    demos: [{
      name: '切两刀', inputs: [{ key: 'nums1', type: 'ints', label: 'A', def: [3, 8, 9, 15], min: 0, max: 7, lo: 0, hi: 99, sorted: true }, { key: 'nums2', type: 'ints', label: 'B', def: [2, 7, 10, 12, 18], min: 1, max: 7, lo: 0, hi: 99, sorted: true }], gen: () => ({ nums1: U.ints(U.rnd(2, 5), 1, 30).sort((a, b) => a - b), nums2: U.ints(U.rnd(3, 6), 1, 30).sort((a, b) => a - b) }), presets: [['完全错开', { nums1: [1, 2, 3], nums2: [7, 8, 9, 10] }], ['刀往左移', { nums1: [20, 30], nums2: [1, 2, 3, 4] }]],
      ref: ({ nums1, nums2 }) => { const a = [...nums1, ...nums2].sort((x, y) => x - y), n = a.length; return n % 2 ? a[(n - 1) / 2] : (a[n / 2 - 1] + a[n / 2]) / 2; },
      code: J`
class Solution {
    public double findMedianSortedArrays(int[] A, int[] B) {
        if (A.length > B.length) return findMedianSortedArrays(B, A); //@short
        int m = A.length, n = B.length, half = (m + n + 1) / 2;       //@init
        int lo = 0, hi = m;                                           //@init
        while (true) {
            int i = (lo + hi) / 2, j = half - i;                      //@cut
            int aL = i == 0 ? Integer.MIN_VALUE : A[i - 1];           //@edge
            int aR = i == m ? Integer.MAX_VALUE : A[i];               //@edge
            int bL = j == 0 ? Integer.MIN_VALUE : B[j - 1];           //@edge
            int bR = j == n ? Integer.MAX_VALUE : B[j];               //@edge
            if (aL > bR) hi = i - 1;            // A 留多了           //@less
            else if (bL > aR) lo = i + 1;       // A 留少了           //@more
            else {                                                    //@ok
                if ((m + n) % 2 == 1) return Math.max(aL, bL);        //@odd
                return (Math.max(aL, bL) + Math.min(aR, bR)) / 2.0;   //@even
            }
        }
    }
}`,
      run(R, { nums1, nums2 }) {
        let A = nums1, B = nums2; const sw = A.length > B.length; if (sw) [A, B] = [B, A]; const m = A.length, n = B.length, half = (m + n + 1) >> 1, W = 46, G = 20; let lo = 0, hi = m, i = null, j = null; const f = (x) => (x === -Infinity ? '−∞' : x === Infinity ? '+∞' : x);
        const mx = half * (W + G), row = (a, cut, id, y, h, out, lb) => { const x0 = cut == null ? 0 : (half - cut) * (W + G); a.forEach((v, k) => out.push(S.cell(id + k, x0 + k * (W + G), y, v, { w: W, h: W, c: cut == null ? '' : (h.mk && h.mk.includes(id + k)) ? (h.mc || 'cur') : k < cut ? 'vis' : 'p' }))); out.push(S.text(id + 'l', x0 - W / 2 - 12, y, lb, { fs: 15, a: 'end', c: 'label' })); };
        R.draw((h) => { const o = []; row(A, i, 'A', 0, h, o, 'A'); row(B, j, 'B', 92, h, o, 'B'); const cx = half * (W + G) - (W + G) / 2; if (i != null) { o.push(S.link('cut', cx, -46, cx, 138, { c: 'guide', z: 3 })); o.push(S.text('lt', cx - 14, -44, `左半 ${half} 个`, { a: 'end', c: 'label blu', fs: 14 })); o.push(S.text('rt', cx + 14, -44, `右半 ${m + n - half} 个`, { a: 'start', c: 'label', fs: 14 })); (h.x || []).forEach(([u, v, c], q) => { const P = (k) => { const a = k[0] === 'A', idx = +k.slice(1); return [((half - (a ? i : j)) + idx) * (W + G), a ? 0 : 92]; }; const [x1, y1] = P(u), [x2, y2] = P(v); o.push(S.link('x' + q, x1, y1, x2, y2, { c, p1: 28, p2: 28, arrow: 1 })); }); } return [AF.block(o, { ext: [-W - 10, -56, Math.max(mx + Math.max(m, n) * (W + G), n * (W + G)) - W / 2, 142] }), h.eq ? V.chips([{ k: 'e', t: h.eq, c: 'ok' }], { id: 'eq' }) : V.chips([{ k: 'e', t: i == null ? `共 ${m + n} 个数` : `A 左边留 ${i} 个，B 左边留 ${j} 个`, c: '' }], { id: 'eq' })]; });
        R.step('short init', `${sw ? '先交换，让 A 是短的那个。' : 'A 是短的那个。'}一共 ${m + n} 个数，**左半要有 ${half} 个**。`, { v: { half, lo, hi } });
        for (;;) {
          i = (lo + hi) >> 1; j = half - i; const aL = i ? A[i - 1] : -Infinity, aR = i < m ? A[i] : Infinity, bL = j ? B[j - 1] : -Infinity, bR = j < n ? B[j] : Infinity;
          const near = [i ? 'A' + (i - 1) : null, i < m ? 'A' + i : null, j ? 'B' + (j - 1) : null, j < n ? 'B' + j : null].filter(Boolean), v = { lo, hi, i, j, aL: f(aL), aR: f(aR), bL: f(bL), bR: f(bR) };
          R.step('cut', `A 左边留 ${i} 个，B 左边就要留 ${half} − ${i} = ${j} 个。`, { k: 'cmp', v }); const e1 = i && j < n ? ['A' + (i - 1), 'B' + j] : null, e2 = j && i < m ? ['B' + (j - 1), 'A' + i] : null;
          if (aL > bR) { R.step('less', `A 左边的 ${aL} **大于** B 右边的 ${bR}，A 留多了，刀往左移。`, { k: 'bad', mk: near, x: [[...e1, 'cur']], v: { hi: i - 1 } }); hi = i - 1; }
          else if (bL > aR) { R.step('more', `B 左边的 ${bL} **大于** A 右边的 ${aR}，A 留少了，刀往右移。`, { k: 'bad', mk: near, x: [[...e2, 'cur']], v: { lo: i + 1 } }); lo = i + 1; }
          else {
            const L = Math.max(aL, bL), Rr = Math.min(aR, bR), odd = (m + n) % 2, ans = odd ? L : (L + Rr) / 2; R.step('edge ok', `交叉比较都满足：${f(aL)} ≤ ${f(bR)}，${f(bL)} ≤ ${f(aR)}。**切对了**。`, { k: 'key', mk: near, mc: 'cmp', x: [e1 && [...e1, 'ok'], e2 && [...e2, 'ok']].filter(Boolean) });
            const pick = near.filter((k) => { const val = k[0] === 'A' ? A[+k.slice(1)] : B[+k.slice(1)], left = k === 'A' + (i - 1) || k === 'B' + (j - 1); return left ? val === L : !odd && val === Rr; });
            R.step(odd ? 'odd' : 'even', odd ? `总数是奇数，中位数是左半最大的：max(${f(aL)}, ${f(bL)}) = **${L}**。` : `总数是偶数，取左半最大 ${L} 和右半最小 ${Rr} 的平均：**${ans}**。`, { k: 'ok', mk: pick, mc: 'ok', eq: odd ? `中位数 = ${L}` : `(${L} + ${Rr}) / 2 = ${ans}` }); return ans;
          }
        }
      },
    }],
  });

  AF.add({
    id: 'lc875', no: 875, title: '爱吃香蕉的珂珂', short: '吃香蕉（二分答案）', slug: 'koko-eating-bananas', diff: 'mid', cat: 'lc-bin', tags: ['二分答案'],
    brief: '有几堆香蕉，每小时选一堆吃 k 根，不够 k 根就吃完这堆歇着。求在 h 小时内吃完的最小速度 k。',
    key: '==二分答案==：速度越快用时越少，有单调性。猜一个速度，算算来不来得及，再缩小范围。',
    idea: `
      这题没有有序数组，但**答案本身**是有序的：速度 k 从 1 到最大一堆，越快越来得及。

      来不及 来不及 来不及 **来得及** 来得及 来得及

      要找的就是第一个“来得及”，和找左边界一模一样。

      1. 猜一个速度 m。
      2. 算需要几小时：每堆要 \`⌈piles / m⌉\` 小时，加起来。
      3. 不超过 h，说明 m 可行，但也许能更慢：\`r = m\`。
      4. 超过 h，太慢了：\`l = m + 1\`。

      > 看到“最小的最大值”“最大的最小值”“最少需要多少才能……”，就想想能不能二分答案。
    `,
    cx: [['二分答案', 'O(n log M)', 'O(1)', 'M 是最大的一堆']],
    traps: ['向上取整写成 `(p + m - 1) / m`，不要用浮点数。', '总小时数可能很大，用 `long`。', '速度从 1 开始，不能是 0。'],
    qa: [['二分答案的三个要素是什么？', '答案的范围；一个能判断“这个值行不行”的函数；判断结果随答案单调变化。'], ['类似的题有哪些？', '船运包裹（LC 1011）、分割数组的最大值（LC 410）、制作花束（LC 1482）。']],
    rel: ['binsearch', 'lc34'],
    demos: [{
      name: '猜速度', inputs: [{ key: 'piles', type: 'ints', label: '每堆几根', def: [3, 6, 7, 11], min: 1, max: 6, lo: 1, hi: 12 }, { key: 'h', type: 'int', label: '小时数 h', def: 8, min: 1, max: 40 }], check: (v) => (v.h < v.piles.length ? 'h 不能小于堆数，每小时只能吃一堆' : ''), gen: () => { const piles = U.ints(4, 2, 12); return { piles, h: U.rnd(4, 14) }; }, presets: [['时间刚好等于堆数', { piles: [3, 6, 7, 11], h: 4 }]],
      ref: ({ piles, h }) => { for (let k = 1; ; k++) if (piles.reduce((s, p) => s + Math.ceil(p / k), 0) <= h) return k; },
      code: J`
class Solution {
    public int minEatingSpeed(int[] piles, int h) {
        int l = 1, r = 0;
        for (int p : piles) r = Math.max(r, p);          //@init
        while (l < r) {
            int m = l + (r - l) / 2;                     //@mid
            if (hours(piles, m) <= h) r = m;  // 来得及  //@ok
            else l = m + 1;                   // 太慢了  //@slow
        }
        return l;                                        //@end
    }

    private long hours(int[] piles, int k) {
        long sum = 0;
        for (int p : piles) sum += (p + k - 1) / k;      //@hours
        return sum;
    }
}`,
      run(R, { piles, h: H }) {
        const M = Math.max(...piles), C = ['cmp', 'o', 'ok', 'vis', 'p'], known = {}; let l = 1, r = M, k = null; const need = (q) => piles.reduce((s, p) => s + Math.ceil(p / q), 0);
        R.draw((h) => { const u = 26, w = 42, o = []; piles.forEach((p, x) => { const X = x * (w + 26); for (let b = 0; b < p; b++) { const g = k ? Math.floor(b / k) : -1; o.push(S.cell(`p${x}-${b}`, X, -b * (18 + 3) - 10 - (k ? g * 6 : 0), '', { w, h: 18, round: 9, c: k ? C[g % 5] : 'cmp' })); } o.push(S.text('t' + x, X, 16, k ? `${Math.ceil(p / k)} 小时` : `${p} 根`, { fs: 14, c: k ? 'label' : 'idx' })); }); o.push(S.link('fl', -30, 3, (piles.length - 1) * (w + 26) + 30, 3, { c: 'base' })); o.push(S.icon('bn', 'banana', -62, -14, { s: 1 }));
          return [AF.block(o, { va: 'bottom', ext: [-86, -M * 21 - Math.ceil(M / 2) * 3 - 12, (piles.length - 1) * (w + 26) + 34, 26] }), V.arr(U.range(M, (i) => i + 1), { id: 'sp', label: '速度', w: Math.min(40, 460 / M), h: 36, gap: 5, idx: false, hl: (i) => (i + 1 === h.m ? (known[i + 1] === undefined ? 'cur' : known[i + 1] ? 'ok hot' : 'bad') : h.end && i + 1 === l ? 'ok hot' : i + 1 < l ? 'dim' : i + 1 >= r && known[r] ? 'ok' : ''), ptr: { l: { i: l - 1, c: 'b' }, r: { i: r - 1, c: 'p' } } }), V.chips([{ k: 'h', t: k ? `一共 ${need(k)} 小时，限 ${H} 小时` : `限 ${H} 小时`, c: k ? (need(k) <= H ? 'ok' : 'cur') : '' }], { id: 'hh' })]; });
        R.step('init', `最慢每小时 1 根，最快不用超过最大的一堆 ${M} 根。答案就在 1 到 ${M} 之间。`, { v: { l, r, h: H } });
        while (l < r) {
          const m = (l + r) >> 1; k = null; R.step('mid', `猜速度 **${m}**：每小时吃 ${m} 根。`, { k: 'cmp', m, v: { m } }); k = m; const t = need(m); R.step('hours', `每堆按 ${m} 根一组分开，一组一小时：${piles.map((p) => Math.ceil(p / m)).join(' + ')} = ${t} 小时。`, { m });
          known[m] = t <= H; if (t <= H) { r = m; R.step('ok', `${t} ≤ ${H}，**来得及**。看看能不能更慢，r = ${m}。`, { k: 'key', m, v: { r } }); } else { l = m + 1; R.step('slow', `${t} > ${H}，**来不及**，速度要更快，l = ${l}。`, { k: 'bad', m, v: { l } }); }
        }
        k = l; known[l] = true; R.step('end', `l 和 r 碰头，最小速度是 **${l}**。`, { k: 'ok', end: 1, v: { m: undefined } });
        return l;
      },
    }],
  });
})();

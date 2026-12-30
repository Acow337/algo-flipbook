/* 力扣：技巧题 */
(function () {
  'use strict';
  const AF = window.AF, { V, S, U } = AF, J = String.raw;

  AF.add({
    id: 'lc136', no: 136, title: '只出现一次的数字', slug: 'single-number', diff: 'easy', cat: 'lc-trick', tags: ['位运算', '异或'],
    brief: '数组里除了一个数只出现一次，其他都正好出现两次。找出那个数，要求 O(1) 空间。',
    key: '==异或：相同的抵消成 0==。把所有数异或一遍，剩下的就是答案。',
    idea: `
      异或（^）的规则是：两位相同得 0，不同得 1。由此有三个性质：

      - \`a ^ a = 0\`：自己和自己抵消。
      - \`a ^ 0 = a\`：和 0 异或不变。
      - 顺序随便换，结果一样。

      所以把所有数异或起来，成对的全部抵消，只剩下单独的那个。

      动画里可以看二进制：每一位就像一盏灯，碰到 1 就切换一次开关。成对的数切换两次，等于没动。
    `,
    cx: [['异或', 'O(n)', 'O(1)'], ['哈希表', 'O(n)', 'O(n)']],
    traps: ['只有“其他都出现**偶数**次”时才能直接异或。', '出现三次的变体（LC 137）要逐位统计 1 的个数，再对 3 取余。'],
    qa: [['有两个数只出现一次（LC 260）怎么办？', '全部异或得到 x = a ^ b。取 x 最低位的 1，按这一位把数组分成两组，每组各有一个单独的数，分别异或。'], ['异或还能做什么？', '不用临时变量交换两个数、找缺失的数字（LC 268）、简单的加密和校验。']],
    rel: ['bits', 'lc169', 'lc287'],
    demos: [{
      name: '成对抵消', inputs: [{ key: 'nums', type: 'ints', label: 'nums', def: [4, 13, 6, 13, 4], min: 1, max: 9, lo: 0, hi: 63, check: (a) => { const m = {}; a.forEach((x) => (m[x] = (m[x] || 0) + 1)); return Object.values(m).filter((c) => c === 1).length === 1 && Object.values(m).every((c) => c < 3) ? '' : '要有且只有一个数出现一次，其他都出现两次'; } }], gen: () => { const v = U.uniq(4, 1, 31); return { nums: U.shuffle([...v.slice(1), ...v]) }; },
      ref: ({ nums }) => nums.find((x) => nums.indexOf(x) === nums.lastIndexOf(x)),
      code: J`
class Solution {
    public int singleNumber(int[] nums) {
        int x = 0;                          //@init
        for (int n : nums) x ^= n;          //@xor
        return x;                           //@end
    }
}`,
      run(R, { nums }) {
        const n = Math.max(4, Math.max(...nums).toString(2).length), C = ['vis', 'p', 'o', 'ok', 'cmp']; let x = 0, at = -1; const pair = {}; nums.forEach((v) => { if (nums.indexOf(v) !== nums.lastIndexOf(v) && pair[v] == null) pair[v] = Object.keys(pair).length; });
        R.draw((h) => [V.arr(nums, { w: 46, h: 46, hl: (i) => (h.end ? (nums[i] === x ? 'ok hot' : 'dim') : i === at ? 'cur' : i < at && nums.slice(0, at + 1).filter((v) => v === nums[i]).length === 2 ? 'dim' : i < at ? C[(pair[nums[i]] ?? 4) % 5] : '') }), V.bits([{ k: 'n', label: at >= 0 && at < nums.length ? `n = ${nums[at]}` : 'n', v: at >= 0 && at < nums.length ? nums[at] : 0, hl: (b, v) => (v && at >= 0 ? 'cmp' : '') }, { k: 'x', label: `x = ${x}`, v: x, hl: (b) => (h.f != null && h.f >> b & 1 ? 'cur' : '') }], { n, w: 38, b: { ext: [-110, -22, n * 42, 72] } }), V.chips([{ k: 'r', t: '红色：这一位的灯被切换了' }], { id: 'lg', fs: 13, h: 28 })]);
        R.step('init', 'x 从 0 开始，所有灯都是灭的。', { v: { x } });
        nums.forEach((v, i) => { at = i; const p = x; x ^= v; const twice = nums.slice(0, i).includes(v); R.step('xor', `${p} ^ ${v} = **${x}**。${twice ? `${v} 第二次出现，**和之前的抵消了**。` : `${v} 里是 1 的位，对应的灯切换。`}`, { k: twice ? 'swap' : 'new', f: v, v: { n: v, x } }); });
        at = nums.length; R.step('end', `成对的都抵消了，剩下的 **${x}** 就是答案。`, { k: 'ok', end: 1, v: { n: undefined } });
        return x;
      },
    }],
  });

  AF.add({
    id: 'lc169', no: 169, title: '多数元素', slug: 'majority-element', diff: 'easy', cat: 'lc-trick', tags: ['投票法', '计数'],
    brief: '有一个数出现的次数超过一半，把它找出来，要求 O(1) 空间。',
    key: '==摩尔投票：不同的数两两抵消==。多数派人数过半，抵消到最后一定还有剩。',
    idea: `
      想象一场混战：每个数是一个士兵，不同阵营的两个碰面就**同归于尽**。多数派人数超过一半，就算所有人都来对付它，最后站着的也一定是它。

      用两个变量模拟：

      - \`who\`：擂台上现在是哪一派。
      - \`count\`：还剩几个人。

      1. 擂台空了，新来的占上去。
      2. 来的是自己人，人数加 1。
      3. 来的是别派，抵消一个，人数减 1。
    `,
    cx: [['摩尔投票', 'O(n)', 'O(1)'], ['哈希表计数', 'O(n)', 'O(n)'], ['排序取中间', 'O(n log n)', 'O(1)']],
    traps: ['只有保证多数派存在时才能直接返回。如果不保证，最后要再数一遍验证。', 'count 不是它的出现次数，只是抵消后剩下的人数。'],
    qa: [['为什么最后剩下的一定是多数派？', '每次抵消最多消耗一个多数派和一个别派。多数派比其他所有人加起来还多，抵消不完。'], ['找出现超过 n/3 次的数（LC 229）怎么办？', '最多有两个，用两个候选人和两个计数，最后再数一遍验证。']],
    rel: ['lc136', 'lc287', 'hashmap'],
    demos: [{
      name: '擂台混战', inputs: [{ key: 'nums', type: 'ints', label: 'nums', def: [2, 2, 1, 1, 3, 2, 1, 2, 2], min: 1, max: 11, lo: 0, hi: 9, check: (a) => (a.some((x) => a.filter((y) => y === x).length * 2 > a.length) ? '' : '要有一个数的个数超过一半') }], gen: () => { const [m, a, b] = U.uniq(3, 1, 9); return { nums: U.shuffle([m, m, m, m, m, a, a, b, U.pick([a, b])]) }; }, presets: [['领先过又被追上', { nums: [3, 3, 5, 5, 5] }]],
      ref: ({ nums }) => nums.find((x) => nums.filter((y) => y === x).length * 2 > nums.length),
      code: J`
class Solution {
    public int majorityElement(int[] nums) {
        int who = 0, count = 0;               //@init
        for (int x : nums) {
            if (count == 0) who = x;          // 擂台空了，占上去  //@take
            if (x == who) count++;            // 自己人            //@same
            else count--;                     // 抵消一个          //@fight
        }
        return who;                           //@end
    }
}`,
      run(R, { nums }) {
        const st = [], dead = new Set(), C = {}, P = ['vis', 'o', 'p', 'ok', 'cmp']; nums.forEach((x) => { if (!(x in C)) C[x] = P[Object.keys(C).length % 5]; }); let who = null, at = -1;
        R.draw((h) => [V.arr(nums, { w: 44, h: 44, idx: false, hl: (i) => (dead.has(i) ? 'dim' : i === at ? C[nums[i]] + ' hot' : i < at ? C[nums[i]] : ''), ptr: { x: at >= 0 && at < nums.length ? { i: at } : null } }), [V.queue(st.map((i) => ({ k: i, t: nums[i], c: C[nums[i]] + (h.hit && i === st[st.length - 1] ? ' hot' : ''), fk: 'a:' + i })), { label: '擂台', cap: Math.min(8, Math.max(5, Math.ceil(nums.length / 2) + 1)), w: 44, h: 44, ends: false }), V.chips([{ k: 'c', t: `count = ${h.cnt ?? st.length}`, c: st.length ? 'cmp' : '' }], { id: 'c' })]]);
        R.step('init', '不同阵营的碰面就同归于尽。看看最后谁还站着。', { v: { who: '无', count: 0 } });
        nums.forEach((x, i) => {
          at = i;
          if (!st.length) { who = x; st.push(i); R.step('take same', `擂台是空的，**${x} 占上去**。`, { k: 'new', v: { x, who, count: 1 } }); }
          else if (x === who) { st.push(i); R.step('same', `${x} 是自己人，加入，现在 ${st.length} 个。`, { k: 'step', v: { x, count: st.length } }); }
          else { R.step('fight', `来的是 ${x}，擂台上是 ${who}，**不是一派**，打起来。`, { k: 'cmp', hit: 1, v: { x } }); dead.add(st.pop()); dead.add(i); R.step('fight', `同归于尽，擂台上还剩 ${st.length} 个${st.length ? '' : '，**空了**'}。`, { k: 'swap', v: { count: st.length } }); }
        });
        at = nums.length; R.step('end', `最后站着的是 **${who}**，它就是多数元素。`, { k: 'ok', v: { x: undefined } });
        return who;
      },
    }],
  });

  AF.add({
    id: 'lc75', no: 75, title: '颜色分类', slug: 'sort-colors', diff: 'mid', cat: 'lc-trick', tags: ['三指针', '荷兰国旗'],
    brief: '数组里只有 0、1、2，代表红、白、蓝。原地排成红在前、白在中、蓝在后，只扫一遍。',
    key: '三个指针分四段：==红区 | 白区 | 没看过 | 蓝区==。红的扔左边，蓝的扔右边，白的不动。',
    idea: `
      这就是著名的**荷兰国旗问题**，也是三路快排的核心。

      始终保持：

      - \`[0, p0)\` 全是 0。
      - \`[p0, i)\` 全是 1。
      - \`[i, p2]\` 还没看。
      - \`(p2, n)\` 全是 2。

      看 \`a[i]\`：

      1. 是 0：和 p0 交换，p0 和 i 都前进。
      2. 是 1：已经在对的地方，i 前进。
      3. 是 2：和 p2 交换，p2 后退。**i 不动**，因为换过来的数还没看过。
    `,
    cx: [['三指针', 'O(n)', 'O(1)'], ['计数两遍', 'O(n)', 'O(1)']],
    traps: ['和 p2 交换后，i 不能前进。换过来的可能是 0 或 2，要再看一次。', '循环条件是 `i <= p2`，等号不能少。'],
    qa: [['为什么和 p0 交换后 i 可以直接前进？', 'p0 到 i 之间全是 1，换过来的一定是 1（或者就是自己），已经看过了。'], ['它和快速排序有什么关系？', '把 1 看成基准，0 是小于基准的，2 是大于基准的，这就是三路分区，能很好地处理大量重复元素。']],
    rel: ['quick', 'lc283', 'lc215'],
    demos: [{
      name: '荷兰国旗', inputs: [{ key: 'nums', type: 'ints', label: 'nums', def: [2, 0, 2, 1, 1, 0, 1, 2, 0], min: 1, max: 11, lo: 0, hi: 2 }], gen: () => ({ nums: U.ints(9, 0, 2) }), ref: ({ nums }) => nums.slice().sort(),
      code: J`
class Solution {
    public void sortColors(int[] a) {
        int p0 = 0, i = 0, p2 = a.length - 1;           //@init
        while (i <= p2) {
            if (a[i] == 0) swap(a, i++, p0++);          //@red
            else if (a[i] == 2) swap(a, i, p2--);       // i 不动  //@blue
            else i++;                                   //@white
        }
    }

    private void swap(int[] a, int x, int y) {
        int t = a[x];
        a[x] = a[y];
        a[y] = t;
    }
}`,
      run(R, { nums }) {
        const a = nums.map((v, id) => ({ v, id })), n = a.length; let p0 = 0, i = 0, p2 = n - 1; const sw = (x, y) => ([a[x], a[y]] = [a[y], a[x]]), N = ['红', '白', '蓝'];
        R.draw((h) => [V.arr(a.map((x) => x.v), { ids: a.map((x) => x.id), w: 50, h: 56, arc: h.arc, hl: (k) => 'c' + a[k].v + (h.hot && h.hot.includes(k) ? ' hot' : ''), ptr: h.end ? {} : { p0: { i: p0, c: '' }, i: i <= n - 1 ? { i, c: 'k', up: 1 } : null, p2: p2 >= 0 ? { i: p2, c: 'b' } : null }, win: h.end ? null : [{ id: 'u', l: i, r: p2, c: 'line' }] }), V.chips([{ k: 'a', t: `红 ${p0} 个`, c: 'c0' }, { k: 'b', t: `白 ${i - p0} 个`, c: 'c1' }, { k: 'c', t: `蓝 ${n - 1 - p2} 个`, c: 'c2' }, { k: 'd', t: `虚线框：还没看 ${Math.max(0, p2 - i + 1)} 个` }], { id: 'c' })]);
        R.step('init', '虚线框里是还没看的。红的往左扔，蓝的往右扔。', { v: { p0, i, p2 } });
        while (i <= p2) {
          const c = a[i].v;
          if (c === 0) { const x = i, y = p0, same = x === y; if (!same) R.step('red', '是红色，要换到红区的末尾 p0。', { k: 'cmp', hot: [i, p0] }); sw(i++, p0++); R.step('red', same ? '是红色，已经在最左边，p0 和 i 都前进。' : '换好了。换过来的是白色，已经看过，**i 也前进**。', { k: same ? 'step' : 'swap', arc: { [x]: 22, [y]: -22 }, v: { p0, i } }); }
          else if (c === 2) { const x = i, y = p2, same = x === y; if (!same) R.step('blue', '是蓝色，要换到右边 p2。', { k: 'cmp', hot: [i, p2] }); sw(i, p2--); R.step('blue', same ? '是蓝色，已经在右边了，p2 后退。' : `换好了，p2 后退。换过来的是${N[a[i].v]}色，**还没处理过，i 不动**。`, { k: same ? 'step' : 'swap', arc: { [x]: 22, [y]: -22 }, v: { p2 } }); }
          else { i++; R.step('white', '是白色，留在中间，i 前进。', { v: { i } }); }
        }
        R.step(null, 'i 超过 p2，没有剩下的了，排好了。', { k: 'ok', end: 1 });
        return a.map((x) => x.v);
      },
    }],
  });

  AF.add({
    id: 'lc31', no: 31, title: '下一个排列', slug: 'next-permutation', diff: 'mid', cat: 'lc-trick', tags: ['数组', '双指针'],
    brief: '把数字的排列看成一个大数，原地变成比它大的下一个排列。已经最大了就变成最小的。',
    key: '从右边找==第一个下坡点==，和它右边==刚好比它大一点==的交换，再把右边==翻转成最小==。',
    idea: `
      想让数变大，又只大一点点，就要**尽量动靠右的位**。

      1. 从右往左看，后面一段是一路上升的（从左看是降序），这段已经是最大的排列，动它自己没用。
      2. 找到第一个 \`a[i] < a[i+1]\` 的 i，这是必须变大的那一位。
      3. 在右边找**比 a[i] 大的最小的数**。因为右边是降序，从右往左第一个比它大的就是。交换。
      4. 右边仍然是降序，翻转成升序，变成最小。

      如果找不到这样的 i，说明整个数组是降序，已经最大，直接全部翻转。
    `,
    cx: [['找、换、翻', 'O(n)', 'O(1)']],
    traps: ['第 2 步比较是严格小于，相等要继续往左。', '第 3 步要找“严格大于”，有重复数字时不能用大于等于。', '找不到 i 时，跳过交换，直接翻转整个数组。'],
    qa: [['为什么最后翻转就够，不用排序？', '右边原本就是降序，交换之后仍然是降序，翻转一下就是升序。'], ['怎么求上一个排列？', '把所有比较反过来：从右找第一个 a[i] > a[i+1]，和右边比它小的最大的数交换，再翻转。']],
    rel: ['lc46', 'lc189'],
    demos: [{
      name: '找、换、翻', inputs: [{ key: 'nums', type: 'ints', label: 'nums', def: [2, 4, 7, 6, 3, 1], min: 1, max: 9, lo: 1, hi: 20 }], gen: () => ({ nums: U.shuffle(U.range(U.rnd(5, 7), (i) => i + 1)) }), presets: [['已经最大', { nums: [5, 4, 3, 2, 1] }], ['有重复', { nums: [1, 5, 3, 3, 1] }]],
      ref: ({ nums }) => { const s = new Set(), f = (r, p) => { if (!r.length) { s.add(p.map((x) => String(x).padStart(2, '0')).join()); return; } const u = new Set(); r.forEach((x, i) => { if (!u.has(x)) { u.add(x); f(r.filter((_, j) => j !== i), [...p, x]); } }); }; if (nums.length > 7) { const a = nums.slice(); let i = a.length - 2; while (i >= 0 && a[i] >= a[i + 1]) i--; if (i >= 0) { let j = a.length - 1; while (a[j] <= a[i]) j--; [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, i + 1).concat(a.slice(i + 1).reverse()); } f(nums, []); const l = [...s].sort(), k = l.indexOf(nums.map((x) => String(x).padStart(2, '0')).join()); return l[(k + 1) % l.length].split(',').map(Number); },
      code: J`
class Solution {
    public void nextPermutation(int[] a) {
        int i = a.length - 2;                              //@find
        while (i >= 0 && a[i] >= a[i + 1]) i--;            //@find
        if (i >= 0) {
            int j = a.length - 1;                          //@pick
            while (a[j] <= a[i]) j--;                      //@pick
            swap(a, i, j);                                 //@swap
        }
        for (int l = i + 1, r = a.length - 1; l < r; l++, r--)
            swap(a, l, r);                                 //@flip
    }

    private void swap(int[] a, int x, int y) {
        int t = a[x];
        a[x] = a[y];
        a[y] = t;
    }
}`,
      run(R, { nums }) {
        const a = nums.map((v, id) => ({ v, id })), n = a.length; const sw = (x, y) => ([a[x], a[y]] = [a[y], a[x]]); let i = n - 2, tail = n;
        R.draw((h) => [V.bars(a.map((x) => x.v), { ids: a.map((x) => x.id), H: 150, w: 44, gap: 12, arc: h.arc, hl: (k) => (h.end ? 'ok' : h.hot && h.hot.includes(k) ? 'cur' : h.c && h.c.includes(k) ? 'cmp' : k >= tail ? 'p' : ''), ptr: h.ptr || {}, win: tail < n && !h.end ? { l: tail, r: n - 1, c: 'p', label: h.up ? '右边：正在翻转' : '右边：降序，已经最大' } : null }), V.chips([{ k: 'a', t: '原来 ' + nums.join(' ') }, h.end ? { k: 'b', t: '下一个 ' + a.map((x) => x.v).join(' '), c: 'ok' } : null].filter(Boolean), { id: 'c', round: 7 })]);
        R.step(null, '要变大，但只大一点点，所以尽量动右边的位。', { v: {} });
        tail = n - 1; while (i >= 0 && a[i].v >= a[i + 1].v) { R.step('find', `从右往左看：${a[i].v} ≥ ${a[i + 1].v}，右边这段还是降序，继续。`, { k: 'cmp', c: [i, i + 1], ptr: { i: { i } }, v: { i } }); tail = i; i--; }
        if (i >= 0) {
          R.step('find', `${a[i].v} < ${a[i + 1].v}，找到了！**${a[i].v} 就是要变大的那一位**。`, { k: 'key', hot: [i], c: [i + 1], ptr: { i: { i } }, v: { i } });
          let j = n - 1; while (a[j].v <= a[i].v) { R.step('pick', `${a[j].v} 不比 ${a[i].v} 大，往左。`, { k: 'cmp', hot: [i], c: [j], ptr: { i: { i }, j: { i: j, c: 'b' } }, v: { j } }); j--; }
          R.step('pick', `**${a[j].v}** 是右边比 ${a[i].v} 大的数里最小的。`, { k: 'key', hot: [i, j], ptr: { i: { i }, j: { i: j, c: 'b' } }, v: { j } }); const x = a[i].v, y = a[j].v; sw(i, j); R.step('swap', `交换 ${x} 和 ${y}。右边仍然是降序。`, { k: 'swap', hot: [i, j], arc: { [i]: 30, [j]: -30 }, ptr: { i: { i }, j: { i: j, c: 'b' } } });
        } else R.step('find', '一直到头都是降序，已经是最大的排列了，直接整个翻转。', { k: 'key', v: { i } });
        for (let l = i + 1, r = n - 1; l < r; l++, r--) { sw(l, r); R.step('flip', `翻转右边：换 ${a[r].v} 和 ${a[l].v}。`, { k: 'swap', c: [l, r], up: 1, arc: { [l]: 30, [r]: -30 }, ptr: { l: { i: l, c: 'b' }, r: { i: r, c: 'p' } }, v: { l, r, j: undefined } }); }
        R.step(null, i < 0 ? '翻转后就是最小的排列。' : '右边变成升序，也就是最小。这就是下一个排列。', { k: 'ok', end: 1, v: { i: undefined, j: undefined, l: undefined, r: undefined } });
        return a.map((x) => x.v);
      },
    }],
  });

  AF.add({
    id: 'lc287', no: 287, title: '寻找重复数', slug: 'find-the-duplicate-number', diff: 'mid', cat: 'lc-trick', tags: ['快慢指针', '二分答案'],
    brief: 'n + 1 个数，都在 1 到 n 之间，只有一个数重复（可能重复多次）。不改数组、O(1) 空间把它找出来。',
    key: '把 ==下标 → 值== 看成链表的 next，重复的数就是==环的入口==。用龟兔赛跑。',
    idea: `
      从下标 0 出发，跳到 \`nums[0]\`，再跳到 \`nums[nums[0]]\`……每个位置都指向下一个位置，这就是一条链表。

      有两个位置存着同一个数 d，意味着有**两条边指向 d**，所以会形成环，而且 **d 就是环的入口**。

      于是题目变成“环形链表 II”：

      1. 慢的每次走一步，快的每次走两步，在环里相遇。
      2. 一个从头出发，一个从相遇点出发，每次都走一步，再次相遇的地方就是入口。

      从 0 出发是安全的：所有值都在 1 到 n，没有谁指向 0，所以 0 一定在环外面。
    `,
    cx: [['快慢指针', 'O(n)', 'O(1)'], ['二分答案', 'O(n log n)', 'O(1)', '数一数 ≤ mid 的有几个']],
    traps: ['快慢指针要先走一步再比较，不能一开始就判断相等。', '重复的数可能出现不止两次，所以不能用求和相减或者异或。'],
    qa: [['二分答案怎么做？', '猜 mid，数一数数组里 ≤ mid 的有几个。超过 mid 个，说明重复的在 [1, mid] 里（抽屉原理），否则在右边。'], ['为什么环的入口就是重复的数？', '入口有两条边进来，一条来自环外，一条来自环内，两个不同的下标存着同一个值，这个值就是入口的编号。']],
    rel: ['lc142', 'lc136', 'binsearch'],
    demos: [{
      name: '下标当链表', inputs: [{ key: 'nums', type: 'ints', label: 'nums', def: [3, 5, 7, 1, 6, 2, 5, 4], min: 2, max: 9, lo: 1, hi: 8, check: (a) => { const n = a.length - 1, m = {}; a.forEach((x) => (m[x] = (m[x] || 0) + 1)); return a.some((x) => x > n) ? `数字要在 1 到 ${n} 之间` : Object.values(m).filter((c) => c > 1).length === 1 ? '' : '要有且只有一个数重复'; } }], gen: () => { const n = U.rnd(5, 7), p = U.shuffle(U.range(n, (i) => i + 1)), d = U.pick(p); return { nums: U.shuffle([...p, d]) }; },
      ref: ({ nums }) => nums.find((x, i) => nums.indexOf(x) !== i),
      code: J`
class Solution {
    public int findDuplicate(int[] nums) {
        int slow = nums[0], fast = nums[nums[0]];     //@init
        while (slow != fast) {                        //@run
            slow = nums[slow];                        //@run
            fast = nums[nums[fast]];                  //@run
        }
        slow = 0;                                     //@reset
        while (slow != fast) {                        //@walk
            slow = nums[slow];                        //@walk
            fast = nums[fast];                        //@walk
        }
        return slow;                                  //@end
    }
}`,
      run(R, { nums: a }) {
        const n = a.length, P = 74, seq = [0], pos = {}; for (let x = a[0]; !seq.includes(x); x = a[x]) seq.push(x); const ent = seq.indexOf(a[seq[seq.length - 1]]), cyc = seq.slice(ent), Rr = Math.max(46, (cyc.length * 64) / (2 * Math.PI)), cx = ent * 78 + Rr;
        seq.forEach((v, i) => { if (i < ent) pos[v] = [i * 78, 0]; else { const t = Math.PI + ((i - ent) / cyc.length) * Math.PI * 2; pos[v] = [cx + Math.cos(t) * Rr, Math.sin(t) * Rr]; } }); let s = 0, f = 0, ph = 0;
        const place = (v, k) => { // 两只在同一格时左右错开；在环上就站到环的外侧
          const [x, y] = pos[v], i = seq.indexOf(v), side = s === f ? k : 0; if (i < ent) return [x + side * 14, y - 35]; if (i === ent) return [x - 12 + side * 14, y - 35];
          const dx = (x - cx) / Rr, dy = y / Rr; return [x + dx * 36 - dy * side * 14, y + dy * 36 + dx * side * 14];
        };
        R.draw((h) => {
          const o = []; seq.forEach((v, i) => { const [x, y] = pos[v], nx = a[v], [x2, y2] = pos[nx], c = cyc.length === 1 && i === ent; if (!c) o.push(S.link('e' + v, x, y, x2, y2, { arrow: 1, p1: 21, p2: 23, bend: i >= ent && cyc.length === 2 ? -26 : 0, c: h.dup && nx === seq[ent] ? 'cur' : '' })); else o.push(S.link('e' + v, x - 6, y + 20, x + 14, y + 16, { arrow: 1, bend: 30, c: h.dup ? 'cur' : '' })); o.push(S.cell('n' + v, x, y, v, { w: 40, h: 40, round: 'ci', c: h.dup && v === seq[ent] ? 'ok hot' : v === s && v === f && h.meet ? 'cmp' : v === s ? 'vis' : v === f ? 'o' : '' })); });
          const [sx, sy] = place(s, -1), [fx, fy] = place(f, 1); o.push(S.icon('T', 'tortoise', sx, sy, { s: 0.62, z: 4 }), S.icon('H', ph ? 'tortoise' : 'hare', fx, fy, { s: 0.62, z: 4 }));
          return [V.arr(a, { w: 46, h: 46, hl: (i) => (h.dup && a[i] === seq[ent] ? 'ok hot' : i === s && i === f ? 'cmp' : i === s ? 'vis' : i === f ? 'o' : '') }), AF.block(o, { ext: [-34, -Rr - 62, cx + Rr + 62, Rr + 62] })];
        });
        R.step(null, `把下标 i 指向 nums[i]，画出来就是下面这条链。从 0 出发。`, { v: {} });
        s = a[0]; f = a[a[0]]; R.step('init', `慢的走一步到 ${s}，快的走两步到 ${f}。`, { v: { slow: s, fast: f } });
        while (s !== f) { s = a[s]; f = a[a[f]]; R.step('run', `慢的到 ${s}，快的到 ${f}。${s === f ? '**相遇了**，说明有环。' : ''}`, { k: s === f ? 'key' : 'step', meet: s === f, v: { slow: s, fast: f } }); }
        s = 0; ph = 1; R.step('reset', '一个回到起点 0，另一个留在相遇点。接下来**都只走一步**。', { k: 'swap', v: { slow: 0 } });
        while (s !== f) { s = a[s]; f = a[f]; R.step('walk', `各走一步：${s} 和 ${f}。${s === f ? '又相遇了！' : ''}`, { k: s === f ? 'key' : 'step', meet: s === f, v: { slow: s, fast: f } }); }
        R.step('end', `相遇点就是环的入口，有两个位置都指向它。重复的数是 **${s}**。`, { k: 'ok', dup: 1 });
        return s;
      },
    }],
  });
})();

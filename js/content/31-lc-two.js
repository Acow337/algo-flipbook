/* 力扣：双指针 */
(function () {
  'use strict';
  const AF = window.AF, { V, S, U } = AF, J = String.raw;

  AF.add({
    id: 'lc42', no: 42, title: '接雨水', slug: 'trapping-rain-water', diff: 'hard', cat: 'lc-two', tags: ['双指针', '单调栈', '动态规划'],
    brief: '一排宽度为 1 的柱子，高度由数组给出。下雨之后，柱子之间一共能存多少水？',
    key: '每一格的水位 = ==左右两侧最高柱子里较矮的那个==，减去自己的高度。双指针时，哪边的最高值更小，就先结算哪边。',
    idea: `
      先盯住一格：它能存多少水？左边最高的墙和右边最高的墙，水会从**较矮**的那面流走，所以

      > 第 i 格的水 = min(左侧最高, 右侧最高) - height[i]

      朴素做法是先算好每个位置左右两侧的最大值（两个数组，O(n) 空间）。

      双指针把空间省到 O(1)：\`l\`、\`r\` 从两端往中间走，\`lm\`、\`rm\` 记录各自走过的最高值。如果 \`lm < rm\`，那么 \`l\` 这一格的水位**已经确定是 lm**：右边至少有一面高度为 \`rm\` 的墙挡着，真正的右侧最高只会更高。于是结算 \`l\` 并右移；反过来就结算 \`r\`。
    `,
    cx: [['前后缀数组', 'O(n)', 'O(n)'], ['双指针', 'O(n)', 'O(1)', '面试推荐写法'], ['单调栈', 'O(n)', 'O(n)', '按“层”横着算水']],
    traps: ['比较的是 `lm` 和 `rm`，不是 `height[l]` 和 `height[r]`（两种都有正确写法，但混在一起就错了）。', '先更新最高值，再算水量，这样差值不会是负数。', '单调栈写法里，弹出“坑底”之后栈空了要立刻 break，因为左边没有墙。'],
    qa: [['双指针里，`lm < rm` 时凭什么敢直接结算左边？', '左边这格的水位是 min(左侧最高, 右侧最高)。左侧最高就是 `lm`；右侧最高至少是 `rm`，比 `lm` 大。所以较小值一定是 `lm`，和中间还没看的柱子无关。'], ['单调栈解法是怎么算水的？', '栈里高度递减。遇到更高的柱子时，弹出的是坑底，新栈顶是左墙，当前柱子是右墙：水量 = (min(左墙, 右墙) - 坑底) × 宽度，一层一层横着加。']],
    rel: ['lc11', 'lc84', 'lc739'],
    demos: [{
      name: '双指针',
      inputs: [{ key: 'height', type: 'ints', def: [0, 2, 0, 3, 1, 0, 2, 4, 1, 2, 0, 1], min: 3, max: 14, lo: 0, hi: 8 }],
      presets: [['一个大坑', { height: [5, 1, 0, 2, 0, 1, 5] }], ['接不到水', { height: [1, 2, 3, 4, 3, 2, 1] }]],
      gen: () => ({ height: U.ints(U.rnd(9, 12), 0, 6) }),
      ref({ height: h }) { let s = 0; h.forEach((x, i) => { s += Math.max(0, Math.min(Math.max(...h.slice(0, i + 1)), Math.max(...h.slice(i))) - x); }); return s; },
      code: J`
class Solution {
    public int trap(int[] height) {
        int l = 0, r = height.length - 1;      //@init
        int lm = 0, rm = 0; // 左右两侧走过的最高值 //@init
        int ans = 0;                           //@init
        while (l <= r) {
            lm = Math.max(lm, height[l]);      //@max
            rm = Math.max(rm, height[r]);      //@max
            if (lm < rm) {                     //@cmp
                ans += lm - height[l];         //@left
                l++;                           //@left
            } else {
                ans += rm - height[r];         //@right
                r--;                           //@right
            }
        }
        return ans;                            //@end
    }
}`,
      run(R, { height }) {
        const n = height.length, w = 40, H = Math.max(...height, 1), u = Math.min(34, 190 / H), water = Array(n).fill(0);
        let l = 0, r = n - 1, lm = 0, rm = 0, ans = 0;
        const X = (i) => i * w;
        R.draw((h) => {
          const out = [];
          height.forEach((v, i) => {
            const base = -v * u, top = base - water[i] * u, a = i % 2 ? 3 : -3;
            const flat = water[i] ? 1 : 0, x0 = X(i) - w / 2, x1 = X(i) + w / 2;
            out.push(S.path('w' + i, `M${x0} ${base}L${x0} ${top}C${x0 + w / 3} ${top + a * flat} ${x1 - w / 3} ${top - a * flat} ${x1} ${top}L${x1} ${base}Z`, { c: 'water', o: flat, z: 0 }));
            out.push(S.bar('h' + i, X(i), 0, w - 2, v * u, '', { c: 'wall ' + ((h.hl && h.hl[i]) || ''), z: 2 }));
            out.push(S.text('hv' + i, X(i), 16, v, { fs: 14, c: 'subt' }));
            if (water[i]) out.push(S.text('wt' + i, X(i), (base + top) / 2, '+' + water[i], { fs: 14, c: 'big blu', z: 4 }));
          });
          out.push(S.link('floor', -w / 2 - 14, 2, X(n - 1) + w / 2 + 14, 2, { c: 'base' }));
          if (lm > 0) out.push(S.link('lm', -w / 2 - 26, -lm * u, X(Math.min(l, n - 1)) + (l < n ? 0 : w / 2), -lm * u, { c: 'guide', z: 3 }), S.text('lmt', -w / 2 - 32, -lm * u, 'lm=' + lm, { a: 'end', fs: 14, c: 'red big' }));
          if (rm > 0) out.push(S.link('rm', X(n - 1) + w / 2 + 26, -rm * u, X(Math.max(r, 0)) - (r >= 0 ? 0 : w / 2), -rm * u, { c: 'vis', z: 3 }), S.text('rmt', X(n - 1) + w / 2 + 32, -rm * u, 'rm=' + rm, { a: 'start', fs: 14, c: 'blu big' }));
          AF.pointers('p', [l <= r && { name: 'l', x: X(l), y: 30 }, l <= r && { name: 'r', x: X(r), y: 30, c: 'b' }].filter(Boolean), out);
          return [V.chips([{ k: 'ans', t: '已经接到 ' + ans, c: ans ? 'vis' : '' }], { id: 'sum' }), AF.block(out, { ext: [-w / 2 - 76, -H * u - 26, X(n - 1) + w / 2 + 76, 62] })];
        });
        const v = () => ({ l, r, lm, rm, ans });
        R.step('init', '两个指针站在两端，分别记录自己这边走过的最高柱子。', { v: v() });
        while (l <= r) {
          lm = Math.max(lm, height[l]); rm = Math.max(rm, height[r]);
          R.step('max', `更新两边的最高值：左边 lm = ${lm}，右边 rm = ${rm}。`, { v: v(), hl: { [l]: 'cur', [r]: 'cur' } });
          if (lm < rm) {
            R.step('cmp', `lm < rm，右边有更高的墙兜着，**左边这格的水位就是 ${lm}**。`, { k: 'cmp', hl: { [l]: 'cmp' } });
            const add = lm - height[l]; water[l] = add; ans += add;
            R.step('left', add ? `${lm} - ${height[l]} = ${add}，下标 ${l} 接到 ${add} 份水，l 右移。` : `柱子自己就有 ${lm} 高，存不住水，l 右移。`, { k: add ? 'key' : 'step', hl: { [l]: add ? 'ok' : 'cur' }, v: { ans } });
            l++;
          } else {
            R.step('cmp', `lm ≥ rm，左边有足够高的墙，**右边这格的水位就是 ${rm}**。`, { k: 'cmp', hl: { [r]: 'cmp' } });
            const add = rm - height[r]; water[r] = add; ans += add;
            R.step('right', add ? `${rm} - ${height[r]} = ${add}，下标 ${r} 接到 ${add} 份水，r 左移。` : `柱子自己就有 ${rm} 高，存不住水，r 左移。`, { k: add ? 'key' : 'step', hl: { [r]: add ? 'ok' : 'cur' }, v: { ans } });
            r--;
          }
        }
        R.step('end', `两个指针错开，每一格都结算完了，一共接到 **${ans}** 份水。`, { k: 'ok', v: v() });
        return ans;
      },
    }],
  });

  AF.add({
    id: 'lc283', no: 283, title: '移动零', slug: 'move-zeroes', diff: 'easy', cat: 'lc-two', tags: ['双指针', '数组'],
    brief: '把数组里所有的 0 移到末尾，其他数的先后顺序不能变。要求原地操作。',
    key: '==slow 左边都是整理好的非零数==。fast 往前找，碰到非零就和 slow 交换。',
    idea: `
      两个指针各管一件事：

      - \`fast\` 负责往前探路，找非零的数。
      - \`slow\` 指着下一个非零数该放的位置。

      时刻保持：\`[0, slow)\` 全是处理好的非零数，\`[slow, fast)\` 全是 0。

      所以 fast 碰到非零数时，和 slow 位置交换，相当于把它挪到前面、把一个 0 换到后面。
    `,
    cx: [['双指针', 'O(n)', 'O(1)']],
    traps: ['别在 fast 遇到 0 时去交换，应该是遇到**非零**时交换。', '前面没有 0 时 slow == fast，自己和自己交换，不影响结果。'],
    qa: [['为什么能保持相对顺序？', '非零数按 fast 遇到的先后，依次放到 slow 的位置，先来的在前。'], ['还有哪些题是同一个套路？', '删除有序数组的重复项（LC 26）、移除元素（LC 27）。都是“快指针挑，慢指针放”。']],
    rel: ['lc75', 'lc42', 'array'],
    demos: [{
      name: '快慢指针', inputs: [{ key: 'nums', type: 'ints', def: [0, 1, 0, 3, 12, 0, 5], min: 1, max: 10, lo: -99, hi: 99 }], gen: () => ({ nums: U.range(8, () => (Math.random() < 0.45 ? 0 : U.rnd(1, 20))) }), ref: ({ nums }) => { const a = nums.filter((x) => x); return a.concat(Array(nums.length - a.length).fill(0)); },
      code: J`
class Solution {
    public void moveZeroes(int[] nums) {
        int slow = 0;                              //@init
        for (int fast = 0; fast < nums.length; fast++) {
            if (nums[fast] != 0) {                 //@check
                int t = nums[slow];                //@swap
                nums[slow] = nums[fast];           //@swap
                nums[fast] = t;                    //@swap
                slow++;                            //@swap
            }
        }                                          //@end
    }
}`,
      run(R, { nums: a }) {
        const ids = a.map((_, i) => i); let slow = 0;
        R.draw((h) => [V.arr(a, { label: 'nums', ids, w: 54, h: 54, hl: (i) => (h.hl && h.hl[i]) || (i < slow ? 'ok' : a[i] === 0 ? 'soft' : ''), arc: h.arc, lift: h.lift, ptr: { slow: [slow < a.length ? slow : null, 'b'], fast: h.f } })]);
        R.step('init', 'slow 指着“下一个非零数该放哪”，fast 往前找。', { f: 0, v: { slow, fast: 0 } });
        for (let f = 0; f < a.length; f++) {
          if (!a[f]) { R.step('check', `fast 看到 0，不管它，继续往前。`, { f, hl: { [f]: 'cmp' }, v: { fast: f } }); continue; }
          R.step('check', `fast 看到 ${a[f]}，不是 0，要放到 slow 的位置。`, { k: 'cmp', f, hl: { [f]: 'cur' }, lift: { [f]: 1 }, v: { fast: f } });
          const s = slow; [a[s], a[f]] = [a[f], a[s]]; [ids[s], ids[f]] = [ids[f], ids[s]]; slow++;
          R.step('swap', s === f ? `slow 和 fast 在同一格，不用动，slow 往前走。` : `交换：${a[s]} 到前面，0 到后面。slow 往前走一步。`, { k: s === f ? 'step' : 'swap', f, hl: { [s]: 'ok', ...(s !== f ? { [f]: 'soft' } : {}) }, arc: s === f ? null : { [s]: 34, [f]: -34 }, v: { slow } });
        }
        R.step('end', '所有非零数按原来的顺序排在前面，0 都到了后面。', { k: 'ok', hl: (i) => '', v: { fast: undefined } });
        return a;
      },
    }],
  });

  AF.add({
    id: 'lc11', no: 11, title: '盛最多水的容器', slug: 'container-with-most-water', diff: 'mid', cat: 'lc-two', tags: ['双指针', '贪心'],
    brief: '一排竖线，选其中两根当容器的两壁，最多能装多少水？容器不能倾斜。',
    key: '两端往中间走，==每次移动较矮的那边==。移动高的那边，水只会更少。',
    idea: `
      面积 = 两根线的距离 × 较矮那根的高度。

      从最宽的两端开始。每往里走一步，宽度一定变小，想让面积变大，只能指望高度变高。

      - 移动**较高**的那边：高度仍受较矮的限制，只会不变或更矮，面积一定变小。没必要试。
      - 移动**较矮**的那边：有可能遇到更高的线，面积才可能变大。

      所以每次都能放心地丢掉较矮的那根：以它为一边的所有容器里，现在这个已经是最大的了。
    `,
    cx: [['双指针', 'O(n)', 'O(1)'], ['两两枚举', 'O(n²)', 'O(1)']],
    traps: ['和接雨水（LC 42）不一样：这题只选两根线，中间的线不占地方。', '两边一样高时，移动哪边都可以。'],
    qa: [['为什么移动较矮的一边不会错过最优解？', '设左边较矮。固定左边，右边不管选里面的哪一根，宽度更小、高度不超过左边，面积都不会超过现在。所以左边这根可以永久排除。'], ['两边一样高时，移动哪边？会漏掉答案吗？', '随便哪边，不会漏。想超过现在的面积，必须两边都换成更高的线，所以这两根迟早都要被丢掉。']],
    rel: ['lc42', 'lc15', 'lc84'],
    demos: [{
      name: '两端向中间', inputs: [{ key: 'height', type: 'ints', def: [1, 8, 6, 2, 5, 4, 8, 3, 7], min: 2, max: 14, lo: 0, hi: 12 }], gen: () => ({ height: U.ints(U.rnd(8, 12), 1, 10) }), ref: ({ height: h }) => { let b = 0; h.forEach((x, i) => h.forEach((y, j) => { if (j > i) b = Math.max(b, (j - i) * Math.min(x, y)); })); return b; },
      code: J`
class Solution {
    public int maxArea(int[] height) {
        int l = 0, r = height.length - 1, best = 0;          //@init
        while (l < r) {
            int h = Math.min(height[l], height[r]);          //@area
            best = Math.max(best, h * (r - l));              //@area
            if (height[l] < height[r]) l++;  // 丢掉较矮的   //@left
            else r--;                                        //@right
        }
        return best;                                         //@end
    }
}`,
      run(R, { height: a }) {
        const n = a.length, W = 46, u = Math.min(20, 200 / Math.max(...a, 1)), X = (i) => i * W; let l = 0, r = n - 1, best = 0, bp = null;
        R.draw((h) => {
          const out = [], hh = Math.min(a[l], a[r]) * u, q = h.show || [l, r], qh = Math.min(a[q[0]], a[q[1]]) * u;
          out.push(S.path('w', `M${X(q[0])} 0L${X(q[0])} ${-qh}L${X(q[1])} ${-qh}L${X(q[1])} 0Z`, { c: 'water', z: 0, o: q[0] < q[1] ? 1 : 0 }));
          a.forEach((v, i) => { out.push(S.bar('h' + i, X(i), 0, 14, Math.max(3, v * u), '', { c: 'wall ' + (h.fin && h.fin.includes(i) ? 'ok' : i === l || i === r ? 'cur' : i < l || i > r ? 'dim' : ''), z: 2 }), S.text('v' + i, X(i), 17, v, { fs: 14, c: 'subt' })); });
          AF.pointers('p', h.fin ? [] : [{ name: 'l', x: X(l), y: 28, c: 'b' }, { name: 'r', x: X(r), y: 28 }], out);
          return [AF.block(out, { ext: [-30, -Math.max(...a, 1) * u - 14, X(n - 1) + 30, 62] }), V.chips([...(h.lab ? [{ k: 'a', t: h.lab, c: 'cmp' }] : []), { k: 'b', t: 'best = ' + best, c: best ? 'ok' : '' }], { id: 'b' })];
        });
        R.step('init', '从最宽的容器开始，两个指针在两端。', { v: { l, r, best } });
        while (l < r) {
          const h = Math.min(a[l], a[r]), s = h * (r - l), up = s > best; if (up) { best = s; bp = [l, r]; }
          R.step('area', `宽 ${r - l}，高取较矮的 ${h}，能装 **${s}**${up ? '，刷新最大值' : `，没超过 ${best}`}。`, { k: up ? 'key' : 'cmp', lab: `宽 ${r - l} × 高 ${h} = ${s}`, v: { l, r, best } });
          if (a[l] < a[r]) { l++; R.step('left', `左边较矮（${a[l - 1]} < ${a[r]}），以它为边不可能更大了，**l 右移**。`, { v: { l } }); }
          else { r--; R.step('right', `右边${a[r + 1] === a[l] ? '一样矮' : '较矮'}（${a[r + 1]} ≤ ${a[l]}），**r 左移**。`, { v: { r } }); }
        }
        R.step('end', `两个指针相遇，最多能装 **${best}**。`, { k: 'ok', show: bp || [0, 0], fin: bp || [] });
        return best;
      },
    }],
  });

  AF.add({
    id: 'lc15', no: 15, title: '三数之和', slug: '3sum', diff: 'mid', cat: 'lc-two', tags: ['双指针', '排序', '去重'],
    brief: '在数组里找出所有和为 0 的三个数，不能有重复的组合。',
    key: '==排序，固定一个数，剩下两个用双指针夹==。和小了左边右移，和大了右边左移。去重就是跳过相同的数。',
    idea: `
      三个数不好找，先固定一个，就变成“有序数组里找两个数，和为 -a”。

      1. 排序。
      2. 枚举最小的那个数 \`nums[i]\`。
      3. \`l\` 从 i + 1 开始，\`r\` 从末尾开始：和太小，\`l\` 右移；和太大，\`r\` 左移；正好，记录下来，两边都移。

      **去重**在三个地方：

      - i 和前一个数相同，跳过（以它开头的组合已经都找过了）。
      - 找到答案后，l 跳过相同的数，r 也跳过相同的数。

      **剪枝**：\`nums[i] > 0\` 时，后面都比它大，和不可能是 0，直接结束。
    `,
    cx: [['排序 + 双指针', 'O(n²)', 'O(log n)', '空间是排序用的栈'], ['三重循环', 'O(n³)', 'O(1)']],
    traps: ['i 的去重要写 `nums[i] == nums[i - 1]`，不能写成和 `nums[i + 1]` 比，否则会漏掉 [-1, -1, 2]。', '找到一组后要继续找，不能 break。'],
    qa: [['为什么双指针不会漏掉答案？', '和太小时，左边这个数配上最大的 r 都不够，配谁都不够，所以可以丢掉它。和太大时同理可以丢掉右边。'], ['四数之和怎么做？', '再套一层循环，固定两个数，剩下两个用双指针，O(n³)（LC 18）。']],
    rel: ['lc1', 'lc11', 'lc75'],
    demos: [{
      name: '固定一个，夹两个', inputs: [{ key: 'nums', type: 'ints', def: [-1, 0, 1, 2, -1, -4, 3], min: 3, max: 11, lo: -20, hi: 20 }], gen: () => ({ nums: U.ints(8, -5, 5) }), presets: [['全是 0', { nums: [0, 0, 0, 0] }]],
      ref: ({ nums }) => { const a = nums.slice().sort((x, y) => x - y), s = new Set(), o = []; for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) for (let k = j + 1; k < a.length; k++) if (a[i] + a[j] + a[k] === 0 && !s.has([a[i], a[j], a[k]] + '')) { s.add([a[i], a[j], a[k]] + ''); o.push([a[i], a[j], a[k]]); } return o; }, unordered: 1,
      code: J`
class Solution {
    public List<List<Integer>> threeSum(int[] nums) {
        Arrays.sort(nums);                                       //@sort
        List<List<Integer>> res = new ArrayList<>();
        for (int i = 0; i < nums.length - 2; i++) {
            if (nums[i] > 0) break;                              //@big
            if (i > 0 && nums[i] == nums[i - 1]) continue;       //@dup
            int l = i + 1, r = nums.length - 1;                  //@fix
            while (l < r) {
                int sum = nums[i] + nums[l] + nums[r];           //@sum
                if (sum < 0) l++;                                //@left
                else if (sum > 0) r--;                           //@right
                else {
                    res.add(Arrays.asList(nums[i], nums[l], nums[r])); //@hit
                    l++;                                         //@move
                    r--;                                         //@move
                    while (l < r && nums[l] == nums[l - 1]) l++; //@move
                    while (l < r && nums[r] == nums[r + 1]) r--; //@move
                }
            }
        }
        return res;                                              //@end
    }
}`,
      run(R, { nums }) {
        const o = nums.map((v, i) => ({ v, i })); const res = []; let a = o;
        R.draw((h) => [V.arr(a.map((x) => x.v), { label: 'nums', ids: a.map((x) => x.i), w: 48, h: 48, hl: (i) => (h.i === i ? 'p' : h.l === i || h.r === i ? h.c || 'cur' : h.i != null && (i < h.i || (h.l != null && (i < h.l || i > h.r))) ? 'dim' : ''), ptr: { i: h.i == null ? null : [h.i, 'p'], l: h.l == null ? null : [h.l, 'b'], r: h.r } }), V.chips(h.eq ? [{ k: 'e', t: h.eq, c: h.c || 'cmp' }] : [], { id: 'eq', empty: '' }), V.chips(res.map((x) => ({ t: x.join(', ') })), { id: 'rs', label: '答案', c: 'ok', round: 8 })]);
        a = o.slice().sort((x, y) => x.v - y.v || x.i - y.i); const n = a.length;
        R.step('sort', '先排序，相同的数会挨在一起，方便去重。', { k: 'swap', v: {} });
        for (let i = 0; i < n - 2; i++) {
          if (a[i].v > 0) { R.step('big', `${a[i].v} 已经大于 0，后面更大，不可能凑成 0 了。`, { k: 'bad', i, v: { i } }); break; }
          if (i && a[i].v === a[i - 1].v) { R.step('dup', `${a[i].v} 和前一个相同，以它开头的已经找过，**跳过**。`, { k: 'bad', i, v: { i, l: undefined, r: undefined, sum: undefined } }); continue; }
          let l = i + 1, r = n - 1;
          R.step('fix', `固定 ${a[i].v}，在右边找两个数，和要等于 ${-a[i].v}。`, { i, l, r, c: 'vis', v: { i, l, r, sum: undefined } });
          while (l < r) {
            const s = a[i].v + a[l].v + a[r].v, eq = `${a[i].v} + ${a[l].v} + ${a[r].v} = ${s}`;
            if (s < 0) { R.step('sum left', `和是 ${s}，**太小**，左边换个大一点的。`, { k: 'cmp', i, l, r, eq, v: { l, r, sum: s } }); l++; }
            else if (s > 0) { R.step('sum right', `和是 ${s}，**太大**，右边换个小一点的。`, { k: 'cmp', i, l, r, eq, v: { l, r, sum: s } }); r--; }
            else {
              res.push([a[i].v, a[l].v, a[r].v]); R.step('sum hit', '和正好是 0，记下这一组。', { k: 'key', i, l, r, eq, c: 'ok', v: { l, r, sum: s } });
              l++; r--; let sk = 0; while (l < r && a[l].v === a[l - 1].v) { l++; sk++; } while (l < r && a[r].v === a[r + 1].v) { r--; sk++; }
              if (l < r) R.step('move', `两边都往里走${sk ? `，顺便跳过 ${sk} 个相同的数` : ''}。`, { i, l, r, c: 'vis', v: { l, r, sum: undefined } });
            }
          }
        }
        R.step('end', res.length ? `一共找到 ${res.length} 组。` : '没有符合的组合。', { k: 'ok', v: { i: undefined, l: undefined, r: undefined, sum: undefined } });
        return res;
      },
    }],
  });
})();

/* 力扣：回溯 */
(function () {
  'use strict';
  const AF = window.AF, { V, S, U } = AF, J = String.raw;
  const lists = (res, o = {}) => V.chips(res.map((r, i) => ({ k: i, t: o.f ? o.f(r) : '[' + r.join(',') + ']', c: 'ok', fk: o.fk && i === res.length - 1 ? o.fk : undefined })), { id: 'rs', label: '结果', round: 7, h: 28, fs: 13, gap: 6, maxW: o.maxW || 620 });

  AF.add({
    id: 'lc46', no: 46, title: '全排列', slug: 'permutations', diff: 'mid', cat: 'lc-back', tags: ['回溯', '决策树'],
    brief: '给一组不重复的数，列出它们所有的排列方式。',
    key: '==每个位置从没用过的数里挑一个==。挑完往下走，回来时把它放回去，再挑下一个。',
    idea: `
      三个数的全排列：第一个位置有 3 种选法，第二个位置剩 2 种，最后 1 种，一共 3 × 2 × 1 = 6 种。把这些选择画出来就是一棵**决策树**，每条从根到叶子的路就是一种排列。

      回溯就是在这棵树上做 DFS：

      1. 选一个没用过的数，放进 path，标记为用过。
      2. 递归，去填下一个位置。
      3. 回来以后**撤销**：从 path 拿掉，标记改回没用过。

      path 只有一个，所有分支共用，所以离开分支时必须恢复原样。
    `,
    cx: [['回溯', 'O(n · n!)', 'O(n)', '一共 n! 个排列，每个复制要 O(n)']],
    traps: ['收集答案时要复制一份：`new ArrayList<>(path)`。直接放 path 进去，最后得到的全是空列表。', '`used` 和 `path` 要一起撤销，漏一个就错。'],
    qa: [['有重复数字时怎么去重（LC 47）？', '先排序。同一层里，如果当前数和前一个相同，并且前一个没有被使用，就跳过：`i > 0 && a[i] == a[i-1] && !used[i-1]`。'], ['为什么循环每次都从 0 开始，而不是从 start？', '排列讲顺序，[1,2] 和 [2,1] 不同，后面的位置可以选前面的数，所以要从头扫，用 used 排除已选的。']],
    rel: ['backtrack', 'lc78', 'lc39', 'lc51'],
    demos: [{
      name: '决策树', inputs: [{ key: 'nums', type: 'ints', label: 'nums', def: [1, 2, 3], min: 1, max: 3, lo: 0, hi: 99, uniq: true }], gen: () => ({ nums: U.uniq(3, 1, 9) }), unordered: 1,
      ref: ({ nums }) => { const f = (a) => (a.length ? a.flatMap((x, i) => f(a.filter((_, j) => j !== i)).map((r) => [x, ...r])) : [[]]); return f(nums); },
      code: J`
class Solution {
    private final List<List<Integer>> res = new ArrayList<>();
    private final List<Integer> path = new ArrayList<>();

    public List<List<Integer>> permute(int[] nums) {
        dfs(nums, new boolean[nums.length]);             //@start
        return res;                                      //@end
    }

    private void dfs(int[] nums, boolean[] used) {
        if (path.size() == nums.length) {                //@full
            res.add(new ArrayList<>(path));  // 复制一份  //@full
            return;
        }
        for (int i = 0; i < nums.length; i++) {
            if (used[i]) continue;                       //@skip
            used[i] = true;                              //@pick
            path.add(nums[i]);                           //@pick
            dfs(nums, used);                             //@pick
            path.remove(path.size() - 1);                //@undo
            used[i] = false;                             //@undo
        }
    }
}`,
      run(R, { nums }) {
        const n = nums.length, mk = (id, v, rest, d) => ({ id, v, kids: rest.map((x) => mk(id + '-' + x, x, rest.filter((y) => y !== x), d + 1)) }), T = mk('r', '·', nums, 0), seen = new Set(['r']), path = [], ids = ['r'], res = [], leaf = new Set();
        R.draw((h) => [V.arr(U.range(n, (i) => (i < path.length ? path[i] : '')), { id: 'pa', label: 'path', w: 42, h: 40, idx: false, sym: 1, hl: (i) => (i < path.length ? (h.full ? 'ok' : i === path.length - 1 ? 'cur' : 'vis') : ''), from: h.fk ? { [path.length - 1]: h.fk } : null }), V.ntree(T, { visible: seen, dx: 62, dy: 62, w: 38, h: 32, hl: (id) => (id === ids[ids.length - 1] ? (h.full ? 'ok' : 'cur') : ids.includes(id) ? 'vis' : leaf.has(id) ? 'ok' : 'dim'), eh: (id) => (ids.includes(id) ? 'cur' : leaf.has(id) ? '' : 'dim') }), lists(res, { maxW: 420 })]);
        R.step('start', `${n} 个位置，一个一个填。每次从没用过的数里挑。`, { v: { path: [] } });
        const dfs = () => {
          if (path.length === n) { res.push(path.slice()); leaf.add(ids[ids.length - 1]); R.step('full', `填满了，得到一种排列 **[${path.join(', ')}]**，复制一份存起来。`, { k: 'key', full: 1 }); return; }
          for (const x of nums) {
            if (path.includes(x)) { if (res.length < 1) R.step('skip', `${x} 已经用过，跳过。`, { v: { i: nums.indexOf(x) } }); continue; }
            path.push(x); ids.push(ids[ids.length - 1] + '-' + x); seen.add(ids[ids.length - 1]); R.step('pick', `第 ${path.length} 个位置选 **${x}**。`, { k: 'new', v: { path: path.slice(), i: nums.indexOf(x) } }); dfs();
            path.pop(); ids.pop(); R.step('undo', `**撤销** ${x}，回到上一层，换下一个试试。`, { k: 'swap', v: { path: path.slice() } });
          }
        };
        dfs(); R.step('end', `整棵树走完，一共 ${res.length} 种排列。`, { k: 'ok', v: { i: undefined } });
        return res;
      },
    }],
  });

  AF.add({
    id: 'lc78', no: 78, title: '子集', slug: 'subsets', diff: 'mid', cat: 'lc-back', tags: ['回溯', '位运算'],
    brief: '给一组不重复的数，列出所有子集，包括空集。',
    key: '==树上每个节点都是一个答案==。只往后选，不回头，就不会重复。',
    idea: `
      [1, 2] 和 [2, 1] 是同一个子集，所以要规定一个顺序：**只能选当前位置后面的数**。用参数 \`start\` 表示从哪里开始选。

      和全排列不同，子集不要求填满，所以走到的**每一个节点**都是一个合法的子集，一进函数就收集。

      > 三类回溯的区别：
      > - 排列：循环从 0 开始，用 used 去重，叶子收集。
      > - 组合：循环从 start 开始，满足条件时收集。
      > - 子集：循环从 start 开始，每个节点都收集。
    `,
    cx: [['回溯', 'O(n · 2ⁿ)', 'O(n)', '每个数选或不选，共 2ⁿ 个子集'], ['二进制枚举', 'O(n · 2ⁿ)', 'O(1)', '用 0 到 2ⁿ−1 的每一位表示选不选']],
    traps: ['递归传的是 `i + 1`，不是 `start + 1`。写错会得到重复或不合法的结果。', '收集时要复制 path。'],
    qa: [['有重复数字怎么办（LC 90）？', '先排序，同一层里跳过相同的数：`if (i > start && a[i] == a[i-1]) continue;`。'], ['怎么用二进制枚举子集？', '从 0 到 2ⁿ−1，第 i 位是 1 就选第 i 个数。n 不超过 20 时可用。']],
    rel: ['backtrack', 'lc46', 'lc39', 'bits'],
    demos: [{
      name: '每个节点都是答案', inputs: [{ key: 'nums', type: 'ints', label: 'nums', def: [1, 2, 3], min: 1, max: 4, lo: 0, hi: 99, uniq: true }], gen: () => ({ nums: U.uniq(U.pick([3, 4]), 1, 9) }), unordered: 1,
      ref: ({ nums }) => U.range(1 << nums.length, (m) => nums.filter((_, i) => m >> i & 1)),
      code: J`
class Solution {
    private final List<List<Integer>> res = new ArrayList<>();
    private final List<Integer> path = new ArrayList<>();

    public List<List<Integer>> subsets(int[] nums) {
        dfs(nums, 0);
        return res;                                 //@end
    }

    private void dfs(int[] nums, int start) {
        res.add(new ArrayList<>(path));  // 每个节点都收  //@add
        for (int i = start; i < nums.length; i++) {
            path.add(nums[i]);                      //@pick
            dfs(nums, i + 1);            // 只往后选     //@pick
            path.remove(path.size() - 1);           //@undo
        }
    }
}`,
      run(R, { nums }) {
        const n = nums.length, mk = (id, v, s) => ({ id, v, kids: U.range(n - s, (k) => mk(id + '-' + (s + k), nums[s + k], s + k + 1)) }), T = mk('r', '∅', 0), seen = new Set(['r']), got = new Set(), path = [], ids = ['r'], res = []; let st = 0;
        const at = () => ids[ids.length - 1];
        R.draw((h) => [V.arr(nums, { label: 'nums', w: 42, h: 40, sym: 1, hl: (i) => (path.some((p) => p === i) ? (h.pk === i ? 'cur' : 'vis') : i < st ? 'dim' : ''), ptr: { start: st < n ? { i: st, c: 'b' } : null } }), V.ntree(T, { visible: seen, dx: n > 3 ? 48 : 64, dy: 60, w: 36, h: 32, hl: (id) => (id === at() ? (h.add ? 'ok hot' : 'cur') : ids.includes(id) ? 'vis' : got.has(id) ? 'ok' : ''), eh: (id) => (ids.includes(id) ? 'cur' : '') }), lists(res, { maxW: 480, f: (r) => (r.length ? '[' + r.join(',') + ']' : '[ ]') })]);
        const dfs = (start) => {
          st = start; res.push(path.map((i) => nums[i])); got.add(at()); R.step('add', path.length ? `走到这里就是一个子集：**[${path.map((i) => nums[i]).join(', ')}]**，收下。` : '一个都不选，**空集**也是答案。', { k: 'key', add: 1, v: { start, path: path.map((i) => nums[i]) } });
          for (let i = start; i < n; i++) {
            path.push(i); ids.push(at() + '-' + i); seen.add(at()); st = i + 1; R.step('pick', `选 ${nums[i]}，之后只能选它后面的${i + 1 < n ? '' : '（已经没有了）'}。`, { k: 'new', pk: i, v: { i, path: path.map((x) => nums[x]) } }); dfs(i + 1);
            path.pop(); ids.pop(); st = start; R.step('undo', `撤销 ${nums[i]}。`, { k: 'swap', v: { start, path: path.map((x) => nums[x]) } });
          }
        };
        dfs(0); R.step('end', `一共 ${res.length} 个子集，正好是 2 的 ${n} 次方。`, { k: 'ok', v: { i: undefined, start: undefined } });
        return res;
      },
    }],
  });

  AF.add({
    id: 'lc39', no: 39, title: '组合总和', slug: 'combination-sum', diff: 'mid', cat: 'lc-back', tags: ['回溯', '剪枝'],
    brief: '从一组不重复的正整数里选数，每个数可以用无限次，找出所有和等于 target 的组合。',
    key: '还差多少就往下传多少。==排好序，太大就整段剪掉==；想重复用，就把 i 原样传下去。',
    idea: `
      和子集的模板几乎一样，两处不同：

      - 一个数可以重复选，所以递归传 \`i\` 而不是 \`i + 1\`，下一层还能选自己。
      - 带着“还差多少” \`left\` 往下走，减到 0 就是一个答案。

      **剪枝**：先把候选数从小到大排序。如果当前的数已经比 left 大，后面的只会更大，整个循环直接 \`break\`。
    `,
    cx: [['回溯 + 剪枝', '指数级', 'O(target / 最小数)', '取决于答案的数量']],
    traps: ['剪枝用 `break` 的前提是**已经排序**，没排序只能用 `continue`。', '不能从 0 开始循环，否则 [2,3] 和 [3,2] 会被当成两个答案。'],
    qa: [['每个数只能用一次，而且有重复数字时（LC 40）怎么改？', '递归传 `i + 1`，并在同一层跳过相同的数：`i > start && a[i] == a[i-1]`。'], ['只问有多少种组合，还要用回溯吗？', '不用，那是完全背包计数问题（LC 518），用动态规划更快。']],
    rel: ['backtrack', 'lc78', 'lc322', 'knapsack'],
    demos: [{
      name: '还差多少', inputs: [{ key: 'candidates', type: 'ints', label: '候选数', def: [2, 3, 5], min: 1, max: 4, lo: 2, hi: 20, uniq: true }, { key: 'target', type: 'int', def: 8, min: 2, max: 12 }], gen: () => ({ candidates: U.uniq(3, 2, 7), target: U.rnd(6, 10) }), presets: [['经典例子', { candidates: [2, 3, 6, 7], target: 7 }]], unordered: 2,
      ref: ({ candidates: c, target }) => { const o = [], f = (i, l, p) => { if (!l) { o.push(p); return; } if (i === c.length || l < 0) return; for (let k = 0; k * c[i] <= l; k++) f(i + 1, l - k * c[i], [...p, ...Array(k).fill(c[i])]); }; f(0, target, []); return o; },
      code: J`
class Solution {
    private final List<List<Integer>> res = new ArrayList<>();
    private final List<Integer> path = new ArrayList<>();

    public List<List<Integer>> combinationSum(int[] candidates, int target) {
        Arrays.sort(candidates);               // 排序才能剪枝   //@sort
        dfs(candidates, 0, target);
        return res;                                         //@end
    }

    private void dfs(int[] a, int start, int left) {
        if (left == 0) {                                    //@hit
            res.add(new ArrayList<>(path));                 //@hit
            return;
        }
        for (int i = start; i < a.length; i++) {
            if (a[i] > left) break;            // 后面更大   //@cut
            path.add(a[i]);                                 //@pick
            dfs(a, i, left - a[i]);            // 还能选自己 //@pick
            path.remove(path.size() - 1);                   //@undo
        }
    }
}`,
      run(R, { candidates: c0, target }) {
        const c = c0.slice().sort((a, b) => a - b), mk = (id, v, s, left) => ({ id, v: left, edge: v, kids: left > 0 ? c.map((x, i) => [x, i]).filter(([x, i]) => i >= s && x <= left).map(([x, i]) => mk(id + '-' + i, '−' + x, i, left - x)) : [] }), T = mk('r', null, 0, target), seen = new Set(['r']), good = new Set(), bad = new Set(), path = [], ids = ['r'], res = [];
        let cnt = 0; U.range(1); (function f(n) { cnt += n.kids.length ? 0 : 1; n.kids.forEach(f); })(T); const at = () => ids[ids.length - 1];
        R.draw((h) => [[V.arr(c, { label: '候选', w: 42, h: 38, idx: false, hl: (i) => (h.i === i ? (h.cut ? 'bad' : 'cur') : h.cut && i > h.i ? 'dim' : '') }), V.chips(path.map((x, i) => ({ k: i, t: x, c: 'vis' })), { id: 'pa', label: 'path', b: { ext: [0, -20, 200, 20] } })], V.ntree(T, { visible: seen, dx: cnt > 9 ? 50 : 58, dy: 68, w: 38, h: 32, hl: (id) => (id === at() ? (h.hit ? 'ok hot' : h.cut ? 'cmp' : 'cur') : ids.includes(id) ? 'vis' : good.has(id) ? 'ok' : bad.has(id) ? 'dim' : ''), eh: (id) => (ids.includes(id) ? 'cur' : bad.has(id) ? 'dim' : '') }), lists(res)]);
        R.step('sort', `候选数排好序。节点里写的是**还差多少**，一开始差 ${target}。`, { v: { left: target } });
        const dfs = (s, left) => {
          if (!left) { res.push(path.slice()); good.add(at()); R.step('hit', `正好减到 0！**${path.join(' + ')} = ${target}**，收下。`, { k: 'key', hit: 1, v: { left } }); return true; } let any = false;
          for (let i = s; i < c.length; i++) {
            if (c[i] > left) { R.step('cut', `还差 ${left}，而 ${c[i]} 已经太大${i + 1 < c.length ? '，后面的更大，**整段剪掉**' : '，不用试了'}。`, { k: 'cmp', cut: 1, i, v: { i, left } }); break; }
            path.push(c[i]); ids.push(at() + '-' + i); seen.add(at()); R.step('pick', `选 ${c[i]}，还差 ${left} − ${c[i]} = **${left - c[i]}**。`, { k: 'new', i, v: { i, left: left - c[i] } }); const r = dfs(i, left - c[i]); if (!r) bad.add(at()); any = any || r;
            path.pop(); ids.pop(); R.step('undo', `撤销 ${c[i]}，回到还差 ${left}。`, { k: 'swap', v: { left } });
          }
          return any;
        };
        dfs(0, target); R.step('end', res.length ? `一共 ${res.length} 种组合。` : '没有任何组合能凑出来。', { k: res.length ? 'ok' : 'bad', v: { i: undefined } });
        return res;
      },
    }],
  });

  AF.add({
    id: 'lc22', no: 22, title: '括号生成', slug: 'generate-parentheses', diff: 'mid', cat: 'lc-back', tags: ['回溯', '字符串'],
    brief: '给 n 对括号，列出所有合法的排列方式。',
    key: '==左括号没用完就能放；右括号比左括号少才能放==。守住这两条，走到底的都合法。',
    idea: `
      一共要放 2n 个字符，每个位置只有两种选择。如果全部列出来再检查，会浪费很多时间。

      其实放的时候就能保证合法：

      - 左括号：只要还没用满 n 个，随时可以放。
      - 右括号：只有当**已放的左括号比右括号多**时才能放，否则就没有东西和它配对。

      不满足的分支根本不会走进去，所以走到长度 2n 时一定合法。
    `,
    cx: [['回溯', 'O(4ⁿ / √n)', 'O(n)', '答案个数是卡特兰数']],
    traps: ['右括号的条件是 `close < open`，不是 `close < n`。', '用 `StringBuilder` 记得撤销；用 `String` 拼接传参则不需要撤销，因为每次都是新字符串。'],
    qa: [['n 对括号有多少种合法排列？', '第 n 个卡特兰数：C(2n, n) / (n + 1)。n = 3 时是 5，n = 4 时是 14。'], ['卡特兰数还出现在哪些问题里？', '不同的二叉搜索树有多少种（LC 96）、出栈顺序有多少种、凸多边形三角划分。']],
    rel: ['backtrack', 'lc20', 'lc46'],
    demos: [{
      name: '两条规则', inputs: [{ key: 'n', type: 'int', label: 'n', def: 3, min: 1, max: 3 }], gen: () => ({ n: U.pick([2, 3]) }), unordered: 1,
      ref: ({ n }) => U.range(1 << (2 * n), (m) => U.range(2 * n, (i) => (m >> i & 1 ? '(' : ')')).join('')).filter((s) => { let d = 0; for (const c of s) { d += c === '(' ? 1 : -1; if (d < 0) return false; } return !d; }),
      code: J`
class Solution {
    private final List<String> res = new ArrayList<>();
    private final StringBuilder sb = new StringBuilder();

    public List<String> generateParenthesis(int n) {
        dfs(0, 0, n);                               //@start
        return res;                                 //@end
    }

    private void dfs(int open, int close, int n) {  // 已放的左、右括号数
        if (sb.length() == 2 * n) {                 //@full
            res.add(sb.toString());                 //@full
            return;
        }
        if (open < n) {                             //@left
            sb.append('(');                         //@left
            dfs(open + 1, close, n);                //@left
            sb.deleteCharAt(sb.length() - 1);       //@undo
        }
        if (close < open) {                         //@right
            sb.append(')');                         //@right
            dfs(open, close + 1, n);                //@right
            sb.deleteCharAt(sb.length() - 1);       //@undo
        }
    }
}`,
      run(R, { n }) {
        const mk = (id, v, o, c) => ({ id, v, kids: [o < n ? mk(id + '(', '(', o + 1, c) : null, c < o ? mk(id + ')', ')', o, c + 1) : null].filter(Boolean) }), T = mk('r', '·', 0, 0), seen = new Set(['r']), leaf = new Set(), res = []; let s = '', o = 0, c = 0;
        R.draw((h) => [[V.arr(U.range(2 * n, (i) => s[i] || ''), { id: 'sb', w: 38, h: 40, gap: 5, idx: false, hl: (i) => (i < s.length ? (h.full ? 'ok' : i === s.length - 1 ? 'cur' : s[i] === '(' ? 'vis' : 'p') : '') }), V.chips([{ k: 'o', t: `( 用了 ${o}/${n}`, c: h.l ? 'cmp' : '' }, { k: 'c', t: `) 用了 ${c}，最多 ${o}`, c: h.r ? 'cmp' : '' }], { id: 'ct', fs: 14, h: 32, b: { ext: [0, -18, 244, 18] } })], V.ntree(T, { visible: seen, dx: n > 2 ? 82 : 96, dy: 50, w: 34, h: 30, hl: (id) => { const p = id.slice(1); return p === s ? (h.full ? 'ok hot' : 'cur') : s.startsWith(p) ? 'vis' : leaf.has(id) ? 'ok' : ''; }, eh: (id) => (s.startsWith(id.slice(1)) ? 'cur' : '') }), lists(res, { f: (x) => x })]);
        R.step('start', `要放 ${2 * n} 个字符。规则：左括号没用完就能放；右括号要比左括号少才能放。`, { v: { open: 0, close: 0 } });
        const dfs = () => {
          if (s.length === 2 * n) { res.push(s); leaf.add('r' + s); R.step('full', `放满了，**${s}** 一定合法，收下。`, { k: 'key', full: 1 }); return; }
          if (o < n) { s += '('; o++; seen.add('r' + s); R.step('left', `左括号还有，放一个 **(**。`, { k: 'new', l: 1, v: { open: o, close: c } }); dfs(); s = s.slice(0, -1); o--; R.step('undo', '撤销这个左括号。', { k: 'swap', v: { open: o, close: c } }); }
          if (c < o) { s += ')'; c++; seen.add('r' + s); R.step('right', `右括号比左括号少，可以放 **)**。`, { k: 'new', r: 1, v: { open: o, close: c } }); dfs(); s = s.slice(0, -1); c--; R.step('undo', '撤销这个右括号。', { k: 'swap', v: { open: o, close: c } }); }
          else if (s.length) R.step('right', `左右括号一样多，**不能再放右括号**，这条路到头了。`, { k: 'cmp', r: 1 });
        };
        dfs(); R.step('end', `一共 ${res.length} 种。`, { k: 'ok' });
        return res;
      },
    }],
  });

  AF.add({
    id: 'lc79', no: 79, title: '单词搜索', slug: 'word-search', diff: 'mid', cat: 'lc-back', tags: ['回溯', 'DFS', '网格'],
    brief: '在字母网格里，从任意一格出发，沿上下左右走，能不能拼出给定的单词？同一格不能用两次。',
    key: '网格 DFS + 回溯。==走过的格子临时改成 #，退回来时改回去==。',
    idea: `
      对每个格子都试一次：从这里出发，能不能拼出单词？

      递归函数 \`dfs(r, c, k)\` 表示“当前格子要匹配第 k 个字母”：

      1. 越界，或者字母不对，返回 false。
      2. 已经是最后一个字母，返回 true。
      3. 把当前格子临时改成 \`#\`，防止走回头路。
      4. 往四个方向找第 k + 1 个字母。
      5. 四个方向都不行，把字母**改回来**，返回 false。

      改回来是关键：这条路走不通，不代表别的路用不到这个格子。
    `,
    cx: [['DFS + 回溯', 'O(m·n·3ᴸ)', 'O(L)', 'L 是单词长度，除了来的方向最多 3 个方向']],
    traps: ['忘记恢复字母，会让后面的起点找不到路。', '岛屿数量不需要恢复，单词搜索需要。区别在于：岛屿是“去过就行”，单词是“这条路上不能重复”。'],
    qa: [['怎么优化？', '先统计字母数量，网格里不够就直接返回 false；如果单词末尾的字母比开头的少，把单词倒过来搜，分支更少。'], ['要在网格里同时找很多单词（LC 212）怎么办？', '把所有单词建成一棵前缀树，边走网格边走前缀树，前缀不存在就剪枝。']],
    rel: ['dfs', 'lc200', 'backtrack', 'lc208'],
    demos: [{
      name: '走一条路', inputs: [{ key: 'board', type: 'strs', label: '网格', def: ['ABCE', 'SFCS', 'ADEE'], min: 1, max: 5, check: (g) => (g.every((r) => /^[A-Za-z]{1,6}$/.test(r) && r.length === g[0].length) ? '' : '每行用字母组成，长度相同，最多 6 列') }, { key: 'word', type: 'str', label: '单词', def: 'ABCCED', min: 1, max: 10, re: /^[A-Za-z]+$/, reMsg: '只能用字母' }],
      gen: () => { const g = U.range(3, () => U.str(4, 'ABC')); let r = U.rnd(0, 2), c = U.rnd(0, 3), w = g[r][c]; const s = new Set([r + ',' + c]); for (let k = 0; k < U.rnd(2, 5); k++) { const o = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [r + a, c + b]).filter(([y, x]) => g[y] && g[y][x] && !s.has(y + ',' + x)); if (!o.length) break; [r, c] = U.pick(o); s.add(r + ',' + c); w += g[r][c]; } return { board: g, word: Math.random() < 0.3 ? w + 'C' : w }; },
      presets: [['需要退回来', { board: ['ABCE', 'SFES', 'ADEE'], word: 'ABCESEEEFS' }], ['拼不出来', { board: ['ABCE', 'SFCS', 'ADEE'], word: 'ABCB' }]],
      ref: ({ board: b, word: w }) => { let cur = []; b.forEach((r, i) => [...r].forEach((x, j) => x === w[0] && cur.push([[i, j]]))); for (let k = 1; k < w.length; k++) cur = cur.flatMap((p) => { const [r, c] = p[p.length - 1]; return [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]].filter(([y, x]) => b[y] && b[y][x] === w[k] && !p.some((q) => q[0] === y && q[1] === x)).map((q) => [...p, q]); }); return cur.length > 0; },
      code: J`
class Solution {
    public boolean exist(char[][] board, String word) {
        for (int r = 0; r < board.length; r++)
            for (int c = 0; c < board[0].length; c++)
                if (dfs(board, word, r, c, 0)) return true;      //@start
        return false;                                            //@fail
    }

    private boolean dfs(char[][] b, String w, int r, int c, int k) {
        if (r < 0 || r >= b.length || c < 0 || c >= b[0].length
                || b[r][c] != w.charAt(k)) return false;         //@miss
        if (k == w.length() - 1) return true;                    //@hit
        char keep = b[r][c];
        b[r][c] = '#';                      // 占住，防止回头     //@mark
        boolean ok = dfs(b, w, r + 1, c, k + 1)                  //@go
                || dfs(b, w, r - 1, c, k + 1)                    //@go
                || dfs(b, w, r, c + 1, k + 1)                    //@go
                || dfs(b, w, r, c - 1, k + 1);                   //@go
        b[r][c] = keep;                     // 退回时恢复         //@undo
        return ok;
    }
}`,
      run(R, { board, word }) {
        const b = board.map((r) => [...r]), path = [], has = (r, c) => path.some((p) => p[0] === r && p[1] === c); let tried = 0;
        R.draw((h) => [V.arr([...word], { id: 'w', w: 36, h: 36, gap: 5, idx: false, hl: (i) => (i < path.length ? (h.ok ? 'ok' : 'vis') : i === path.length && h.at ? 'cmp' : '') }), V.grid(b, { w: 52, gap: 6, round: 9, hl: (r, c) => (h.ok && has(r, c) ? 'ok' : h.bad && h.bad.some((q) => q[0] === r && q[1] === c) ? 'bad' : path.length && path[path.length - 1][0] === r && path[path.length - 1][1] === c ? 'cur' : has(r, c) ? 'vis' : h.un && h.un[0] === r && h.un[1] === c ? 'cmp' : ''), path })]);
        R.step(null, `从左上角开始，找第一个字母 **${word[0]}**。`, { v: { word } });
        const D = [[1, 0, '下'], [-1, 0, '上'], [0, 1, '右'], [0, -1, '左']];
        const dfs = (r, c, k, how) => {
          path.push([r, c]); if (k === word.length - 1) { R.step('hit', `${how}是 ${word[k]}，最后一个字母也对上了！`, { k: 'key', v: { r, c, k } }); return true; }
          const o = D.map(([a, d, n]) => [r + a, c + d, n]), good = o.filter(([y, x]) => b[y] && b[y][x] === word[k + 1] && !has(y, x)), bad = o.filter(([y, x]) => b[y] && b[y][x] && !(b[y][x] === word[k + 1] && !has(y, x)));
          R.step('mark', `${how}是 **${word[k]}**，占住这一格。接下来找 ${word[k + 1]}。`, { k: 'new', at: 1, v: { r, c, k } });
          for (const [y, x, n] of good) if (dfs(y, x, k + 1, n + '边')) return true;
          R.step('go miss', good.length ? `能走的方向都试过了，不行。` : `四周没有可用的 ${word[k + 1]}，走不通。`, { k: 'bad', at: 1, bad, v: { r, c, k } });
          path.pop(); R.step('undo', `**退回来**，把 (${r}, ${c}) 恢复成 ${word[k]}，让别的路还能用它。`, { k: 'swap', un: [r, c], v: { k: k - 1 } }); return false;
        };
        for (let r = 0; r < b.length; r++) for (let c = 0; c < b[0].length; c++) if (b[r][c] === word[0]) { tried++; if (dfs(r, c, 0, `起点 (${r}, ${c}) `)) { R.step('start', `找到了 **${word}**，返回 true。`, { k: 'ok', ok: 1, v: { r: undefined, c: undefined, k: undefined } }); return true; } }
        R.step('fail', tried ? `${tried} 个起点都试过了，拼不出 ${word}，返回 false。` : `网格里没有 ${word[0]}，返回 false。`, { k: 'bad', v: { r: undefined, c: undefined, k: undefined } });
        return false;
      },
    }],
  });

  AF.add({
    id: 'lc51', no: 51, title: 'N 皇后', slug: 'n-queens', diff: 'hard', cat: 'lc-back', tags: ['回溯', '剪枝'],
    brief: '在 n × n 的棋盘上放 n 个皇后，任意两个都不能在同一行、同一列或同一条斜线上。列出所有放法。',
    key: '==一行放一个==，逐行往下。用三个数组记录列和两个方向的斜线有没有被占。',
    idea: `
      每行必须正好放一个皇后，所以按行递归，每一行枚举放在哪一列。

      怎么快速判断冲突？两条斜线各有规律：

      - 从左上到右下的斜线（↘）：\`行 − 列\` 相同。
      - 从右上到左下的斜线（↙）：\`行 + 列\` 相同。

      用三个布尔数组记录“哪一列、哪条 ↘、哪条 ↙ 被占了”，判断只要 O(1)。\`行 − 列\` 可能是负数，加上 n 就行。

      某一行所有列都不行，就**退回上一行**，把那个皇后换个位置。
    `,
    cx: [['回溯', 'O(n!)', 'O(n)']],
    traps: ['撤销时三个数组都要改回来。', '`r - c` 要加偏移量，防止数组下标是负数。'],
    qa: [['怎么判断两个皇后在同一条斜线上？', '行差的绝对值等于列差的绝对值；或者行−列相同、行+列相同。'], ['怎么进一步加速？', '用三个整数的二进制位代替布尔数组，一次算出这一行所有能放的位置，再用 `x & -x` 逐个取出。']],
    rel: ['backtrack', 'lc46', 'bits'],
    demos: [{
      name: '找第一个放法', j: { m: 'solveNQueens', a: ['n'], r: 'first' }, inputs: [{ key: 'n', type: 'int', label: 'n', def: 4, min: 1, max: 6 }], gen: () => ({ n: U.pick([4, 5, 6]) }), presets: [['6 皇后，退很多次', { n: 6 }], ['3 皇后，无解', { n: 3 }]],
      ref: ({ n }) => { const f = (r, q) => { if (r === n) return q; for (let c = 0; c < n; c++) if (q.every((x, i) => x !== c && Math.abs(x - c) !== r - i)) { const t = f(r + 1, [...q, c]); if (t) return t; } return null; }; const q = f(0, []); return q ? q.map((c) => '.'.repeat(c) + 'Q' + '.'.repeat(n - 1 - c)) : []; },
      code: J`
class Solution {
    private final List<List<String>> res = new ArrayList<>();
    private boolean[] col, diag, anti;     // 列、↘ 斜线、↙ 斜线
    private int[] queen;                   // queen[r] = 第 r 行放在哪一列

    public List<List<String>> solveNQueens(int n) {
        col = new boolean[n];
        diag = new boolean[2 * n];         // r - c + n
        anti = new boolean[2 * n];         // r + c
        queen = new int[n];
        dfs(0, n);                                             //@start
        return res;
    }

    private void dfs(int r, int n) {
        if (r == n) { res.add(draw(n)); return; }              //@full
        for (int c = 0; c < n; c++) {                          //@row
            if (col[c] || diag[r - c + n] || anti[r + c]) continue; //@skip
            queen[r] = c;                                      //@put
            col[c] = diag[r - c + n] = anti[r + c] = true;     //@put
            dfs(r + 1, n);                                     //@put
            col[c] = diag[r - c + n] = anti[r + c] = false;    //@undo
        }
    }

    private List<String> draw(int n) {
        List<String> b = new ArrayList<>();
        for (int c : queen) {
            char[] row = new char[n];
            Arrays.fill(row, '.');
            row[c] = 'Q';
            b.add(new String(row));
        }
        return b;
    }
}`,
      run(R, { n }) {
        const q = []; let back = 0; const w = n > 5 ? 50 : 56, atk = (r, c) => q.findIndex((x, i) => i !== r && (x === c || Math.abs(x - c) === Math.abs(r - i)));
        R.draw((h) => [[V.grid(U.range(n, () => Array(n).fill('')), { w, gap: 0, round: 0, fmt: () => '', cell: () => ({}), hl: (r, c) => ((r + c) % 2 ? 'dark ' : '') + 'sq ' + (h.at && h.at[0] === r && h.at[1] === c ? 'cur' : h.ok ? '' : atk(r, c) >= 0 && q[r] !== c ? 'atk' : ''), rowPtr: h.r != null ? { r: { i: h.r } } : null, b: { ext: [-w / 2, -w / 2, n * w + 24, (n - 0.5) * w] } }), V.chips([{ k: 'q', t: `放了 ${q.length} 个`, c: q.length === n ? 'ok' : 'vis' }, { k: 'b', t: `退回 ${back} 次`, c: back ? 'cmp' : '' }], { id: 'ct', maxW: 120 })]].map((row) => { const b = row[0]; q.forEach((c, r) => b.shapes.push(S.icon('Q' + r, 'queen', c * w, r * w, { s: w / 50, en: 'drop', in: 1 }))); (h.hit || []).forEach(([r, c], i) => b.shapes.push(S.link('at' + i, c * w, r * w, h.at[1] * w, h.at[0] * w, { c: 'cur', p1: 18, p2: 8, z: 3 }))); return row; }));
        R.step('start', `${n} 行，每行放一个。粉色格子是已经被皇后攻击到的位置。`, { v: { r: 0 } });
        const dfs = (r) => {
          if (r === n) return true; const free = U.range(n).filter((c) => atk(r, c) < 0);
          if (!free.length) { R.step('row skip', `第 ${r} 行**每一格都被攻击**，没地方放。`, { k: 'bad', r, v: { r } }); return false; }
          let last = -1;
          for (const c of free) {
            const sk = U.range(c - last - 1, (i) => last + 1 + i); if (sk.length && q.length) { const k = sk[sk.length - 1], a = q.map((x, i) => [i, x]).filter(([i, x]) => x === k || Math.abs(x - k) === r - i).slice(0, 1); R.step('skip', `第 ${r} 行第 ${sk.join('、')} 列被攻击，不能放。`, { k: 'cmp', r, at: [r, k], hit: a, v: { r, c: k } }); }
            last = c; q.push(c); R.step('put', `在第 ${r} 行第 ${c} 列放一个皇后。`, { k: 'new', r, v: { r, c } }); if (dfs(r + 1)) return true;
            q.pop(); back++; R.step('undo', `**拿走**第 ${r} 行的皇后，换个位置。`, { k: 'swap', r, at: [r, c], v: { r, c } });
          }
          R.step('row', `第 ${r} 行的位置都试过了，退回上一行。`, { k: 'bad', r, v: { r } }); return false;
        };
        const ok = dfs(0); if (ok) R.step('full', `${n} 个皇后互不攻击，**找到一种放法**。代码会继续找完所有放法。`, { k: 'ok', ok: 1, v: { r: undefined, c: undefined } }); else R.step(null, `${n} 皇后没有合法的放法。`, { k: 'bad', v: { r: undefined, c: undefined } });
        return ok ? q.map((c) => '.'.repeat(c) + 'Q' + '.'.repeat(n - 1 - c)) : [];
      },
    }],
  });
})();

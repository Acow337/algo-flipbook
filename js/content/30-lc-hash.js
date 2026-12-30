/* 力扣：哈希 */
(function () {
  'use strict';
  const AF = window.AF, { V, S, U } = AF, J = String.raw;

  AF.add({
    id: 'lc1', no: 1, title: '两数之和', slug: 'two-sum', diff: 'easy', cat: 'lc-hash', tags: ['哈希表', '数组'],
    brief: '在数组里找出两个数，让它们的和等于 `target`，返回两个数的下标。每组数据保证恰好有一个答案。',
    key: '和固定，找配对：==边走边查表==。先查 `target - x` 在不在，再把自己放进去。',
    idea: `
      暴力做法是两层循环，每个数都去后面找搭档，O(n²)。慢在“找搭档”这一步。

      换个角度：站在 \`nums[i]\` 时，搭档是谁已经确定了，就是 \`target - nums[i]\`。只要能**立刻知道它有没有出现过**，一次遍历就够。

      1. 用哈希表记下“数值 → 下标”，只记走过的数。
      2. 走到 \`nums[i]\`，先查表里有没有 \`target - nums[i]\`。
      3. 有就直接返回；没有就把自己登记进去，继续往前。
    `,
    cx: [['暴力枚举', 'O(n²)', 'O(1)'], ['哈希表', 'O(n)', 'O(n)', '每个数查一次、存一次']],
    traps: ['一定**先查再存**。先存的话，`nums = [3, 5], target = 6` 会把同一个 3 用两次。', '题目要的是下标不是数值，所以不能先排序再用双指针（下标会丢）。'],
    qa: [['为什么先查表、再把当前数放进去？', '保证查到的都是**前面**的数，不会把同一个元素用两次。'], ['如果数组已经有序，最好的做法是什么？', '左右双指针，O(n) 时间、O(1) 空间。和偏小左指针右移，和偏大右指针左移（LC 167）。'], ['三数之和为什么不接着用哈希？', '可以用，但去重很麻烦。排序后双指针能顺手跳过重复值（LC 15）。']],
    rel: ['lc15', 'lc560', 'hashmap'],
    demos: [{
      name: '哈希表',
      inputs: [{ key: 'nums', type: 'ints', def: [8, 3, 11, 5, 2, 7], min: 2, max: 9, lo: -99, hi: 999 }, { key: 'target', type: 'int', def: 9, min: -999, max: 9999 }],
      presets: [['先存会出错的例子', { nums: [3, 5, 1, 3], target: 6 }], ['有负数', { nums: [-3, 4, 9, 3, 90], target: 0 }]],
      gen() { const nums = U.uniq(7, 1, 20), a = U.rnd(2, 6), b = U.rnd(0, a - 1); return { nums, target: nums[a] + nums[b] }; },
      ref({ nums, target }) { for (let j = 0; j < nums.length; j++) for (let i = 0; i < j; i++) if (nums[i] + nums[j] === target) return [i, j]; return []; },
      code: J`
class Solution {
    public int[] twoSum(int[] nums, int target) {
        Map<Integer, Integer> map = new HashMap<>(); // 数值 -> 下标 //@init
        for (int i = 0; i < nums.length; i++) {
            int need = target - nums[i];             //@need
            if (map.containsKey(need)) {             //@check
                return new int[]{map.get(need), i};  //@found
            }
            map.put(nums[i], i);                     //@put
        }
        return new int[0];
    }
}`,
      run(R, { nums, target }) {
        const map = new Map(); let fresh = null;
        R.draw((h) => [
          V.arr(nums, { label: 'nums', hl: h.hl, ptr: h.ptr, lift: h.lift }),
          h.need != null ? V.chips([{ k: 'need', t: `要找的搭档：${target} - ${h.cur} = ${h.need}`, c: h.nc || 'cmp', fk: h.nf }], { id: 'nd', empty: '' }) : V.chips([], { id: 'nd', empty: '' }),
          V.map(map, { label: 'map', kw: 46, vw: 40, per: 4, min: Math.min(4, nums.length), hl: h.mh, from: fresh != null ? { [fresh]: 'a:' + map.get(fresh) } : null, empty: '还没登记任何数' }),
        ]);
        R.step('init', '准备一张空表，登记“见过的数 → 它的下标”。', { v: { target } });
        for (let i = 0; i < nums.length; i++) {
          const need = target - nums[i];
          R.step('need', `走到 ${nums[i]}，它的搭档只能是 ${target} - ${nums[i]} = **${need}**。`, { v: { i, need }, hl: { [i]: 'cur' }, lift: { [i]: 1 }, ptr: { i }, cur: nums[i], need, nf: 'a:' + i });
          if (map.has(need)) {
            R.step('check', `查表：${need} **在表里**，它的下标是 ${map.get(need)}。`, { k: 'cmp', hl: { [i]: 'cur' }, ptr: { i }, cur: nums[i], need, mh: { [need]: 'ok' }, nc: 'ok' });
            const j = map.get(need);
            R.step('found', `配对成功：${nums[j]} + ${nums[i]} = ${target}，返回 [${j}, ${i}]。`, { k: 'ok', hl: { [i]: 'ok', [j]: 'ok' }, lift: { [i]: 1, [j]: 1 }, ptr: { i }, mh: { [need]: 'ok' }, cur: nums[i], need, nc: 'ok' });
            return [j, i];
          }
          R.step('check', `查表：没有 ${need}，搭档还没出现。`, { k: 'cmp', hl: { [i]: 'cur' }, ptr: { i }, cur: nums[i], need });
          map.set(nums[i], i); fresh = nums[i];
          R.step('put', `把自己登记进去：${nums[i]} → ${i}，等后面的数来找。`, { k: 'new', hl: { [i]: 'vis' }, ptr: { i }, mh: { [nums[i]]: 'vis' } });
          fresh = null;
        }
        R.step('none', '走完也没有配对，返回空数组。', { k: 'bad' });
        return [];
      },
    }],
  });

  AF.add({
    id: 'lc49', no: 49, title: '字母异位词分组', slug: 'group-anagrams', diff: 'mid', cat: 'lc-hash', tags: ['哈希表', '字符串', '排序'],
    brief: '给一组单词，把用同样的字母、只是顺序不同的单词放到同一组。',
    key: '给每个单词找一个==“身份证”==：同组的必须一样，不同组的必须不一样。把字母排序就是最简单的身份证。',
    idea: `
      关键是怎么一眼认出两个单词是同一组。

      把字母**排序**：eat、tea、ate 排完都是 aet，tan、nat 都是 ant。排序后的字符串就能当哈希表的键。

      1. 对每个单词，字母排序得到 key。
      2. 按 key 找到对应的组，放进去；没有就新建一组。
      3. 最后返回所有的组。

      > “按某种特征分组”的题都是这个套路，难点只在怎么设计 key。
    `,
    cxh: '怎么算 key', cx: [['字母排序', 'O(n·k log k)', 'O(n·k)', 'k 是单词长度'], ['统计 26 个字母', 'O(n·k)', 'O(n·k)', '单词很长时更快']],
    traps: ['用计数数组当 key 时，不能直接把 `int[]` 放进 HashMap，数组比较的是地址。要转成字符串，而且中间加分隔符，否则 1、11 和 11、1 分不清。'],
    qa: [['为什么不能用字母的 ASCII 之和当 key？', '不同的字母组合可能有相同的和，例如 “ad” 和 “bc”，会错误地分到一组。'], ['`computeIfAbsent` 做了什么？', '键不存在时，用给的函数创建一个值放进去；然后返回这个键对应的值。省掉了先判断再 put 的三行代码。']],
    rel: ['lc1', 'lc438', 'hashmap'],
    demos: [{
      name: '排序后当钥匙', inputs: [{ key: 'strs', type: 'strs', label: '单词', def: ['eat', 'tea', 'tan', 'ate', 'nat', 'bat'], min: 1, max: 8, check: (a) => (a.some((w) => !/^[a-z]{1,5}$/.test(w)) ? '每个单词用 1 到 5 个小写字母' : '') }],
      gen: () => { const base = U.shuffle(['stop', 'arc', 'tea', 'now', 'listen'.slice(0, 4), 'dog']).slice(0, 3); return { strs: U.shuffle(U.range(7, () => U.shuffle([...U.pick(base)]).join(''))) }; }, unordered: 2,
      ref: ({ strs }) => { const m = {}; strs.forEach((s) => { const k = [...s].sort().join(''); (m[k] = m[k] || []).push(s); }); return Object.values(m); },
      code: J`
class Solution {
    public List<List<String>> groupAnagrams(String[] strs) {
        Map<String, List<String>> map = new HashMap<>();   //@init
        for (String s : strs) {                            //@take
            char[] cs = s.toCharArray();                   //@take
            Arrays.sort(cs);                               //@sort
            String key = new String(cs);                   //@sort
            map.computeIfAbsent(key, k -> new ArrayList<>()).add(s); //@put
        }
        return new ArrayList<>(map.values());              //@end
    }
}`,
      run(R, { strs }) {
        const map = new Map(), gone = new Set();
        R.draw((h) => [V.chips(strs.map((s, i) => ({ t: s, k: i, c: i === h.i ? 'cur' : gone.has(i) ? 'dim' : '' })), { id: 'w', label: 'strs', round: 8 }), V.arr(h.cs ? h.cs.map((c) => c.c) : [], { id: 'cs', w: 40, h: 40, idx: false, ids: h.cs && h.cs.map((c) => c.id), hl: () => h.cc || 'cmp', b: { ext: [-20, -20, 200, 20] } }), V.tubes([...map].map(([k, l]) => ({ t: k, c: h.key === k ? 'cur' : '', items: l.map((x) => ({ t: x.s, k: 'g' + x.i, fk: 'w:' + x.i, c: h.i === x.i ? 'cur' : 'ok', fs: 15 })) })), { w: 70, cap: Math.max(3, Math.min(5, strs.length)), h: 28, gap: 22, lfs: 16, b: { ext: [-45, -160, 330, 24] } })]);
        R.step('init', '准备一张表：钥匙 → 这一组的单词。', { v: {} });
        strs.forEach((s, i) => {
          const cs = [...s].map((c, j) => ({ c, id: i + '-' + j }));
          R.step('take', `取出 ${s}，拆成字母。`, { i, cs, v: { s } });
          const st = cs.slice().sort((a, b) => (a.c < b.c ? -1 : a.c > b.c ? 1 : 0)), key = st.map((x) => x.c).join('');
          R.step('sort', `字母排序，得到钥匙 **${key}**。`, { k: 'swap', i, cs: st, cc: 'ok', v: { key } });
          const isNew = !map.has(key); if (isNew) map.set(key, []); map.get(key).push({ s, i }); gone.add(i);
          R.step('put', isNew ? `没见过 ${key}，新开一组，${s} 放进去。` : `${key} 这组已经有了，${s} 和它们是一伙的。`, { k: 'new', i, cs: st, cc: 'ok', key });
        });
        R.step('end', `一共 ${map.size} 组。`, { k: 'ok', v: { s: undefined, key: undefined } });
        return [...map.values()].map((l) => l.map((x) => x.s));
      },
    }],
  });

  AF.add({
    id: 'lc128', no: 128, title: '最长连续序列', slug: 'longest-consecutive-sequence', diff: 'mid', cat: 'lc-hash', tags: ['哈希表', '并查集'],
    brief: '数组没有排序，找出数值连续的最长一段有多长。例如 1、2、3、4 都在，长度就是 4。要求 O(n)。',
    key: '全部放进集合，==只从一段的开头开始数==：如果 `x - 1` 也在，x 就不是开头，直接跳过。',
    idea: `
      排序需要 O(n log n)，题目要求 O(n)，所以用哈希集合。

      最直接的想法：对每个 x，看 x+1、x+2……在不在，能数多长。但如果 1 到 1000 都在，从 1 数一遍、从 2 又数一遍，就成了 O(n²)。

      **只要从开头数就够了**。怎么判断 x 是不是开头？看 \`x - 1\` 在不在集合里。在，说明 x 前面还有，跳过它。

      > 这样每个数最多被访问两次：判断是不是开头一次，被数到一次。所以虽然有两层循环，总时间还是 O(n)。
    `,
    cx: [['哈希集合', 'O(n)', 'O(n)'], ['排序', 'O(n log n)', 'O(log n)']],
    traps: ['遍历**集合**而不是原数组。原数组里有大量重复的开头时，会反复数同一段。', '数组可能为空，返回 0。'],
    qa: [['两层循环为什么是 O(n)？', '内层循环只在 x 是开头时才跑，每一段只会从头数一次，所有段加起来不超过 n。'], ['用并查集怎么做？', '把 x 和 x+1 合并，最后找最大的集合。思路对，但比哈希集合慢一点，写起来也更长。']],
    rel: ['unionfind', 'lc1', 'hashmap'],
    demos: [{
      name: '只从开头数', inputs: [{ key: 'nums', type: 'ints', def: [9, 4, 16, 1, 3, 10, 2], min: 0, max: 14, lo: 0, hi: 18 }], gen: () => ({ nums: U.ints(U.rnd(8, 12), 0, 18) }), presets: [['有重复', { nums: [5, 3, 5, 4, 3, 7] }]],
      ref: ({ nums }) => { const a = [...new Set(nums)].sort((x, y) => x - y); let b = 0, c = 0; a.forEach((x, i) => { c = i && a[i - 1] === x - 1 ? c + 1 : 1; b = Math.max(b, c); }); return b; },
      code: J`
class Solution {
    public int longestConsecutive(int[] nums) {
        Set<Integer> set = new HashSet<>();
        for (int x : nums) set.add(x);             //@init
        int best = 0;
        for (int x : set) {
            if (set.contains(x - 1)) continue;     // 不是开头 //@skip
            int y = x;                             //@start
            while (set.contains(y + 1)) y++;       //@walk
            best = Math.max(best, y - x + 1);      //@best
        }
        return best;                               //@end
    }
}`,
      run(R, { nums }) {
        const set = [...new Set(nums)], has = new Set(set), N = 19, done = {}; let best = 0, bd = null;
        R.draw((h) => { const out = [], w = 30; for (let i = 0; i < N; i++) { out.push(S.cell('p' + i, i * w, 0, h.raw ? '' : has.has(i) ? i : '', { w: 27, h: 34, round: 6, fs: 14, c: h.raw || !has.has(i) ? 'empty ' + (h.miss === i ? 'cur' : '') : (h.hl && h.hl[i]) || done[i] || '', fk: !h.raw && h.fly && has.has(i) ? 'a:' + nums.indexOf(i) : null })); out.push(S.text('t' + i, i * w, 28, i, { fs: 11, c: 'idx' })); } if (bd) out.push(S.box('bd', ((bd[0] + bd[1]) / 2) * w, 0, (bd[1] - bd[0] + 1) * w + 4, 44, { c: 'win g line', z: 3 })); return [V.arr(nums, { w: 40, h: 40, gap: 6, label: 'nums', idx: false, hl: (i) => (h.x === nums[i] ? 'cur' : '') }), AF.block(out, { ext: [-16, -26, N * w - 14, 36] }), V.chips([{ k: 'b', t: 'best = ' + best, c: best ? 'ok' : '' }], { id: 'b' })]; });
        R.step(null, '数组是乱的。先准备一排格子，格子的编号就是数值。', { raw: 1, v: { best } });
        R.step('init', '每个数落到自己的格子里，这就是集合，查一个数在不在只要 O(1)。', { fly: 1, k: 'new' });
        for (const x of set) {
          if (has.has(x - 1)) { R.step('skip', `看 ${x}：左边的 ${x - 1} 也在，它**不是开头**，跳过。`, { x, hl: { [x]: 'cur', [x - 1]: 'cmp' }, v: { x, y: undefined } }); continue; }
          R.step('start', `看 ${x}：左边的 ${x - 1} 不在，它**是一段的开头**，从这里开始数。`, { k: 'cmp', x, hl: { [x]: 'cur' }, miss: x - 1, v: { x, y: x } });
          let y = x; while (has.has(y + 1)) { y++; R.step('walk', `${y} 也在，继续。现在长度 ${y - x + 1}。`, { x, hl: Object.fromEntries(U.range(y - x + 1, (i) => [x + i, i === y - x ? 'cur' : 'vis'])), v: { y } }); }
          const len = y - x + 1, up = len > best; if (up) { best = len; bd = [x, y]; } for (let i = x; i <= y; i++) done[i] = 'vis';
          R.step('best', `${y + 1} 不在，这段是 ${x} 到 ${y}，长度 ${len}${up ? '，**刷新最长纪录**' : `，没有超过 ${best}`}。`, { k: up ? 'key' : 'step', x, v: { best } });
        }
        R.step('end', nums.length ? `最长的一段长度是 **${best}**。` : '空数组，返回 0。', { k: 'ok', v: { x: undefined, y: undefined } });
        return best;
      },
    }],
  });
})();

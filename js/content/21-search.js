/* 查找与字符串 */
(function () {
  'use strict';
  const AF = window.AF, { V, S, U } = AF, J = String.raw;

  const arrIn = (def, max = 13) => ({ key: 'nums', type: 'ints', def, min: 1, max, lo: -99, hi: 99, sorted: true });
  const genS = (dup) => () => { const n = U.rnd(9, 12), nums = (dup ? U.ints(n, 1, 9) : U.uniq(n, 1, 50)).sort((a, b) => a - b); return { nums, target: Math.random() < 0.7 ? U.pick(nums) : U.rnd(1, dup ? 10 : 50) }; };
  const board = (R, nums) => R.draw((h) => [V.arr(nums, { w: 42, h: 42, gap: 6, label: 'nums', hl: (i) => (h.hl && h.hl[i]) || (h.dim && h.dim(i) ? 'dim' : ''), ptr: h.ptr, win: h.win, lift: h.lift }), V.chips(h.log || [], { id: 'lg', label: '还剩几个', empty: '' })]);

  AF.add({
    id: 'binsearch', title: '二分查找与边界', short: '二分查找', cat: 'search', tags: ['二分', '边界'],
    brief: '在有序数组里，每次看中间那个数，一次就能排除一半。10 亿个数也只要看 30 次。',
    key: '写二分先定==区间的意义==，每一步都让它成立。`[l, r]` 配 `l <= r`；`[l, r)` 配 `l < r`、`r = m`。',
    idea: `
      二分的思路很简单，难的是边界。**先想清楚区间里装的是什么**，后面每一行都由它决定。

      **闭区间 [l, r]**：目标如果存在，一定在 l 到 r 之间，两头都算。

      - 区间不为空的条件是 \`l <= r\`。
      - \`nums[m]\` 已经看过了，所以 \`l = m + 1\` 或 \`r = m - 1\`。

      **找左边界**（第一个 ≥ target 的位置）用左闭右开 [l, r)：

      - 区间不为空的条件是 \`l < r\`，初始 \`r = n\`。
      - \`nums[m] >= target\` 时，m 本身可能就是答案，但它不在 [l, m) 里，没关系，\`r = m\` 之后 r 就指着它。
      - 结束时 \`l == r\`，就是答案，也可能等于 n（都比 target 小）。

      **右边界**不用另写：最后一个 ≤ target 的位置，等于“第一个 ≥ target + 1 的位置”减 1。

      > 二分不要求有序，只要求有“**二段性**”：左半边都满足某个条件，右半边都不满足。
    `,
    cx: [['二分查找', 'O(log n)', 'O(1)']],
    traps: ['`(l + r) / 2` 在 l、r 很大时会溢出，写成 `l + (r - l) / 2` 或 `(l + r) >>> 1`。', '死循环多半是因为：区间只剩两个数时，`l = m` 没有让区间变小。', '左边界返回后，要检查 `l < n && nums[l] == target`，才能说明目标真的存在。'],
    qa: [['什么时候用 `l <= r`，什么时候用 `l < r`？', '取决于区间定义。[l, r] 两端都有效时，l == r 还剩一个数没看，要用 `<=`。[l, r) 时 l == r 表示区间空了，用 `<`。'], ['数组不是有序的，也能二分吗？', '能，只要有二段性。比如旋转数组（LC 33）、找峰值（LC 162）、二分答案（LC 875）。'], ['`Arrays.binarySearch` 找不到时返回什么？', '返回 `-(插入点) - 1`，所以负数说明没找到，取反就能得到该插在哪。有重复元素时不保证返回哪一个。']],
    rel: ['lc34', 'lc33', 'lc875', 'bst'],
    demos: [{
      name: '精确查找', inputs: [arrIn([2, 5, 8, 12, 16, 23, 38, 45, 56, 72, 91]), { key: 'target', type: 'int', def: 16, min: -99, max: 99 }], gen: genS(false), presets: [['一次就中', { target: 23 }], ['找不到', { target: 40 }]],
      j: { m: 'search' }, ref: ({ nums, target }) => nums.includes(target) , noref: true,
      code: J`
boolean search(int[] nums, int target) {
    int l = 0, r = nums.length - 1;   // 闭区间 [l, r] //@init
    while (l <= r) {
        int m = l + (r - l) / 2;          //@mid
        if (nums[m] == target) {          //@cmp
            return true;                  //@hit
        } else if (nums[m] < target) {    //@cmp
            l = m + 1;                    //@right
        } else {
            r = m - 1;                    //@left
        }
    }
    return false;                         //@miss
}`,
      run(R, { nums, target }) {
        let l = 0, r = nums.length - 1; const log = [{ t: nums.length, c: 'cur' }];
        board(R, nums); const P = (m) => ({ l: [l, 'b'], r: [r, 'b'], ...(m != null ? { m } : {}) }), D = (i) => i < l || i > r, W = () => (l <= r ? { l, r, c: 'b' } : null);
        R.step('init', `在 ${nums.length} 个有序的数里找 ${target}。`, { ptr: P(), win: W(), log, v: { target, l, r } });
        while (l <= r) {
          const m = l + ((r - l) >> 1);
          R.step('mid', `看正中间：下标 ${m}，是 ${nums[m]}。`, { ptr: P(m), win: W(), dim: D, hl: { [m]: 'cur' }, lift: { [m]: 1 }, log, v: { l, r, m } });
          if (nums[m] === target) { R.step('hit', `就是 ${target}，找到了。一共只看了 ${log.length} 个数。`, { k: 'ok', ptr: P(m), dim: D, hl: { [m]: 'ok' }, lift: { [m]: 1 }, log }); return true; }
          const less = nums[m] < target;
          if (less) l = m + 1; else r = m - 1;
          log[log.length - 1] = { t: log[log.length - 1].t }; const left = Math.max(0, r - l + 1); log.push({ t: left, c: 'cur' });
          R.step('cmp ' + (less ? 'right' : 'left'), `${nums[m]} 比 ${target} ${less ? '小，**左半边全部排除**，l 移到 m + 1' : '大，**右半边全部排除**，r 移到 m - 1'}。`, { k: 'cmp', ptr: P(), win: W(), dim: D, log: log.slice(), v: { l, r, m: undefined } });
        }
        R.step('miss', `l 越过了 r，区间空了，${target} 不在里面。`, { k: 'bad', dim: () => true, log, ptr: {} });
        return false;
      },
    }, {
      name: '左边界（第一个 ≥）', inputs: [arrIn([1, 2, 4, 4, 4, 4, 6, 7, 9, 9, 11]), { key: 'target', type: 'int', def: 4, min: -99, max: 99 }], gen: genS(true), presets: [['全都比它小', { target: 20 }], ['不存在时返回插入点', { target: 5 }]],
      j: { m: 'lowerBound' }, ref: ({ nums, target }) => { const i = nums.findIndex((x) => x >= target); return i < 0 ? nums.length : i; },
      code: J`
/** 第一个 >= target 的下标，没有则返回 n */
int lowerBound(int[] nums, int target) {
    int l = 0, r = nums.length;       // 左闭右开 [l, r) //@init
    while (l < r) {
        int m = l + (r - l) / 2;      //@mid
        if (nums[m] >= target) {      //@cmp
            r = m;      // m 可能是答案，先留在 r //@left
        } else {
            l = m + 1;  // m 肯定不是               //@right
        }
    }
    return l;                         //@end
}`,
      run(R, { nums, target }) {
        const n = nums.length; let l = 0, r = n;
        R.draw((h) => [V.arr([...nums, ''], { w: 42, h: 42, gap: 6, label: 'nums', hl: (i) => (h.hl && h.hl[i]) || (i < l ? 'vis' : i >= r && i < n ? 'ok' : ''), ptr: h.ptr, win: l < r ? { l, r: r - 1, c: 'line', label: '还不确定' } : null, lift: h.lift, idxText: (i) => (i === n ? 'n' : i) }), V.chips([{ t: `蓝色：< ${target}`, c: 'vis', k: 'a' }, { t: `绿色：≥ ${target}`, c: 'ok', k: 'b' }], { id: 'lg' })]);
        const P = (m) => ({ l: [l, 'b'], r: [r, 'g'], ...(m != null ? { m } : {}) });
        R.step('init', `找第一个 ≥ ${target} 的位置。目标是把数组染成左蓝右绿，答案就是分界线。`, { ptr: P(), v: { target, l, r } });
        while (l < r) {
          const m = l + ((r - l) >> 1);
          R.step('mid', `看中间的 ${nums[m]}。`, { ptr: P(m), hl: { [m]: 'cur' }, lift: { [m]: 1 }, v: { l, r, m } });
          const ge = nums[m] >= target;
          if (ge) { r = m; R.step('cmp left', `${nums[m]} ≥ ${target}，它和右边都是绿的。**r = m**，答案可能就是它。`, { k: 'cmp', ptr: P(), v: { r, m: undefined } }); }
          else { l = m + 1; R.step('cmp right', `${nums[m]} < ${target}，它和左边都是蓝的，肯定不是答案。**l = m + 1**。`, { k: 'cmp', ptr: P(), v: { l, m: undefined } }); }
        }
        R.step('end', l < n ? `l 和 r 相遇在 ${l}，这是第一个 ≥ ${target} 的位置${nums[l] === target ? '' : `（这里是 ${nums[l]}，说明 ${target} 不存在）`}。` : `全都比 ${target} 小，返回 n = ${n}。`, { k: 'ok', ptr: { l: [l, 'b'], r: [r, 'g'] } });
        return l;
      },
    }],
  });

  /* ================= KMP ================= */
  const sIn = (key, def, max) => ({ key, type: 'str', def, min: 1, max, re: /^[a-zA-Z]+$/, reMsg: '只能用英文字母' });
  const nextOf = (p) => { const n = [0]; for (let i = 1, j = 0; i < p.length; i++) { while (j && p[i] !== p[j]) j = n[j - 1]; if (p[i] === p[j]) j++; n[i] = j; } return n; };
  AF.add({
    id: 'kmp', title: 'KMP 字符串匹配', short: 'KMP', cat: 'search', tags: ['字符串', '前缀函数'],
    brief: '在长文本里找一个模式串。失配时不用从头再来，利用已经匹配的部分，让模式串直接滑到下一个可能的位置。',
    key: '==next[i] = 前 i+1 个字符里，相同的最长前后缀有多长==。失配时 j 退到 next[j-1]，i 永不后退。',
    idea: `
      暴力匹配慢在哪？比了好几个字符才发现不对，然后模式串只右移一格，前功尽弃。

      设已经匹配了 \`j\` 个字符，在下一个字符失配。这 j 个字符我们是**知道**的，它们就是模式串的前 j 个字符。如果这段的某个前缀恰好等于后缀，就可以让前缀直接滑到后缀的位置，中间都不用再比。

      所以预先算好 \`next\` 数组：\`next[i]\` 表示 \`p[0..i]\` 中，**相等的真前缀和真后缀的最大长度**。

      **怎么算 next？** 就是让模式串和自己匹配。\`j\` 表示当前最长相同前后缀的长度：

      1. \`p[i] == p[j]\`，长度加一。
      2. 不等就退到 \`next[j - 1]\`，看次长的前后缀行不行，直到相等或退到 0。

      > 主串指针 i 从不后退，所以总时间是 O(n + m)。
    `,
    cxh: '阶段', cx: [['构造 next', 'O(m)', 'O(m)'], ['匹配', 'O(n)', 'O(1)'], ['暴力匹配', 'O(n·m)', 'O(1)', '对比']],
    traps: ['退回用的是 `next[j - 1]` 而不是 `next[j]`，因为失配的是第 j 个字符，已匹配的是前 j 个。', '退回要用 `while` 不是 `if`，可能要连退好几次。', '不同教材的 next 定义不同（有的整体右移一位、首位是 -1），自己固定用一种。'],
    qa: [['为什么 j 退到 next[j-1] 是安全的，不会漏掉答案？', '如果存在一个更早的起点能匹配，那它和已匹配部分的重叠就是一个更长的相同前后缀，与 next 取最大值矛盾。'], ['KMP 为什么是线性的？', 'j 每次最多加 1，总共加不超过 n 次；每次后退至少减 1，所以后退总次数也不超过 n。'], ['怎么用 next 数组判断字符串由重复子串构成？', '设长度为 n，若 `next[n-1] > 0` 且 `n % (n - next[n-1]) == 0`，就是由长度为 `n - next[n-1]` 的子串重复而成（LC 459）。']],
    rel: ['lc3', 'lc438'],
    demos: [{
      name: '匹配过程', inputs: [sIn('s', 'ababcabababd', 14), sIn('p', 'ababd', 7)], gen() { const p = U.str(U.rnd(3, 5), 'ab') + U.pick(['a', 'b', 'c']), s = U.str(U.rnd(4, 7), 'ab') + p.slice(0, 3) + p; return { s: s.slice(0, 14), p }; }, presets: [['全是 a', { s: 'aaaaaaaab', p: 'aaab' }], ['找不到', { s: 'abcabcabx', p: 'abcabd' }]],
      j: { m: 'strStr' }, ref: ({ s, p }) => s.indexOf(p),
      code: J`
int strStr(String s, String p) {
    int[] next = buildNext(p);                           //@init
    for (int i = 0, j = 0; i < s.length(); i++) {
        while (j > 0 && s.charAt(i) != p.charAt(j)) {    //@cmp
            j = next[j - 1];      // 模式串向右滑         //@back
        }
        if (s.charAt(i) == p.charAt(j)) j++;             //@match
        if (j == p.length()) return i - j + 1;           //@found
    }
    return -1;                                           //@none
}

int[] buildNext(String p) {
    int[] next = new int[p.length()];
    for (int i = 1, j = 0; i < p.length(); i++) {
        while (j > 0 && p.charAt(i) != p.charAt(j)) j = next[j - 1];
        if (p.charAt(i) == p.charAt(j)) j++;
        next[i] = j;
    }
    return next;
}`,
      run(R, { s, p }) {
        const nx = nextOf(p), w = 44, X = (i) => i * w; let i = 0, j = 0, off = 0, cmpN = 0;
        R.draw((h) => {
          const out = [S.text('ls', -34, 0, '文本', { fs: 15, a: 'end', c: 'label' }), S.text('lp', -34, 74, '模式串', { fs: 15, a: 'end', c: 'label' })];
          [...s].forEach((c, k) => { out.push(S.cell('s' + k, X(k), 0, c, { w: 38, h: 38, c: (h.sh && h.sh[k]) || (k >= off && k < off + j ? 'ok' : k < off ? 'dim' : '') })); out.push(S.text('si' + k, X(k), -31, k, { fs: 11, c: 'idx' })); });
          [...p].forEach((c, k) => out.push(S.cell('p' + k, X(k + off), 74, c, { w: 38, h: 38, c: (h.ph && h.ph[k]) || (k < j ? 'ok' : '') }), S.text('pn' + k, X(k + off), 107, nx[k], { fs: 13, c: h.nh === k ? 'big red' : 'subt' })));
          out.push(S.text('pnl', X(off) - 34, 107, 'next', { fs: 13, a: 'end', c: 'idx' }));
          if (h.at != null) out.push(S.link('cmp', X(h.at), 0, X(h.at), 74, { p1: 21, p2: 21, c: h.eq ? 'ok' : h.eq === false ? 'cur' : 'cmp', label: h.eq == null ? '?' : h.eq ? '=' : '≠' }));
          return [AF.block(out, { ext: [-96, -42, X(Math.max(s.length, s.length)) + 10, 122] })];
        });
        R.step('init', `在 ${s} 里找 ${p}。模式串下面的小数字是预先算好的 next。`, { v: { i, j } });
        for (; i < s.length; i++) {
          for (;;) {
            cmpN++; const eq = s[i] === p[j]; off = i - j;
            if (eq || j === 0) { R.step(eq ? 'match' : 'cmp', eq ? `s[${i}] 和 p[${j}] 都是 ${p[j]}，匹配，j 加一。` : `s[${i}] = ${s[i]}，p[0] = ${p[0]}，第一个就不对，i 往后走。`, { k: eq ? 'step' : 'bad', at: i, eq, sh: { [i]: eq ? 'cur' : 'cmp' }, ph: { [j]: eq ? 'cur' : 'cmp' }, v: { i, j } }); if (eq) j++; else off = i + 1; break; }
            R.step('cmp', `s[${i}] = ${s[i]}，p[${j}] = ${p[j]}，**失配**。前面已经匹配了 ${j} 个。`, { k: 'cmp', at: i, eq: false, sh: { [i]: 'cur' }, ph: { [j]: 'cur' }, v: { i, j } });
            const o = j, q = nx[j - 1]; j = q; off = i - j;
            R.step('back', q ? `next[${o - 1}] = ${q}：“${p.slice(0, q)}”既是前缀又是后缀，**模式串右滑 ${o - q} 格**，这 ${q} 个不用再比。` : `next[${o - 1}] = 0，没有相同的前后缀，模式串直接滑到当前位置。`, { k: 'swap', nh: o - 1, v: { j } });
          }
          if (j === p.length) { off = i - j + 1; R.step('found', `整个模式串都匹配上了，起点是下标 **${off}**。i 从头到尾没有后退过。`, { k: 'ok', v: { i, j } }); return off; }
        }
        R.step('none', '文本走完了也没有匹配上，返回 -1。', { k: 'bad' });
        return -1;
      },
    }, {
      name: '构造 next', inputs: [sIn('p', 'ababcaba', 11)], gen: () => ({ p: U.str(U.rnd(6, 9), 'aab') + U.pick(['a', 'b', 'c']) }), presets: [['aabaaab', { p: 'aabaaab' }]], j: { m: 'buildNext' }, cls: 'Demo2',
      ref: ({ p }) => [...p].map((_, i) => { const t = p.slice(0, i + 1); for (let k = i; k > 0; k--) if (t.startsWith(t.slice(-k))) return k; return 0; }),
      code: J`
int[] buildNext(String p) {
    int[] next = new int[p.length()];                    //@init
    for (int i = 1, j = 0; i < p.length(); i++) {        //@loop
        while (j > 0 && p.charAt(i) != p.charAt(j)) {    //@cmp
            j = next[j - 1];                             //@back
        }
        if (p.charAt(i) == p.charAt(j)) j++;             //@same
        next[i] = j;                                     //@set
    }
    return next;                                         //@end
}`,
      run(R, { p }) {
        const n = p.length, nx = Array(n).fill(''); let j = 0;
        R.draw((h) => {
          const pre = h.len, a = V.arr([...p], { w: 44, h: 44, label: 'p', hl: h.hl, ptr: h.ptr, win: pre && h.i != null ? [{ id: 'a', l: 0, r: pre - 1, c: 'b line', label: '前缀' }, { id: 'b', l: h.i - pre + 1, r: h.i, c: 'p line', label: '后缀', below: false }] : null });
          return [a, V.arr(nx, { id: 'nx', label: 'next', w: 44, h: 40, idx: false, hl: h.nh })];
        });
        nx[0] = 0;
        R.step('init', '第一个字符没有真前后缀，next[0] = 0。j 表示当前相同前后缀的长度。', { nh: { 0: 'ok' }, v: { j } });
        for (let i = 1; i < n; i++) {
          R.step('loop', `给 p[${i}] = ${p[i]} 算 next。现在 j = ${j}，看它能不能和 p[${j}] = ${p[j]} 接上。`, { hl: { [i]: 'cur', [j]: 'cmp' }, ptr: { i, j: [j, 'b'] }, v: { i, j }, len: j, i: i - 1 });
          while (j && p[i] !== p[j]) {
            R.step('cmp', `${p[i]} ≠ ${p[j]}，长度 ${j} 的前后缀接不上了。`, { k: 'cmp', hl: { [i]: 'cur', [j]: 'cur' }, ptr: { i, j: [j, 'b'] } });
            const o = j; j = nx[j - 1]; R.step('back', `退而求其次：next[${o - 1}] = ${j}，试试更短的前后缀。`, { k: 'swap', hl: { [i]: 'cur', [j]: 'cmp' }, ptr: { i, j: [j, 'b'] }, nh: { [o - 1]: 'cur' }, v: { j } });
          }
          if (p[i] === p[j]) { j++; R.step('same', `${p[i]} = ${p[j - 1]}，前后缀都延长一个，j = ${j}。`, { hl: { [i]: 'ok', [j - 1]: 'ok' }, ptr: { i }, v: { j }, len: j, i }); }
          else R.step('cmp', `${p[i]} ≠ ${p[0]}，j 已经是 0，没有相同的前后缀。`, { k: 'cmp', hl: { [i]: 'cur', 0: 'cur' }, ptr: { i } });
          nx[i] = j; R.step('set', `next[${i}] = ${j}${j ? `：“${p.slice(0, j)}”` : ''}。`, { k: 'key', nh: { [i]: 'ok' }, hl: { [i]: 'vis' }, ptr: { i }, len: j, i });
        }
        R.step('end', `next 算好了：${nx.join(' ')}。`, { k: 'ok', nh: () => 'ok', v: { i: undefined, j: undefined } });
        return nx;
      },
    }],
  });
})();

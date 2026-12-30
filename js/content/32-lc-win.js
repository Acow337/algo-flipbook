/* 力扣：滑动窗口 */
(function () {
  'use strict';
  const AF = window.AF, { V, S, U } = AF, J = String.raw;
  const sIn = (key, def, max, label) => ({ key, type: 'str', label, def, min: 1, max, re: /^[a-zA-Z]+$/, reMsg: '只能用英文字母' });

  AF.add({
    id: 'lc3', no: 3, title: '无重复字符的最长子串', slug: 'longest-substring-without-repeating-characters', diff: 'mid', cat: 'lc-win', tags: ['滑动窗口', '哈希表'],
    brief: '在一个字符串里，找出不含重复字符的最长一段连续子串，返回它的长度。',
    key: '==右边一个个进，重复了左边就出==，直到窗口里没有重复。每次记录窗口长度。',
    idea: `
      用一个窗口框住“当前没有重复字符的一段”。

      1. 右端往右走一步，新字符想进来。
      2. 如果窗口里已经有它，就从左端一个个往外丢，直到把那个重复的丢掉。
      3. 新字符进来，更新最大长度。

      为什么左端不用退回去？因为如果 [l, r] 有重复，那么更长的 [l, r+1] 也一定有重复，左端只会往右走。

      > **滑动窗口模板**：右端扩张 → 不满足条件时收缩左端 → 更新答案。只要窗口变大时条件只会变坏、变小时只会变好，就能用。
    `,
    cx: [['滑动窗口', 'O(n)', 'O(字符种类)', '每个字符最多进出各一次']],
    traps: ['收缩要用 `while`，可能要连丢好几个。', '子串是连续的，子序列可以不连续，别看错题。'],
    qa: [['有 for 里面套 while，为什么是 O(n)？', '左右两个指针都只往右走，各自最多走 n 步，加起来 2n。'], ['怎么让左端一步跳到位？', '用哈希表记每个字符最后出现的下标，遇到重复时 `l = max(l, last[c] + 1)`。注意要取 max，防止左端往回跳。']],
    rel: ['lc438', 'lc76', 'lc239'],
    demos: [{
      name: '滑动窗口', inputs: [sIn('s', 'abcabcbb', 14)], gen: () => ({ s: U.str(U.rnd(8, 12), 'abcde') }), presets: [['左端要连退几步', { s: 'pwwkew' }], ['全都一样', { s: 'aaaa' }]],
      ref: ({ s }) => { let b = 0; for (let i = 0; i < s.length; i++) for (let j = i + 1; j <= s.length; j++) if (new Set(s.slice(i, j)).size === j - i) b = Math.max(b, j - i); return b; },
      code: J`
class Solution {
    public int lengthOfLongestSubstring(String s) {
        Set<Character> win = new HashSet<>();        //@init
        int l = 0, best = 0;                         //@init
        for (int r = 0; r < s.length(); r++) {
            char c = s.charAt(r);                    //@next
            while (win.contains(c)) {                //@dup
                win.remove(s.charAt(l));             //@out
                l++;                                 //@out
            }
            win.add(c);                              //@in
            best = Math.max(best, r - l + 1);        //@in
        }
        return best;                                 //@end
    }
}`,
      run(R, { s }) {
        const a = [...s], win = new Set(); let l = 0, best = 0, bw = null;
        R.draw((h) => [V.arr(a, { label: 's', w: 44, h: 48, hl: (i) => (h.hl && h.hl[i]) || (i >= l && i <= h.e ? 'vis' : ''), win: [h.e >= l ? { id: 'w', l, r: h.e, c: 'b' } : null, h.fin && bw ? { id: 'b', l: bw[0], r: bw[1], c: 'g', label: '最长' } : null], ptr: h.fin ? {} : { l: [Math.min(l, a.length - 1), 'b'], r: h.r } }), V.chips([...win].map((c) => ({ t: c, k: c, c: h.d === c ? 'cur' : '', fk: h.f === c ? 'a:' + h.r : null })), { id: 'st', label: '窗口里有', w: 36 }), V.chips([{ k: 'b', t: 'best = ' + best, c: best ? 'ok' : '' }], { id: 'b' })]);
        R.step('init', '窗口一开始是空的。', { e: -1, v: { l, best } });
        for (let r = 0; r < a.length; r++) {
          const c = a[r];
          if (win.has(c)) {
            R.step('next dup', `${c} 想进来，但窗口里**已经有 ${c} 了**，要先从左边往外丢。`, { k: 'bad', e: r - 1, r, d: c, hl: { [r]: 'cur', [s.indexOf(c, l)]: 'cur' }, v: { l, r, c } });
            while (win.has(c)) { const x = a[l]; win.delete(x); l++; R.step('out', `丢掉左边的 ${x}${x === c ? '，重复的没有了' : `，还不是 ${c}，继续丢`}。`, { k: 'swap', e: r - 1, r, d: c, hl: { [r]: 'cur', [l - 1]: 'dim' }, v: { l } }); }
          }
          win.add(c); const len = r - l + 1, up = len > best; if (up) { best = len; bw = [l, r]; }
          R.step('in', `${c} 进来，窗口长度 ${len}${up ? '，**刷新最长**' : ''}。`, { k: up ? 'key' : 'new', e: r, r, f: c, hl: { [r]: 'ok' }, v: { l, r, c, best } });
        }
        R.step('end', `最长的一段是 ${s.slice(bw[0], bw[1] + 1)}，长度 **${best}**。`, { k: 'ok', e: -1, fin: 1, v: { l: undefined, r: undefined, c: undefined } });
        return best;
      },
    }],
  });

  AF.add({
    id: 'lc438', no: 438, title: '找到字符串中所有字母异位词', short: '找所有异位词', slug: 'find-all-anagrams-in-a-string', diff: 'mid', cat: 'lc-win', tags: ['滑动窗口', '计数'],
    brief: '在长字符串 s 里找出所有的位置，使得从那里开始的一段恰好是 p 打乱顺序后的样子。',
    key: '==窗口长度固定为 p 的长度==，进一个出一个，只要每种字母的个数都对上就是答案。',
    idea: `
      异位词就是**每种字母的个数一样**，和顺序无关。所以拿一个和 p 一样长的窗口，从左到右滑过去，比较个数。

      每滑一步只有两个变化：右边进来一个，左边出去一个。改两个计数就行，不用重新数。

      怎么快速判断全都对上？记一个 \`need[c]\`：p 里 c 的个数减去窗口里 c 的个数。全部是 0 就对上了。

      代码里用了更巧的写法：右边进来的字母如果太多（\`need < 0\`），就从左边往外丢，直到不多。此时窗口里每种字母都不超过需要的个数，如果长度又正好等于 p 的长度，说明**每种都刚好**。
    `,
    cx: [['滑动窗口', 'O(n + m)', 'O(26)']],
    traps: ['窗口长度正好等于 p 的长度时才记录答案。', '右端先进、左端后出，顺序写反容易差一位。'],
    qa: [['为什么“没有一种字母超标，并且总长度相等”就说明完全匹配？', '每种都不超过需要的个数，而总数又等于需要的总数，那就只能每种都正好。'], ['固定长度窗口和可变长度窗口怎么选？', '题目规定了长度，就用固定的，每步进一个出一个；要求最长或最短，就用可变的。']],
    rel: ['lc3', 'lc76', 'lc49'],
    demos: [{
      name: '多了就丢', inputs: [sIn('s', 'cbaebabacd', 14), sIn('p', 'abc', 5)], gen: () => { const p = U.str(3, 'abc'); return { s: U.str(4, 'abcd') + U.shuffle([...p]).join('') + U.str(4, 'abcd'), p }; }, presets: [['重叠的答案', { s: 'abababa', p: 'ab' }]],
      ref: ({ s, p }) => { const k = [...p].sort().join(''); return U.range(Math.max(0, s.length - p.length + 1)).filter((i) => [...s.slice(i, i + p.length)].sort().join('') === k); },
      code: J`
class Solution {
    public List<Integer> findAnagrams(String s, String p) {
        int[] need = new int[128];                       //@init
        for (char c : p.toCharArray()) need[c]++;        //@init
        List<Integer> res = new ArrayList<>();
        for (int l = 0, r = 0; r < s.length(); r++) {
            char c = s.charAt(r);                        //@in
            need[c]--;                                   //@in
            while (need[c] < 0) {      // c 太多了        //@over
                need[s.charAt(l)]++;                     //@out
                l++;                                     //@out
            }
            if (r - l + 1 == p.length()) res.add(l);     //@hit
        }
        return res;                                      //@end
    }
}`,
      run(R, { s, p }) {
        const a = [...s], need = {}; let l = 0; const res = [];
        for (const c of p) need[c] = (need[c] || 0) + 1;
        const keys = [...new Set(p + s)].sort(); keys.forEach((c) => (need[c] = need[c] || 0));
        R.draw((h) => [V.arr(a, { label: 's', w: 44, h: 46, hl: (i) => (h.hl && h.hl[i]) || (i >= l && i <= h.e ? h.wc || 'vis' : ''), win: h.e >= l ? { l, r: h.e, c: h.wc === 'ok' ? 'g' : 'b' } : null, ptr: h.fin ? {} : { l: [Math.min(l, a.length - 1), 'b'], r: h.r } }), V.map(keys.map((c) => [c, need[c]]), { label: 'need', kw: 34, vw: 36, per: 7, hl: (c) => (h.c === c ? (need[c] < 0 ? 'cur' : 'cmp') : need[c] === 0 ? '' : '') }), V.chips(res.map((x) => ({ t: x, k: x })), { id: 'rs', label: '起点', c: 'ok' })]);
        R.step('init', `need 记录“还缺几个”。p = ${p}，每种字母需要的个数写进表里。`, { e: -1, v: { l } });
        for (let r = 0; r < a.length; r++) {
          const c = a[r]; need[c]--;
          R.step('in', `${c} 进窗口，need[${c}] 减 1 变成 ${need[c]}${need[c] < 0 ? '，**多了**' : ''}。`, { k: need[c] < 0 ? 'bad' : 'step', e: r, r, c, hl: { [r]: 'cur' }, v: { l, r, c } });
          while (need[c] < 0) { const x = a[l]; need[x]++; l++; R.step('over out', `从左边丢掉 ${x}，need[${x}] 加 1${need[c] < 0 ? `，${c} 还是多，继续丢` : ''}。`, { k: 'swap', e: r, r, c: x, hl: { [l - 1]: 'dim' }, v: { l } }); }
          if (r - l + 1 === p.length) { res.push(l); R.step('hit', `窗口里没有多余的字母，长度又正好是 ${p.length}，**完全匹配**，起点 ${l}。`, { k: 'key', e: r, r, wc: 'ok' }); }
        }
        R.step('end', res.length ? `一共找到 ${res.length} 处：${res.join('、')}。` : '一处也没有。', { k: 'ok', e: -1, fin: 1, v: { l: undefined, r: undefined, c: undefined } });
        return res;
      },
    }],
  });

  AF.add({
    id: 'lc76', no: 76, title: '最小覆盖子串', slug: 'minimum-window-substring', diff: 'hard', cat: 'lc-win', tags: ['滑动窗口', '计数'],
    brief: '在 s 里找最短的一段，让它包含 t 的所有字符（重复的也要够数）。找不到就返回空串。',
    key: '==右端扩到够用，左端缩到刚好==。用 `lack` 记录还差几个字符，变成 0 就说明够了。',
    idea: `
      1. 右端不断往右，把字符收进来，直到窗口里包含 t 的全部字符。
      2. 够了之后，左端开始收缩，丢掉多余的，每缩一步都看看是不是更短。
      3. 直到再丢就不够了，记录答案，右端继续扩。

      怎么知道“够不够”？每次都把两张表比一遍太慢。用一个数 \`lack\` 记录总共还缺几个字符：

      - 进来的字符是**真正需要**的（\`need[c] > 0\`），\`lack\` 减 1。
      - 出去的字符是**刚好够**的（加回后 \`need[c] > 0\`），\`lack\` 加 1。

      \`need[c]\` 是负数表示这种字符有富余，丢掉一个不影响。
    `,
    cx: [['滑动窗口', 'O(n + m)', 'O(字符种类)']],
    traps: ['t 里有重复字符时，个数也要够，不能只看种类。', '找最短，要在**收缩过程中**更新答案；找最长（LC 3）是在收缩之后更新。', '不要每次都 `substring`，只记录起点和长度，最后截一次。'],
    qa: [['need[c] 为负数是什么意思？', '窗口里 c 比需要的多。左端丢掉它时 need 加 1 仍不大于 0，说明没有影响，可以放心丢。'], ['求最长和求最短的滑动窗口，写法有什么不同？', '最长：窗口不合法才收缩，收缩完更新。最短：窗口合法就收缩，边收缩边更新。']],
    rel: ['lc3', 'lc438'],
    demos: [{
      name: '先扩后缩', inputs: [sIn('s', 'ADOBECODEBANC', 14), sIn('t', 'ABC', 5)], gen: () => ({ s: U.str(12, 'ABCDE'), t: U.str(3, 'ABC') }), presets: [['有重复字符', { s: 'BAABCAB', t: 'AAB' }], ['找不到', { s: 'ABCD', t: 'XA' }]],
      ref: ({ s, t }) => { let b = ''; const ok = (w) => { const m = {}; for (const c of w) m[c] = (m[c] || 0) + 1; for (const c of t) if (!(m[c] = (m[c] || 0) - 1) && m[c] < 0) return false; else if (m[c] < 0) return false; return true; }; for (let i = 0; i < s.length; i++) for (let j = i + 1; j <= s.length; j++) if (ok(s.slice(i, j)) && (!b || j - i < b.length)) b = s.slice(i, j); return b; },
      code: J`
class Solution {
    public String minWindow(String s, String t) {
        int[] need = new int[128];                         //@init
        for (char c : t.toCharArray()) need[c]++;          //@init
        int lack = t.length();          // 还差几个字符     //@init
        int start = 0, len = Integer.MAX_VALUE;
        for (int l = 0, r = 0; r < s.length(); r++) {
            if (need[s.charAt(r)]-- > 0) lack--;           //@in
            while (lack == 0) {         // 够了，开始收缩   //@full
                if (r - l + 1 < len) {                     //@best
                    start = l;                             //@best
                    len = r - l + 1;                       //@best
                }
                if (++need[s.charAt(l)] > 0) lack++;       //@out
                l++;                                       //@out
            }
        }
        return len == Integer.MAX_VALUE ? "" : s.substring(start, start + len); //@end
    }
}`,
      run(R, { s, t }) {
        const a = [...s], need = {}; let l = 0, lack = t.length, best = null;
        for (const c of t) need[c] = (need[c] || 0) + 1; const keys = [...new Set(t)].sort();
        R.draw((h) => [V.arr(a, { label: 's', w: 40, h: 46, gap: 6, hl: (i) => (h.hl && h.hl[i]) || (i >= l && i <= h.e ? (keys.includes(a[i]) ? 'vis' : 'soft') : h.fin && best && i >= best[0] && i <= best[1] ? 'ok' : ''), win: [h.e >= l ? { id: 'w', l, r: h.e, c: lack ? 'b' : 'g' } : null, h.fin && best ? { id: 'b', l: best[0], r: best[1], c: 'g', label: '最短' } : null], ptr: h.fin ? {} : { l: [Math.min(l, a.length - 1), 'b'], r: h.r } }), [V.map(keys.map((c) => [c, need[c]]), { label: 'need', kw: 36, vw: 40, hl: (c) => (h.c === c ? 'cmp' : need[c] <= 0 ? 'ok' : '') }), V.chips([{ k: 'l', t: `还差 ${lack} 个`, c: lack ? 'cmp' : 'ok' }], { id: 'lk' })], V.chips(best ? [{ k: 'b', t: s.slice(best[0], best[1] + 1), c: 'ok' }] : [], { id: 'bs', label: '目前最短', empty: '还没有', round: 8 })]);
        R.step('init', `t = ${t}。need 是每种字符还缺几个，lack 是总共还差几个。`, { e: -1, v: { l, lack } });
        for (let r = 0; r < a.length; r++) {
          const c = a[r], use = need[c] > 0; if (c in need) need[c]--; if (use) lack--;
          R.step('in', `${c} 进来，${use ? `正好需要，还差 ${lack} 个` : c in need ? '已经够了，多出来一个' : 't 里没有它，不影响'}。`, { k: use ? 'new' : 'step', e: r, r, c, hl: { [r]: 'cur' }, v: { l, r, lack } });
          while (lack === 0) {
            const len = r - l + 1, up = !best || len < best[1] - best[0] + 1; if (up) best = [l, r];
            R.step('full best', `窗口里全都有了，长度 ${len}${up ? '，**目前最短**，记下来' : '，不比之前短'}。试着从左边缩小。`, { k: up ? 'key' : 'cmp', e: r, r });
            const x = a[l]; let lose = false; if (x in need) { need[x]++; if (need[x] > 0) { lack++; lose = true; } } l++;
            R.step('out', `丢掉左边的 ${x}${lose ? `，它是必需的，**又差 1 个了**，回去继续扩右边` : '，它是多余的，仍然够用'}。`, { k: 'swap', e: r, r, c: x, hl: { [l - 1]: 'dim' }, v: { l, lack } });
          }
        }
        R.step('end', best ? `最短的一段是 **${s.slice(best[0], best[1] + 1)}**。` : '凑不齐，返回空串。', { k: best ? 'ok' : 'bad', e: -1, fin: 1, v: { l: undefined, r: undefined } });
        return best ? s.slice(best[0], best[1] + 1) : '';
      },
    }],
  });

  AF.add({
    id: 'lc239', no: 239, title: '滑动窗口最大值', slug: 'sliding-window-maximum', diff: 'hard', cat: 'lc-win', tags: ['单调队列', '滑动窗口'],
    brief: '一个固定大小的窗口从左滑到右，每停一次，报出窗口里最大的数。',
    key: '==单调队列==：新来的比队尾大，队尾就永远没机会了，直接踢掉。队头始终是当前最大。',
    idea: `
      窗口里的数，哪些还有可能成为最大值？

      如果来了一个新数 x，排在它前面、又不比它大的数，就**再也没机会了**：x 更大，而且比它们晚离开窗口。所以可以直接扔掉。

      留下来的数从大到小排队，这就是单调队列：

      1. **进**：新数从队尾进，把比它小的都踢走。
      2. **出**：队头如果已经滑出窗口，从队头出。
      3. **取**：队头就是当前窗口的最大值。

      队列里存**下标**，这样才能判断队头有没有过期。

      > 单调栈找“下一个更大的数”，单调队列在它的基础上多了“过期淘汰”。
    `,
    cx: [['单调队列', 'O(n)', 'O(k)', '每个数最多进出一次'], ['大顶堆', 'O(n log n)', 'O(n)', '堆顶过期再弹出'], ['每次重新找', 'O(n·k)', 'O(1)']],
    traps: ['队列里存下标而不是数值，否则没法判断是否过期。', '前 k - 1 步窗口还没满，不能输出。'],
    qa: [['为什么可以踢掉队尾更小的数？', '新数比它大，又比它晚离开窗口。只要它还在，新数也在，最大值就不可能是它。'], ['为什么是 O(n)？', '每个下标进队一次、出队最多一次。']],
    rel: ['lc739', 'lc3', 'queue'],
    demos: [{
      name: '单调队列', inputs: [{ key: 'nums', type: 'ints', def: [3, 5, 2, 4, 1, 6, 7, 3, 2], min: 1, max: 12, lo: 1, hi: 20 }, { key: 'k', type: 'int', def: 3, min: 1, max: 8 }], check: (v) => (v.k > v.nums.length ? 'k 不能超过数组长度' : ''), gen: () => ({ nums: U.ints(10, 1, 12), k: U.rnd(2, 4) }), presets: [['一直变小', { nums: [9, 8, 7, 6, 5, 4], k: 3 }]],
      ref: ({ nums, k }) => U.range(nums.length - k + 1, (i) => Math.max(...nums.slice(i, i + k))),
      code: J`
class Solution {
    public int[] maxSlidingWindow(int[] nums, int k) {
        int n = nums.length;
        int[] res = new int[n - k + 1];
        Deque<Integer> q = new ArrayDeque<>(); // 存下标，数值从大到小 //@init
        for (int i = 0; i < n; i++) {
            if (!q.isEmpty() && q.peekFirst() <= i - k)
                q.pollFirst();                         // 队头过期 //@old
            while (!q.isEmpty() && nums[q.peekLast()] <= nums[i])
                q.pollLast();                          // 没机会了 //@kick
            q.offerLast(i);                            //@push
            if (i >= k - 1) res[i - k + 1] = nums[q.peekFirst()]; //@out
        }
        return res;                                    //@end
    }
}`,
      run(R, { nums, k }) {
        const n = nums.length, q = [], res = [];
        R.draw((h) => [V.bars(nums, { H: 120, w: 38, hl: (i) => (h.hl && h.hl[i]) || (q.includes(i) ? (i === q[0] ? 'ok' : 'p') : ''), win: h.i != null ? { l: Math.max(0, h.i - k + 1), r: h.i, c: 'b' } : null, ptr: h.i != null ? { i: h.i } : {} }), V.queue(q.map((i) => ({ k: 'q' + i, t: nums[i], sub: null, c: i === q[0] ? 'ok' : 'p', fk: h.f === i ? 'b:' + i : null, ex: 'up' })), { label: '单调队列', cap: Math.max(4, k + 1), head: '最大', tail: '最小' }), V.chips(res.map((x, i) => ({ t: x, k: i })), { id: 'rs', label: '每次的最大值', c: 'ok' })]);
        R.step('init', `窗口大小 ${k}。队列里的数从大到小排，绿色的队头就是最大值。`, { v: { k } });
        for (let i = 0; i < n; i++) {
          if (q.length && q[0] <= i - k) { const o = q.shift(); R.step('old', `窗口右移，队头 ${nums[o]}（下标 ${o}）**滑出窗口**，从队头离开。`, { k: 'swap', i, hl: { [o]: 'dim' }, v: { i } }); }
          while (q.length && nums[q[q.length - 1]] <= nums[i]) { const o = q.pop(); R.step('kick', `${nums[i]} 来了，队尾的 ${nums[o]} 不比它大，又比它先走，**再也没机会，踢掉**。`, { k: 'bad', i, hl: { [i]: 'cur', [o]: 'cmp' }, v: { i } }); }
          q.push(i); R.step('push', `${nums[i]} 从队尾进来。`, { k: 'new', i, f: i, hl: { [i]: 'cur' }, v: { i } });
          if (i >= k - 1) { res.push(nums[q[0]]); R.step('out', `窗口满了，最大值就是队头 **${nums[q[0]]}**。`, { k: 'key', i }); }
        }
        R.step('end', `答案是 [${res.join(', ')}]。每个数只进出队列一次。`, { k: 'ok', v: { i: undefined } });
        return res;
      },
    }],
  });
})();

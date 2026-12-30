/* 力扣：贪心 */
(function () {
  'use strict';
  const AF = window.AF, { V, S, U } = AF, J = String.raw;

  AF.add({
    id: 'lc121', no: 121, title: '买卖股票的最佳时机', short: '买卖股票', slug: 'best-time-to-buy-and-sell-stock', diff: 'easy', cat: 'lc-greedy', tags: ['贪心', '动态规划'],
    brief: '给出每天的股价，只能买一次、卖一次，而且要先买后卖。最多能赚多少？',
    key: '一边走一边记住==到目前为止的最低价==。假设今天卖出，能赚多少？取最大。',
    idea: `
      如果决定在今天卖出，那最好是在**今天之前的最低点**买入。

      所以从左往右走一遍，只记两个数：

      - \`low\`：到目前为止见过的最低价。
      - \`best\`：到目前为止最多能赚多少。

      每一天先算“今天卖能赚多少”，再更新最低价。一次遍历就够了，不用枚举所有买卖组合。
    `,
    cx: [['一次遍历', 'O(n)', 'O(1)'], ['枚举买卖日', 'O(n²)', 'O(1)']],
    traps: ['最高价减最低价是错的，最低价可能出现在最高价后面。', '一路下跌时答案是 0，表示不买。'],
    qa: [['可以买卖任意多次（LC 122）怎么办？', '贪心：只要明天比今天高，就赚这一天的差价。把所有上涨的差值加起来。'], ['这题和“最大子数组和”有什么关系？', '把每天的涨跌当成一个数组，最多赚多少就是它的最大子数组和。']],
    rel: ['greedy', 'lc53', 'dp'],
    demos: [{
      name: '记住最低点', inputs: [{ key: 'prices', type: 'ints', label: '股价', def: [7, 3, 5, 2, 6, 4, 8, 5], min: 1, max: 10, lo: 0, hi: 60 }], gen: () => ({ prices: U.ints(8, 1, 20) }), presets: [['一路下跌', { prices: [9, 7, 6, 4, 3, 1] }], ['最低点在最后', { prices: [4, 9, 6, 7, 2, 1] }]],
      ref: ({ prices: p }) => { let b = 0; for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) b = Math.max(b, p[j] - p[i]); return b; },
      code: J`
class Solution {
    public int maxProfit(int[] prices) {
        int low = Integer.MAX_VALUE, best = 0;       //@init
        for (int p : prices) {                       //@day
            best = Math.max(best, p - low);          //@sell
            low = Math.min(low, p);                  //@low
        }
        return best;                                 //@end
    }
}`,
      run(R, { prices: p }) {
        const n = p.length, P = 62, mx = Math.max(...p, 1), mn = Math.min(...p), H = 170, Y = (x) => -((x - mn) / Math.max(1, mx - mn)) * H; let low = null, best = 0, bd = null, i = -1;
        R.draw((h) => {
          const o = []; for (let k = 1; k < n; k++) o.push(S.link('ln' + k, (k - 1) * P, Y(p[k - 1]), k * P, Y(p[k]), { c: k <= i ? 'vis' : 'faint', p1: 9, p2: 9 }));
          p.forEach((x, k) => { o.push(S.cell('d' + k, k * P, Y(x), '', { w: 17, h: 17, round: 'ci', c: h.end && bd && (k === bd[0] || k === bd[1]) ? 'ok hot' : k === i ? 'cur' : k === low ? 'ok' : k < i ? 'vis' : '' })); const up = !(k > 0 && k < n - 1 && p[k - 1] > x && p[k + 1] > x); o.push(S.text('t' + k, k * P, Y(x) + (up ? -20 : 22), x, { fs: 15, c: k === i ? 'big red' : k === low ? 'big grn' : 'label' })); o.push(S.text('x' + k, k * P, 48, '第' + k + '天', { fs: 12, c: 'idx' })); });
          if (low != null && i > low && !h.end) o.push(S.link('lo', low * P, Y(p[low]), i * P + 14, Y(p[low]), { c: 'guide', p1: 10, z: 0 }));
          if (h.gain != null) o.push(S.link('ga', i * P, Y(p[low]), i * P, Y(p[i]), { c: h.gain > 0 ? 'ok' : 'dim', arrow: 1, p2: 11, label: (h.gain > 0 ? '+' : '') + h.gain, z: 4 }));
          if (h.end && bd) { o.push(S.link('lo', bd[0] * P, Y(p[bd[0]]), bd[1] * P, Y(p[bd[0]]), { c: 'guide', p1: 10, z: 0 })); o.push(S.link('ga', bd[1] * P, Y(p[bd[0]]), bd[1] * P, Y(p[bd[1]]), { c: 'ok', arrow: 1, p2: 11, label: '+' + best, z: 4 })); }
          return [AF.block(o, { ext: [-30, -H - 34, (n - 1) * P + 34, 58] }), V.chips([{ k: 'l', t: low == null ? '最低价 ?' : `最低价 ${p[low]}`, c: 'ok' }, { k: 'b', t: `最多赚 ${best}`, c: best ? 'cmp' : '' }], { id: 'c' })];
        });
        R.step('init', '从左往右走，记住见过的最低价。', { v: { best } });
        for (i = 0; i < n; i++) {
          if (low == null) { low = 0; R.step('day low', `第 0 天，股价 ${p[0]}，它就是目前的最低价。`, { k: 'new', v: { p: p[0], low: p[0], best } }); continue; }
          const g = p[i] - p[low], up = g > best; if (up) { best = g; bd = [low, i]; } R.step('sell', g > 0 ? `假设今天卖：${p[i]} − ${p[low]} = **${g}**${up ? '，目前最多' : `，没有超过 ${best}`}。` : `今天 ${p[i]}，不比最低价 ${p[low]} 高，卖了不赚。`, { k: up ? 'key' : 'cmp', gain: g, v: { p: p[i], best } });
          if (p[i] < p[low]) { low = i; R.step('low', `${p[i]} 更低，**更新最低价**。之后都按这个买入价来算。`, { k: 'new', v: { low: p[i] } }); }
        }
        i = n; R.step('end', best ? `在 ${p[bd[0]]} 买入，在 ${p[bd[1]]} 卖出，最多赚 **${best}**。` : '一直没有赚钱的机会，返回 0。', { k: 'ok', end: 1, v: { p: undefined } });
        return best;
      },
    }],
  });

  /* 荷叶池塘：每片荷叶上写着最多能跳几格 */
  const pond = (a, o) => {
    const P = Math.min(76, 620 / a.length), n = a.length, s = [], y = 0, rx = P * 0.42;
    s.push(S.path('wt', `M${-P * 0.75} 14L${(n - 1) * P + P * 0.75} 14L${(n - 1) * P + P * 0.75} 46L${-P * 0.75} 46Z`, { c: 'water', z: 0 }));
    a.forEach((v, i) => { s.push(S.cell('pd' + i, i * P, y + 8, v, { w: rx * 2, h: 30, round: 'ci', c: o.hl(i), fs: 16 })); s.push(S.text('px' + i, i * P, 60, i, { fs: 12, c: 'idx' })); });
    (o.box || []).forEach((b) => b && b.r >= b.l && s.push(S.box('bx' + b.id, ((b.l + b.r) / 2) * P, 8, (b.r - b.l) * P + rx * 2 + 12, 46, { c: 'win ' + b.c, label: b.label, below: b.below })));
    if (o.flag != null) s.push(S.icon('fg', 'flag', o.flag * P + 10, -62, { s: 0.8, arc: 0 }));
    if (o.arrow) s.push(S.link('jp', o.arrow[0] * P, -26, o.arrow[1] * P, -26, { c: 'guide', arrow: 1, bend: -46, p1: 6, p2: 6 }));
    s.push(S.icon('fr', 'frog', o.frog * P, -20, { arc: 34, s: 0.92, z: 4 }));
    return AF.block(s, { ext: [-P * 0.8, -104, (n - 1) * P + P * 0.8, 84] });
  };

  AF.add({
    id: 'lc55', no: 55, title: '跳跃游戏', slug: 'jump-game', diff: 'mid', cat: 'lc-greedy', tags: ['贪心'],
    brief: '每个格子写着从这里最多能往前跳几格。从第一格出发，能不能到达最后一格？',
    key: '不关心怎么跳，只维护==目前最远能到哪里==。走到的每一格都在范围内，就继续刷新。',
    idea: `
      如果能到第 i 格，那第 i 格之前的都能到（少跳一点就行）。所以“能到的地方”总是**从 0 开始连续的一段**，只要记住它的右端点 \`far\`。

      从左往右看每一格：

      - 这一格在 far 以内，说明能站上来，用它刷新：\`far = max(far, i + nums[i])\`。
      - 这一格已经超过 far，说明到不了，后面的也都到不了，返回 false。
    `,
    cx: [['贪心', 'O(n)', 'O(1)']],
    traps: ['先判断 i 能不能到，再用它刷新 far。顺序反了会把到不了的格子也算进去。'],
    qa: [['为什么不用动态规划？', '可以用，dp[i] 表示能不能到 i，但要 O(n²)。能到的范围是连续的一段，所以记右端点就够了。'], ['格子里的 0 一定会卡住吗？', '不一定，只要能从前面跳过它。只有所有路都停在 0 上时才会卡住。']],
    rel: ['greedy', 'lc45', 'lc763'],
    demos: [{
      name: '青蛙过河', inputs: [{ key: 'nums', type: 'ints', label: 'nums', def: [2, 3, 1, 1, 0, 1], min: 1, max: 10, lo: 0, hi: 9 }], gen: () => ({ nums: U.ints(7, 0, 3).map((x, i) => (i ? x : Math.max(1, x))) }), presets: [['卡在 0 上', { nums: [3, 2, 1, 0, 4] }], ['一步到位', { nums: [5, 0, 0, 0, 0, 0] }]],
      ref: ({ nums: a }) => { const ok = a.map((_, i) => !i); a.forEach((x, i) => { if (ok[i]) for (let k = 1; k <= x; k++) if (i + k < a.length) ok[i + k] = true; }); return ok[a.length - 1]; },
      code: J`
class Solution {
    public boolean canJump(int[] nums) {
        int far = 0;                                 // 目前最远能到   //@init
        for (int i = 0; i < nums.length; i++) {
            if (i > far) return false;               // 这格到不了     //@stuck
            far = Math.max(far, i + nums[i]);                          //@far
            if (far >= nums.length - 1) return true;                   //@ok
        }
        return true;
    }
}`,
      run(R, { nums: a }) {
        const n = a.length; let far = 0, i = 0;
        R.draw((h) => [pond(a, { frog: h.frog ?? i, flag: Math.min(far, n - 1), hl: (k) => (h.bad === k ? 'bad' : k === i && !h.end ? 'cur' : k <= far ? 'ok' : 'soft'), arrow: h.ar, box: [{ id: 'r', l: 0, r: Math.min(far, n - 1), c: 'g' }] }), V.chips([{ k: 'f', t: `绿框：能到的范围，最远到 ${Math.min(far, n - 1)}`, c: 'ok' }], { id: 'c' })]);
        R.step('init', '荷叶上的数字是最多能跳几格。小旗插在目前最远能到的地方。', { v: { i: 0, far } });
        for (; i < n; i++) {
          if (i > far) { const at = i; i = far; R.step('stuck', `第 ${at} 片在小旗外面，**到不了**，返回 false。`, { k: 'bad', bad: at, v: { i: at } }); return false; }
          const t = i + a[i], up = t > far; if (up) far = t;
          R.step('far', `站在第 ${i} 片，最远能跳到 ${i} + ${a[i]} = ${t}${up ? `，小旗**往前移到 ${Math.min(far, n - 1)}**` : `，没有超过小旗`}。`, { k: up ? 'key' : 'step', ar: a[i] ? [i, Math.min(t, n - 1)] : null, v: { i, far } });
          if (far >= n - 1) { R.step('ok', `小旗已经到了终点，**能到**，返回 true。`, { k: 'ok', end: 1, frog: n - 1 }); return true; }
        }
        return true;
      },
    }],
  });

  AF.add({
    id: 'lc45', no: 45, title: '跳跃游戏 II', slug: 'jump-game-ii', diff: 'mid', cat: 'lc-greedy', tags: ['贪心', 'BFS'],
    brief: '规则和跳跃游戏一样，保证能到终点。最少跳几次？',
    key: '像 BFS 一样==一段一段往外扩==：这一跳能落在一段范围里，走完这段，下一跳的范围也就知道了。',
    idea: `
      第 1 跳能落在一段范围，第 2 跳能落在下一段范围……这就是 BFS 的一层一层，只是每层都是连续的一段。

      用两个数：

      - \`end\`：当前这一跳能到的最右边。
      - \`far\`：从这一段里任意一格再跳一次，能到的最右边。

      从左往右扫，不停更新 far。走到 end，说明这一段看完了，**必须再跳一次**：次数加 1，\`end = far\`。

      真正的落脚点是这一段里“下一跳能跳最远”的那一格。
    `,
    cx: [['贪心', 'O(n)', 'O(1)']],
    traps: ['循环到 `n - 2` 就停。如果走到最后一格，而它正好等于 end，会多算一次。'],
    qa: [['为什么选“下一跳能到最远”的格子是最优的？', '落在同一段里，花的次数一样，谁能让下一段更远，谁就不会更差。'], ['和跳跃游戏 I 的区别是什么？', 'I 只问能不能到，记一个最远就行。II 要数次数，还要记住当前这一跳的边界。']],
    rel: ['lc55', 'greedy', 'bfs'],
    demos: [{
      name: '一段一段扩', inputs: [{ key: 'nums', type: 'ints', label: 'nums', def: [2, 3, 1, 1, 4, 1, 1, 2, 1], min: 1, max: 10, lo: 0, hi: 9 }], check: ({ nums: a }) => { let f = 0; for (let i = 0; i < a.length; i++) { if (i > f) return '要保证能跳到最后一格'; f = Math.max(f, i + a[i]); } return ''; }, gen: () => ({ nums: U.ints(8, 1, 4) }), presets: [['诱饵很多', { nums: [4, 1, 1, 3, 1, 1, 1, 1] }]],
      ref: ({ nums: a }) => { const d = a.map((_, i) => (i ? Infinity : 0)); a.forEach((x, i) => { for (let k = 1; k <= x; k++) if (i + k < a.length) d[i + k] = Math.min(d[i + k], d[i] + 1); }); return d[a.length - 1]; },
      code: J`
class Solution {
    public int jump(int[] nums) {
        int steps = 0, end = 0, far = 0;                 //@init
        for (int i = 0; i < nums.length - 1; i++) {      // 不含最后一格
            far = Math.max(far, i + nums[i]);            //@far
            if (i == end) {              // 这一段看完了   //@jump
                steps++;                                 //@jump
                end = far;                               //@jump
            }
        }
        return steps;                                    //@end
    }
}`,
      run(R, { nums: a }) {
        const n = a.length; let steps = 0, end = 0, far = 0, st = 0, i = 0, frog = 0, best = 0; const way = [0];
        R.draw((h) => [pond(a, { frog, flag: Math.min(far, n - 1), hl: (k) => (h.end ? (way.includes(k) ? 'ok' : 'soft') : k === i && !h.jump ? 'cur' : k === best && k >= st && k <= end && k <= i ? 'cmp' : k < st ? 'dim' : k <= end ? 'vis' : ''), arrow: h.ar, box: h.end ? [] : [{ id: 'a', l: st, r: Math.min(end, n - 1), c: 'b' }] }), V.chips([{ k: 's', t: steps ? `蓝框：第 ${steps} 跳能到的地方` : '蓝框：起点', c: 'vis' }, { k: 'f', t: `小旗：下一跳最远到 ${Math.min(far, n - 1)}`, c: 'ok' }], { id: 'c' })]);
        R.step('init', '小旗是“下一跳最远能到哪里”，蓝框是“这一跳能落在哪一段”。', { v: { steps, end, far } });
        for (i = 0; i < n - 1; i++) {
          const t = i + a[i], up = t > far; if (up) { far = t; best = i; } R.step('far', `看第 ${i} 片：从这里能到 ${t}${up ? `，刷新最远` : `，不比 ${far} 远`}。`, { k: up ? 'key' : 'step', ar: [i, Math.min(t, n - 1)], v: { i, far } });
          if (i === end) { if (best !== frog) { frog = best; way.push(best); } steps++; st = i + 1; end = far; R.step('jump', `这一段看完了，必须再跳一次。${best ? `青蛙先落在能跳最远的第 ${best} 片，` : ''}**第 ${steps} 跳**能到 [${st}, ${Math.min(end, n - 1)}]。`, { k: 'new', jump: 1, v: { steps, end } }); }
        }
        if (n > 1) { frog = n - 1; way.push(n - 1); } R.step('end', n > 1 ? `终点已经在范围里。路线是 ${way.join(' → ')}，最少跳 **${steps}** 次。` : '本来就在终点，不用跳。', { k: 'ok', end: 1, v: { i: undefined } });
        return steps;
      },
    }],
  });

  AF.add({
    id: 'lc763', no: 763, title: '划分字母区间', slug: 'partition-labels', diff: 'mid', cat: 'lc-greedy', tags: ['贪心', '双指针'],
    brief: '把字符串切成尽可能多的段，要求同一个字母只出现在一段里。返回每段的长度。',
    key: '==每个字母都要带上自己最后一次出现的位置==。右边界被不断推远，走到边界就切一刀。',
    idea: `
      选了一个字母 a，这一段就必须包含所有的 a，也就是至少要延伸到 **a 最后一次出现**的地方。途中碰到别的字母，又会把边界推得更远。

      1. 先扫一遍，记下每个字母最后出现的下标。
      2. 再扫一遍，\`end = max(end, 当前字母的最后位置)\`。
      3. 走到 i == end，说明这一段里的字母后面都不会再出现，切一刀。

      能切就切，段数自然最多。
    `,
    cx: [['两次遍历', 'O(n)', 'O(26)']],
    traps: ['切完之后，start 要更新成 i + 1。', '长度是 end − start + 1。'],
    qa: [['为什么能切就切是最优的？', '在最早能切的地方切，不影响后面的切法，段数只会更多不会更少。'], ['它和“合并区间”有什么关系？', '每个字母从第一次到最后一次出现是一个区间，把重叠的区间合并，得到的就是答案。']],
    rel: ['greedy', 'lc56', 'lc55'],
    demos: [{
      name: '边界被推远', inputs: [{ key: 's', type: 'str', label: 's', def: 'abaccdefde', min: 1, max: 14, re: /^[a-z]+$/, reMsg: '只能用小写字母' }], gen: () => ({ s: U.str(4, 'abc') + U.str(4, 'cde') + U.str(3, 'fgh') }), presets: [['只有一段', { s: 'abcdeab' }], ['每个字母一段', { s: 'abcdef' }]],
      ref: ({ s }) => { const o = []; let a = 0; for (let i = 0; i < s.length; i++) if (![...s.slice(a, i + 1)].some((c) => s.indexOf(c, i + 1) >= 0)) { o.push(i - a + 1); a = i + 1; } return o; },
      code: J`
class Solution {
    public List<Integer> partitionLabels(String s) {
        int[] last = new int[26];                    // 每个字母最后出现在哪
        for (int i = 0; i < s.length(); i++) last[s.charAt(i) - 'a'] = i;  //@last
        List<Integer> res = new ArrayList<>();
        int start = 0, end = 0;                                            //@init
        for (int i = 0; i < s.length(); i++) {
            end = Math.max(end, last[s.charAt(i) - 'a']);                  //@extend
            if (i == end) {                          // 这一段到头了        //@cut
                res.add(end - start + 1);                                  //@cut
                start = i + 1;                                             //@cut
            }
        }
        return res;                                                        //@end
    }
}`,
      run(R, { s }) {
        const n = s.length, last = {}, res = [], C = ['ok', 'vis', 'p', 'o', 'cmp'], seg = Array(n).fill(-1), W = 40, G = 8; let i = -1, st = 0, end = 0, ph = 0; [...s].forEach((c, k) => (last[c] = k));
        R.draw((h) => { const b = V.arr([...s], { w: W, h: W, gap: G, hl: (k) => (seg[k] >= 0 ? C[seg[k] % 5] : k === i ? 'cur' : ph && k >= st && k <= end ? 'cmp' : ''), win: ph && !h.end && st < n && st <= end ? { l: st, r: end, label: `至少到 ${end}` } : null, ptr: ph && i < n && !h.end ? { i: { i } } : {}, b: { ext: [-W / 2, -76, (n - 1) * (W + G) + W / 2, 60] } }); if (h.far != null && h.far > i) b.shapes.push(S.link('la', i * (W + G), -W / 2, h.far * (W + G), -W / 2, { c: 'cur', arrow: 1, bend: -Math.min(70, 26 + (h.far - i) * 7), p1: 5, p2: 5, z: 4 })); return [V.map(Object.entries(last), { label: '最后出现', hl: (c) => (i >= 0 && s[i] === c ? 'cur' : ''), kw: 32, vw: 34, per: 7 }), b, V.chips(res.map((x, k) => ({ k, t: x, c: C[k % 5] })), { id: 'rs', label: '每段长度' })]; });
        R.step('last', '先扫一遍，记下每个字母最后出现在哪里。', { v: {} }); ph = 1; end = 0; R.step('init', '再从左往右扫，框住当前这一段。', { v: { start: 0, end: 0 } });
        for (i = 0; i < n; i++) {
          const l = last[s[i]], up = l > end; if (up) end = l; R.step('extend', up ? `${s[i]} 最后出现在 ${l}，这一段**至少要到 ${l}**。` : l === i ? `${s[i]} 后面不会再出现了。` : `${s[i]} 最后出现在 ${l}，已经在框里。`, { k: up ? 'key' : 'step', far: l, v: { i, end } });
          if (i === end) { const len = end - st + 1; for (let k = st; k <= end; k++) seg[k] = res.length; res.push(len); st = i + 1; const o = end; R.step('cut', `走到了边界 ${o}，里面的字母后面都没有了，**切一刀**，长度 ${len}。`, { k: 'new', v: { start: st } }); if (st < n) end = st; }
        }
        i = n; R.step('end', `一共切成 ${res.length} 段：${res.join('、')}。`, { k: 'ok', end: 1, v: { i: undefined, start: undefined, end: undefined } });
        return res;
      },
    }],
  });
})();

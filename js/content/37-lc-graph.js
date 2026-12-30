/* 力扣：图论 */
(function () {
  'use strict';
  const AF = window.AF, { V, S, U } = AF, J = String.raw, D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  AF.add({
    id: 'lc200', no: 200, title: '岛屿数量', slug: 'number-of-islands', diff: 'mid', cat: 'lc-graph', tags: ['DFS', 'BFS', '网格'],
    brief: '地图上 1 是陆地，0 是水。上下左右相连的陆地算一个岛，数一数有几个岛。',
    key: '==看到一块陆地就计数，然后把整座岛都沉掉==，这样不会重复数。',
    idea: `
      从左上到右下扫一遍。碰到一块陆地，就发现了一座新岛，数量加 1。

      问题是同一座岛有很多格，后面还会碰到。所以发现之后，立刻用 DFS 把和它相连的陆地**全部变成水**，之后就不会再数到。

      网格就是一张图：每个格子是点，上下左右是边。DFS 模板固定三句：

      1. 越界或者是水，返回。
      2. 标记（沉掉）。
      3. 往四个方向递归。
    `,
    cx: [['DFS', 'O(m·n)', 'O(m·n)', '最坏整张图都是陆地，递归很深'], ['BFS', 'O(m·n)', 'O(min(m, n))'], ['并查集', 'O(m·n)', 'O(m·n)']],
    traps: ['先判断越界再访问数组。', '一定要先标记再递归，否则两个相邻的格子会互相来回跳，无限递归。', '不允许改原数组时，用一个 `visited` 数组。'],
    qa: [['DFS 和 BFS 在这题有什么区别？', '结果一样。DFS 代码短，但大网格可能栈溢出；BFS 用队列，不会溢出。'], ['怎么求最大的岛的面积？', 'DFS 返回这座岛的格子数：`1 + 四个方向之和`，取最大值（LC 695）。']],
    rel: ['dfs', 'unionfind', 'lc994', 'lc79'],
    demos: [{
      name: '发现一座，沉掉一座', inputs: [{ key: 'grid', type: 'strs', label: '地图', def: ['11010', '11000', '00110', '00011'], min: 1, max: 6, check: (g) => (g.every((r) => /^[01]{1,8}$/.test(r) && r.length === g[0].length) ? '' : '每行用 0 和 1 组成，长度相同，最多 8 列') }], gen: () => ({ grid: U.range(U.rnd(3, 5), () => 0).map((_, i, a) => null).map(() => U.range(5, () => (Math.random() < 0.48 ? 1 : 0)).join('')) }), presets: [['一圈', { grid: ['1111', '1001', '1111'] }], ['棋盘', { grid: ['1010', '0101', '1010'] }]],
      ref: ({ grid }) => { const g = grid.map((r) => [...r]), R = g.length, C = g[0].length, p = U.range(R * C), f = (x) => (p[x] === x ? x : (p[x] = f(p[x]))); g.forEach((r, i) => r.forEach((v, j) => { if (v === '1') { if (i && g[i - 1][j] === '1') p[f(i * C + j)] = f((i - 1) * C + j); if (j && g[i][j - 1] === '1') p[f(i * C + j)] = f(i * C + j - 1); } })); const s = new Set(); g.forEach((r, i) => r.forEach((v, j) => v === '1' && s.add(f(i * C + j)))); return s.size; },
      code: J`
class Solution {
    public int numIslands(char[][] grid) {
        int count = 0;                                     //@init
        for (int r = 0; r < grid.length; r++)
            for (int c = 0; c < grid[0].length; c++)
                if (grid[r][c] == '1') {                   //@found
                    count++;                               //@found
                    sink(grid, r, c);
                }
        return count;                                      //@end
    }

    private void sink(char[][] g, int r, int c) {
        if (r < 0 || r >= g.length || c < 0 || c >= g[0].length) return;
        if (g[r][c] != '1') return;
        g[r][c] = '0';                    // 沉掉          //@sink
        sink(g, r + 1, c);                                 //@go
        sink(g, r - 1, c);                                 //@go
        sink(g, r, c + 1);                                 //@go
        sink(g, r, c - 1);                                 //@go
    }
}`,
      run(R, { grid }) {
        const g = grid.map((r) => [...r]), id = g.map((r) => r.map(() => 0)); let cnt = 0; const st = [];
        R.draw((h) => [V.grid(g, { w: 54, gap: 4, round: 9, fmt: (v, r, c) => (id[r][c] ? id[r][c] : ''), hl: (r, c, v) => (h.at && h.at[0] === r && h.at[1] === c ? 'land cur' : v === '1' ? 'land' : id[r][c] ? 'sunk' : 'sea'), cell: (r, c, v) => ({ icon: v === '1' && !(h.at && h.at[0] === r && h.at[1] === c && h.num) ? 'palm' : id[r][c] ? null : 'wave' }), arrows: h.from ? [{ f: h.from, t: h.at, c: 'cur' }] : [] }), V.chips([{ k: 'c', t: `发现 ${cnt} 座岛`, c: cnt ? 'ok' : '' }, { k: 'd', t: `递归深度 ${st.length}` }], { id: 'ct' })]);
        R.step('init', '绿色是陆地，蓝色是水。从左上角开始一格格扫。', { v: { count: cnt } });
        const go = (r, c, from) => {
          if (r < 0 || c < 0 || r >= g.length || c >= g[0].length || g[r][c] !== '1') return;
          g[r][c] = '0'; id[r][c] = cnt; st.push(1);
          R.step(from ? 'go sink' : 'sink', from ? `走到相邻的陆地 (${r}, ${c})，沉掉。` : `从 (${r}, ${c}) 开始，把整座岛沉掉。`, { k: 'step', at: [r, c], from, v: { r, c } });
          for (const [a, b] of D4) go(r + a, c + b, [r, c]); st.pop();
        };
        for (let r = 0; r < g.length; r++) for (let c = 0; c < g[0].length; c++) if (g[r][c] === '1') { cnt++; R.step('found', `扫到 (${r}, ${c}) 是陆地，**发现第 ${cnt} 座岛**。`, { k: 'key', at: [r, c], v: { count: cnt, r, c } }); go(r, c, null); R.step(null, `第 ${cnt} 座岛全部沉没，继续往后扫。`, {}); }
        R.step('end', `扫完了，一共 **${cnt}** 座岛。`, { k: 'ok', v: { r: undefined, c: undefined } });
        return cnt;
      },
    }],
  });

  AF.add({
    id: 'lc994', no: 994, title: '腐烂的橘子', slug: 'rotting-oranges', diff: 'mid', cat: 'lc-graph', tags: ['BFS', '多源最短路', '网格'],
    brief: '烂橘子每分钟会把上下左右的新鲜橘子传染成烂的。问几分钟后全部烂掉，永远烂不完就返回 -1。',
    key: '==多源 BFS==：所有烂橘子一开始就一起进队，一层就是一分钟。',
    idea: `
      “每分钟往外传一圈”，就是 BFS 的一层。

      特别的是一开始可能有好几个烂橘子，它们**同时**开始传染。所以把它们全部放进初始队列，当作第 0 层，然后正常做 BFS。

      1. 数一数新鲜橘子有多少，把所有烂橘子入队。
      2. 每一轮处理队列里现有的全部橘子，传染邻居，新烂的入队，新鲜数减 1。
      3. 一轮结束，分钟数加 1。
      4. 新鲜数变成 0 就结束；队列空了还有新鲜的，说明传不到，返回 -1。

      > 多源 BFS 可以想象成多了一个“超级起点”，它到每个源头的距离都是 0。
    `,
    cx: [['多源 BFS', 'O(m·n)', 'O(m·n)']],
    traps: ['循环条件带上 `fresh > 0`，否则最后会多算一分钟。', '一开始就没有新鲜橘子，答案是 0 而不是 -1。'],
    qa: [['为什么不能对每个烂橘子分别做 BFS？', '可以但慢，要对每个格子取到各源头的最小值，O(源头数 × 格子数)。一起入队只需要一遍。'], ['类似的多源 BFS 题还有哪些？', '01 矩阵（LC 542）、地图分析（LC 1162）、墙与门（LC 286）。']],
    rel: ['bfs', 'lc200', 'lc102'],
    demos: [{
      name: '一分钟传一圈', inputs: [{ key: 'grid', type: 'json', label: '果箱', def: [[2, 1, 1, 0, 1], [1, 1, 0, 1, 1], [0, 1, 1, 1, 2], [1, 1, 1, 0, 1]], min: 1, max: 6, check: (g) => (Array.isArray(g) && g.length <= 6 && g.every((r) => Array.isArray(r) && r.length && r.length === g[0].length && r.length <= 8 && r.every((x) => [0, 1, 2].includes(x))) ? '' : '0 是空格，1 是新鲜，2 是腐烂；每行一样长') }], gen: () => { const g = U.range(4, () => U.range(5, () => (Math.random() < 0.75 ? 1 : 0))); g[U.rnd(0, 3)][U.rnd(0, 4)] = 2; if (Math.random() < 0.5) g[U.rnd(0, 3)][U.rnd(0, 4)] = 2; return { grid: g }; }, presets: [['烂不完', { grid: [[2, 1, 1], [0, 1, 1], [1, 0, 1]] }], ['没有新鲜的', { grid: [[0, 2]] }]],
      ref: ({ grid }) => { const g = grid.map((r) => r.slice()); let t = 0; for (;;) { const add = []; g.forEach((r, i) => r.forEach((x, j) => { if (x === 1 && D4.some(([a, b]) => g[i + a] && g[i + a][j + b] === 2)) add.push([i, j]); })); if (!add.length) break; add.forEach(([i, j]) => (g[i][j] = 2)); t++; } return g.flat().includes(1) ? -1 : t; },
      code: J`
class Solution {
    public int orangesRotting(int[][] grid) {
        int m = grid.length, n = grid[0].length, fresh = 0, minutes = 0;
        Queue<int[]> q = new ArrayDeque<>();
        for (int r = 0; r < m; r++)
            for (int c = 0; c < n; c++) {
                if (grid[r][c] == 2) q.offer(new int[]{r, c}); //@init
                else if (grid[r][c] == 1) fresh++;             //@init
            }
        int[][] dirs = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};
        while (fresh > 0 && !q.isEmpty()) {
            for (int k = q.size(); k > 0; k--) {               //@round
                int[] p = q.poll();
                for (int[] d : dirs) {
                    int r = p[0] + d[0], c = p[1] + d[1];
                    if (r < 0 || r >= m || c < 0 || c >= n || grid[r][c] != 1)
                        continue;
                    grid[r][c] = 2;                            //@rot
                    fresh--;                                   //@rot
                    q.offer(new int[]{r, c});                  //@rot
                }
            }
            minutes++;                                         //@tick
        }
        return fresh == 0 ? minutes : -1;                      //@end
    }
}`,
      run(R, { grid: g }) {
        const t = g.map((r) => r.map((x) => (x === 2 ? 0 : null))); let q = [], fresh = 0, min = 0; g.forEach((r, i) => r.forEach((x, j) => { if (x === 2) q.push([i, j]); else if (x === 1) fresh++; }));
        R.draw((h) => [V.grid(g, { w: 58, gap: 5, round: 10, fmt: () => '', hl: (r, c, v) => (h.nw && h.nw.has(r + ',' + c) ? 'cur' : h.src && h.src.has(r + ',' + c) ? 'cmp' : v === 0 ? 'soft' : ''), cell: (r, c, v) => ({ icon: v === 1 ? 'orange' : v === 2 ? 'rotten' : null }), arrows: (h.ar || []).map((a, i) => ({ k: i, f: a[0], t: a[1], c: 'cur' })) }), V.chips([{ k: 'm', t: `第 ${min} 分钟`, c: 'cmp' }, { k: 'f', t: `还剩 ${fresh} 个新鲜的`, c: fresh ? '' : 'ok' }], { id: 'ct' })]);
        R.step('init', `${q.length} 个烂橘子**同时**入队，作为第 0 层。新鲜的有 ${fresh} 个。`, { src: new Set(q.map(String)), v: { fresh, minutes: 0 } });
        while (fresh > 0 && q.length) {
          const src = new Set(q.map(String)), nw = new Set(), ar = [], nq = [];
          R.step('round', `第 ${min + 1} 分钟：这 ${q.length} 个烂橘子一起向四周传染。`, { k: 'cmp', src });
          for (const [r, c] of q) for (const [a, b] of D4) { const y = r + a, x = c + b; if (g[y] && g[y][x] === 1) { g[y][x] = 2; fresh--; nw.add(y + ',' + x); nq.push([y, x]); ar.push([[r, c], [y, x]]); } }
          q = nq; min++; R.step('rot tick', !nw.size ? '周围没有新鲜的了。' : fresh ? `又烂了 ${nw.size} 个，${nw.size > 1 ? '它们' : '它'}下一分钟继续传染。` : `又烂了 ${nw.size} 个，新鲜的一个都不剩了。`, { k: nw.size ? 'swap' : 'step', nw, src, ar, v: { fresh, minutes: min } });
        }
        R.step('end', fresh ? `队列空了，还有 ${fresh} 个新鲜的传染不到，返回 **-1**。` : `全部烂掉，用了 **${min}** 分钟。`, { k: fresh ? 'bad' : 'ok' });
        return fresh ? -1 : min;
      },
    }],
  });

  const P6 = [[0, 80], [120, 0], [120, 160], [260, 0], [260, 160], [380, 80]];
  AF.add({
    id: 'lc207', no: 207, title: '课程表', slug: 'course-schedule', diff: 'mid', cat: 'lc-graph', tags: ['拓扑排序', 'DFS', '判环'],
    brief: '有些课必须先修完另一些课。给出所有先修关系，判断能不能修完全部课程。',
    key: '问的就是==有向图里有没有环==。DFS 三色标记：再次碰到“正在走的路上”的点，就是环。',
    idea: `
      把课程看成点，“先修 b 才能修 a”画成 b → a。互相等对方就是**环**，有环就修不完。

      **DFS 三色标记**：

      - 白色（0）：还没去过。
      - 灰色（1）：在**当前这条路上**，还没走完。
      - 黑色（2）：从它出发的所有路都走完了，确认没有环。

      往下走时碰到灰色，说明绕回了自己走过的路，有环。碰到黑色，直接跳过。

      > 也可以用入度做（Kahn 算法），见“拓扑排序”那一章。两种都要会，DFS 判环更通用，入度法能顺便得到顺序。
    `,
    cx: [['DFS 三色', 'O(V + E)', 'O(V + E)'], ['拓扑排序', 'O(V + E)', 'O(V + E)']],
    traps: ['只用“访问过没有”两种状态是错的：两条路汇合到同一个点并不是环。', '看清方向：`[a, b]` 表示先修 b，边是 b → a。'],
    qa: [['为什么要区分灰色和黑色？', '灰色表示在当前路径上，再碰到就是环；黑色表示从别的路来过并且已经确认安全，再碰到只是汇合。'], ['要输出修课顺序怎么办？', '用入度法，出队顺序就是答案；或者 DFS 后序的逆序（LC 210）。']],
    rel: ['topo', 'dfs', 'lc200'],
    demos: [{
      name: '三色标记判环', inputs: [{ key: 'prerequisites', type: 'json', label: '先修关系 [a, b]：先 b 后 a', def: [[1, 0], [2, 0], [3, 1], [4, 2], [3, 2], [5, 3], [2, 4]], min: 1, max: 12, check: (v) => (Array.isArray(v) && v.every((e) => Array.isArray(e) && e.length === 2 && e.every((x) => Number.isInteger(x) && x >= 0 && x < 6) && e[0] !== e[1]) && new Set(v.map(String)).size === v.length ? '' : '写成 [[1,0],[2,1]] 的形式，课程编号 0 到 5，不能重复') }], gen: () => { const E = U.shuffle([[1, 0], [2, 0], [3, 1], [4, 2], [3, 2], [5, 3], [5, 4], [4, 1]]).slice(0, 6); if (Math.random() < 0.5) E.push(U.pick([[0, 3], [2, 5], [0, 4], [1, 5]])); return { prerequisites: E }; }, presets: [['没有环，只是汇合', { prerequisites: [[1, 0], [2, 0], [3, 1], [3, 2], [5, 3], [4, 2]] }]],
      j: { m: 'canFinish', a: [() => 6, 'prerequisites'] }, ref: ({ prerequisites: e }) => { const d = Array(6).fill(0); e.forEach(([a]) => d[a]++); const q = U.range(6).filter((x) => !d[x]); let c = 0; while (q.length) { const u = q.pop(); c++; e.forEach(([a, b]) => { if (b === u && !--d[a]) q.push(a); }); } return c === 6; },
      code: J`
class Solution {
    private List<List<Integer>> g;
    private int[] color;                       // 0 白  1 灰  2 黑

    public boolean canFinish(int n, int[][] prerequisites) {
        g = new ArrayList<>();
        color = new int[n];
        for (int i = 0; i < n; i++) g.add(new ArrayList<>());
        for (int[] p : prerequisites) g.get(p[1]).add(p[0]); //@init
        for (int i = 0; i < n; i++)
            if (color[i] == 0 && hasCycle(i)) return false;  //@start
        return true;                                         //@end
    }

    private boolean hasCycle(int u) {
        color[u] = 1;                          // 染灰       //@gray
        for (int v : g.get(u)) {
            if (color[v] == 1) return true;    // 碰到灰色   //@cycle
            if (color[v] == 0 && hasCycle(v)) return true;   //@go
        }
        color[u] = 2;                          // 染黑       //@black
        return false;                                        //@black
    }
}`,
      run(R, { prerequisites: E }) {
        const n = 6, nodes = P6.map(([x, y], i) => ({ id: i, x, y, v: i })), g = U.range(n, () => []), col = Array(n).fill(0), st = [], tr = {}; E.forEach(([a, b]) => g[b].push(a));
        R.draw((h) => [[V.graph({ dir: 1, nodes, edges: E.map(([a, b]) => ({ a: b, b: a })) }, { hl: (i) => (h.bad && h.bad.includes(i) ? 'cur' : st[st.length - 1] === i ? 'cmp' : col[i] === 1 ? 'o' : col[i] === 2 ? 'wall rbb' : ''), eh: (k) => (h.eh === k ? h.ec || 'cur' : h.badE && h.badE.includes(k) ? 'cur' : tr[k] ? 'cmp' : '') }), V.calls(st.map((x) => ({ t: 'dfs(' + x + ')', c: 'o' })), { w: 74, cap: 6, h: 24, label: '当前路径' })], V.chips([{ k: 'w', t: '白：没去过' }, { k: 'g', t: '橙：在当前路上', c: 'o' }, { k: 'b', t: '黑：确认安全', c: 'rbb' }], { id: 'lg', fs: 13, h: 28 })]);
        R.step('init', '箭头从先修课指向后修课。能不能修完，就看有没有绕成圈。', { v: {} });
        const go = (u) => {
          col[u] = 1; st.push(u); R.step('gray', `到 ${u}，标成橙色：它在当前这条路上。`, { v: { u } });
          for (const v of g[u]) {
            const k = u + '-' + v;
            if (col[v] === 1) { const cyc = st.slice(st.indexOf(v)); R.step('cycle', `${u} 的下一个是 ${v}，它**也在当前路上**！${cyc.join(' → ')} → ${v} 绕成了圈。`, { k: 'bad', eh: k, bad: cyc, badE: cyc.map((x, i) => x + '-' + (cyc[i + 1] ?? v)) }); return true; }
            if (col[v] === 2) { R.step('go', `${v} 已经是黑色，确认过没问题，跳过。`, { eh: k, ec: 'vis', v: { v } }); continue; }
            tr[k] = 1; R.step('go', `${v} 没去过，走过去。`, { eh: k, v: { v } }); if (go(v)) return true;
          }
          col[u] = 2; st.pop(); R.step('black', `从 ${u} 出发的路都走完了，没有环，**染黑**。`, { k: 'new', v: { u: st[st.length - 1], v: undefined } }); return false;
        };
        for (let i = 0; i < n; i++) if (!col[i]) { R.step('start', `从 ${i} 开始检查。`, { v: { i } }); if (go(i)) { R.step('start', '有环，这些课互相等对方，**修不完**，返回 false。', { k: 'bad', bad: st.slice(), v: { u: undefined, v: undefined } }); return false; } }
        R.step('end', '全部染黑，没有环，可以修完。', { k: 'ok', v: { u: undefined, v: undefined, i: undefined } });
        return true;
      },
    }],
  });
})();

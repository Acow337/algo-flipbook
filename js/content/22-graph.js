/* 图算法 */
(function () {
  'use strict';
  const AF = window.AF, { V, S, U } = AF, J = String.raw;
  const INF = 1000000000, show = (d) => (d >= INF ? '∞' : d);

  /* 两张固定布局的图；边可以自己改 */
  const P8 = [[0, 90], [112, 6], [112, 174], [236, 0], [224, 92], [236, 184], [352, 40], [352, 146]];
  const P6 = [[0, 86], [130, 0], [130, 172], [280, 0], [280, 172], [410, 86]];
  const pts = (P) => P.map(([x, y], i) => ({ id: i, x, y, v: i, ty: P === P8 && y > 100 ? 35 : undefined }));
  const edgesIn = (def, n, w) => ({ key: 'edges', type: 'json', label: w ? '边 [起点, 终点, 权重]' : '边', def, min: 1, max: 16, check: (v) => (Array.isArray(v) && v.every((e) => Array.isArray(e) && e.length === (w ? 3 : 2) && e.slice(0, 2).every((x) => Number.isInteger(x) && x >= 0 && x < n) && e[0] !== e[1] && (!w || (Number.isInteger(e[2]) && Math.abs(e[2]) < 100))) ? (new Set(v.map((e) => (w === 'dir' ? e.slice(0, 2) : e.slice(0, 2).sort()).join())).size === v.length ? '' : '有重复的边') : `点的编号是 0 到 ${n - 1}`) });
  const E8 = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 4], [2, 5], [3, 6], [4, 7], [5, 7], [6, 7]];
  const adjOf = (n, edges, dir) => { const g = U.range(n, () => []); edges.forEach(([a, b]) => { g[a].push(b); if (!dir) g[b].push(a); }); g.forEach((l) => l.sort((x, y) => x - y)); return g; };
  const genE8 = () => ({ edges: E8.filter(() => Math.random() > 0.15), start: U.rnd(0, 7) });
  const startIn = { key: 'start', type: 'int', label: '起点', def: 0, min: 0, max: 7 };

  /* ================= 存储 ================= */
  AF.add({
    id: 'graphrep', title: '图的两种存法', short: '图的存储', cat: 'graph', tags: ['邻接表', '邻接矩阵'],
    brief: '一张图可以存成表格（每两个点之间有没有边），也可以存成一组名单（每个点认识谁）。',
    key: '==边少用邻接表，边多或要频繁查两点关系用邻接矩阵==。力扣上绝大多数题用邻接表。',
    idea: `
      设有 V 个点、E 条边。

      - **邻接矩阵** \`boolean[V][V]\`：\`g[a][b]\` 表示有没有边。查两点关系 O(1)，但不管边多边少都要 V² 的空间，找一个点的所有邻居要扫一整行。
      - **邻接表** \`List<List<Integer>>\`：每个点存一份邻居名单。空间 O(V + E)，遍历邻居最快。

      无向图的一条边要存两次：a 的名单里有 b，b 的名单里也有 a。带权图把 \`Integer\` 换成 \`int[]{终点, 权重}\`。

      > 网格题（岛屿、迷宫）不用建图：每个格子就是点，上下左右就是邻居，这叫隐式图。
    `,
    cxh: '操作', cx: [['矩阵：空间', '-', 'O(V²)'], ['矩阵：查 a-b 有没有边', 'O(1)', '-'], ['表：空间', '-', 'O(V + E)'], ['表：遍历 a 的邻居', 'O(度数)', '-', '矩阵要 O(V)']],
    traps: ['无向图忘了加反向边，是最常见的错误。', '`new List[n]` 之后每个位置都是 null，要逐个 `new ArrayList<>()`。'],
    qa: [['1 万个点、2 万条边，用哪种？', '邻接表。矩阵要 1 亿个格子，而真正有用的只有 4 万个。'], ['Floyd 为什么用邻接矩阵？', '它要反复读写任意两点间的距离，本来就需要 V² 的表，矩阵最直接。']],
    rel: ['bfs', 'dfs', 'floyd'],
    demos: [{
      name: '边加边，两张表同时变', inputs: [edgesIn([[0, 1], [0, 2], [1, 3], [2, 3], [3, 4]], 5)], gen: () => ({ edges: U.shuffle([[0, 1], [0, 2], [1, 2], [1, 3], [2, 3], [3, 4], [2, 4]]).slice(0, 5) }),
      j: { m: 'build', a: [() => 5, 'edges'] }, ref: ({ edges }) => { const g = U.range(5, () => []); edges.forEach(([a, b]) => { g[a].push(b); g[b].push(a); }); return g; },
      code: J`
List<List<Integer>> build(int n, int[][] edges) {
    boolean[][] matrix = new boolean[n][n];       //@init
    List<List<Integer>> adj = new ArrayList<>();  //@init
    for (int i = 0; i < n; i++)
        adj.add(new ArrayList<>());               //@init
    for (int[] e : edges) {
        int a = e[0], b = e[1];                   //@edge
        matrix[a][b] = matrix[b][a] = true;       //@matrix
        adj.get(a).add(b);                        //@list
        adj.get(b).add(a);  // 无向图要加两次      //@list
    }
    return adj;                                   //@end
}`,
      run(R, { edges }) {
        const n = 5, nodes = [[0, 66], [80, 0], [80, 132], [170, 66], [258, 66]].map(([x, y], i) => ({ id: i, x, y, v: i })), M = U.range(n, () => Array(n).fill(0)), L = U.range(n, () => []), drawn = [];
        R.draw((h) => [V.graph({ nodes, edges: drawn.map(([a, b]) => ({ a, b })) }, { r: 19, hl: h.hl, eh: h.eh }), [V.grid(M, { w: 30, gap: 3, colHead: U.range(n), rowHead: U.range(n), hl: (r, c, v) => ((h.mh && h.mh.includes(r + ',' + c) ? 'cur' : v ? 'ok' : 'soft')), title: '邻接矩阵', b: { va: 'top' } }), V.hash(L.map((l, i) => l.map((x) => ({ k: i + '-' + x, t: x, c: h.lh && h.lh.includes(i + '-' + x) ? 'cur' : 'ok' }))), { w: 32, h: 27, cw: 32, len: 4, label: '邻接表', b: { va: 'top' } })]]);
        R.step('init', '5 个点，一条边都没有。左边是矩阵，右边是每个点的邻居名单。', {});
        for (const [a, b] of edges) {
          drawn.push([a, b]); R.step('edge', `加一条边 ${a} - ${b}。`, { k: 'new', hl: { [a]: 'cur', [b]: 'cur' }, eh: { [a + '-' + b]: 'cur' }, v: { a, b } });
          M[a][b] = M[b][a] = 1; R.step('matrix', `矩阵里 [${a}][${b}] 和 [${b}][${a}] 都记 1，沿对角线对称。`, { mh: [a + ',' + b, b + ',' + a], hl: { [a]: 'cur', [b]: 'cur' } });
          L[a].push(b); L[b].push(a); R.step('list', `名单里，${a} 后面加上 ${b}，${b} 后面加上 ${a}。`, { lh: [a + '-' + b, b + '-' + a], hl: { [a]: 'cur', [b]: 'cur' } });
        }
        const used = edges.length * 2;
        R.step('end', `矩阵固定用了 ${n * n} 格，其中有用的只有 ${used} 格；邻接表正好用了 ${used} 个节点。`, { k: 'ok', v: { a: undefined, b: undefined } });
        return L;
      },
    }],
  });

  /* ================= BFS ================= */
  const LC = ['ok', 'vis', 'p', 'o', 'cmp', 'soft'];
  AF.add({
    id: 'bfs', title: '广度优先搜索', short: 'BFS', cat: 'graph', tags: ['BFS', '队列', '最短路'],
    brief: '像水波一样从起点一圈圈往外扩。先到的一定是最近的，所以它能求无权图的最短路。',
    key: '==用队列，进队时就标记==。第一次到达某个点时走过的步数，就是最短距离。',
    idea: `
      1. 起点入队，标记为已访问，距离是 0。
      2. 取出队头 \`u\`，看它的每个邻居 \`v\`。
      3. \`v\` 没访问过，就标记、距离设为 \`dist[u] + 1\`、入队。
      4. 队列空了就结束。

      队列里的点始终按距离从小到大排，而且最多相差 1，所以先出队的总是更近的。

      > 看到“最少步数”“最短转换次数”“几分钟后全部感染”，先想 BFS。每条边权重都相同时，它就是最短路算法。
    `,
    cx: [['邻接表', 'O(V + E)', 'O(V)'], ['邻接矩阵', 'O(V²)', 'O(V)']],
    traps: ['必须在**入队时**标记，不能等出队时才标记，否则同一个点会被多次放进队列。', '要按层处理时，每层开始先取 `size = q.size()`。', '有多个起点时，把它们**一起**放进初始队列（多源 BFS，见 LC 994）。'],
    qa: [['BFS 为什么能保证最短？', '点按距离从小到大出队。第一次到达 v 时，是从距离最小的前驱过来的，之后任何路径都不会更短。'], ['边的权重不一样时还能用 BFS 吗？', '不能直接用。权重非负用 Dijkstra；权重只有 0 和 1 时可以用双端队列（0-1 BFS）。'], ['BFS 和 DFS 的空间哪个更大？', '看图的形状。BFS 存一整层，宽的图很占空间；DFS 存一条路径，深的图很占栈。']],
    rel: ['dfs', 'lc200', 'lc994', 'dijkstra'],
    demos: [{
      name: '一圈圈往外扩', inputs: [edgesIn(E8, 8), startIn], gen: genE8, j: { m: 'bfs', a: [(i) => adjOf(8, i.edges), 'start'] },
      ref: ({ edges, start }) => { const g = adjOf(8, edges), d = Array(8).fill(-1), q = [start]; d[start] = 0; while (q.length) { const u = q.shift(); for (const v of g[u]) if (d[v] < 0) { d[v] = d[u] + 1; q.push(v); } } return d; },
      code: J`
int[] bfs(List<List<Integer>> adj, int start) {
    int[] dist = new int[adj.size()];
    Arrays.fill(dist, -1);              // -1 表示没到过 //@init
    Queue<Integer> q = new ArrayDeque<>();
    q.offer(start);                     //@start
    dist[start] = 0;                    //@start
    while (!q.isEmpty()) {
        int u = q.poll();               //@poll
        for (int v : adj.get(u)) {
            if (dist[v] != -1) continue; //@seen
            dist[v] = dist[u] + 1;      //@push
            q.offer(v);                 //@push
        }
    }
    return dist;                        //@end
}`,
      run(R, { edges, start }) {
        const nodes = pts(P8), g = adjOf(8, edges), d = Array(8).fill(-1), q = [start], used = {}; let cur = null;
        R.draw((h) => [V.graph({ nodes, edges: edges.map(([a, b]) => ({ a, b })) }, { hl: (i) => (i === cur ? 'cur' : (h.hl && h.hl[i]) || (d[i] >= 0 ? LC[d[i] % 6] : '')), eh: (k) => { const t = k.split('-'); return (h.eh && (h.eh === k || h.eh === t[1] + '-' + t[0])) ? 'cur' : used[k] || used[t[1] + '-' + t[0]] ? 'ok' : ''; }, tag: (i) => (d[i] >= 0 ? d[i] + ' 步' : null) }), V.queue(q.map((x) => ({ k: 'n' + x, t: x, c: LC[Math.max(0, d[x]) % 6], fk: 'g:' + x })), { label: '队列', cap: 6 })]);
        d.fill(-1); d[start] = 0;
        R.step('init start', `从 ${start} 出发，它自己的距离是 0，先进队列。`, { v: { start } });
        while (q.length) {
          const u = q.shift(); cur = u;
          R.step('poll', `取出队头 ${u}（距离 ${d[u]}），看它的邻居 ${g[u].join('、') || '（没有）'}。`, { v: { u } });
          for (const v of g[u]) {
            if (d[v] >= 0) { R.step('seen', `${v} 已经到过了，跳过。`, { eh: u + '-' + v, v: { v } }); continue; }
            d[v] = d[u] + 1; q.push(v); used[u + '-' + v] = 1;
            R.step('push', `第一次到 ${v}，距离是 ${d[u]} + 1 = **${d[v]}**，马上标记并入队。`, { k: 'new', eh: u + '-' + v, v: { v } });
          }
          cur = null;
        }
        const far = d.filter((x) => x < 0).length;
        R.step('end', `队列空了。同一种颜色的点离起点一样远${far ? `，有 ${far} 个点到不了` : ''}。`, { k: 'ok', v: { u: undefined, v: undefined } });
        return d;
      },
    }],
  });

  /* ================= DFS ================= */
  AF.add({
    id: 'dfs', title: '深度优先搜索', short: 'DFS', cat: 'graph', tags: ['DFS', '递归', '栈'],
    brief: '一条路走到黑，走不动了退回上一个路口换条路。递归天然就是 DFS。',
    key: '==标记 → 逐个邻居递归 → 自动回退==。找连通块、找环、枚举路径都用它。',
    idea: `
      1. 到达一个点，先标记。
      2. 依次看每个邻居，没去过就递归进去。
      3. 所有邻居都看完，函数返回，相当于退回上一个点。

      系统的函数调用栈替你记住了来时的路。

      **外层循环**很重要：图可能不连通，要对每个没访问过的点都发起一次 DFS。发起了几次，就有几个连通块。

      > 只问“能不能到”“有几块”“有没有环”用 DFS 更短；问“最少几步”用 BFS。
    `,
    cx: [['邻接表', 'O(V + E)', 'O(V)', '递归栈和标记数组']],
    traps: ['先标记再递归。递归进去才判断也行，但不能忘，否则在有环的图上会无限递归。', '点很多（比如 10⁵ 个连成一条链）时递归会栈溢出，要改成显式栈或 BFS。', '**有向图**判环要用三种颜色：没访问、在当前路径上、已完成。只用两种颜色会把“重复到达”误判成环。'],
    qa: [['怎么用 DFS 判断有向图有没有环？', '三色标记：进入时染灰，离开时染黑。递归时遇到灰色的点，说明回到了当前路径上，有环。'], ['DFS 求出的路径是最短的吗？', '不是。它找到的是“先走到”的路，不一定短。'], ['图的 DFS 和回溯有什么区别？', 'DFS 遍历标记后不撤销，每个点只走一次；回溯要枚举所有路径，离开时撤销标记，每个点可能走很多次。']],
    rel: ['bfs', 'lc200', 'lc207', 'lc79'],
    demos: [{
      name: '走到黑再回头', inputs: [edgesIn(E8.slice(0, 9), 8), startIn], gen: genE8, j: { m: 'dfs', a: [(i) => adjOf(8, i.edges), 'start'] },
      ref: ({ edges, start }) => { const g = adjOf(8, edges), s = new Set(), o = []; (function go(u) { s.add(u); o.push(u); for (const v of g[u]) if (!s.has(v)) go(v); })(start); return o; },
      code: J`
List<Integer> dfs(List<List<Integer>> adj, int start) {
    List<Integer> order = new ArrayList<>();
    go(adj, start, new boolean[adj.size()], order);     //@start
    return order;                                       //@end
}

void go(List<List<Integer>> adj, int u, boolean[] seen, List<Integer> order) {
    seen[u] = true;                                     //@visit
    order.add(u);                                       //@visit
    for (int v : adj.get(u)) {
        if (seen[v]) continue;                          //@seen
        go(adj, v, seen, order);                        //@go
    }
}                                                       //@back`,
      run(R, { edges, start }) {
        const nodes = pts(P8), g = adjOf(8, edges), seen = new Set(), done = new Set(), st = [], order = [], tree = {};
        R.draw((h) => { const at = st[st.length - 1], b = V.graph({ nodes, edges: edges.map(([x, y]) => ({ a: x, b: y })) }, { hl: (i) => (i === at ? 'cur' : done.has(i) ? 'ok' : seen.has(i) ? 'vis' : ''), eh: (k) => { const t = k.split('-'), r = t[1] + '-' + t[0]; return h.eh === k || h.eh === r ? 'cur' : tree[k] || tree[r] ? 'vis' : ''; } }); if (at != null) b.shapes.push(S.icon('walker', 'climber', P8[at][0] - 28, P8[at][1] - 18, { s: 0.62, z: 4 })); return [[b, V.calls(st.map((x) => 'go(' + x + ')'), { w: 78, cap: 7, h: 24 })], V.chips(order, { label: '访问顺序', c: 'vis', id: 'or' })]; });
        R.step('start', `从 ${start} 出发，能走就一直往深处走。`, {});
        (function go(u) {
          seen.add(u); st.push(u); order.push(u);
          R.step('visit', `到达 ${u}，做上标记。邻居有 ${g[u].join('、') || '（没有）'}。`, { k: 'new', v: { u } });
          for (const v of g[u]) {
            if (seen.has(v)) { R.step('seen', `${v} 去过了，不再去。`, { eh: u + '-' + v, v: { u, v } }); continue; }
            tree[u + '-' + v] = 1; R.step('go', `${v} 没去过，进去看看。`, { eh: u + '-' + v, v: { u, v } }); go(v);
          }
          done.add(u); st.pop();
          R.step('back', st.length ? `${u} 的邻居都看完了，**退回** ${st[st.length - 1]}。` : `${u} 的邻居也都看完了，全部结束。`, { v: { u: st.length ? st[st.length - 1] : undefined, v: undefined } });
        })(start);
        R.step('end', `访问顺序：${order.join(' → ')}。${order.length < 8 ? `还有 ${8 - order.length} 个点不连通，没走到。` : ''}`, { k: 'ok' });
        return order;
      },
    }],
  });

  /* ================= 拓扑排序 ================= */
  const names = ['袜子', '内裤', '裤子', '鞋子', '衬衫', '皮带', '外套'], PT = [[0, 160], [0, 60], [130, 60], [260, 160], [130, -30], [260, 30], [390, 10]];
  AF.add({
    id: 'topo', title: '拓扑排序', cat: 'graph', tags: ['有向无环图', '入度', 'BFS'],
    brief: '有些事必须在另一些事之前做。把它们排成一队，保证每件事的前提都排在它前面。',
    key: '==反复取入度为 0 的点，删掉它发出的边==。最后取出的点不够 n 个，说明有环。',
    idea: `
      **入度**就是“还有几个前提没完成”。

      1. 统计每个点的入度，入度为 0 的先进队列（没有前提，随时能做）。
      2. 取出一个点，放进结果；它指向的每个点入度减 1。
      3. 谁的入度减到 0，谁就可以做了，入队。
      4. 队列空时，如果结果里不足 n 个点，剩下的点互相等对方，也就是**有环**。

      > 编译依赖、课程先修、任务调度都是它。答案通常不唯一。
    `,
    cx: [['Kahn 算法（BFS）', 'O(V + E)', 'O(V)'], ['DFS 后序反转', 'O(V + E)', 'O(V)']],
    traps: ['边的方向别弄反：“b 依赖 a” 对应的边是 a → b。', '只有有向无环图才有拓扑序，要检查取出的点数是否等于 n。'],
    qa: [['拓扑排序的结果唯一吗？什么时候唯一？', '一般不唯一。如果每一步队列里都恰好只有一个点，就是唯一的。'], ['DFS 怎么做拓扑排序？', '后序遍历，一个点所有的后继都处理完才把它加进列表，最后把列表反转。']],
    rel: ['lc207', 'bfs', 'dfs'],
    demos: [{
      name: '起床穿衣服', inputs: [edgesIn([[0, 3], [1, 2], [2, 3], [2, 5], [4, 5], [4, 6], [5, 6]], 7, false)], presets: [['有环', { edges: [[0, 3], [1, 2], [2, 3], [2, 5], [5, 4], [4, 6], [6, 2]] }]], gen: () => ({ edges: U.shuffle([[0, 3], [1, 2], [2, 3], [2, 5], [4, 5], [4, 6], [5, 6], [1, 5], [0, 6]]).slice(0, 7) }),
      j: { m: 'topoSort', a: [() => 7, 'edges'] }, ref: ({ edges }) => { const d = Array(7).fill(0), g = U.range(7, () => []); edges.forEach(([a, b]) => { d[b]++; g[a].push(b); }); const q = U.range(7).filter((i) => !d[i]), o = []; while (q.length) { const u = q.shift(); o.push(u); for (const v of g[u]) if (!--d[v]) q.push(v); } return o; },
      code: J`
int[] topoSort(int n, int[][] edges) {
    int[] in = new int[n];
    List<List<Integer>> adj = new ArrayList<>();
    for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
    for (int[] e : edges) {
        adj.get(e[0]).add(e[1]);                 //@degree
        in[e[1]]++;                              //@degree
    }
    Queue<Integer> q = new ArrayDeque<>();
    for (int i = 0; i < n; i++)
        if (in[i] == 0) q.offer(i);              //@zero
    int[] order = new int[n];
    int k = 0;
    while (!q.isEmpty()) {
        int u = q.poll();                        //@take
        order[k++] = u;                          //@take
        for (int v : adj.get(u))
            if (--in[v] == 0) q.offer(v);        //@cut
    }
    return Arrays.copyOf(order, k); // k < n 说明有环 //@end
}`,
      run(R, { edges }) {
        const n = 7, nodes = PT.map(([x, y], i) => ({ id: i, x, y, v: names[i], w: 66, h: 38, fs: 16, ty: -29 })), d = Array(n).fill(0), g = U.range(n, () => []), out = new Set(), cut = {}, order = [], q = []; let cur = null, cnt = false;
        edges.forEach(([a, b]) => { d[b]++; g[a].push(b); });
        R.draw((h) => [V.graph({ dir: 1, nodes, edges: edges.map(([a, b]) => ({ a, b })) }, { hl: (i) => (i === cur ? 'cur' : out.has(i) ? 'dim' : q.includes(i) ? 'cmp' : (h.hl && h.hl[i]) || ''), eh: (k) => (h.eh && h.eh.includes(k) ? 'cur' : cut[k] ? 'dim' : ''), tag: (i) => (cnt && !out.has(i) && i !== cur ? '前提 ' + d[i] : null), tagc: (i) => (d[i] === 0 ? 'ok' : '') }), V.queue(q.map((x) => ({ k: 'q' + x, t: names[x], c: 'cmp', fk: 'g:' + x })), { label: '可以做', cap: 5, w: 58 }), V.chips(order.map((x) => ({ t: names[x], k: 'o' + x, c: 'ok', fk: 'g:' + x })), { label: '顺序' })]);
        R.step(null, '箭头表示先后：先穿内裤才能穿裤子，先穿裤子和袜子才能穿鞋子。', {});
        cnt = true; R.step('degree', '数一数每件衣服还有几个前提没完成，这就是入度。', { k: 'key' });
        for (let i = 0; i < n; i++) if (!d[i]) q.push(i);
        R.step('zero', q.length ? `${q.map((x) => names[x]).join('、')} 没有前提，随时能穿，先进队列。` : '没有任何一件的前提是 0，全都互相卡着。', { k: q.length ? 'new' : 'bad' });
        while (q.length) {
          const u = q.shift(); cur = u; order.push(u);
          R.step('take', `穿上 **${names[u]}**。`, { v: { u: names[u], k: order.length } });
          const free = []; for (const v of g[u]) { d[v]--; cut[u + '-' + v] = 1; if (!d[v]) { q.push(v); free.push(v); } }
          if (g[u].length) R.step('cut', `它后面的 ${g[u].map((x) => names[x]).join('、')} 各少一个前提${free.length ? `，**${free.map((x) => names[x]).join('、')} 可以穿了**` : ''}。`, { k: free.length ? 'new' : 'step', eh: g[u].map((v) => u + '-' + v) });
          out.add(u); cur = null;
        }
        if (order.length < n) R.step('end', `队列空了，但还有 ${U.range(n).filter((i) => !out.has(i)).map((i) => names[i]).join('、')} 没穿上，它们互为前提，**有环**。`, { k: 'bad', hl: Object.fromEntries(U.range(n).filter((i) => !out.has(i)).map((i) => [i, 'cur'])), v: { u: undefined } });
        else R.step('end', '全部穿好，每件衣服都排在它的前提后面。', { k: 'ok', v: { u: undefined } });
        return order;
      },
    }],
  });

  /* ================= Dijkstra ================= */
  const EW = [[0, 1, 7], [0, 2, 2], [2, 1, 3], [1, 3, 4], [2, 3, 8], [2, 4, 6], [3, 4, 1], [3, 5, 5], [4, 5, 9]];
  const genW = (neg) => () => ({ edges: EW.filter(() => Math.random() > 0.1).map(([a, b]) => [a, b, neg && Math.random() < 0.2 && a < b && !(a === 2 && b === 1) ? -U.rnd(1, 3) : U.rnd(1, 9)]) });
  AF.add({
    id: 'dijkstra', title: 'Dijkstra 最短路', short: 'Dijkstra', cat: 'graph', tags: ['最短路', '贪心', '优先队列'],
    brief: '从起点到每个点的最短距离。每次从还没确定的点里挑最近的一个，它的距离就定了，再用它去更新邻居。',
    key: '==挑最近的未确定点 → 定下来 → 松弛它的邻居==。前提是没有负权边。',
    idea: `
      \`dist[v]\` 记录目前已知的最短距离，起点是 0，其他是无穷大。

      1. 从优先队列里取出距离最小的点 \`u\`。它的距离**从此确定**。
      2. 看每条边 u → v：如果 \`dist[u] + w < dist[v]\`，说明经过 u 更近，更新 \`dist[v]\`，把新记录放进队列。这叫**松弛**。
      3. 重复到队列空。

      **为什么取出来就能确定？** 其他没确定的点都更远，从它们绕过来只会更长（边权不为负）。

      同一个点可能在队列里留下多条旧记录，取出时发现比 \`dist\` 大，直接跳过。

      > 它就是 BFS 的加权版：BFS 用普通队列，因为每步都加 1；权重不同就换成优先队列。
    `,
    cxh: '实现', cx: [['优先队列', 'O(E log V)', 'O(V + E)', '稀疏图用它'], ['直接扫数组', 'O(V²)', 'O(V)', '稠密图更合适']],
    traps: ['**有负权边就不能用**。已经确定的点可能被后面的负边改短，用 Bellman-Ford。', '取出后要检查 `d > dist[u]` 并跳过，否则会重复处理，变慢。', '比较器用 `Integer.compare(a[1], b[1])`，避免减法溢出。'],
    qa: [['Dijkstra 为什么不能处理负权边？', '贪心的依据是“现在最近的以后也不会更近”。负边打破了这一点：绕远路再经过负边可能反而更短。'], ['怎么输出具体的路径，而不只是距离？', '松弛成功时记录 `prev[v] = u`，最后从终点沿 prev 倒着走回起点。'], ['Dijkstra 和 A* 有什么区别？', 'A* 的优先级是“已走距离 + 到终点的估计距离”，会优先朝终点方向探索。估计恒为 0 时就是 Dijkstra。']],
    rel: ['bfs', 'bellman', 'floyd', 'heap'],
    demos: [{
      name: '优先队列版', inputs: [edgesIn(EW, 6, 'dir')], gen: genW(false), j: { m: 'dijkstra', a: [() => 6, 'edges', () => 0] },
      check: (v) => (v.edges.some((e) => e[2] < 0) ? 'Dijkstra 不能有负权边' : ''),
      ref: ({ edges }) => { const d = Array(6).fill(INF); d[0] = 0; for (let k = 0; k < 6; k++) edges.forEach(([a, b, w]) => { if (d[a] < INF) d[b] = Math.min(d[b], d[a] + w); }); return d; },
      code: J`
static final int INF = 1_000_000_000;

int[] dijkstra(int n, int[][] edges, int src) {
    List<List<int[]>> g = new ArrayList<>();
    for (int i = 0; i < n; i++) g.add(new ArrayList<>());
    for (int[] e : edges) g.get(e[0]).add(new int[]{e[1], e[2]});

    int[] dist = new int[n];
    Arrays.fill(dist, INF);                                  //@init
    dist[src] = 0;                                           //@init
    PriorityQueue<int[]> pq =
        new PriorityQueue<>((a, b) -> Integer.compare(a[1], b[1]));
    pq.offer(new int[]{src, 0});                             //@init
    while (!pq.isEmpty()) {
        int[] top = pq.poll();                               //@poll
        int u = top[0];                                      //@poll
        if (top[1] > dist[u]) continue;  // 旧记录            //@old
        for (int[] e : g.get(u)) {
            int v = e[0], nd = dist[u] + e[1];               //@try
            if (nd < dist[v]) {                              //@try
                dist[v] = nd;                                //@relax
                pq.offer(new int[]{v, nd});                  //@relax
            }
        }
    }
    return dist;                                             //@end
}`,
      run(R, { edges }) {
        const n = 6, nodes = pts(P6), d = Array(n).fill(INF), ok = new Set(), prev = {}; let pq = [], id = 0, cur = null;
        nodes[2].ty = nodes[4].ty = 35;
        R.draw((h) => [V.graph({ dir: 1, nodes, edges: edges.map(([a, b, w]) => ({ a, b, w })) }, { hl: (i) => (i === cur ? 'cur' : h.t === i ? 'cmp' : ok.has(i) ? 'ok' : ''), eh: (k) => (h.eh === k ? h.ec || 'cur' : prev[k.split('-')[1]] === +k.split('-')[0] ? 'ok' : ''), tag: (i) => show(d[i]), tagc: (i) => (ok.has(i) ? 'ok' : h.t === i ? 'cur' : '') }), V.queue(pq.map((x) => ({ k: x.id, t: `${x.u}:${x.d}`, c: h.old === x.id ? 'dim' : '', fk: h.nw === x.id ? 'g:' + x.u : null })), { label: '优先队列', cap: 6, w: 52, head: '最近', tail: '最远' }), V.arr(d.map(show), { id: 'ds', label: 'dist', w: 44, h: 38, hl: (i) => (h.t === i ? 'cmp' : ok.has(i) ? 'ok' : '') })]);
        d[0] = 0; pq = [{ u: 0, d: 0, id: id++ }];
        R.step('init', '起点 0 的距离是 0，其他都是无穷大。队列里写的是“点:距离”。', {});
        while (pq.length) {
          const { u, d: du } = pq.shift(); cur = u;
          if (du > d[u]) { R.step('old', `取出 ${u}:${du}，但 ${u} 的最短距离已经是 ${d[u]}，这是**过期记录**，跳过。`, { k: 'bad', v: { u, 'top[1]': du } }); cur = null; continue; }
          ok.add(u);
          R.step('poll', `取出最近的 ${u}，距离 **${du} 就此确定**。没确定的点都不比它近，绕过来只会更远。`, { k: 'key', v: { u, 'top[1]': du, v: undefined, nd: undefined } });
          for (const [a, v, w] of edges.filter((e) => e[0] === u)) {
            const nd = d[u] + w, better = nd < d[v];
            R.step('try', `经过 ${u} 到 ${v}：${d[u]} + ${w} = ${nd}，${better ? `比原来的 ${show(d[v])} **更近**` : `不比 ${show(d[v])} 近，不更新`}。`, { k: 'cmp', t: v, eh: a + '-' + v, ec: 'cmp', v: { v, nd } });
            if (better) { d[v] = nd; prev[v] = u; const it = { u: v, d: nd, id: id++ }; pq.push(it); pq.sort((x, y) => x.d - y.d || x.id - y.id); R.step('relax', `${v} 的距离改成 ${nd}，放进队列。`, { k: 'swap', t: v, eh: a + '-' + v, nw: it.id }); }
          }
          cur = null;
        }
        R.step('end', `队列空了。绿色的边组成了从 0 出发的最短路树。`, { k: 'ok', v: { u: undefined, v: undefined, nd: undefined, 'top[1]': undefined } });
        return d;
      },
    }],
  });

  /* ================= Bellman-Ford ================= */
  const EN = [[3, 5, 5], [1, 3, 4], [0, 1, 7], [2, 1, -3], [0, 2, 5], [2, 4, 6], [4, 3, -4], [4, 5, 9]];
  AF.add({
    id: 'bellman', title: 'Bellman-Ford 最短路', short: 'Bellman-Ford', cat: 'graph', tags: ['最短路', '负权边', '负环'],
    brief: '不挑不选，把所有边松弛一遍，重复 n-1 轮。慢一些，但能处理负权边，还能发现负环。',
    key: '==所有边松弛 n-1 轮==。第 n 轮还能变短，就说明有负环。',
    idea: `
      最短路径最多经过 n - 1 条边（再多就绕圈了）。第 k 轮之后，所有“最多用 k 条边”的最短路都已经算对，所以 n - 1 轮一定够。

      某一轮一条边都没更新，说明已经稳定，可以提前结束。

      **负环**：绕一圈总权重是负数，绕得越多越短，没有最短路。做完 n - 1 轮后再试一轮，还能更新就说明有负环。

      > SPFA 是它的队列优化：只有上一轮被更新过的点，才值得拿来松弛别人。平均很快，最坏仍是 O(VE)。
    `,
    cx: [['Bellman-Ford', 'O(V·E)', 'O(V)'], ['SPFA', 'O(k·E)', 'O(V)', '最坏 O(V·E)']],
    traps: ['起点出发到不了的点，`dist` 是无穷大，要先判断再相加，否则会溢出成负数。', '限制“最多经过 k 条边”时（LC 787），每一轮要用上一轮结果的**拷贝**来松弛。'],
    qa: [['为什么最多松弛 n-1 轮？', '没有负环时，最短路不会重复经过点，最多 n 个点、n-1 条边。每一轮至少让最短路径上的下一条边正确。'], ['Dijkstra 更快，什么时候要用 Bellman-Ford？', '有负权边时；要检测负环时；限制经过的边数时。']],
    rel: ['dijkstra', 'floyd'],
    demos: [{
      name: '一轮轮松弛', inputs: [edgesIn(EN, 6, 'dir')], gen: genW(true), presets: [['最坏：边的顺序正好反着', { edges: [[4, 5, 1], [3, 4, 1], [2, 3, 1], [1, 2, 1], [0, 1, 1]] }], ['有负环', { edges: [[0, 1, 2], [1, 3, 1], [3, 4, -5], [4, 2, 1], [2, 1, 2], [4, 5, 3]] }]],
      j: { m: 'bellmanFord', a: [() => 6, 'edges', () => 0] }, ref: ({ edges }) => { const d = Array(6).fill(INF); d[0] = 0; for (let k = 0; k < 5; k++) edges.forEach(([a, b, w]) => { if (d[a] < INF && d[a] + w < d[b]) d[b] = d[a] + w; }); return edges.some(([a, b, w]) => d[a] < INF && d[a] + w < d[b]) ? null : d; },
      code: J`
static final int INF = 1_000_000_000;

/** 有负环时返回 null */
int[] bellmanFord(int n, int[][] edges, int src) {
    int[] dist = new int[n];
    Arrays.fill(dist, INF);                              //@init
    dist[src] = 0;                                       //@init
    for (int round = 1; round < n; round++) {            //@round
        boolean changed = false;                         //@round
        for (int[] e : edges) {
            int a = e[0], b = e[1], w = e[2];
            if (dist[a] < INF && dist[a] + w < dist[b]) { //@try
                dist[b] = dist[a] + w;                   //@relax
                changed = true;                          //@relax
            }
        }
        if (!changed) return dist;   // 提前稳定          //@stable
    }
    for (int[] e : edges)
        if (dist[e[0]] < INF && dist[e[0]] + e[2] < dist[e[1]])
            return null;             // 还能更短：有负环  //@neg
    return dist;                                         //@end
}`,
      run(R, { edges }) {
        const n = 6, nodes = pts(P6), d = Array(n).fill(INF), prev = {}; nodes[2].ty = nodes[4].ty = 35;
        R.draw((h) => [V.graph({ dir: 1, nodes, edges: edges.map(([a, b, w]) => ({ a, b, w })) }, { hl: (i) => (h.hl && h.hl[i]) || (d[i] < INF ? 'vis' : ''), eh: (k) => (h.eh === k ? h.ec || 'cmp' : prev[k.split('-')[1]] === +k.split('-')[0] ? 'ok' : ''), tag: (i) => show(d[i]), tagc: (i) => (h.hl && h.hl[i] === 'cur' ? 'cur' : '') }), V.chips(edges.map(([a, b, w], i) => ({ t: `${a}→${b} ${w}`, k: i, c: h.at === i ? 'cur' : h.at > i ? 'dim' : '' })), { id: 'ed', label: '边', fs: 13, h: 28, gap: 6, round: 6 }), V.arr(d.map(show), { id: 'ds', label: 'dist', w: 44, h: 36, hl: h.hl })]);
        d[0] = 0; R.step('init', `起点距离 0。这张图里有负权边，不能用 Dijkstra。`, {});
        let changed = true, rd = 1;
        for (; rd < n && changed; rd++) {
          changed = false;
          R.step('round', `第 ${rd} 轮：把所有边从头到尾松弛一遍。`, { k: 'key', v: { round: rd, changed } });
          edges.forEach(([a, b, w], i) => {
            if (d[a] >= INF) { R.step('try', `边 ${a} → ${b}：${a} 还到不了，先跳过。`, { at: i, eh: a + '-' + b }); return; }
            const nd = d[a] + w, ok = nd < d[b];
            if (!ok) { R.step('try', `边 ${a} → ${b}：${d[a]} ${w < 0 ? '-' : '+'} ${Math.abs(w)} = ${nd}，不比 ${show(d[b])} 短。`, { k: 'cmp', at: i, eh: a + '-' + b, hl: { [a]: 'cmp', [b]: 'cmp' } }); return; }
            const old = d[b]; d[b] = nd; prev[b] = a; changed = true;
            R.step('try relax', `边 ${a} → ${b}：${d[a]} ${w < 0 ? '-' : '+'} ${Math.abs(w)} = ${nd}，比 ${show(old)} 短，**更新**。`, { k: 'swap', at: i, eh: a + '-' + b, ec: 'cur', hl: { [a]: 'cmp', [b]: 'cur' }, v: { changed } });
          });
          if (!changed) { R.step('stable', `第 ${rd} 轮一条边都没更新，已经稳定，提前结束。`, { k: 'ok', hl: Object.fromEntries(d.map((x, i) => [i, x < INF ? 'ok' : ''])) }); return d; }
        }
        const bad = edges.findIndex(([a, b, w]) => d[a] < INF && d[a] + w < d[b]);
        if (bad >= 0) { const [a, b] = edges[bad]; R.step('neg', `做完 ${n - 1} 轮，边 ${a} → ${b} 居然还能更短，说明有**负环**，绕得越多越短。`, { k: 'bad', at: bad, eh: a + '-' + b, ec: 'cur', hl: { [a]: 'cur', [b]: 'cur' } }); return null; }
        R.step('end', `${n - 1} 轮做完，没有负环，答案就是现在的 dist。`, { k: 'ok' });
        return d;
      },
    }],
  });

  /* ================= Floyd ================= */
  AF.add({
    id: 'floyd', title: 'Floyd 多源最短路', short: 'Floyd', cat: 'graph', tags: ['最短路', '动态规划'],
    brief: '一次算出任意两点之间的最短距离。核心只有三层循环加一行代码。',
    key: '==最外层枚举中转点 k==：`d[i][j] = min(d[i][j], d[i][k] + d[k][j])`。',
    idea: `
      依次允许 0 号点、1 号点、2 号点……当中转站。

      当允许 k 中转时，i 到 j 的最短路只有两种可能：不经过 k，还是原来的值；经过 k，就是 \`d[i][k] + d[k][j]\`。取较小的。

      **k 必须在最外层**。因为它是动态规划的“阶段”：处理 k 时，\`d[i][k]\` 和 \`d[k][j]\` 必须已经是用前 k-1 个点中转的最优值。

      > 点数不超过 400 左右、又要问很多对点之间的距离时，直接 Floyd，代码最短。
    `,
    cx: [['Floyd', 'O(V³)', 'O(V²)'], ['V 次 Dijkstra', 'O(V·E log V)', 'O(V²)', '稀疏图更快']],
    traps: ['循环顺序一定是 k、i、j。写成 i、j、k 结果是错的。', '无穷大不要用 `Integer.MAX_VALUE`，相加会溢出。用 1e9 这种够大又不会溢出的值。'],
    qa: [['为什么 k 要放在最外层？', '状态是“只允许用前 k 个点中转时的最短路”，必须先算完 k-1 阶段的所有 i、j，才能算 k 阶段。'], ['Floyd 能处理负权边吗？', '能，但不能有负环。跑完后如果有 `d[i][i] < 0`，说明存在负环。']],
    rel: ['dijkstra', 'bellman', 'graphrep'],
    demos: [{
      name: '逐个开放中转站', inputs: [edgesIn([[0, 1, 3], [0, 3, 9], [1, 2, 2], [2, 3, 1], [3, 0, 4], [2, 0, 6]], 4, 'dir')], gen: () => ({ edges: [[0, 1], [0, 3], [1, 2], [2, 3], [3, 0], [2, 0], [1, 3]].filter(() => Math.random() > 0.12).map((e) => [...e, U.rnd(1, 9)]) }),
      j: { m: 'floyd', a: [() => 4, 'edges'] }, ref: ({ edges }) => { const d = U.range(4, (i) => U.range(4, (j) => (i === j ? 0 : INF))); edges.forEach(([a, b, w]) => (d[a][b] = w)); for (let k = 0; k < 4; k++) for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if (d[i][k] < INF && d[k][j] < INF) d[i][j] = Math.min(d[i][j], d[i][k] + d[k][j]); return d; },
      code: J`
static final int INF = 1_000_000_000;

int[][] floyd(int n, int[][] edges) {
    int[][] d = new int[n][n];
    for (int[] row : d) Arrays.fill(row, INF);          //@init
    for (int i = 0; i < n; i++) d[i][i] = 0;            //@init
    for (int[] e : edges) d[e[0]][e[1]] = e[2];         //@init
    for (int k = 0; k < n; k++)                         //@k
        for (int i = 0; i < n; i++)
            for (int j = 0; j < n; j++)
                if (d[i][k] < INF && d[k][j] < INF      //@skip
                        && d[i][k] + d[k][j] < d[i][j]) //@cmp
                    d[i][j] = d[i][k] + d[k][j];        //@set
    return d;                                           //@end
}`,
      run(R, { edges }) {
        const n = 4, nodes = [[0, 0], [150, 0], [150, 130], [0, 130]].map(([x, y], i) => ({ id: i, x, y, v: i })), d = U.range(n, (i) => U.range(n, (j) => (i === j ? 0 : INF)));
        edges.forEach(([a, b, w]) => (d[a][b] = w));
        R.draw((h) => [[V.graph({ dir: 1, nodes, edges: edges.map(([a, b, w]) => ({ a, b, w })) }, { hl: (i) => (h.kk === i ? 'p' : h.i === i || h.j === i ? 'cur' : ''), eh: h.eh }), V.grid(d, { w: 46, fmt: show, title: '最短距离', colHead: U.range(n, (i) => '到' + i), rowHead: U.range(n, (i) => '从' + i), hl: (r, c) => (h.i === r && h.j === c ? h.c || 'cur' : (h.i === r && h.kk === c) || (h.kk === r && h.j === c) ? 'p' : r === c ? 'soft' : '') })]]);
        R.step('init', '表里先只填直达的边，走不到的是无穷大。', { v: { k: undefined } });
        for (let k = 0; k < n; k++) {
          R.step('k', `现在允许经过 **${k}** 中转。`, { k: 'key', kk: k, v: { k, i: undefined, j: undefined } });
          for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
            if (i === j || i === k || j === k) continue;
            const a = d[i][k], b = d[k][j]; if (a >= INF || b >= INF) { if (d[i][j] >= INF) R.step('skip', `${i} 经 ${k} 到 ${j}：${a >= INF ? `${i} 到不了 ${k}` : `${k} 到不了 ${j}`}，这条路不通。`, { kk: k, i, j, c: 'cmp', v: { i, j } }); continue; }
            const s = a + b, ok = s < d[i][j];
            R.step('cmp', `${i} 经 ${k} 到 ${j}：${a} + ${b} = ${s}，${ok ? `比 ${show(d[i][j])} 短` : `不比 ${show(d[i][j])} 短`}。`, { k: 'cmp', kk: k, i, j, c: 'cmp', v: { i, j } });
            if (ok) { d[i][j] = s; R.step('set', `${i} 到 ${j} 改走 ${k}，距离变成 **${s}**。`, { k: 'swap', kk: k, i, j }); }
          }
        }
        R.step('end', '所有点都当过中转站了，表里就是任意两点的最短距离。', { k: 'ok', v: { k: undefined, i: undefined, j: undefined } });
        return d;
      },
    }],
  });

  /* ================= 最小生成树 ================= */
  const PM = [[0, 80], [120, 0], [120, 160], [250, 0], [250, 160], [370, 80], [185, 80]], EM = [[0, 1, 5], [0, 2, 2], [1, 2, 4], [1, 3, 7], [1, 6, 8], [2, 6, 10], [2, 4, 6], [6, 3, 9], [6, 4, 11], [3, 5, 3], [4, 5, 12]];
  const mstRef = ({ edges }) => { const p = U.range(7), f = (x) => (p[x] === x ? x : (p[x] = f(p[x]))); let s = 0, c = 0; edges.slice().sort((a, b) => a[2] - b[2]).forEach(([a, b, w]) => { if (f(a) !== f(b)) { p[f(a)] = f(b); s += w; c++; } }); return c === 6 ? s : -1; };
  const mstGen = () => ({ edges: EM.map(([a, b]) => [a, b, U.rnd(1, 12)]) });
  const village = () => PM.map(([x, y], i) => ({ id: i, x, y, v: i }));
  AF.add({
    id: 'prim', title: 'Prim 最小生成树', short: 'Prim', cat: 'graph', tags: ['最小生成树', '贪心'],
    brief: '7 个村子要通电，拉哪几条线最省？从一个村子开始，每次接上离电网最近的下一个村子。',
    key: '==从一个点长出一棵树，每次加一条“树内到树外”最便宜的边==。和 Dijkstra 只差一处：比的是边长，不是到起点的距离。',
    idea: `
      **最小生成树**：选 n - 1 条边把所有点连起来，总长度最小。

      1. 任选一个点进树，把它的边放进优先队列。
      2. 取出最短的边。如果另一头已经在树里，跳过（会成环）；否则把那个点接进来，累加长度，再把它的边放进队列。
      3. 接满 n 个点就结束。

      **为什么贪心是对的？** 树内和树外之间总要有一条边相连，选最短的那条不会吃亏（切分定理）。
    `,
    cx: [['优先队列', 'O(E log E)', 'O(E)'], ['直接扫数组', 'O(V²)', 'O(V)', '稠密图用这个']],
    traps: ['取出边后要先判断另一头在不在树里。', '结束时检查接入的点数是不是 n，不是就说明图不连通。'],
    qa: [['Prim 和 Dijkstra 的代码几乎一样，区别在哪？', '优先级不同。Dijkstra 比较 `dist[u] + w`（到起点的总距离），Prim 只比较 `w`（到树的距离）。'], ['Prim 和 Kruskal 怎么选？', '稠密图用 Prim，稀疏图用 Kruskal。Kruskal 只需要排序和并查集，代码更好写。']],
    rel: ['kruskal', 'dijkstra', 'heap'],
    demos: [{
      name: '给村子通电', inputs: [edgesIn(EM, 7, true)], gen: mstGen, ref: mstRef, j: { m: 'prim', a: [() => 7, 'edges'] },
      code: J`
int prim(int n, int[][] edges) {
    List<List<int[]>> g = new ArrayList<>();
    for (int i = 0; i < n; i++) g.add(new ArrayList<>());
    for (int[] e : edges) {
        g.get(e[0]).add(new int[]{e[1], e[2]});
        g.get(e[1]).add(new int[]{e[0], e[2]});
    }
    boolean[] in = new boolean[n];
    PriorityQueue<int[]> pq =
        new PriorityQueue<>((a, b) -> Integer.compare(a[1], b[1]));
    pq.offer(new int[]{0, 0});                     //@init
    int total = 0, count = 0;                      //@init
    while (!pq.isEmpty() && count < n) {
        int[] top = pq.poll();                     //@poll
        int u = top[0];
        if (in[u]) continue;   // 已经通电          //@skip
        in[u] = true;                              //@join
        total += top[1];                           //@join
        count++;                                   //@join
        for (int[] e : g.get(u))
            if (!in[e[0]]) pq.offer(e);            //@push
    }
    return count == n ? total : -1;                //@end
}`,
      run(R, { edges }) {
        const n = 7, nodes = village(), inT = new Set(), used = {}; let pq = [], total = 0, id = 0, cur = null;
        const K = (a, b) => (edges.some((e) => e[0] === a && e[1] === b) ? a + '-' + b : b + '-' + a);
        R.draw((h) => { const b = V.graph({ nodes, edges: edges.map(([x, y, w]) => ({ a: x, b: y, w })) }, { hl: (i) => (i === cur ? 'cur' : inT.has(i) ? 'gold' : ''), eh: (k) => (used[k] ? 'ok' : h.eh === k ? 'cur' : pq.some((e) => e.key === k) ? 'cmp' : '') }); return [b, V.queue(pq.map((e) => ({ k: e.id, t: `${e.key ? e.key : '起点'}:${e.w}`, c: h.c && h.c[e.id] })), { label: '候选线路', cap: 6, w: 62, head: '最短', tail: '最长' }), V.chips([{ k: 't', t: `总长 ${total}`, c: total ? 'ok' : '' }, { k: 'c', t: `已通电 ${inT.size} / ${n}` }], { id: 'sum' })]; });
        pq = [{ u: 0, w: 0, key: '', id: id++ }];
        R.step('init', '电站建在 0 号村。通了电的村子会变成金色。', { v: { total, count: 0 } });
        while (pq.length && inT.size < n) {
          const e = pq.shift(); cur = e.u;
          if (inT.has(e.u)) { R.step('skip', `最短的是 ${e.key}（${e.w}），但两头都通电了，再拉就成环，跳过。`, { k: 'bad', eh: e.key }); cur = null; continue; }
          R.step('poll', e.key ? `候选里最短的是 ${e.key}，长 ${e.w}。` : '先给 0 号村通电。', { k: 'cmp', eh: e.key });
          inT.add(e.u); total += e.w; if (e.key) used[e.key] = 1; cur = null;
          const nb = edges.filter((x) => x[0] === e.u || x[1] === e.u).map((x) => ({ u: x[0] === e.u ? x[1] : x[0], w: x[2], key: K(x[0], x[1]) })).filter((x) => !inT.has(x.u));
          R.step('join', e.key ? `拉上这条线，${e.u} 号村通电了，总长 ${total}。` : '0 号村亮了。', { k: 'key', v: { total, count: inT.size } });
          nb.forEach((x) => pq.push({ ...x, id: id++ })); pq.sort((a, b) => a.w - b.w || a.id - b.id);
          if (nb.length && inT.size < n) R.step('push', `从 ${e.u} 号村能拉到 ${nb.map((x) => x.u).join('、')}，这些线路加入候选。`, { k: 'new' });
        }
        R.step('end', inT.size === n ? `全部通电，最少要拉 **${total}** 长的线。` : '有村子怎么都连不上，返回 -1。', { k: inT.size === n ? 'ok' : 'bad' });
        return inT.size === n ? total : -1;
      },
    }],
  });

  AF.add({
    id: 'kruskal', title: 'Kruskal 最小生成树', short: 'Kruskal', cat: 'graph', tags: ['最小生成树', '并查集', '贪心'],
    brief: '还是给村子通电。这次把所有线路按长度排好，从最短的开始挑，只要不成环就要。',
    key: '==边从小到大，不成环就选==。判断成环用并查集。',
    idea: `
      1. 把所有边按权重从小到大排序。
      2. 依次看每条边：两头不在同一个集合里，就选它，并把两个集合合并；在同一个集合里，选了会成环，跳过。
      3. 选够 n - 1 条就结束。

      Prim 是一棵树慢慢长大，Kruskal 是很多小树慢慢连成一片。
    `,
    cx: [['Kruskal', 'O(E log E)', 'O(V)', '时间主要花在排序上']],
    traps: ['选够 n - 1 条边就可以停。', '并查集别忘了路径压缩。'],
    qa: [['怎么证明选最短的不成环的边是对的？', '假设最优解不含这条边，把它加进去会形成一个环，环上一定有一条不比它短的边，换掉那条，总长不会变大。'], ['最小生成树唯一吗？', '所有边权互不相同时唯一；有相同边权时可能有多棵，但总权重相同。']],
    rel: ['prim', 'unionfind'],
    demos: [{
      name: '从最短的开始挑', inputs: [edgesIn(EM, 7, true)], gen: mstGen, ref: mstRef, j: { m: 'kruskal', a: [() => 7, 'edges'] },
      code: J`
int kruskal(int n, int[][] edges) {
    int[][] es = edges.clone();
    Arrays.sort(es, (a, b) -> Integer.compare(a[2], b[2])); //@sort
    int[] parent = new int[n];
    for (int i = 0; i < n; i++) parent[i] = i;              //@init
    int total = 0, count = 0;
    for (int[] e : es) {
        int a = find(parent, e[0]), b = find(parent, e[1]); //@check
        if (a == b) continue;        // 会成环               //@cycle
        parent[a] = b;                                      //@pick
        total += e[2];                                      //@pick
        if (++count == n - 1) break;                        //@pick
    }
    return count == n - 1 ? total : -1;                     //@end
}

int find(int[] parent, int x) {
    return parent[x] == x ? x : (parent[x] = find(parent, parent[x]));
}`,
      run(R, { edges }) {
        const n = 7, nodes = village(), used = {}, bad = {}, p = U.range(n), f = (x) => (p[x] === x ? x : (p[x] = f(p[x]))); let es = edges.slice(), total = 0, cnt = 0;
        const C = ['vis', 'p', 'o', 'cmp', 'cur', 'soft', 'ok'], col = (i) => { const r = f(i), g = U.range(n).filter((x) => f(x) === r); return g.length > 1 ? C[Math.min(...g) % 7] : ''; };
        const chips = (h) => V.chips(es.map((e) => ({ t: `${e[0]}-${e[1]}:${e[2]}`, k: e[0] + '-' + e[1], c: h.at === e ? 'hot cmp' : used[e[0] + '-' + e[1]] ? 'ok' : bad[e[0] + '-' + e[1]] ? 'dim' : '' })), { id: 'ed', label: '边', fs: 13, h: 28, gap: 5, round: 6, maxW: 480 });
        R.draw((h) => [V.graph({ nodes, edges: edges.map(([a, b, w]) => ({ a, b, w })) }, { hl: col, eh: (k) => (used[k] ? 'ok' : bad[k] ? 'dim' : h.at && k === h.at[0] + '-' + h.at[1] ? 'cur' : '') }), chips(h), V.chips([{ k: 't', t: `总长 ${total}`, c: total ? 'ok' : '' }, { k: 'c', t: `已选 ${cnt} / ${n - 1} 条` }], { id: 'sum' })]);
        R.step('init', '每个村子各自一伙。同一种颜色表示已经连通。', { v: { total, count: cnt } });
        es.sort((a, b) => a[2] - b[2]);
        R.step('sort', '把所有线路按长度从小到大排好。', { k: 'swap' });
        for (const e of es) {
          const [a, b, w] = e, same = f(a) === f(b);
          R.step('check', `看 ${a}-${b}，长 ${w}：两头${same ? '已经连通了' : '还不连通'}。`, { k: 'cmp', at: e, v: { e } });
          if (same) { bad[a + '-' + b] = 1; R.step('cycle', '再拉就成环了，**不要**。', { k: 'bad', at: e }); continue; }
          p[f(a)] = f(b); used[a + '-' + b] = 1; total += w; cnt++;
          R.step('pick', `拉上它，两伙合成一伙。总长 ${total}。`, { k: 'key', v: { total, count: cnt } });
          if (cnt === n - 1) break;
        }
        R.step('end', cnt === n - 1 ? `选够 ${n - 1} 条，全部连通，最少 **${total}**。` : '边都看完了还是不连通，返回 -1。', { k: cnt === n - 1 ? 'ok' : 'bad', v: { e: undefined } });
        return cnt === n - 1 ? total : -1;
      },
    }],
  });
})();

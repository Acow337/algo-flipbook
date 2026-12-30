/* 进阶结构：并查集、跳表、B+ 树、布隆过滤器 */
(function () {
  'use strict';
  const AF = window.AF, { V, S, U } = AF, J = String.raw;

  /* ================= 并查集 ================= */
  AF.add({
    id: 'unionfind', title: '并查集', cat: 'adv', tags: ['连通性', '路径压缩'],
    brief: '回答两个问题：这两个人是不是一伙的？把两伙人合成一伙。每一伙用一棵树表示，树根就是代表。',
    key: '==find 找老大，union 让一个老大认另一个当老大==。路径压缩加按大小合并，单次操作几乎是 O(1)。',
    idea: `
      \`parent[x]\` 记录 x 的上级，根节点的上级是自己。

      - **find(x)**：沿着上级一直往上，直到根。
      - **union(a, b)**：分别找到两个根，让其中一个指向另一个。根相同就说明本来就连通。

      两个优化缺一不可：

      1. **路径压缩**：find 走过的每个节点，回来时都直接挂到根上，下次一步就到。
      2. **按大小合并**：小树挂到大树下面，树不会变高。

      > 关键词：“是否连通”“有几个连通块”“加边后有没有环”。动态加边时，它比每次重新 DFS 快得多。
    `,
    cxh: '写法', cx: [['两种优化都用', 'O(α(n))', 'O(n)', 'α 是反阿克曼函数，实际不超过 4'], ['只用路径压缩', 'O(log n)', 'O(n)', '均摊'], ['都不用', 'O(n)', 'O(n)', '可能退化成链']],
    traps: ['合并的是**根**，不是节点本身：`parent[find(a)] = find(b)`，写成 `parent[a] = b` 会把树拆散。', '判断连通要比较 `find(a) == find(b)`，不能比较 `parent[a] == parent[b]`。', '并查集不支持拆开。要删除边时，考虑倒着处理，把删边变成加边。'],
    qa: [['路径压缩会破坏按高度合并的“高度”吗？', '会，压缩后记录的高度只是上界，不再准确，但不影响正确性和复杂度。所以更常用“按大小合并”，大小始终准确。'], ['怎么用并查集判断无向图有没有环？', '逐条加边，如果一条边的两个端点已经在同一个集合里，加上它就成环。Kruskal 最小生成树就是这么用的。']],
    rel: ['kruskal', 'lc200', 'lc128'],
    demos: [{
      name: '合并与路径压缩', cls: 'UnionFind', inputs: [{ key: 'pairs', type: 'json', label: '依次合并', def: [[0, 1], [2, 3], [0, 2], [1, 3], [4, 5], [6, 7], [4, 6], [0, 4]], min: 1, max: 9, check: (v) => (Array.isArray(v) && v.every((p) => Array.isArray(p) && p.length === 2 && p.every((x) => Number.isInteger(x) && x >= 0 && x < 8)) ? '' : '写成 [[0,1],[2,3]] 的形式，编号 0 到 7') }, { key: 'x', type: 'int', label: '最后查谁', def: 7, min: 0, max: 7 }],
      gen: () => ({ pairs: U.range(6, () => { const a = U.rnd(0, 7); let b; do b = U.rnd(0, 7); while (b === a); return [a, b]; }), x: U.rnd(0, 7) }),
      j: { ctor: () => [8], ops: (i) => i.pairs.map((p) => ['union', ...p]).concat([['find', i.x], ['count']]) },
      ref: ({ pairs, x }) => { const p = U.range(8), s = p.map(() => 1), f = (a) => (p[a] === a ? a : (p[a] = f(p[a]))); const out = pairs.map(([a, b]) => { let r = f(a), q = f(b); if (r === q) return false; if (s[r] < s[q]) [r, q] = [q, r]; p[q] = r; s[r] += s[q]; return true; }); return out.concat([f(x), new Set(p.map((_, i) => f(i))).size]); },
      code: J`
class UnionFind {
    private final int[] parent, size;
    private int count;                      // 还有几伙

    UnionFind(int n) {
        parent = new int[n];
        size = new int[n];
        count = n;
        for (int i = 0; i < n; i++) {
            parent[i] = i;                  // 自己当老大 //@init
            size[i] = 1;                    //@init
        }
    }

    int find(int x) {
        if (parent[x] != x)                 //@up
            parent[x] = find(parent[x]);    // 路径压缩 //@zip
        return parent[x];                   //@root
    }

    boolean union(int a, int b) {
        int ra = find(a), rb = find(b);     //@roots
        if (ra == rb) return false;         //@same
        if (size[ra] < size[rb]) {          //@size
            int t = ra; ra = rb; rb = t;    //@size
        }
        parent[rb] = ra;                    //@link
        size[ra] += size[rb];               //@link
        count--;                            //@link
        return true;
    }

    int count() { return count; }
}`,
      run(R, { pairs, x }) {
        const n = 8, p = U.range(n), sz = p.map(() => 1); let cnt = n; const res = [];
        const forest = () => { const nd = p.map((_, i) => ({ id: 'u' + i, v: i, kids: [] })), top = { id: 'top', virtual: 1, kids: [] }; p.forEach((q, i) => (q === i ? top : nd[q]).kids.push(nd[i])); return top; };
        R.draw((h) => [V.ntree(forest(), { r: 20, dx: 54, dy: 60, hl: (id) => (h.hl && h.hl[id.slice(1)]) || (p[id.slice(1)] === +id.slice(1) ? 'p' : ''), eh: (id) => (h.eh && h.eh[id.slice(1)]) || '', b: { ext: [-30, -26, 7 * 54 + 30, 3 * 60 + 26] } }), V.arr(p, { id: 'pa', label: 'parent', w: 42, h: 38, hl: h.ph, idx: true })]);
        const find = (a, why) => {
          const path = [a]; while (p[path[path.length - 1]] !== path[path.length - 1]) path.push(p[path[path.length - 1]]);
          const root = path[path.length - 1], hl = Object.fromEntries(path.map((q) => [q, 'cur'])), eh = Object.fromEntries(path.slice(0, -1).map((q) => [q, 'cur']));
          if (path.length > 1) R.step('up root', `find(${a})：沿着上级走 ${path.join(' → ')}，根是 **${root}**。`, { hl: { ...hl, [root]: 'ok' }, eh, v: { x: a, root } });
          else R.step('root', `find(${a})：它自己就是根。`, { hl: { [root]: 'ok' }, v: { x: a, root } });
          const zip = path.slice(0, -2);
          if (zip.length) { zip.forEach((q) => (p[q] = root)); R.step('zip', `**路径压缩**：${zip.join('、')} 直接挂到根 ${root} 下面，下次一步就到。`, { k: 'key', hl: { ...Object.fromEntries(zip.map((q) => [q, 'cur'])), [root]: 'ok' }, eh: Object.fromEntries(zip.map((q) => [q, 'ok'])), ph: Object.fromEntries(zip.map((q) => [q, 'cur'])) }); }
          return root;
        };
        R.step('init', '8 个人，一开始各自为营，紫色的是根。', { v: { count: cnt } });
        for (const [a, b] of pairs) {
          R.step('roots', `合并 ${a} 和 ${b}：先分别找到他们的根。`, { hl: { [a]: 'cmp', [b]: 'cmp' }, v: { a, b, x: undefined, root: undefined } });
          let ra = find(a), rb = find(b);
          if (ra === rb) { R.step('same', `根都是 ${ra}，本来就是一伙的，什么都不用做。`, { k: 'bad', hl: { [ra]: 'ok', [a]: 'cmp', [b]: 'cmp' } }); res.push(false); continue; }
          const sw = sz[ra] < sz[rb]; if (sw) [ra, rb] = [rb, ra];
          R.step('size', `${ra} 这伙 ${sz[ra]} 人，${rb} 这伙 ${sz[rb]} 人。${sz[ra] === sz[rb] ? '一样多，挂哪边都行' : '小的挂到大的下面，树不容易变高'}。`, { k: 'cmp', hl: { [ra]: 'ok', [rb]: 'cur' }, v: { ra, rb } });
          p[rb] = ra; sz[ra] += sz[rb]; cnt--; res.push(true);
          R.step('link', `${rb} 认 ${ra} 当上级，两伙合成一伙，还剩 ${cnt} 伙。`, { k: 'swap', hl: { [ra]: 'ok', [rb]: 'cur' }, eh: { [rb]: 'cur' }, ph: { [rb]: 'cur' }, v: { count: cnt, ra: undefined, rb: undefined } });
        }
        R.step(null, `最后查一下 ${x} 属于哪一伙。`, { hl: { [x]: 'cmp' }, v: { a: undefined, b: undefined } });
        const r = find(x); res.push(r, cnt);
        R.step(null, `${x} 的老大是 ${r}，现在一共 ${cnt} 伙。`, { k: 'ok', hl: { [x]: 'ok', [r]: 'ok' }, v: { x: undefined, root: undefined } });
        return res;
      },
    }],
  });

  /* ================= 跳表 ================= */
  const lvOf = (v) => { const t = (Math.imul(v, 2654435761) >>> 0) / 4294967296; return t < 0.5 ? 1 : t < 0.75 ? 2 : t < 0.9 ? 3 : 4; };
  AF.add({
    id: 'skiplist', title: '跳表', cat: 'adv', tags: ['有序', 'Redis', '随机化'],
    brief: '给有序链表加上几层“快速通道”。查找时先坐快车，快到站了再换慢车。Redis 的有序集合就用它。',
    key: '==从最高层开始，能往右就往右，不能就往下==。每个节点抛硬币决定有几层，期望 O(log n)。',
    idea: `
      普通链表有序也没法二分，因为不能直接跳到中间。跳表的办法是：每隔几个节点抽一个上来，组成一层更稀疏的链表，再从这层抽一些组成更高一层……

      **查找**：从最高层的头节点出发，如果右边的节点比目标小就往右走，否则下降一层。到底层还没找到就是没有。

      **插入**：查找过程中，记下每一层“从哪里往下走的”，它们就是新节点在各层的前驱。然后抛硬币决定新节点有几层（每次一半概率加一层），逐层接上。

      > 平衡树靠旋转保持平衡，跳表靠随机。代码短很多，范围查询只要在底层往后走，这是 Redis 选它的主要原因。
    `,
    cxh: '操作', cx: [['查找、插入、删除', 'O(log n)', 'O(n)', '期望值；平均每个节点 2 个指针'], ['范围查询 k 个', 'O(log n + k)', 'O(1)', '找到起点后沿底层走']],
    traps: ['插入时每一层的前驱都要记下来（`update` 数组），否则高层接不上。', '往右走的条件是 `next.val < target`，用 `<=` 会越过目标节点。'],
    qa: [['Redis 的 zset 为什么用跳表而不用红黑树？', '实现简单；范围查询（ZRANGE）只要在底层顺着走；通过调整晋升概率就能在内存和速度之间取舍；插入删除只改相邻指针。'], ['跳表的层数怎么定？', '每个节点独立抛硬币，第 k 层的概率是 1/2^(k-1)（Redis 用 1/4）。期望层数是 log n，不需要预先知道 n。']],
    rel: ['rbtree', 'linkedlist', 'lc146'],
    demos: [{
      name: '查找与插入', cls: 'SkipList', inputs: [{ key: 'nums', type: 'ints', label: '已有的数', def: [3, 7, 12, 17, 20, 26, 32], min: 1, max: 9, lo: 1, hi: 99, uniq: true, sorted: true }, { key: 'x', type: 'int', label: '插入', def: 24, min: 1, max: 99 }],
      check: (v) => (v.nums.includes(v.x) ? `${v.x} 已经有了` : ''), gen() { const a = U.uniq(8, 1, 60), x = a.pop(); return { nums: a.sort((p, q) => p - q), x }; },
      j: { ops: (i) => i.nums.map((v) => ['add', v]).concat([['search', i.x], ['add', i.x], ['search', i.x], ['toList']]) }, ref: ({ nums, x }) => nums.map(() => null).concat([false, null, true, nums.concat(x).sort((a, b) => a - b)]),
      code: J`
class SkipList {
    static final int MAX = 4;
    static class Node {
        int val;
        Node[] next = new Node[MAX];
        Node(int val) { this.val = val; }
    }

    private final Node head = new Node(Integer.MIN_VALUE);
    private final Random rnd = new Random();

    /** 每一层里，最后一个小于 x 的节点 */
    private Node[] before(int x) {
        Node[] pre = new Node[MAX];
        Node p = head;                                       //@start
        for (int i = MAX - 1; i >= 0; i--) {
            while (p.next[i] != null && p.next[i].val < x)   //@right
                p = p.next[i];                               //@right
            pre[i] = p;                                      //@down
        }
        return pre;
    }

    boolean search(int x) {
        Node p = before(x)[0].next[0];                       //@check
        return p != null && p.val == x;                      //@check
    }

    void add(int x) {
        Node[] pre = before(x);
        Node n = new Node(x);
        int level = 1;                                       //@coin
        while (level < MAX && rnd.nextBoolean()) level++;    //@coin
        for (int i = 0; i < level; i++) {
            n.next[i] = pre[i].next[i];                      //@link
            pre[i].next[i] = n;                              //@link
        }
    }

    List<Integer> toList() {
        List<Integer> res = new ArrayList<>();
        for (Node p = head.next[0]; p != null; p = p.next[0]) res.add(p.val);
        return res;
    }
}`,
      run(R, { nums, x }) {
        const MAX = 4; let list = nums.map((v) => ({ v, lv: lvOf(v) })); if (!list.some((q) => q.lv >= 3)) list[list.length >> 1].lv = 3; const pre = {};
        const W = 62, path = []; let shown = null;
        R.draw((h) => {
          const out = [], cols = [{ v: '头', lv: MAX, head: 1 }, ...list], X = (i) => i * W, Y = (l) => (MAX - 1 - l) * 48;
          for (let l = 0; l < MAX; l++) {
            const at = cols.map((c, i) => [c, i]).filter(([c]) => c.lv > l);
            at.forEach(([c, i], k) => {
              const key = `${l}:${c.v}`, nx = at[k + 1];
              out.push(S.cell('sk' + key, X(i), Y(l), c.head ? 'L' + (l + 1) : c.v, { w: 40, h: 32, round: 6, fs: 15, c: (c.head ? 'soft ' : '') + ((h.hl && h.hl[key]) || (path.includes(key) ? 'vis' : '')) }));
              const x2 = nx ? X(nx[1]) : X(cols.length - 1) + 48;
              out.push(S.link('sl' + key, X(i), Y(l), x2, Y(l), { arrow: 1, p1: 21, p2: nx ? 23 : 0, c: (h.eh && h.eh[key]) || '' }));
            });
          }
          return [V.chips([{ k: 'x', t: h.title || '找 ' + x, c: 'cmp' }], { id: 'q' }), AF.block(out, { ext: [-26, -22, (nums.length + 1) * W + 52, 3 * 48 + 22] })];
        });
        const key = (l, v) => `${l}:${v}`;
        const search = (label) => {
          let p = -1; path.length = 0;
          const name = () => (p < 0 ? '头' : list[p].v);
          R.step('start', `${label}：从左上角最高层出发。`, { hl: { [key(MAX - 1, '头')]: 'cur' }, v: { x } });
          for (let l = MAX - 1; l >= 0; l--) {
            for (;;) {
              let q = p + 1; while (q < list.length && list[q].lv <= l) q++;
              const nx = list[q], here = key(l, name());
              if (!path.includes(here)) path.push(here);
              if (nx && nx.v < x) { R.step('right', `第 ${l + 1} 层：右边是 ${nx.v}，比 ${x} 小，**往右**。${q - p > 2 ? `一下跳过 ${q - p - 1} 个。` : ''}`, { k: 'cmp', hl: { [here]: 'cur', [key(l, nx.v)]: 'cmp' }, eh: { [here]: 'cur' }, v: { '层': l + 1, p: name() } }); p = q; }
              else { pre[l] = here; R.step('down', `第 ${l + 1} 层：右边${nx ? `是 ${nx.v}，不比 ${x} 小` : '没有了'}，${l ? '**往下一层**' : '已经在最底层'}。`, { hl: { [here]: 'cur', ...(nx ? { [key(l, nx.v)]: 'dim' } : {}) }, v: { '层': l + 1, p: name() } }); break; }
            }
          }
          return p;
        };
        const p = search(`找 ${x}`);
        R.step('check', `底层右边不是 ${x}，说明它不在表里，${x} 应该插在这个位置。`, { k: 'bad', hl: { [key(0, p < 0 ? '头' : list[p].v)]: 'cur' } });
        const lv = lvOf(x);
        R.step('coin', `抛硬币决定 ${x} 有几层：${U.range(lv, (i) => (i < lv - 1 ? '正' : lv === MAX ? '正' : '反')).join('、')}，得到 **${lv} 层**。`, { k: 'new', title: `插入 ${x}，${lv} 层`, v: { level: lv, '层': undefined, p: undefined } });
        list = [...list.slice(0, p + 1), { v: x, lv }, ...list.slice(p + 1)];
        R.step('link', `在每一层把它接到刚才记下的前驱后面。`, { k: 'swap', title: `插入 ${x}，${lv} 层`, hl: Object.fromEntries(U.range(lv, (l) => [key(l, x), 'cur'])), eh: Object.fromEntries(U.range(lv, (l) => [pre[l], 'cur'])) });
        path.length = 0;
        R.step(null, '插入完成。没有旋转，只改了相邻的几根指针。', { k: 'ok', title: `插入 ${x}，${lv} 层`, hl: Object.fromEntries(U.range(lv, (l) => [key(l, x), 'ok'])), v: { level: undefined } });
        return nums.map(() => null).concat([false, null, true, list.map((q) => q.v)]);
      },
    }],
  });

  /* ================= B+ 树 ================= */
  AF.add({
    id: 'bplus', title: 'B+ 树', cat: 'adv', tags: ['数据库索引', 'MySQL', '磁盘'],
    brief: '一个节点放很多个键，树就变得又矮又胖。数据全在叶子上，叶子之间用链表串起来。MySQL 的 InnoDB 索引就是它。',
    key: '==矮胖、数据全在叶子、叶子连成链表==。满了就从中间分裂，把中间的键交给父节点。',
    idea: `
      磁盘读一次很慢，但一次可以读一整页（InnoDB 是 16KB）。所以让一个节点正好占一页，放上千个键，三层就能存两千万行，查一行最多读三次磁盘。

      - **内部节点**只放键，用来指路。
      - **叶子节点**放全部数据，并且从左到右连成链表，范围查询找到起点后一路往右扫。

      **插入**：找到该去的叶子插进去。如果超过上限，就从中间**分裂**成两个：

      1. 叶子分裂：中间的键**复制**一份给父节点，叶子里仍保留。
      2. 内部节点分裂：中间的键**移动**到父节点，自己不保留。
      3. 根分裂了，就造一个新根，树长高一层。

      > B+ 树是从根往上长高的，所以所有叶子永远在同一层。
    `,
    cxh: '操作', cx: [['查找、插入、删除', 'O(log n)', 'O(n)', '以 m 为底，m 是每个节点的分叉数'], ['范围查询 k 行', 'O(log n + k)', 'O(1)', '沿叶子链表走']],
    traps: ['叶子分裂是复制，内部分裂是移动，别弄混。', '查找时等于内部节点的键要往**右**走，因为右边叶子的第一个键就是它。'],
    qa: [['MySQL 索引为什么用 B+ 树，不用红黑树？', '红黑树每个节点只有两个孩子，两千万数据约 25 层，最坏要读 25 次磁盘。B+ 树一个节点上千个分叉，三四层就够。'], ['为什么不用 B 树？', 'B 树的内部节点也存数据，一页能放的键就少了，树更高；而且范围查询要在树里来回走。B+ 树的叶子链表可以顺序扫。'], ['为什么不用哈希索引？', '哈希只支持等值查询，不支持范围、排序和最左前缀匹配。'], ['主键为什么建议自增？', '自增主键总是插在最右边的叶子，页分裂少；随机主键（如 UUID）会频繁触发中间页分裂，产生碎片。']],
    rel: ['rbtree', 'skiplist', 'bst'],
    demos: [{
      name: '插入与分裂', cls: 'BPlusTree', inputs: [{ key: 'nums', type: 'ints', label: '依次插入', def: [10, 20, 30, 40, 25, 50, 60, 15, 5, 35], min: 1, max: 12, lo: 0, hi: 99, uniq: true }], gen: () => ({ nums: U.uniq(11, 1, 99) }), presets: [['自增主键', { nums: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] }]],
      j: { ops: (i) => i.nums.map((x) => ['add', x]).concat([['scan'], ['height']]) }, noref: true,
      code: J`
class BPlusTree {
    static final int MAX = 3;                  // 每个节点最多 3 个键
    static class Node {
        List<Integer> keys = new ArrayList<>();
        List<Node> kids = new ArrayList<>();   // 叶子没有孩子
        Node next;                             // 叶子之间的链表
        boolean leaf() { return kids.isEmpty(); }
    }

    private Node root = new Node();
    private int up;                            // 分裂时交给父节点的键

    void add(int x) {
        Node right = insert(root, x);
        if (right != null) {                   // 根分裂，树长高
            Node r = new Node();               //@grow
            r.keys.add(up);                    //@grow
            r.kids.add(root);                  //@grow
            r.kids.add(right);                 //@grow
            root = r;                          //@grow
        }
    }

    private Node insert(Node n, int x) {
        int i = 0;
        while (i < n.keys.size() && x >= n.keys.get(i)) i++; //@find
        if (n.leaf()) {
            n.keys.add(i, x);                  //@leaf
        } else {
            Node right = insert(n.kids.get(i), x);           //@find
            if (right == null) return null;
            n.keys.add(i, up);                 //@take
            n.kids.add(i + 1, right);          //@take
        }
        return n.keys.size() > MAX ? split(n) : null;        //@full
    }

    private Node split(Node n) {
        int mid = n.keys.size() / 2, size = n.keys.size();
        Node r = new Node();
        up = n.keys.get(mid);
        if (n.leaf()) {                        // 复制上去，右边仍保留
            r.keys.addAll(n.keys.subList(mid, size));        //@splitLeaf
            r.next = n.next;                                 //@splitLeaf
            n.next = r;                                      //@splitLeaf
        } else {                               // 移动上去，自己不保留
            r.keys.addAll(n.keys.subList(mid + 1, size));    //@splitIn
            r.kids.addAll(n.kids.subList(mid + 1, size + 1)); //@splitIn
            n.kids.subList(mid + 1, size + 1).clear();       //@splitIn
        }
        n.keys.subList(mid, size).clear();
        return r;
    }

    /** 从最左边的叶子一路往右扫 */
    List<Integer> scan() {
        Node p = root;
        while (!p.leaf()) p = p.kids.get(0);
        List<Integer> res = new ArrayList<>();
        for (; p != null; p = p.next) res.addAll(p.keys);
        return res;
    }

    int height() {
        int h = 1;
        for (Node p = root; !p.leaf(); p = p.kids.get(0)) h++;
        return h;
    }
}`,
      run(R, { nums }) {
        let nid = 0; const mk = (leaf) => ({ id: 'b' + nid++, keys: [], kids: [], leaf });
        let root = mk(true);
        const kw = 31, gapL = 16;
        R.draw((h) => {
          const out = [], pos = {}; let x = 0, depth = 0; const leaves = [];
          const width = (n) => Math.max(1, n.keys.length) * kw + 10;
          (function lay(n, d) { depth = Math.max(depth, d); if (n.leaf) { const w = width(n); pos[n.id] = { x: x + w / 2, d, w }; x += w + gapL; leaves.push(n); return; } n.kids.forEach((k) => lay(k, d + 1)); const w = width(n); pos[n.id] = { x: (pos[n.kids[0].id].x + pos[n.kids[n.kids.length - 1].id].x) / 2, d, w }; })(root, 0);
          const Y = (d) => d * 74, cx = (x - gapL) / 2;
          (function dr(n) {
            const p = pos[n.id], X = p.x - cx, y = Y(p.d);
            out.push(S.box('bx' + n.id, X, y, p.w, 40, { c: 'card ' + ((h.nh && h.nh[n.id]) || ''), z: 1, rx: 8 }));
            n.keys.forEach((k, i) => out.push(S.cell((n.leaf ? 'lk' : 'ik') + k, X - p.w / 2 + 5 + kw / 2 + i * kw, y, k, { w: 28, h: 30, round: 5, fs: 14, c: (h.kh && h.kh[(n.leaf ? 'l' : 'i') + k]) || (n.leaf ? '' : 'o'), fk: h.from && h.from[(n.leaf ? 'l' : 'i') + k] })));
            n.kids.forEach((c, i) => { const q = pos[c.id], sx = X - p.w / 2 + 5 + i * kw; out.push(S.link('be' + c.id, Math.max(X - p.w / 2 + 4, Math.min(X + p.w / 2 - 4, sx)), y + 20, q.x - cx, Y(q.d) - 20, { c: (h.eh && h.eh[c.id]) || '', z: 0 })); dr(c); });
          })(root);
          leaves.slice(1).forEach((n, i) => { const a = pos[leaves[i].id], b = pos[n.id]; out.push(S.link('ll' + leaves[i].id, a.x - cx + a.w / 2, Y(a.d) + 9, b.x - cx - b.w / 2, Y(b.d) + 9, { arrow: 1, c: 'vis', p2: 1 })); });
          const need = nums.length * kw + nums.length * 0.6 * gapL;
          return [V.chips(nums.map((v, i) => ({ t: v, k: i, c: i === h.i ? 'cur' : i < h.i ? 'dim' : '' })), { id: 'q', label: '依次插入', w: 32, h: 30, fs: 14, gap: 5 }), AF.block(out, { ext: [-need / 2 - 20, -24, need / 2 + 20, 2 * 74 + 24] })];
        });
        R.step(null, '每个节点最多放 3 个键，放第 4 个就要分裂。橙色的是内部节点里用来指路的键。', { v: { MAX: 3 } });
        nums.forEach((x, i) => {
          const path = []; let n = root; const eh = {};
          while (!n.leaf) { let j = 0; while (j < n.keys.length && x >= n.keys[j]) j++; path.push([n, j]); n = n.kids[j]; eh[n.id] = 'cur'; }
          if (path.length) R.step('find', `插入 ${x}：按键的大小一路往下，找到该去的叶子。`, { i, eh, nh: { [n.id]: 'cur' }, v: { x } });
          let j = 0; while (j < n.keys.length && x >= n.keys[j]) j++; n.keys.splice(j, 0, x);
          R.step('leaf', `${x} 放进叶子，保持有序。`, { i, k: 'new', kh: { ['l' + x]: 'cur' }, nh: { [n.id]: 'cur' }, eh, from: { ['l' + x]: 'q:' + i }, v: { x } });
          while (n.keys.length > 3) {
            R.step('full', `这个节点有 4 个键，**超过上限 3**，要分裂。`, { i, k: 'bad', nh: { [n.id]: 'cur' } });
            const mid = n.keys.length >> 1, r = mk(n.leaf), upk = n.keys[mid];
            if (n.leaf) r.keys = n.keys.splice(mid); else { r.keys = n.keys.splice(mid + 1); n.keys.pop(); r.kids = n.kids.splice(mid + 1); }
            const par = path.pop(), was = n.leaf;
            if (par) { const [pn, pj] = par; pn.keys.splice(pj, 0, upk); pn.kids.splice(pj + 1, 0, r); }
            else { const nr = mk(false); nr.keys = [upk]; nr.kids = [n, r]; root = nr; }
            R.step((was ? 'splitLeaf' : 'splitIn') + (par ? ' take' : ' grow'), `从中间切开，${was ? `把 ${upk} **复制**一份交给${par ? '父节点' : '新的根'}，叶子里还留着` : `把 ${upk} **移动**到${par ? '父节点' : '新的根'}，自己不留`}。${par ? '' : '树长高一层，所有叶子仍在同一层。'}`, { i, k: 'swap', kh: { ['i' + upk]: 'cur', ...(was ? { ['l' + upk]: 'cmp' } : {}) }, from: { ['i' + upk]: was ? 'lk' + upk : null } });
            n = par ? par[0] : root;
          }
        });
        const all = []; let h = 1; for (let p = root; !p.leaf; p = p.kids[0]) h++; (function go(n) { if (n.leaf) all.push(...n.keys); else n.kids.forEach(go); })(root);
        R.step(null, `${nums.length} 个键只用了 ${h} 层。蓝色箭头是叶子链表，范围查询沿着它走就行。`, { i: nums.length, k: 'ok', v: { x: undefined } });
        return nums.map(() => null).concat([all, h]);
      },
    }],
  });

  /* ================= 布隆过滤器 ================= */
  const jhash = (s) => { let h = 0; for (const c of s) h = (Math.imul(31, h) + c.charCodeAt(0)) | 0; return h; };
  const SEEDS = [7, 31, 131], bloomAt = (s, i, m) => { let h = Math.imul(jhash(s), SEEDS[i]); h ^= h >>> 15; return (h & 0x7fffffff) % m; };
  AF.add({
    id: 'bloom', title: '布隆过滤器', cat: 'adv', tags: ['位图', '哈希', '缓存穿透'],
    brief: '用很小的空间回答“这个东西见过没有”。说没有，就一定没有；说有，可能是误会。',
    key: '==多个哈希把位置 1；查询时有一个 0 就一定不存在，全是 1 只能说可能存在==。',
    idea: `
      准备一个长度为 m 的位数组，全是 0，再选 k 个哈希函数。

      - **添加**：算出 k 个位置，全部设为 1。
      - **查询**：算出同样的 k 个位置。只要有一个是 0，说明从没添加过；全是 1，说明**可能**添加过，因为这些 1 也可能是别人留下的。

      > 典型用途是防止缓存穿透：查询数据库前先问布隆过滤器，说没有就直接返回，不打扰数据库。还有网页爬虫去重、垃圾邮件过滤。
    `,
    cxh: '操作', cx: [['添加、查询', 'O(k)', 'O(m)', 'k 是哈希函数个数，和元素数量无关']],
    traps: ['不能删除元素：把某一位清零，可能连累其他元素。需要删除时用计数布隆过滤器。', '元素数量超过预期后，误判率会迅速上升，需要重建更大的过滤器。'],
    qa: [['为什么说“没有”就一定没有？', '添加过的元素，它的 k 个位置一定都是 1，而且位只会从 0 变 1。所以只要看到一个 0，就说明没添加过。'], ['误判率和什么有关？', '约为 (1 - e^(-kn/m))^k。位数组越长误判越少；最优的 k = (m/n)·ln2。1% 误判率大约每个元素要 9.6 位。']],
    rel: ['hashmap', 'bits'],
    demos: [{
      name: '添加与查询', cls: 'BloomFilter', inputs: [{ key: 'words', type: 'strs', label: '依次添加', def: ['cat', 'dog', 'fox'], min: 1, max: 5, check: (a) => (a.some((w) => w.length > 6 || !/^[a-z]+$/.test(w)) ? '每个单词用 1 到 6 个小写字母' : '') }, { key: 'asks', type: 'strs', label: '依次查询', def: ['dog', 'owl', 'cow', 'tuna'], min: 1, max: 5, check: (a) => (a.some((w) => w.length > 6 || !/^[a-z]+$/.test(w)) ? '每个单词用 1 到 6 个小写字母' : '') }],
      gen: () => ({ words: U.range(3, () => U.str(3, 'abcdefg')), asks: U.range(4, () => U.str(3, 'abcdefg')) }),
      j: { ops: (i) => i.words.map((w) => ['add', w]).concat(i.asks.map((w) => ['mightContain', w])) }, noref: true,
      code: J`
class BloomFilter {
    private static final int M = 16;
    private static final int[] SEEDS = {7, 31, 131};     // 3 个哈希函数
    private final boolean[] bits = new boolean[M];       //@init

    private int hash(String s, int i) {
        int h = s.hashCode() * SEEDS[i];                 //@hash
        h ^= h >>> 15;                                   //@hash
        return (h & 0x7fffffff) % M;                     //@hash
    }

    void add(String s) {
        for (int i = 0; i < SEEDS.length; i++)
            bits[hash(s, i)] = true;                     //@set
    }

    boolean mightContain(String s) {
        for (int i = 0; i < SEEDS.length; i++)
            if (!bits[hash(s, i)]) return false;         //@zero
        return true;   // 可能存在                        //@maybe
    }
}`,
      run(R, { words, asks }) {
        const M = 16, bits = Array(M).fill(0), res = [], w = 34, X = (i) => i * w; const added = [];
        R.draw((h) => {
          const out = [];
          out.push(S.cell('word', X(7.5), -96, h.w || '', { w: 110, h: 40, round: 10, c: h.w ? h.wc || 'cur' : 'empty', fs: 18 }));
          if (h.w) [0, 1, 2].forEach((i) => { const p = bloomAt(h.w, i, M); out.push(S.link('ln' + i, X(7.5) + (i - 1) * 34, -76, X(p), -20, { arrow: 1, c: h.lc ? h.lc[i] : 'cur' })); });
          bits.forEach((b, i) => { out.push(S.cell('bit' + i, X(i), 0, b, { w: 30, h: 34, round: 5, c: (b ? 'one ' : 'zero ') + ((h.hl && h.hl[i]) || '') })); out.push(S.text('bi' + i, X(i), 27, i, { fs: 11, c: 'idx' })); });
          return [AF.block(out, { ext: [-20, -120, X(15) + 20, 36] }), V.chips(added.map((q) => ({ t: q, k: q })), { label: '真正添加过的', id: 'ad', c: 'vis' })];
        });
        R.step('init', '16 个二进制位，一开始全是 0。', {});
        for (const s of words) {
          const ps = [0, 1, 2].map((i) => bloomAt(s, i, M));
          R.step('hash', `添加 ${s}：三个哈希函数算出位置 ${ps.join('、')}。`, { w: s, v: { s, '位置': ps } });
          ps.forEach((p) => (bits[p] = 1)); if (!added.includes(s)) added.push(s); res.push(null);
          R.step('set', `把这几位都设成 1。`, { k: 'new', w: s, hl: Object.fromEntries(ps.map((p) => [p, 'cur'])) });
        }
        for (const s of asks) {
          const ps = [0, 1, 2].map((i) => bloomAt(s, i, M)), z = ps.findIndex((p) => !bits[p]);
          R.step('hash', `查询 ${s}：位置是 ${ps.join('、')}。`, { k: 'cmp', w: s, wc: 'cmp', lc: ['cmp', 'cmp', 'cmp'], v: { s, '位置': ps } });
          if (z >= 0) { res.push(false); R.step('zero', `第 ${ps[z]} 位是 0，${s} **一定没添加过**。`, { k: 'bad', w: s, wc: 'dim', lc: ps.map((_, i) => (i === z ? 'cur' : 'dim')), hl: { [ps[z]]: 'cur' } }); }
          else { const real = added.includes(s); res.push(true); R.step('maybe', real ? `三位都是 1，回答“可能存在”。它确实添加过。` : `三位都是 1，回答“可能存在”。但 ${s} 其实**没添加过**，这些 1 是别人留下的，这就是**误判**。`, { k: 'key', w: s, wc: real ? 'ok' : 'o', lc: ['ok', 'ok', 'ok'], hl: Object.fromEntries(ps.map((p) => [p, 'ok'])) }); }
        }
        R.step(null, '只用了 16 位，没有保存任何单词本身。', { k: 'ok', v: { s: undefined, '位置': undefined } });
        return res;
      },
    }],
  });
})();

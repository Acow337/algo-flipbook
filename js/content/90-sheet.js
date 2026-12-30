/* 速查表的内容。模板和集合用法会和其他 Java 代码一起编译、测试。 */
(function () {
  'use strict';
  const AF = window.AF, J = String.raw;

  AF.SHEET = {
    /* 数据范围 → 能接受的复杂度 */
    scale: [
      ['n ≤ 10', 'O(n!)', '全排列、暴力回溯', ['lc46', 'lc51']],
      ['n ≤ 20', 'O(2ⁿ)', '枚举子集、回溯加剪枝、状态压缩', ['lc78', 'lc39']],
      ['n ≤ 400', 'O(n³)', 'Floyd、区间动态规划', ['floyd']],
      ['n ≤ 5000', 'O(n²)', '二维动态规划、枚举两个端点', ['lc1143', 'lc72', 'lc5']],
      ['n ≤ 10⁵', 'O(n log n)', '排序、堆、二分、线段树', ['lc56', 'lc347', 'segtree']],
      ['n ≤ 10⁶', 'O(n)', '哈希、双指针、滑动窗口、单调栈、前缀和', ['lc3', 'lc84', 'lc560']],
      ['n ≥ 10⁹', 'O(log n)', '二分答案、快速幂、数学公式', ['lc875', 'fastpow']],
    ],

    /* 题目里的线索 → 先试哪一招 */
    clue: [
      ['数组已经有序', '二分查找', ['lc34', 'lc33', 'lc4']],
      ['求“最小的最大值”，或者答案越大越容易满足', '二分答案', ['lc875']],
      ['有没有见过、出现几次、凑成一对', '哈希表', ['lc1', 'lc49', 'lc128']],
      ['有序数组里找两个数，或从两端往中间收', '对撞指针', ['lc11', 'lc15', 'lc42']],
      ['原地删除、移动、分类', '同向指针', ['lc283', 'lc75']],
      ['最长或最短的连续一段，元素没有负数', '滑动窗口', ['lc3', 'lc76', 'lc438']],
      ['连续一段的和等于 k，元素可能有负数', '前缀和 + 哈希表', ['lc560', 'prefix']],
      ['固定窗口里的最大值', '单调队列', ['lc239']],
      ['右边第一个更大或更小的数', '单调栈', ['lc739', 'lc84', 'lc42']],
      ['括号配对、层层嵌套', '栈', ['lc20', 'lc394']],
      ['第 k 大、前 k 个、数据一直在来', '堆', ['lc215', 'lc347', 'lc295']],
      ['区间有重叠，要合并或安排', '按端点排序再扫描', ['lc56', 'greedy']],
      ['链表的中点、环、倒数第 k 个', '快慢指针', ['lc142', 'lc19', 'lc148']],
      ['链表的头可能被删掉或换掉', '哨兵节点', ['lc19', 'lc21', 'lc25']],
      ['一个节点的答案要看左右子树', '后序递归', ['lc104', 'lc543', 'lc124', 'lc236']],
      ['一层一层、最少几步、同时扩散', '广度优先搜索', ['lc102', 'lc994']],
      ['几块连在一起、能不能走到', '深度优先搜索或并查集', ['lc200', 'unionfind']],
      ['先做这个才能做那个', '拓扑排序', ['lc207', 'topo']],
      ['带权的最短路，权值没有负数', 'Dijkstra', ['dijkstra']],
      ['列出所有方案', '回溯', ['lc46', 'lc78', 'lc22', 'lc51']],
      ['有几种方案、最多最少、能不能，而且子问题重复', '动态规划', ['lc70', 'lc198', 'lc300', 'lc139']],
      ['每件东西选或不选，总量有限', '背包', ['lc416', 'lc322', 'knapsack']],
      ['比较两个字符串', '二维动态规划', ['lc1143', 'lc72']],
      ['每一步都选眼前最好的也不会错', '贪心', ['lc121', 'lc55', 'lc45', 'lc763']],
      ['大量单词，查前缀', '字典树', ['lc208']],
      ['一边修改一边查区间和', '树状数组、线段树', ['fenwick', 'segtree']],
      ['成对出现的互相抵消', '异或', ['lc136', 'bits']],
    ],

    /* 数据结构：按下标、查找、插入、删除 */
    ds: [
      ['array', '数组', 'O(1)', 'O(n)', 'O(n)', 'O(n)', '有序时查找是 O(log n)，末尾插入均摊 O(1)'],
      ['linkedlist', '链表', 'O(n)', 'O(n)', 'O(1)', 'O(1)', '插入和删除要先拿到前一个节点'],
      ['stack', '栈', '-', 'O(n)', 'O(1)', 'O(1)', '只在栈顶操作'],
      ['queue', '队列', '-', 'O(n)', 'O(1)', 'O(1)', '队尾进，队头出'],
      ['hashmap', '哈希表', '-', 'O(1)', 'O(1)', 'O(1)', '平均情况，全撞在一起时是 O(n)'],
      ['bst', '二叉搜索树', '-', 'O(h)', 'O(h)', 'O(h)', 'h 是树高，平衡时 log n，退化时 n'],
      ['rbtree', '红黑树、AVL', '-', 'O(log n)', 'O(log n)', 'O(log n)', 'TreeMap 用的是红黑树'],
      ['skiplist', '跳表', '-', 'O(log n)', 'O(log n)', 'O(log n)', '期望值'],
      ['bplus', 'B+ 树', '-', 'O(log n)', 'O(log n)', 'O(log n)', '树很矮，适合放在磁盘上'],
      ['heap', '堆', '-', 'O(n)', 'O(log n)', 'O(log n)', '看堆顶 O(1)，删除指的是删堆顶'],
      ['lc208', '字典树', '-', 'O(L)', 'O(L)', 'O(L)', 'L 是单词长度，和单词数量无关'],
    ],
    dsMore: [
      ['unionfind', '并查集', '查老大、合并', 'O(α(n))', '几乎就是 O(1)'],
      ['segtree', '线段树', '改一个数、查一段、改一段', 'O(log n)', '改一段要用懒标记'],
      ['fenwick', '树状数组', '改一个数、查前缀和', 'O(log n)', '代码比线段树短得多'],
      ['prefix', '前缀和', '查一段的和', 'O(1)', '预处理 O(n)，不能边改边查'],
      ['bloom', '布隆过滤器', '添加、查有没有', 'O(k)', 'k 是哈希函数个数，说“有”可能是误判'],
    ],

    /* 排序：最好、平均、最坏、空间、稳定 */
    sort: [
      ['bubble', '冒泡', 'O(n)', 'O(n²)', 'O(n²)', 'O(1)', 1, '没有交换就提前结束'],
      ['selection', '选择', 'O(n²)', 'O(n²)', 'O(n²)', 'O(1)', 0, '交换次数最少，最多 n - 1 次'],
      ['insertion', '插入', 'O(n)', 'O(n²)', 'O(n²)', 'O(1)', 1, '几乎有序或 n 很小时最快'],
      ['shell', '希尔', 'O(n log n)', '看增量', 'O(n²)', 'O(1)', 0, '插入排序的大步版'],
      ['quick', '快速', 'O(n log n)', 'O(n log n)', 'O(n²)', 'O(log n)', 0, '随机选基准，避开最坏情况'],
      ['mergesort', '归并', 'O(n log n)', 'O(n log n)', 'O(n log n)', 'O(n)', 1, '链表排序的首选'],
      ['heapsort', '堆', 'O(n log n)', 'O(n log n)', 'O(n log n)', 'O(1)', 0, '最坏也不慢，还不用额外空间'],
      ['counting', '计数', 'O(n + k)', 'O(n + k)', 'O(n + k)', 'O(n + k)', 1, 'k 是取值范围，不能太大'],
      ['bucket', '桶', 'O(n + k)', 'O(n + k)', 'O(n²)', 'O(n + k)', 1, '数据要分布均匀'],
      ['radix', '基数', 'O(d·n)', 'O(d·n)', 'O(d·n)', 'O(n)', 1, 'd 是位数，从低位排到高位'],
    ],

    /* 图 */
    graph: [
      ['bfs', '广度优先搜索', '无权图的最短路', 'O(V + E)', '队列，入队时就标记'],
      ['dfs', '深度优先搜索', '连通、找环、找路径', 'O(V + E)', '递归或栈'],
      ['topo', '拓扑排序', '有先后依赖的顺序，顺便判环', 'O(V + E)', '入度为 0 的先走'],
      ['dijkstra', 'Dijkstra', '一个点到其他点的最短路', 'O(E log V)', '边权不能是负数'],
      ['bellman', 'Bellman-Ford', '有负边的最短路', 'O(V·E)', '多松弛一轮还能变小，就有负环'],
      ['floyd', 'Floyd', '任意两点的最短路', 'O(V³)', '中转点写在最外层循环'],
      ['prim', 'Prim', '最小生成树', 'O(E log E)', '从一个点长大，适合稠密图'],
      ['kruskal', 'Kruskal', '最小生成树', 'O(E log E)', '边从小到大选，用并查集防环'],
    ],

    /* 递推式 */
    rec: [
      ['T(n) = T(n/2) + O(1)', 'O(log n)', '二分查找'],
      ['T(n) = T(n/2) + O(n)', 'O(n)', '快速选择的平均情况'],
      ['T(n) = 2T(n/2) + O(1)', 'O(n)', '遍历平衡二叉树'],
      ['T(n) = 2T(n/2) + O(n)', 'O(n log n)', '归并排序'],
      ['T(n) = T(n-1) + O(1)', 'O(n)', '反转链表的递归写法'],
      ['T(n) = T(n-1) + O(n)', 'O(n²)', '快速排序的最坏情况'],
      ['T(n) = 2T(n-1) + O(1)', 'O(2ⁿ)', '汉诺塔、枚举子集'],
    ],

    /* Java 容易踩的坑 */
    traps: [
      ['`Integer` 用 `==` 比的是引用，超出 -128 到 127 就会出错。', '用 `equals`，或者先拆箱成 `int`。'],
      ['`(l + r) / 2` 在下标很大时会溢出。', '写成 `l + (r - l) / 2`。'],
      ['比较器写 `a - b`，一正一负时可能溢出。', '写成 `Integer.compare(a, b)`。'],
      ['`int` 相乘先溢出，再赋给 `long` 已经晚了。', '先转换：`(long) a * b`。'],
      ['`dp` 用 `Integer.MAX_VALUE` 当无穷大，再加 1 就变成负数。', '用 `1_000_000_000`，或者先判断再加。'],
      ['负数取余的结果是负的，`-3 % 5` 等于 -3。', '写成 `((x % m) + m) % m`，或者 `Math.floorMod(x, m)`。'],
      ['`list.remove(1)` 删的是下标 1，不是数字 1。', '删数字用 `list.remove(Integer.valueOf(1))`。'],
      ['回溯时 `res.add(path)` 放进去的都是同一个列表。', '要复制一份：`res.add(new ArrayList<>(path))`。'],
      ['循环里用 `+=` 拼字符串，每次都整个复制，合起来是 O(n²)。', '用 `StringBuilder`。'],
      ['`Arrays.asList(int[])` 得到的是只装了一个数组的列表。', '用 `Integer[]`，或者自己循环添加。'],
      ['`PriorityQueue` 直接遍历不是从小到大的。', '只有一个个 `poll()` 才有序。'],
      ['`ArrayDeque` 不能放 `null`，层序遍历时放空节点会抛异常。', '放进去之前先判断。'],
      ["`'a' + 1` 的结果是 `int` 98。", "要字符就转回来：`(char) ('a' + 1)`。"],
      ['二维数组用 `clone()` 只复制了外层，里面的行还是同一个。', '每一行单独 `clone()`。'],
    ],

    /* 集合用法：stmts 里的代码会套进一个方法里编译，given 是方法参数 */
    api: [
      { cls: 'ApiList', name: '动态数组', use: 'ArrayList', given: 'int x', code: J`
List<Integer> list = new ArrayList<>();
list.add(x);                        // 加到末尾，均摊 O(1)
list.add(0, x);                     // 插到最前，O(n)
int v = list.get(0);                // O(1)
list.set(0, x);                     // 改
list.remove(list.size() - 1);       // 删末尾 O(1)
Collections.sort(list);
Collections.reverse(list);
int[] arr = list.stream().mapToInt(i -> i).toArray();` },
      { cls: 'ApiStack', name: '栈', use: 'ArrayDeque，不要用老的 Stack', given: 'int x', code: J`
Deque<Integer> st = new ArrayDeque<>();
st.push(x);                         // 压入
int top = st.peek();                // 只看栈顶
int out = st.pop();                 // 弹出，空了会抛异常
boolean none = st.isEmpty();        // 弹之前先问` },
      { cls: 'ApiQueue', name: '队列与双端队列', use: 'ArrayDeque', given: 'int x', code: J`
Queue<Integer> q = new ArrayDeque<>();
q.offer(x);                         // 入队
Integer head = q.peek();            // 看队头，空了是 null
Integer out = q.poll();             // 出队，空了是 null

Deque<Integer> dq = new ArrayDeque<>();
dq.offerFirst(x);  dq.offerLast(x);
dq.peekFirst();    dq.peekLast();
dq.pollFirst();    dq.pollLast();` },
      { cls: 'ApiHeap', name: '堆', use: 'PriorityQueue，默认最小的在堆顶', given: 'int x', code: J`
PriorityQueue<Integer> min = new PriorityQueue<>();
PriorityQueue<Integer> max =
    new PriorityQueue<>(Comparator.reverseOrder());
PriorityQueue<int[]> byCost =
    new PriorityQueue<>((a, b) -> Integer.compare(a[1], b[1]));
min.offer(x);                       // O(log n)
int least = min.peek();             // O(1)
int out = min.poll();               // O(log n)` },
      { cls: 'ApiMap', name: '哈希表', use: 'HashMap', given: 'String s, String key', code: J`
Map<String, Integer> cnt = new HashMap<>();
cnt.merge(s, 1, Integer::sum);      // 次数加 1
int c = cnt.getOrDefault(s, 0);     // 没有就当 0

Map<String, List<String>> groups = new HashMap<>();
groups.computeIfAbsent(key, k -> new ArrayList<>()).add(s);

for (Map.Entry<String, Integer> e : cnt.entrySet())
    System.out.println(e.getKey() + " " + e.getValue());` },
      { cls: 'ApiSet', name: '集合', use: 'HashSet', given: 'int x', code: J`
Set<Integer> seen = new HashSet<>();
if (!seen.add(x))                   // add 返回 false：早就有了
    System.out.println("重复");
boolean has = seen.contains(x);
seen.remove(x);` },
      { cls: 'ApiTree', name: '有序表', use: 'TreeMap、TreeSet，都是 O(log n)', given: 'int x, String s', code: J`
TreeMap<Integer, String> map = new TreeMap<>();
map.put(x, s);
Integer lo = map.floorKey(x);       // 不超过 x 的最大键
Integer hi = map.ceilingKey(x);     // 不小于 x 的最小键
int first = map.firstKey(), last = map.lastKey();
map.pollFirstEntry();               // 取出最小的

TreeSet<Integer> set = new TreeSet<>();
set.add(x);
Integer less = set.lower(x);        // 严格小于 x` },
      { cls: 'ApiString', name: '字符串', use: 'String、StringBuilder', given: 'String s, int l, int r, List<String> words', code: J`
char ch = s.charAt(l);
int k = ch - 'a';                   // 字母变下标 0 到 25
char[] cs = s.toCharArray();
String sub = s.substring(l, r);     // 左闭右开，O(r - l)

StringBuilder sb = new StringBuilder();
sb.append(ch).append(k);
sb.deleteCharAt(sb.length() - 1);   // 回溯时删掉最后一个
sb.reverse();
String t = sb.toString();
String joined = String.join(",", words);` },
      { cls: 'ApiArrays', name: '数组工具', use: 'Arrays', given: 'int[] a, int l, int r, int[][] intervals, List<int[]> res', code: J`
int[] dp = new int[a.length + 1];
Arrays.fill(dp, 1_000_000_000);
Arrays.sort(a);                     // O(n log n)
Arrays.sort(a, l, r);               // 只排 [l, r)
int[] part = Arrays.copyOfRange(a, l, r);
Arrays.sort(intervals, (p, q) -> Integer.compare(p[0], q[0]));
int[][] out = res.toArray(new int[0][]);
System.out.println(Arrays.toString(a));` },
    ],

    /* 能默写的模板。from: 直接用某一篇里的代码 */
    tpl: [
      { cls: 'LowerBound', name: '二分：第一个 ≥ x 的位置', say: '左闭右开，结束时 l 等于 r。', see: 'binsearch', code: J`
int lowerBound(int[] a, int x) {
    int l = 0, r = a.length;            // 答案在 [l, r]
    while (l < r) {
        int m = l + (r - l) / 2;
        if (a[m] < x) l = m + 1;        // m 太小，答案在右边
        else r = m;                     // m 可能就是答案
    }
    return l;                           // 全都小于 x 时是 a.length
}` },
      { cls: 'BinaryAnswer', name: '二分答案', say: '前面都不行，后面都行，找第一个行的。', see: 'lc875', code: J`
int firstOk(int lo, int hi, IntPredicate ok) {
    while (lo < hi) {
        int m = lo + (hi - lo) / 2;
        if (ok.test(m)) hi = m;         // 行，再试试更小的
        else lo = m + 1;
    }
    return lo;
}` },
      { cls: 'SlidingWindow', name: '滑动窗口', say: '右边进一个，不合法就从左边出，合法时更新答案。', see: 'lc3', code: J`
int longestUnique(String s) {
    int[] cnt = new int[128];
    int best = 0;
    for (int l = 0, r = 0; r < s.length(); r++) {
        cnt[s.charAt(r)]++;             // 右边进
        while (cnt[s.charAt(r)] > 1)    // 不合法
            cnt[s.charAt(l++)]--;       // 左边出
        best = Math.max(best, r - l + 1);
    }
    return best;
}` },
      { cls: 'PrefixSum', name: '前缀和 + 哈希表', say: '两个前缀和相减，就是中间那一段。先查再放。', see: 'lc560', code: J`
int countSum(int[] a, int k) {
    Map<Integer, Integer> seen = new HashMap<>();
    seen.put(0, 1);                     // 一个都不取
    int sum = 0, ans = 0;
    for (int x : a) {
        sum += x;
        ans += seen.getOrDefault(sum - k, 0);
        seen.merge(sum, 1, Integer::sum);
    }
    return ans;
}` },
      { cls: 'MonotonicStack', name: '单调栈：右边第一个更大的', say: '栈里放还没等到答案的下标。', see: 'lc739', code: J`
int[] nextGreater(int[] a) {
    int[] ans = new int[a.length];
    Arrays.fill(ans, -1);
    Deque<Integer> st = new ArrayDeque<>();
    for (int i = 0; i < a.length; i++) {
        while (!st.isEmpty() && a[st.peek()] < a[i])
            ans[st.pop()] = i;          // 等到了
        st.push(i);
    }
    return ans;
}` },
      { cls: 'TopK', name: '第 k 大', say: '小顶堆里只留 k 个，堆顶就是第 k 大。', see: 'lc215', code: J`
int kthLargest(int[] a, int k) {
    PriorityQueue<Integer> heap = new PriorityQueue<>();
    for (int x : a) {
        heap.offer(x);
        if (heap.size() > k) heap.poll();   // 挤掉最小的
    }
    return heap.peek();
}` },
      { cls: 'Linked', name: '反转链表、找中点', say: '反转：记、转、走。中点：快的走两步。', see: 'lc206', code: J`
ListNode reverse(ListNode head) {
    ListNode prev = null;
    while (head != null) {
        ListNode next = head.next;      // 先记住后面
        head.next = prev;               // 掉头
        prev = head;
        head = next;
    }
    return prev;
}

ListNode middle(ListNode head) {        // 偶数个时是靠右那个
    ListNode slow = head, fast = head;
    while (fast != null && fast.next != null) {
        slow = slow.next;
        fast = fast.next.next;
    }
    return slow;
}` },
      { cls: 'LevelOrder', name: '二叉树层序遍历', say: '先记住这一层有几个，再一个个出队。', see: 'lc102', code: J`
List<List<Integer>> levels(TreeNode root) {
    List<List<Integer>> res = new ArrayList<>();
    Queue<TreeNode> q = new ArrayDeque<>();
    if (root != null) q.offer(root);
    while (!q.isEmpty()) {
        List<Integer> row = new ArrayList<>();
        for (int i = q.size(); i > 0; i--) {
            TreeNode x = q.poll();
            row.add(x.val);
            if (x.left != null) q.offer(x.left);
            if (x.right != null) q.offer(x.right);
        }
        res.add(row);
    }
    return res;
}` },
      { cls: 'GridBfs', name: '网格最短路', say: '入队时就写上距离，不会重复进队。', see: 'bfs', code: J`
int minSteps(int[][] g) {               // 1 是墙，走不到返回 -1
    int m = g.length, n = g[0].length;
    if (g[0][0] == 1) return -1;
    int[][] dir = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};
    int[][] dist = new int[m][n];
    for (int[] row : dist) Arrays.fill(row, -1);
    Queue<int[]> q = new ArrayDeque<>();
    q.offer(new int[]{0, 0});
    dist[0][0] = 0;
    while (!q.isEmpty()) {
        int[] p = q.poll();
        for (int[] d : dir) {
            int r = p[0] + d[0], c = p[1] + d[1];
            if (r < 0 || r >= m || c < 0 || c >= n) continue;
            if (g[r][c] == 1 || dist[r][c] >= 0) continue;
            dist[r][c] = dist[p[0]][p[1]] + 1;
            q.offer(new int[]{r, c});
        }
    }
    return dist[m - 1][n - 1];
}` },
      { cls: 'Islands', name: '网格连通块', say: '找到一块就全部标记掉，数一共找到几次。', see: 'lc200', code: J`
int countIslands(char[][] g) {
    int cnt = 0;
    for (int r = 0; r < g.length; r++)
        for (int c = 0; c < g[0].length; c++)
            if (g[r][c] == '1') { cnt++; sink(g, r, c); }
    return cnt;
}

void sink(char[][] g, int r, int c) {
    if (r < 0 || r >= g.length || c < 0 || c >= g[0].length) return;
    if (g[r][c] != '1') return;
    g[r][c] = '0';                      // 走过就标记
    sink(g, r + 1, c);
    sink(g, r - 1, c);
    sink(g, r, c + 1);
    sink(g, r, c - 1);
}` },
      { cls: 'Backtrack', name: '回溯：子集与排列', say: '选、往下走、撤销。收答案时要复制。', see: 'lc78', code: J`
List<List<Integer>> res = new ArrayList<>();
List<Integer> path = new ArrayList<>();

void subsets(int[] a, int start) {      // 只往后选，不回头
    res.add(new ArrayList<>(path));
    for (int i = start; i < a.length; i++) {
        path.add(a[i]);
        subsets(a, i + 1);
        path.remove(path.size() - 1);
    }
}

void permute(int[] a, boolean[] used) { // 每次找没用过的
    if (path.size() == a.length) {
        res.add(new ArrayList<>(path));
        return;
    }
    for (int i = 0; i < a.length; i++) {
        if (used[i]) continue;
        used[i] = true;
        path.add(a[i]);
        permute(a, used);
        path.remove(path.size() - 1);
        used[i] = false;
    }
}` },
      { from: 'topo', name: '拓扑排序', say: '入度为 0 的先走，走完把后面的入度减 1。', see: 'topo' },
      { from: 'dijkstra', name: 'Dijkstra', say: '每次拿出最近的点，用它去更新邻居。', see: 'dijkstra' },
      { cls: 'Dsu', name: '并查集', say: '找老大时顺手把路压平。', see: 'unionfind', code: J`
int[] p;

void init(int n) {
    p = new int[n];
    for (int i = 0; i < n; i++) p[i] = i;
}

int find(int x) {
    return p[x] == x ? x : (p[x] = find(p[x]));
}

boolean union(int a, int b) {
    int x = find(a), y = find(b);
    if (x == y) return false;           // 本来就在一起
    p[x] = y;
    return true;
}` },
      { from: 'quick', name: '快速排序', say: '随机选基准，小的放左边，再排两边。', see: 'quick' },
      { from: 'mergesort', name: '归并排序', say: '先排好左右两半，再像拉链一样合起来。', see: 'mergesort' },
      { cls: 'Knapsack', name: '背包', say: '每件只能拿一次就倒着走，能拿无数次就正着走。', see: 'knapsack', code: J`
int once(int[] w, int[] v, int cap) {       // 0/1 背包
    int[] dp = new int[cap + 1];
    for (int i = 0; i < w.length; i++)
        for (int c = cap; c >= w[i]; c--)
            dp[c] = Math.max(dp[c], dp[c - w[i]] + v[i]);
    return dp[cap];
}

int unlimited(int[] w, int[] v, int cap) {  // 完全背包
    int[] dp = new int[cap + 1];
    for (int i = 0; i < w.length; i++)
        for (int c = w[i]; c <= cap; c++)
            dp[c] = Math.max(dp[c], dp[c - w[i]] + v[i]);
    return dp[cap];
}` },
      { cls: 'Lcs', name: '两个字符串的动态规划', say: '相等看左上角，不等看上面和左边。', see: 'lc1143', code: J`
int lcs(String s, String t) {
    int m = s.length(), n = t.length();
    int[][] dp = new int[m + 1][n + 1];
    for (int i = 1; i <= m; i++)
        for (int j = 1; j <= n; j++)
            dp[i][j] = s.charAt(i - 1) == t.charAt(j - 1)
                ? dp[i - 1][j - 1] + 1
                : Math.max(dp[i - 1][j], dp[i][j - 1]);
    return dp[m][n];
}` },
      { from: 'fenwick', name: '树状数组', say: '往回减 lowbit 是查，往前加 lowbit 是改。', see: 'fenwick' },
      { from: 'lc208', name: '字典树', say: '每个节点 26 个孩子，加一个“到这里是单词”的标记。', see: 'lc208' },
      { from: 'fastpow', name: '快速幂', say: '底数不断平方，指数是奇数时乘进结果。', see: 'fastpow' },
    ],
  };
})();

import java.lang.reflect.*;
import java.util.*;
import java.util.function.*;
import common.*;

/**
 * CrossCheck 覆盖不到的部分：
 * 1. 返回节点本身的题（142 环的入口、160 相交节点、236 最近公共祖先），要比较引用。
 * 2. 速查表里的模板，用随机数据和暴力解法对答案。
 */
public class ClassTests {
    static final Random RND = new Random(7);
    static int checks = 0, fails = 0;

    public static void main(String[] args) throws Exception {
        cycleEntry();
        intersection();
        lowestCommonAncestor();
        templates();
        apiSamples();
        System.out.println("单独测试：" + checks + " 项，失败 " + fails);
        if (fails > 0) System.exit(1);
    }

    // ---------- 142. 环形链表 II ----------
    static void cycleEntry() throws Exception {
        for (int n = 0; n <= 8; n++)
            for (int at = -1; at < n; at++) {
                ListNode[] v = new ListNode[n];
                for (int i = 0; i < n; i++) v[i] = new ListNode(i % 3); // 值有重复，只能靠引用判断
                for (int i = 0; i + 1 < n; i++) v[i].next = v[i + 1];
                if (at >= 0) v[n - 1].next = v[at];
                same("lc142 n=" + n + " at=" + at, at < 0 ? null : v[at], call("leetcode.p0142.Solution", "detectCycle", n == 0 ? null : v[0]));
            }
    }

    // ---------- 160. 相交链表 ----------
    static void intersection() throws Exception {
        for (int a = 0; a <= 5; a++)
            for (int b = 0; b <= 5; b++)
                for (int c = 0; c <= 4; c++) {
                    ListNode tail = c == 0 ? null : chain(c, null);
                    ListNode x = chain(a, tail), y = chain(b, tail);
                    same("lc160 " + a + "," + b + "," + c, tail, call("leetcode.p0160.Solution", "getIntersectionNode", x, y));
                }
    }

    static ListNode chain(int n, ListNode tail) {
        for (int i = 0; i < n; i++) tail = new ListNode(RND.nextInt(3), tail);
        return tail;
    }

    // ---------- 236. 最近公共祖先 ----------
    static void lowestCommonAncestor() throws Exception {
        for (int t = 0; t < 200; t++) {
            int n = 2 + RND.nextInt(10);
            TreeNode[] v = new TreeNode[n];
            int[] up = new int[n];
            v[0] = new TreeNode(0);
            up[0] = -1;
            for (int i = 1; i < n; i++) {
                v[i] = new TreeNode(i);
                while (true) { // 随机挂到一个有空位的节点下面
                    int p = RND.nextInt(i);
                    if (RND.nextBoolean() && v[p].left == null) { v[p].left = v[i]; up[i] = p; break; }
                    if (v[p].right == null) { v[p].right = v[i]; up[i] = p; break; }
                }
            }
            int p = RND.nextInt(n), q = (p + 1 + RND.nextInt(n - 1)) % n;
            Set<Integer> path = new HashSet<>();
            for (int i = p; i >= 0; i = up[i]) path.add(i);
            int w = q;
            while (!path.contains(w)) w = up[w];
            same("lc236", v[w], call("leetcode.p0236.Solution", "lowestCommonAncestor", v[0], v[p], v[q]));
        }
    }

    // ---------- 速查表模板 ----------
    static void templates() throws Exception {
        for (int t = 0; t < 300; t++) {
            int n = 1 + RND.nextInt(9);
            int[] a = ints(n, -5, 6), s = a.clone();
            Arrays.sort(s);

            int x = RND.nextInt(13) - 6, lb = 0;
            while (lb < n && s[lb] < x) lb++;
            eq("二分", lb, call("templates.LowerBound", "lowerBound", s, x));

            int first = RND.nextInt(20);
            eq("二分答案", first, call("templates.BinaryAnswer", "firstOk", 0, 19, (IntPredicate) (m -> m >= first)));

            StringBuilder sb = new StringBuilder();
            for (int i = 0; i < n; i++) sb.append((char) ('a' + RND.nextInt(4)));
            int best = 0;
            for (int i = 0; i < n; i++)
                for (int j = i + 1; j <= n; j++)
                    if (sb.substring(i, j).chars().distinct().count() == j - i) best = Math.max(best, j - i);
            eq("滑动窗口", best, call("templates.SlidingWindow", "longestUnique", sb.toString()));

            int k = RND.nextInt(9) - 4, cnt = 0;
            for (int i = 0; i < n; i++)
                for (int j = i, sum = 0; j < n; j++) { sum += a[j]; if (sum == k) cnt++; }
            eq("前缀和", cnt, call("templates.PrefixSum", "countSum", a, k));

            int[] ng = new int[n];
            for (int i = 0; i < n; i++) { ng[i] = -1; for (int j = i + 1; j < n; j++) if (a[j] > a[i]) { ng[i] = j; break; } }
            eq("单调栈", Arrays.toString(ng), Arrays.toString((int[]) call("templates.MonotonicStack", "nextGreater", (Object) a.clone())));

            int kth = 1 + RND.nextInt(n);
            eq("第 k 大", s[n - kth], call("templates.TopK", "kthLargest", a.clone(), kth));

            eq("找中点", a[n / 2], ((ListNode) call("templates.Linked", "middle", list(a))).val);
            int[] back = new int[n];
            ListNode h = (ListNode) call("templates.Linked", "reverse", list(a));
            for (int i = 0; i < n; i++, h = h.next) back[n - 1 - i] = h.val;
            eq("反转链表", Arrays.toString(a), Arrays.toString(back));
            eq("反转链表结尾", null, h);

            TreeNode root = null;
            for (int v : a) root = insert(root, v);
            List<List<Integer>> rows = new ArrayList<>();
            byDepth(root, 0, rows);
            eq("层序遍历", rows, call("templates.LevelOrder", "levels", root));

            grid(1 + RND.nextInt(5), 1 + RND.nextInt(5));

            int[] u = new int[1 + RND.nextInt(5)];
            for (int i = 0; i < u.length; i++) u[i] = i + 1;
            Object bt = make("templates.Backtrack");
            on(bt, "subsets", u, 0);
            distinct("子集", 1 << u.length, field(bt, "res"));
            bt = make("templates.Backtrack");
            on(bt, "permute", u, new boolean[u.length]);
            int f = 1;
            for (int i = 2; i <= u.length; i++) f *= i;
            distinct("排列", f, field(bt, "res"));

            dsu(2 + RND.nextInt(8));
            bags();

            String p = word(RND.nextInt(7)), q = word(RND.nextInt(7));
            eq("最长公共子序列", lcs(p, q), call("templates.Lcs", "lcs", p, q));
        }
        eq("层序遍历空树", List.of(), call("templates.LevelOrder", "levels", (Object) null));
    }

    static void grid(int m, int n) throws Exception {
        int[][] g = new int[m][n];
        char[][] c = new char[m][n];
        for (int i = 0; i < m; i++) for (int j = 0; j < n; j++) { g[i][j] = RND.nextInt(3) == 0 ? 1 : 0; c[i][j] = g[i][j] == 1 ? '0' : '1'; }
        // 用反复松弛当对照答案
        int inf = 1 << 20;
        int[][] d = new int[m][n];
        for (int[] row : d) Arrays.fill(row, inf);
        if (g[0][0] == 0) d[0][0] = 0;
        int[] id = new int[m * n];
        for (int i = 0; i < m * n; i++) id[i] = i;
        for (int round = 0; round < m * n; round++)
            for (int i = 0; i < m; i++) for (int j = 0; j < n; j++) for (int[] v : new int[][]{{1, 0}, {-1, 0}, {0, 1}, {0, -1}}) {
                int r = i + v[0], k = j + v[1];
                if (g[i][j] == 1 || r < 0 || r >= m || k < 0 || k >= n || g[r][k] == 1) continue;
                d[i][j] = Math.min(d[i][j], d[r][k] + 1);
                id[i * n + j] = Math.min(id[i * n + j], id[r * n + k]);
            }
        eq("网格最短路", d[m - 1][n - 1] >= inf ? -1 : d[m - 1][n - 1], call("templates.GridBfs", "minSteps", (Object) g));
        Set<Integer> blocks = new HashSet<>();
        for (int i = 0; i < m; i++) for (int j = 0; j < n; j++) if (g[i][j] == 0) blocks.add(id[i * n + j]);
        eq("网格连通块", blocks.size(), call("templates.Islands", "countIslands", (Object) c));
    }

    static void dsu(int n) throws Exception {
        Object d = make("templates.Dsu");
        on(d, "init", n);
        int[] c = new int[n];
        for (int i = 0; i < n; i++) c[i] = i;
        for (int t = 0; t < n; t++) {
            int a = RND.nextInt(n), b = RND.nextInt(n), x = c[a], y = c[b];
            eq("并查集合并", x != y, on(d, "union", a, b));
            for (int i = 0; i < n; i++) if (c[i] == x) c[i] = y;
        }
        for (int i = 0; i < n; i++) for (int j = 0; j < n; j++) eq("并查集查找", c[i] == c[j], on(d, "find", i).equals(on(d, "find", j)));
    }

    static void bags() throws Exception {
        int n = 1 + RND.nextInt(5), cap = RND.nextInt(12);
        int[] w = ints(n, 1, 6), v = ints(n, 1, 9);
        int best = 0;
        for (int m = 0; m < 1 << n; m++) {
            int sw = 0, sv = 0;
            for (int i = 0; i < n; i++) if ((m >> i & 1) == 1) { sw += w[i]; sv += v[i]; }
            if (sw <= cap) best = Math.max(best, sv);
        }
        eq("0/1 背包", best, call("templates.Knapsack", "once", w, v, cap));
        eq("完全背包", many(w, v, 0, cap), call("templates.Knapsack", "unlimited", w, v, cap));
    }

    static int many(int[] w, int[] v, int i, int cap) {
        if (i == w.length) return 0;
        int best = 0;
        for (int k = 0; k * w[i] <= cap; k++) best = Math.max(best, k * v[i] + many(w, v, i + 1, cap - k * w[i]));
        return best;
    }

    static int lcs(String a, String b) {
        if (a.isEmpty() || b.isEmpty()) return 0;
        if (a.charAt(0) == b.charAt(0)) return 1 + lcs(a.substring(1), b.substring(1));
        return Math.max(lcs(a.substring(1), b), lcs(a, b.substring(1)));
    }

    // 集合用法：每段都真的跑一遍，不抛异常就算通过
    static void apiSamples() throws Exception {
        java.io.PrintStream out = System.out;
        System.setOut(new java.io.PrintStream(java.io.OutputStream.nullOutputStream()));
        try {
            for (String c : new String[]{"ApiList", "ApiStack", "ApiQueue", "ApiHeap", "ApiSet"}) { on(make("templates." + c), "demo", 5); checks++; }
            on(make("templates.ApiMap"), "demo", "a", "b");
            on(make("templates.ApiTree"), "demo", 5, "a");
            on(make("templates.ApiString"), "demo", "hello", 1, 3, List.of("x", "y"));
            on(make("templates.ApiArrays"), "demo", new int[]{3, 1, 2}, 0, 2, new int[][]{{2, 3}, {1, 4}}, new ArrayList<>(List.of(new int[]{1, 2})));
            checks += 4;
        } finally { System.setOut(out); }
    }

    // ---------- 小工具 ----------
    static Object make(String cls) throws Exception {
        Constructor<?> c = Class.forName(cls).getDeclaredConstructor();
        c.setAccessible(true);
        return c.newInstance();
    }

    static Object on(Object self, String name, Object... a) throws Exception {
        for (Method m : self.getClass().getDeclaredMethods())
            if (m.getName().equals(name) && m.getParameterCount() == a.length) { m.setAccessible(true); return m.invoke(self, a); }
        throw new NoSuchMethodException(self.getClass() + "." + name);
    }

    static Object call(String cls, String name, Object... a) throws Exception { return on(make(cls), name, a); }

    static Object field(Object self, String name) throws Exception {
        Field f = self.getClass().getDeclaredField(name);
        f.setAccessible(true);
        return f.get(self);
    }

    static int[] ints(int n, int lo, int hi) { return RND.ints(n, lo, hi + 1).toArray(); }

    static String word(int n) {
        StringBuilder s = new StringBuilder();
        for (int i = 0; i < n; i++) s.append((char) ('a' + RND.nextInt(3)));
        return s.toString();
    }

    static ListNode list(int[] a) {
        ListNode h = null;
        for (int i = a.length - 1; i >= 0; i--) h = new ListNode(a[i], h);
        return h;
    }

    static TreeNode insert(TreeNode x, int v) {
        if (x == null) return new TreeNode(v);
        if (v < x.val) x.left = insert(x.left, v); else x.right = insert(x.right, v);
        return x;
    }

    static void byDepth(TreeNode x, int d, List<List<Integer>> rows) {
        if (x == null) return;
        if (rows.size() == d) rows.add(new ArrayList<>());
        rows.get(d).add(x.val);
        byDepth(x.left, d + 1, rows);
        byDepth(x.right, d + 1, rows);
    }

    static void distinct(String what, int want, Object list) {
        eq(what + "个数", want, ((List<?>) list).size());
        eq(what + "不重复", want, new HashSet<Object>((List<?>) list).size());
    }

    static void eq(String what, Object want, Object got) {
        checks++;
        if (!Objects.equals(want, got)) { if (fails++ < 10) System.out.println("  ✗ " + what + "：应该是 " + want + "，得到 " + got); }
    }

    static void same(String what, Object want, Object got) {
        checks++;
        if (want != got) { if (fails++ < 10) System.out.println("  ✗ " + what + "：返回的不是同一个节点"); }
    }
}

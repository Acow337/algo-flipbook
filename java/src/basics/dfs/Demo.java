package basics.dfs;

import java.util.*;

// 深度优先搜索：走到黑再回头
// 标记 → 逐个邻居递归 → 自动回退。找连通块、找环、枚举路径都用它。
class Demo {
    List<Integer> dfs(List<List<Integer>> adj, int start) {
        List<Integer> order = new ArrayList<>();
        go(adj, start, new boolean[adj.size()], order);
        return order;
    }

    void go(List<List<Integer>> adj, int u, boolean[] seen, List<Integer> order) {
        seen[u] = true;
        order.add(u);
        for (int v : adj.get(u)) {
            if (seen[v]) continue;
            go(adj, v, seen, order);
        }
    }
}

package basics.bellman;

import java.util.*;

// Bellman-Ford 最短路：一轮轮松弛
// 所有边松弛 n-1 轮。第 n 轮还能变短，就说明有负环。
class Demo {
    static final int INF = 1_000_000_000;

    /** 有负环时返回 null */
    int[] bellmanFord(int n, int[][] edges, int src) {
        int[] dist = new int[n];
        Arrays.fill(dist, INF);
        dist[src] = 0;
        for (int round = 1; round < n; round++) {
            boolean changed = false;
            for (int[] e : edges) {
                int a = e[0], b = e[1], w = e[2];
                if (dist[a] < INF && dist[a] + w < dist[b]) {
                    dist[b] = dist[a] + w;
                    changed = true;
                }
            }
            if (!changed) return dist;  // 提前稳定
        }
        for (int[] e : edges)
            if (dist[e[0]] < INF && dist[e[0]] + e[2] < dist[e[1]])
                return null;  // 还能更短：有负环
        return dist;
    }
}

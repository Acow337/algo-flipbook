package basics.dijkstra;

import java.util.*;

// Dijkstra 最短路：优先队列版
// 挑最近的未确定点 → 定下来 → 松弛它的邻居。前提是没有负权边。
class Demo {
    static final int INF = 1_000_000_000;

    int[] dijkstra(int n, int[][] edges, int src) {
        List<List<int[]>> g = new ArrayList<>();
        for (int i = 0; i < n; i++) g.add(new ArrayList<>());
        for (int[] e : edges) g.get(e[0]).add(new int[]{e[1], e[2]});

        int[] dist = new int[n];
        Arrays.fill(dist, INF);
        dist[src] = 0;
        PriorityQueue<int[]> pq =
            new PriorityQueue<>((a, b) -> Integer.compare(a[1], b[1]));
        pq.offer(new int[]{src, 0});
        while (!pq.isEmpty()) {
            int[] top = pq.poll();
            int u = top[0];
            if (top[1] > dist[u]) continue;  // 旧记录
            for (int[] e : g.get(u)) {
                int v = e[0], nd = dist[u] + e[1];
                if (nd < dist[v]) {
                    dist[v] = nd;
                    pq.offer(new int[]{v, nd});
                }
            }
        }
        return dist;
    }
}

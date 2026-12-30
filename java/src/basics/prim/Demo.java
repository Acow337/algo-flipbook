package basics.prim;

import java.util.*;

// Prim 最小生成树：给村子通电
// 从一个点长出一棵树，每次加一条“树内到树外”最便宜的边。和 Dijkstra 只差一处：比的是边长，不是到起点的距离。
class Demo {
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
        pq.offer(new int[]{0, 0});
        int total = 0, count = 0;
        while (!pq.isEmpty() && count < n) {
            int[] top = pq.poll();
            int u = top[0];
            if (in[u]) continue;  // 已经通电
            in[u] = true;
            total += top[1];
            count++;
            for (int[] e : g.get(u))
                if (!in[e[0]]) pq.offer(e);
        }
        return count == n ? total : -1;
    }
}

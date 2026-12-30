package basics.bfs;

import java.util.*;

// 广度优先搜索：一圈圈往外扩
// 用队列，进队时就标记。第一次到达某个点时走过的步数，就是最短距离。
class Demo {
    int[] bfs(List<List<Integer>> adj, int start) {
        int[] dist = new int[adj.size()];
        Arrays.fill(dist, -1);  // -1 表示没到过
        Queue<Integer> q = new ArrayDeque<>();
        q.offer(start);
        dist[start] = 0;
        while (!q.isEmpty()) {
            int u = q.poll();
            for (int v : adj.get(u)) {
                if (dist[v] != -1) continue;
                dist[v] = dist[u] + 1;
                q.offer(v);
            }
        }
        return dist;
    }
}

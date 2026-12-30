package basics.topo;

import java.util.*;

// 拓扑排序：起床穿衣服
// 反复取入度为 0 的点，删掉它发出的边。最后取出的点不够 n 个，说明有环。
class Demo {
    int[] topoSort(int n, int[][] edges) {
        int[] in = new int[n];
        List<List<Integer>> adj = new ArrayList<>();
        for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
        for (int[] e : edges) {
            adj.get(e[0]).add(e[1]);
            in[e[1]]++;
        }
        Queue<Integer> q = new ArrayDeque<>();
        for (int i = 0; i < n; i++)
            if (in[i] == 0) q.offer(i);
        int[] order = new int[n];
        int k = 0;
        while (!q.isEmpty()) {
            int u = q.poll();
            order[k++] = u;
            for (int v : adj.get(u))
                if (--in[v] == 0) q.offer(v);
        }
        return Arrays.copyOf(order, k); // k < n 说明有环
    }
}

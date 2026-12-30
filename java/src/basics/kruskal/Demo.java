package basics.kruskal;

import java.util.*;

// Kruskal 最小生成树：从最短的开始挑
// 边从小到大，不成环就选。判断成环用并查集。
class Demo {
    int kruskal(int n, int[][] edges) {
        int[][] es = edges.clone();
        Arrays.sort(es, (a, b) -> Integer.compare(a[2], b[2]));
        int[] parent = new int[n];
        for (int i = 0; i < n; i++) parent[i] = i;
        int total = 0, count = 0;
        for (int[] e : es) {
            int a = find(parent, e[0]), b = find(parent, e[1]);
            if (a == b) continue;  // 会成环
            parent[a] = b;
            total += e[2];
            if (++count == n - 1) break;
        }
        return count == n - 1 ? total : -1;
    }

    int find(int[] parent, int x) {
        return parent[x] == x ? x : (parent[x] = find(parent, parent[x]));
    }
}

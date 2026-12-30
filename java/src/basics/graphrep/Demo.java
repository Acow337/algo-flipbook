package basics.graphrep;

import java.util.*;

// 图的两种存法：边加边，两张表同时变
// 边少用邻接表，边多或要频繁查两点关系用邻接矩阵。力扣上绝大多数题用邻接表。
class Demo {
    List<List<Integer>> build(int n, int[][] edges) {
        boolean[][] matrix = new boolean[n][n];
        List<List<Integer>> adj = new ArrayList<>();
        for (int i = 0; i < n; i++)
            adj.add(new ArrayList<>());
        for (int[] e : edges) {
            int a = e[0], b = e[1];
            matrix[a][b] = matrix[b][a] = true;
            adj.get(a).add(b);
            adj.get(b).add(a);  // 无向图要加两次
        }
        return adj;
    }
}

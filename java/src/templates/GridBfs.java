package templates;

import java.util.*;

// 网格最短路。入队时就写上距离，不会重复进队。
class GridBfs {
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
    }
}

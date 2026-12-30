package basics.floyd;

import java.util.*;

// Floyd 多源最短路：逐个开放中转站
// 最外层枚举中转点 k：d[i][j] = min(d[i][j], d[i][k] + d[k][j])。
class Demo {
    static final int INF = 1_000_000_000;

    int[][] floyd(int n, int[][] edges) {
        int[][] d = new int[n][n];
        for (int[] row : d) Arrays.fill(row, INF);
        for (int i = 0; i < n; i++) d[i][i] = 0;
        for (int[] e : edges) d[e[0]][e[1]] = e[2];
        for (int k = 0; k < n; k++)
            for (int i = 0; i < n; i++)
                for (int j = 0; j < n; j++)
                    if (d[i][k] < INF && d[k][j] < INF
                            && d[i][k] + d[k][j] < d[i][j])
                        d[i][j] = d[i][k] + d[k][j];
        return d;
    }
}

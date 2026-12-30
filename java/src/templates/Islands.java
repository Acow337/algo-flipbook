package templates;

import java.util.*;

// 网格连通块。找到一块就全部标记掉，数一共找到几次。
class Islands {
    int countIslands(char[][] g) {
        int cnt = 0;
        for (int r = 0; r < g.length; r++)
            for (int c = 0; c < g[0].length; c++)
                if (g[r][c] == '1') { cnt++; sink(g, r, c); }
        return cnt;
    }

    void sink(char[][] g, int r, int c) {
        if (r < 0 || r >= g.length || c < 0 || c >= g[0].length) return;
        if (g[r][c] != '1') return;
        g[r][c] = '0';                      // 走过就标记
        sink(g, r + 1, c);
        sink(g, r - 1, c);
        sink(g, r, c + 1);
        sink(g, r, c - 1);
    }
}

package leetcode.p0051;

import java.util.*;

// 51. N 皇后：找第一个放法
// https://leetcode.cn/problems/n-queens/
// 一行放一个，逐行往下。用三个数组记录列和两个方向的斜线有没有被占。
class Solution {
    private final List<List<String>> res = new ArrayList<>();
    private boolean[] col, diag, anti;  // 列、↘ 斜线、↙ 斜线
    private int[] queen;                // queen[r] = 第 r 行放在哪一列

    public List<List<String>> solveNQueens(int n) {
        col = new boolean[n];
        diag = new boolean[2 * n];  // r - c + n
        anti = new boolean[2 * n];  // r + c
        queen = new int[n];
        dfs(0, n);
        return res;
    }

    private void dfs(int r, int n) {
        if (r == n) { res.add(draw(n)); return; }
        for (int c = 0; c < n; c++) {
            if (col[c] || diag[r - c + n] || anti[r + c]) continue;
            queen[r] = c;
            col[c] = diag[r - c + n] = anti[r + c] = true;
            dfs(r + 1, n);
            col[c] = diag[r - c + n] = anti[r + c] = false;
        }
    }

    private List<String> draw(int n) {
        List<String> b = new ArrayList<>();
        for (int c : queen) {
            char[] row = new char[n];
            Arrays.fill(row, '.');
            row[c] = 'Q';
            b.add(new String(row));
        }
        return b;
    }
}

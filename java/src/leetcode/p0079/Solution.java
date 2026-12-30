package leetcode.p0079;

import java.util.*;

// 79. 单词搜索：走一条路
// https://leetcode.cn/problems/word-search/
// 网格 DFS + 回溯。走过的格子临时改成 #，退回来时改回去。
class Solution {
    public boolean exist(char[][] board, String word) {
        for (int r = 0; r < board.length; r++)
            for (int c = 0; c < board[0].length; c++)
                if (dfs(board, word, r, c, 0)) return true;
        return false;
    }

    private boolean dfs(char[][] b, String w, int r, int c, int k) {
        if (r < 0 || r >= b.length || c < 0 || c >= b[0].length
                || b[r][c] != w.charAt(k)) return false;
        if (k == w.length() - 1) return true;
        char keep = b[r][c];
        b[r][c] = '#';  // 占住，防止回头
        boolean ok = dfs(b, w, r + 1, c, k + 1)
                || dfs(b, w, r - 1, c, k + 1)
                || dfs(b, w, r, c + 1, k + 1)
                || dfs(b, w, r, c - 1, k + 1);
        b[r][c] = keep;  // 退回时恢复
        return ok;
    }
}

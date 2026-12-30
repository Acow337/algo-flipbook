package leetcode.p0062;

import java.util.*;

// 62. 不同路径：从上面来，从左边来
// https://leetcode.cn/problems/unique-paths/
// 到一个格子，只能从上面或左边来，两边的路数相加。
class Solution {
    public int uniquePaths(int m, int n) {
        int[][] dp = new int[m][n];
        for (int r = 0; r < m; r++)
            for (int c = 0; c < n; c++)
                if (r == 0 || c == 0) dp[r][c] = 1;
                else dp[r][c] = dp[r - 1][c] + dp[r][c - 1];
        return dp[m - 1][n - 1];
    }
}

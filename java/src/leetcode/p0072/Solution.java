package leetcode.p0072;

import java.util.*;

// 72. 编辑距离：填表
// https://leetcode.cn/problems/edit-distance/
// 最后一个字母一样就不用动，左上角直接抄下来；不一样，就在替换（左上）、删除（上）、插入（左）里挑最少的，再加 1。
class Solution {
    public int minDistance(String word1, String word2) {
        int m = word1.length(), n = word2.length();
        int[][] dp = new int[m + 1][n + 1];
        for (int i = 0; i <= m; i++) dp[i][0] = i;  // 全删
        for (int j = 0; j <= n; j++) dp[0][j] = j;  // 全插
        for (int i = 1; i <= m; i++)
            for (int j = 1; j <= n; j++)
                if (word1.charAt(i - 1) == word2.charAt(j - 1))
                    dp[i][j] = dp[i - 1][j - 1];
                else
                    dp[i][j] = 1 + Math.min(dp[i - 1][j - 1],
                            Math.min(dp[i - 1][j], dp[i][j - 1]));
        return dp[m][n];
    }
}

package leetcode.p1143;

import java.util.*;

// 1143. 最长公共子序列：填表
// https://leetcode.cn/problems/longest-common-subsequence/
// 最后一个字母一样，就从左上角 +1；不一样，就取上面和左边较大的。
class Solution {
    public int longestCommonSubsequence(String text1, String text2) {
        int m = text1.length(), n = text2.length();
        int[][] dp = new int[m + 1][n + 1];
        for (int i = 1; i <= m; i++)
            for (int j = 1; j <= n; j++)
                if (text1.charAt(i - 1) == text2.charAt(j - 1))
                    dp[i][j] = dp[i - 1][j - 1] + 1;
                else
                    dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
        return dp[m][n];
    }
}

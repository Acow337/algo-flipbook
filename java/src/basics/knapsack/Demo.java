package basics.knapsack;

import java.util.*;

// 背包问题：0/1 背包：二维表
// dp[i][j] = 前 i 件、容量 j 的最大价值 = max(不拿, 拿)。压成一维后：每件只能拿一次就倒着算，可以重复拿就正着算。
class Demo {
    int knapsack(int[] w, int[] v, int cap) {
        int n = w.length;
        int[][] dp = new int[n + 1][cap + 1];
        for (int i = 1; i <= n; i++) {
            for (int j = 0; j <= cap; j++) {
                dp[i][j] = dp[i - 1][j];  // 不拿
                if (j >= w[i - 1])
                    dp[i][j] = Math.max(dp[i][j],
                        dp[i - 1][j - w[i - 1]] + v[i - 1]); // 拿
            }
        }
        return dp[n][cap];
    }
}

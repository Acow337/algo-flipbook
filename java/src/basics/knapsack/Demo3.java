package basics.knapsack;

import java.util.*;

// 背包问题：完全背包：一维正序
// dp[i][j] = 前 i 件、容量 j 的最大价值 = max(不拿, 拿)。压成一维后：每件只能拿一次就倒着算，可以重复拿就正着算。
class Demo3 {
    int knapsack(int[] w, int[] v, int cap) {
        int[] dp = new int[cap + 1];
        for (int i = 0; i < w.length; i++)
            for (int j = w[i]; j <= cap; j++)  // 从小到大
                dp[j] = Math.max(dp[j], dp[j - w[i]] + v[i]);
        return dp[cap];
    }
}

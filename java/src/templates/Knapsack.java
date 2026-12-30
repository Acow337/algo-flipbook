package templates;

import java.util.*;

// 背包。每件只能拿一次就倒着走，能拿无数次就正着走。
class Knapsack {
    int once(int[] w, int[] v, int cap) {       // 0/1 背包
        int[] dp = new int[cap + 1];
        for (int i = 0; i < w.length; i++)
            for (int c = cap; c >= w[i]; c--)
                dp[c] = Math.max(dp[c], dp[c - w[i]] + v[i]);
        return dp[cap];
    }

    int unlimited(int[] w, int[] v, int cap) {  // 完全背包
        int[] dp = new int[cap + 1];
        for (int i = 0; i < w.length; i++)
            for (int c = w[i]; c <= cap; c++)
                dp[c] = Math.max(dp[c], dp[c - w[i]] + v[i]);
        return dp[cap];
    }
}

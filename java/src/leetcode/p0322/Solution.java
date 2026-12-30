package leetcode.p0322;

import java.util.*;

// 322. 零钱兑换：最后一枚是谁
// https://leetcode.cn/problems/coin-change/
// 假设最后一枚是 c，前面就要凑 i − c。每种硬币都试一次，取最少的再加 1。
class Solution {
    public int coinChange(int[] coins, int amount) {
        int[] dp = new int[amount + 1];  // dp[i]：凑 i 元最少几枚
        Arrays.fill(dp, amount + 1);     // 当作无穷大
        dp[0] = 0;
        for (int i = 1; i <= amount; i++)
            for (int c : coins)
                if (c <= i)
                    dp[i] = Math.min(dp[i], dp[i - c] + 1);
        return dp[amount] > amount ? -1 : dp[amount];
    }
}

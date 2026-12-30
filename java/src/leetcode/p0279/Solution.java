package leetcode.p0279;

import java.util.*;

// 279. 完全平方数：拼正方形
// https://leetcode.cn/problems/perfect-squares/
// 就是零钱兑换，硬币换成了 1、4、9、16……
class Solution {
    public int numSquares(int n) {
        int[] dp = new int[n + 1];
        for (int i = 1; i <= n; i++) {
            dp[i] = i;  // 最差：全用 1
            for (int k = 1; k * k <= i; k++)
                dp[i] = Math.min(dp[i], dp[i - k * k] + 1);
        }
        return dp[n];
    }
}

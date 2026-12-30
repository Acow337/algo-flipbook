package basics.dp;

import java.util.*;

// 动态规划入门：3 填表
// 动态规划 = 递归 + 不重复算。五步：定义状态 → 写转移 → 定初值 → 定顺序 → 找答案。
class Demo3 {
    int fib(int n) {
        int[] dp = new int[n + 1];
        dp[1] = 1;
        for (int i = 2; i <= n; i++) {
            dp[i] = dp[i - 1] + dp[i - 2];
        }
        return dp[n];
    }
}

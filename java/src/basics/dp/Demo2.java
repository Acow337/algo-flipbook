package basics.dp;

import java.util.*;

// 动态规划入门：2 记忆化
// 动态规划 = 递归 + 不重复算。五步：定义状态 → 写转移 → 定初值 → 定顺序 → 找答案。
class Demo2 {
    int fib(int n) {
        return go(n, new Integer[n + 1]);
    }

    int go(int n, Integer[] memo) {
        if (n <= 1) return n;
        if (memo[n] != null) return memo[n];
        int a = go(n - 1, memo);
        int b = go(n - 2, memo);
        return memo[n] = a + b;
    }
}

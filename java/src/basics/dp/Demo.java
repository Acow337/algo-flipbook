package basics.dp;

import java.util.*;

// 动态规划入门：1 暴力递归
// 动态规划 = 递归 + 不重复算。五步：定义状态 → 写转移 → 定初值 → 定顺序 → 找答案。
class Demo {
    int fib(int n) {
        if (n <= 1) return n;
        int a = fib(n - 1);
        int b = fib(n - 2);
        return a + b;
    }
}

package leetcode.p0070;

import java.util.*;

// 70. 爬楼梯：最后一步从哪来
// https://leetcode.cn/problems/climbing-stairs/
// 到第 i 阶，最后一步只能从 i−1 跨 1 阶，或从 i−2 跨 2 阶。两种走法数相加。
class Solution {
    public int climbStairs(int n) {
        int a = 1, b = 1;  // 到第 0 阶、第 1 阶的走法
        for (int i = 2; i <= n; i++) {
            int c = a + b;  // 从 i-2 来的 + 从 i-1 来的
            a = b;
            b = c;
        }
        return b;
    }
}

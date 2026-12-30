package leetcode.p0416;

import java.util.*;

// 416. 分割等和子集：能凑出哪些数
// https://leetcode.cn/problems/partition-equal-subset-sum/
// 转化成 0/1 背包：能不能从里面挑一些数，正好凑出总和的一半。
class Solution {
    public boolean canPartition(int[] nums) {
        int sum = 0;
        for (int x : nums) sum += x;
        if (sum % 2 == 1) return false;
        int half = sum / 2;
        boolean[] dp = new boolean[half + 1];  // 能不能凑出 j
        dp[0] = true;
        for (int x : nums)
            for (int j = half; j >= x; j--)  // 从大到小
                if (dp[j - x]) dp[j] = true;
        return dp[half];
    }
}

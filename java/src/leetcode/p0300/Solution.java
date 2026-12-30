package leetcode.p0300;

import java.util.*;

// 300. 最长递增子序列：动态规划 O(n²)
// https://leetcode.cn/problems/longest-increasing-subsequence/
// 以每个数结尾，能接在谁后面？或者像玩纸牌一样，每张牌放到第一个不小于它的堆上，堆数就是答案。
class Solution {
    public int lengthOfLIS(int[] nums) {
        int best = 0;
        int[] dp = new int[nums.length];  // 以 i 结尾的最长长度
        for (int i = 0; i < nums.length; i++) {
            dp[i] = 1;  // 只有自己
            for (int j = 0; j < i; j++)
                if (nums[j] < nums[i])
                    dp[i] = Math.max(dp[i], dp[j] + 1);
            best = Math.max(best, dp[i]);
        }
        return best;
    }
}

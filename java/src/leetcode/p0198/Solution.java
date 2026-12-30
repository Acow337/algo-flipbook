package leetcode.p0198;

import java.util.*;

// 198. 打家劫舍：偷还是不偷
// https://leetcode.cn/problems/house-robber/
// 每间只有两种选择：不偷，等于前一间的结果；偷，等于前前一间的结果加上这间的钱。取大的。
class Solution {
    public int rob(int[] nums) {
        int n = nums.length;
        int[] dp = new int[n + 1];  // dp[i]：前 i 间最多拿多少
        dp[1] = nums[0];
        for (int i = 2; i <= n; i++) {
            int skip = dp[i - 1];                // 不偷第 i 间
            int take = dp[i - 2] + nums[i - 1];  // 偷第 i 间
            dp[i] = Math.max(skip, take);
        }
        return dp[n];
    }
}

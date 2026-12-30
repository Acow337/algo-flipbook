package leetcode.p0053;

import java.util.*;

// 53. 最大子数组和：拖累就重来
// https://leetcode.cn/problems/maximum-subarray/
// 走到每个数时问一句：前面的累计是帮忙还是拖累？拖累就从自己重新开始。
class Solution {
    public int maxSubArray(int[] nums) {
        int cur = nums[0], best = nums[0];
        for (int i = 1; i < nums.length; i++) {
            cur = Math.max(cur + nums[i], nums[i]);
            best = Math.max(best, cur);
        }
        return best;
    }
}

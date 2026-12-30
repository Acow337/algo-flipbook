package leetcode.p0283;

import java.util.*;

// 283. 移动零：快慢指针
// https://leetcode.cn/problems/move-zeroes/
// slow 左边都是整理好的非零数。fast 往前找，碰到非零就和 slow 交换。
class Solution {
    public void moveZeroes(int[] nums) {
        int slow = 0;
        for (int fast = 0; fast < nums.length; fast++) {
            if (nums[fast] != 0) {
                int t = nums[slow];
                nums[slow] = nums[fast];
                nums[fast] = t;
                slow++;
            }
        }
    }
}

package leetcode.p0238;

import java.util.*;

// 238. 除自身以外数组的乘积：左边的积 × 右边的积
// https://leetcode.cn/problems/product-of-array-except-self/
// 答案 = 左边所有数的积 × 右边所有数的积。从左扫一遍，再从右扫一遍。
class Solution {
    public int[] productExceptSelf(int[] nums) {
        int n = nums.length;
        int[] res = new int[n];
        res[0] = 1;
        for (int i = 1; i < n; i++)
            res[i] = res[i - 1] * nums[i - 1];
        int right = 1;
        for (int i = n - 1; i >= 0; i--) {
            res[i] *= right;
            right *= nums[i];
        }
        return res;
    }
}

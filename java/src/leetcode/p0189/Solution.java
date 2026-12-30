package leetcode.p0189;

import java.util.*;

// 189. 轮转数组：三次翻转
// https://leetcode.cn/problems/rotate-array/
// 三次翻转：整体翻一次，前 k 个翻一次，剩下的翻一次。
class Solution {
    public void rotate(int[] nums, int k) {
        k %= nums.length;
        reverse(nums, 0, nums.length - 1);
        reverse(nums, 0, k - 1);
        reverse(nums, k, nums.length - 1);
    }

    private void reverse(int[] a, int l, int r) {
        while (l < r) {
            int t = a[l]; a[l] = a[r]; a[r] = t;
            l++; r--;
        }
    }
}

package leetcode.p0034;

import java.util.*;

// 34. 在排序数组中查找元素的第一个和最后一个位置：找分界线
// https://leetcode.cn/problems/find-first-and-last-position-of-element-in-sorted-array/
// 只写一个函数：第一个 ≥ x 的位置。左边界是 lower(target)，右边界是 lower(target + 1) − 1。
class Solution {
    public int[] searchRange(int[] nums, int target) {
        int left = lower(nums, target);
        if (left == nums.length || nums[left] != target)
            return new int[]{-1, -1};
        return new int[]{left, lower(nums, target + 1) - 1};
    }

    // 第一个 >= x 的下标，没有则返回 n
    private int lower(int[] a, int x) {
        int l = 0, r = a.length;
        while (l < r) {
            int m = l + (r - l) / 2;
            if (a[m] < x) l = m + 1;
            else r = m;
        }
        return l;
    }
}

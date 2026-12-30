package leetcode.p0033;

import java.util.*;

// 33. 搜索旋转排序数组：哪一半有序
// https://leetcode.cn/problems/search-in-rotated-sorted-array/
// 从中间切一刀，至少有一半是有序的。看 target 在不在有序的那一半里，决定去哪边。
class Solution {
    public int search(int[] a, int target) {
        int l = 0, r = a.length - 1;
        while (l <= r) {
            int m = l + (r - l) / 2;
            if (a[m] == target) return m;
            if (a[l] <= a[m]) {  // 左半有序
                if (a[l] <= target && target < a[m]) r = m - 1;
                else l = m + 1;
            } else {  // 右半有序
                if (a[m] < target && target <= a[r]) l = m + 1;
                else r = m - 1;
            }
        }
        return -1;
    }
}

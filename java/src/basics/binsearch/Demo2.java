package basics.binsearch;

import java.util.*;

// 二分查找与边界：左边界（第一个 ≥）
// 写二分先定区间的意义，每一步都让它成立。[l, r] 配 l <= r；[l, r) 配 l < r、r = m。
class Demo2 {
    /** 第一个 >= target 的下标，没有则返回 n */
    int lowerBound(int[] nums, int target) {
        int l = 0, r = nums.length;  // 左闭右开 [l, r)
        while (l < r) {
            int m = l + (r - l) / 2;
            if (nums[m] >= target) {
                r = m;  // m 可能是答案，先留在 r
            } else {
                l = m + 1;  // m 肯定不是
            }
        }
        return l;
    }
}

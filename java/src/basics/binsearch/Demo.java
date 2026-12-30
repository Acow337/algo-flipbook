package basics.binsearch;

import java.util.*;

// 二分查找与边界：精确查找
// 写二分先定区间的意义，每一步都让它成立。[l, r] 配 l <= r；[l, r) 配 l < r、r = m。
class Demo {
    boolean search(int[] nums, int target) {
        int l = 0, r = nums.length - 1;  // 闭区间 [l, r]
        while (l <= r) {
            int m = l + (r - l) / 2;
            if (nums[m] == target) {
                return true;
            } else if (nums[m] < target) {
                l = m + 1;
            } else {
                r = m - 1;
            }
        }
        return false;
    }
}

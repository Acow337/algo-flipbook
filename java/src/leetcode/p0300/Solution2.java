package leetcode.p0300;

import java.util.*;

// 300. 最长递增子序列：纸牌堆 O(n log n)
// https://leetcode.cn/problems/longest-increasing-subsequence/
// 以每个数结尾，能接在谁后面？或者像玩纸牌一样，每张牌放到第一个不小于它的堆上，堆数就是答案。
class Solution2 {
    public int lengthOfLIS(int[] nums) {
        int[] tails = new int[nums.length];  // 每一堆的堆顶
        int size = 0;
        for (int x : nums) {
            int l = 0, r = size;  // 二分找第一个堆顶 >= x
            while (l < r) {
                int m = (l + r) >>> 1;
                if (tails[m] < x) l = m + 1;
                else r = m;
            }
            tails[l] = x;
            if (l == size) size++;  // 新开一堆
        }
        return size;
    }
}

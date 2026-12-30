package leetcode.p0011;

import java.util.*;

// 11. 盛最多水的容器：两端向中间
// https://leetcode.cn/problems/container-with-most-water/
// 两端往中间走，每次移动较矮的那边。移动高的那边，水只会更少。
class Solution {
    public int maxArea(int[] height) {
        int l = 0, r = height.length - 1, best = 0;
        while (l < r) {
            int h = Math.min(height[l], height[r]);
            best = Math.max(best, h * (r - l));
            if (height[l] < height[r]) l++;  // 丢掉较矮的
            else r--;
        }
        return best;
    }
}

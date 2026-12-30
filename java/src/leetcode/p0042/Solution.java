package leetcode.p0042;

import java.util.*;

// 42. 接雨水：双指针
// https://leetcode.cn/problems/trapping-rain-water/
// 每一格的水位 = 左右两侧最高柱子里较矮的那个，减去自己的高度。双指针时，哪边的最高值更小，就先结算哪边。
class Solution {
    public int trap(int[] height) {
        int l = 0, r = height.length - 1;
        int lm = 0, rm = 0; // 左右两侧走过的最高值
        int ans = 0;
        while (l <= r) {
            lm = Math.max(lm, height[l]);
            rm = Math.max(rm, height[r]);
            if (lm < rm) {
                ans += lm - height[l];
                l++;
            } else {
                ans += rm - height[r];
                r--;
            }
        }
        return ans;
    }
}

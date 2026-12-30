package leetcode.p0875;

import java.util.*;

// 875. 爱吃香蕉的珂珂：猜速度
// https://leetcode.cn/problems/koko-eating-bananas/
// 二分答案：速度越快用时越少，有单调性。猜一个速度，算算来不来得及，再缩小范围。
class Solution {
    public int minEatingSpeed(int[] piles, int h) {
        int l = 1, r = 0;
        for (int p : piles) r = Math.max(r, p);
        while (l < r) {
            int m = l + (r - l) / 2;
            if (hours(piles, m) <= h) r = m;  // 来得及
            else l = m + 1;                   // 太慢了
        }
        return l;
    }

    private long hours(int[] piles, int k) {
        long sum = 0;
        for (int p : piles) sum += (p + k - 1) / k;
        return sum;
    }
}

package leetcode.p0004;

import java.util.*;

// 4. 寻找两个正序数组的中位数：切两刀
// https://leetcode.cn/problems/median-of-two-sorted-arrays/
// 在两个数组上各切一刀，左边总数固定是一半。只要两边交叉满足“左 ≤ 右”，刀口处就是中位数。
class Solution {
    public double findMedianSortedArrays(int[] A, int[] B) {
        if (A.length > B.length) return findMedianSortedArrays(B, A);
        int m = A.length, n = B.length, half = (m + n + 1) / 2;
        int lo = 0, hi = m;
        while (true) {
            int i = (lo + hi) / 2, j = half - i;
            int aL = i == 0 ? Integer.MIN_VALUE : A[i - 1];
            int aR = i == m ? Integer.MAX_VALUE : A[i];
            int bL = j == 0 ? Integer.MIN_VALUE : B[j - 1];
            int bR = j == n ? Integer.MAX_VALUE : B[j];
            if (aL > bR) hi = i - 1;       // A 留多了
            else if (bL > aR) lo = i + 1;  // A 留少了
            else {
                if ((m + n) % 2 == 1) return Math.max(aL, bL);
                return (Math.max(aL, bL) + Math.min(aR, bR)) / 2.0;
            }
        }
    }
}

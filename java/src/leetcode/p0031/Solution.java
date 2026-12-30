package leetcode.p0031;

import java.util.*;

// 31. 下一个排列：找、换、翻
// https://leetcode.cn/problems/next-permutation/
// 从右边找第一个下坡点，和它右边刚好比它大一点的交换，再把右边翻转成最小。
class Solution {
    public void nextPermutation(int[] a) {
        int i = a.length - 2;
        while (i >= 0 && a[i] >= a[i + 1]) i--;
        if (i >= 0) {
            int j = a.length - 1;
            while (a[j] <= a[i]) j--;
            swap(a, i, j);
        }
        for (int l = i + 1, r = a.length - 1; l < r; l++, r--)
            swap(a, l, r);
    }

    private void swap(int[] a, int x, int y) {
        int t = a[x];
        a[x] = a[y];
        a[y] = t;
    }
}

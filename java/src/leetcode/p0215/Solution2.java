package leetcode.p0215;

import java.util.*;

// 215. 数组中的第K个最大元素：快速选择
// https://leetcode.cn/problems/kth-largest-element-in-an-array/
// 维护一个大小为 k 的小顶堆，堆顶就是第 k 大。或者用快速选择：分区后只进一边。
class Solution2 {
    private final Random rnd = new Random();

    public int findKthLargest(int[] a, int k) {
        int l = 0, r = a.length - 1, want = a.length - k;
        while (true) {
            int x = a[l + rnd.nextInt(r - l + 1)];
            int lt = l, i = l, gt = r;
            while (i <= gt) {
                if (a[i] < x) swap(a, lt++, i++);
                else if (a[i] > x) swap(a, i, gt--);
                else i++;
            }
            if (want < lt) r = lt - 1;
            else if (want > gt) l = gt + 1;
            else return x;
        }
    }

    private void swap(int[] a, int i, int j) {
        int t = a[i];
        a[i] = a[j];
        a[j] = t;
    }
}

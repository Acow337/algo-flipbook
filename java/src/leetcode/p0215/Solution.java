package leetcode.p0215;

import java.util.*;

// 215. 数组中的第K个最大元素：大小为 k 的小顶堆
// https://leetcode.cn/problems/kth-largest-element-in-an-array/
// 维护一个大小为 k 的小顶堆，堆顶就是第 k 大。或者用快速选择：分区后只进一边。
class Solution {
    public int findKthLargest(int[] nums, int k) {
        PriorityQueue<Integer> heap = new PriorityQueue<>();  // 小顶堆
        for (int x : nums) {
            heap.offer(x);
            if (heap.size() > k) heap.poll();  // 踢掉最小的
        }
        return heap.peek();
    }
}

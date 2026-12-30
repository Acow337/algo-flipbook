package leetcode.p0295;

import java.util.*;

// 295. 数据流的中位数：对顶堆
// https://leetcode.cn/problems/find-median-from-data-stream/
// 两个堆顶着头：小的一半放大顶堆，大的一半放小顶堆，中位数就在两个堆顶。
class MedianFinder {
    // 小的一半，大顶堆；大的一半，小顶堆
    private final PriorityQueue<Integer> small =
        new PriorityQueue<>(Comparator.reverseOrder());
    private final PriorityQueue<Integer> large = new PriorityQueue<>();

    public void addNum(int num) {
        small.offer(num);
        large.offer(small.poll());
        if (large.size() > small.size())
            small.offer(large.poll());
    }

    public double findMedian() {
        if (small.size() > large.size())
            return small.peek();
        return (small.peek() + large.peek()) / 2.0;
    }
}

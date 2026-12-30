package templates;

import java.util.*;

// 第 k 大。小顶堆里只留 k 个，堆顶就是第 k 大。
class TopK {
    int kthLargest(int[] a, int k) {
        PriorityQueue<Integer> heap = new PriorityQueue<>();
        for (int x : a) {
            heap.offer(x);
            if (heap.size() > k) heap.poll();   // 挤掉最小的
        }
        return heap.peek();
    }
}

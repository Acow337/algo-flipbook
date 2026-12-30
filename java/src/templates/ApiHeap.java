package templates;

import java.util.*;

// 堆
class ApiHeap {
    void demo(int x) {
        PriorityQueue<Integer> min = new PriorityQueue<>();
        PriorityQueue<Integer> max =
            new PriorityQueue<>(Comparator.reverseOrder());
        PriorityQueue<int[]> byCost =
            new PriorityQueue<>((a, b) -> Integer.compare(a[1], b[1]));
        min.offer(x);                       // O(log n)
        int least = min.peek();             // O(1)
        int out = min.poll();               // O(log n)
    }
}

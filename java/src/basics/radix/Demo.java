package basics.radix;

import java.util.*;

// 基数排序
// 从低位到高位，每一位做一次稳定的分桶。最后一轮按最高位排，低位的顺序靠“稳定”保留了下来。
class Demo {
    void radixSort(int[] a) {
        int max = Arrays.stream(a).max().getAsInt();
        List<Queue<Integer>> buckets = new ArrayList<>();
        for (int i = 0; i < 10; i++) buckets.add(new ArrayDeque<>());
        for (int exp = 1; max / exp > 0; exp *= 10) {
            for (int v : a) {
                buckets.get(v / exp % 10).offer(v);
            }
            int p = 0;
            for (Queue<Integer> q : buckets) {
                while (!q.isEmpty()) a[p++] = q.poll();
            }
        }
    }
}

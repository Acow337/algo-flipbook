package basics.counting;

import java.util.*;

// 计数排序
// 数个数 → 前缀和 → 从后往前放。前缀和告诉你“不大于 x 的有几个”，也就是 x 该放到哪。
class Demo {
    int[] countingSort(int[] a) {
        int max = 0;
        for (int v : a) max = Math.max(max, v);
        int[] count = new int[max + 1];
        for (int v : a) count[v]++;
        for (int i = 1; i <= max; i++) {
            count[i] += count[i - 1];
        }
        int[] res = new int[a.length];
        for (int i = a.length - 1; i >= 0; i--) {
            res[--count[a[i]]] = a[i];
        }
        return res;
    }
}

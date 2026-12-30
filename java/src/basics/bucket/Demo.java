package basics.bucket;

import java.util.*;

// 桶排序
// 按范围分桶 → 桶内排序 → 依次倒出。数据分布越均匀，越接近 O(n)。
class Demo {
    int[] bucketSort(int[] a) {
        int k = 5, max = 0;
        for (int v : a) max = Math.max(max, v);
        List<List<Integer>> buckets = new ArrayList<>();
        for (int i = 0; i < k; i++) {
            buckets.add(new ArrayList<>());
        }
        for (int v : a) {
            buckets.get(v * k / (max + 1)).add(v);
        }
        int p = 0;
        for (List<Integer> b : buckets) {
            Collections.sort(b); // 稳定排序
            for (int v : b) a[p++] = v;
        }
        return a;
    }
}

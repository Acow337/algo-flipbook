package basics.quick;

import java.util.*;

// 快速排序
// 选基准、分两边、基准归位、递归两侧。每次分区都至少让一个数到达最终位置。
class Demo {
    void quickSort(int[] a, int lo, int hi) {
        if (lo >= hi) return;
        int p = partition(a, lo, hi);
        quickSort(a, lo, p - 1);
        quickSort(a, p + 1, hi);
    }

    int partition(int[] a, int lo, int hi) {
        int r = lo + (int) (Math.random() * (hi - lo + 1));
        swap(a, r, hi);
        int pivot = a[hi];
        int i = lo;
        for (int j = lo; j < hi; j++) {
            if (a[j] < pivot) {
                swap(a, i, j);
                i++;
            }
        }
        swap(a, i, hi);
        return i;
    }

    void swap(int[] a, int i, int j) {
        int t = a[i]; a[i] = a[j]; a[j] = t;
    }
}

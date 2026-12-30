package basics.shell;

import java.util.*;

// 希尔排序
// 按间隔 gap 分组做插入排序，gap 不断减半。先大步搬，再小步调，最后一趟时数组已经接近有序。
class Demo {
    void shellSort(int[] a) {
        int n = a.length;
        for (int gap = n / 2; gap > 0; gap /= 2) {
            for (int i = gap; i < n; i++) {
                int key = a[i];
                int j = i;
                while (j >= gap && a[j - gap] > key) {
                    a[j] = a[j - gap];
                    j -= gap;
                }
                a[j] = key;
            }
        }
    }
}

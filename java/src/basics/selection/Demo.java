package basics.selection;

import java.util.*;

// 选择排序
// 每趟选最小，换到最前面。比较次数固定是 n(n-1)/2，但交换最多只有 n-1 次。
class Demo {
    void selectionSort(int[] a) {
        int n = a.length;
        for (int i = 0; i < n - 1; i++) {
            int min = i;
            for (int j = i + 1; j < n; j++) {
                if (a[j] < a[min]) {
                    min = j;
                }
            }
            int t = a[i];
            a[i] = a[min];
            a[min] = t;
        }
    }
}

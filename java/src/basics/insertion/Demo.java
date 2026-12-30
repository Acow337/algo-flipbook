package basics.insertion;

import java.util.*;

// 插入排序
// 左边始终有序，新牌从右往左找位置。数据越接近有序，它跑得越快。
class Demo {
    void insertionSort(int[] a) {
        for (int i = 1; i < a.length; i++) {
            int key = a[i];
            int j = i - 1;
            while (j >= 0 && a[j] > key) {
                a[j + 1] = a[j];
                j--;
            }
            a[j + 1] = key;
        }
    }
}

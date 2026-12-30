package basics.heap;

import java.util.*;

// 堆与优先队列：插入与弹出
// 插入放末尾再上浮，弹出拿末尾补堆顶再下沉。用数组存，父亲是 (i-1)/2，孩子是 2i+1 和 2i+2。
class MinHeap {
    private final int[] a = new int[100];
    private int size = 0;

    void offer(int x) {
        a[size] = x;
        int i = size++;
        while (i > 0 && a[i] < a[(i - 1) / 2]) {
            swap(i, (i - 1) / 2);
            i = (i - 1) / 2;
        }
    }

    int poll() {
        if (size == 0) return -1;
        int top = a[0];
        a[0] = a[--size];
        int i = 0;
        while (2 * i + 1 < size) {
            int c = 2 * i + 1;
            if (c + 1 < size && a[c + 1] < a[c]) c++;
            if (a[i] <= a[c]) break;
            swap(i, c);
            i = c;
        }
        return top;
    }

    private void swap(int i, int j) {
        int t = a[i]; a[i] = a[j]; a[j] = t;
    }
}

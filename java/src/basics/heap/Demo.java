package basics.heap;

import java.util.*;

// 堆与优先队列：建堆 O(n)
// 插入放末尾再上浮，弹出拿末尾补堆顶再下沉。用数组存，父亲是 (i-1)/2，孩子是 2i+1 和 2i+2。
class Demo {
    void heapify(int[] a) {
        int n = a.length;
        for (int i = n / 2 - 1; i >= 0; i--) {
            int p = i;
            while (2 * p + 1 < n) {
                int c = 2 * p + 1;
                if (c + 1 < n && a[c + 1] < a[c]) c++;
                if (a[p] <= a[c]) break;
                int t = a[p]; a[p] = a[c]; a[c] = t;
                p = c;
            }
        }
    }
}

package basics.array;

import java.util.*;

// 数组与动态扩容：动态扩容
// 下标直达，读写 O(1)；插入删除要搬家，O(n)。扩容一次很贵，但平摊到每次添加仍是 O(1)。
class DynamicArray {
    private int[] data = new int[4];
    private int size = 0;

    void add(int x) {
        if (size == data.length) {
            int cap = data.length + (data.length >> 1);
            int[] bigger = new int[cap];
            System.arraycopy(data, 0, bigger, 0, size);
            data = bigger;
        }
        data[size++] = x;
    }

    int get(int i) { return data[i]; }

    int size() { return size; }
}

package basics.array;

import java.util.*;

// 数组与动态扩容：删除
// 下标直达，读写 O(1)；插入删除要搬家，O(n)。扩容一次很贵，但平摊到每次添加仍是 O(1)。
class Demo2 {
    /** 删掉 index 处的元素。返回新的元素个数 */
    int remove(int[] data, int size, int index) {
        for (int i = index; i < size - 1; i++) {
            data[i] = data[i + 1];
        }
        data[size - 1] = 0; // 清掉多余的一份
        return size - 1;
    }
}

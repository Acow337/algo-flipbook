package basics.array;

import java.util.*;

// 数组与动态扩容：插入
// 下标直达，读写 O(1)；插入删除要搬家，O(n)。扩容一次很贵，但平摊到每次添加仍是 O(1)。
class Demo {
    /** 在 index 处插入 x，data 里要有空位。返回新的元素个数 */
    int insert(int[] data, int size, int index, int x) {
        for (int i = size; i > index; i--) {
            data[i] = data[i - 1];
        }
        data[index] = x;
        return size + 1;
    }
}

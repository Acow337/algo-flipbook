package basics.bits;

import java.util.*;

// 位运算：数有几个 1
// n & (n - 1) 去掉最右边的 1；n & -n 只留最右边的 1；a ^ a = 0 相同的数异或会抵消。
class Demo {
    int countOnes(int n) {
        int count = 0;
        while (n != 0) {
            n = n & (n - 1);  // 去掉最右边的 1
            count++;
        }
        return count;
    }
}

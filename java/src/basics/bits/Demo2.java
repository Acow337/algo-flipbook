package basics.bits;

import java.util.*;

// 位运算：取、设、清、翻
// n & (n - 1) 去掉最右边的 1；n & -n 只留最右边的 1；a ^ a = 0 相同的数异或会抵消。
class Demo2 {
    int[] ops(int x, int k) {
        int get   = (x >> k) & 1;   // 取第 k 位
        int set   = x | (1 << k);   // 设为 1
        int clear = x & ~(1 << k);  // 清零
        int flip  = x ^ (1 << k);   // 翻转
        return new int[]{get, set, clear, flip};
    }
}

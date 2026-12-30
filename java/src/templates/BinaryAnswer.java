package templates;

import java.util.*;
import java.util.function.*;

// 二分答案。前面都不行，后面都行，找第一个行的。
class BinaryAnswer {
    int firstOk(int lo, int hi, IntPredicate ok) {
        while (lo < hi) {
            int m = lo + (hi - lo) / 2;
            if (ok.test(m)) hi = m;         // 行，再试试更小的
            else lo = m + 1;
        }
        return lo;
    }
}

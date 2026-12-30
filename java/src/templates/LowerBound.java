package templates;

import java.util.*;

// 二分：第一个 ≥ x 的位置。左闭右开，结束时 l 等于 r。
class LowerBound {
    int lowerBound(int[] a, int x) {
        int l = 0, r = a.length;            // 答案在 [l, r]
        while (l < r) {
            int m = l + (r - l) / 2;
            if (a[m] < x) l = m + 1;        // m 太小，答案在右边
            else r = m;                     // m 可能就是答案
        }
        return l;                           // 全都小于 x 时是 a.length
    }
}

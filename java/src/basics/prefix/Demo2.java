package basics.prefix;

import java.util.*;

// 前缀和与差分：差分：给一段都加 x
// 前缀和：sum(l..r) = s[r+1] - s[l]。差分：d[l] += x，d[r+1] -= x，最后求一遍前缀和还原。
class Demo2 {
    int[] rangeAdd(int n, int[][] ops) {
        int[] d = new int[n + 1];
        for (int[] op : ops) {
            d[op[0]] += op[2];
            d[op[1] + 1] -= op[2];
        }
        int[] res = new int[n];
        for (int i = 0, sum = 0; i < n; i++) {
            sum += d[i];
            res[i] = sum;
        }
        return res;
    }
}

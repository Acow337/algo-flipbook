package basics.fastpow;

import java.util.*;

// 快速幂：边平方边挑选
// 底数不断平方，指数的这一位是 1 就乘进答案。
class Demo {
    long pow(long a, int n) {
        final long MOD = 1_000_000_007;
        long base = a % MOD, res = 1;
        while (n > 0) {
            if ((n & 1) == 1)
                res = res * base % MOD;
            base = base * base % MOD;
            n >>= 1;
        }
        return res;
    }
}

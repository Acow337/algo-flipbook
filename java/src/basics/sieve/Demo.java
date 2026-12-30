package basics.sieve;

import java.util.*;

// 质数筛：埃拉托斯特尼筛
// 遇到没被划掉的数就是质数，再从 p×p 开始划掉它的倍数。
class Demo {
    List<Integer> primes(int n) {
        boolean[] cut = new boolean[n + 1];
        List<Integer> res = new ArrayList<>();
        for (int i = 2; i <= n; i++) {
            if (cut[i]) continue;
            res.add(i);
            for (long j = (long) i * i; j <= n; j += i)
                cut[(int) j] = true;
        }
        return res;
    }
}

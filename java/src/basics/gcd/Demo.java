package basics.gcd;

import java.util.*;

// 最大公约数：切正方形
// gcd(a, b) = gcd(b, a % b)，直到余数为 0。
class Demo {
    int gcd(int a, int b) {
        while (b != 0) {
            int r = a % b;
            a = b;
            b = r;
        }
        return a;
    }
}

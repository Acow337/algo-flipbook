package basics.kmp;

import java.util.*;

// KMP 字符串匹配：构造 next
// next[i] = 前 i+1 个字符里，相同的最长前后缀有多长。失配时 j 退到 next[j-1]，i 永不后退。
class Demo2 {
    int[] buildNext(String p) {
        int[] next = new int[p.length()];
        for (int i = 1, j = 0; i < p.length(); i++) {
            while (j > 0 && p.charAt(i) != p.charAt(j)) {
                j = next[j - 1];
            }
            if (p.charAt(i) == p.charAt(j)) j++;
            next[i] = j;
        }
        return next;
    }
}

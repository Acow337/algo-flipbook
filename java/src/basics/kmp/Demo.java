package basics.kmp;

import java.util.*;

// KMP 字符串匹配：匹配过程
// next[i] = 前 i+1 个字符里，相同的最长前后缀有多长。失配时 j 退到 next[j-1]，i 永不后退。
class Demo {
    int strStr(String s, String p) {
        int[] next = buildNext(p);
        for (int i = 0, j = 0; i < s.length(); i++) {
            while (j > 0 && s.charAt(i) != p.charAt(j)) {
                j = next[j - 1];  // 模式串向右滑
            }
            if (s.charAt(i) == p.charAt(j)) j++;
            if (j == p.length()) return i - j + 1;
        }
        return -1;
    }

    int[] buildNext(String p) {
        int[] next = new int[p.length()];
        for (int i = 1, j = 0; i < p.length(); i++) {
            while (j > 0 && p.charAt(i) != p.charAt(j)) j = next[j - 1];
            if (p.charAt(i) == p.charAt(j)) j++;
            next[i] = j;
        }
        return next;
    }
}

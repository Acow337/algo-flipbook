package leetcode.p0005;

import java.util.*;

// 5. 最长回文子串：中心扩展
// https://leetcode.cn/problems/longest-palindromic-substring/
// 回文都有一个中心。从每个中心向两边扩，两边一样就继续。中心可能是一个字母，也可能是两个字母之间。
class Solution {
    public String longestPalindrome(String s) {
        int start = 0, len = 0;
        for (int i = 0; i < s.length(); i++) {
            int a = expand(s, i, i);      // 中心是一个字母
            int b = expand(s, i, i + 1);  // 中心在缝隙里
            int m = Math.max(a, b);
            if (m > len) {
                len = m;
                start = i - (m - 1) / 2;
            }
        }
        return s.substring(start, start + len);
    }

    private int expand(String s, int l, int r) {
        while (l >= 0 && r < s.length() && s.charAt(l) == s.charAt(r)) {
            l--;
            r++;
        }
        return r - l - 1;
    }
}

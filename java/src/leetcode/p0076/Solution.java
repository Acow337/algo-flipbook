package leetcode.p0076;

import java.util.*;

// 76. 最小覆盖子串：先扩后缩
// https://leetcode.cn/problems/minimum-window-substring/
// 右端扩到够用，左端缩到刚好。用 lack 记录还差几个字符，变成 0 就说明够了。
class Solution {
    public String minWindow(String s, String t) {
        int[] need = new int[128];
        for (char c : t.toCharArray()) need[c]++;
        int lack = t.length();  // 还差几个字符
        int start = 0, len = Integer.MAX_VALUE;
        for (int l = 0, r = 0; r < s.length(); r++) {
            if (need[s.charAt(r)]-- > 0) lack--;
            while (lack == 0) {  // 够了，开始收缩
                if (r - l + 1 < len) {
                    start = l;
                    len = r - l + 1;
                }
                if (++need[s.charAt(l)] > 0) lack++;
                l++;
            }
        }
        return len == Integer.MAX_VALUE ? "" : s.substring(start, start + len);
    }
}

package leetcode.p0003;

import java.util.*;

// 3. 无重复字符的最长子串：滑动窗口
// https://leetcode.cn/problems/longest-substring-without-repeating-characters/
// 右边一个个进，重复了左边就出，直到窗口里没有重复。每次记录窗口长度。
class Solution {
    public int lengthOfLongestSubstring(String s) {
        Set<Character> win = new HashSet<>();
        int l = 0, best = 0;
        for (int r = 0; r < s.length(); r++) {
            char c = s.charAt(r);
            while (win.contains(c)) {
                win.remove(s.charAt(l));
                l++;
            }
            win.add(c);
            best = Math.max(best, r - l + 1);
        }
        return best;
    }
}

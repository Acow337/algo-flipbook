package leetcode.p0438;

import java.util.*;

// 438. 找到字符串中所有字母异位词：多了就丢
// https://leetcode.cn/problems/find-all-anagrams-in-a-string/
// 窗口长度固定为 p 的长度，进一个出一个，只要每种字母的个数都对上就是答案。
class Solution {
    public List<Integer> findAnagrams(String s, String p) {
        int[] need = new int[128];
        for (char c : p.toCharArray()) need[c]++;
        List<Integer> res = new ArrayList<>();
        for (int l = 0, r = 0; r < s.length(); r++) {
            char c = s.charAt(r);
            need[c]--;
            while (need[c] < 0) {  // c 太多了
                need[s.charAt(l)]++;
                l++;
            }
            if (r - l + 1 == p.length()) res.add(l);
        }
        return res;
    }
}

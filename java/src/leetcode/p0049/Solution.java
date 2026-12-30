package leetcode.p0049;

import java.util.*;

// 49. 字母异位词分组：排序后当钥匙
// https://leetcode.cn/problems/group-anagrams/
// 给每个单词找一个“身份证”：同组的必须一样，不同组的必须不一样。把字母排序就是最简单的身份证。
class Solution {
    public List<List<String>> groupAnagrams(String[] strs) {
        Map<String, List<String>> map = new HashMap<>();
        for (String s : strs) {
            char[] cs = s.toCharArray();
            Arrays.sort(cs);
            String key = new String(cs);
            map.computeIfAbsent(key, k -> new ArrayList<>()).add(s);
        }
        return new ArrayList<>(map.values());
    }
}

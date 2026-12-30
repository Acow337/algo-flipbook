package leetcode.p0763;

import java.util.*;

// 763. 划分字母区间：边界被推远
// https://leetcode.cn/problems/partition-labels/
// 每个字母都要带上自己最后一次出现的位置。右边界被不断推远，走到边界就切一刀。
class Solution {
    public List<Integer> partitionLabels(String s) {
        int[] last = new int[26];  // 每个字母最后出现在哪
        for (int i = 0; i < s.length(); i++) last[s.charAt(i) - 'a'] = i;
        List<Integer> res = new ArrayList<>();
        int start = 0, end = 0;
        for (int i = 0; i < s.length(); i++) {
            end = Math.max(end, last[s.charAt(i) - 'a']);
            if (i == end) {  // 这一段到头了
                res.add(end - start + 1);
                start = i + 1;
            }
        }
        return res;
    }
}

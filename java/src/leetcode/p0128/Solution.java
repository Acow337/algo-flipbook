package leetcode.p0128;

import java.util.*;

// 128. 最长连续序列：只从开头数
// https://leetcode.cn/problems/longest-consecutive-sequence/
// 全部放进集合，只从一段的开头开始数：如果 x - 1 也在，x 就不是开头，直接跳过。
class Solution {
    public int longestConsecutive(int[] nums) {
        Set<Integer> set = new HashSet<>();
        for (int x : nums) set.add(x);
        int best = 0;
        for (int x : set) {
            if (set.contains(x - 1)) continue;  // 不是开头
            int y = x;
            while (set.contains(y + 1)) y++;
            best = Math.max(best, y - x + 1);
        }
        return best;
    }
}

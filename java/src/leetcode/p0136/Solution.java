package leetcode.p0136;

import java.util.*;

// 136. 只出现一次的数字：成对抵消
// https://leetcode.cn/problems/single-number/
// 异或：相同的抵消成 0。把所有数异或一遍，剩下的就是答案。
class Solution {
    public int singleNumber(int[] nums) {
        int x = 0;
        for (int n : nums) x ^= n;
        return x;
    }
}

package leetcode.p0169;

import java.util.*;

// 169. 多数元素：擂台混战
// https://leetcode.cn/problems/majority-element/
// 摩尔投票：不同的数两两抵消。多数派人数过半，抵消到最后一定还有剩。
class Solution {
    public int majorityElement(int[] nums) {
        int who = 0, count = 0;
        for (int x : nums) {
            if (count == 0) who = x;  // 擂台空了，占上去
            if (x == who) count++;    // 自己人
            else count--;             // 抵消一个
        }
        return who;
    }
}

package leetcode.p0287;

import java.util.*;

// 287. 寻找重复数：下标当链表
// https://leetcode.cn/problems/find-the-duplicate-number/
// 把 下标 → 值 看成链表的 next，重复的数就是环的入口。用龟兔赛跑。
class Solution {
    public int findDuplicate(int[] nums) {
        int slow = nums[0], fast = nums[nums[0]];
        while (slow != fast) {
            slow = nums[slow];
            fast = nums[nums[fast]];
        }
        slow = 0;
        while (slow != fast) {
            slow = nums[slow];
            fast = nums[fast];
        }
        return slow;
    }
}

package leetcode.p0001;

import java.util.*;

// 1. 两数之和：哈希表
// https://leetcode.cn/problems/two-sum/
// 和固定，找配对：边走边查表。先查 target - x 在不在，再把自己放进去。
class Solution {
    public int[] twoSum(int[] nums, int target) {
        Map<Integer, Integer> map = new HashMap<>(); // 数值 -> 下标
        for (int i = 0; i < nums.length; i++) {
            int need = target - nums[i];
            if (map.containsKey(need)) {
                return new int[]{map.get(need), i};
            }
            map.put(nums[i], i);
        }
        return new int[0];
    }
}

package leetcode.p0560;

import java.util.*;

// 560. 和为 K 的子数组：前缀和 + 哈希
// https://leetcode.cn/problems/subarray-sum-equals-k/
// 一段的和 = 两个前缀和相减。所以边走边查：之前有几个前缀和等于 sum - k。
class Solution {
    public int subarraySum(int[] nums, int k) {
        Map<Integer, Integer> map = new HashMap<>(); // 前缀和 -> 次数
        map.put(0, 1);
        int sum = 0, count = 0;
        for (int x : nums) {
            sum += x;
            count += map.getOrDefault(sum - k, 0);
            map.merge(sum, 1, Integer::sum);
        }
        return count;
    }
}

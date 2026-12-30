package leetcode.p0347;

import java.util.*;

// 347. 前 K 个高频元素：按次数装桶
// https://leetcode.cn/problems/top-k-frequent-elements/
// 先数次数，再按次数放进桶里，从次数最多的桶往下拿 k 个。
class Solution {
    public int[] topKFrequent(int[] nums, int k) {
        Map<Integer, Integer> cnt = new HashMap<>();
        for (int x : nums) cnt.merge(x, 1, Integer::sum);
        List<List<Integer>> bucket = new ArrayList<>();  // 下标 = 次数
        for (int i = 0; i <= nums.length; i++) bucket.add(new ArrayList<>());
        for (int x : cnt.keySet()) bucket.get(cnt.get(x)).add(x);
        int[] res = new int[k];
        int n = 0;
        for (int f = nums.length; f > 0 && n < k; f--)
            for (int x : bucket.get(f))
                if (n < k) res[n++] = x;
        return res;
    }
}

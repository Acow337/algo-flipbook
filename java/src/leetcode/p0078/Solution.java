package leetcode.p0078;

import java.util.*;

// 78. 子集：每个节点都是答案
// https://leetcode.cn/problems/subsets/
// 树上每个节点都是一个答案。只往后选，不回头，就不会重复。
class Solution {
    private final List<List<Integer>> res = new ArrayList<>();
    private final List<Integer> path = new ArrayList<>();

    public List<List<Integer>> subsets(int[] nums) {
        dfs(nums, 0);
        return res;
    }

    private void dfs(int[] nums, int start) {
        res.add(new ArrayList<>(path));  // 每个节点都收
        for (int i = start; i < nums.length; i++) {
            path.add(nums[i]);
            dfs(nums, i + 1);  // 只往后选
            path.remove(path.size() - 1);
        }
    }
}

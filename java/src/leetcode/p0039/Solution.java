package leetcode.p0039;

import java.util.*;

// 39. 组合总和：还差多少
// https://leetcode.cn/problems/combination-sum/
// 还差多少就往下传多少。排好序，太大就整段剪掉；想重复用，就把 i 原样传下去。
class Solution {
    private final List<List<Integer>> res = new ArrayList<>();
    private final List<Integer> path = new ArrayList<>();

    public List<List<Integer>> combinationSum(int[] candidates, int target) {
        Arrays.sort(candidates);  // 排序才能剪枝
        dfs(candidates, 0, target);
        return res;
    }

    private void dfs(int[] a, int start, int left) {
        if (left == 0) {
            res.add(new ArrayList<>(path));
            return;
        }
        for (int i = start; i < a.length; i++) {
            if (a[i] > left) break;  // 后面更大
            path.add(a[i]);
            dfs(a, i, left - a[i]);  // 还能选自己
            path.remove(path.size() - 1);
        }
    }
}

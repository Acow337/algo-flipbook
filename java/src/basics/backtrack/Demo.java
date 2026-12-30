package basics.backtrack;

import java.util.*;

// 回溯与剪枝：从 1 到 n 选 k 个
// 选择 → 递归 → 撤销选择。画出决策树，树枝是选择，叶子是答案。
class Demo {
    List<List<Integer>> combine(int n, int k) {
        List<List<Integer>> res = new ArrayList<>();
        dfs(1, n, k, new ArrayList<>(), res);
        return res;
    }

    void dfs(int start, int n, int k, List<Integer> path, List<List<Integer>> res) {
        if (path.size() == k) {
            res.add(new ArrayList<>(path));
            return;
        }
        for (int i = start; i <= n; i++) {
            if (n - i + 1 < k - path.size()) break; // 剩下的不够了
            path.add(i);
            dfs(i + 1, n, k, path, res);
            path.remove(path.size() - 1);
        }
    }
}

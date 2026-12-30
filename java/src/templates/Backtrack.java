package templates;

import java.util.*;

// 回溯：子集与排列。选、往下走、撤销。收答案时要复制。
class Backtrack {
    List<List<Integer>> res = new ArrayList<>();
    List<Integer> path = new ArrayList<>();

    void subsets(int[] a, int start) {      // 只往后选，不回头
        res.add(new ArrayList<>(path));
        for (int i = start; i < a.length; i++) {
            path.add(a[i]);
            subsets(a, i + 1);
            path.remove(path.size() - 1);
        }
    }

    void permute(int[] a, boolean[] used) { // 每次找没用过的
        if (path.size() == a.length) {
            res.add(new ArrayList<>(path));
            return;
        }
        for (int i = 0; i < a.length; i++) {
            if (used[i]) continue;
            used[i] = true;
            path.add(a[i]);
            permute(a, used);
            path.remove(path.size() - 1);
            used[i] = false;
        }
    }
}

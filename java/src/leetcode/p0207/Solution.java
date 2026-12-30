package leetcode.p0207;

import java.util.*;

// 207. 课程表：三色标记判环
// https://leetcode.cn/problems/course-schedule/
// 问的就是有向图里有没有环。DFS 三色标记：再次碰到“正在走的路上”的点，就是环。
class Solution {
    private List<List<Integer>> g;
    private int[] color;  // 0 白  1 灰  2 黑

    public boolean canFinish(int n, int[][] prerequisites) {
        g = new ArrayList<>();
        color = new int[n];
        for (int i = 0; i < n; i++) g.add(new ArrayList<>());
        for (int[] p : prerequisites) g.get(p[1]).add(p[0]);
        for (int i = 0; i < n; i++)
            if (color[i] == 0 && hasCycle(i)) return false;
        return true;
    }

    private boolean hasCycle(int u) {
        color[u] = 1;  // 染灰
        for (int v : g.get(u)) {
            if (color[v] == 1) return true;  // 碰到灰色
            if (color[v] == 0 && hasCycle(v)) return true;
        }
        color[u] = 2;  // 染黑
        return false;
    }
}

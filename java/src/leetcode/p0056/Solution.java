package leetcode.p0056;

import java.util.*;

// 56. 合并区间：排序后一路接
// https://leetcode.cn/problems/merge-intervals/
// 按左端点排序，之后只要看能不能接上最后一个：接得上就延长，接不上就新开一段。
class Solution {
    public int[][] merge(int[][] intervals) {
        Arrays.sort(intervals, (a, b) -> Integer.compare(a[0], b[0]));
        List<int[]> res = new ArrayList<>();
        for (int[] cur : intervals) {
            int[] last = res.isEmpty() ? null : res.get(res.size() - 1);
            if (last != null && cur[0] <= last[1]) {
                last[1] = Math.max(last[1], cur[1]);
            } else {
                res.add(cur.clone());
            }
        }
        return res.toArray(new int[0][]);
    }
}

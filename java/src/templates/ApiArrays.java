package templates;

import java.util.*;

// 数组工具
class ApiArrays {
    void demo(int[] a, int l, int r, int[][] intervals, List<int[]> res) {
        int[] dp = new int[a.length + 1];
        Arrays.fill(dp, 1_000_000_000);
        Arrays.sort(a);                     // O(n log n)
        Arrays.sort(a, l, r);               // 只排 [l, r)
        int[] part = Arrays.copyOfRange(a, l, r);
        Arrays.sort(intervals, (p, q) -> Integer.compare(p[0], q[0]));
        int[][] out = res.toArray(new int[0][]);
        System.out.println(Arrays.toString(a));
    }
}

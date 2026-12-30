package basics.segtree;

import java.util.*;

// 线段树：区间查询
// 区间对半分，每段存答案。查询：完全包含就直接用，部分相交就两边都问。改一个数只影响从叶子到根的一条路。
class SegmentTree {
    private final int[] sum;
    private final int n;

    SegmentTree(int[] nums) {
        n = nums.length;
        sum = new int[4 * n];
        build(1, 0, n - 1, nums);
    }

    private void build(int o, int l, int r, int[] nums) {
        if (l == r) { sum[o] = nums[l]; return; }
        int m = (l + r) / 2;
        build(o * 2, l, m, nums);
        build(o * 2 + 1, m + 1, r, nums);
        sum[o] = sum[o * 2] + sum[o * 2 + 1];
    }

    int query(int L, int R) { return query(1, 0, n - 1, L, R); }

    private int query(int o, int l, int r, int L, int R) {
        if (L <= l && r <= R) return sum[o];
        int m = (l + r) / 2, res = 0;
        if (L <= m) res += query(o * 2, l, m, L, R);
        if (R > m)  res += query(o * 2 + 1, m + 1, r, L, R);
        return res;
    }

    void update(int i, int val) { update(1, 0, n - 1, i, val); }

    private void update(int o, int l, int r, int i, int val) {
        if (l == r) { sum[o] = val; return; }
        int m = (l + r) / 2;
        if (i <= m) update(o * 2, l, m, i, val);
        else update(o * 2 + 1, m + 1, r, i, val);
        sum[o] = sum[o * 2] + sum[o * 2 + 1];
    }
}

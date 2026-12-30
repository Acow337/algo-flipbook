package basics.fenwick;

import java.util.*;

// 树状数组：查询与更新
// tree[i] 管着从 i 往左 lowbit(i) 个数。查询时 i 减去 lowbit，更新时 i 加上 lowbit。
class Fenwick {
    private final int[] tree;  // 下标从 1 开始

    Fenwick(int[] nums) {
        tree = new int[nums.length + 1];
        for (int i = 1; i <= nums.length; i++) add(i, nums[i - 1]);
    }

    private int lowbit(int i) { return i & -i; }

    /** 前 i 个数的和 */
    int query(int i) {
        int s = 0;
        while (i > 0) {
            s += tree[i];
            i -= lowbit(i);
        }
        return s;
    }

    /** 第 i 个数加上 delta */
    void add(int i, int delta) {
        while (i < tree.length) {
            tree[i] += delta;
            i += lowbit(i);
        }
    }
}

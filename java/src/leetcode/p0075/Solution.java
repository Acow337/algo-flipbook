package leetcode.p0075;

import java.util.*;

// 75. 颜色分类：荷兰国旗
// https://leetcode.cn/problems/sort-colors/
// 三个指针分四段：红区 | 白区 | 没看过 | 蓝区。红的扔左边，蓝的扔右边，白的不动。
class Solution {
    public void sortColors(int[] a) {
        int p0 = 0, i = 0, p2 = a.length - 1;
        while (i <= p2) {
            if (a[i] == 0) swap(a, i++, p0++);
            else if (a[i] == 2) swap(a, i, p2--);  // i 不动
            else i++;
        }
    }

    private void swap(int[] a, int x, int y) {
        int t = a[x];
        a[x] = a[y];
        a[y] = t;
    }
}

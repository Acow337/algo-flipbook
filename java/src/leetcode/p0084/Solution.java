package leetcode.p0084;

import java.util.*;

// 84. 柱状图中最大的矩形：弹出时结算
// https://leetcode.cn/problems/largest-rectangle-in-histogram/
// 以每根柱子的高度为准，向两边伸到第一根更矮的为止。单调递增栈一次找齐左右边界。
class Solution {
    public int largestRectangleArea(int[] heights) {
        int n = heights.length, best = 0;
        Deque<Integer> st = new ArrayDeque<>();  // 下标，高度递增
        for (int i = 0; i <= n; i++) {
            int h = i == n ? 0 : heights[i];  // 末尾补一根 0
            while (!st.isEmpty() && heights[st.peek()] > h) {
                int mid = st.pop();
                int left = st.isEmpty() ? -1 : st.peek();
                best = Math.max(best, heights[mid] * (i - left - 1));
            }
            st.push(i);
        }
        return best;
    }
}

package leetcode.p0739;

import java.util.*;

// 739. 每日温度：等更暖的一天
// https://leetcode.cn/problems/daily-temperatures/
// 单调栈：栈里是还没等到更暖日子的人。今天比栈顶暖，栈顶就等到了，弹出并记下天数。
class Solution {
    public int[] dailyTemperatures(int[] t) {
        int[] ans = new int[t.length];
        Deque<Integer> st = new ArrayDeque<>();  // 还没等到的日子
        for (int i = 0; i < t.length; i++) {
            while (!st.isEmpty() && t[i] > t[st.peek()]) {
                int j = st.pop();
                ans[j] = i - j;
            }
            st.push(i);
        }
        return ans;
    }
}

package templates;

import java.util.*;

// 单调栈：右边第一个更大的。栈里放还没等到答案的下标。
class MonotonicStack {
    int[] nextGreater(int[] a) {
        int[] ans = new int[a.length];
        Arrays.fill(ans, -1);
        Deque<Integer> st = new ArrayDeque<>();
        for (int i = 0; i < a.length; i++) {
            while (!st.isEmpty() && a[st.peek()] < a[i])
                ans[st.pop()] = i;          // 等到了
            st.push(i);
        }
        return ans;
    }
}

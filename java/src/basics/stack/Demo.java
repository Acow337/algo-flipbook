package basics.stack;

import java.util.*;

// 栈与单调栈：单调栈：下一个更大
// 后进先出。看到“最近的、还没处理的那个”，就想到栈；看到“下一个更大（更小）的”，就想到单调栈。
class Demo {
    int[] nextGreater(int[] nums) {
        int[] res = new int[nums.length];
        Arrays.fill(res, -1);
        Deque<Integer> st = new ArrayDeque<>(); // 存下标
        for (int i = 0; i < nums.length; i++) {
            while (!st.isEmpty() && nums[st.peek()] < nums[i]) {
                res[st.pop()] = nums[i];
            }
            st.push(i);
        }
        return res;
    }
}

package templates;

import java.util.*;

// 栈
class ApiStack {
    void demo(int x) {
        Deque<Integer> st = new ArrayDeque<>();
        st.push(x);                         // 压入
        int top = st.peek();                // 只看栈顶
        int out = st.pop();                 // 弹出，空了会抛异常
        boolean none = st.isEmpty();        // 弹之前先问
    }
}

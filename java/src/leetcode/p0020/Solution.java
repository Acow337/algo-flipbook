package leetcode.p0020;

import java.util.*;

// 20. 有效的括号：对暗号
// https://leetcode.cn/problems/valid-parentheses/
// 后打开的先关上，这就是栈。碰到左括号，把它想要的右括号压栈，来了右括号就和栈顶对暗号。
class Solution {
    public boolean isValid(String s) {
        Deque<Character> st = new ArrayDeque<>();
        for (char c : s.toCharArray()) {
            if (c == '(') st.push(')');
            else if (c == '[') st.push(']');
            else if (c == '{') st.push('}');
            else if (st.isEmpty() || st.pop() != c)
                return false;
        }
        return st.isEmpty();
    }
}

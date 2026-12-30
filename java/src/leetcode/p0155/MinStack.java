package leetcode.p0155;

import java.util.*;

// 155. 最小栈：同进同出
// https://leetcode.cn/problems/min-stack/
// 再放一个栈，每一层都记下“到这一层为止的最小值”，两个栈同进同出。
class MinStack {
    private final Deque<Integer> data = new ArrayDeque<>();
    private final Deque<Integer> min = new ArrayDeque<>();  // 到这层为止最小的

    public void push(int x) {
        data.push(x);
        min.push(min.isEmpty() ? x : Math.min(x, min.peek()));
    }

    public void pop() {
        data.pop();
        min.pop();
    }

    public int top() {
        return data.peek();
    }

    public int getMin() {
        return min.peek();
    }
}

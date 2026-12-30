package basics.stack;

import java.util.*;

// 栈与单调栈：入栈与出栈
// 后进先出。看到“最近的、还没处理的那个”，就想到栈；看到“下一个更大（更小）的”，就想到单调栈。
class ArrayStack {
    private final int[] data = new int[6];
    private int size = 0;

    void push(int x) {
        data[size++] = x;
    }

    int pop() {
        if (size == 0) return -1;
        return data[--size];
    }
}

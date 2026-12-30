package basics.queue;

import java.util.*;

// 循环队列：环形数组
// 先进先出。环形数组靠取模转圈；空一格不用，区分“满”和“空”。
class CircularQueue {
    private final int[] data = new int[6];
    private int front = 0, rear = 0;

    boolean offer(int x) {
        if ((rear + 1) % data.length == front)
            return false;
        data[rear] = x;
        rear = (rear + 1) % data.length;
        return true;
    }

    int poll() {
        if (front == rear) return -1;
        int x = data[front];
        front = (front + 1) % data.length;
        return x;
    }
}

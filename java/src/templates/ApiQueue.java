package templates;

import java.util.*;

// 队列与双端队列
class ApiQueue {
    void demo(int x) {
        Queue<Integer> q = new ArrayDeque<>();
        q.offer(x);                         // 入队
        Integer head = q.peek();            // 看队头，空了是 null
        Integer out = q.poll();             // 出队，空了是 null

        Deque<Integer> dq = new ArrayDeque<>();
        dq.offerFirst(x);  dq.offerLast(x);
        dq.peekFirst();    dq.peekLast();
        dq.pollFirst();    dq.pollLast();
    }
}

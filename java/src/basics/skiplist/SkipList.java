package basics.skiplist;

import java.util.*;

// 跳表：查找与插入
// 从最高层开始，能往右就往右，不能就往下。每个节点抛硬币决定有几层，期望 O(log n)。
class SkipList {
    static final int MAX = 4;
    static class Node {
        int val;
        Node[] next = new Node[MAX];
        Node(int val) { this.val = val; }
    }

    private final Node head = new Node(Integer.MIN_VALUE);
    private final Random rnd = new Random();

    /** 每一层里，最后一个小于 x 的节点 */
    private Node[] before(int x) {
        Node[] pre = new Node[MAX];
        Node p = head;
        for (int i = MAX - 1; i >= 0; i--) {
            while (p.next[i] != null && p.next[i].val < x)
                p = p.next[i];
            pre[i] = p;
        }
        return pre;
    }

    boolean search(int x) {
        Node p = before(x)[0].next[0];
        return p != null && p.val == x;
    }

    void add(int x) {
        Node[] pre = before(x);
        Node n = new Node(x);
        int level = 1;
        while (level < MAX && rnd.nextBoolean()) level++;
        for (int i = 0; i < level; i++) {
            n.next[i] = pre[i].next[i];
            pre[i].next[i] = n;
        }
    }

    List<Integer> toList() {
        List<Integer> res = new ArrayList<>();
        for (Node p = head.next[0]; p != null; p = p.next[0]) res.add(p.val);
        return res;
    }
}

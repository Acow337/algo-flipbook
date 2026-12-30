package basics.linkedlist;

import java.util.*;

// 链表的插入与删除：双向链表
// 插入：先接后断（新节点先指向后面，再让前面指向新节点）。删除：前一个跨过去。头节点麻烦，就加一个哨兵。
class DoublyList {
    static class Node {
        int val;
        Node prev, next;
        Node(int val) { this.val = val; }
    }

    private final Node head = new Node(0), tail = new Node(0);

    DoublyList() {
        head.next = tail;
        tail.prev = head;
    }

    void addFirst(int x) {
        Node n = new Node(x);
        n.prev = head;
        n.next = head.next;
        head.next.prev = n;
        head.next = n;
    }

    int removeLast() {
        Node n = tail.prev;
        n.prev.next = n.next;
        n.next.prev = n.prev;
        return n.val;
    }

    List<Integer> toList() {
        List<Integer> res = new ArrayList<>();
        for (Node p = head.next; p != tail; p = p.next) res.add(p.val);
        return res;
    }
}

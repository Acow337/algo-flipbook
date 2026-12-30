package leetcode.p0146;

import java.util.*;

// 146. LRU 缓存：读写与淘汰
// https://leetcode.cn/problems/lru-cache/
// 哈希表负责找，双向链表负责排先后。用过的挪到最前面，要淘汰就从最后面拿。
class LRUCache {
    static class Node {
        int key, val;
        Node prev, next;
        Node(int key, int val) { this.key = key; this.val = val; }
    }

    private final int cap;
    private final Map<Integer, Node> map = new HashMap<>();
    private final Node head = new Node(0, 0), tail = new Node(0, 0); // 哨兵

    public LRUCache(int capacity) {
        cap = capacity;
        head.next = tail;
        tail.prev = head;
    }

    public int get(int key) {
        Node n = map.get(key);
        if (n == null) return -1;
        remove(n);
        addFirst(n);
        return n.val;
    }

    public void put(int key, int value) {
        Node n = map.get(key);
        if (n != null) {
            n.val = value;
            remove(n);
            addFirst(n);
            return;
        }
        n = new Node(key, value);
        map.put(key, n);
        addFirst(n);
        if (map.size() > cap) {
            Node last = tail.prev;
            remove(last);
            map.remove(last.key);
        }
    }

    private void remove(Node n) {
        n.prev.next = n.next;
        n.next.prev = n.prev;
    }

    private void addFirst(Node n) {
        n.prev = head;
        n.next = head.next;
        head.next.prev = n;
        head.next = n;
    }
}

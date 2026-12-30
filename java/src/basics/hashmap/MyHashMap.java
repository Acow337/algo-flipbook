package basics.hashmap;

import java.util.*;

// 哈希表与扩容：放入与扩容
// 键 → 哈希值 → 下标 → 桶。撞了就挂链表，装得太满就扩容一倍、重新分桶。
class MyHashMap {
    static class Node {
        int key, value;
        Node next;
        Node(int key, int value) { this.key = key; this.value = value; }
    }

    private Node[] table = new Node[4];
    private int size = 0;

    private int index(int key) {
        int h = key ^ (key >>> 16);  // 高位也参与
        return h & (table.length - 1); // 相当于取模
    }

    void put(int key, int value) {
        int i = index(key);
        if (table[i] == null) {
            table[i] = new Node(key, value);
        } else {
            Node cur = table[i];
            while (cur.key != key && cur.next != null)
                cur = cur.next;
            if (cur.key == key) {
                cur.value = value; // 键相同，覆盖
                return;
            }
            cur.next = new Node(key, value);
        }
        if (++size > table.length * 3 / 4) resize();
    }

    int get(int key) {
        for (Node e = table[index(key)]; e != null; e = e.next)
            if (e.key == key) return e.value;
        return -1;
    }

    private void resize() {
        Node[] old = table;
        table = new Node[old.length * 2];
        for (Node e : old) {
            while (e != null) {
                Node next = e.next;
                e.next = null;
                Node[] t = table;
                int i = index(e.key); // 原下标，或原下标 + 旧容量
                if (t[i] == null) t[i] = e;
                else {
                    Node p = t[i];
                    while (p.next != null) p = p.next;
                    p.next = e;
                }
                e = next;
            }
        }
    }
}

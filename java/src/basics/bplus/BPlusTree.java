package basics.bplus;

import java.util.*;

// B+ 树：插入与分裂
// 矮胖、数据全在叶子、叶子连成链表。满了就从中间分裂，把中间的键交给父节点。
class BPlusTree {
    static final int MAX = 3;  // 每个节点最多 3 个键
    static class Node {
        List<Integer> keys = new ArrayList<>();
        List<Node> kids = new ArrayList<>();  // 叶子没有孩子
        Node next;                            // 叶子之间的链表
        boolean leaf() { return kids.isEmpty(); }
    }

    private Node root = new Node();
    private int up;  // 分裂时交给父节点的键

    void add(int x) {
        Node right = insert(root, x);
        if (right != null) {  // 根分裂，树长高
            Node r = new Node();
            r.keys.add(up);
            r.kids.add(root);
            r.kids.add(right);
            root = r;
        }
    }

    private Node insert(Node n, int x) {
        int i = 0;
        while (i < n.keys.size() && x >= n.keys.get(i)) i++;
        if (n.leaf()) {
            n.keys.add(i, x);
        } else {
            Node right = insert(n.kids.get(i), x);
            if (right == null) return null;
            n.keys.add(i, up);
            n.kids.add(i + 1, right);
        }
        return n.keys.size() > MAX ? split(n) : null;
    }

    private Node split(Node n) {
        int mid = n.keys.size() / 2, size = n.keys.size();
        Node r = new Node();
        up = n.keys.get(mid);
        if (n.leaf()) {  // 复制上去，右边仍保留
            r.keys.addAll(n.keys.subList(mid, size));
            r.next = n.next;
            n.next = r;
        } else {  // 移动上去，自己不保留
            r.keys.addAll(n.keys.subList(mid + 1, size));
            r.kids.addAll(n.kids.subList(mid + 1, size + 1));
            n.kids.subList(mid + 1, size + 1).clear();
        }
        n.keys.subList(mid, size).clear();
        return r;
    }

    /** 从最左边的叶子一路往右扫 */
    List<Integer> scan() {
        Node p = root;
        while (!p.leaf()) p = p.kids.get(0);
        List<Integer> res = new ArrayList<>();
        for (; p != null; p = p.next) res.addAll(p.keys);
        return res;
    }

    int height() {
        int h = 1;
        for (Node p = root; !p.leaf(); p = p.kids.get(0)) h++;
        return h;
    }
}

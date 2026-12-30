package basics.rbtree;

import java.util.*;

// 红黑树：插入
// 插入的节点先染红。叔叔红就变色往上推，叔叔黑就旋转加变色。
class RedBlackTree {
    static class Node {
        int val;
        boolean red = true;  // 新节点是红色
        Node left, right, parent;
        Node(int val) { this.val = val; }
    }

    Node root;

    void add(int x) {
        Node n = new Node(x), p = null;
        for (Node c = root; c != null; ) {
            p = c;
            c = x < c.val ? c.left : c.right;
        }
        n.parent = p;
        if (p == null) root = n;
        else if (x < p.val) p.left = n;
        else p.right = n;
        fix(n);
    }

    private void fix(Node n) {
        while (n != root && n.parent.red) {
            Node p = n.parent, g = p.parent;
            boolean left = p == g.left;
            Node u = left ? g.right : g.left;
            if (u != null && u.red) {  // 叔叔红
                p.red = u.red = false;
                g.red = true;
                n = g;
            } else {  // 叔叔黑
                if (n == (left ? p.right : p.left)) {
                    n = p;
                    rotate(n, left);
                    p = n.parent;
                }
                p.red = false;
                g.red = true;
                rotate(g, !left);
            }
        }
        root.red = false;
    }

    /** toLeft 为 true 时左旋，否则右旋 */
    private void rotate(Node x, boolean toLeft) {
        Node y = toLeft ? x.right : x.left, p = x.parent;
        Node mid = toLeft ? y.left : y.right;
        if (toLeft) { x.right = mid; y.left = x; }
        else        { x.left = mid;  y.right = x; }
        if (mid != null) mid.parent = x;
        x.parent = y;
        y.parent = p;
        if (p == null) root = y;
        else if (p.left == x) p.left = y;
        else p.right = y;
    }

    /** 层序输出，红节点前面加 R，黑节点加 B */
    List<String> dump() {
        List<String> res = new ArrayList<>();
        Queue<Node> q = new ArrayDeque<>();
        if (root != null) q.offer(root);
        while (!q.isEmpty()) {
            Node n = q.poll();
            res.add((n.red ? "R" : "B") + n.val);
            if (n.left != null) q.offer(n.left);
            if (n.right != null) q.offer(n.right);
        }
        return res;
    }
}

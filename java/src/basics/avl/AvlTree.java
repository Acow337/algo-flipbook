package basics.avl;

import java.util.*;

// AVL 树与旋转：插入与旋转
// 左左右旋，右右左旋；左右先左后右，右左先右后左。失衡节点看两步路径，就知道是哪一种。
class AvlTree {
    static class Node {
        int val, height = 1;
        Node left, right;
        Node(int val) { this.val = val; }
    }

    Node root;

    void add(int x) { root = insert(root, x); }

    private Node insert(Node n, int x) {
        if (n == null) return new Node(x);
        if (x < n.val) n.left = insert(n.left, x);
        else n.right = insert(n.right, x);
        update(n);
        int bf = height(n.left) - height(n.right);
        if (bf > 1) {
            if (x > n.left.val)  // LR 型
                n.left = rotateLeft(n.left);
            return rotateRight(n);  // LL 型
        }
        if (bf < -1) {
            if (x < n.right.val)  // RL 型
                n.right = rotateRight(n.right);
            return rotateLeft(n);  // RR 型
        }
        return n;
    }

    private Node rotateRight(Node y) {
        Node x = y.left;
        y.left = x.right;  // x 的右子树过继给 y
        x.right = y;
        update(y);  // 先更新下面的
        update(x);
        return x;
    }

    private Node rotateLeft(Node x) {
        Node y = x.right;
        x.right = y.left;
        y.left = x;
        update(x);
        update(y);
        return y;
    }

    private int height(Node n) { return n == null ? 0 : n.height; }

    private void update(Node n) {
        n.height = 1 + Math.max(height(n.left), height(n.right));
    }

    List<Integer> levelOrder() {
        List<Integer> res = new ArrayList<>();
        Queue<Node> q = new ArrayDeque<>();
        if (root != null) q.offer(root);
        while (!q.isEmpty()) {
            Node n = q.poll();
            res.add(n.val);
            if (n.left != null) q.offer(n.left);
            if (n.right != null) q.offer(n.right);
        }
        return res;
    }
}

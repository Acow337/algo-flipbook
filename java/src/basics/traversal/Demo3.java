package basics.traversal;

import java.util.*;
import common.*;

// 二叉树的四种遍历：后序（递归）
// 前中后说的是根在第几个被访问。DFS 用栈（递归就是系统帮你压栈），BFS 用队列。
class Demo3 {
    List<Integer> traverse(TreeNode root) {
        List<Integer> res = new ArrayList<>();
        dfs(root, res);
        return res;
    }

    void dfs(TreeNode node, List<Integer> res) {
        if (node == null) return;
        dfs(node.left, res);
        dfs(node.right, res);
        res.add(node.val);
    }
}

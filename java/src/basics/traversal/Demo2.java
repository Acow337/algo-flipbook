package basics.traversal;

import java.util.*;
import common.*;

// 二叉树的四种遍历：中序（递归）
// 前中后说的是根在第几个被访问。DFS 用栈（递归就是系统帮你压栈），BFS 用队列。
class Demo2 {
    List<Integer> traverse(TreeNode root) {
        List<Integer> res = new ArrayList<>();
        dfs(root, res);
        return res;
    }

    void dfs(TreeNode node, List<Integer> res) {
        if (node == null) return;
        dfs(node.left, res);
        res.add(node.val);
        dfs(node.right, res);
    }
}

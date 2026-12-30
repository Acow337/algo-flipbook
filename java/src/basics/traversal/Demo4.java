package basics.traversal;

import java.util.*;
import common.*;

// 二叉树的四种遍历：层序（队列）
// 前中后说的是根在第几个被访问。DFS 用栈（递归就是系统帮你压栈），BFS 用队列。
class Demo4 {
    List<List<Integer>> levelOrder(TreeNode root) {
        List<List<Integer>> res = new ArrayList<>();
        Queue<TreeNode> q = new ArrayDeque<>();
        if (root != null) q.offer(root);
        while (!q.isEmpty()) {
            int size = q.size();  // 这一层有几个
            List<Integer> level = new ArrayList<>();
            for (int i = 0; i < size; i++) {
                TreeNode node = q.poll();
                level.add(node.val);
                if (node.left != null) q.offer(node.left);
                if (node.right != null) q.offer(node.right);
            }
            res.add(level);
        }
        return res;
    }
}

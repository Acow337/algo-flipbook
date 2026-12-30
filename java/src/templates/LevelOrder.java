package templates;

import java.util.*;
import common.*;

// 二叉树层序遍历。先记住这一层有几个，再一个个出队。
class LevelOrder {
    List<List<Integer>> levels(TreeNode root) {
        List<List<Integer>> res = new ArrayList<>();
        Queue<TreeNode> q = new ArrayDeque<>();
        if (root != null) q.offer(root);
        while (!q.isEmpty()) {
            List<Integer> row = new ArrayList<>();
            for (int i = q.size(); i > 0; i--) {
                TreeNode x = q.poll();
                row.add(x.val);
                if (x.left != null) q.offer(x.left);
                if (x.right != null) q.offer(x.right);
            }
            res.add(row);
        }
        return res;
    }
}

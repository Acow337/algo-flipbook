package leetcode.p0102;

import java.util.*;
import common.*;

// 102. 二叉树的层序遍历：一层一层来
// https://leetcode.cn/problems/binary-tree-level-order-traversal/
// 用队列做 BFS，每一层开始前先记下队列里有几个，处理完这几个就是一层。
class Solution {
    public List<List<Integer>> levelOrder(TreeNode root) {
        List<List<Integer>> res = new ArrayList<>();
        if (root == null) return res;
        Queue<TreeNode> q = new ArrayDeque<>();
        q.offer(root);
        while (!q.isEmpty()) {
            int size = q.size();  // 这一层有几个
            List<Integer> level = new ArrayList<>();
            for (int i = 0; i < size; i++) {
                TreeNode n = q.poll();
                level.add(n.val);
                if (n.left != null) q.offer(n.left);
                if (n.right != null) q.offer(n.right);
            }
            res.add(level);
        }
        return res;
    }
}

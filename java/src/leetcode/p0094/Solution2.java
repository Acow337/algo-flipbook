package leetcode.p0094;

import java.util.*;
import common.*;

// 94. 二叉树的中序遍历：Morris（O(1) 空间）
// https://leetcode.cn/problems/binary-tree-inorder-traversal/
// 左、根、右。递归最简单，用栈能改成循环，Morris 遍历用空闲的右指针搭桥，连栈都省了。
class Solution2 {
    public List<Integer> inorderTraversal(TreeNode root) {
        List<Integer> res = new ArrayList<>();
        TreeNode cur = root;
        while (cur != null) {
            if (cur.left == null) {
                res.add(cur.val);
                cur = cur.right;
                continue;
            }
            TreeNode p = cur.left;
            while (p.right != null && p.right != cur)
                p = p.right;
            if (p.right == null) {  // 第一次来：搭桥
                p.right = cur;
                cur = cur.left;
            } else {  // 第二次来：拆桥
                p.right = null;
                res.add(cur.val);
                cur = cur.right;
            }
        }
        return res;
    }
}

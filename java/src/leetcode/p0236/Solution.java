package leetcode.p0236;

import java.util.*;
import common.*;

// 236. 二叉树的最近公共祖先：往上汇报
// https://leetcode.cn/problems/lowest-common-ancestor-of-a-binary-tree/
// 后序往上汇报：“我这边找到了谁”。左右两边都有收获的那个节点，就是答案。
class Solution {
    public TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {
        if (root == null || root == p || root == q) return root;
        TreeNode left = lowestCommonAncestor(root.left, p, q);
        TreeNode right = lowestCommonAncestor(root.right, p, q);
        if (left != null && right != null) return root; // 分在两边
        return left != null ? left : right;
    }
}

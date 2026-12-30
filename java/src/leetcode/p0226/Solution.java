package leetcode.p0226;

import java.util.*;
import common.*;

// 226. 翻转二叉树：逐个交换
// https://leetcode.cn/problems/invert-binary-tree/
// 每个节点都交换左右孩子，整棵树就翻过来了。
class Solution {
    public TreeNode invertTree(TreeNode root) {
        if (root == null) return null;
        TreeNode t = root.left;
        root.left = root.right;
        root.right = t;
        invertTree(root.left);
        invertTree(root.right);
        return root;
    }
}

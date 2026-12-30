package leetcode.p0094;

import java.util.*;
import common.*;

// 94. 二叉树的中序遍历：递归
// https://leetcode.cn/problems/binary-tree-inorder-traversal/
// 左、根、右。递归最简单，用栈能改成循环，Morris 遍历用空闲的右指针搭桥，连栈都省了。
class Solution {
    private final List<Integer> res = new ArrayList<>();

    public List<Integer> inorderTraversal(TreeNode root) {
        if (root != null) {
            inorderTraversal(root.left);
            res.add(root.val);
            inorderTraversal(root.right);
        }
        return res;
    }
}

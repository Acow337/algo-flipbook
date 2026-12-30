package leetcode.p0105;

import java.util.*;
import common.*;

// 105. 从前序与中序遍历序列构造二叉树：找根，分左右
// https://leetcode.cn/problems/construct-binary-tree-from-preorder-and-inorder-traversal/
// 前序的第一个是根；在中序里找到它，左边是左子树，右边是右子树。递归下去。
class Solution {
    private int p = 0;  // 前序里轮到谁当根
    private final Map<Integer, Integer> at = new HashMap<>(); // 值 -> 中序下标

    public TreeNode buildTree(int[] preorder, int[] inorder) {
        for (int i = 0; i < inorder.length; i++) at.put(inorder[i], i);
        return build(preorder, 0, inorder.length - 1);
    }

    private TreeNode build(int[] pre, int l, int r) {  // 中序的 [l, r]
        if (l > r) return null;
        TreeNode root = new TreeNode(pre[p++]);
        int m = at.get(root.val);
        root.left = build(pre, l, m - 1);
        root.right = build(pre, m + 1, r);
        return root;
    }
}

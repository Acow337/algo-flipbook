package leetcode.p0543;

import java.util.*;
import common.*;

// 543. 二叉树的直径：在哪里拐弯
// https://leetcode.cn/problems/diameter-of-binary-tree/
// 最长路一定在某个节点拐弯，长度 = 左深度 + 右深度。求深度的时候顺手更新最大值。
class Solution {
    private int best = 0;

    public int diameterOfBinaryTree(TreeNode root) {
        depth(root);
        return best;
    }

    private int depth(TreeNode node) {
        if (node == null) return 0;
        int left = depth(node.left);
        int right = depth(node.right);
        best = Math.max(best, left + right);
        return Math.max(left, right) + 1;
    }
}

package leetcode.p0124;

import java.util.*;
import common.*;

// 124. 二叉树中的最大路径和：负的不要
// https://leetcode.cn/problems/binary-tree-maximum-path-sum/
// 每个节点往上交“从我出发往下走，最多能拿多少”，负的就当 0 不要；同时用左 + 自己 + 右更新答案。
class Solution {
    private int best = Integer.MIN_VALUE;

    public int maxPathSum(TreeNode root) {
        gain(root);
        return best;
    }

    private int gain(TreeNode node) {
        if (node == null) return 0;
        int left = Math.max(0, gain(node.left));
        int right = Math.max(0, gain(node.right));
        best = Math.max(best, left + node.val + right);
        return node.val + Math.max(left, right);
    }
}

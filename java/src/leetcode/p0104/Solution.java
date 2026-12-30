package leetcode.p0104;

import java.util.*;
import common.*;

// 104. 二叉树的最大深度：往上交深度
// https://leetcode.cn/problems/maximum-depth-of-binary-tree/
// 树的深度 = max(左边深度, 右边深度) + 1。
class Solution {
    public int maxDepth(TreeNode root) {
        if (root == null) return 0;
        int left = maxDepth(root.left);
        int right = maxDepth(root.right);
        return Math.max(left, right) + 1;
    }
}

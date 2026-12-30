package leetcode.p0101;

import java.util.*;
import common.*;

// 101. 对称二叉树：照镜子
// https://leetcode.cn/problems/symmetric-tree/
// 两个指针照镜子：一个往左走，另一个就往右走。外侧和外侧比，内侧和内侧比。
class Solution {
    public boolean isSymmetric(TreeNode root) {
        return check(root.left, root.right);
    }

    private boolean check(TreeNode a, TreeNode b) {
        if (a == null && b == null) return true;
        if (a == null || b == null) return false;
        return a.val == b.val
            && check(a.left, b.right)   // 外侧
            && check(a.right, b.left);  // 内侧
    }
}

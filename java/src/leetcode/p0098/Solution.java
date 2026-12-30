package leetcode.p0098;

import java.util.*;
import common.*;

// 98. 验证二叉搜索树：带着范围往下走
// https://leetcode.cn/problems/validate-binary-search-tree/
// 给每个节点一个允许的范围。往左走，上限变成父节点；往右走，下限变成父节点。
class Solution {
    public boolean isValidBST(TreeNode root) {
        return check(root, Long.MIN_VALUE, Long.MAX_VALUE);
    }

    private boolean check(TreeNode n, long lo, long hi) {
        if (n == null) return true;
        if (n.val <= lo || n.val >= hi) return false;
        return check(n.left, lo, n.val)
            && check(n.right, n.val, hi);
    }
}

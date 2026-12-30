package basics.bst;

import java.util.*;
import common.*;

// 二叉搜索树：删除
// 左小右大，中序有序。删除有两个孩子的节点时，用右子树里最小的那个（后继）来顶替。
class Demo3 {
    TreeNode delete(TreeNode root, int x) {
        if (root == null) return null;
        if (x < root.val) {
            root.left = delete(root.left, x);
        } else if (x > root.val) {
            root.right = delete(root.right, x);
        } else {
            if (root.left == null) return root.right;
            if (root.right == null) return root.left;
            TreeNode m = root.right;
            while (m.left != null) m = m.left;
            root.val = m.val;
            root.right = delete(root.right, m.val);
        }
        return root;
    }
}

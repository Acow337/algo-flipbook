package basics.bst;

import java.util.*;
import common.*;

// 二叉搜索树：插入
// 左小右大，中序有序。删除有两个孩子的节点时，用右子树里最小的那个（后继）来顶替。
class Demo2 {
    TreeNode insert(TreeNode root, int x) {
        if (root == null) return new TreeNode(x);
        if (x < root.val) {
            root.left = insert(root.left, x);
        } else {
            root.right = insert(root.right, x);
        }
        return root;
    }
}

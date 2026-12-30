package basics.bst;

import java.util.*;
import common.*;

// 二叉搜索树：查找
// 左小右大，中序有序。删除有两个孩子的节点时，用右子树里最小的那个（后继）来顶替。
class Demo {
    boolean search(TreeNode root, int x) {
        TreeNode cur = root;
        while (cur != null) {
            if (x == cur.val) return true;
            cur = x < cur.val ? cur.left : cur.right;
        }
        return false;
    }
}

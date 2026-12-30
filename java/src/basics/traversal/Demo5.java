package basics.traversal;

import java.util.*;
import common.*;

// 二叉树的四种遍历：中序（迭代）
// 前中后说的是根在第几个被访问。DFS 用栈（递归就是系统帮你压栈），BFS 用队列。
class Demo5 {
    List<Integer> inorder(TreeNode root) {
        List<Integer> res = new ArrayList<>();
        Deque<TreeNode> st = new ArrayDeque<>();
        TreeNode cur = root;
        while (cur != null || !st.isEmpty()) {
            while (cur != null) {
                st.push(cur);
                cur = cur.left;
            }
            cur = st.pop();
            res.add(cur.val);
            cur = cur.right;
        }
        return res;
    }
}

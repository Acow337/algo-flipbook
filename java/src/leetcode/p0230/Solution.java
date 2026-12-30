package leetcode.p0230;

import java.util.*;
import common.*;

// 230. 二叉搜索树中第 K 小的元素：数到第 k 个
// https://leetcode.cn/problems/kth-smallest-element-in-a-bst/
// BST 的中序遍历就是从小到大，数到第 k 个就停。
class Solution {
    public int kthSmallest(TreeNode root, int k) {
        Deque<TreeNode> st = new ArrayDeque<>();
        TreeNode cur = root;
        while (true) {
            while (cur != null) {
                st.push(cur);
                cur = cur.left;
            }
            cur = st.pop();
            if (--k == 0) return cur.val;
            cur = cur.right;
        }
    }
}

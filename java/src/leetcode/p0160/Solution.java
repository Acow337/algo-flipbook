package leetcode.p0160;

import java.util.*;
import common.*;

// 160. 相交链表：走对方走过的路
// https://leetcode.cn/problems/intersection-of-two-linked-lists/
// 走完自己的路，再走对方的路。两个人走的总长度相同，会同时到达交点。
class Solution {
    public ListNode getIntersectionNode(ListNode headA, ListNode headB) {
        ListNode p = headA, q = headB;
        while (p != q) {
            p = p == null ? headB : p.next;
            q = q == null ? headA : q.next;
        }
        return p;
    }
}

package leetcode.p0021;

import java.util.*;
import common.*;

// 21. 合并两个有序链表：拉拉链
// https://leetcode.cn/problems/merge-two-sorted-lists/
// 像拉拉链：谁的头更小就接谁，剩下的一截直接接上。
class Solution {
    public ListNode mergeTwoLists(ListNode l1, ListNode l2) {
        ListNode dummy = new ListNode(), tail = dummy;
        while (l1 != null && l2 != null) {
            if (l1.val <= l2.val) {
                tail.next = l1;
                l1 = l1.next;
            } else {
                tail.next = l2;
                l2 = l2.next;
            }
            tail = tail.next;
        }
        tail.next = l1 != null ? l1 : l2;
        return dummy.next;
    }
}

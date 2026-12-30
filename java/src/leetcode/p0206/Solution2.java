package leetcode.p0206;

import java.util.*;
import common.*;

// 206. 反转链表：递归
// https://leetcode.cn/problems/reverse-linked-list/
// 三个指针 prev、cur、next，先记住后面，再掉头，然后整体前进。
class Solution2 {
    public ListNode reverseList(ListNode head) {
        if (head == null || head.next == null) return head;
        ListNode newHead = reverseList(head.next);
        head.next.next = head;  // 让后一个指回自己
        head.next = null;       // 自己先断开
        return newHead;
    }
}

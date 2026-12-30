package leetcode.p0206;

import java.util.*;
import common.*;

// 206. 反转链表：迭代
// https://leetcode.cn/problems/reverse-linked-list/
// 三个指针 prev、cur、next，先记住后面，再掉头，然后整体前进。
class Solution {
    public ListNode reverseList(ListNode head) {
        ListNode prev = null, cur = head;
        while (cur != null) {
            ListNode next = cur.next;  // 记
            cur.next = prev;           // 转
            prev = cur;                // 走
            cur = next;                // 走
        }
        return prev;
    }
}

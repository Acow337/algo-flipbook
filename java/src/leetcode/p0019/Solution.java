package leetcode.p0019;

import java.util.*;
import common.*;

// 19. 删除链表的倒数第 N 个结点：保持距离
// https://leetcode.cn/problems/remove-nth-node-from-end-of-list/
// 快指针先走 n 步，然后一起走。快的到末尾时，慢的正好在要删的前一个。
class Solution {
    public ListNode removeNthFromEnd(ListNode head, int n) {
        ListNode dummy = new ListNode(0, head);
        ListNode slow = dummy, fast = dummy;
        for (int i = 0; i < n; i++) fast = fast.next;
        while (fast.next != null) {
            fast = fast.next;
            slow = slow.next;
        }
        slow.next = slow.next.next;
        return dummy.next;
    }
}

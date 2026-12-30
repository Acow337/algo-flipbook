package templates;

import java.util.*;
import common.*;

// 反转链表、找中点。反转：记、转、走。中点：快的走两步。
class Linked {
    ListNode reverse(ListNode head) {
        ListNode prev = null;
        while (head != null) {
            ListNode next = head.next;      // 先记住后面
            head.next = prev;               // 掉头
            prev = head;
            head = next;
        }
        return prev;
    }

    ListNode middle(ListNode head) {        // 偶数个时是靠右那个
        ListNode slow = head, fast = head;
        while (fast != null && fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;
        }
        return slow;
    }
}

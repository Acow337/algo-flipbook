package leetcode.p0142;

import java.util.*;
import common.*;

// 142. 环形链表 II：龟兔赛跑
// https://leetcode.cn/problems/linked-list-cycle-ii/
// 龟兔赛跑：快的走两步慢的走一步，有环必相遇。相遇后一个回起点，都走一步，再相遇就是入口。
class Solution {
    public ListNode detectCycle(ListNode head) {
        ListNode slow = head, fast = head;
        while (fast != null && fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;
            if (slow == fast) {
                ListNode p = head;
                while (p != slow) {
                    p = p.next;
                    slow = slow.next;
                }
                return p;
            }
        }
        return null;
    }
}

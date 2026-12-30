package leetcode.p0025;

import java.util.*;
import common.*;

// 25. K 个一组翻转链表：头插法
// https://leetcode.cn/problems/reverse-nodes-in-k-group/
// 先数够不够 k 个，再用头插法：把 start 后面的节点一个个挪到这一组的最前面。
class Solution {
    public ListNode reverseKGroup(ListNode head, int k) {
        ListNode dummy = new ListNode(0, head), pre = dummy;
        while (true) {
            ListNode end = pre;
            for (int i = 0; i < k && end != null; i++) end = end.next;
            if (end == null) break;  // 不够 k 个
            ListNode start = pre.next;
            for (int i = 1; i < k; i++) {  // 头插 k-1 次
                ListNode move = start.next;
                start.next = move.next;
                move.next = pre.next;
                pre.next = move;
            }
            pre = start;
        }
        return dummy.next;
    }
}

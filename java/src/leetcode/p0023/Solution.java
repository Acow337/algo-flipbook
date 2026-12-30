package leetcode.p0023;

import java.util.*;
import common.*;

// 23. 合并 K 个升序链表：小顶堆
// https://leetcode.cn/problems/merge-k-sorted-lists/
// 所有链表的头放进小顶堆，每次弹出最小的接上，再把它的下一个放进堆。
class Solution {
    public ListNode mergeKLists(ListNode[] lists) {
        PriorityQueue<ListNode> pq =
            new PriorityQueue<>((a, b) -> Integer.compare(a.val, b.val));
        for (ListNode h : lists)
            if (h != null) pq.offer(h);
        ListNode dummy = new ListNode(), tail = dummy;
        while (!pq.isEmpty()) {
            ListNode min = pq.poll();
            tail.next = min;
            tail = min;
            if (min.next != null) pq.offer(min.next);
        }
        return dummy.next;
    }
}

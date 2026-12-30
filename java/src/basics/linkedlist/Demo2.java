package basics.linkedlist;

import java.util.*;
import common.*;

// 链表的插入与删除：删除
// 插入：先接后断（新节点先指向后面，再让前面指向新节点）。删除：前一个跨过去。头节点麻烦，就加一个哨兵。
class Demo2 {
    ListNode removeAt(ListNode head, int pos) {
        ListNode dummy = new ListNode(0, head);
        ListNode p = dummy;
        for (int i = 0; i < pos; i++) p = p.next;
        p.next = p.next.next;
        return dummy.next;
    }
}

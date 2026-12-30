/* 力扣：链表 */
(function () {
  'use strict';
  const AF = window.AF, { V, S, U } = AF, J = String.raw, DX = 86;
  const listIn = (key, def, o = {}) => ({ key, type: 'ints', label: o.label, def, min: o.min ?? 1, max: o.max || 7, lo: -99, hi: 99, sorted: o.sorted });
  const chain = (vals, p = 'n', x0 = 0, y = 0) => vals.map((v, i) => ({ id: p + i, v, next: i + 1 < vals.length ? p + (i + 1) : null, x: x0 + i * DX, y }));
  const vals = (by, id) => { const o = []; for (; id; id = by(id).next) o.push(by(id).v); return o; };

  AF.add({
    id: 'lc206', no: 206, title: '反转链表', slug: 'reverse-linked-list', diff: 'easy', cat: 'lc-list', tags: ['链表', '递归'],
    brief: '把一条单链表的方向整个反过来，返回新的头节点。',
    key: '三个指针 `prev、cur、next`，==先记住后面，再掉头，然后整体前进==。',
    idea: `
      让每个节点的箭头从指向后面改成指向前面。

      问题是：cur 一掉头，后面的链就没人牵着了。所以每一步都是固定的四个动作：

      1. **记**：\`next = cur.next\`，先牵住后面。
      2. **转**：\`cur.next = prev\`，箭头掉头。
      3. **走**：\`prev = cur\`。
      4. **走**：\`cur = next\`。

      cur 变成 null 时，prev 就是新的头。

      **递归写法**：先把后面的反转好，此时 \`head.next\` 是后半段的最后一个，让它指回自己：\`head.next.next = head\`，再把自己的 next 断开。
    `,
    cx: [['迭代', 'O(n)', 'O(1)'], ['递归', 'O(n)', 'O(n)', '调用栈']],
    traps: ['忘了先保存 `next`，后半条链就丢了。', '返回的是 `prev` 不是 `cur`，cur 最后是 null。', '递归写法忘了 `head.next = null`，会形成环。'],
    qa: [['为什么要三个指针？', 'prev 是要指向的目标，cur 是正在处理的节点，next 防止后面的链丢失。少一个都不行。'], ['怎么只反转从 left 到 right 的一段？', '找到 left 的前一个节点，用头插法把后面的节点依次插到它后面（LC 92）。']],
    rel: ['lc25', 'linkedlist', 'lc21'],
    demos: [{
      name: '迭代', inputs: [listIn('head', [1, 2, 3, 4, 5], { min: 0 })], gen: () => ({ head: U.uniq(U.rnd(3, 7), 1, 30) }), ref: ({ head }) => head.slice().reverse(),
      code: J`
class Solution {
    public ListNode reverseList(ListNode head) {
        ListNode prev = null, cur = head;     //@init
        while (cur != null) {
            ListNode next = cur.next;         // 记 //@save
            cur.next = prev;                  // 转 //@turn
            prev = cur;                       // 走 //@move
            cur = next;                       // 走 //@move
        }
        return prev;                          //@end
    }
}`,
      run(R, { head }) {
        const N = chain(head), by = (id) => N.find((n) => n.id === id); let prev = null, cur = N.length ? 'n0' : null, nx = null;
        R.draw((h) => [V.list(N.length ? N : [{ id: 'e', v: '空', ghost: 1, next: undefined, x: 0, y: 0 }], { hl: (id) => (id === cur ? 'cur' : id === nx ? 'cmp' : h.done && h.done.has(id) ? 'ok' : ''), eh: h.eh, ptr: { prev: { i: prev, c: 'g', up: 1 }, cur: { i: cur, up: 1 }, next: { i: nx, c: 'a', up: 1 } }, b: { ext: [-76, -70, (N.length - 1) * DX + 80, 30] } })]);
        const done = new Set(), nm = (id) => (id ? by(id).v : null);
        R.step('init', 'prev 一开始是 null，cur 指着头节点。', { done, v: { prev: null, cur: nm(cur) } });
        while (cur) {
          nx = by(cur).next; R.step('save', `**记**：先用 next 牵住后面的 ${nx ? nm(nx) : 'null'}，免得丢了。`, { done, v: { next: nm(nx) } });
          by(cur).next = prev; if (!prev) by(cur).nilDir = -1; R.step('turn', `**转**：${nm(cur)} 的箭头掉头，指向 ${prev ? nm(prev) : 'null'}。`, { k: 'swap', done, eh: { [cur]: 'cur' } });
          done.add(cur); prev = cur; cur = nx; nx = null; R.step('move', `**走**：prev 和 cur 都往前一步。`, { done: new Set(done), v: { prev: nm(prev), cur: nm(cur), next: undefined } });
        }
        R.step('end', prev ? `cur 是 null，全部掉头完成。新的头是 prev，也就是 ${nm(prev)}。` : '空链表，直接返回。', { k: 'ok', done });
        return vals(by, prev);
      },
    }, {
      name: '递归', inputs: [listIn('head', [1, 2, 3, 4], { min: 0, max: 6 })], gen: () => ({ head: U.uniq(U.rnd(3, 5), 1, 30) }), ref: ({ head }) => head.slice().reverse(),
      code: J`
class Solution {
    public ListNode reverseList(ListNode head) {
        if (head == null || head.next == null) return head; //@base
        ListNode newHead = reverseList(head.next);          //@down
        head.next.next = head;     // 让后一个指回自己       //@back
        head.next = null;          // 自己先断开             //@cut
        return newHead;                                     //@ret
    }
}`,
      run(R, { head }) {
        const N = chain(head), by = (id) => N.find((n) => n.id === id), st = [];
        R.draw((h) => [[V.list(N.length ? N : [{ id: 'e', v: '空', ghost: 1, next: undefined, x: 0, y: 0 }], { hl: h.hl, eh: h.eh, ptr: h.p ? { head: { i: h.p, up: 1 } } : {}, b: { ext: [-76, -62, Math.max(1, N.length - 1) * DX + 80, 64] } }), V.calls(st.map((x) => `reverse(${x})`), { w: 104, cap: Math.max(2, N.length), h: 26 })]]);
        R.step(null, '递归的思路：先相信后面的能反转好，再处理自己。', { v: {} });
        const go = (id) => {
          st.push(id ? by(id).v : 'null');
          if (!id || !by(id).next) { R.step('base', id ? `${by(id).v} 是最后一个，它就是**新的头**，直接返回。` : '空链表，直接返回。', { hl: id ? { [id]: 'ok' } : {}, p: id, v: { head: id ? by(id).v : null } }); st.pop(); return id; }
          R.step('down', `${by(id).v} 后面还有，先去反转后面的。`, { hl: { [id]: 'cur' }, p: id, v: { head: by(id).v } });
          const nxt = by(id).next, r = go(nxt);
          by(nxt).next = id; delete by(nxt).nilDir; R.step('back', `回到 ${by(id).v}：后面的都反转好了。让 ${by(nxt).v} **指回** ${by(id).v}。`, { k: 'swap', hl: { [id]: 'cur', [nxt]: 'cmp' }, eh: { [nxt]: 'cur' }, p: id, v: { head: by(id).v, newHead: by(r).v } });
          by(id).next = null; by(id).nilDir = id === 'n0' ? -1 : 'd'; R.step('cut', `${by(id).v} 自己的箭头断开，指向 null，否则会成环。`, { hl: { [id]: 'cur' }, eh: { [id]: 'cur' }, p: id });
          st.pop(); return r;
        };
        const r = go(N.length ? 'n0' : null);
        R.step('ret', r ? `全部返回，新的头是 ${by(r).v}。` : '返回 null。', { k: 'ok', hl: r ? { [r]: 'ok' } : {}, v: { head: undefined } });
        return vals(by, r);
      },
    }],
  });

  AF.add({
    id: 'lc21', no: 21, title: '合并两个有序链表', slug: 'merge-two-sorted-lists', diff: 'easy', cat: 'lc-list', tags: ['链表', '归并'],
    brief: '两条链表各自从小到大排好了，把它们合成一条，仍然从小到大。',
    key: '像拉拉链：==谁的头更小就接谁==，剩下的一截直接接上。',
    idea: `
      两条链都有序，所以最小的节点一定在两个头里。每次比较两个头，把小的接到结果后面，那条链前进一步。

      一条走完后，另一条剩下的本来就有序，**整段接上**就行，不用一个个搬。

      用一个哨兵节点 \`dummy\` 开头，就不用单独处理“结果还是空的”这种情况。
    `,
    cx: [['迭代', 'O(m + n)', 'O(1)', '只改指针，不新建节点'], ['递归', 'O(m + n)', 'O(m + n)']],
    traps: ['接完一个节点后，`tail` 也要往后走。', '循环结束后别忘了接上剩余部分。'],
    qa: [['为什么用 `<=` 而不是 `<`？', '两个值相等时先取 l1 的，保持稳定。结果都正确，稳定性在归并排序里很重要。'], ['合并 k 条怎么做？', '用小顶堆每次取最小的头，或者两两合并，都是 O(N log k)（LC 23）。']],
    rel: ['lc23', 'lc148', 'mergesort'],
    demos: [{
      name: '拉拉链', inputs: [listIn('l1', [1, 4, 6], { min: 0, max: 5, sorted: true }), listIn('l2', [2, 3, 5, 9], { min: 0, max: 5, sorted: true })], gen: () => ({ l1: U.ints(U.rnd(2, 4), 1, 30).sort((a, b) => a - b), l2: U.ints(U.rnd(2, 4), 1, 30).sort((a, b) => a - b) }), presets: [['一条是空的', { l1: [], l2: [1, 2] }]], ref: ({ l1, l2 }) => l1.concat(l2).sort((a, b) => a - b),
      code: J`
class Solution {
    public ListNode mergeTwoLists(ListNode l1, ListNode l2) {
        ListNode dummy = new ListNode(), tail = dummy; //@init
        while (l1 != null && l2 != null) {
            if (l1.val <= l2.val) {                    //@cmp
                tail.next = l1;                        //@a
                l1 = l1.next;                          //@a
            } else {
                tail.next = l2;                        //@b
                l2 = l2.next;                          //@b
            }
            tail = tail.next;                          //@a,b
        }
        tail.next = l1 != null ? l1 : l2;              //@rest
        return dummy.next;                             //@end
    }
}`,
      run(R, { l1, l2 }) {
        const N = [{ id: 'd', v: '哨兵', ghost: 1, next: undefined, x: 0, y: 206 }, ...chain(l1, 'a', DX, 0).map((n) => ({ ...n, c: 'vis' })), ...chain(l2, 'b', DX, 102).map((n) => ({ ...n, c: 'p' }))], by = (id) => N.find((n) => n.id === id);
        let a = l1.length ? 'a0' : null, b = l2.length ? 'b0' : null, t = 'd', k = 1; const n = l1.length + l2.length;
        R.draw((h) => [V.list(N, { hl: h.hl, eh: h.eh, ptr: { l1: { i: a, c: 'b', up: 1 }, l2: { i: b, c: 'p', up: 1 }, tail: { i: t } }, b: { ext: [-34, -56, (n + 1) * DX - 10, 268] } })]);
        const vv = () => ({ l1: a ? by(a).v : null, l2: b ? by(b).v : null, tail: t === 'd' ? '哨兵' : by(t).v });
        R.step('init', '上面两条是输入，下面从哨兵开始拼结果，tail 指着结果的末尾。', { v: vv() });
        while (a && b) {
          const useA = by(a).v <= by(b).v, id = useA ? a : b;
          R.step('cmp', `比较两个头：${by(a).v} 和 ${by(b).v}，${useA ? (by(a).v === by(b).v ? '一样大，先取 l1 的' : `${by(a).v} 更小`) : `${by(b).v} 更小`}。`, { k: 'cmp', hl: { [a]: useA ? 'cur' : 'cmp', [b]: useA ? 'cmp' : 'cur' } });
          const nd = by(id), nx = nd.next; by(t).next = id; nd.x = k++ * DX; nd.y = 206; if (useA) a = nx; else b = nx; const old = t; t = id; nd.next = undefined;
          R.step(useA ? 'a' : 'b', `把 ${nd.v} 接到 tail 后面，${useA ? 'l1' : 'l2'} 和 tail 都前进一步。`, { k: 'swap', hl: { [id]: 'ok' }, eh: { [old]: 'cur' }, v: vv() });
        }
        const rest = a || b; if (rest) { by(t).next = rest; for (let q = rest; q; q = by(q).next) { by(q).x = k++ * DX; by(q).y = 206; } R.step('rest', `一条已经走完，另一条剩下的**整段接上**，不用再比。`, { k: 'swap', eh: { [t]: 'cur' }, hl: { [rest]: 'ok' }, v: { l1: undefined, l2: undefined } }); a = b = null; } else { by(t).next = null; }
        R.step('end', n ? '合并完成，返回哨兵后面的那个节点。' : '两条都是空的，返回 null。', { k: 'ok', hl: (id) => (id !== 'd' ? 'ok' : '') });
        return vals(by, by('d').next);
      },
    }],
  });

  /* 环形链表的布局：一段直线接一个圆环 */
  const ringPos = (n, pos) => { const m = n - pos, r = Math.max(52, (m * 74) / (2 * Math.PI)), cx = pos * DX + (pos ? 10 : 0) + r - 0, P = []; for (let i = 0; i < n; i++) { if (i < pos) P.push([i * DX, 0]); else { const t = Math.PI + ((i - pos) / m) * 2 * Math.PI; P.push([cx + Math.cos(t) * r, Math.sin(t) * r]); } } return P; };
  AF.add({
    id: 'lc142', no: 142, title: '环形链表 II', short: '环形链表', slug: 'linked-list-cycle-ii', diff: 'mid', cat: 'lc-list', tags: ['链表', '快慢指针', '数学'],
    brief: '判断链表里有没有环；有的话，返回环的入口节点。要求不用额外空间。',
    key: '==龟兔赛跑==：快的走两步慢的走一步，有环必相遇。相遇后一个回起点，==都走一步，再相遇就是入口==。',
    idea: `
      **第一阶段：有没有环。** 兔子每次两步，乌龟每次一步。没有环，兔子会先走到尽头；有环，兔子会绕回来，每一轮追近一步，一定能追上。

      **第二阶段：入口在哪。** 设起点到入口的距离是 a，入口到相遇点是 b，相遇点再走 c 回到入口。

      - 乌龟走了 a + b。
      - 兔子走了 a + b + k 圈，也就是 a + b + k(b + c)。
      - 兔子路程是乌龟的 2 倍，所以 a + b = k(b + c)，整理得 **a = c + (k-1)(b + c)**。

      意思是：从起点走 a 步，和从相遇点走 c 步（再多绕几圈），会在入口碰头。所以一个从起点、一个从相遇点，都走一步，相遇的地方就是入口。
    `,
    cx: [['快慢指针', 'O(n)', 'O(1)'], ['哈希集合', 'O(n)', 'O(n)', '第一个重复遇到的节点就是入口']],
    traps: ['循环条件要写 `fast != null && fast.next != null`，少一个就可能空指针。', '第二阶段两个指针**都只走一步**。'],
    qa: [['为什么兔子一定能追上，不会跳过乌龟？', '在环里，每走一轮，兔子和乌龟的距离减少 1，迟早减到 0，不会跳过。'], ['兔子一次走三步行吗？', '不一定能保证第一圈内相遇，推导入口的公式也不成立。两步是最简单可靠的选择。'], ['数组里找重复数为什么也能用它？', '把 `i → nums[i]` 看成链表的 next，重复的数就是环的入口（LC 287）。']],
    rel: ['lc160', 'lc19', 'linkedlist'],
    demos: [{
      name: '龟兔赛跑', j: false, inputs: [listIn('head', [3, 7, 2, 5, 8, 1, 6], { max: 9 }), { key: 'pos', type: 'int', label: '尾巴接到第几个（-1 表示没有环）', def: 2, min: -1, max: 8 }], check: (v) => (v.pos >= v.head.length ? 'pos 超出了链表长度' : ''), gen: () => { const n = U.rnd(5, 9); return { head: U.uniq(n, 1, 30), pos: U.rnd(0, n - 2) }; }, presets: [['没有环', { pos: -1 }], ['整条都是环', { pos: 0 }]],
      ref: ({ pos }) => pos,
      code: J`
class Solution {
    public ListNode detectCycle(ListNode head) {
        ListNode slow = head, fast = head;              //@init
        while (fast != null && fast.next != null) {
            slow = slow.next;                           //@run
            fast = fast.next.next;                      //@run
            if (slow == fast) {                         //@meet
                ListNode p = head;                      //@back
                while (p != slow) {                     //@walk
                    p = p.next;                         //@walk
                    slow = slow.next;                   //@walk
                }
                return p;                               //@entry
            }
        }
        return null;                                    //@none
    }
}`,
      run(R, { head, pos }) {
        const n = head.length, P = pos < 0 ? U.range(n, (i) => [i * DX, 0]) : ringPos(n, pos), nx = (i) => (i < 0 ? -1 : i + 1 < n ? i + 1 : pos), N = head.map((v, i) => ({ id: 'n' + i, v, next: nx(i) < 0 ? null : 'n' + nx(i), x: P[i][0], y: P[i][1], bend: n - pos === 1 && i === n - 1 ? 60 : 0 }));
        let s = 0, f = 0, step = 0; const cx = pos >= 0 ? (Math.min(...P.slice(pos).map((q) => q[0])) + Math.max(...P.slice(pos).map((q) => q[0]))) / 2 : 0;
        R.draw((h) => {
          const b = V.list(N, { hl: h.hl || {}, w: 44, h: 40 }), put = (k, name, i, side) => { if (i == null || i < 0) return; const [x, y] = P[i], inR = pos >= 0 && i >= pos, gate = pos > 0 && i === pos, dx = gate ? -0.4 : inR ? x - cx : 0, dy = gate ? -1 : inR ? y : -1, d = Math.hypot(dx, dy) || 1, q = 44 + side * 34; b.shapes.push(S.icon(k, name, x + (dx / d) * q, y + (dy / d) * q, { s: 0.78, z: 4, bub: 1 })); };
          put('hare', 'hare', h.noHare ? null : f, s === f ? 1 : 0); put('tort', 'tortoise', s, 0); if (h.p != null) put('flag', 'flag', h.p, h.p === s ? 1 : 0);
          const xs = P.map((q) => q[0]), ys = P.map((q) => q[1]); b.ext = [Math.min(...xs) - 100, Math.min(...ys) - 100, Math.max(...xs) + 100, Math.max(...ys) + (pos < 0 ? 30 : 100)];
          return [b, V.chips([{ k: 's', t: `走了 ${step} 轮` }], { id: 'st' })];
        });
        R.step('init', '乌龟和兔子都从头出发。乌龟每轮走 1 步，兔子每轮走 2 步。', { v: { slow: head[0], fast: head[0] } });
        while (f >= 0 && nx(f) >= 0) {
          s = nx(s); f = nx(nx(f)); step++;
          if (f < 0) break;
          R.step('run', `乌龟到 ${head[s]}，兔子到 ${head[f]}。`, { hl: { ['n' + s]: 'vis', ['n' + f]: 'cmp' }, v: { slow: head[s], fast: head[f] } });
          if (s === f) {
            R.step('meet', `在 ${head[s]} **相遇了**，说明有环。`, { k: 'key', hl: { ['n' + s]: 'cur' } });
            let p = 0; R.step('back', '第二阶段：小旗回到起点，乌龟留在相遇点。接下来**都只走一步**。', { k: 'swap', noHare: 1, p, hl: { n0: 'o', ['n' + s]: 'vis' }, v: { p: head[0], fast: undefined } });
            while (p !== s) { p = nx(p); s = nx(s); R.step('walk', `各走一步：小旗到 ${head[p]}，乌龟到 ${head[s]}。`, { noHare: 1, p, hl: { ['n' + p]: 'o', ['n' + s]: p === s ? 'cur' : 'vis' }, v: { p: head[p], slow: head[s] } }); }
            R.step('entry', `它们在 ${head[p]} 碰头，这就是**环的入口**（第 ${p} 个节点）。`, { k: 'ok', noHare: 1, p, hl: { ['n' + p]: 'ok' } });
            return p;
          }
        }
        f = -1; R.step('none', '兔子走到了尽头，说明没有环，返回 null。', { k: 'bad', noHare: 1, v: { fast: null } });
        return -1;
      },
    }],
  });

  AF.add({
    id: 'lc160', no: 160, title: '相交链表', slug: 'intersection-of-two-linked-lists', diff: 'easy', cat: 'lc-list', tags: ['链表', '双指针'],
    brief: '两条链表可能在某个节点汇合成一条，找出汇合的那个节点；不相交就返回 null。',
    key: '==走完自己的路，再走对方的路==。两个人走的总长度相同，会同时到达交点。',
    idea: `
      难点是两条链不一样长，同时出发会错开。

      让两个指针**走完自己的链后，跳到对方的头上继续走**。设 A 独有的长度是 a，B 独有的是 b，公共部分是 c：

      - 指针 1 走 a + c + b 后到达交点。
      - 指针 2 走 b + c + a 后到达交点。

      路程一样长，所以一定同时到达。如果不相交（c = 0），两个会同时变成 null，循环也会结束。
    `,
    cx: [['两个指针互换', 'O(m + n)', 'O(1)'], ['哈希集合', 'O(m + n)', 'O(m)']],
    traps: ['比较的是**节点本身**是不是同一个（`==`），不是值相等。', '要在指针为 null 时才跳到另一条，写成 `p.next == null` 就跳，不相交时会死循环。'],
    qa: [['两条链不相交时，为什么不会死循环？', '两个指针各走 m + n 步后同时变成 null，`null == null` 成立，循环结束，返回 null。'], ['还有什么 O(1) 空间的做法？', '先分别求长度，让长的那个先走差值步，再一起走。']],
    rel: ['lc142', 'lc19'],
    demos: [{
      name: '走对方走过的路', j: false, inputs: [listIn('a', [4, 1], { label: 'A 独有', min: 0, max: 4 }), listIn('b', [5, 6, 2], { label: 'B 独有', min: 0, max: 4 }), listIn('c', [8, 9], { label: '公共部分', min: 0, max: 4 })], check: (v) => (v.a.length + v.c.length && v.b.length + v.c.length ? '' : '两条链都不能是空的'), gen: () => ({ a: U.uniq(U.rnd(1, 3), 1, 20), b: U.uniq(U.rnd(1, 4), 21, 40), c: U.uniq(U.rnd(1, 3), 41, 60) }), presets: [['不相交', { c: [] }]],
      ref: ({ a, b, c }) => (c.length ? c[0] : null),
      code: J`
class Solution {
    public ListNode getIntersectionNode(ListNode headA, ListNode headB) {
        ListNode p = headA, q = headB;             //@init
        while (p != q) {                           //@loop
            p = p == null ? headB : p.next;        //@step
            q = q == null ? headA : q.next;        //@step
        }
        return p;                                  //@end
    }
}`,
      run(R, { a, b, c }) {
        const M = Math.max(a.length, b.length), N = [], first = c.length ? 'c0' : null;
        a.forEach((v, i) => N.push({ id: 'a' + i, v, next: i + 1 < a.length ? 'a' + (i + 1) : first, x: (M - a.length + i) * DX, y: 0 })); b.forEach((v, i) => N.push({ id: 'b' + i, v, next: i + 1 < b.length ? 'b' + (i + 1) : first, x: (M - b.length + i) * DX, y: 130 })); c.forEach((v, i) => N.push({ id: 'c' + i, v, next: i + 1 < c.length ? 'c' + (i + 1) : null, x: (M + i) * DX, y: 65 }));
        const by = (id) => N.find((n) => n.id === id), hA = a.length ? 'a0' : first, hB = b.length ? 'b0' : first; let p = hA, q = hB, sp = 0, sq = 0;
        R.draw((h) => [V.list(N, { hl: (id) => (id === p && id === q ? 'ok' : id === p ? 'vis' : id === q ? 'p' : ''), ptr: { p: { i: p, c: 'b', up: 1 }, q: { i: q, c: 'p' } }, b: { ext: [-60, -66, (M + Math.max(1, c.length)) * DX + 20, 196] } }), V.chips([{ k: 'p', t: `p 走了 ${sp} 步`, c: 'vis' }, { k: 'q', t: `q 走了 ${sq} 步`, c: 'p' }], { id: 'st' })]);
        const nm = (id) => (id ? by(id).v : null);
        R.step('init', `p 从 A 的头出发，q 从 B 的头出发。A 长 ${a.length + c.length}，B 长 ${b.length + c.length}。`, { v: { p: nm(p), q: nm(q) } });
        let g = 0;
        while (p !== q && g++ < 60) {
          const jp = !p, jq = !q; p = p ? by(p).next : hB; q = q ? by(q).next : hA; sp++; sq++;
          R.step('step', jp || jq ? `${[jp ? '**p 走完了 A，跳到 B 的头**' : '', jq ? '**q 走完了 B，跳到 A 的头**' : ''].filter(Boolean).join('；')}，继续走。` : `各走一步${!p || !q ? `，${[!p ? 'p' : '', !q ? 'q' : ''].filter(Boolean).join('、')} 走到了尽头` : ''}。`, { k: jp || jq ? 'swap' : 'step', v: { p: nm(p), q: nm(q) } });
        }
        R.step('loop end', p ? `两个指针在 ${nm(p)} 相遇，走的总步数一样多，这就是**交点**。` : '两个都变成了 null，说明不相交。', { k: p ? 'ok' : 'bad' });
        return p ? by(p).v : null;
      },
    }],
  });

  AF.add({
    id: 'lc19', no: 19, title: '删除链表的倒数第 N 个结点', short: '删除倒数第 N 个', slug: 'remove-nth-node-from-end-of-list', diff: 'mid', cat: 'lc-list', tags: ['链表', '双指针'],
    brief: '删掉单链表倒数第 n 个节点，返回头节点。尽量只扫一遍。',
    key: '==快指针先走 n 步，然后一起走==。快的到末尾时，慢的正好在要删的前一个。',
    idea: `
      单链表不能倒着数，那就让两个指针**保持固定的距离**。

      1. 都从哨兵出发，\`fast\` 先走 n 步。
      2. 两个一起走，直到 \`fast\` 停在最后一个节点。
      3. 此时 \`slow\` 和它相距 n，正好是倒数第 n 个的**前一个**，跨过去就删掉了。

      从哨兵出发的好处：删除头节点时也不用特殊处理。
    `,
    cx: [['快慢指针', 'O(n)', 'O(1)', '只扫一遍']],
    traps: ['要停在被删节点的**前一个**，所以循环条件是 `fast.next != null`。', '不加哨兵，删除头节点时会空指针。'],
    qa: [['为什么要用哨兵节点？', '要删的可能就是头节点，它没有前一个。加了哨兵，头节点也有前驱，代码统一。'], ['“固定距离的双指针”还能做什么？', '找链表的中点（快的走两步）、找倒数第 k 个、判断环。']],
    rel: ['linkedlist', 'lc142', 'lc160'],
    demos: [{
      name: '保持距离', inputs: [listIn('head', [1, 2, 3, 4, 5]), { key: 'n', type: 'int', def: 2, min: 1, max: 7 }], check: (v) => (v.n > v.head.length ? 'n 不能超过链表长度' : ''), gen: () => { const head = U.uniq(U.rnd(4, 7), 1, 30); return { head, n: U.rnd(1, head.length) }; }, presets: [['删除头节点', { n: 5 }]], ref: ({ head, n }) => head.filter((_, i) => i !== head.length - n),
      code: J`
class Solution {
    public ListNode removeNthFromEnd(ListNode head, int n) {
        ListNode dummy = new ListNode(0, head);            //@init
        ListNode slow = dummy, fast = dummy;               //@init
        for (int i = 0; i < n; i++) fast = fast.next;      //@ahead
        while (fast.next != null) {                        //@walk
            fast = fast.next;                              //@walk
            slow = slow.next;                              //@walk
        }
        slow.next = slow.next.next;                        //@cut
        return dummy.next;                                 //@end
    }
}`,
      run(R, { head, n }) {
        const N = [{ id: 'd', v: '哨兵', ghost: 1, next: 'n0', x: 0, y: 0 }, ...chain(head).map((q) => ({ ...q, x: q.x + DX }))], by = (id) => N.find((q) => q.id === id), ix = (id) => (id === 'd' ? 0 : +id.slice(1) + 1); let s = 'd', f = 'd';
        R.draw((h) => { const b = V.list(N, { hl: (id) => (h.hl && h.hl[id]) || (id === f ? 'cur' : id === s ? 'vis' : ''), eh: h.eh, ptr: { slow: { i: s, c: 'b' }, fast: { i: f } }, b: { ext: [-40, -70, head.length * DX + 70, 62] } }); const a = by(s), c = by(f); if (h.gap && a && c && a.x < c.x) b.shapes.push(S.link('gp', a.x, -34, c.x, -34, { c: 'guide', label: `相距 ${ix(f) - ix(s)}` })); return [b]; });
        const nm = (id) => by(id).v;
        R.step('init', '两个指针都从哨兵出发。', { v: { n } });
        for (let i = 0; i < n; i++) { f = by(f).next; R.step('ahead', `fast 先走，第 ${i + 1} 步。`, { gap: 1, v: { fast: nm(f) } }); }
        while (by(f).next) { f = by(f).next; s = by(s).next; R.step('walk', '两个一起走，距离保持不变。', { gap: 1, v: { fast: nm(f), slow: nm(s) } }); }
        const t = by(by(s).next); R.step('walk', `fast 到了最后一个。slow 后面的 ${t.v} 就是倒数第 ${n} 个。`, { k: 'cmp', gap: 1, hl: { [t.id]: 'bad' } });
        by(s).next = t.next; R.step('cut', `跨过 ${t.v}，删除完成。`, { k: 'swap', hl: { [t.id]: 'dim' }, eh: { [s]: 'cur', [t.id]: 'dim' } });
        N.splice(N.indexOf(t), 1); N.forEach((q) => { if (q.x > t.x) q.x -= DX; }); if (f === t.id) f = s;
        R.step('end', '返回哨兵的下一个节点。', { k: 'ok', hl: (id) => '' });
        return vals(by, by('d').next);
      },
    }],
  });

  AF.add({
    id: 'lc25', no: 25, title: 'K 个一组翻转链表', short: 'K 个一组翻转', slug: 'reverse-nodes-in-k-group', diff: 'hard', cat: 'lc-list', tags: ['链表', '头插法'],
    brief: '链表每 k 个分成一组，组内反转。最后不够 k 个的保持原样。不能只交换值，要真的移动节点。',
    key: '先数够不够 k 个，再用==头插法==：把 start 后面的节点一个个挪到这一组的最前面。',
    idea: `
      对每一组：

      1. **数**：从 pre 往后数 k 个，不够就结束。
      2. **翻**：\`start\` 是这组的第一个。每次把 \`start\` 后面那个节点拿出来，插到 \`pre\` 后面（这组最前面）。做 k - 1 次就翻好了。
      3. **接着走**：\`start\` 已经变成这组的最后一个，它就是下一组的 \`pre\`。

      头插法的好处是链条始终没有断开，不需要事后再接头接尾。
    `,
    cx: [['头插法', 'O(n)', 'O(1)']],
    traps: ['要先数够 k 个再动手，否则最后一组会被错误地翻转。', '头插三步的顺序：`start.next = move.next`、`move.next = pre.next`、`pre.next = move`。中间那步是 `pre.next`，不是 `start`。'],
    qa: [['头插时为什么是 `move.next = pre.next`，不能写成 `move.next = start`？', '第一次插入时两者相同，但从第二次开始，这组最前面已经不是 start 了。'], ['最后不够 k 个也要翻转，怎么改？', '去掉“数够不够”的判断，头插时遇到 `start.next == null` 就停。']],
    rel: ['lc206', 'linkedlist'],
    demos: [{
      name: '头插法', inputs: [listIn('head', [1, 2, 3, 4, 5, 6, 7], { max: 8 }), { key: 'k', type: 'int', def: 3, min: 1, max: 8 }], gen: () => ({ head: U.range(U.rnd(5, 8), (i) => i + 1), k: U.rnd(2, 4) }), presets: [['两两交换', { k: 2 }]],
      ref: ({ head, k }) => { const o = []; for (let i = 0; i < head.length; i += k) { const g = head.slice(i, i + k); o.push(...(g.length === k ? g.reverse() : g)); } return o; },
      code: J`
class Solution {
    public ListNode reverseKGroup(ListNode head, int k) {
        ListNode dummy = new ListNode(0, head), pre = dummy; //@init
        while (true) {
            ListNode end = pre;
            for (int i = 0; i < k && end != null; i++) end = end.next; //@count
            if (end == null) break;              // 不够 k 个  //@short
            ListNode start = pre.next;                       //@start
            for (int i = 1; i < k; i++) {        // 头插 k-1 次
                ListNode move = start.next;                  //@move
                start.next = move.next;                      //@move
                move.next = pre.next;                        //@move
                pre.next = move;                             //@move
            }
            pre = start;                                     //@next
        }
        return dummy.next;                                   //@end
    }
}`,
      run(R, { head, k }) {
        let ord = head.map((v, i) => ({ id: 'n' + i, v })), pre = -1; const n = head.length, W = 70, done = new Set();
        R.draw((h) => {
          const N = [{ id: 'd', v: '哨兵', ghost: 1, next: 'x', x: 0, y: 0 }, ...ord.map((o, i) => ({ ...o, x: (i + 1) * W, y: 0, arc: h.mv === o.id ? 46 : h.mv ? -10 : 0 }))]; N.forEach((q, i) => (q.next = i + 1 < N.length ? N[i + 1].id : null));
          const b = V.list(N, { w: 42, h: 42, dx: W, hl: (id) => (h.hl && h.hl[id]) || (done.has(id) ? 'ok' : ''), ptr: { pre: { i: pre < 0 ? 'd' : ord[pre].id, c: 'b' }, ...(h.st ? { start: { i: h.st } } : {}) }, b: { ext: [-34, -66, n * W + 66, 62] } });
          if (h.g) b.shapes.push(S.box('gp', ((h.g[0] + h.g[1]) / 2 + 1) * W, 0, (h.g[1] - h.g[0]) * W + 54, 58, { c: 'win ' + (h.gc || ''), label: h.gl }));
          return [b];
        });
        R.step('init', `每 ${k} 个一组。pre 指着这一组的前一个节点。`, { v: { k } });
        for (;;) {
          const s = pre + 1, e = pre + k;
          if (e >= n) { R.step('count short', s >= n ? '后面没有节点了。' : `从 pre 往后只剩 ${n - s} 个，**不够 ${k} 个**，保持原样。`, { k: 'bad', g: s < n ? [s, n - 1] : null, gc: 'r', gl: '不够一组' }); break; }
          const st = ord[s].id; R.step('count start', `往后数够了 ${k} 个，翻转这一组。start 是 ${ord[s].v}。`, { k: 'key', g: [s, e], gl: '这一组', st, hl: { [st]: 'cur' }, v: { pre: pre < 0 ? '哨兵' : ord[pre].v, start: ord[s].v } });
          for (let i = 1; i < k; i++) { const p = s + i, m = ord[p]; ord = [...ord.slice(0, s), m, ...ord.slice(s, p), ...ord.slice(p + 1)]; R.step('move', `把 start 后面的 ${m.v} 拿出来，**插到这组最前面**。`, { k: 'swap', g: [s, e], gl: '这一组', st, mv: m.id, hl: { [m.id]: 'cmp', [st]: 'cur' }, v: { move: m.v } }); }
          for (let i = s; i <= e; i++) done.add(ord[i].id); pre = e;
          R.step('next', `这组翻好了。${ord[e].v} 变成了组里最后一个，它就是下一组的 pre。`, { k: 'new', v: { pre: ord[e].v, move: undefined, start: undefined } });
        }
        R.step('end', '全部处理完，返回哨兵的下一个。', { k: 'ok' });
        return ord.map((o) => o.v);
      },
    }],
  });

  AF.add({
    id: 'lc146', no: 146, title: 'LRU 缓存', slug: 'lru-cache', diff: 'mid', cat: 'lc-list', also: 'adv', tags: ['哈希表', '双向链表', '设计'],
    brief: '设计一个容量有限的缓存。放满之后，淘汰最久没用过的那个。读和写都要 O(1)。',
    key: '==哈希表负责找，双向链表负责排先后==。用过的挪到最前面，要淘汰就从最后面拿。',
    idea: `
      两个要求单独看都不难：

      - O(1) 找到某个键：**哈希表**。
      - O(1) 知道谁最久没用、O(1) 调整顺序：**双向链表**，刚用过的放最前，最久没用的自然在最后。

      合在一起：哈希表的值直接存链表**节点的引用**，查到之后马上就能把它从链表中间摘下来，挪到最前面。

      - **get**：找到就挪到最前，返回值；找不到返回 -1。
      - **put**：已有就更新并挪到最前；没有就新建放最前，如果超出容量，删掉最后一个，**哈希表里也要删**。

      为什么要双向？摘下一个节点要改它前一个节点的指针，单链表得从头找，双向链表直接就有。

      > 头尾各放一个哨兵，插入和删除都不用判断空。
    `,
    cxh: '操作', cx: [['get', 'O(1)', 'O(容量)'], ['put', 'O(1)', 'O(容量)']],
    traps: ['淘汰时要从哈希表里也删掉，所以节点里必须存 key。', 'put 已存在的键也算“用过”，要挪到最前。', '面试时一般不允许直接用 `LinkedHashMap`，要自己写链表。'],
    qa: [['链表节点里为什么要存 key，只存 value 不行吗？', '淘汰最后一个节点时，要根据它的 key 去哈希表里删除对应的项。'], ['为什么用双向链表而不是单链表？', '从中间摘掉一个节点，需要知道它的前一个。双向链表 O(1) 就能拿到，单链表要 O(n)。'], ['用 LinkedHashMap 怎么实现？', '构造时传 `accessOrder = true`，再重写 `removeEldestEntry`，返回 `size() > capacity`。']],
    rel: ['hashmap', 'linkedlist', 'skiplist'],
    demos: [{
      name: '读写与淘汰', cls: 'LRUCache', inputs: [{ key: 'cap', type: 'int', label: '容量', def: 3, min: 1, max: 4 }, { key: 'ops', type: 'json', label: '操作', def: [['put', 1, 10], ['put', 2, 20], ['put', 3, 30], ['get', 1], ['put', 4, 40], ['get', 2], ['put', 3, 35]], min: 1, max: 12, check: (v) => (Array.isArray(v) && v.every((o) => Array.isArray(o) && ((o[0] === 'put' && o.length === 3) || (o[0] === 'get' && o.length === 2)) && o.slice(1).every((x) => Number.isInteger(x) && x >= 0 && x < 1000)) ? '' : '写成 [["put",1,10],["get",1]] 的形式') }],
      gen: () => ({ cap: U.rnd(2, 3), ops: U.range(8, () => (Math.random() < 0.6 ? ['put', U.rnd(1, 5), U.rnd(10, 99)] : ['get', U.rnd(1, 5)])) }),
      j: { ctor: (i) => [i.cap], ops: (i) => i.ops }, ref: ({ cap, ops }) => { const m = new Map(); return ops.map(([o, k, v]) => { if (o === 'get') { if (!m.has(k)) return -1; const x = m.get(k); m.delete(k); m.set(k, x); return x; } m.delete(k); m.set(k, v); if (m.size > cap) m.delete(m.keys().next().value); return null; }); },
      code: J`
class LRUCache {
    static class Node {
        int key, val;
        Node prev, next;
        Node(int key, int val) { this.key = key; this.val = val; }
    }

    private final int cap;
    private final Map<Integer, Node> map = new HashMap<>();
    private final Node head = new Node(0, 0), tail = new Node(0, 0); // 哨兵

    public LRUCache(int capacity) {
        cap = capacity;                         //@init
        head.next = tail;                       //@init
        tail.prev = head;                       //@init
    }

    public int get(int key) {
        Node n = map.get(key);                  //@find
        if (n == null) return -1;               //@miss
        remove(n);                              //@touch
        addFirst(n);                            //@touch
        return n.val;                           //@touch
    }

    public void put(int key, int value) {
        Node n = map.get(key);                  //@pfind
        if (n != null) {
            n.val = value;                      //@update
            remove(n);                          //@update
            addFirst(n);                        //@update
            return;
        }
        n = new Node(key, value);               //@add
        map.put(key, n);                        //@add
        addFirst(n);                            //@add
        if (map.size() > cap) {                 //@evict
            Node last = tail.prev;              //@evict
            remove(last);                       //@evict
            map.remove(last.key);               //@evict
        }
    }

    private void remove(Node n) {
        n.prev.next = n.next;
        n.next.prev = n.prev;
    }

    private void addFirst(Node n) {
        n.prev = head;
        n.next = head.next;
        head.next.prev = n;
        head.next = n;
    }
}`,
      run(R, { cap, ops }) {
        let list = []; const res = [];
        R.draw((h) => {
          const N = [{ id: 'H', v: '最近', ghost: 1, w: 48, fs: 14 }, ...list.map((o) => ({ id: 'k' + o.k, v: o.k + ':' + o.v, w: 62, fs: 16, arc: h.mv === o.k ? 54 : 0 })), { id: 'T', v: '最久', ghost: 1, w: 48, fs: 14 }]; N.forEach((q, i) => { q.x = i * 104; q.next = N[i + 1] && N[i + 1].id; q.prev = N[i - 1] && N[i - 1].id; });
          return [V.chips(ops.map((o, i) => ({ t: o[0] === 'put' ? `put(${o[1]},${o[2]})` : `get(${o[1]})`, k: i, c: i === h.i ? 'cur' : i < h.i ? 'dim' : '' })), { id: 'op', fs: 13, h: 28, gap: 5, round: 6, maxW: 520 }), V.map(list.slice().sort((a, b) => a.k - b.k).map((o) => [o.k, '→']), { label: '哈希表', kw: 38, vw: 28, per: 5, min: cap, hl: h.mh, empty: '（空）' }), V.dlist(N, { hl: h.hl, b: { ext: [-34, -80, (cap + 2) * 104 + 34, 50] } }), V.chips(res.filter((x) => x !== null).map((x, i) => ({ t: x, k: i, c: x < 0 ? 'soft' : 'ok' })), { id: 'rs', label: 'get 的结果', h: 30, fs: 14 })];
        });
        R.step('init', `容量 ${cap}。链表从左到右：最近用过 → 最久没用。`, { i: -1, v: { cap } });
        ops.forEach(([op, k, v], i) => {
          const at = list.findIndex((o) => o.k === k), K = 'k' + k;
          if (op === 'get') {
            if (at < 0) { res.push(-1); R.step('find miss', `get(${k})：哈希表里没有，返回 **-1**。`, { k: 'bad', i, v: { key: k, value: undefined } }); return; }
            R.step('find', `get(${k})：哈希表直接找到节点，值是 ${list[at].v}。`, { k: 'cmp', i, hl: { [K]: 'cur' }, mh: { [k]: 'cur' }, v: { key: k, value: undefined } });
            const [o] = list.splice(at, 1); list.unshift(o); res.push(o.v); R.step('touch', at ? `它刚被用过，**挪到最前面**。返回 ${o.v}。` : `它本来就在最前面。返回 ${o.v}。`, { k: 'swap', i, mv: at ? k : null, hl: { [K]: 'ok' }, mh: { [k]: 'ok' } }); return;
          }
          res.push(null);
          if (at >= 0) { const [o] = list.splice(at, 1); o.v = v; list.unshift(o); R.step('pfind update', `put(${k}, ${v})：键已经存在，**更新值，挪到最前面**。`, { k: 'swap', i, mv: at ? k : null, hl: { [K]: 'cur' }, mh: { [k]: 'cur' }, v: { key: k, value: v } }); return; }
          list.unshift({ k, v }); R.step('pfind add', `put(${k}, ${v})：新的键，放到最前面，并在哈希表登记。`, { k: 'new', i, hl: { [K]: 'cur' }, mh: { [k]: 'cur' }, v: { key: k, value: v } });
          if (list.length > cap) { const L = list[list.length - 1]; R.step('evict', `有 ${list.length} 个，**超出容量**了。最久没用的是末尾的 ${L.k}。`, { k: 'bad', i, hl: { ['k' + L.k]: 'bad' }, mh: { [L.k]: 'cmp' } }); list.pop(); R.step('evict', `淘汰 ${L.k}，链表和哈希表**两边都删**。`, { k: 'swap', i }); }
        });
        R.step(null, '全部操作完成，每次都只动几根指针。', { k: 'ok', i: ops.length, v: { key: undefined, value: undefined } });
        return res;
      },
    }],
  });

  AF.add({
    id: 'lc23', no: 23, title: '合并 K 个升序链表', short: '合并 K 个链表', slug: 'merge-k-sorted-lists', diff: 'hard', cat: 'lc-list', also: 'lc-heap', tags: ['链表', '堆', '归并'],
    brief: 'k 条链表各自有序，把它们合并成一条有序链表。',
    key: '所有链表的头放进==小顶堆==，每次弹出最小的接上，再把它的下一个放进堆。',
    idea: `
      合并两条时，比较两个头就行。k 条时，每次都比 k 个头太慢，**用小顶堆来找最小的头**，只要 O(log k)。

      1. 每条链表的头放进堆。
      2. 弹出最小的，接到结果后面。
      3. 它后面还有节点，就把下一个放进堆。
      4. 堆空了就结束。

      堆里最多 k 个元素，一共 N 个节点，总时间 O(N log k)。

      > 另一种方法是两两合并（像归并排序），时间一样，空间更省。一条一条依次合并则是 O(N·k)，会慢很多。
    `,
    cx: [['小顶堆', 'O(N log k)', 'O(k)', 'N 是节点总数'], ['两两合并', 'O(N log k)', 'O(log k)'], ['逐条合并', 'O(N·k)', 'O(1)']],
    traps: ['空链表不能放进堆。', '比较器用 `a.val - b.val` 在极端值时会溢出，用 `Integer.compare`。'],
    qa: [['为什么堆里只需要放每条链的头？', '每条链都有序，头是这条链剩下的里面最小的，全局最小的一定在这 k 个头里。'], ['逐条合并为什么慢？', '前面的节点会被反复比较。第 i 次合并要走过前面所有节点，总共 O(N·k)。']],
    rel: ['lc21', 'heap', 'lc148'],
    demos: [{
      name: '小顶堆', inputs: [{ key: 'lists', type: 'json', label: '链表们', def: [[1, 4, 7], [2, 5], [3, 6, 8]], min: 1, max: 4, check: (v) => (Array.isArray(v) && v.length <= 4 && v.every((l) => Array.isArray(l) && l.length <= 4 && l.every((x, i) => Number.isInteger(x) && Math.abs(x) < 100 && (!i || l[i - 1] <= x))) ? '' : '最多 4 条链，每条最多 4 个数，从小到大') }], gen: () => ({ lists: U.range(3, () => U.ints(U.rnd(2, 3), 1, 30).sort((a, b) => a - b)) }), presets: [['有空链表', { lists: [[2, 6], [], [1, 9]] }]], ref: ({ lists }) => lists.flat().sort((a, b) => a - b),
      code: J`
class Solution {
    public ListNode mergeKLists(ListNode[] lists) {
        PriorityQueue<ListNode> pq =
            new PriorityQueue<>((a, b) -> Integer.compare(a.val, b.val));
        for (ListNode h : lists)
            if (h != null) pq.offer(h);                 //@init
        ListNode dummy = new ListNode(), tail = dummy;
        while (!pq.isEmpty()) {
            ListNode min = pq.poll();                   //@poll
            tail.next = min;                            //@link
            tail = min;                                 //@link
            if (min.next != null) pq.offer(min.next);   //@push
        }
        return dummy.next;                              //@end
    }
}`,
      run(R, { lists }) {
        const heads = lists.map(() => 0), C = ['vis', 'p', 'o', 'cmp'], res = []; let hp = [];
        const push = (it) => { hp.push(it); let i = hp.length - 1; while (i && hp[(i - 1) >> 1].v > hp[i].v) { const p = (i - 1) >> 1; [hp[p], hp[i]] = [hp[i], hp[p]]; i = p; } };
        const pop = () => { const t = hp[0], x = hp.pop(); if (hp.length) { hp[0] = x; let i = 0; for (;;) { let m = i; for (const c of [2 * i + 1, 2 * i + 2]) if (c < hp.length && hp[c].v < hp[m].v) m = c; if (m === i) break; [hp[m], hp[i]] = [hp[i], hp[m]]; i = m; } } return t; };
        R.draw((h) => {
          const N = []; lists.forEach((l, r) => l.forEach((v, i) => { if (i >= heads[r]) N.push({ id: r + '_' + i, v, next: i + 1 < l.length ? r + '_' + (i + 1) : null, x: i * 74, y: r * 52, c: C[r] }); }));
          const mx = Math.max(1, ...lists.map((l) => l.length));
          return [[V.list(N, { w: 40, h: 36, dx: 74, b: { ext: [-24, -22, mx * 74 - 6, (lists.length - 1) * 52 + 22] } }), V.heap(hp.map((x) => x.v), { ids: hp.map((x) => x.id), cap: Math.max(2, lists.length), label: '小顶堆', idx: false, hl: (i) => C[hp[i].r] + (i === 0 && h.top ? ' hot' : ''), from: h.from ? (i) => (hp[i].id === h.from ? 'l:' + h.from : null) : null, b: {} })], V.chips(res.map((x) => ({ t: x.v, k: x.id, c: C[x.r], fk: 'hp:' + x.id })), { id: 'rs', label: '结果', w: 36, h: 34, gap: 6, maxW: 500 })];
        });
        R.step(null, `${lists.length} 条有序链表，用颜色区分。`, { v: {} });
        lists.forEach((l, r) => { if (l.length) { push({ v: l[0], r, id: r + '_0' }); heads[r] = 1; } });
        R.step('init', '每条链表的头放进小顶堆，最小的浮到堆顶。', { k: 'new', top: 1 });
        while (hp.length) {
          R.step('poll', `堆顶 ${hp[0].v} 是所有头里最小的。`, { k: 'cmp', top: 1, v: { min: hp[0].v } });
          const m = pop(); res.push(m); R.step('link', `弹出 ${m.v}，接到结果后面。`, { k: 'swap' });
          const l = lists[m.r], i = heads[m.r]; if (i < l.length) { heads[m.r]++; push({ v: l[i], r: m.r, id: m.r + '_' + i }); R.step('push', `${m.v} 后面还有 ${l[i]}，放进堆里补位。`, { k: 'new', from: m.r + '_' + i }); }
        }
        R.step('end', `堆空了，${res.length} 个节点全部接好。`, { k: 'ok', v: { min: undefined } });
        return res.map((x) => x.v);
      },
    }],
  });

  AF.add({
    id: 'lc148', no: 148, title: '排序链表', slug: 'sort-list', diff: 'mid', cat: 'lc-list', also: 'sort', tags: ['链表', '归并排序', '快慢指针'],
    brief: '给一条乱序的链表排序，要求 O(n log n)。',
    key: '链表最适合==归并排序==：快慢指针找中点，==从中间剪断==，两半各自排好再合并。',
    idea: `
      链表不能随机访问，快排和堆排都不方便。归并只需要顺序走，而且合并时只改指针，不用额外数组。

      1. **找中点**：快指针走两步、慢指针走一步。\`fast\` 从 \`head.next\` 开始，这样偶数个节点时，慢指针停在前半段的末尾。
      2. **剪断**：\`mid.next = null\`，变成两条独立的链。
      3. 两半分别递归排序。
      4. 合并两条有序链表（就是 LC 21）。
    `,
    cx: [['自顶向下归并', 'O(n log n)', 'O(log n)', '递归栈'], ['自底向上归并', 'O(n log n)', 'O(1)', '按 1、2、4……的长度合并']],
    traps: ['一定要剪断，否则递归不会变小，会栈溢出。', 'fast 从 `head.next` 出发。从 `head` 出发时，两个节点会永远分成 2 和 0。'],
    qa: [['为什么链表用归并，数组常用快排？', '归并在数组上需要额外空间，在链表上不需要；快排依赖随机访问和缓存局部性，链表都没有。'], ['怎么做到 O(1) 空间？', '自底向上：先两两合并长度为 1 的段，再合并长度为 2 的，依次翻倍，不用递归。']],
    rel: ['mergesort', 'lc21', 'lc23'],
    demos: [{
      name: '剪开再合并', inputs: [listIn('head', [6, 2, 8, 5, 1, 7, 3], { max: 8, min: 0 })], gen: () => ({ head: U.uniq(U.rnd(5, 8), 1, 40) }), ref: ({ head }) => head.slice().sort((a, b) => a - b), j: { m: 'sortList' },
      code: J`
class Solution {
    public ListNode sortList(ListNode head) {
        if (head == null || head.next == null) return head; //@base
        ListNode slow = head, fast = head.next;             //@mid
        while (fast != null && fast.next != null) {         //@mid
            slow = slow.next;                               //@mid
            fast = fast.next.next;                          //@mid
        }
        ListNode right = slow.next;                         //@cut
        slow.next = null;            // 剪断                //@cut
        return merge(sortList(head), sortList(right));      //@merge
    }

    private ListNode merge(ListNode a, ListNode b) {
        ListNode dummy = new ListNode(), t = dummy;
        while (a != null && b != null) {
            if (a.val <= b.val) { t.next = a; a = a.next; } //@pick
            else { t.next = b; b = b.next; }                //@pick
            t = t.next;
        }
        t.next = a != null ? a : b;                         //@rest
        return dummy.next;
    }
}`,
      run(R, { head }) {
        const n = head.length, W = 70, pos = head.map((v, i) => ({ id: 'n' + i, v, x: i, d: 0 })); let D = 0; (function dep(k, d) { D = Math.max(D, d); if (k > 1) { dep(Math.ceil(k / 2), d + 1); dep(k >> 1, d + 1); } })(Math.max(1, n), 0);
        const segs = new Map(); // 每段的左端 -> [ids]
        R.draw((h) => { const N = []; [...segs.values()].forEach((ids) => ids.forEach((id, i) => { const p = pos.find((q) => q.id === id); N.push({ id, v: p.v, next: i + 1 < ids.length ? ids[i + 1] : null, x: p.x * W, y: p.d * 62, arc: 0 }); })); return [V.list(N.length ? N : [{ id: 'e', v: '空', ghost: 1, next: undefined }], { w: 42, h: 38, dx: W, nil: false, hl: h.hl, ptr: h.ptr, b: { ext: [-28, -24, Math.max(1, n - 1) * W + 30, D * 62 + (24 + 32)] } })]; });
        const P = (id) => pos.find((q) => q.id === id), HL = (ids, c) => Object.fromEntries(ids.map((x) => [x, c]));
        segs.set(0, pos.map((p) => p.id)); R.step(null, '一条乱序的链表。思路：从中间剪开，两半各自排好，再合并。', { v: {} });
        const go = (ids, l, d) => {
          if (ids.length <= 1) { if (ids.length) R.step('base', `只有 ${P(ids[0]).v} 一个节点，本来就有序。`, { hl: HL(ids, 'ok') }); return ids; }
          const m = Math.ceil(ids.length / 2), a = ids.slice(0, m), b = ids.slice(m);
          R.step('mid', `快慢指针找到中点 ${P(a[m - 1]).v}。`, { k: 'cmp', hl: { ...HL(ids, 'vis'), [a[m - 1]]: 'cur' }, ptr: { slow: { i: a[m - 1], c: 'b' }, fast: { i: ids[Math.min(ids.length - 1, 2 * m - 1)] } } });
          segs.set(l, a); segs.set(l + m, b); ids.forEach((id) => (P(id).d = d + 1)); R.step('cut', `从 ${P(a[m - 1]).v} 后面**剪断**，分成两条。`, { k: 'swap', hl: { ...HL(a, 'vis'), ...HL(b, 'p') } });
          const A = go(a, l, d + 1), B = go(b, l + m, d + 1);
          R.step('merge', `两条都有序了：[${A.map((x) => P(x).v).join(', ')}] 和 [${B.map((x) => P(x).v).join(', ')}]，开始合并。`, { k: 'cmp', hl: { ...HL(A, 'vis'), ...HL(B, 'p') } });
          const o = []; let i = 0, j = 0; while (i < A.length && j < B.length) o.push(P(A[i]).v <= P(B[j]).v ? A[i++] : B[j++]); o.push(...A.slice(i), ...B.slice(j));
          segs.delete(l + m); segs.set(l, o); o.forEach((id, q) => { P(id).x = l + q; P(id).d = d; });
          R.step('pick rest', `每次取较小的头，合并成 [${o.map((x) => P(x).v).join(', ')}]。`, { k: 'swap', hl: HL(o, 'ok') }); return o;
        };
        const r = go(pos.map((p) => p.id), 0, 0);
        R.step(null, n ? '整条链表排好了，全程只改了指针。' : '空链表，直接返回。', { k: 'ok', hl: HL(r, 'ok') });
        return r.map((id) => P(id).v);
      },
    }],
  });
})();

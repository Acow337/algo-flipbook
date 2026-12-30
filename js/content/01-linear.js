/* 线性结构：数组、链表、栈、队列、哈希表 */
(function () {
  'use strict';
  const AF = window.AF, { V, S, U } = AF, J = String.raw;

  /* ================= 数组 ================= */
  const pad = (a, n) => a.concat(Array(Math.max(0, n - a.length)).fill(0));
  AF.add({
    id: 'array', title: '数组与动态扩容', short: '数组', cat: 'linear', tags: ['数组', 'ArrayList'],
    brief: '一块连续的内存。知道下标就能直接算出地址，所以读取是 O(1)；中间插入和删除要搬动后面所有元素。',
    key: '==下标直达，读写 O(1)；插入删除要搬家，O(n)==。扩容一次很贵，但平摊到每次添加仍是 O(1)。',
    idea: `
      **为什么随机访问是 O(1)？** 元素一样大、挨着放，\`a[i]\` 的地址就是 \`起始地址 + i × 元素大小\`，算一次就到。

      **插入**：先把后面的元素从右往左依次后移一格，腾出空位。**删除**：把后面的元素从左往右依次前移一格，盖住空位。方向反了就会把还没搬的数据覆盖掉。

      **动态扩容**：\`ArrayList\` 装满时申请一块 1.5 倍大的新数组，把旧数据拷过去。

      > 扩容的平摊分析：容量按倍数增长，n 次 add 的总拷贝量不超过常数倍的 n，所以平均每次 add 是 O(1)。如果每次只多申请 10 个位置，总代价就变成 O(n²)。
    `,
    cxh: '操作', cx: [['按下标读写', 'O(1)', 'O(1)'], ['尾部添加', 'O(1)', 'O(1)', '均摊；触发扩容的那次是 O(n)'], ['中间插入、删除', 'O(n)', 'O(1)', '要搬动后面的元素'], ['按值查找', 'O(n)', 'O(1)', '有序时可以二分到 O(log n)']],
    traps: ['插入时必须**从后往前**搬，否则前一个会把后一个覆盖掉。', '遍历 `ArrayList` 时用 `list.remove(i)` 会跳过下一个元素，还可能抛 `ConcurrentModificationException`。用迭代器的 `remove()` 或者倒着删。', '`list.remove(1)` 删的是下标 1，`list.remove(Integer.valueOf(1))` 删的才是数值 1。', '预先知道大小就写 `new ArrayList<>(n)`，省掉多次扩容。'],
    qa: [['ArrayList 默认容量是多少？怎么扩容？', '无参构造时是空数组，第一次 add 时变成 10；之后每次装满扩到约 1.5 倍：`old + (old >> 1)`，再用 `Arrays.copyOf` 拷贝。'], ['为什么扩容用 1.5 倍而不是每次加固定个数？', '倍数增长时总拷贝量是等比数列，均摊 O(1)。固定增量时总拷贝量是等差数列，均摊 O(n)。'], ['数组和链表怎么选？', '读多、按下标访问多，用数组，而且数组对 CPU 缓存友好。只在已知节点处频繁插入删除时链表才占优。实际工作中 ArrayList 几乎总是更好的默认选择。']],
    rel: ['linkedlist', 'lc283', 'lc189'],
    demos: [{
      name: '插入', inputs: [{ key: 'nums', type: 'ints', def: [3, 8, 1, 9, 5], min: 1, max: 7, lo: 0, hi: 99 }, { key: 'index', type: 'int', def: 2, min: 0, max: 7 }, { key: 'x', type: 'int', def: 7, min: 0, max: 99 }],
      check: (v) => (v.index > v.nums.length ? `index 最大是 ${v.nums.length}` : ''), gen() { const nums = U.ints(U.rnd(4, 7), 1, 40); return { nums, index: U.rnd(0, nums.length), x: U.rnd(41, 99) }; },
      presets: [['插在最前面', { index: 0 }], ['插在末尾', { index: 5 }]],
      j: { m: 'insert', a: [(i) => pad(i.nums, 8), (i) => i.nums.length, 'index', 'x'], r: 'arg0' }, ref: ({ nums, index, x }) => { const a = nums.slice(); a.splice(index, 0, x); return pad(a, 8); },
      code: J`
/** 在 index 处插入 x，data 里要有空位。返回新的元素个数 */
int insert(int[] data, int size, int index, int x) {
    for (int i = size; i > index; i--) {   //@cmp
        data[i] = data[i - 1];             //@move
    }
    data[index] = x;                       //@put
    return size + 1;                       //@end
}`,
      run(R, { nums, index, x }) {
        const n = nums.length, a = pad(nums, 8).map((v, i) => (i < n ? v : null)), ids = a.map((_, i) => i); let size = n;
        R.draw((h) => [V.arr(a, { ids, label: 'data', hl: h.hl, ptr: h.ptr, arc: h.arc, win: { l: index, r: index, c: 'line', label: '目标位置' }, cell: (i) => (a[i] === x && h.nw === i ? { en: 'drop' } : null) })]);
        R.step(null, `要在下标 ${index} 插入 ${x}。右边的虚线格子是还没用的容量。`, { v: { size, index, x } });
        for (let i = n; i > index; i--) {
          R.step('cmp', `i = ${i}，还没退到 ${index}，继续搬。`, { k: 'cmp', v: { i }, ptr: { i }, hl: { [i - 1]: 'cmp' } });
          [a[i], a[i - 1]] = [a[i - 1], null]; [ids[i], ids[i - 1]] = [ids[i - 1], ids[i]];
          R.step('move', `把 ${a[i]} 往右搬一格，空位左移。`, { k: 'swap', ptr: { i }, hl: { [i]: 'cur' } });
        }
        R.step('cmp', `i 到了 ${index}，后面的都让好位了。`, { v: { i: index }, ptr: { i: index } });
        a[index] = x; ids[index] = 'new'; size++;
        R.step('put', `${x} 落进空位。一共搬动了 ${n - index} 个元素。`, { k: 'new', hl: { [index]: 'cur' }, nw: index, v: { i: undefined } });
        R.step('end', `元素个数变成 ${size}。插得越靠前，搬得越多。`, { k: 'ok', hl: { [index]: 'ok' }, v: { size } });
        return a.map((v) => v ?? 0);
      },
    }, {
      name: '删除', inputs: [{ key: 'nums', type: 'ints', def: [3, 8, 1, 9, 5, 6], min: 1, max: 8, lo: 0, hi: 99 }, { key: 'index', type: 'int', def: 1, min: 0, max: 7 }],
      check: (v) => (v.index >= v.nums.length ? `index 最大是 ${v.nums.length - 1}` : ''), gen() { const nums = U.ints(U.rnd(4, 8), 1, 60); return { nums, index: U.rnd(0, nums.length - 1) }; },
      j: { m: 'remove', a: ['nums', (i) => i.nums.length, 'index'], r: 'arg0' }, ref: ({ nums, index }) => { const a = nums.slice(); a.splice(index, 1); return a.concat(0); },
      code: J`
/** 删掉 index 处的元素。返回新的元素个数 */
int remove(int[] data, int size, int index) {
    for (int i = index; i < size - 1; i++) {   //@cmp
        data[i] = data[i + 1];                 //@move
    }
    data[size - 1] = 0; // 清掉多余的一份       //@clear
    return size - 1;                           //@end
}`,
      run(R, { nums, index }) {
        const n = nums.length, a = nums.slice(), ids = a.map((_, i) => i), gone = a[index];
        R.draw((h) => [V.arr(a, { ids, label: 'data', hl: h.hl, ptr: h.ptr, cell: (i) => (h.up === i ? { ex: 'up' } : null) })]);
        R.step(null, `要删掉下标 ${index} 的 ${gone}。`, { v: { size: n, index }, hl: { [index]: 'bad' }, up: index });
        a[index] = null; ids[index] = 'hole';
        for (let i = index; i < n - 1; i++) {
          R.step('cmp', `下标 ${i} 空着，右边还有元素，拿 ${a[i + 1]} 来补。`, { k: 'cmp', v: { i }, ptr: { i }, hl: { [i + 1]: 'cmp' } });
          [a[i], a[i + 1]] = [a[i + 1], null]; [ids[i], ids[i + 1]] = [ids[i + 1], ids[i]];
          R.step('move', `${a[i]} 往左搬一格。`, { k: 'swap', ptr: { i }, hl: { [i]: 'cur' } });
        }
        R.step('clear', '最后一格清空。如果存的是对象，这一步能让垃圾回收及时回收它。', { v: { i: undefined } });
        R.step('end', `删除完成，搬动了 ${n - 1 - index} 个元素。`, { k: 'ok', hl: (i) => (i < n - 1 ? 'ok' : ''), v: { size: n - 1 } });
        return a.map((v) => v ?? 0);
      },
    }, {
      name: '动态扩容', cls: 'DynamicArray', inputs: [{ key: 'nums', type: 'ints', def: [4, 7, 1, 9, 3, 6, 8], label: '依次添加', min: 1, max: 9, lo: 0, hi: 99 }], gen: () => ({ nums: U.ints(U.rnd(6, 9), 1, 60) }),
      j: { ops: (i) => i.nums.map((v) => ['add', v]).concat([['size'], ['get', 0], ['get', i.nums.length - 1]]) }, ref: ({ nums }) => nums.map(() => null).concat([nums.length, nums[0], nums[nums.length - 1]]),
      code: J`
class DynamicArray {
    private int[] data = new int[4];
    private int size = 0;

    void add(int x) {
        if (size == data.length) {                       //@full
            int cap = data.length + (data.length >> 1);  //@grow
            int[] bigger = new int[cap];                 //@grow
            System.arraycopy(data, 0, bigger, 0, size);  //@copy
            data = bigger;                               //@switch
        }
        data[size++] = x;                                //@put
    }

    int get(int i) { return data[i]; }

    int size() { return size; }
}`,
      run(R, { nums }) {
        let a = [null, null, null, null], ids = [0, 1, 2, 3], nid = 4, size = 0, big = null, bids = null, copied = 0;
        R.draw((h) => [
          V.arr(a, { id: 'd', ids, label: 'data', w: 44, h: 44, hl: h.hl, ptr: h.ptr, arc: h.arc, from: h.from, cell: (i) => (h.nw === i ? { en: 'drop' } : null) }),
          big ? V.arr(big, { id: 'b', ids: bids, label: 'bigger', w: 44, h: 44, hl: h.bh, from: h.bf, idx: true }) : null,
          V.chips([{ k: 'c', t: `累计拷贝 ${copied} 次`, c: copied ? 'o' : '' }], { id: 'cnt' }),
        ]);
        R.step(null, '一开始容量是 4，一个元素都没有。', { v: { size, 'data.length': 4 } });
        for (const x of nums) {
          if (size === a.length) {
            R.step('full', `要添加 ${x}，但 size = 容量 = ${size}，**满了**。`, { k: 'bad', hl: () => 'cmp', v: { x } });
            const cap = a.length + (a.length >> 1); big = Array(cap).fill(null); bids = big.map(() => 'n' + nid++);
            R.step('grow', `申请 1.5 倍大的新数组：${a.length} + ${a.length >> 1} = ${cap}。`, { k: 'new', v: { cap } });
            const bf = {}; for (let i = 0; i < size; i++) { big[i] = a[i]; bf[i] = 'd:' + ids[i]; bids[i] = 'c' + nid++; } copied += size;
            R.step('copy', `把 ${size} 个旧元素全部拷贝过去。扩容贵就贵在这一步。`, { k: 'swap', bf, bh: (i) => (i < size ? 'cur' : ''), hl: (i) => 'dim' });
            const from = {}; big.forEach((_, i) => (from[i] = 'b:' + bids[i])); a = big; ids = big.map(() => 'm' + nid++); big = null;
            R.step('switch', 'data 指向新数组，旧数组等着被回收。', { from, v: { 'data.length': a.length } });
          }
          a[size] = x; ids[size] = 'v' + nid++; size++;
          R.step('put', `把 ${x} 放在下标 ${size - 1}，size 变成 ${size}。`, { hl: { [size - 1]: 'cur' }, nw: size - 1, ptr: { size: size < a.length ? size : null }, v: { x, size, cap: undefined } });
        }
        R.step(null, `添加了 ${nums.length} 个元素，总共拷贝 ${copied} 次，平均每次添加不到 ${Math.max(1, Math.ceil(copied / nums.length))} 次拷贝。`, { k: 'ok', hl: (i) => (i < size ? 'ok' : ''), v: { x: undefined } });
        return nums.map(() => null).concat([size, a[0], a[size - 1]]);
      },
    }],
  });

  /* ================= 链表 ================= */
  const chain = (vals) => vals.map((v, i) => ({ id: 'n' + i, v, next: i + 1 < vals.length ? 'n' + (i + 1) : null, x: i * 86, y: 0 }));
  AF.add({
    id: 'linkedlist', title: '链表的插入与删除', short: '链表', cat: 'linear', tags: ['链表', 'LinkedList'],
    brief: '每个节点记着下一个节点在哪。不需要连续内存，插入删除只改指针；但要找第 k 个，只能从头一个个走。',
    key: '插入：==先接后断==（新节点先指向后面，再让前面指向新节点）。删除：==前一个跨过去==。头节点麻烦，就加一个哨兵。',
    idea: `
      **插入**在 \`p\` 后面放一个新节点 \`n\`，只有两步，顺序不能反：

      1. \`n.next = p.next\`，先让新节点抓住后面的链。
      2. \`p.next = n\`，再让前面指过来。

      如果先做第 2 步，后半条链就没人记得了。

      **删除** \`p\` 后面的节点：\`p.next = p.next.next\`，直接跨过去。

      **哨兵节点**（dummy）：在头部前面加一个假节点，头节点就和其他节点一样了，不用写特判。返回时返回 \`dummy.next\`。
    `,
    cxh: '操作', cx: [['已知前驱，插入或删除', 'O(1)', 'O(1)'], ['按位置或按值查找', 'O(n)', 'O(1)'], ['双向链表删除已知节点', 'O(1)', 'O(1)', '自己就知道前驱是谁']],
    traps: ['改指针之前先想：**这一步之后，后半条链还找得到吗？** 找不到就先用临时变量存下来。', '循环条件写 `cur != null` 还是 `cur.next != null`？要停在最后一个节点就用后者。', '删除头节点时返回值会变，用 `dummy` 统一处理。'],
    qa: [['为什么插入时要先接后断？', '先执行 `p.next = n` 的话，原来的 `p.next` 就丢了，后半条链再也访问不到。'], ['单链表给你一个节点（不是尾节点），不给头，怎么 O(1) 删除它？', '把下一个节点的值复制到当前节点，然后删除下一个节点。'], ['LinkedList 插入是 O(1)，为什么实际很少用它？', '找到插入位置本身是 O(n)；节点分散在内存里，缓存命中率低；每个节点还要额外存两个引用。需要队列或栈时用 `ArrayDeque`。']],
    rel: ['lc206', 'lc21', 'lc146'],
    demos: [{
      name: '插入', inputs: [{ key: 'list', type: 'ints', def: [3, 8, 5, 9], min: 1, max: 6, lo: -99, hi: 99 }, { key: 'pos', type: 'int', label: '位置', def: 2, min: 0, max: 6 }, { key: 'x', type: 'int', def: 7, min: -99, max: 99 }],
      check: (v) => (v.pos > v.list.length ? `位置最大是 ${v.list.length}` : ''), gen() { const list = U.ints(U.rnd(3, 6), 1, 60); return { list, pos: U.rnd(0, list.length), x: U.rnd(61, 99) }; }, presets: [['插在最前面', { pos: 0 }], ['插在末尾', { pos: 4 }]],
      ref: ({ list, pos, x }) => { const a = list.slice(); a.splice(pos, 0, x); return a; },
      code: J`
ListNode insert(ListNode head, int pos, int x) {
    ListNode dummy = new ListNode(0, head);   // 哨兵 //@dummy
    ListNode p = dummy;                       //@dummy
    for (int i = 0; i < pos; i++) p = p.next; //@walk
    ListNode n = new ListNode(x);             //@new
    n.next = p.next;                          //@link1
    p.next = n;                               //@link2
    return dummy.next;                        //@end
}`,
      run(R, { list, pos, x }) {
        const nodes = [{ id: 'd', v: '哨兵', ghost: 1, next: 'n0', x: 0, y: 0 }, ...chain(list).map((n) => ({ ...n, x: n.x + 86 }))], by = (id) => nodes.find((n) => n.id === id);
        let p = 'd', shift = 0;
        R.draw((h) => [V.list(nodes, { hl: h.hl, eh: h.eh, ptr: { p: { i: p, c: '' } }, lift: h.lift })]);
        R.step('dummy', '先放一个哨兵节点，这样插在最前面也不用特殊处理。', { v: { pos, x }, hl: { d: 'cur' } });
        for (let i = 0; i < pos; i++) { p = by(p).next; R.step('walk', `p 往后走一步（第 ${i + 1} 步，共 ${pos} 步）。`, { v: { i }, hl: { [p]: 'cur' } }); }
        const pn = by(p), nx = pn.next, nn = { id: 'new', v: x, next: undefined, x: pn.x + 43, y: -78 };
        nodes.push(nn);
        R.step('new', `p 停在插入位置的前一个。创建新节点 ${x}。`, { k: 'new', hl: { new: 'cur', [p]: 'vis' }, v: { i: undefined } });
        nn.next = nx; if (nx === null) nn.nilDir = 1;
        R.step('link1', `**先接**：新节点指向 ${nx ? 'p 后面的 ' + by(nx).v : 'null（p 是最后一个）'}。后半条链有两个人记着，不会丢。`, { k: 'swap', hl: { new: 'cur', [p]: 'vis' }, eh: { new: 'cur' } });
        pn.next = 'new';
        R.step('link2', `**后断**：p 改为指向新节点。`, { k: 'swap', hl: { new: 'cur', [p]: 'vis' }, eh: { [p]: 'cur' } });
        nodes.forEach((n) => { if (n.id !== 'new' && n.x > pn.x) n.x += 86; }); nn.x = pn.x + 86; nn.y = 0; delete nn.nilDir; shift++;
        R.step('end', '插入完成。链表里的其他节点一个都没搬动，只改了两根指针。', { k: 'ok', hl: { new: 'ok' }, v: { x: undefined } });
        const out = []; for (let q = by('d').next; q; q = by(q).next) out.push(by(q).v); return out;
      },
    }, {
      name: '删除', inputs: [{ key: 'list', type: 'ints', def: [3, 8, 5, 9, 2], min: 1, max: 6, lo: -99, hi: 99 }, { key: 'pos', type: 'int', label: '位置', def: 2, min: 0, max: 5 }],
      check: (v) => (v.pos >= v.list.length ? `位置最大是 ${v.list.length - 1}` : ''), gen() { const list = U.ints(U.rnd(3, 6), 1, 60); return { list, pos: U.rnd(0, list.length - 1) }; }, presets: [['删除头节点', { pos: 0 }]],
      ref: ({ list, pos }) => { const a = list.slice(); a.splice(pos, 1); return a; },
      code: J`
ListNode removeAt(ListNode head, int pos) {
    ListNode dummy = new ListNode(0, head);   //@dummy
    ListNode p = dummy;                       //@dummy
    for (int i = 0; i < pos; i++) p = p.next; //@walk
    p.next = p.next.next;                     //@skip
    return dummy.next;                        //@end
}`,
      run(R, { list, pos }) {
        const nodes = [{ id: 'd', v: '哨兵', ghost: 1, next: 'n0', x: 0, y: 0 }, ...chain(list).map((n) => ({ ...n, x: n.x + 86 }))], by = (id) => nodes.find((n) => n.id === id); let p = 'd';
        R.draw((h) => [V.list(nodes, { hl: h.hl, eh: h.eh, ptr: { p } })]);
        R.step('dummy', '哨兵站在头节点前面，p 从它出发。', { v: { pos }, hl: { d: 'cur' } });
        for (let i = 0; i < pos; i++) { p = by(p).next; R.step('walk', `p 往后走一步。它要停在被删节点的**前一个**。`, { v: { i }, hl: { [p]: 'cur' } }); }
        const t = by(by(p).next);
        R.step(null, `要删的是 p 后面的 ${t.v}。`, { hl: { [t.id]: 'bad', [p]: 'vis' }, v: { i: undefined } });
        by(p).next = t.next;
        R.step('skip', `p 直接指向下下个节点，${t.v} 被跨过去了。`, { k: 'swap', hl: { [t.id]: 'dim', [p]: 'vis' }, eh: { [p]: 'cur', [t.id]: 'dim' } });
        nodes.splice(nodes.indexOf(t), 1); nodes.forEach((n) => { if (n.x > t.x) n.x -= 86; });
        R.step('end', `没人再指向 ${t.v}，它会被垃圾回收。只改了一根指针。`, { k: 'ok', hl: { [p]: 'ok' } });
        const out = []; for (let q = by('d').next; q; q = by(q).next) out.push(by(q).v); return out;
      },
    }, {
      name: '双向链表', cls: 'DoublyList', inputs: [{ key: 'list', type: 'ints', def: [4, 7, 9], min: 2, max: 4, lo: 0, hi: 99 }, { key: 'x', type: 'int', def: 5, min: 0, max: 99 }], gen: () => ({ list: U.ints(U.rnd(2, 4), 1, 60), x: U.rnd(61, 99) }),
      j: { ops: (i) => [...i.list].reverse().map((v) => ['addFirst', v]).concat([['addFirst', i.x], ['toList'], ['removeLast'], ['toList']]) },
      ref: ({ list, x }) => [...list.map(() => null), null, [x, ...list], list[list.length - 1], [x, ...list.slice(0, -1)]],
      code: J`
class DoublyList {
    static class Node {
        int val;
        Node prev, next;
        Node(int val) { this.val = val; }
    }

    private final Node head = new Node(0), tail = new Node(0); //@init

    DoublyList() {
        head.next = tail;                 //@init
        tail.prev = head;                 //@init
    }

    void addFirst(int x) {
        Node n = new Node(x);             //@new
        n.prev = head;                    //@a1
        n.next = head.next;               //@a2
        head.next.prev = n;               //@a3
        head.next = n;                    //@a4
    }

    int removeLast() {
        Node n = tail.prev;               //@pick
        n.prev.next = n.next;             //@r1
        n.next.prev = n.prev;             //@r2
        return n.val;                     //@done
    }

    List<Integer> toList() {
        List<Integer> res = new ArrayList<>();
        for (Node p = head.next; p != tail; p = p.next) res.add(p.val);
        return res;
    }
}`,
      run(R, { list, x }) {
        const ids = ['h', ...list.map((_, i) => 'n' + i), 't'], nodes = ids.map((id, i) => ({ id, v: id === 'h' ? 'head' : id === 't' ? 'tail' : list[i - 1], ghost: id === 'h' || id === 't', x: i * 92, y: 0, next: ids[i + 1] || null, prev: ids[i - 1] || null })), by = (id) => nodes.find((n) => n.id === id);
        R.draw((h) => [V.dlist(nodes, { hl: h.hl, eh: h.eh })]);
        R.step('init', '头尾各放一个哨兵。上面的箭头是 next，下面蓝色的是 prev。', { hl: { h: 'cur', t: 'cur' } });
        const nn = { id: 'new', v: x, x: 46, y: -84 }; nodes.push(nn);
        R.step('new', `在最前面插入 ${x}。一共要改 4 根指针。`, { k: 'new', hl: { new: 'cur' }, v: { x } });
        nn.prev = 'h'; R.step('a1', '新节点的 prev 指向 head。', { hl: { new: 'cur' }, eh: { 'new:prev': 'cur' } });
        nn.next = 'n0'; R.step('a2', `新节点的 next 指向原来的第一个节点 ${list[0]}。`, { hl: { new: 'cur' }, eh: { 'new:next': 'cur' } });
        by('n0').prev = 'new'; R.step('a3', `${list[0]} 的 prev 改成新节点。这时 head.next 还没动，所以还找得到它。`, { k: 'swap', hl: { n0: 'cur' }, eh: { 'n0:prev': 'cur' } });
        by('h').next = 'new'; R.step('a4', 'head 的 next 最后改。先改它的话，前面三步就找不到原来的第一个节点了。', { k: 'swap', hl: { h: 'cur' }, eh: { 'h:next': 'cur' } });
        nodes.forEach((n) => { if (n.id !== 'h' && n.id !== 'new') n.x += 92; }); nn.x = 92; nn.y = 0;
        R.step(null, '插入完成。', { k: 'key', hl: { new: 'ok' }, v: { x: undefined } });
        const last = by(by('t').prev);
        R.step('pick', `再删除最后一个节点 ${last.v}。双向链表里它自己就知道前后是谁，不用从头找。`, { hl: { [last.id]: 'bad' } });
        by(last.prev).next = 't'; R.step('r1', '让它的前一个直接指向 tail。', { k: 'swap', hl: { [last.id]: 'dim' }, eh: { [last.prev + ':next']: 'cur' } });
        by('t').prev = last.prev; R.step('r2', '让 tail 的 prev 指回它的前一个。', { k: 'swap', hl: { [last.id]: 'dim' }, eh: { 't:prev': 'cur' } });
        nodes.splice(nodes.indexOf(last), 1); by('t').x -= 92;
        R.step('done', '两根指针就删掉了，O(1)。LRU 缓存正是靠它。', { k: 'ok' });
        return [...list.map(() => null), null, [x, ...list], last.v, [x, ...list.slice(0, -1)]];
      },
    }],
  });

  /* ================= 栈 ================= */
  AF.add({
    id: 'stack', title: '栈与单调栈', short: '栈', cat: 'linear', tags: ['栈', '单调栈'],
    brief: '只能在一头放、同一头拿，后来的先走。撤销、括号匹配、函数调用都是它。',
    key: '==后进先出==。看到“最近的、还没处理的那个”，就想到栈；看到“下一个更大（更小）的”，就想到==单调栈==。',
    idea: `
      **数组实现**：用 \`size\` 记录元素个数，入栈写到 \`data[size++]\`，出栈读 \`data[--size]\`，都是 O(1)。

      **单调栈**：让栈里的元素始终保持单调。以“下一个更大元素”为例，栈里存还没等到答案的下标，对应的值从栈底到栈顶递减：

      1. 新来的数如果比栈顶大，它就是栈顶等的答案，弹出并记录，继续比较新的栈顶。
      2. 直到栈空或栈顶不比它小，把它自己压进去等。

      > 每个元素最多进栈一次、出栈一次，所以虽然有两层循环，总时间是 O(n)。
    `,
    cxh: '操作', cx: [['入栈、出栈、看栈顶', 'O(1)', 'O(1)'], ['单调栈扫一遍', 'O(n)', 'O(n)', '每个元素最多进出一次']],
    traps: ['Java 里不要用 `Stack`（继承自 `Vector`，方法都加锁）。用 `Deque<Integer> st = new ArrayDeque<>()`。', '`ArrayDeque` 不能存 `null`。', '`pop()` 和 `peek()` 之前先判断是否为空。', '单调栈一般存**下标**而不是值，这样宽度、距离都能算。'],
    qa: [['单调栈为什么是 O(n)，不是 O(n²)？', '内层 while 每执行一次就弹出一个元素，而每个元素最多被弹出一次，总共不超过 n 次。'], ['找“下一个更大”，栈应该递增还是递减？', '从栈底到栈顶递减（栈顶最小）。新元素一来，先和最容易被超过的栈顶比。'], ['怎么用两个栈实现队列？', '一个负责进，一个负责出。出栈为空时，把进栈的全部倒过去。均摊 O(1)。']],
    rel: ['lc20', 'lc739', 'lc84', 'queue'],
    demos: [{
      name: '入栈与出栈', cls: 'ArrayStack', inputs: [{ key: 'ops', type: 'ints', label: '操作（正数入栈，0 出栈）', def: [3, 8, 5, 0, 7, 0, 0], min: 1, max: 14, lo: 0, hi: 99 }],
      check: (v) => { let d = 0; for (const x of v.ops) { d += x ? 1 : -1; if (d > 6) return '栈最多放 6 个'; } return ''; },
      gen() { const o = []; let d = 0; for (let i = 0; i < 9; i++) { if (d > 0 && (Math.random() < 0.4 || d >= 6)) { o.push(0); d--; } else { o.push(U.rnd(1, 60)); d++; } } return { ops: o }; },
      j: { ops: (i) => i.ops.map((x) => (x ? ['push', x] : ['pop'])) }, ref: ({ ops }) => { const s = []; return ops.map((x) => (x ? (s.push(x), null) : s.length ? s.pop() : -1)); },
      code: J`
class ArrayStack {
    private final int[] data = new int[6];
    private int size = 0;

    void push(int x) {
        data[size++] = x;             //@push
    }

    int pop() {
        if (size == 0) return -1;
        return data[--size];          //@pop
    }
}`,
      run(R, { ops }) {
        const st = []; let id = 0; const out = [], res = [];
        R.draw((h) => [[V.stack(st, { cap: 6, w: 76, h: 32, top: true, hl: h.hl, b: { va: 'bottom' } }), V.chips(out, { label: '弹出', empty: '（还没有）', c: 'vis', maxW: 200 })]]);
        R.step(null, '一个空栈，只有上面开口。', { v: { size: 0 } });
        for (const x of ops) {
          if (x) { st.push({ k: id++, t: x }); R.step('push', `${x} 入栈，压在最上面。`, { k: 'new', hl: { [st.length - 1]: 'cur' }, v: { size: st.length } }); res.push(null); }
          else if (!st.length) { R.step('empty', '栈是空的，没有东西可以弹。', { k: 'bad' }); res.push(-1); }
          else { const t = st.pop(); out.push({ k: 'o' + t.k, t: t.t, c: 'cur', fk: 's:' + t.k }); R.step('pop', `弹出栈顶的 ${t.t}。${st.length ? `下面的 ${st[st.length - 1].t} 成为新栈顶。` : '栈空了。'}`, { k: 'swap', v: { size: st.length } }); out[out.length - 1].c = 'vis'; res.push(t.t); }
        }
        R.step(null, '操作做完了。最后进去的总是最先出来。', { k: 'ok' });
        return res;
      },
    }, {
      name: '单调栈：下一个更大', inputs: [{ key: 'nums', type: 'ints', def: [5, 3, 1, 4, 2, 6, 3], min: 1, max: 9, lo: 0, hi: 20 }], gen: () => ({ nums: U.ints(U.rnd(6, 9), 1, 12) }), presets: [['一路下降', { nums: [6, 5, 4, 3, 2] }]],
      ref: ({ nums }) => nums.map((v, i) => { for (let j = i + 1; j < nums.length; j++) if (nums[j] > v) return nums[j]; return -1; }),
      code: J`
int[] nextGreater(int[] nums) {
    int[] res = new int[nums.length];
    Arrays.fill(res, -1);                       //@init
    Deque<Integer> st = new ArrayDeque<>(); // 存下标 //@init
    for (int i = 0; i < nums.length; i++) {     //@loop
        while (!st.isEmpty() && nums[st.peek()] < nums[i]) { //@cmp
            res[st.pop()] = nums[i];            //@pop
        }
        st.push(i);                             //@push
    }
    return res;                                 //@end
}`,
      run(R, { nums }) {
        const st = [], res = nums.map(() => -1);
        R.draw((h) => [[AF.block([]), V.bars(nums, { H: 120, w: 38, hl: (i) => (h.hl && h.hl[i]) || (st.includes(i) ? 'cmp' : ''), ptr: h.ptr, lift: h.lift }), V.stack(st.map((i) => ({ k: i, t: nums[i], c: h.sh === i ? 'cur' : 'cmp', fk: h.fk === i ? 'b:' + i : null })), { cap: Math.min(6, nums.length), w: 62, h: 28, label: '还在等的数' })], V.arr(res, { id: 'r', label: 'res', w: 38, h: 38, hl: h.rh, idx: false })]);
        R.step('init', '每个数都在等右边第一个比自己大的数。没等到就是 -1。', {});
        nums.forEach((x, i) => {
          R.step('loop', `来了一个 ${x}。`, { v: { i, 'nums[i]': x }, hl: { [i]: 'cur' }, lift: { [i]: 1 }, ptr: { i } });
          while (st.length && nums[st[st.length - 1]] < x) {
            const t = st[st.length - 1];
            R.step('cmp', `栈顶是 ${nums[t]}，比 ${x} 小。**${nums[t]} 等到答案了**。`, { k: 'cmp', hl: { [i]: 'cur', [t]: 'ok' }, sh: t, ptr: { i } });
            st.pop(); res[t] = x;
            R.step('pop', `弹出 ${nums[t]}，记录 res[${t}] = ${x}。`, { k: 'swap', hl: { [i]: 'cur', [t]: 'ok' }, rh: { [t]: 'ok' }, ptr: { i } });
          }
          if (st.length) R.step('cmp', `栈顶 ${nums[st[st.length - 1]]} 不比 ${x} 小，它还得继续等。`, { k: 'cmp', hl: { [i]: 'cur' }, sh: st[st.length - 1], ptr: { i } });
          st.push(i);
          R.step('push', `${x} 自己也进栈等。栈里从下到上${st.length > 1 ? '一直不升' : '只有它一个'}。`, { k: 'new', hl: { [i]: 'cur' }, sh: i, fk: i, ptr: { i } });
        });
        R.step('end', st.length ? `${st.map((i) => nums[i]).join('、')} 等到最后也没等到，答案保持 -1。` : '所有数都等到了答案。', { k: 'ok', rh: () => 'ok', v: { i: undefined, 'nums[i]': undefined } });
        return res;
      },
    }],
  });

  /* ================= 队列 ================= */
  AF.add({
    id: 'queue', title: '循环队列', short: '队列', cat: 'linear', tags: ['队列', '环形数组', 'ArrayDeque'],
    brief: '先来先走。用数组实现时，把首尾接成一个环，出队空出来的位置就能反复使用。',
    key: '==先进先出==。环形数组靠取模转圈；空一格不用，区分“满”和“空”。',
    idea: `
      直接用数组当队列，出队后前面的格子就浪费了；每次都整体前移又太慢。把数组想成一个**环**就解决了：

      - \`front\` 指向队头，\`rear\` 指向下一个要写入的位置。
      - 入队：写到 \`rear\`，然后 \`rear = (rear + 1) % n\`。
      - 出队：读 \`front\`，然后 \`front = (front + 1) % n\`。

      **空和满怎么区分？** 两种情况都是 \`front == rear\`。约定故意空一格：\`(rear + 1) % n == front\` 就算满。

      > BFS、消息队列、线程池任务队列、打印任务，凡是“排队处理”的地方都是它。
    `,
    cxh: '操作', cx: [['入队、出队、看队头', 'O(1)', 'O(1)'], ['ArrayDeque 装满时扩容', 'O(n)', 'O(n)', '均摊仍是 O(1)']],
    traps: ['长度为 n 的数组只能放 n - 1 个元素（留一格区分满和空）。也可以多用一个 `size` 变量代替。', '元素个数是 `(rear - front + n) % n`，直接相减可能是负数。', 'Java 里当队列用 `ArrayDeque`，方法选 `offer / poll / peek`（失败返回特殊值），不要混用 `add / remove / element`（失败抛异常）。'],
    qa: [['循环队列怎么判断满和空？', '空：`front == rear`；满：`(rear + 1) % n == front`。代价是浪费一个格子。'], ['为什么 ArrayDeque 的容量是 2 的幂（JDK 8）？', '这样取模可以写成 `& (n - 1)`，比 `%` 快。']],
    rel: ['stack', 'bfs', 'lc239'],
    demos: [{
      name: '环形数组', cls: 'CircularQueue', inputs: [{ key: 'ops', type: 'ints', label: '操作（正数入队，0 出队）', def: [5, 8, 3, 0, 0, 9, 7, 1, 6, 0], min: 1, max: 16, lo: 0, hi: 99 }],
      gen() { const o = []; let d = 0; for (let i = 0; i < 12; i++) { if (d > 0 && (Math.random() < 0.42 || d >= 5)) { o.push(0); d--; } else { o.push(U.rnd(1, 99)); d++; } } return { ops: o }; }, presets: [['装满', { ops: [1, 2, 3, 4, 5, 6] }], ['空队列出队', { ops: [4, 0, 0] }]],
      j: { ops: (i) => i.ops.map((x) => (x ? ['offer', x] : ['poll'])) }, ref: ({ ops }) => { const q = []; return ops.map((x) => (x ? (q.length < 5 ? (q.push(x), true) : false) : q.length ? q.shift() : -1)); },
      code: J`
class CircularQueue {
    private final int[] data = new int[6];
    private int front = 0, rear = 0;          //@init

    boolean offer(int x) {
        if ((rear + 1) % data.length == front) //@full
            return false;                     //@full
        data[rear] = x;                       //@put
        rear = (rear + 1) % data.length;      //@rear
        return true;
    }

    int poll() {
        if (front == rear) return -1;         //@empty
        int x = data[front];                  //@take
        front = (front + 1) % data.length;    //@front
        return x;
    }
}`,
      run(R, { ops }) {
        const N = 6, d = Array(N).fill(null); let f = 0, r = 0, id = 0; const res = [], out = [];
        R.draw((h) => [[V.ring(d.map((s) => (s ? { ...s, fk: h.nw === s.k ? 'in:new' : null } : null)), { hl: h.hl, ptr: [{ name: 'front', i: f, c: 'b' }, { name: 'rear', i: r }], center: `${(r - f + N) % N} 个` }), AF.block([h.x != null ? S.cell('in:new', 0, 0, h.x, { round: 'ci', c: 'cur' }) : S.cell('in:none', 0, 0, '', { round: 'ci', c: 'empty' }), S.text('int', 0, 42, h.x != null ? '要入队' : '', { fs: 14, c: 'label' })], { ext: [-30, -30, 30, 50] })], V.chips(out, { label: '出队', c: 'vis' })]);
        const v = () => ({ front: f, rear: r });
        R.step('init', '6 个格子围成一圈。front 和 rear 都在 0，队列是空的。', { v: v() });
        for (const x of ops) {
          if (x) {
            if ((r + 1) % N === f) { R.step('full', `想放 ${x}，但 rear 再走一步就撞上 front，**算满了**，放不进去。`, { k: 'bad', x }); res.push(false); continue; }
            const k = id++;
            R.step('full', `要放 ${x}：rear 的下一格不是 front，还没满。`, { k: 'cmp', x });
            d[r] = { k, t: x };
            R.step('put', `${x} 写到 rear 指的格子 ${r}。`, { k: 'new', nw: k, hl: { [r]: 'cur' } });
            r = (r + 1) % N; R.step('rear', `rear 往前走一格${r === 0 ? '，**绕回 0**' : `，到 ${r}`}。`, { v: v() }); res.push(true);
          } else {
            if (f === r) { R.step('empty', 'front == rear，队列是空的，返回 -1。', { k: 'bad' }); res.push(-1); continue; }
            const t = d[f];
            R.step('take', `取出 front 指的 ${t.t}，它是最早来的。`, { k: 'swap', hl: { [f]: 'ok' } });
            out.push({ k: t.k, t: t.t, fk: 'rg:v' + t.k }); d[f] = null; f = (f + 1) % N;
            R.step('front', `front 往前走一格${f === 0 ? '，绕回 0' : `，到 ${f}`}。空出来的格子以后还能用。`, { v: v() }); res.push(t.t);
          }
        }
        R.step(null, '操作做完了。先来的先走，格子循环利用。', { k: 'ok' });
        return res;
      },
    }],
  });

  /* ================= 哈希表 ================= */
  const idx = (k, cap) => (k ^ (k >>> 16)) & (cap - 1);
  AF.add({
    id: 'hashmap', title: '哈希表与扩容', short: '哈希表', cat: 'linear', tags: ['HashMap', '链地址法', '扩容'],
    brief: '把键变成一个下标，直接去那个格子里找。两个键撞到同一格，就在格子后面拉一条链。',
    key: '==键 → 哈希值 → 下标 → 桶==。撞了就挂链表，装得太满就扩容一倍、重新分桶。',
    idea: `
      1. **算下标**：\`(h ^ (h >>> 16)) & (n - 1)\`。高 16 位参与运算，减少只看低位造成的碰撞；n 是 2 的幂时，\`& (n - 1)\` 等价于取模，但更快。
      2. **放进桶**：桶空就直接放；不空就沿着链找，键相同则覆盖，找到尾部都没有就挂在最后。
      3. **扩容**：元素个数超过 \`容量 × 0.75\` 就把数组翻倍，每个节点重新算位置。

      扩容时有个漂亮的规律：容量从 n 变成 2n，下标只多看了一个二进制位。所以每个节点要么**留在原下标 j**，要么**搬到 j + n**，不用重新算哈希。

      > JDK 8 里，链表长度达到 8 且数组容量不小于 64 时，链表会变成红黑树，最坏查找从 O(n) 降到 O(log n)。
    `,
    cxh: '操作', cx: [['查找、插入、删除', 'O(1)', 'O(n)', '平均情况'], ['全部撞在一个桶里', 'O(n)', 'O(n)', '树化后是 O(log n)'], ['扩容', 'O(n)', 'O(n)', '均摊到每次插入是 O(1)']],
    traps: ['重写 `equals` 就必须重写 `hashCode`，否则两个“相等”的对象会进不同的桶。', '不要用可变对象当键。放进去之后改了字段，哈希值变了就再也找不到它。', '`HashMap` 线程不安全：JDK 7 并发扩容可能形成环形链表，JDK 8 会丢数据。并发用 `ConcurrentHashMap`。', '已知要放 n 个元素时，用 `new HashMap<>(n * 4 / 3 + 1)`，避免中途扩容。'],
    qa: [['HashMap 的容量为什么必须是 2 的幂？', '一是 `& (n - 1)` 能代替取模；二是扩容时每个节点只可能留在原位或移动 n，不用重新计算哈希。'], ['负载因子为什么是 0.75？', '时间和空间的折中。太大碰撞多，查得慢；太小浪费空间，扩容频繁。0.75 时链表长度达到 8 的概率不到千万分之一。'], ['为什么链表长度到 8 才转红黑树，退化却是 6？', '树节点占用约两倍空间，短链表用不着树。中间留出 7 这个缓冲，避免在边界反复转换。'], ['put 一个键的完整流程？', '算哈希和下标 → 桶空直接放 → 头节点就是这个键则覆盖 → 是树节点就走树的插入 → 否则遍历链表，找到相同键覆盖，找不到挂到尾部，长度到 8 尝试树化 → size 加一，超过阈值扩容。']],
    rel: ['lc1', 'lc128', 'lc146', 'rbtree'],
    demos: [{
      name: '放入与扩容', cls: 'MyHashMap', inputs: [{ key: 'keys', type: 'ints', def: [5, 9, 2, 6, 13, 4], label: '依次放入的键', min: 1, max: 6, lo: 0, hi: 99 }], gen: () => ({ keys: U.uniq(6, 0, 40) }), presets: [['全部撞在一起', { keys: [8, 16, 24, 32, 40] }], ['重复的键', { keys: [3, 7, 3, 1] }]],
      j: { ops: (i) => i.keys.map((k, x) => ['put', k, x + 1]).concat(i.keys.map((k) => ['get', k]), [['get', 77]]) }, ref: ({ keys }) => { const m = new Map(); keys.forEach((k, i) => m.set(k, i + 1)); return keys.map(() => null).concat(keys.map((k) => m.get(k)), [m.get(77) ?? -1]); },
      code: J`
class MyHashMap {
    static class Node {
        int key, value;
        Node next;
        Node(int key, int value) { this.key = key; this.value = value; }
    }

    private Node[] table = new Node[4];             //@init
    private int size = 0;                           //@init

    private int index(int key) {
        int h = key ^ (key >>> 16);   // 高位也参与   //@hash
        return h & (table.length - 1); // 相当于取模 //@hash
    }

    void put(int key, int value) {
        int i = index(key);                         //@hash
        if (table[i] == null) {
            table[i] = new Node(key, value);        //@empty
        } else {
            Node cur = table[i];
            while (cur.key != key && cur.next != null) //@walk
                cur = cur.next;                     //@walk
            if (cur.key == key) {                   //@same
                cur.value = value; // 键相同，覆盖   //@same
                return;                             //@same
            }
            cur.next = new Node(key, value);        //@tail
        }
        if (++size > table.length * 3 / 4) resize(); //@check
    }

    int get(int key) {
        for (Node e = table[index(key)]; e != null; e = e.next)
            if (e.key == key) return e.value;
        return -1;
    }

    private void resize() {
        Node[] old = table;                         //@grow
        table = new Node[old.length * 2];           //@grow
        for (Node e : old) {
            while (e != null) {
                Node next = e.next;
                e.next = null;
                Node[] t = table;
                int i = index(e.key); // 原下标，或原下标 + 旧容量 //@move
                if (t[i] == null) t[i] = e;         //@move
                else {
                    Node p = t[i];
                    while (p.next != null) p = p.next;
                    p.next = e;                     //@move
                }
                e = next;
            }
        }
    }
}`,
      run(R, { keys }) {
        let cap = 4, tb = U.range(4, () => []), size = 0; const val = new Map(), maxLen = 5;
        R.draw((h) => [[AF.block([
          h.key != null ? S.cell('in:k', 0, 0, h.key, { w: 60, h: 46, round: 12, c: 'cur' }) : S.cell('in:e', 0, 0, '', { w: 60, h: 46, round: 12, c: 'empty' }),
          h.f ? S.text('in:f', 0, 48, h.f, { fs: 14, c: 'say' }) : null, h.f2 ? S.text('in:g', 0, 70, h.f2, { fs: 14, c: 'say red' }) : null,
          S.text('in:s', 0, 108, `size ${size} / 阈值 ${(cap * 3) >> 2}`, { fs: 13, c: size > (cap * 3) >> 2 ? 'big red' : 'idx' }),
        ], { ext: [-92, -40, 92, 120], va: 'top' }), V.hash(tb.map((b) => b.map((k) => ({ k, t: k, c: (h.nh && h.nh[k]) || '', fk: h.nw === k ? 'in:k' : null }))), { hl: h.hl, len: maxLen, label: `table[${cap}]`, b: { va: 'top' } })]]);
        const bin = (x, n) => x.toString(2).padStart(n, '0');
        R.step('init', '初始容量 4，负载因子 0.75，所以放到第 4 个就要扩容。', { v: { size, 'table.length': cap } });
        const res = [];
        keys.forEach((k, ord) => {
          const i = idx(k, cap), f = `${k} & ${cap - 1} = ${i}`, f2 = `…${bin(k & 15, 4)} & ${bin(cap - 1, 4)}`;
          res.push(null);
          R.step('hash', `键 ${k}：和 ${cap - 1} 做按位与，只留下低 ${Math.log2(cap)} 位，得到下标 **${i}**。`, { key: k, f, f2, hl: { [i]: 'cur' }, v: { key: k, i } });
          if (!tb[i].length) { tb[i].push(k); R.step('empty', `${i} 号桶是空的，直接放进去。`, { k: 'new', key: null, nw: k, nh: { [k]: 'cur' }, hl: { [i]: 'cur' } }); }
          else {
            let same = false;
            for (const q of tb[i]) { if (q === k) { same = true; break; } R.step('walk', `${i} 号桶里已经有 ${q}，不是同一个键，继续往后看。`, { k: 'cmp', key: k, nh: { [q]: 'cmp' }, hl: { [i]: 'cur' } }); }
            if (same) { val.set(k, ord + 1); R.step('same', `找到了相同的键 ${k}，只更新它的值，个数不变。`, { k: 'key', key: k, nh: { [k]: 'ok' }, hl: { [i]: 'cur' } }); return; }
            tb[i].push(k); R.step('tail', `走到链尾也没有相同的键，把 ${k} 挂在最后。**这就是哈希碰撞**。`, { k: 'new', nw: k, nh: { [k]: 'cur' }, hl: { [i]: 'cur' } });
          }
          val.set(k, ord + 1); size++;
          const need = size > (cap * 3) >> 2;
          R.step('check', need ? `个数 ${size} 超过阈值 ${(cap * 3) >> 2}，**要扩容了**。` : `个数 ${size}，没超过阈值 ${(cap * 3) >> 2}。`, { k: need ? 'bad' : 'step', v: { size } });
          if (need) {
            const old = tb, oc = cap; cap *= 2; tb = U.range(cap, (x) => (x < oc ? old[x].slice() : []));
            R.step('grow', `容量翻倍，变成 ${cap}。下标多看一个二进制位。`, { k: 'new', v: { 'table.length': cap } });
            const from = old.map((b) => b.slice()); tb = U.range(cap, () => []); const nh = {}, stay = [], go = [];
            from.forEach((b, x) => b.forEach((q) => { const y = idx(q, cap); tb[y].push(q); (y === x ? stay : go).push(q); nh[q] = y === x ? 'vis' : 'cur'; }));
            R.step('move', `重新分桶：${stay.length ? `${stay.join('、')} 留在原下标` : ''}${stay.length && go.length ? '；' : ''}${go.length ? `**${go.join('、')} 搬到原下标 + ${oc}**` : ''}。没有第三种可能。`, { k: 'swap', nh });
          }
        });
        R.step(null, `${val.size} 个键都放好了。查找时算一次下标，再在很短的链上找。`, { k: 'ok', nh: Object.fromEntries([...val.keys()].map((k) => [k, 'ok'])), v: { key: undefined, i: undefined } });
        return res.concat(keys.map((k) => val.get(k)), [val.get(77) ?? -1]);
      },
    }],
  });
})();

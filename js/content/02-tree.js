/* 树：遍历、BST、AVL、红黑树、堆、线段树、树状数组 */
(function () {
  'use strict';
  const AF = window.AF, { V, S, U } = AF, J = String.raw;
  const treeIn = { key: 'root', type: 'tree', label: 'root（层序）', def: [4, 2, 6, 1, 3, 5, 7], min: 1, max: 24, lo: -99, hi: 999, check: (a) => (a.filter((x) => x != null).length > 11 ? '最多 11 个节点' : a[0] == null ? '根节点不能是 null' : '') };
  const treeGen = () => ({ root: U.randTree(U.rnd(6, 9), 1, 40) });
  const treePresets = [['不对称的树', { root: [8, 3, 10, 1, 6, null, 14, null, null, 4, 7] }], ['一条链', { root: [1, null, 2, null, 3, null, 4] }]];
  /* 小人沿着树走：画在当前节点左上方 */
  const walker = (id) => (pos) => (id && pos[id] ? S.icon('walker', 'climber', pos[id].x - 27, pos[id].y - 17, { s: 0.62, z: 4 }) : null);

  /* ================= 遍历 ================= */
  const orders = {
    pre: { name: '前序', rule: '根 → 左 → 右', ref: (n) => (n ? [n.v, ...orders.pre.ref(n.l), ...orders.pre.ref(n.r)] : []) },
    ino: { name: '中序', rule: '左 → 根 → 右', ref: (n) => (n ? [...orders.ino.ref(n.l), n.v, ...orders.ino.ref(n.r)] : []) },
    post: { name: '后序', rule: '左 → 右 → 根', ref: (n) => (n ? [...orders.post.ref(n.l), ...orders.post.ref(n.r), n.v] : []) },
  };
  function recDemo(kind) {
    const o = orders[kind], add = '    res.add(node.val);                   //@visit', L = '    dfs(node.left, res);                 //@left', Rr = '    dfs(node.right, res);                //@right';
    const body = kind === 'pre' ? [add, L, Rr] : kind === 'ino' ? [L, add, Rr] : [L, Rr, add];
    return {
      name: o.name + '（递归）', inputs: [treeIn], gen: treeGen, presets: treePresets, ref: ({ root }) => o.ref(U.tree(root)),
      j: { m: 'traverse' },
      code: J`
List<Integer> traverse(TreeNode root) {
    List<Integer> res = new ArrayList<>();
    dfs(root, res);                          //@start
    return res;                              //@end
}

void dfs(TreeNode node, List<Integer> res) {
    if (node == null) return;                //@null
${body.join('\n')}
}`,
      run(R, { root }) {
        const t = U.tree(root), st = [], out = [], seen = {}, name = {}; U.walk(t, (n) => (name[n.id] = n.v));
        const nulls = new Set(); let at = null;
        R.draw((h) => [[V.tree(t, { hl: (id) => (id === at ? 'cur' : seen[id] === 2 ? 'ok' : seen[id] === 1 ? 'vis' : ''), nulls, nh: h.nh, also: walker(at) }), V.calls(st.map((id) => 'dfs(' + name[id] + ')'), { w: 92, cap: 5 })], V.chips(out, { label: 'res', c: 'ok' })]);
        R.step('start', `${o.name}的规矩：**${o.rule}**。每个节点都按这个顺序来。`, {});
        (function go(n, from, side) {
          if (!n) { nulls.add(from.id + side); R.step('null', `${from.v} 的${side === 'l' ? '左' : '右'}边是空的，直接返回。`, { nh: { [from.id + side]: 'cur' } }); nulls.delete(from.id + side); return; }
          st.push(n.id); at = n.id; seen[n.id] = 1;
          const visit = () => { at = n.id; seen[n.id] = 2; out.push({ t: n.v, k: 'o' + n.id, fk: 'tr:' + n.id }); R.step('visit', `${kind === 'pre' ? '一到就记录' : kind === 'ino' ? '左边走完了，记录' : '左右都走完了，记录'} **${n.v}**。`, { k: 'key', v: { node: n.v } }); };
          const left = () => { at = n.id; R.step('left', `在 ${n.v}，先去左边。`, { v: { node: n.v } }); go(n.l, n, 'l'); at = n.id; };
          const right = () => { at = n.id; R.step('right', `在 ${n.v}，${kind === 'post' ? '左边好了，' : ''}去右边。`, { v: { node: n.v } }); go(n.r, n, 'r'); at = n.id; };
          if (kind === 'pre') { visit(); left(); right(); } else if (kind === 'ino') { left(); visit(); right(); } else { left(); right(); visit(); }
          st.pop(); at = st[st.length - 1] || null;
        })(t, null, null);
        at = null;
        R.step('end', `走完了，${o.name}结果是 ${out.map((x) => x.t).join('、')}。${kind === 'ino' && U.isBst(t) ? '这是一棵 BST，所以中序正好从小到大。' : ''}`, { k: 'ok', v: { node: undefined } });
        return out.map((x) => x.t);
      },
    };
  }
  AF.add({
    id: 'traversal', title: '二叉树的四种遍历', short: '二叉树遍历', cat: 'tree', tags: ['二叉树', 'DFS', 'BFS', '递归'],
    brief: '前序、中序、后序走的路线完全一样，区别只是在第几次经过节点时把它记下来。层序则是一层一层横着扫。',
    key: '前中后说的是==根在第几个被访问==。DFS 用栈（递归就是系统帮你压栈），BFS 用队列。',
    idea: `
      三种深度优先遍历，小人走的路线是同一条：每个节点会经过三次（刚到、从左边回来、从右边回来）。

      - **前序**：第一次经过时记录。适合复制一棵树、序列化。
      - **中序**：第二次经过时记录。BST 的中序是升序。
      - **后序**：第三次经过时记录。孩子都算完才轮到自己，适合求高度、删除整棵树。

      **层序遍历**用队列：取出队头，把它的左右孩子排到队尾。想按层输出，就在每一层开始时先记下队列长度。

      **迭代版中序**要背熟：一路向左压栈 → 弹出并记录 → 转向右子树。
    `,
    cxh: '写法', cx: [['递归 / 显式栈', 'O(n)', 'O(h)', 'h 是树高，退化成链时是 O(n)'], ['层序', 'O(n)', 'O(w)', 'w 是最宽一层的节点数'], ['Morris 遍历', 'O(n)', 'O(1)', '借用空闲的右指针']],
    traps: ['层序按层收集时，要先把 `q.size()` 存到变量里。循环条件里直接写 `i < q.size()`，队列边走边变长就错了。', '迭代中序的循环条件是 `cur != null || !st.isEmpty()`，两个缺一不可。', '迭代后序的常用技巧：按“根右左”遍历，最后把结果反转。'],
    qa: [['已知前序和中序能还原二叉树吗？前序和后序呢？', '前序 + 中序可以，后序 + 中序也可以。前序 + 后序不行：只有一个孩子时，分不清它在左还是右。'], ['递归遍历的空间复杂度为什么是 O(h)？', '同一时刻栈里只有从根到当前节点这条路径上的调用，最多 h 层。'], ['什么时候用 DFS，什么时候用 BFS？', '求最短步数、最近距离、按层处理用 BFS；要走完所有路径、依赖子树结果用 DFS。']],
    rel: ['bst', 'lc102', 'lc94', 'lc105'],
    demos: [recDemo('pre'), recDemo('ino'), recDemo('post'), {
      name: '层序（队列）', inputs: [treeIn], gen: treeGen, presets: treePresets, j: { m: 'levelOrder' },
      ref: ({ root }) => { const out = [], q = [U.tree(root)]; while (q.length) { const row = []; for (let n = q.length; n > 0; n--) { const x = q.shift(); row.push(x.v); if (x.l) q.push(x.l); if (x.r) q.push(x.r); } out.push(row); } return out; },
      code: J`
List<List<Integer>> levelOrder(TreeNode root) {
    List<List<Integer>> res = new ArrayList<>();
    Queue<TreeNode> q = new ArrayDeque<>();
    if (root != null) q.offer(root);             //@init
    while (!q.isEmpty()) {
        int size = q.size();  // 这一层有几个     //@size
        List<Integer> level = new ArrayList<>(); //@size
        for (int i = 0; i < size; i++) {
            TreeNode node = q.poll();            //@poll
            level.add(node.val);                 //@poll
            if (node.left != null) q.offer(node.left);   //@push
            if (node.right != null) q.offer(node.right); //@push
        }
        res.add(level);                          //@done
    }
    return res;                                  //@end
}`,
      run(R, { root }) {
        const t = U.tree(root), q = [t], res = [], seen = {}; let at = null, level = [], lv = 0;
        const LC = ['vis', 'p', 'o', 'cmp', 'ok'];
        R.draw((h) => [V.tree(t, { hl: (id) => (id === at ? 'cur' : seen[id] != null ? LC[seen[id] % 5] : q.some((x) => x.id === id) ? 'cmp' : ''), also: walker(at) }), V.queue(q.map((n) => ({ k: n.id, t: n.v, fk: 'tr:' + n.id, c: h.inq && h.inq.includes(n.id) ? 'cur' : '' })), { label: '队列', cap: 6 }), V.chips(res.map((r, i) => ({ t: '[' + r.join(', ') + ']', c: LC[i % 5] })).concat(level.length ? [{ t: '[' + level.join(', '), c: 'cur' }] : []), { label: 'res', round: 8 })]);
        R.step('init', '根节点先进队列。', {});
        while (q.length) {
          const size = q.length; level = [];
          R.step('size', `第 ${lv + 1} 层开始。先记下队列里有 ${size} 个，这一层就只处理这么多。`, { k: 'key', v: { size, i: undefined } });
          for (let i = 0; i < size; i++) {
            const n = q.shift(); at = n.id; level.push(n.v);
            R.step('poll', `取出队头 ${n.v}，记到这一层里。`, { v: { i, node: n.v } });
            const add = [n.l, n.r].filter(Boolean); q.push(...add);
            R.step('push', add.length ? `它的孩子 ${add.map((x) => x.v).join('、')} 排到队尾，等下一层再处理。` : `${n.v} 没有孩子。`, { k: add.length ? 'new' : 'step', inq: add.map((x) => x.id) });
            seen[n.id] = lv;
          }
          at = null; res.push(level); level = []; lv++;
          R.step('done', `第 ${lv} 层收工：[${res[res.length - 1].join(', ')}]。`, { v: { node: undefined } });
        }
        R.step('end', `队列空了，一共 ${res.length} 层。`, { k: 'ok', v: { size: undefined, i: undefined } });
        return res;
      },
    }, {
      name: '中序（迭代）', inputs: [treeIn], gen: treeGen, presets: treePresets, j: { m: 'inorder' }, ref: ({ root }) => orders.ino.ref(U.tree(root)),
      code: J`
List<Integer> inorder(TreeNode root) {
    List<Integer> res = new ArrayList<>();
    Deque<TreeNode> st = new ArrayDeque<>();
    TreeNode cur = root;                     //@init
    while (cur != null || !st.isEmpty()) {
        while (cur != null) {                //@push
            st.push(cur);                    //@push
            cur = cur.left;                  //@push
        }
        cur = st.pop();                      //@pop
        res.add(cur.val);                    //@pop
        cur = cur.right;                     //@right
    }
    return res;                              //@end
}`,
      run(R, { root }) {
        const t = U.tree(root), st = [], out = [], done = new Set(); let cur = t;
        R.draw((h) => [[V.tree(t, { hl: (id) => (h.at === id ? 'cur' : done.has(id) ? 'ok' : st.some((n) => n.id === id) ? 'cmp' : ''), also: walker(h.at) }), V.stack(st.map((n) => ({ k: n.id, t: n.v, c: 'cmp', fk: 'tr:' + n.id })), { cap: 5, w: 60, h: 30, label: '栈' })], V.chips(out, { label: 'res', c: 'ok' })]);
        R.step('init', '自己维护一个栈，代替递归。cur 从根出发。', { at: t.id, v: { cur: t.v } });
        while (cur || st.length) {
          while (cur) { st.push(cur); const p = cur; cur = cur.l; R.step('push', `${p.v} 入栈，然后往左走${cur ? '' : '，左边没有了'}。`, { k: 'new', at: p.id, v: { cur: cur ? cur.v : null } }); }
          cur = st.pop(); done.add(cur.id); out.push({ k: 'o' + cur.id, t: cur.v, fk: 's:' + cur.id });
          R.step('pop', `弹出 ${cur.v}：它左边已经走完，**记录**。`, { k: 'key', at: cur.id, v: { cur: cur.v } });
          const p = cur; cur = cur.r;
          R.step('right', cur ? `转向 ${p.v} 的右子树。` : `${p.v} 没有右子树，回去看栈顶。`, { at: cur ? cur.id : p.id, v: { cur: cur ? cur.v : null } });
        }
        R.step('end', `栈空、cur 也为空，结束：${out.map((x) => x.t).join('、')}。`, { k: 'ok', v: { cur: undefined } });
        return out.map((x) => x.t);
      },
    }],
  });

  /* ================= BST ================= */
  const bstIn = { ...treeIn, def: [50, 30, 70, 20, 40, 60, 80], check: (a) => (treeIn.check(a) || (U.isBst(U.tree(a)) ? '' : '这不是二叉搜索树（中序要严格递增）')) };
  const bstGen = () => U.toLevel(U.bstFrom(U.uniq(U.rnd(6, 9), 1, 60)));
  AF.add({
    id: 'bst', title: '二叉搜索树', cat: 'tree', tags: ['BST', '二分'],
    brief: '左边都比我小，右边都比我大。查找时每走一步就排除半棵树。',
    key: '==左小右大，中序有序==。删除有两个孩子的节点时，用右子树里最小的那个（后继）来顶替。',
    idea: `
      **查找**：比当前小往左，比当前大往右，走到空就是没有。

      **插入**：和查找一样走，走到空位就放进去。新节点永远是叶子。

      **删除**分三种情况：

      1. 没有孩子：直接去掉。
      2. 只有一个孩子：让孩子顶上来。
      3. 有两个孩子：找到右子树里**最小**的节点（后继），把它的值搬过来，再去右子树里删掉它。后继没有左孩子，所以会落到前两种情况。

      > BST 的操作都是 O(树高)。按顺序插入 1, 2, 3, 4… 会退化成链表，变成 O(n)。AVL 树和红黑树就是为了防止这一点。
    `,
    cxh: '操作', cx: [['查找、插入、删除（平衡时）', 'O(log n)', 'O(h)'], ['查找、插入、删除（退化成链）', 'O(n)', 'O(n)'], ['中序遍历', 'O(n)', 'O(h)', '得到升序序列']],
    traps: ['验证 BST 不能只比较父子，要保证**整个左子树**都小于根。用上下界或中序递增来判断（LC 98）。', '递归写法要用返回值接住新的子树：`root.left = insert(root.left, x)`。', '删除有两个孩子的节点时，别忘了去右子树里把后继删掉。'],
    qa: [['为什么用后继来顶替被删的节点？', '后继是比它大的数里最小的，放在这个位置，左边仍然都比它小，右边仍然都比它大。用前驱（左子树最大）也可以。'], ['BST 和哈希表都能查找，为什么还需要 BST？', 'BST 保持有序：能做范围查询、找前驱后继、找第 k 小、按序遍历。哈希表做不到。Java 里对应 `TreeMap` 和 `HashMap`。']],
    rel: ['avl', 'rbtree', 'lc98', 'lc230'],
    demos: [{
      name: '查找', inputs: [bstIn, { key: 'x', type: 'int', def: 60, min: -99, max: 999 }], gen: () => { const root = bstGen(); return { root, x: Math.random() < 0.75 ? U.pick(root.filter((v) => v != null)) : U.rnd(1, 60) }; }, presets: [['找不到', { x: 45 }]],
      j: { m: 'search' }, ref: ({ root, x }) => root.includes(x),
      code: J`
boolean search(TreeNode root, int x) {
    TreeNode cur = root;                             //@init
    while (cur != null) {
        if (x == cur.val) return true;               //@hit
        cur = x < cur.val ? cur.left : cur.right;    //@go
    }
    return false;                                    //@miss
}`,
      run(R, { root, x }) {
        const t = U.tree(root), out = new Set(); let cur = t; const path = new Set();
        const cutAll = (n) => U.walk(n, (m) => out.add(m.id));
        R.draw((h) => [V.chips([{ k: 'x', t: '找 ' + x, c: 'cmp' }], { id: 'q' }), V.tree(t, { hl: (id) => (h.at === id ? h.c || 'cur' : out.has(id) ? 'dim' : path.has(id) ? 'vis' : ''), eh: (id) => (path.has(id) ? 'cur' : out.has(id) ? 'dim' : ''), also: walker(h.at) })]);
        R.step('init', `从根节点 ${t.v} 出发找 ${x}。`, { at: t.id, v: { x, cur: t.v } });
        while (cur) {
          path.add(cur.id);
          if (cur.v === x) { R.step('hit', `就是它，找到了。只比较了 ${path.size} 次。`, { k: 'ok', at: cur.id, c: 'ok' }); return true; }
          const L = x < cur.v, nx = L ? cur.l : cur.r; cutAll(L ? cur.r : cur.l); out.add(cur.id); out.delete(cur.id);
          R.step('go', `${x} ${L ? '小于' : '大于'} ${cur.v}，往${L ? '左' : '右'}走。${(L ? cur.r : cur.l) ? `**${L ? '右' : '左'}边整棵子树都不用看了**。` : ''}`, { k: 'cmp', at: nx ? nx.id : cur.id, v: { cur: nx ? nx.v : null } });
          cur = nx;
        }
        R.step('miss', `走到空了，树里没有 ${x}。`, { k: 'bad' });
        return false;
      },
    }, {
      name: '插入', inputs: [bstIn, { key: 'x', type: 'int', def: 65, min: -99, max: 999 }], gen() { const root = bstGen(); let x; do x = U.rnd(1, 60); while (root.includes(x)); return { root, x }; }, check: (v) => (v.root.includes(v.x) ? `${v.x} 已经在树里了` : ''),
      j: { m: 'insert' },
      ref: ({ root, x }) => { const t = U.tree(root); let c = t; for (;;) { const s = x < c.v ? 'l' : 'r'; if (!c[s]) { c[s] = { v: x, l: null, r: null }; break; } c = c[s]; } return U.toLevel(t); },
      code: J`
TreeNode insert(TreeNode root, int x) {
    if (root == null) return new TreeNode(x);  //@new
    if (x < root.val) {                        //@cmp
        root.left = insert(root.left, x);      //@left
    } else {
        root.right = insert(root.right, x);    //@right
    }
    return root;                               //@back
}`,
      run(R, { root, x }) {
        const t = U.tree(root), path = []; let cur = t;
        R.draw((h) => [V.chips([{ k: 'x', t: '插入 ' + x, c: 'cmp' }], { id: 'q' }), V.tree(t, { hl: (id) => (h.at === id ? h.c || 'cur' : path.includes(id) ? 'vis' : ''), eh: (id) => (path.includes(id) || id === 'new' ? 'cur' : ''), from: { new: 'q:x' } })]);
        for (;;) {
          path.push(cur.id);
          const L = x < cur.v;
          R.step('cmp', `${x} ${L ? '<' : '>'} ${cur.v}，应该在${L ? '左' : '右'}子树里。`, { k: 'cmp', at: cur.id, v: { x, root: cur.v } });
          const s = L ? 'l' : 'r';
          R.step(L ? 'left' : 'right', cur[s] ? `${L ? '左' : '右'}孩子是 ${cur[s].v}，继续往下。` : `${cur.v} 的${L ? '左' : '右'}边正好是空的。`, { at: cur[s] ? cur[s].id : cur.id });
          if (!cur[s]) { cur[s] = { id: 'new', v: x, l: null, r: null }; break; }
          cur = cur[s];
        }
        R.step('new', `遇到空位，在这里创建新节点 ${x}。新节点一定是叶子。`, { k: 'new', at: 'new', v: { root: null } });
        R.step('back', '一层层返回，每个父节点重新接住自己的子树。', { k: 'ok', at: 'new', c: 'ok', v: { root: t.v } });
        return U.toLevel(t);
      },
    }, {
      name: '删除', inputs: [{ ...bstIn, def: [50, 30, 70, 20, 40, 60, 80, null, null, null, null, null, 65] }, { key: 'x', type: 'int', def: 50, min: -99, max: 999 }], gen: () => { const root = bstGen(); return { root, x: U.pick(root.filter((v) => v != null)) }; }, check: (v) => (v.root.includes(v.x) ? '' : `树里没有 ${v.x}`),
      presets: [['删叶子', { x: 20 }], ['只有一个孩子', { x: 60 }], ['两个孩子', { x: 70 }]], j: { m: 'delete' },
      ref: ({ root, x }) => { const del = (n, k) => { if (!n) return null; if (k < n.v) n.l = del(n.l, k); else if (k > n.v) n.r = del(n.r, k); else { if (!n.l) return n.r; if (!n.r) return n.l; let m = n.r; while (m.l) m = m.l; n.v = m.v; n.r = del(n.r, m.v); } return n; }; const t = del(U.tree(root), x); return t ? U.toLevel(t) : null; },
      code: J`
TreeNode delete(TreeNode root, int x) {
    if (root == null) return null;
    if (x < root.val) {
        root.left = delete(root.left, x);         //@find
    } else if (x > root.val) {
        root.right = delete(root.right, x);       //@find
    } else {
        if (root.left == null) return root.right; //@one
        if (root.right == null) return root.left; //@one
        TreeNode m = root.right;                  //@succ
        while (m.left != null) m = m.left;        //@succ
        root.val = m.val;                         //@copy
        root.right = delete(root.right, m.val);   //@again
    }
    return root;                                  //@end
}`,
      run(R, { root, x }) {
        let t = U.tree(root); const path = []; let target = x;
        R.draw((h) => [V.chips([{ k: 'x', t: '删除 ' + target, c: 'cmp' }], { id: 'q' }), t ? V.tree(t, { hl: (id) => (h.hl && h.hl[id]) || (path.includes(id) ? 'vis' : ''), eh: h.eh, tag: h.tag }) : V.text('（空树）')]);
        const del = (n, k, par, side) => {
          path.push(n.id);
          if (k !== n.v) { const s = k < n.v ? 'l' : 'r'; R.step('find', `${k} ${k < n.v ? '<' : '>'} ${n.v}，去${s === 'l' ? '左' : '右'}边找。`, { k: 'cmp', hl: { [n.id]: 'cur' }, v: { x: k, root: n.v } }); n[s] = del(n[s], k, n, s); return n; }
          if (!n.l || !n.r) {
            const c = n.l || n.r;
            R.step('one', c ? `找到 ${k}。它只有一个孩子 ${c.v}，**让孩子顶上来**。` : `找到 ${k}。它是叶子，直接去掉。`, { k: 'key', hl: { [n.id]: 'bad', ...(c ? { [c.id]: 'cmp' } : {}) }, v: { x: k, root: n.v } });
            return c;
          }
          let m = n.r; const tr = { [n.id]: 'bad', [m.id]: 'cmp' };
          R.step(null, `找到 ${k}，它有两个孩子，不能直接删。`, { k: 'key', hl: { [n.id]: 'bad' }, v: { x: k, root: n.v } });
          R.step('succ', `先进右子树，再一路向左，找最小的那个。`, { hl: tr, v: { m: m.v } });
          while (m.l) { m = m.l; R.step('succ', `继续往左，到 ${m.v}。`, { hl: { [n.id]: 'bad', [m.id]: 'cmp' }, v: { m: m.v } }); }
          const old = n.v; n.v = m.v;
          R.step('copy', `后继是 ${m.v}：比 ${old} 大的数里它最小。把它的值写到这里。`, { k: 'swap', hl: { [n.id]: 'cur', [m.id]: 'bad' } });
          target = m.v; path.length = 0; path.push(n.id);
          R.step('again', `现在有两个 ${m.v}，去右子树里删掉原来那个。`, { hl: { [n.id]: 'ok', [m.id]: 'bad' }, v: { x: m.v, m: undefined } });
          n.r = del(n.r, m.v, n, 'r');
          return n;
        };
        t = del(t, x, null, null); path.length = 0;
        R.step('end', t ? '删除完成，仍然满足左小右大。' : '最后一个节点也删掉了，树空了。', { k: 'ok', v: { root: undefined, x: undefined } });
        return t ? U.toLevel(t) : null;
      },
    }],
  });

  /* ================= AVL ================= */
  AF.add({
    id: 'avl', title: 'AVL 树与旋转', short: 'AVL 树', cat: 'tree', tags: ['平衡树', '旋转'],
    brief: '每个节点的左右子树高度差不超过 1。插入后一旦失衡，就用一到两次旋转恢复。',
    key: '==左左右旋，右右左旋；左右先左后右，右左先右后左==。失衡节点看两步路径，就知道是哪一种。',
    idea: `
      **平衡因子** = 左子树高度 - 右子树高度，只允许是 -1、0、1。

      插入新节点后，从下往上找第一个失衡的节点，看从它走向新节点的**头两步**：

      | 路径 | 名字 | 怎么转 |
      |---|---|---|
      | 左、左 | LL | 对它右旋 |
      | 右、右 | RR | 对它左旋 |
      | 左、右 | LR | 先对左孩子左旋，变成 LL，再右旋 |
      | 右、左 | RL | 先对右孩子右旋，变成 RR，再左旋 |

      **右旋**做的事：左孩子上来当爹，自己下去当它的右孩子，左孩子原来的右子树过继给自己。

      > 旋转前后中序遍历不变，所以仍然是 BST。插入时最多做一次单旋或双旋就恢复平衡。
    `,
    cxh: '操作', cx: [['查找', 'O(log n)', 'O(1)', '树高不超过 1.44 log n，比红黑树更矮'], ['插入', 'O(log n)', 'O(log n)', '最多 2 次旋转'], ['删除', 'O(log n)', 'O(log n)', '最多可能转 O(log n) 次']],
    traps: ['旋转后要先更新下去的节点的高度，再更新上来的节点，顺序不能反。', '判断 LL 还是 LR 要看**孩子**的平衡因子，或者比较新值和孩子的值。', '递归返回新的子树根，父节点要重新接住它。'],
    qa: [['AVL 树和红黑树怎么选？', 'AVL 更严格，树更矮，查找略快；但插入删除时旋转更多。读多写少用 AVL，写多用红黑树。`TreeMap`、`HashMap` 都选了红黑树。'], ['为什么 LR 型要转两次？', '直接右旋后，中间那棵较高的子树只是换了一边，仍然失衡。先左旋把它变成 LL 型，右旋才有效。']],
    rel: ['bst', 'rbtree'],
    demos: [{
      name: '插入与旋转', cls: 'AvlTree', inputs: [{ key: 'nums', type: 'ints', label: '依次插入', def: [30, 20, 10, 40, 50, 25, 45], min: 1, max: 10, lo: 0, hi: 99, uniq: true }], gen: () => ({ nums: U.uniq(U.rnd(7, 9), 1, 60) }),
      presets: [['LL 型', { nums: [30, 20, 10] }], ['RR 型', { nums: [10, 20, 30] }], ['LR 型', { nums: [30, 10, 20] }], ['RL 型', { nums: [10, 30, 20] }], ['一直递增', { nums: [1, 2, 3, 4, 5, 6, 7] }]],
      j: { ops: (i) => i.nums.map((x) => ['add', x]).concat([['levelOrder']]) },
      ref: ({ nums }) => {
        const H = (n) => (n ? n.h : 0), up = (n) => { n.h = 1 + Math.max(H(n.l), H(n.r)); return n; }, rr = (y) => { const x = y.l; y.l = x.r; x.r = y; up(y); return up(x); }, rl = (x) => { const y = x.r; x.r = y.l; y.l = x; up(x); return up(y); };
        const ins = (n, v) => { if (!n) return { v, l: null, r: null, h: 1 }; if (v < n.v) n.l = ins(n.l, v); else n.r = ins(n.r, v); up(n); const b = H(n.l) - H(n.r); if (b > 1) { if (v > n.l.v) n.l = rl(n.l); return rr(n); } if (b < -1) { if (v < n.r.v) n.r = rr(n.r); return rl(n); } return n; };
        let t = null; nums.forEach((v) => (t = ins(t, v))); const lv = []; const q = [t]; while (q.length) { const n = q.shift(); lv.push(n.v); if (n.l) q.push(n.l); if (n.r) q.push(n.r); } return nums.map(() => null).concat([lv]);
      },
      code: J`
class AvlTree {
    static class Node {
        int val, height = 1;
        Node left, right;
        Node(int val) { this.val = val; }
    }

    Node root;

    void add(int x) { root = insert(root, x); }

    private Node insert(Node n, int x) {
        if (n == null) return new Node(x);              //@new
        if (x < n.val) n.left = insert(n.left, x);      //@down
        else n.right = insert(n.right, x);              //@down
        update(n);                                      //@update
        int bf = height(n.left) - height(n.right);      //@update
        if (bf > 1) {                                   //@ll
            if (x > n.left.val)           // LR 型
                n.left = rotateLeft(n.left);            //@lr
            return rotateRight(n);        // LL 型      //@ll
        }
        if (bf < -1) {                                  //@rr
            if (x < n.right.val)          // RL 型
                n.right = rotateRight(n.right);         //@rl
            return rotateLeft(n);         // RR 型      //@rr
        }
        return n;                                       //@fine
    }

    private Node rotateRight(Node y) {
        Node x = y.left;
        y.left = x.right;   // x 的右子树过继给 y        //@ll
        x.right = y;                                    //@ll
        update(y);          // 先更新下面的
        update(x);
        return x;
    }

    private Node rotateLeft(Node x) {
        Node y = x.right;
        x.right = y.left;                               //@rr
        y.left = x;                                     //@rr
        update(x);
        update(y);
        return y;
    }

    private int height(Node n) { return n == null ? 0 : n.height; }

    private void update(Node n) {
        n.height = 1 + Math.max(height(n.left), height(n.right));
    }

    List<Integer> levelOrder() {
        List<Integer> res = new ArrayList<>();
        Queue<Node> q = new ArrayDeque<>();
        if (root != null) q.offer(root);
        while (!q.isEmpty()) {
            Node n = q.poll();
            res.add(n.val);
            if (n.left != null) q.offer(n.left);
            if (n.right != null) q.offer(n.right);
        }
        return res;
    }
}`,
      run(R, { nums }) {
        let root = null; const H = (n) => (n ? n.h : 0), up = (n) => (n.h = 1 + Math.max(H(n.l), H(n.r)));
        let showBf = {};
        R.draw((h) => [V.chips(nums.map((v, i) => ({ t: v, k: i, c: i === h.i ? 'cur' : i < h.i ? 'dim' : '' })), { id: 'q', label: '依次插入' }), root ? V.tree(root, { dx: 50, dy: 62, hl: h.hl, tag: showBf, tagc: (id) => (Math.abs(showBf[id]) > 1 ? 'cur' : ''), from: h.from, eh: h.eh }) : V.text('（空树）', { b: { ext: [-150, -20, 150, 20] } })]);
        const bfAll = () => { showBf = {}; U.walk(root, (n) => (showBf[n.id] = H(n.l) - H(n.r))); };
        const attach = (par, side, n) => { if (!par) root = n; else par[side] = n; };
        nums.forEach((x, i) => {
          const nn = { id: 'v' + x, v: x, l: null, r: null, h: 1 };
          if (!root) { root = nn; bfAll(); R.step('new', `${x} 是第一个节点，当根。节点右上角的小数字是平衡因子。`, { i, k: 'new', hl: { [nn.id]: 'cur' }, from: { [nn.id]: 'q:' + i } }); return; }
          const path = []; let c = root;
          while (c) { path.push(c); c = x < c.v ? c.l : c.r; }
          const last = path[path.length - 1]; last[x < last.v ? 'l' : 'r'] = nn;
          R.step('down new', `插入 ${x}：按 BST 的规则走到 ${last.v} 的${x < last.v ? '左' : '右'}边。`, { i, k: 'new', hl: { ...Object.fromEntries(path.map((n) => [n.id, 'vis'])), [nn.id]: 'cur' }, from: { [nn.id]: 'q:' + i }, v: { x } });
          for (let j = path.length - 1; j >= 0; j--) up(path[j]);
          bfAll();
          let k = path.length - 1; while (k >= 0 && Math.abs(H(path[k].l) - H(path[k].r)) <= 1) k--;
          if (k < 0) { R.step('update fine', '从下往上更新高度，所有平衡因子都在 -1 到 1 之间，不用调整。', { i, hl: { [nn.id]: 'cur' } }); return; }
          const n = path[k], par = path[k - 1], side = par ? (par.l === n ? 'l' : 'r') : null, bf = H(n.l) - H(n.r);
          const L = bf > 1, ch = L ? n.l : n.r, inner = L ? x > ch.v : x < ch.v, type = L ? (inner ? 'LR' : 'LL') : inner ? 'RL' : 'RR';
          R.step('update', `${n.v} 的平衡因子变成 **${bf}**，失衡了。从它走向 ${x} 的头两步是“${L ? '左' : '右'}、${(L ? !inner : inner) ? '左' : '右'}”，**${type} 型**。`, { i, k: 'bad', hl: { [n.id]: 'cur', [ch.id]: 'cmp', [nn.id]: 'p' }, eh: { [ch.id]: 'cur', [(x < ch.v ? ch.l : ch.r).id]: 'cur' }, v: { n: n.v, bf, '类型': type } });
          const rotR = (y) => { const a = y.l; y.l = a.r; a.r = y; up(y); up(a); return a; }, rotL = (y) => { const a = y.r; y.r = a.l; a.l = y; up(y); up(a); return a; };
          if (inner) {
            if (L) { n.l = rotL(n.l); bfAll(); R.step('lr', `先对 ${ch.v} 左旋，拧成 LL 型。`, { i, k: 'swap', hl: { [n.id]: 'cur', [ch.id]: 'cmp', [n.l.id]: 'p' } }); }
            else { n.r = rotR(n.r); bfAll(); R.step('rl', `先对 ${ch.v} 右旋，拧成 RR 型。`, { i, k: 'swap', hl: { [n.id]: 'cur', [ch.id]: 'cmp', [n.r.id]: 'p' } }); }
          }
          const top = L ? rotR(n) : rotL(n); attach(par, side, top); for (let j = k - 1; j >= 0; j--) up(path[j]); bfAll();
          R.step(L ? 'll' : 'rr', `对 ${n.v} ${L ? '右' : '左'}旋：**${top.v} 上来当根，${n.v} 下去**${(L ? n.l : n.r) ? `，${(L ? n.l : n.r).v} 过继给 ${n.v}` : ''}。又平衡了。`, { i, k: 'swap', hl: { [top.id]: 'ok', [n.id]: 'vis' }, v: { n: undefined, bf: undefined, '类型': undefined } });
        });
        R.step(null, `${nums.length} 个数插完，树高只有 ${H(root)} 层。`, { i: nums.length, k: 'ok', v: { x: undefined } });
        const lv = [], q = [root]; while (q.length) { const n = q.shift(); lv.push(n.v); if (n.l) q.push(n.l); if (n.r) q.push(n.r); }
        return nums.map(() => null).concat([lv]);
      },
    }],
  });

  /* ================= 红黑树 ================= */
  AF.add({
    id: 'rbtree', title: '红黑树', cat: 'tree', tags: ['平衡树', 'TreeMap', 'HashMap'],
    brief: '用红黑两种颜色约束树的形状，保证最长的路径不超过最短路径的两倍。TreeMap 和 HashMap 的长链表都用它。',
    key: '插入的节点先染红。==叔叔红就变色往上推，叔叔黑就旋转加变色==。',
    idea: `
      五条规则，记住后两条就够用：

      1. 节点非红即黑，根是黑的，空节点算黑的。
      2. **红节点的孩子必须是黑的**（不能连着两个红）。
      3. **从任意节点到它下面每个空位，经过的黑节点一样多。**

      新节点染红色，因为染黑一定会破坏规则 3，染红只是**可能**破坏规则 2。如果父亲也是红的，看叔叔：

      | 情况 | 处理 |
      |---|---|
      | 叔叔是红的 | 父亲、叔叔变黑，爷爷变红，把爷爷当成新节点继续往上看 |
      | 叔叔是黑的，路径是折线 | 先旋转父亲，把折线拉直，变成下一种情况 |
      | 叔叔是黑的，路径是直线 | 父亲变黑，爷爷变红，旋转爷爷，结束 |

      > 最短的路径全是黑节点，最长的路径红黑相间，所以最长不超过最短的两倍，树高最多 2·log₂(n+1)。
    `,
    cxh: '操作', cx: [['查找', 'O(log n)', 'O(1)'], ['插入', 'O(log n)', 'O(1)', '最多 2 次旋转'], ['删除', 'O(log n)', 'O(1)', '最多 3 次旋转']],
    traps: ['空节点按黑色算，所以叔叔不存在时走“叔叔是黑的”那一支。', '变色往上推时，最后别忘了把根染黑。', '面试一般不要求手写完整的红黑树，但要能说清五条规则、插入的三种情况，以及为什么用它。'],
    qa: [['为什么新插入的节点是红色？', '染黑会让这条路径多出一个黑节点，必然违反“黑高相同”，而且影响全局。染红只在父亲也是红色时才需要修。'], ['HashMap 为什么用红黑树而不是 AVL？', '红黑树平衡要求宽松，插入删除时旋转次数有常数上限，综合性能更好；树化本来就是极少发生的保底手段。'], ['红黑树和 2-3-4 树有什么关系？', '把红节点和它的黑父亲合并成一个大节点，就得到一棵 2-3-4 树。变色相当于大节点分裂，旋转相当于大节点内部调整。']],
    rel: ['avl', 'bst', 'hashmap'],
    demos: [{
      name: '插入', cls: 'RedBlackTree', inputs: [{ key: 'nums', type: 'ints', label: '依次插入', def: [40, 20, 60, 10, 30, 5, 25, 27], min: 1, max: 11, lo: 0, hi: 99, uniq: true }], gen: () => ({ nums: U.uniq(U.rnd(8, 10), 1, 70) }),
      presets: [['叔叔红：变色', { nums: [40, 20, 60, 10] }], ['直线：转一次', { nums: [40, 20, 10] }], ['折线：转两次', { nums: [40, 20, 30] }], ['一直递增', { nums: [1, 2, 3, 4, 5, 6, 7, 8] }]],
      j: { ops: (i) => i.nums.map((x) => ['add', x]).concat([['dump']]) }, noref: true,
      code: J`
class RedBlackTree {
    static class Node {
        int val;
        boolean red = true;                      // 新节点是红色
        Node left, right, parent;
        Node(int val) { this.val = val; }
    }

    Node root;

    void add(int x) {
        Node n = new Node(x), p = null;
        for (Node c = root; c != null; ) {              //@insert
            p = c;                                      //@insert
            c = x < c.val ? c.left : c.right;           //@insert
        }
        n.parent = p;                                   //@insert
        if (p == null) root = n;                        //@insert
        else if (x < p.val) p.left = n;                 //@insert
        else p.right = n;                               //@insert
        fix(n);
    }

    private void fix(Node n) {
        while (n != root && n.parent.red) {             //@check
            Node p = n.parent, g = p.parent;
            boolean left = p == g.left;
            Node u = left ? g.right : g.left;           //@uncle
            if (u != null && u.red) {        // 叔叔红
                p.red = u.red = false;                  //@recolor
                g.red = true;                           //@recolor
                n = g;                                  //@recolor
            } else {                         // 叔叔黑
                if (n == (left ? p.right : p.left)) {   //@bend
                    n = p;                              //@bend
                    rotate(n, left);                    //@bend
                    p = n.parent;                       //@bend
                }
                p.red = false;                          //@line
                g.red = true;                           //@line
                rotate(g, !left);                       //@line
            }
        }
        root.red = false;                               //@root
    }

    /** toLeft 为 true 时左旋，否则右旋 */
    private void rotate(Node x, boolean toLeft) {
        Node y = toLeft ? x.right : x.left, p = x.parent;
        Node mid = toLeft ? y.left : y.right;
        if (toLeft) { x.right = mid; y.left = x; }
        else        { x.left = mid;  y.right = x; }
        if (mid != null) mid.parent = x;
        x.parent = y;
        y.parent = p;
        if (p == null) root = y;
        else if (p.left == x) p.left = y;
        else p.right = y;
    }

    /** 层序输出，红节点前面加 R，黑节点加 B */
    List<String> dump() {
        List<String> res = new ArrayList<>();
        Queue<Node> q = new ArrayDeque<>();
        if (root != null) q.offer(root);
        while (!q.isEmpty()) {
            Node n = q.poll();
            res.add((n.red ? "R" : "B") + n.val);
            if (n.left != null) q.offer(n.left);
            if (n.right != null) q.offer(n.right);
        }
        return res;
    }
}`,
      run(R, { nums }) {
        let root = null;
        R.draw((h) => [V.chips(nums.map((v, i) => ({ t: v, k: i, c: i === h.i ? 'cur' : i < h.i ? 'dim' : '' })), { id: 'q', label: '依次插入' }), root ? V.tree(root, { dx: 50, dy: 60, hl: (id) => { let c = ''; U.walk(root, (n) => { if (n.id === id) c = n.red ? 'rbr' : 'rbb'; }); return c + (h.hot && h.hot.includes(id) ? ' hot' : ''); }, tag: h.tag, eh: h.eh, from: h.from }) : V.text('（空树）', { b: { ext: [-150, -20, 150, 20] } })]);
        const rot = (x, L) => { const y = L ? x.r : x.l, p = x.p, mid = L ? y.l : y.r; if (L) { x.r = mid; y.l = x; } else { x.l = mid; y.r = x; } if (mid) mid.p = x; x.p = y; y.p = p; if (!p) root = y; else if (p.l === x) p.l = y; else p.r = y; };
        nums.forEach((x, i) => {
          let n = { id: 'v' + x, v: x, red: true, l: null, r: null, p: null }; const me = n.id;
          let p = null, c = root; while (c) { p = c; c = x < c.v ? c.l : c.r; }
          n.p = p; if (!p) root = n; else if (x < p.v) p.l = n; else p.r = n;
          R.step('insert', `插入 ${x}，先染成**红色**${p ? `，挂在 ${p.v} 的${x < p.v ? '左' : '右'}边` : '，它是根'}。`, { i, k: 'new', hot: [me], from: { [me]: 'q:' + i }, v: { n: x } });
          let any = false;
          while (n !== root && n.p.red) {
            any = true;
            const pp = n.p, g = pp.p, left = pp === g.l, u = left ? g.r : g.l;
            R.step('check', `父亲 ${pp.v} 也是红的，连着两个红，要修。`, { i, k: 'bad', hot: [n.id, pp.id], tag: { [n.id]: 'n', [pp.id]: '父', [g.id]: '爷' }, eh: { [n.id]: 'cur' }, v: { n: n.v } });
            R.step('uncle', u ? `看叔叔：${u.v} 是${u.red ? '**红**' : '**黑**'}的。` : '叔叔不存在，空节点算**黑**的。', { i, k: 'cmp', hot: u ? [u.id] : [n.id, pp.id], tag: { [n.id]: 'n', [pp.id]: '父', [g.id]: '爷', ...(u ? { [u.id]: '叔' } : {}) } });
            if (u && u.red) {
              pp.red = u.red = false; g.red = true; const o = n; n = g;
              R.step('recolor', `叔叔红：父亲和叔叔变黑，爷爷 ${g.v} 变红。这一层修好了，**把 ${g.v} 当成新节点往上看**。`, { i, k: 'swap', hot: [g.id], tag: { [g.id]: 'n' }, v: { n: g.v } });
            } else {
              if (n === (left ? pp.r : pp.l)) {
                n = pp; rot(n, left);
                R.step('bend', `路径是折线，先把 ${n.v} ${left ? '左' : '右'}旋，拉成直线。`, { i, k: 'swap', hot: [n.id, n.p.id], tag: { [n.id]: 'n', [n.p.id]: '父', [g.id]: '爷' }, v: { n: n.v } });
              }
              const q = n.p; q.red = false; g.red = true; rot(g, !left);
              R.step('line', `路径是直线：${q.v} 变黑，${g.v} 变红，再把 ${g.v} ${left ? '右' : '左'}旋下去。修好了。`, { i, k: 'swap', hot: [q.id, g.id] });
            }
          }
          const was = root.red; root.red = false;
          if (was) R.step('root', '根节点必须是黑色，染黑。所有路径的黑高同时加一，规则仍然成立。', { i, k: 'key', hot: [root.id] });
          else if (!any) R.step('check', p && !p.red ? `父亲 ${p.v} 是黑的，没有连着的红，不用调整。` : '规则都满足。', { i });
        });
        let bh = 0; for (let c = root; c; c = c.l) if (!c.red) bh++;
        R.step(null, `插入完成。从根到每个空位都恰好经过 ${bh} 个黑节点。`, { i: nums.length, k: 'ok', v: { n: undefined } });
        const lv = [], q = [root]; while (q.length) { const n = q.shift(); lv.push((n.red ? 'R' : 'B') + n.v); if (n.l) q.push(n.l); if (n.r) q.push(n.r); }
        return nums.map(() => null).concat([lv]);
      },
    }],
  });

  /* ================= 堆 ================= */
  const heapDraw = (R, a, ids, st) => R.draw((h) => [V.heap(a, { ids, cap: Math.max(st.cap, a.length), hl: h.hl, lift: h.lift, from: h.from }), V.arr(a, { ids, id: 'ar', w: 42, h: 40, hl: h.hl, arc: h.arc, from: h.afrom }), st.out ? V.chips(st.out, { label: '弹出', c: 'ok', empty: '（还没有）' }) : null]);
  AF.add({
    id: 'heap', title: '堆与优先队列', short: '堆', cat: 'tree', tags: ['堆', 'PriorityQueue'],
    brief: '一棵完全二叉树，父亲总是不大于孩子（小顶堆）。最小值永远在堆顶，O(1) 就能看到。',
    key: '==插入放末尾再上浮，弹出拿末尾补堆顶再下沉==。用数组存，父亲是 (i-1)/2，孩子是 2i+1 和 2i+2。',
    idea: `
      堆是完全二叉树，中间没有空位，所以可以直接用数组存，不需要指针。

      - **上浮**（插入）：新元素放到数组末尾，和父亲比，更小就交换，直到不比父亲小或到了堆顶。
      - **下沉**（弹出）：取走堆顶，把末尾元素搬到堆顶，和**较小的**孩子比，更大就交换，直到不比孩子大或到了底。
      - **建堆**：从最后一个非叶子节点往前，依次下沉，O(n)。

      > 堆只保证父子有序，兄弟之间没有顺序，所以它不能像 BST 那样查找任意元素。它专门回答一个问题：“现在最小（大）的是谁？”
    `,
    cxh: '操作', cx: [['看堆顶', 'O(1)', 'O(1)'], ['插入、弹出堆顶', 'O(log n)', 'O(1)'], ['建堆', 'O(n)', 'O(1)', '一个个插入是 O(n log n)'], ['删除任意元素', 'O(n)', 'O(1)', 'PriorityQueue.remove(o) 要先线性查找']],
    traps: ['Java 的 `PriorityQueue` 默认是**小顶堆**。大顶堆写 `new PriorityQueue<>((a, b) -> Integer.compare(b, a))`。', '比较器别写 `(a, b) -> a - b`，数值很大时减法会溢出。', '直接遍历 `PriorityQueue` 得到的不是有序序列，要反复 `poll()`。'],
    qa: [['求最大的 k 个数，为什么用小顶堆？', '堆里保留目前最大的 k 个，堆顶是其中最小的“守门员”。新来的数只要和堆顶比，比它大就替换它。空间只要 O(k)。'], ['建堆为什么是 O(n)？', '越靠近底部的节点越多，但下沉的距离越短。求和 n/4·1 + n/8·2 + n/16·3 + … 收敛到 n。'], ['数据流的中位数怎么维护？', '两个堆：大顶堆放较小的一半，小顶堆放较大的一半，保持数量相差不超过 1。见 LC 295。']],
    rel: ['heapsort', 'lc215', 'lc347', 'lc295', 'lc23'],
    demos: [{
      name: '插入与弹出', cls: 'MinHeap', inputs: [{ key: 'ops', type: 'ints', label: '操作（正数插入，0 弹出）', def: [6, 9, 4, 8, 2, 7, 0, 0], min: 1, max: 14, lo: 0, hi: 99 }],
      gen() { const o = []; let d = 0; for (let i = 0; i < 10; i++) { if (d > 2 && (Math.random() < 0.4 || d >= 7)) { o.push(0); d--; } else { o.push(U.rnd(1, 60)); d++; } } return { ops: o }; },
      check: (v) => { let d = 0; for (const x of v.ops) { d += x ? 1 : -1; if (d > 10) return '堆里最多放 10 个'; if (d < 0) d = 0; } return ''; },
      j: { ops: (i) => i.ops.map((x) => (x ? ['offer', x] : ['poll'])) }, ref: ({ ops }) => { const s = []; return ops.map((x) => { if (x) { s.push(x); return null; } if (!s.length) return -1; s.sort((a, b) => a - b); return s.shift(); }); },
      code: J`
class MinHeap {
    private final int[] a = new int[100];
    private int size = 0;

    void offer(int x) {
        a[size] = x;                                 //@add
        int i = size++;                              //@add
        while (i > 0 && a[i] < a[(i - 1) / 2]) {     //@upcmp
            swap(i, (i - 1) / 2);                    //@up
            i = (i - 1) / 2;                         //@up
        }
    }

    int poll() {
        if (size == 0) return -1;
        int top = a[0];                              //@top
        a[0] = a[--size];                            //@last
        int i = 0;
        while (2 * i + 1 < size) {
            int c = 2 * i + 1;                       //@child
            if (c + 1 < size && a[c + 1] < a[c]) c++; //@child
            if (a[i] <= a[c]) break;                 //@stop
            swap(i, c);                              //@down
            i = c;                                   //@down
        }
        return top;                                  //@done
    }

    private void swap(int i, int j) {
        int t = a[i]; a[i] = a[j]; a[j] = t;
    }
}`,
      run(R, { ops }) {
        const a = [], ids = [], st = { cap: 7, out: [] }; let nid = 0; const res = [];
        { let d = 0, m = 0; for (const x of ops) { d = Math.max(0, d + (x ? 1 : -1)); m = Math.max(m, d); } st.cap = Math.max(3, m); }
        const swap = (i, j) => { [a[i], a[j]] = [a[j], a[i]]; [ids[i], ids[j]] = [ids[j], ids[i]]; };
        heapDraw(R, a, ids, st);
        R.step(null, '一个空的小顶堆。上面是树，下面是真正存储的数组。', { v: { size: 0 } });
        for (const x of ops) {
          if (x) {
            a.push(x); ids.push('e' + nid++); let i = a.length - 1;
            R.step('add', `插入 ${x}，先放在数组末尾，也就是树的最后一个位置。`, { k: 'new', hl: { [i]: 'cur' }, v: { size: a.length, i } });
            while (i > 0) {
              const p = (i - 1) >> 1, less = a[i] < a[p];
              R.step('upcmp', `和父亲 ${a[p]} 比：${less ? '**更小，要上浮**' : '不比父亲小，停'}。`, { k: 'cmp', hl: { [i]: 'cur', [p]: 'cmp' } });
              if (!less) break;
              swap(i, p); R.step('up', `${a[p]} 上浮一层，到下标 ${p}。`, { k: 'swap', hl: { [p]: 'cur', [i]: 'cmp' }, arc: { [p]: 34, [i]: -22 }, v: { i: p } }); i = p;
            }
            if (i === 0 && a.length > 1) R.step('upcmp', `${a[0]} 到了堆顶，它是现在最小的。`, { hl: { 0: 'ok' } });
            res.push(null);
          } else {
            if (!a.length) { R.step('empty', '堆是空的，返回 -1。', { k: 'bad' }); res.push(-1); continue; }
            const top = a[0]; R.step('top', `弹出堆顶 ${top}，它一定是最小的。`, { k: 'key', hl: { 0: 'ok' } });
            res.push(top);
            const lastId = ids[a.length - 1], lastV = a[a.length - 1], topId = ids[0];
            st.out.push({ k: topId, t: top, fk: 'hp:' + topId }); a.pop(); ids.pop();
            if (a.length) {
              a[0] = lastV; ids[0] = lastId;
              R.step('last', `堆顶空了，把末尾的 ${lastV} 搬上来补位。`, { k: 'swap', hl: { 0: 'cur' }, v: { size: a.length, i: 0 } });
              let i = 0;
              while (2 * i + 1 < a.length) {
                let c = 2 * i + 1; if (c + 1 < a.length && a[c + 1] < a[c]) c++;
                R.step('child', `${2 * i + 2 < a.length ? `两个孩子里较小的是 ${a[c]}` : `只有一个孩子 ${a[c]}`}。`, { k: 'cmp', hl: { [i]: 'cur', [c]: 'cmp' }, v: { c } });
                if (a[i] <= a[c]) { R.step('stop', `${a[i]} 不比它大，停在这里。`, { hl: { [i]: 'ok' } }); break; }
                swap(i, c); R.step('down', `${a[c]} 更大，下沉一层。`, { k: 'swap', hl: { [c]: 'cur', [i]: 'cmp' }, arc: { [i]: 34, [c]: -22 }, v: { i: c } }); i = c;
              }
            }
            R.step('done', a.length ? `堆恢复了，新的最小值是 ${a[0]}。` : '堆空了。', { hl: { 0: 'ok' }, v: { size: a.length, i: undefined, c: undefined } });
          }
        }
        R.step(null, '每次操作最多走树高那么多步，所以是 O(log n)。', { k: 'ok', v: { i: undefined, c: undefined } });
        return res;
      },
    }, {
      name: '建堆 O(n)', cls: 'Demo', inputs: [{ key: 'nums', type: 'ints', def: [9, 3, 8, 4, 7, 1, 6], min: 1, max: 12, lo: 0, hi: 99 }], gen: () => ({ nums: U.ints(U.rnd(7, 11), 1, 60) }), noref: true,
      code: J`
void heapify(int[] a) {
    int n = a.length;
    for (int i = n / 2 - 1; i >= 0; i--) {              //@pick
        int p = i;
        while (2 * p + 1 < n) {
            int c = 2 * p + 1;                          //@child
            if (c + 1 < n && a[c + 1] < a[c]) c++;      //@child
            if (a[p] <= a[c]) break;                    //@stop
            int t = a[p]; a[p] = a[c]; a[c] = t;        //@down
            p = c;                                      //@down
        }
    }
}                                                       //@end`,
      run(R, { nums }) {
        const a = nums.slice(), n = a.length, ids = a.map((_, i) => 'e' + i), st = { cap: n }, ok = new Set(); let moves = 0;
        const swap = (i, j) => { [a[i], a[j]] = [a[j], a[i]]; [ids[i], ids[j]] = [ids[j], ids[i]]; };
        const mark = (h) => ({ ...Object.fromEntries([...ok].map((i) => [i, 'vis'])), ...h });
        heapDraw(R, a, ids, st);
        for (let i = n >> 1; i < n; i++) ok.add(i);
        R.step(null, `一半的节点是叶子（蓝色），一个节点本身就是合格的堆，不用管。`, { hl: mark({}), v: { n } });
        for (let i = (n >> 1) - 1; i >= 0; i--) {
          ok.add(i); let p = i;
          R.step('pick', `处理下标 ${i} 的 ${a[i]}：它的两棵子树已经是堆了，只要让它下沉。`, { k: 'new', hl: mark({ [i]: 'cur' }), v: { i, p } });
          while (2 * p + 1 < n) {
            let c = 2 * p + 1; if (c + 1 < n && a[c + 1] < a[c]) c++;
            R.step('child', `较小的孩子是 ${a[c]}。`, { k: 'cmp', hl: mark({ [p]: 'cur', [c]: 'cmp' }), v: { c } });
            if (a[p] <= a[c]) { R.step('stop', `${a[p]} 不比它大，停。`, { hl: mark({ [p]: 'ok' }) }); break; }
            swap(p, c); moves++; R.step('down', `${a[c]} 下沉一层。`, { k: 'swap', hl: mark({ [c]: 'cur', [p]: 'cmp' }), arc: { [p]: 34, [c]: -22 }, v: { p: c } }); p = c;
          }
        }
        R.step('end', `建堆完成，总共只交换了 ${moves} 次。`, { k: 'ok', hl: Object.fromEntries(a.map((_, i) => [i, 'ok'])), v: { i: undefined, p: undefined, c: undefined } });
        return a;
      },
    }],
  });

  /* ================= 线段树 ================= */
  const segBuild = (nums) => { const t = {}; (function go(o, l, r) { t[o] = { l, r, s: 0 }; if (l === r) { t[o].s = nums[l]; return t[o].s; } const m = (l + r) >> 1; return (t[o].s = go(o * 2, l, m) + go(o * 2 + 1, m + 1, r)); })(1, 0, nums.length - 1); return t; };
  const segView = (t, n, h) => {
    const w = 54, out = [], P = (o) => [((t[o].l + t[o].r) / 2) * w, Math.floor(Math.log2(o)) * 68];
    for (const k in t) { const o = +k; if (h.vis && !h.vis.has(o)) continue; const [x, y] = P(o); if (o > 1 && (!h.vis || h.vis.has(o >> 1))) { const [px, py] = P(o >> 1); out.push(S.link('se' + o, px, py + 21, x, y - 21, { c: (h.eh && h.eh[o]) || '' })); } const c = (h.hl && h.hl[o]) || ''; out.push(S.cell('sg' + o, x, y, '', { w: 47, h: 42, round: 9, c }), S.text('sv' + o, x, y - 6, t[o].s, { fs: 17, in: 1, c: 'big ' + (c ? 'onhl' : '') }), S.text('sr' + o, x, y + 11, `[${t[o].l},${t[o].r}]`, { fs: 11, in: 1, c: c ? 'onhl' : 'idx' })); }
    return AF.block(out, { ext: [-28, -20, (n - 1) * w + 28, (Math.ceil(Math.log2(n))) * 68 + 28] });
  };
  AF.add({
    id: 'segtree', title: '线段树', cat: 'tree', tags: ['区间查询', '单点更新'],
    brief: '把区间一路对半分，每个节点存一段的和。查询任意区间时，只要拼起几个现成的节点。',
    key: '==区间对半分，每段存答案==。查询：完全包含就直接用，部分相交就两边都问。改一个数只影响从叶子到根的一条路。',
    idea: `
      既要频繁改某个数，又要频繁问某一段的和：前缀和改一次要 O(n)，普通数组问一次要 O(n)。线段树两样都是 O(log n)。

      - 节点 \`o\` 管区间 \`[l, r]\`，左孩子 \`2o\` 管左半边，右孩子 \`2o + 1\` 管右半边。
      - **查询 [L, R]**：当前区间完全在里面，直接返回；和左半边有交集就问左边，和右半边有交集就问右边。
      - **单点更新**：走到叶子改掉，回来的路上重新求和。

      > 每一层最多展开 2 个部分相交的节点，所以查询访问的节点数是 O(log n)。把“求和”换成“最大值”“最小值”，写法完全一样。
    `,
    cxh: '操作', cx: [['建树', 'O(n)', 'O(4n)'], ['区间查询', 'O(log n)', 'O(log n)'], ['单点更新', 'O(log n)', 'O(log n)'], ['区间更新（懒标记）', 'O(log n)', 'O(4n)']],
    traps: ['数组要开 `4 * n`，开 `2 * n` 在 n 不是 2 的幂时会越界。', '更新完孩子一定要重新计算自己：`sum[o] = sum[2o] + sum[2o + 1]`。', '区间更新要用懒标记，进入孩子之前先把标记下传。'],
    qa: [['前缀和、树状数组、线段树怎么选？', '只查不改用前缀和。单点改 + 区间和用树状数组，代码最短。区间最值、区间改、更复杂的合并用线段树。'], ['为什么空间要开 4n？', 'n 不是 2 的幂时，最后一层可能只用到一点点，但下标要按满二叉树算。树高最多 ⌈log₂n⌉ + 1，节点编号小于 4n。']],
    rel: ['fenwick', 'prefix'],
    demos: [{
      name: '区间查询', cls: 'SegmentTree', inputs: [{ key: 'nums', type: 'ints', def: [2, 5, 1, 4, 9, 3, 7, 6], min: 2, max: 10, lo: 0, hi: 99 }, { key: 'L', type: 'int', def: 1, min: 0, max: 9 }, { key: 'R', type: 'int', def: 6, min: 0, max: 9 }],
      check: (v) => (v.L > v.R ? 'L 不能大于 R' : v.R >= v.nums.length ? `R 最大是 ${v.nums.length - 1}` : ''), gen() { const nums = U.ints(8, 1, 20), a = U.rnd(0, 5); return { nums, L: a, R: U.rnd(a, 7) }; },
      j: { ctor: (i) => [i.nums], ops: (i) => [['query', i.L, i.R]] }, ref: ({ nums, L, R }) => [nums.slice(L, R + 1).reduce((a, b) => a + b, 0)],
      code: J`
class SegmentTree {
    private final int[] sum;
    private final int n;

    SegmentTree(int[] nums) {
        n = nums.length;
        sum = new int[4 * n];
        build(1, 0, n - 1, nums);
    }

    private void build(int o, int l, int r, int[] nums) {
        if (l == r) { sum[o] = nums[l]; return; }
        int m = (l + r) / 2;
        build(o * 2, l, m, nums);
        build(o * 2 + 1, m + 1, r, nums);
        sum[o] = sum[o * 2] + sum[o * 2 + 1];
    }

    int query(int L, int R) { return query(1, 0, n - 1, L, R); } //@start

    private int query(int o, int l, int r, int L, int R) {
        if (L <= l && r <= R) return sum[o];                 //@all
        int m = (l + r) / 2, res = 0;                        //@part
        if (L <= m) res += query(o * 2, l, m, L, R);         //@goL
        if (R > m)  res += query(o * 2 + 1, m + 1, r, L, R); //@goR
        return res;                                          //@ret
    }

    void update(int i, int val) { update(1, 0, n - 1, i, val); }

    private void update(int o, int l, int r, int i, int val) {
        if (l == r) { sum[o] = val; return; }
        int m = (l + r) / 2;
        if (i <= m) update(o * 2, l, m, i, val);
        else update(o * 2 + 1, m + 1, r, i, val);
        sum[o] = sum[o * 2] + sum[o * 2 + 1];
    }
}`,
      run(R, { nums, L, R: Q }) {
        const n = nums.length, t = segBuild(nums), hl = {}; let got = 0; const used = [];
        R.draw((h) => [segView(t, n, { hl: { ...hl, ...(h.hl || {}) } }), V.arr(nums, { w: 46, h: 40, hl: (i) => (i >= L && i <= Q ? 'cmp' : ''), win: { l: L, r: Q, label: '要查的区间' } }), V.chips(used, { label: '用到的节点', c: 'ok' })]);
        R.step('start', `求下标 ${L} 到 ${Q} 的和。从管着整个数组的根节点开始问。`, { v: { L, R: Q } });
        const go = (o) => {
          const { l, r, s } = t[o];
          if (L <= l && r <= Q) { hl[o] = 'ok'; got += s; used.push({ k: o, t: s, fk: 'sg' + o }); R.step('all', `[${l}, ${r}] 完全在里面，**直接拿走 ${s}**，不用再往下。`, { k: 'key', v: { l, r, '已经加到': got } }); return s; }
          const m = (l + r) >> 1; hl[o] = 'vis'; let res = 0;
          R.step('part', `[${l}, ${r}] 只有一部分在里面，从 ${m} 处分开问。`, { k: 'cmp', hl: { [o]: 'cur' }, v: { l, r, m } });
          if (L <= m) { R.step('goL', `要查的区间伸到了左半边 [${l}, ${m}]，去左边。`, { hl: { [o * 2]: 'cur' } }); res += go(o * 2); }
          if (Q > m) { R.step('goR', `要查的区间伸到了右半边 [${m + 1}, ${r}]，去右边。`, { hl: { [o * 2 + 1]: 'cur' } }); res += go(o * 2 + 1); }
          R.step('ret', `[${l}, ${r}] 里属于要查的部分加起来是 ${res}，返回。`, { hl: { [o]: 'vis' }, v: { l, r, m: undefined } });
          return res;
        };
        const ans = go(1);
        R.step(null, `答案 ${used.map((u) => u.t).join(' + ')} = **${ans}**。只用了 ${used.length} 个现成的节点。`, { k: 'ok', v: { l: undefined, r: undefined } });
        return [ans];
      },
    }, {
      name: '单点更新', cls: 'SegmentTree', nojava: true, inputs: [{ key: 'nums', type: 'ints', def: [2, 5, 1, 4, 9, 3, 7, 6], min: 2, max: 10, lo: 0, hi: 99 }, { key: 'i', type: 'int', def: 5, min: 0, max: 9 }, { key: 'val', type: 'int', def: 10, min: 0, max: 99 }],
      check: (v) => (v.i >= v.nums.length ? `i 最大是 ${v.nums.length - 1}` : ''), gen() { return { nums: U.ints(8, 1, 20), i: U.rnd(0, 7), val: U.rnd(1, 30) }; },
      j: { ctor: (x) => [x.nums], ops: (x) => [['update', x.i, x.val], ['query', 0, x.nums.length - 1]] }, ref: ({ nums, i, val }) => { const a = nums.slice(); a[i] = val; return [null, a.reduce((x, y) => x + y, 0)]; },
      code: J`
void update(int i, int val) { update(1, 0, n - 1, i, val); }  //@start

private void update(int o, int l, int r, int i, int val) {
    if (l == r) { sum[o] = val; return; }              //@leaf
    int m = (l + r) / 2;
    if (i <= m) update(o * 2, l, m, i, val);           //@goL
    else update(o * 2 + 1, m + 1, r, i, val);          //@goR
    sum[o] = sum[o * 2] + sum[o * 2 + 1];              //@pull
}`,
      run(R, { nums, i, val }) {
        const a = nums.slice(), n = a.length, t = segBuild(a), hl = {}, eh = {};
        R.draw((h) => [segView(t, n, { hl: { ...hl, ...(h.hl || {}) }, eh }), V.arr(a, { w: 46, h: 40, hl: { [i]: h.done ? 'ok' : 'cmp' }, ptr: { i } })]);
        R.step('start', `把下标 ${i} 的 ${a[i]} 改成 ${val}。`, { v: { i, val } });
        const go = (o) => {
          const { l, r } = t[o]; hl[o] = 'vis'; if (o > 1) eh[o] = 'cur';
          if (l === r) { const old = t[o].s; t[o].s = val; a[i] = val; hl[o] = 'ok'; R.step('leaf', `到叶子了，${old} 改成 ${val}。`, { k: 'swap', v: { l, r }, hl: { [o]: 'cur' } }); return; }
          const m = (l + r) >> 1, L = i <= m;
          R.step(L ? 'goL' : 'goR', `${i} 在${L ? `左半边 [${l}, ${m}]` : `右半边 [${m + 1}, ${r}]`}，只走这一边。`, { hl: { [o]: 'cur' }, v: { l, r } });
          go(L ? o * 2 : o * 2 + 1);
          const old = t[o].s; t[o].s = t[o * 2].s + t[o * 2 + 1].s; hl[o] = 'ok';
          R.step('pull', `回来的路上重新求和：${t[o * 2].s} + ${t[o * 2 + 1].s} = ${t[o].s}（原来是 ${old}）。`, { k: 'key', hl: { [o]: 'cur', [o * 2]: 'cmp', [o * 2 + 1]: 'cmp' }, v: { l, r } });
        };
        go(1);
        R.step(null, '只更新了从叶子到根的一条路，其他节点都没碰。', { k: 'ok', done: 1, v: { l: undefined, r: undefined } });
        return [null, t[1].s];
      },
    }],
  });

  /* ================= 树状数组 ================= */
  AF.add({
    id: 'fenwick', title: '树状数组', cat: 'tree', tags: ['BIT', 'lowbit', '前缀和'],
    brief: '一个数组就能同时支持“改一个数”和“求前缀和”，都是 O(log n)，代码只有十来行。',
    key: '==tree[i] 管着从 i 往左 lowbit(i) 个数==。查询时 i 减去 lowbit，更新时 i 加上 lowbit。',
    idea: `
      \`lowbit(i) = i & -i\`，也就是 i 的二进制里最低位的那个 1 代表的值。比如 6 = 110，lowbit 是 2。

      规定 \`tree[i]\` 保存以 i 结尾、长度为 lowbit(i) 的那一段的和（下标从 1 开始）：

      - **求前缀和** \`query(i)\`：加上 \`tree[i]\`，然后 \`i -= lowbit(i)\`，直接跳到前一段，直到 0。
      - **更新** \`add(i, d)\`：所有管着 i 的段都要加 d，\`i += lowbit(i)\` 正好依次跳到它们，直到超过 n。

      > 查询时每一步去掉一个二进制 1，所以最多 log n 步。区间和 = query(r) - query(l - 1)。
    `,
    cxh: '操作', cx: [['求前缀和', 'O(log n)', 'O(1)'], ['单点增加', 'O(log n)', 'O(1)'], ['整个结构', 'O(n log n)', 'O(n)', '逐个 add 建立']],
    traps: ['下标必须从 **1** 开始。lowbit(0) = 0，从 0 开始会死循环。', '更新传的是**变化量** delta，不是新值。要改成新值，先算出差。'],
    qa: [['lowbit 为什么可以写成 `i & -i`？', '补码里 `-i` 等于按位取反加一，最低位的 1 及其右边保持不变，左边全部取反，相与之后只剩最低位的 1。'], ['怎么用树状数组求逆序对？', '从右往左扫，把数值当下标：先查询比它小的数出现过几个，加进答案，再把自己加进去。数值太大时先离散化。']],
    rel: ['segtree', 'prefix', 'bits'],
    demos: [{
      name: '查询与更新', cls: 'Fenwick', inputs: [{ key: 'nums', type: 'ints', def: [3, 2, 5, 1, 4, 6, 2, 7], min: 4, max: 8, lo: 0, hi: 30 }, { key: 'q', type: 'int', label: '求前几个的和', def: 7, min: 1, max: 8 }, { key: 'i', type: 'int', label: '更新第几个', def: 3, min: 1, max: 8 }, { key: 'd', type: 'int', label: '加上', def: 4, min: -30, max: 30 }],
      check: (v) => (v.q > v.nums.length || v.i > v.nums.length ? `位置最大是 ${v.nums.length}` : ''), gen() { return { nums: U.ints(8, 1, 9), q: U.rnd(3, 8), i: U.rnd(1, 8), d: U.rnd(1, 9) }; },
      j: { ctor: (x) => [x.nums], ops: (x) => [['query', x.q], ['add', x.i, x.d], ['query', x.nums.length]] }, ref: ({ nums, q, d }) => [nums.slice(0, q).reduce((a, b) => a + b, 0), null, nums.reduce((a, b) => a + b, 0) + d],
      code: J`
class Fenwick {
    private final int[] tree;   // 下标从 1 开始

    Fenwick(int[] nums) {
        tree = new int[nums.length + 1];
        for (int i = 1; i <= nums.length; i++) add(i, nums[i - 1]);
    }

    private int lowbit(int i) { return i & -i; }

    /** 前 i 个数的和 */
    int query(int i) {
        int s = 0;                       //@q0
        while (i > 0) {
            s += tree[i];                //@q1
            i -= lowbit(i);              //@q2
        }
        return s;                        //@q3
    }

    /** 第 i 个数加上 delta */
    void add(int i, int delta) {
        while (i < tree.length) {        //@a0
            tree[i] += delta;            //@a1
            i += lowbit(i);              //@a2
        }
    }
}`,
      run(R, { nums, q, i: ui, d }) {
        const a = nums.slice(), n = a.length, t = Array(n + 1).fill(0), lb = (i) => i & -i, w = 58;
        for (let i = 1; i <= n; i++) for (let j = i - lb(i) + 1; j <= i; j++) t[i] += a[j - 1];
        const bin = (i) => i.toString(2).padStart(4, '0');
        R.draw((h) => {
          const out = [];
          for (let i = 1; i <= n; i++) {
            const L = i - lb(i) + 1, lv = Math.log2(lb(i)), x = ((L + i) / 2 - 1) * w, y = -lv * 44;
            out.push(S.cell('bt' + i, x, y, t[i], { w: (i - L + 1) * w - 10, h: 34, round: 8, fs: 16, c: (h.hl && h.hl[i]) || '' }));
            out.push(S.text('bi' + i, (i - 1) * w + (lb(i) > 1 ? w / 2 - 20 : 0), y + (lb(i) > 1 ? 0 : 0), lb(i) > 1 ? '' : '', { fs: 11 }));
            out.push(S.text('bn' + i, (i - 1) * w, 30, i, { fs: 14, c: h.at === i ? 'big red' : 'idx' }), S.text('bb' + i, (i - 1) * w, 47, bin(i), { fs: 11, c: h.at === i ? 'red' : 'idx' }));
          }
          return [AF.block(out, { ext: [-w / 2, -Math.floor(Math.log2(n)) * 44 - 22, (n - 1) * w + w / 2, 58] }), V.arr(a, { label: 'nums', w: 50, h: 40, gap: 8, idx: false, hl: h.ah, sym: 1 })];
        });
        R.step(null, '每个长条是一个 tree[i]，长度就是 lowbit(i)，盖住它负责的那几个数。', { v: { n } });
        let s = 0, i = q;
        R.step('q0', `求前 ${q} 个数的和，从 i = ${q}（二进制 ${bin(q)}）开始。`, { at: i, v: { i, s }, ah: (x) => (x < q ? 'cmp' : '') });
        const used = {};
        while (i > 0) {
          s += t[i]; used[i] = 'ok';
          R.step('q1', `加上 tree[${i}] = ${t[i]}，它管着第 ${i - lb(i) + 1} 到第 ${i} 个。s = ${s}。`, { k: 'key', at: i, hl: { ...used, [i]: 'cur' }, v: { i, s }, ah: (x) => (x < q ? (x >= i - lb(i) ? 'ok' : 'cmp') : '') });
          const o = i; i -= lb(i);
          R.step('q2', `${o} 减去 lowbit ${lb(o)}，去掉最低位的 1，跳到 ${i}（${bin(i)}）。`, { at: i, hl: used, v: { i } });
        }
        R.step('q3', `i 到 0，前 ${q} 个数的和是 **${s}**，只加了 ${Object.keys(used).length} 次。`, { k: 'key', hl: used, v: { i: undefined } });
        const ans = s; i = ui; a[ui - 1] += d; const up = {};
        R.step('a0', `现在把第 ${ui} 个数加 ${d}。所有盖住它的长条都要跟着加。`, { at: i, ah: { [ui - 1]: 'cur' }, v: { i, delta: d, s: undefined } });
        while (i <= n) {
          t[i] += d; up[i] = 'ok'; R.step('a1', `tree[${i}] 盖住了它，加 ${d} 变成 ${t[i]}。`, { k: 'swap', at: i, hl: { ...up, [i]: 'cur' }, ah: { [ui - 1]: 'cmp' }, v: { i } });
          const o = i; i += lb(i); R.step('a2', `${o} 加上 lowbit ${lb(o)}，跳到 ${i}${i > n ? '，超出范围，结束' : `（${bin(i)}）`}。`, { at: i <= n ? i : 0, hl: up, v: { i }, ah: { [ui - 1]: 'cmp' } });
        }
        R.step(null, '查询往左跳，更新往右跳，都只跟二进制里 1 的位置有关。', { k: 'ok', v: { i: undefined, delta: undefined } });
        return [ans, null, a.reduce((x, y) => x + y, 0)];
      },
    }],
  });
})();

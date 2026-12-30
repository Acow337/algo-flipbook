/* 力扣：二叉树 */
(function () {
  'use strict';
  const AF = window.AF, { V, S, U } = AF, J = String.raw;
  const depthOf = (n) => (n ? 1 + Math.max(depthOf(n.l), depthOf(n.r)) : 0);
  const count = (n) => (n ? 1 + count(n.l) + count(n.r) : 0);
  const treeIn = (def, o = {}) => ({ key: 'root', type: 'tree', label: 'root', def, min: o.min ?? 1, max: o.max || 31, lo: o.lo ?? -99, hi: 99, check: (a) => { const t = U.tree(a); return a.length && a[0] == null ? '根节点不能是 null' : depthOf(t) > (o.dep || 5) ? `最多 ${o.dep || 5} 层` : count(t) > (o.cnt || 12) ? `最多 ${o.cnt || 12} 个节点` : o.uniq && new Set(a.filter((x) => x != null)).size !== a.filter((x) => x != null).length ? '节点的值不能重复' : o.extra ? o.extra(t) : ''; } });
  const rnd = (lo, hi, n) => { for (;;) { const a = U.randTree(n || U.rnd(6, 9), lo, hi), t = U.tree(a); if (depthOf(t) <= 4) return a; } };
  const uniqTree = (n) => { const a = rnd(1, 9, n), v = U.uniq(20, 1, 30); let i = 0; return a.map((x) => (x == null ? null : v[i++])); };
  const bstArr = (n) => { for (;;) { const t = U.bstFrom(U.uniq(n, 1, 40)); if (depthOf(t) <= 4) return U.toLevel(t); } };
  const inorder = (t) => { const o = []; U.walk(t, (n) => o.push(n.v)); return o; };
  const find = (t, v) => { let r = null; U.walk(t, (n) => { if (n.v === v) r = n; }); return r; };

  /* ---------- 94 ---------- */
  AF.add({
    id: 'lc94', no: 94, title: '二叉树的中序遍历', slug: 'binary-tree-inorder-traversal', diff: 'easy', cat: 'lc-tree', tags: ['二叉树', '递归', 'Morris'],
    brief: '按“左子树 → 根 → 右子树”的顺序输出所有节点的值。',
    key: '==左、根、右==。递归最简单，用栈能改成循环，Morris 遍历用空闲的右指针搭桥，连栈都省了。',
    idea: `
      **递归**：先走完左边，再记录自己，再走右边。三行代码。

      **显式栈**：把递归的过程自己模拟出来，见“二叉树遍历”那一章的动画。

      **Morris 遍历**：O(1) 空间。递归需要栈，是因为走完左子树后要能回到根。Morris 的办法是提前搭一座桥：

      1. 找到左子树里最右边的节点（中序遍历里 cur 的前一个），它的右指针是空的。
      2. 让它指向 cur，这就是回来的路。
      3. 走完左子树，会沿着桥回到 cur；这时把桥拆掉，记录 cur，再去右边。
    `,
    cxh: '写法', cx: [['递归', 'O(n)', 'O(h)', 'h 是树高'], ['显式栈', 'O(n)', 'O(h)'], ['Morris', 'O(n)', 'O(1)', '会临时修改树']],
    traps: ['Morris 找前驱时，循环条件要排除 `p.right == cur`，否则会沿着桥绕圈。', '拆桥这一步不能省，要把树恢复原样。'],
    qa: [['中序遍历二叉搜索树会得到什么？', '从小到大的有序序列。验证 BST、找第 k 小、恢复 BST 都靠这个性质。'], ['Morris 遍历里每条边最多走几次？', '最多两次：一次搭桥，一次拆桥。所以仍是 O(n)。']],
    rel: ['traversal', 'lc98', 'lc230'],
    demos: [{
      name: '递归', inputs: [treeIn([4, 2, 6, 1, 3, null, 7], { min: 0 })], gen: () => ({ root: rnd(1, 30) }), ref: ({ root }) => inorder(U.tree(root)),
      code: J`
class Solution {
    private final List<Integer> res = new ArrayList<>();

    public List<Integer> inorderTraversal(TreeNode root) {
        if (root != null) {
            inorderTraversal(root.left);         //@left
            res.add(root.val);                   //@visit
            inorderTraversal(root.right);        //@right
        }
        return res;                              //@ret
    }
}`,
      run(R, { root }) {
        const T = U.tree(root), res = [], st = [], done = new Set(); let at = null;
        R.draw((h) => [[V.tree(T, { hl: (id) => (id === at ? h.c || 'cur' : done.has(id) ? 'ok' : st.includes(id) ? 'vis' : ''), dx: 48, b: T ? {} : { ext: [-30, -20, 60, 40] } }), V.calls(st.map((id) => `inorder(${find2(id).v})`), { w: 96, cap: Math.max(2, depthOf(T)), h: 26 })], V.chips(res.map((x, i) => ({ t: x.v, k: x.id, fk: 'tr:' + x.id })), { id: 'rs', label: '输出', c: 'ok', w: 34, h: 32 })]);
        const find2 = (id) => { let r; U.walk(T, (n) => { if (n.id === id) r = n; }); return r; };
        R.step(null, '每到一个节点，先走完左边，再记录自己，最后走右边。', { v: {} });
        (function go(n) {
          if (!n) return; st.push(n.id); at = n.id;
          R.step('left', n.l ? `到 ${n.v}，先不记录，**先去左边**。` : `到 ${n.v}，左边是空的。`, { v: { root: n.v } }); go(n.l);
          at = n.id; res.push(n); done.add(n.id); R.step('visit', `左边走完了，**记录 ${n.v}**。`, { k: 'new', c: 'ok', v: { root: n.v } });
          if (n.r) { R.step('right', `再去 ${n.v} 的右边。`, {}); go(n.r); }
          st.pop(); at = st[st.length - 1] || null;
        })(T);
        R.step('ret', T ? `输出：${res.map((x) => x.v).join('、')}。` : '空树，输出也是空的。', { k: 'ok', v: { root: undefined } });
        return res.map((x) => x.v);
      },
    }, {
      name: 'Morris（O(1) 空间）', inputs: [treeIn([4, 2, 6, 1, 3, 5, 7])], gen: () => ({ root: rnd(1, 30) }), ref: ({ root }) => inorder(U.tree(root)),
      code: J`
class Solution {
    public List<Integer> inorderTraversal(TreeNode root) {
        List<Integer> res = new ArrayList<>();
        TreeNode cur = root;                       //@init
        while (cur != null) {
            if (cur.left == null) {                //@none
                res.add(cur.val);                  //@none
                cur = cur.right;                   //@none
                continue;
            }
            TreeNode p = cur.left;                 //@pre
            while (p.right != null && p.right != cur)
                p = p.right;                       //@pre
            if (p.right == null) {                 // 第一次来：搭桥
                p.right = cur;                     //@link
                cur = cur.left;                    //@link
            } else {                               // 第二次来：拆桥
                p.right = null;                    //@cut
                res.add(cur.val);                  //@cut
                cur = cur.right;                   //@cut
            }
        }
        return res;                                //@end
    }
}`,
      run(R, { root }) {
        const T = U.tree(root), res = [], done = new Set(), br = {}; let cur = T;
        R.draw((h) => [V.tree(T, { dx: 58, dy: 68, hl: (id) => (cur && id === cur.id ? 'cur' : h.p === id ? 'cmp' : done.has(id) ? 'ok' : ''), ptr: { cur: cur ? { i: cur.id, up: 1 } : null }, also: Object.entries(br).map(([f, t]) => (pos) => S.link('br' + f, pos[f].x, pos[f].y, pos[t].x, pos[t].y, { arrow: 1, bend: 34, p1: 22, p2: 24, c: (h.br === f ? 'cur ' : 'p ') + 'run' })), ext: [-40, -30, (count(T) - 1) * 58 + 40, (depthOf(T) - 1) * 68 + 66] }), V.chips(res.map((x) => ({ t: x.v, k: x.id, fk: 'tr:' + x.id })), { id: 'rs', label: '输出', c: 'ok', w: 34, h: 32 })]);
        R.step('init', '不用栈，也不用递归。紫色虚线是临时搭的“回来的桥”。', { v: { cur: cur.v } });
        const go = (n) => { const b = br[n.id]; if (b) { let r; U.walk(T, (x) => { if (x.id === b) r = x; }); return r; } return n.r; };
        while (cur) {
          if (!cur.l) { const c = cur; res.push(c); done.add(c.id); const nx = go(c); R.step('none', `${c.v} 没有左孩子，直接记录。${br[c.id] ? `然后**沿着桥回到 ${nx.v}**。` : nx ? '然后去右边。' : ''}`, { k: 'new', br: c.id }); cur = nx; if (cur) R.step(null, `来到 ${cur.v}。`, { v: { cur: cur.v } }); continue; }
          let p = cur.l; while (p.r && br[p.id] !== cur.id) p = p.r;
          if (br[p.id] !== cur.id) { R.step('pre', `${cur.v} 有左孩子。左子树里最右边的是 ${p.v}，它的右指针空着。`, { k: 'cmp', p: p.id, v: { p: p.v } }); br[p.id] = cur.id; R.step('link', `**搭桥**：${p.v} 指向 ${cur.v}，走完左边就能回来。`, { k: 'swap', p: p.id, br: p.id }); cur = cur.l; R.step('link', `去左边，来到 ${cur.v}。`, { v: { cur: cur.v, p: undefined } }); }
          else { delete br[p.id]; res.push(cur); done.add(cur.id); R.step('pre cut', `第二次来到 ${cur.v}，说明左边走完了。**拆桥**，记录 ${cur.v}。`, { k: 'new', p: p.id, v: { p: p.v } }); cur = go(cur); if (cur) R.step('cut', `去右边，来到 ${cur.v}。`, { v: { cur: cur.v, p: undefined } }); }
        }
        R.step('end', '桥全部拆掉，树恢复原样，只用了两个指针。', { k: 'ok', v: { cur: undefined, p: undefined } });
        return res.map((x) => x.v);
      },
    }],
  });

  /* 后序返回值的通用画法：返回值以蓝色角标显示在节点右上 */
  const board = (R, T, tags, extra = () => [], o = {}) => { const st = { at: null, done: new Set() }; R.draw((h) => [V.tree(T, { dx: o.dx || 54, dy: o.dy || 68, hl: (id) => (h.hl && h.hl[id]) || (id === st.at ? 'cur' : st.done.has(id) ? 'ok' : st.stk && st.stk.includes(id) ? 'vis' : ''), eh: h.eh, tag: (id) => tags[id], tagc: (id) => (h.tc && h.tc[id]) || '' }), ...extra(h)]); st.stk = []; return st; };

  AF.add({
    id: 'lc104', no: 104, title: '二叉树的最大深度', short: '最大深度', slug: 'maximum-depth-of-binary-tree', diff: 'easy', cat: 'lc-tree', tags: ['二叉树', '递归'],
    brief: '从根到最远的叶子，一共经过多少个节点。',
    key: '树的深度 = ==max(左边深度, 右边深度) + 1==。',
    idea: `
      问一个节点“你有多深”，它只需要问左右孩子，取较大的，再加上自己这一层。

      空节点的深度是 0，这是递归的出口。

      信息从叶子一层层往上传，这就是**后序遍历**：先处理孩子，再处理自己。

      > 树的题多半是两种模式：**往下传**信息（前序，参数里带着），或者**往上交**结果（后序，靠返回值）。这题是最简单的“往上交”。
    `,
    cx: [['递归', 'O(n)', 'O(h)', 'h 是树高'], ['层序遍历', 'O(n)', 'O(宽度)', '数有几层']],
    traps: ['最小深度（LC 111）不能照抄：只有一个孩子时，不能取空的那边，要走有孩子的那边。'],
    qa: [['递归的空间复杂度是多少？', '等于递归深度，也就是树高。平衡时 O(log n)，退化成链时 O(n)。'], ['怎么用一次递归同时判断树是否平衡？', '返回高度，如果左右差超过 1 就返回 -1 表示不平衡，上层见到 -1 直接往上传（LC 110）。']],
    rel: ['lc543', 'lc102', 'recursion'],
    demos: [{
      name: '往上交深度', inputs: [treeIn([3, 9, 20, null, null, 15, 7, null, 8], { min: 0 })], gen: () => ({ root: rnd(1, 30) }), ref: ({ root }) => depthOf(U.tree(root)),
      code: J`
class Solution {
    public int maxDepth(TreeNode root) {
        if (root == null) return 0;
        int left = maxDepth(root.left);         //@left
        int right = maxDepth(root.right);       //@right
        return Math.max(left, right) + 1;       //@ret
    }
}`,
      run(R, { root }) {
        const T = U.tree(root), tags = {}; if (!T) { R.draw(() => [V.text('（空树）')]); R.step(null, '空树的深度是 0。', { k: 'ok' }); return 0; }
        const st = board(R, T, tags);
        R.step(null, '每个节点都问孩子：你有多深？', { v: {} });
        const go = (n) => {
          if (!n) return 0; st.at = n.id; st.stk.push(n.id);
          R.step('left', n.l || n.r ? `到 ${n.v}，先问${n.l ? '左' : '右'}孩子。` : `${n.v} 是叶子，两边都是空的，深度都是 0。`, { v: { root: n.v, left: undefined, right: undefined } });
          const a = go(n.l); if (n.l && n.r) { st.at = n.id; R.step('right', `左边深度是 ${a}，再问右孩子。`, { v: { root: n.v, left: a, right: undefined } }); } const b = go(n.r);
          st.at = n.id; st.stk.pop(); const d = Math.max(a, b) + 1; tags[n.id] = d; st.done.add(n.id);
          R.step('ret', `${n.v}：max(${a}, ${b}) + 1 = **${d}**，往上交。`, { k: 'new', v: { root: n.v, left: a, right: b } }); return d;
        };
        const r = go(T); st.at = null; R.step(null, `根节点交上来的就是答案 **${r}**。`, { k: 'ok', v: { root: undefined, left: undefined, right: undefined } });
        return r;
      },
    }],
  });

  AF.add({
    id: 'lc226', no: 226, title: '翻转二叉树', slug: 'invert-binary-tree', diff: 'easy', cat: 'lc-tree', tags: ['二叉树', '递归'],
    brief: '把二叉树左右镜像翻转。',
    key: '==每个节点都交换左右孩子==，整棵树就翻过来了。',
    idea: `
      镜子里的树，每一层的左右都是反的。所以只要在**每个节点**上做同一件事：交换左右孩子。

      前序（先交换再往下）和后序（先处理孩子再交换）都可以。动画用的是前序，可以看到大块的子树先整体换位，然后内部再继续换。
    `,
    cx: [['递归', 'O(n)', 'O(h)']],
    traps: ['用中序写会出错：交换之后，原来的右子树到了左边，再递归“右边”会重复处理同一边。'],
    qa: [['前序、后序都行，为什么中序不行？', '中序是“左 → 交换 → 右”。交换后右边其实是刚处理过的那棵，又被翻回去，而另一棵没有处理。'], ['不用递归怎么写？', '用队列层序遍历，每取出一个节点就交换它的左右孩子。']],
    rel: ['lc101', 'traversal'],
    demos: [{
      name: '逐个交换', inputs: [treeIn([4, 2, 7, 1, 3, 6, 9], { min: 0 })], gen: () => ({ root: rnd(1, 30) }), ref: ({ root }) => { const f = (n) => (n ? { v: n.v, l: f(n.r), r: f(n.l) } : null); return U.toLevel(f(U.tree(root))); },
      code: J`
class Solution {
    public TreeNode invertTree(TreeNode root) {
        if (root == null) return null;        //@null
        TreeNode t = root.left;               //@swap
        root.left = root.right;               //@swap
        root.right = t;                       //@swap
        invertTree(root.left);
        invertTree(root.right);
        return root;                          //@ret
    }
}`,
      run(R, { root }) {
        const T = U.tree(root), done = new Set(); let at = null; if (!T) { R.draw(() => [V.text('（空树）')]); R.step('null', '空树，直接返回。', { k: 'ok' }); return []; }
        R.draw((h) => [V.tree(T, { dx: 54, dy: 70, hl: (id) => (id === at ? 'cur' : (h.hl && h.hl[id]) || (done.has(id) ? 'ok' : '')), eh: h.eh })]);
        R.step(null, '目标：把整棵树照镜子一样翻过来。', { v: {} });
        (function go(n) {
          if (!n) return; at = n.id; const hl = {}, eh = {}; if (n.l) { hl[n.l.id] = 'vis'; eh[n.l.id] = 'vis'; } if (n.r) { hl[n.r.id] = 'p'; eh[n.r.id] = 'p'; }
          if (n.l || n.r) { R.step(null, `到 ${n.v}，准备交换它的左右孩子。`, { hl, eh, v: { root: n.v } }); [n.l, n.r] = [n.r, n.l]; done.add(n.id); R.step('swap', `交换：左右两棵子树**整个换位**。`, { k: 'swap', hl, eh }); }
          else { done.add(n.id); R.step('null', `${n.v} 是叶子，没有孩子可换。`, { v: { root: n.v } }); }
          go(n.l); go(n.r);
        })(T); at = null;
        R.step('ret', '每个节点都换过一次，整棵树翻转完成。', { k: 'ok', v: { root: undefined } });
        return U.toLevel(T);
      },
    }],
  });

  AF.add({
    id: 'lc101', no: 101, title: '对称二叉树', slug: 'symmetric-tree', diff: 'easy', cat: 'lc-tree', tags: ['二叉树', '递归'],
    brief: '判断一棵二叉树是不是左右对称的。',
    key: '两个指针==照镜子==：一个往左走，另一个就往右走。外侧和外侧比，内侧和内侧比。',
    idea: `
      对称是两棵子树之间的关系，所以递归函数要带**两个**参数：\`check(a, b)\` 判断 a 和 b 是不是互为镜像。

      互为镜像要满足：

      1. 两个都是空，对称。
      2. 只有一个是空，不对称。
      3. 值相等，并且 \`a.left\` 和 \`b.right\` 互为镜像（外侧），\`a.right\` 和 \`b.left\` 互为镜像（内侧）。
    `,
    cx: [['递归', 'O(n)', 'O(h)'], ['队列', 'O(n)', 'O(n)', '每次放一对进去']],
    traps: ['不能只比较中序遍历的结果是不是回文，结构不同也可能得到回文序列。', '要比较的是 left 和 right 交叉，不是 left 和 left。'],
    qa: [['为什么递归函数需要两个参数？', '对称比较的是位置成镜像的两个节点，它们分属左右两棵子树，单个节点没法判断。'], ['它和“两棵树是否相同”（LC 100）差在哪？', '只差一处：相同是 left 比 left，对称是 left 比 right。']],
    rel: ['lc226', 'lc104'],
    demos: [{
      name: '照镜子', inputs: [treeIn([1, 2, 2, 3, 4, 4, 3], { dep: 4, cnt: 15 })], gen: () => { if (Math.random() < 0.6) { const half = U.uniq(3, 1, 9), k = U.rnd(0, 2); const L = [half[0], k !== 1 ? half[1] : null, k !== 0 ? half[2] : null]; return { root: [U.rnd(1, 9), L[0], L[0], L[1], L[2], L[2], L[1]] }; } return { root: rnd(1, 3, 7) }; }, presets: [['结构不对称', { root: [1, 2, 2, null, 3, null, 3] }], ['值不一样', { root: [1, 2, 2, 3, 4, 5, 3] }]],
      ref: ({ root }) => { const T = U.tree(root), f = (a, b) => (!a && !b) || (!!a && !!b && a.v === b.v && f(a.l, b.r) && f(a.r, b.l)); return f(T.l, T.r); },
      code: J`
class Solution {
    public boolean isSymmetric(TreeNode root) {
        return check(root.left, root.right);         //@root
    }

    private boolean check(TreeNode a, TreeNode b) {
        if (a == null && b == null) return true;     //@both
        if (a == null || b == null) return false;    //@one
        return a.val == b.val                        //@cmp
            && check(a.left, b.right)   // 外侧
            && check(a.right, b.left);  // 内侧
    }
}`,
      run(R, { root }) {
        const T = U.tree(root), D = depthOf(T) - 1, ok = new Set();
        R.draw((h) => { const b = V.tree(T, { slot: D, dx: D > 2 ? 44 : 66, dy: 72, nulls: 'all', nh: h.nh, hl: (id) => (h.hl && h.hl[id]) || (ok.has(id) ? 'ok' : ''), eh: h.eh }); const w = (1 << D) * (D > 2 ? 44 : 66); b.shapes.push(S.link('mir', w / 2, 26, w / 2, D * 72 + 40, { c: 'guide', z: 0 })); return [b]; });
        const nm = (n) => (n ? n.v : 'null');
        R.step('root', '从根的左右孩子开始，两个指针像照镜子一样移动。', { v: {} });
        const go = (a, b, ka, kb, side) => {
          const hl = {}, nh = {}; if (a) hl[a.id] = 'vis'; else nh[ka] = 'cur'; if (b) hl[b.id] = 'p'; else nh[kb] = 'cur'; const v = { a: nm(a), b: nm(b) };
          if (!a && !b) { R.step('both', `${side}：两边都是空的，对称。`, { nh, v }); return true; }
          if (!a || !b) { R.step('one', `${side}：一边有 ${nm(a || b)}，另一边是空的，**不对称**。`, { k: 'bad', hl, nh, v }); return false; }
          if (a.v !== b.v) { R.step('cmp', `${side}：${a.v} 和 ${b.v} **不相等**，不对称。`, { k: 'bad', hl, v }); return false; }
          R.step('cmp', `${side}：都是 ${a.v}，相等。接着比它们的外侧和内侧。`, { k: 'cmp', hl, v });
          const r = go(a.l, b.r, a.id + 'l', b.id + 'r', '外侧') && go(a.r, b.l, a.id + 'r', b.id + 'l', '内侧'); if (r) { ok.add(a.id); ok.add(b.id); } return r;
        };
        const r = go(T.l, T.r, T.id + 'l', T.id + 'r', '第一对'); if (r) ok.add(T.id);
        R.step(null, r ? '每一对都对得上，这棵树是**对称**的。' : '有一对对不上，直接返回 false。', { k: r ? 'ok' : 'bad', v: { a: undefined, b: undefined } });
        return r;
      },
    }],
  });

  AF.add({
    id: 'lc543', no: 543, title: '二叉树的直径', slug: 'diameter-of-binary-tree', diff: 'easy', cat: 'lc-tree', tags: ['二叉树', '后序遍历'],
    brief: '树里任意两个节点之间最长的路有多长（数边）。这条路不一定经过根。',
    key: '最长路一定在某个节点==拐弯==，长度 = 左深度 + 右深度。求深度的时候顺手更新最大值。',
    idea: `
      任何一条路径都有一个**最高点**，路从左边上来，在这里拐弯，再从右边下去。

      以某个节点为最高点，最长的路 = 左子树深度 + 右子树深度。对每个节点算一遍，取最大。

      求深度本来就要后序遍历整棵树，所以在算深度时，**顺手**用 \`left + right\` 更新答案就行。

      > 注意函数的**返回值**和**答案**是两回事：返回给上层的是深度（只能选一边往上走），更新答案用的是两边之和。LC 124 最大路径和是同一个套路。
    `,
    cx: [['后序遍历', 'O(n)', 'O(h)']],
    traps: ['不要以为一定经过根节点。', '直径数的是边，深度数的是节点。左深度 + 右深度正好是边数，不用再加 1。'],
    qa: [['为什么返回值是 max(left, right) + 1，而不是 left + right？', '往上交的是一条能继续延伸的路，只能选一边。两边都要就拐弯了，不能再往上走。'], ['哪些题也是“返回一个、更新另一个”？', '最大路径和（LC 124）、最长同值路径（LC 687）、打家劫舍 III（LC 337）的思路都类似。']],
    rel: ['lc124', 'lc104'],
    demos: [{
      name: '在哪里拐弯', inputs: [treeIn([1, 2, 3, 4, 5, null, null, 6, null, null, 7])], gen: () => ({ root: rnd(1, 30, 9) }), ref: ({ root }) => { let b = 0; const f = (n) => { if (!n) return 0; const l = f(n.l), r = f(n.r); b = Math.max(b, l + r); return Math.max(l, r) + 1; }; f(U.tree(root)); return b; },
      code: J`
class Solution {
    private int best = 0;

    public int diameterOfBinaryTree(TreeNode root) {
        depth(root);
        return best;                              //@end
    }

    private int depth(TreeNode node) {
        if (node == null) return 0;
        int left = depth(node.left);              //@ask
        int right = depth(node.right);            //@ask
        best = Math.max(best, left + right);      //@best
        return Math.max(left, right) + 1;         //@ret
    }
}`,
      run(R, { root }) {
        const T = U.tree(root), tags = {}; let best = 0, bp = null; const st = board(R, T, tags, () => [V.chips([{ k: 'b', t: 'best = ' + best, c: best ? 'ok' : '' }], { id: 'b' })]);
        const down = (n) => { const o = []; for (; n; n = depthOf(n.l) >= depthOf(n.r) ? n.l : n.r) o.push(n.id); return o; };
        R.step(null, '后序遍历：先知道左右两边多深，再看在自己这里拐弯能有多长。', { v: { best } });
        const go = (n) => {
          if (!n) return 0; st.at = n.id; st.stk.push(n.id); if (n.l || n.r) R.step('ask', `到 ${n.v}，先问孩子的深度。`, { v: { node: n.v, left: undefined, right: undefined } });
          const a = go(n.l), b = go(n.r); st.at = n.id; st.stk.pop(); const pa = down(n.l), pb = down(n.r), up = a + b > best, ids = [...pa, n.id, ...pb];
          if (up) { best = a + b; bp = ids; }
          R.step('best', `在 ${n.v} 拐弯：左 ${a} + 右 ${b} = **${a + b}**${up ? '，目前最长' : `，不超过 ${best}`}。`, { k: up ? 'key' : 'cmp', hl: { ...Object.fromEntries(pa.map((x) => [x, 'cmp'])), ...Object.fromEntries(pb.map((x) => [x, 'p'])), [n.id]: 'cur' }, eh: Object.fromEntries(ids.filter((x) => x !== n.id).map((x) => [x, 'cur'])), v: { node: n.v, left: a, right: b, best } });
          tags[n.id] = Math.max(a, b) + 1; st.done.add(n.id); R.step('ret', `往上交深度：max(${a}, ${b}) + 1 = ${tags[n.id]}。`, {}); return tags[n.id];
        };
        go(T); st.at = null; R.step('end', `最长的路有 **${best}** 条边。`, { k: 'ok', hl: Object.fromEntries((bp || []).map((x) => [x, 'cur'])), eh: Object.fromEntries((bp || []).map((x) => [x, 'cur'])), v: { node: undefined, left: undefined, right: undefined } });
        return best;
      },
    }],
  });

  AF.add({
    id: 'lc102', no: 102, title: '二叉树的层序遍历', short: '层序遍历', slug: 'binary-tree-level-order-traversal', diff: 'mid', cat: 'lc-tree', tags: ['二叉树', 'BFS', '队列'],
    brief: '从上到下、从左到右，一层一层地输出节点，每一层单独放在一个列表里。',
    key: '用队列做 BFS，==每一层开始前先记下队列里有几个==，处理完这几个就是一层。',
    idea: `
      普通的 BFS 只能得到一长串节点，不知道哪里换层。

      诀窍：每一层开始时，队列里装的**正好是这一层的全部节点**。先用 \`size\` 记下来，然后只取 size 个，途中加进来的都是下一层的，留到下一轮。

      > 这个“先记 size”的写法，是所有按层处理的题的模板：右视图、之字形、每层平均值、最小深度、腐烂的橘子。
    `,
    cx: [['BFS', 'O(n)', 'O(n)', '最宽的一层最多 n/2 个']],
    traps: ['`size` 要在循环外先取出来。循环里直接用 `q.size()`，队列在变，会乱。', '根是 null 时要先判断，`ArrayDeque` 不能放 null。'],
    qa: [['怎么输出之字形顺序？', '用一个布尔变量记录方向，隔一层就把这一层的列表反转，或者从头部插入（LC 103）。'], ['用 DFS 能做层序遍历吗？', '能。递归时带上深度 d，把节点加到 `res.get(d)` 里，第一次到达某个深度就新建一个列表。']],
    rel: ['bfs', 'lc104', 'lc994'],
    demos: [{
      name: '一层一层来', inputs: [treeIn([3, 9, 20, 5, null, 15, 7], { min: 0 })], gen: () => ({ root: rnd(1, 30) }), presets: [['空树', { root: [] }]], ref: ({ root }) => { const o = []; const f = (n, d) => { if (!n) return; (o[d] = o[d] || []).push(n.v); f(n.l, d + 1); f(n.r, d + 1); }; f(U.tree(root), 0); return o; },
      code: J`
class Solution {
    public List<List<Integer>> levelOrder(TreeNode root) {
        List<List<Integer>> res = new ArrayList<>();
        if (root == null) return res;                 //@null
        Queue<TreeNode> q = new ArrayDeque<>();
        q.offer(root);                                //@init
        while (!q.isEmpty()) {
            int size = q.size();       // 这一层有几个  //@size
            List<Integer> level = new ArrayList<>();
            for (int i = 0; i < size; i++) {
                TreeNode n = q.poll();                //@poll
                level.add(n.val);                     //@poll
                if (n.left != null) q.offer(n.left);  //@push
                if (n.right != null) q.offer(n.right); //@push
            }
            res.add(level);                           //@add
        }
        return res;                                   //@end
    }
}`,
      run(R, { root }) {
        const T = U.tree(root), res = [], done = new Set(), C = ['ok', 'vis', 'p', 'o', 'cmp'], dep = {}; let q = [], lv = [], at = null, d = 0, size = null;
        if (!T) { R.draw(() => [V.text('（空树）')]); R.step('null', '空树，返回空列表。', { k: 'ok' }); return []; } U.walk(T, (n, k) => (dep[n.id] = k));
        const wide = Math.max(3, ...U.range(depthOf(T), (k) => Object.values(dep).filter((x) => x === k).length));
        R.draw((h) => [V.tree(T, { dx: 52, dy: 62, hl: (id) => (id === at ? 'cur' : done.has(id) ? C[dep[id] % 5] : q.some((n) => n.id === id) ? 'soft' : '') }), V.queue(q.map((n, i) => ({ k: n.id, t: n.v, c: C[dep[n.id] % 5], fk: 'tr:' + n.id })), { label: '队列', cap: wide + 1 }), V.chips([...res, ...(lv.length ? [lv] : [])].map((l, i) => ({ t: '[' + l.join(', ') + ']', k: i, c: C[i % 5] })), { id: 'rs', label: '结果', round: 8, h: 32, fs: 14 })]);
        q = [T]; R.step('init', '根节点入队。', { v: {} });
        while (q.length) {
          size = q.length; lv = []; R.step('size', `现在队列里有 ${size} 个，**它们就是第 ${d + 1} 层的全部**。这一轮只取 ${size} 个。`, { k: 'key', v: { size, i: undefined } });
          for (let i = 0; i < size; i++) { const n = q.shift(); at = n.id; done.add(n.id); lv.push(n.v); const ch = [n.l, n.r].filter(Boolean); R.step('poll', `取出 ${n.v}，加进这一层。`, { v: { i } }); if (ch.length) { q.push(...ch); R.step('push', `它的孩子 ${ch.map((c) => c.v).join('、')} 排到队尾，留给下一层。`, { k: 'new' }); } }
          at = null; res.push(lv); lv = []; d++; R.step('add', `第 ${d} 层处理完：[${res[res.length - 1].join(', ')}]。`, { v: { size: undefined, i: undefined } });
        }
        R.step('end', `一共 ${d} 层。`, { k: 'ok' });
        return res;
      },
    }],
  });

  AF.add({
    id: 'lc98', no: 98, title: '验证二叉搜索树', slug: 'validate-binary-search-tree', diff: 'mid', cat: 'lc-tree', tags: ['二叉搜索树', '递归'],
    brief: '判断一棵二叉树是不是合法的二叉搜索树：左子树所有节点都比根小，右子树所有节点都比根大。',
    key: '==给每个节点一个允许的范围==。往左走，上限变成父节点；往右走，下限变成父节点。',
    idea: `
      常见的错误是只比较父子：左孩子比我小、右孩子比我大就行了？不够。右子树里很深的一个节点，也必须比根大。

      所以要把**祖先的限制一路带下去**：

      - 根的范围是 (-∞, +∞)。
      - 去左孩子：上限改成当前值。
      - 去右孩子：下限改成当前值。
      - 任何节点超出自己的范围，就不合法。

      > 另一个做法：中序遍历应该严格递增，只要记住前一个值比较就行。
    `,
    cx: [['带范围递归', 'O(n)', 'O(h)'], ['中序遍历', 'O(n)', 'O(h)']],
    traps: ['只比较父子节点是错的，默认例子就是反例。', '边界要用 `long`，节点值可能正好是 `Integer.MIN_VALUE` 或 `MAX_VALUE`。', '相等也不合法，要用严格的大于小于。'],
    qa: [['只检查 left.val < node.val < right.val 错在哪？', '没有检查更远的祖先。例如根是 5，右孩子 7，7 的左孩子是 4：4 < 7 满足，但 4 在根的右边却比 5 小。'], ['中序遍历的写法要注意什么？', '用一个变量记住前一个访问的值，初值用 `Long.MIN_VALUE` 或 null；当前值小于等于前一个就返回 false。']],
    rel: ['bst', 'lc230', 'lc94'],
    demos: [{
      name: '带着范围往下走', inputs: [treeIn([5, 2, 8, 1, 3, 4, 9], { cnt: 11 })], gen: () => { const t = bstArr(7); if (Math.random() < 0.5) return { root: t }; const i = U.pick(t.map((x, k) => (x != null && k ? k : -1)).filter((k) => k > 0)); t[i] = U.rnd(1, 40); return { root: t }; }, presets: [['合法的', { root: [5, 2, 8, 1, 3, 7, 9] }]], ref: ({ root }) => U.isBst(U.tree(root)),
      code: J`
class Solution {
    public boolean isValidBST(TreeNode root) {
        return check(root, Long.MIN_VALUE, Long.MAX_VALUE);  //@root
    }

    private boolean check(TreeNode n, long lo, long hi) {
        if (n == null) return true;
        if (n.val <= lo || n.val >= hi) return false;        //@cmp
        return check(n.left, lo, n.val)                      //@left
            && check(n.right, n.val, hi);                    //@right
    }
}`,
      run(R, { root }) {
        const T = U.tree(root), rg = {}, ok = new Set(); let at = null; const f = (x) => (x === -Infinity ? '-∞' : x === Infinity ? '+∞' : x);
        R.draw((h) => [V.tree(T, { dx: 66, dy: 78, hl: (id) => (id === at ? h.c || 'cur' : (h.hl && h.hl[id]) || (ok.has(id) ? 'ok' : '')), eh: h.eh, note: (id) => rg[id] })]);
        R.step('root', '每个节点旁边标的是它允许的范围，根没有限制。', { v: {} });
        const go = (n, lo, hi, pa) => {
          if (!n) return true; at = n.id; rg[n.id] = `(${f(lo)}, ${f(hi)})`; const good = n.v > lo && n.v < hi, v = { n: n.v, lo: f(lo), hi: f(hi) };
          if (!good) { const bad = n.v <= lo ? find(T, lo) : find(T, hi); R.step('cmp', `${n.v} 应该在 (${f(lo)}, ${f(hi)}) 之间，**超出范围**。和祖先 ${bad.v} 冲突了。`, { k: 'bad', c: 'bad', hl: { [bad.id]: 'cmp' }, v }); return false; }
          R.step('cmp', `${n.v} 在 (${f(lo)}, ${f(hi)}) 之间，合格。`, { k: 'cmp', v }); ok.add(n.id);
          if (n.l) { R.step('left', `去左边：**上限变成 ${n.v}**。`, { eh: { [n.l.id]: 'cur' } }); if (!go(n.l, lo, n.v)) return false; }
          if (n.r) { at = n.id; R.step('right', `去 ${n.v} 的右边：**下限变成 ${n.v}**。`, { eh: { [n.r.id]: 'cur' }, v: { n: n.v, lo: f(lo), hi: f(hi) } }); if (!go(n.r, n.v, hi)) return false; }
          return true;
        };
        const r = go(T, -Infinity, Infinity); if (r) at = null;
        R.step(null, r ? '所有节点都在自己的范围里，是合法的二叉搜索树。' : '有节点越界，不是二叉搜索树，返回 false。', { k: r ? 'ok' : 'bad', c: 'bad', v: { n: undefined, lo: undefined, hi: undefined } });
        return r;
      },
    }],
  });

  AF.add({
    id: 'lc230', no: 230, title: '二叉搜索树中第 K 小的元素', short: 'BST 第 K 小', slug: 'kth-smallest-element-in-a-bst', diff: 'mid', cat: 'lc-tree', tags: ['二叉搜索树', '中序遍历'],
    brief: '在二叉搜索树里找第 k 小的值，k 从 1 开始。',
    key: 'BST 的==中序遍历就是从小到大==，数到第 k 个就停。',
    idea: `
      二叉搜索树按“左、根、右”走一遍，得到的就是升序。所以第 k 小就是中序遍历的第 k 个。

      用显式栈写有个好处：找到之后可以**立刻返回**，不用走完整棵树。

      1. 一路往左，沿途压栈。最左边的就是最小的。
      2. 弹出一个，k 减 1，减到 0 就是答案。
      3. 否则去它的右子树，重复。
    `,
    cx: [['中序遍历（栈）', 'O(h + k)', 'O(h)', '不需要走完']],
    traps: ['k 从 1 开始数。', '弹出之后别忘了转向右子树。'],
    qa: [['如果树经常插入删除，又要频繁查第 k 小，怎么优化？', '每个节点多存一个“子树有几个节点”。查找时比较 k 和左子树大小，决定往哪走，O(h)。'], ['第 k 大怎么办？', '反过来中序：右、根、左，数到第 k 个。']],
    rel: ['bst', 'lc94', 'lc98'],
    demos: [{
      name: '数到第 k 个', inputs: [treeIn([5, 3, 7, 2, 4, 6, 8, 1], { extra: (t) => (U.isBst(t) ? '' : '要是一棵合法的二叉搜索树') }), { key: 'k', type: 'int', def: 4, min: 1, max: 12 }], check: (v) => (v.k > v.root.filter((x) => x != null).length ? 'k 超过了节点个数' : ''), gen: () => { const root = bstArr(8); return { root, k: U.rnd(1, 8) }; }, ref: ({ root, k }) => root.filter((x) => x != null).sort((a, b) => a - b)[k - 1],
      code: J`
class Solution {
    public int kthSmallest(TreeNode root, int k) {
        Deque<TreeNode> st = new ArrayDeque<>();
        TreeNode cur = root;                     //@init
        while (true) {
            while (cur != null) {                //@left
                st.push(cur);                    //@left
                cur = cur.left;                  //@left
            }
            cur = st.pop();                      //@pop
            if (--k == 0) return cur.val;        //@hit
            cur = cur.right;                     //@right
        }
    }
}`,
      run(R, { root, k }) {
        const T = U.tree(root), st = [], rk = {}; let cur = T, c = 0;
        R.draw((h) => [[V.tree(T, { dx: 50, dy: 64, hl: (id) => (h.at === id ? h.c || 'cur' : rk[id] ? 'ok' : st.some((n) => n.id === id) ? 'vis' : ''), tag: (id) => (rk[id] ? '第' + rk[id] : null) }), V.stack(st.map((n) => ({ k: n.id, t: n.v, c: 'vis', fk: 'tr:' + n.id })), { label: '栈', cap: depthOf(T), w: 52, h: 32 })], V.chips([{ k: 'k', t: `还要数 ${k - c} 个`, c: k - c ? 'cmp' : 'ok' }], { id: 'k' })]);
        R.step('init', `找第 ${k} 小。一路往左，最左边的就是最小的。`, { at: T.id, v: { k } });
        for (;;) {
          while (cur) { st.push(cur); R.step('left', `${cur.v} 压栈，${cur.l ? '继续往左' : '左边没有了'}。`, { at: cur.id, v: { cur: cur.v } }); cur = cur.l; }
          cur = st.pop(); c++; rk[cur.id] = c; const hit = c === k;
          R.step(hit ? 'pop hit' : 'pop', `弹出 ${cur.v}，它是第 ${c} 小的${hit ? '，**就是答案**' : `，还差 ${k - c} 个`}。`, { k: hit ? 'ok' : 'new', at: cur.id, c: hit ? 'ok' : 'cur', v: { cur: cur.v, k: k - c } });
          if (hit) return cur.v;
          if (cur.r) R.step('right', `转向 ${cur.v} 的右子树。`, { at: cur.id }); cur = cur.r;
        }
      },
    }],
  });

  AF.add({
    id: 'lc105', no: 105, title: '从前序与中序遍历序列构造二叉树', short: '前序中序还原树', slug: 'construct-binary-tree-from-preorder-and-inorder-traversal', diff: 'mid', cat: 'lc-tree', tags: ['二叉树', '分治', '哈希表'],
    brief: '已知一棵树的前序和中序遍历结果，把树还原出来。节点的值互不相同。',
    key: '==前序的第一个是根==；在中序里找到它，==左边是左子树，右边是右子树==。递归下去。',
    idea: `
      - 前序是“根、左、右”，所以第一个元素一定是**根**。
      - 中序是“左、根、右”，找到根的位置，它**左边**的都属于左子树，**右边**的都属于右子树。

      有了左右子树各包含哪些数，就能递归地继续还原。

      每次都在中序里线性查找根的位置，会退化成 O(n²)。提前用哈希表记下每个值在中序里的下标，查找变成 O(1)。

      代码里用一个全局下标 \`p\` 依次取前序的元素当根。因为前序是“根、左、右”，所以必须**先建左子树再建右子树**。

      > 动画里，树的每个节点正好在中序数组对应元素的正上方：中序数组就是把树“压扁”的样子。
    `,
    cx: [['哈希表 + 递归', 'O(n)', 'O(n)']],
    traps: ['一定要先递归左子树。顺序反了，`p` 取到的根就错了。', '只有前序和后序，没有中序，不能唯一确定一棵树。'],
    qa: [['为什么前序 + 后序不能唯一确定二叉树？', '当一个节点只有一个孩子时，前序和后序都看不出这个孩子是左还是右。'], ['中序 + 后序怎么做？', '后序的最后一个是根，从后往前取，先建右子树再建左子树（LC 106）。']],
    rel: ['traversal', 'lc94'],
    demos: [{
      name: '找根，分左右', inputs: [{ key: 'preorder', type: 'ints', label: '前序', def: [3, 9, 4, 20, 15, 7], min: 1, max: 9, lo: -99, hi: 99, uniq: true }, { key: 'inorder', type: 'ints', label: '中序', def: [4, 9, 3, 15, 20, 7], min: 1, max: 9, lo: -99, hi: 99, uniq: true }],
      check: ({ preorder: p, inorder: q }) => { if (p.length !== q.length || p.some((x) => !q.includes(x))) return '两个序列要包含同样的数'; let k = 0, ok = true; (function f(l, r) { if (l > r) return; const m = q.indexOf(p[k++]); if (m < l || m > r) { ok = false; return; } f(l, m - 1); if (ok) f(m + 1, r); })(0, q.length - 1); return ok ? '' : '这两个序列对不上同一棵树'; },
      gen: () => { const T = U.tree(uniqTree(U.rnd(6, 8))), pre = []; (function f(n) { if (!n) return; pre.push(n.v); f(n.l); f(n.r); })(T); return { preorder: pre, inorder: inorder(T) }; },
      ref: ({ preorder: p, inorder: q }) => { const f = (a, b) => { if (!a.length) return null; const m = b.indexOf(a[0]); return { v: a[0], l: f(a.slice(1, m + 1), b.slice(0, m)), r: f(a.slice(m + 1), b.slice(m + 1)) }; }; return U.toLevel(f(p, q)); },
      code: J`
class Solution {
    private int p = 0;                                    // 前序里轮到谁当根
    private final Map<Integer, Integer> at = new HashMap<>(); // 值 -> 中序下标

    public TreeNode buildTree(int[] preorder, int[] inorder) {
        for (int i = 0; i < inorder.length; i++) at.put(inorder[i], i); //@init
        return build(preorder, 0, inorder.length - 1);
    }

    private TreeNode build(int[] pre, int l, int r) {     // 中序的 [l, r]
        if (l > r) return null;
        TreeNode root = new TreeNode(pre[p++]);           //@root
        int m = at.get(root.val);                         //@find
        root.left = build(pre, l, m - 1);                 //@left
        root.right = build(pre, m + 1, r);                //@right
        return root;                                      //@ret
    }
}`,
      run(R, { preorder: pre, inorder: ino }) {
        const n = pre.length, W = 54; let p = 0, root = null; const mk = {}, done = new Set(), D = (() => { let k = 0, d = 0; (function f(l, r, x) { if (l > r) return; d = Math.max(d, x); const m = ino.indexOf(pre[k++]); f(l, m - 1, x + 1); f(m + 1, r, x + 1); })(0, n - 1, 0); return d; })();
        R.draw((h) => { const t = V.tree(root, { dx: W, dy: 60, xi: (q) => ino.indexOf(q.v), hl: (id) => (h.at === id ? 'cur' : 'ok'), ptr: {} }), a = V.arr(ino, { id: 'in', w: 46, h: 44, gap: 8, label: '中序', hl: (i) => (h.m === i ? 'cur' : mk[ino[i]] ? 'ok' : h.m != null && i >= h.l && i < h.m ? 'vis' : h.m != null && i > h.m && i <= h.r ? 'p' : ''), win: h.l <= h.r ? { l: h.l, r: h.r, c: 'line' } : null }), y = D * 60 + 62;
          a.shapes.forEach((s) => { if (s.t === 'link') { s.y1 += y; s.y2 += y; } else s.y += y; });
          return [V.arr(pre, { id: 'pr', w: 46, h: 44, gap: 8, label: '前序', idx: false, sym: 1, hl: (i) => (i === h.pi ? 'cur' : i < p ? 'dim' : ''), ptr: p < n || h.pi != null ? { p: { i: h.pi ?? p } } : {} }), AF.block([...t.shapes, ...a.shapes], { ext: [-23 - 44, -26, (n - 1) * W + 23 + 44, y + 40] })]; });
        R.step('init', '前序的第一个是根。中序里，根的左边是左子树，右边是右子树。', { l: 0, r: n - 1, v: { p } });
        const go = (l, r, side) => {
          if (l > r) return null; const pi = p++, v = pre[pi], q = { id: 'v' + pi, v, l: null, r: null }, m = ino.indexOf(v);
          if (side) side(q); else root = q;
          R.step('root', `前序轮到 **${v}**，它是中序 [${l}, ${r}] 这一段的根。`, { k: 'new', at: q.id, pi, l, r, v: { p, l, r, m: undefined } });
          mk[v] = 1; R.step('find', `在中序里找到 ${v}（下标 ${m}）：左边 ${m - l} 个是左子树，右边 ${r - m} 个是右子树。`, { k: 'cmp', at: q.id, pi, l, r, m, v: { m } });
          if (l <= m - 1) { R.step('left', `先建 ${v} 的左子树，范围 [${l}, ${m - 1}]。`, { at: q.id, l, r: m - 1 }); go(l, m - 1, (c) => (q.l = c)); }
          if (m + 1 <= r) { R.step('right', `再建 ${v} 的右子树，范围 [${m + 1}, ${r}]。`, { at: q.id, l: m + 1, r, v: { l, r, m } }); go(m + 1, r, (c) => (q.r = c)); }
          return q;
        };
        go(0, n - 1, null);
        R.step('ret', '前序用完，树也还原好了。', { k: 'ok', l: 1, r: 0, v: { l: undefined, r: undefined, m: undefined } });
        return U.toLevel(root);
      },
    }],
  });

  AF.add({
    id: 'lc236', no: 236, title: '二叉树的最近公共祖先', short: '最近公共祖先', slug: 'lowest-common-ancestor-of-a-binary-tree', diff: 'mid', cat: 'lc-tree', tags: ['二叉树', '后序遍历'],
    brief: '在二叉树里找两个节点 p 和 q 最近的公共祖先。节点自己也可以是自己的祖先。',
    key: '后序往上汇报：“我这边找到了谁”。==左右两边都有收获的那个节点，就是答案==。',
    idea: `
      每个节点问左右孩子：你那边有没有 p 或 q？

      - 自己就是 p 或 q：直接把自己交上去，不用再往下找。
      - 左右**都**交上来东西：p、q 分在两边，**自己就是最近公共祖先**。
      - 只有一边有：把那一边的结果原样往上交。
      - 两边都没有：交 null。

      为什么找到 p 就可以不往下找？如果 q 在 p 的下面，那 p 就是答案；其他地方不会再找到 q，p 会一路交到根。
    `,
    cx: [['后序递归', 'O(n)', 'O(h)']],
    traps: ['这个写法默认 p、q 都在树里。如果可能不在，找到 p 之后也要继续往下找，并计数。'],
    qa: [['返回值的含义是什么？', '子树里包含 p 或 q 时返回找到的那个；两个都包含时返回最近公共祖先；都没有返回 null。'], ['如果是二叉搜索树，怎么更快？', '从根开始，p、q 都比当前小就往左，都大就往右，否则当前就是答案。O(h) 时间、O(1) 空间（LC 235）。']],
    rel: ['traversal', 'lc543', 'bst'],
    demos: [{
      name: '往上汇报', j: false, inputs: [treeIn([3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], { uniq: 1 }), { key: 'p', type: 'int', def: 6, min: -99, max: 99 }, { key: 'q', type: 'int', def: 4, min: -99, max: 99 }], check: (v) => (v.p === v.q ? 'p 和 q 不能相同' : v.root.includes(v.p) && v.root.includes(v.q) ? '' : 'p 和 q 都要在树里'), gen: () => { const root = uniqTree(9), v = U.shuffle(root.filter((x) => x != null)); return { root, p: v[0], q: v[1] }; }, presets: [['一个是另一个的祖先', { p: 5, q: 4 }], ['在根的两边', { p: 7, q: 8 }]],
      ref: ({ root, p, q }) => { const T = U.tree(root), path = (v) => { let r; (function f(n, a) { if (!n || r) return; if (n.v === v) { r = [...a, v]; return; } f(n.l, [...a, n.v]); f(n.r, [...a, n.v]); })(T, []); return r; }, a = path(p), b = path(q); let x; for (let i = 0; i < a.length && a[i] === b[i]; i++) x = a[i]; return x; },
      code: J`
class Solution {
    public TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {
        if (root == null || root == p || root == q) return root;      //@self
        TreeNode left = lowestCommonAncestor(root.left, p, q);        //@ask
        TreeNode right = lowestCommonAncestor(root.right, p, q);      //@ask
        if (left != null && right != null) return root; // 分在两边   //@both
        return left != null ? left : right;                           //@one
    }
}`,
      run(R, { root, p, q }) {
        const T = U.tree(root), tags = {}, tc = {}; let at = null; const seen = new Set();
        R.draw((h) => [V.tree(T, { dx: 52, dy: 68, hl: (id) => { const n = nodeOf[id]; return id === h.ans ? 'ok hot' : id === at ? 'cur' : n.v === p || n.v === q ? 'o' : seen.has(id) ? 'vis' : ''; }, tag: (id) => tags[id], tagc: (id) => tc[id] || '', eh: h.eh })]);
        const nodeOf = {}; U.walk(T, (n) => (nodeOf[n.id] = n));
        R.step(null, `找 ${p} 和 ${q}（橙色）的最近公共祖先。每个节点把“找到了谁”往上交。`, { v: { p, q } });
        const go = (n) => {
          if (!n) return null; at = n.id; seen.add(n.id);
          if (n.v === p || n.v === q) { tags[n.id] = '↑' + n.v; tc[n.id] = 'ok'; R.step('self', `${n.v} 就是要找的，**直接交上去**，下面不用再看。`, { k: 'new', v: { root: n.v, left: undefined, right: undefined } }); return n; }
          R.step('ask', `到 ${n.v}，它不是，问问左右孩子。`, { v: { root: n.v, left: undefined, right: undefined } });
          const a = go(n.l), b = go(n.r); at = n.id; const r = a && b ? n : a || b, vv = { root: n.v, left: a ? a.v : null, right: b ? b.v : null }, eh = {}; if (a) eh[n.l.id] = 'ok'; if (b) eh[n.r.id] = 'ok';
          tags[n.id] = r ? '↑' + r.v : '↑无'; tc[n.id] = r ? 'ok' : 'cur';
          if (a && b) R.step('both', `左边交来 ${a.v}，右边交来 ${b.v}，两个分在两边，**${n.v} 就是最近公共祖先**。`, { k: 'key', ans: n.id, eh, v: vv });
          else R.step('one', r ? `只有${a ? '左' : '右'}边有结果，把 ${r.v} 继续往上交。` : `两边都没有，交 null。`, { eh, v: vv });
          return r;
        };
        const r = go(T); at = null;
        R.step(null, `根交出来的是 **${r.v}**，这就是答案。`, { k: 'ok', ans: r.id, v: { root: undefined, left: undefined, right: undefined } });
        return r.v;
      },
    }],
  });

  AF.add({
    id: 'lc124', no: 124, title: '二叉树中的最大路径和', short: '最大路径和', slug: 'binary-tree-maximum-path-sum', diff: 'hard', cat: 'lc-tree', tags: ['二叉树', '后序遍历', '动态规划'],
    brief: '在树里找一条路径（不能回头、不必经过根），让节点值的总和最大。节点可能是负数。',
    key: '每个节点往上交“从我出发往下走，最多能拿多少”，==负的就当 0 不要==；同时用==左 + 自己 + 右==更新答案。',
    idea: `
      和“二叉树的直径”是同一个结构：每条路径都有一个最高点，在那里拐弯。

      对每个节点：

      1. 问左孩子：从你往下走，最多能给我多少？是负数就**不要**，记作 0。
      2. 问右孩子，同样处理。
      3. 在自己这里拐弯的最大路径：\`left + node.val + right\`，用它更新答案。
      4. 往上交：\`node.val + max(left, right)\`。只能选一边，因为要给上面继续延伸。
    `,
    cx: [['后序遍历', 'O(n)', 'O(h)']],
    traps: ['答案的初值要用 `Integer.MIN_VALUE`，全是负数时答案是最大的负数。', '往上交的只能是一边，不能是 `left + val + right`。', '负贡献取 0，表示不走那一边。'],
    qa: [['为什么负的贡献要变成 0？', '接上一段负数只会让总和更小，不如不走那边。'], ['返回值和答案有什么区别？', '返回值是“能继续往上延伸的一条直路”，答案是“在某处拐弯的完整路径”。']],
    rel: ['lc543', 'lc53'],
    demos: [{
      name: '负的不要', inputs: [treeIn([-10, 9, 20, null, null, 15, 7, -3])], gen: () => ({ root: rnd(-9, 15) }), presets: [['全是负数', { root: [-3, -1, -2] }]],
      ref: ({ root }) => { const T = U.tree(root), g = {}, ns = []; U.walk(T, (n) => ns.push(n)); ns.forEach((n) => { g[n.id] = g[n.id] || []; [n.l, n.r].forEach((c) => { if (c) { g[n.id].push(c); (g[c.id] = g[c.id] || []).push(n); } }); }); let b = -Infinity; const f = (n, pa, s) => { s += n.v; b = Math.max(b, s); g[n.id].forEach((c) => c !== pa && f(c, n, s)); }; ns.forEach((n) => f(n, null, 0)); return b; },
      code: J`
class Solution {
    private int best = Integer.MIN_VALUE;

    public int maxPathSum(TreeNode root) {
        gain(root);
        return best;                                        //@end
    }

    private int gain(TreeNode node) {
        if (node == null) return 0;
        int left = Math.max(0, gain(node.left));            //@ask
        int right = Math.max(0, gain(node.right));          //@ask
        best = Math.max(best, left + node.val + right);     //@best
        return node.val + Math.max(left, right);            //@ret
    }
}`,
      run(R, { root }) {
        const T = U.tree(root), tags = {}, ch = {}; let best = -Infinity, bp = []; const st = board(R, T, tags, () => [V.chips([{ k: 'b', t: 'best = ' + AF.fmt(best), c: best > -Infinity ? 'ok' : '' }], { id: 'b' })]);
        R.step(null, '蓝色角标是每个节点往上交的数：从它出发往下走，最多能拿多少。', { v: {} });
        const go = (n) => {
          if (!n) return 0; st.at = n.id; st.stk.push(n.id); if (n.l || n.r) R.step('ask', `到 ${n.v}，先问孩子能给多少。`, { v: { node: n.v, left: undefined, right: undefined } });
          const ga = go(n.l), gb = go(n.r), a = Math.max(0, ga), b = Math.max(0, gb); st.at = n.id; st.stk.pop(); const s = a + n.v + b, up = s > best;
          const pa = a && n.l ? ch[n.l.id] : [], pb = b && n.r ? ch[n.r.id] : [], ids = [...pa, n.id, ...pb]; if (up) { best = s; bp = ids; }
          const drop = [n.l && ga < 0 ? `左边是 ${ga}，不要` : '', n.r && gb < 0 ? `右边是 ${gb}，不要` : ''].filter(Boolean).join('；');
          R.step('best', `${drop ? drop + '。' : ''}在 ${n.v} 拐弯：${a} + ${n.v < 0 ? `(${n.v})` : n.v} + ${b} = **${s}**${up ? '，目前最大' : ''}。`, { k: up ? 'key' : 'cmp', hl: Object.fromEntries(ids.map((x) => [x, x === n.id ? 'cur' : 'cmp'])), eh: Object.fromEntries(ids.filter((x) => x !== n.id).map((x) => [x, 'cur'])), v: { node: n.v, left: a, right: b, best } });
          const g = n.v + Math.max(a, b); ch[n.id] = [n.id, ...(a >= b ? pa : pb)]; tags[n.id] = g; st.done.add(n.id); R.step('ret', `往上只能选一边：${n.v} + max(${a}, ${b}) = ${g}。`, {}); return g;
        };
        go(T); st.at = null; R.step('end', `最大的路径和是 **${best}**。`, { k: 'ok', hl: Object.fromEntries(bp.map((x) => [x, 'cur'])), eh: Object.fromEntries(bp.map((x) => [x, 'cur'])), v: { node: undefined, left: undefined, right: undefined } });
        return best;
      },
    }],
  });

  AF.add({
    id: 'lc208', no: 208, title: '实现 Trie（前缀树）', short: '前缀树 Trie', slug: 'implement-trie-prefix-tree', diff: 'mid', cat: 'lc-tree', also: 'tree', tags: ['前缀树', '设计', '字符串'],
    brief: '实现一棵前缀树，支持插入单词、查找单词、判断有没有单词以某个前缀开头。',
    key: '==每条边是一个字母，从根走到某个点就是一个前缀==。相同的前缀共用一条路，单词结尾要做标记。',
    idea: `
      把单词拆成字母，从根开始一个字母走一层。car、card、cat 的前两个字母一样，就共用前两层。

      每个节点有：

      - 26 个孩子的位置，下标就是字母减去 'a'。
      - 一个标记 \`end\`，表示“有单词在这里结束”。

      三个操作都是从根往下走：

      - **插入**：没有路就新建，走到最后打上 end 标记。
      - **查找单词**：中途没路就是没有；走到最后，还要看有没有 end 标记。
      - **查找前缀**：走得到就行，不看标记。

      > 查找时间只和单词长度有关，和存了多少单词无关。适合自动补全、拼写检查、词典匹配。
    `,
    cxh: '操作', cx: [['插入', 'O(L)', 'O(L·26)', 'L 是单词长度'], ['查找、前缀', 'O(L)', 'O(1)']],
    traps: ['`search` 和 `startsWith` 只差最后有没有检查 `end`，别混了。', '字符种类很多时，用 `HashMap<Character, Node>` 代替长度 26 的数组省空间。'],
    qa: [['Trie 和 HashSet 比有什么优势？', '能按前缀查；相同前缀共用空间；查找不需要算哈希，也没有冲突。缺点是每个节点有很多空指针。'], ['为什么要有 end 标记？', '插入 card 后，路径 car 也存在，但 car 不一定是一个单词。标记用来区分“是单词”和“只是前缀”。']],
    rel: ['hashmap', 'lc139', 'lc79'],
    demos: [{
      name: '插入与查找', cls: 'Trie', inputs: [{ key: 'words', type: 'strs', label: '依次插入', def: ['car', 'cat', 'card', 'dog'], min: 1, max: 6, check: (a) => (a.some((w) => !/^[a-z]{1,5}$/.test(w)) ? '每个单词用 1 到 5 个小写字母' : '') }, { key: 'word', type: 'str', label: '查单词', def: 'ca', min: 1, max: 6, re: /^[a-z]+$/, reMsg: '用小写字母' }, { key: 'prefix', type: 'str', label: '查前缀', def: 'ca', min: 1, max: 6, re: /^[a-z]+$/, reMsg: '用小写字母' }], gen: () => { const words = U.shuffle(['to', 'tea', 'ten', 'in', 'inn', 'ted', 'cat', 'car']).slice(0, 4); return { words, word: U.pick([...words, 'te', 'ca', 'inn']), prefix: U.pick(['te', 'ca', 'in', 'to']) }; }, presets: [['走到一半没路了', { word: 'dot', prefix: 'cup' }]],
      j: { ops: (i) => i.words.map((w) => ['insert', w]).concat([['search', i.word], ['startsWith', i.prefix]]) }, ref: ({ words, word, prefix }) => words.map(() => null).concat([words.includes(word), words.some((w) => w.startsWith(prefix))]),
      code: J`
class Trie {
    static class Node {
        Node[] next = new Node[26];
        boolean end;                              // 有单词在这里结束
    }

    private final Node root = new Node();

    public void insert(String word) {
        Node p = root;                            //@start
        for (char c : word.toCharArray()) {
            if (p.next[c - 'a'] == null)
                p.next[c - 'a'] = new Node();     //@new
            p = p.next[c - 'a'];                  //@go
        }
        p.end = true;                             //@mark
    }

    public boolean search(String word) {
        Node p = walk(word);
        return p != null && p.end;                //@search
    }

    public boolean startsWith(String prefix) {
        return walk(prefix) != null;              //@prefix
    }

    private Node walk(String s) {
        Node p = root;                            //@wstart
        for (char c : s.toCharArray()) {
            p = p.next[c - 'a'];                  //@walk
            if (p == null) return null;           //@none
        }
        return p;
    }
}`,
      run(R, { words, word, prefix }) {
        const mk = (id, v) => ({ id, v, kids: [], end: false }), full = mk('r', '根'); const put = (T, w, f) => { let p = T, id = 'r'; for (const c of w) { id += c; let k = p.kids.find((x) => x.v === c); if (!k) { k = mk(id, c); p.kids.push(k); p.kids.sort((a, b) => (a.v < b.v ? -1 : 1)); } p = k; if (f) f(k); } return p; };
        words.forEach((w) => put(full, w)); const vis = new Set(['r']), end = new Set(), path = []; let ttl = '', ti = 0;
        R.draw((h) => [[V.arr([...ttl], { id: 'w', w: 36, h: 36, gap: 5, idx: false, hl: (i) => (i < ti ? 'ok' : i === ti && h.miss ? 'cur' : ''), b: { ext: [-20, -20, 6 * 41, 20] } }), V.chips([{ k: 'a', t: '绿色：有单词在这里结束', c: 'ok' }], { id: 'lg', fs: 13, h: 28 })], V.ntree(full, { visible: vis, r: 20, dx: 66, dy: 58, hl: (id) => (h.at === id ? h.c || 'cur' : path.includes(id) ? 'vis' : end.has(id) ? 'ok' : ''), fmt: (n) => n.v })]);
        const res = [];
        R.step(null, '一开始只有一个空的根节点。', { v: {} });
        for (const w of words) {
          ttl = w; ti = 0; path.length = 0; path.push('r'); R.step('start', `插入 **${w}**，从根出发。`, { at: 'r', v: { word: w } }); let id = 'r';
          for (const c of w) { id += c; ti++; const isNew = !vis.has(id); vis.add(id); path.push(id); R.step(isNew ? 'new go' : 'go', isNew ? `没有通往 ${c} 的路，**新建**一个节点。` : `已经有 ${c} 了，**共用**，直接走过去。`, { k: isNew ? 'new' : 'step', at: id, v: { c } }); }
          end.add(id); R.step('mark', `单词走完，在这里打上**结束标记**。`, { k: 'key', at: id, c: 'ok', v: { c: undefined } }); res.push(null);
        }
        const walk = (s, what) => { ttl = s; ti = 0; path.length = 0; path.push('r'); R.step('wstart', `${what} **${s}**，从根出发。`, { at: 'r', v: { word: s } }); let id = 'r'; for (const c of s) { if (!vis.has(id + c)) { R.step('none', `没有通往 ${c} 的路，返回 false。`, { k: 'bad', at: id, miss: 1 }); return null; } id += c; ti++; path.push(id); R.step('walk', `走到 ${c}。`, { at: id }); } return id; };
        const a = walk(word, '查找单词'), ra = !!a && end.has(a); if (a) R.step('search', ra ? `走到了，而且有结束标记，**${word} 是一个单词**。` : `走到了，但这里**没有结束标记**，${word} 只是前缀，不是单词，返回 false。`, { k: ra ? 'key' : 'bad', at: a, c: ra ? 'ok' : 'cur' }); res.push(ra);
        const b = walk(prefix, '查找前缀'); if (b) R.step('prefix', `走得到就行，不看标记。**有单词以 ${prefix} 开头**，返回 true。`, { k: 'key', at: b, c: 'ok' }); res.push(!!b);
        path.length = 0; R.step(null, `存了 ${words.length} 个单词共 ${words.join('').length} 个字母，只用了 ${vis.size - 1} 个节点。`, { k: 'ok', v: { word: undefined } });
        return res;
      },
    }],
  });
})();

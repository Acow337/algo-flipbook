# 加一篇自己的内容

每一篇都是 `js/content/` 里的一段 `AF.add({ … })`。加题不用改引擎：写好 Java 代码，再写一个 `run` 函数，说明每一步画什么、说什么。

## 步骤

1. 打开对应章节的文件，比如数组题在 `js/content/33-lc-arr.js`，照下面的例子加一段。
2. 运行 `npm run sync`。它会检查动画，并更新首页页数、README 目录和 `java/src`。
3. 双击 `index.html`，搜题号看效果。
4. 运行 `npm run check` 和 `npm test`，全部通过再提交。

新建内容文件时，照抄现有文件开头和结尾的几行，文件名用数字开头决定加载顺序。`npm run sync` 会把它加进 `index.html`。

## 完整的例子

```js
AF.add({
  id: 'lc485', no: 485, title: '最大连续 1 的个数', slug: 'max-consecutive-ones', diff: 'easy', cat: 'lc-arr', tags: ['数组'],
  brief: '数组里只有 0 和 1，求最长的一段连续的 1 有多长。',
  key: '==遇到 1 加一，遇到 0 清零==，随时记下最大值。',
  idea: `
    从左到右走一遍，用 \`cnt\` 记录到这一格为止连着几个 1。

    - 是 1：\`cnt\` 加一，再和 \`best\` 比一比。
    - 是 0：断了，\`cnt\` 回到 0。
  `,
  cx: [['一次遍历', 'O(n)', 'O(1)']],
  traps: ['每次 `cnt` 增加时就更新 `best`。等遇到 0 再更新，结尾那一段会漏掉。'],
  qa: [
    ['为什么不能等遇到 0 再更新 best？', '数组以 1 结尾时，最后一段后面没有 0，就没有机会更新。'],
    ['如果允许把 k 个 0 变成 1 呢？', '改用滑动窗口，窗口里最多留 k 个 0（LC 1004）。'],
  ],
  rel: ['lc53', 'lc3'],
  demos: [{
    name: '数连续的 1',
    inputs: [{ key: 'nums', type: 'ints', label: 'nums', def: [1, 1, 0, 1, 1, 1, 0, 1], min: 1, max: 12, lo: 0, hi: 1 }],
    presets: [['全是 0', { nums: [0, 0, 0] }]],
    gen: () => ({ nums: U.ints(8, 0, 1) }),
    ref: ({ nums }) => Math.max(...nums.join('').split('0').map((s) => s.length)),
    code: J`
class Solution {
    public int findMaxConsecutiveOnes(int[] nums) {
        int cnt = 0, best = 0;               //@init
        for (int x : nums) {
            if (x == 1) {
                cnt++;                       //@one
                best = Math.max(best, cnt);  //@one
            } else {
                cnt = 0;                     //@zero
            }
        }
        return best;                         //@end
    }
}`,
    run(R, { nums }) {
      let cnt = 0, best = 0;
      R.draw((h) => [
        V.arr(nums, { ptr: { i: h.i }, hl: (i) => (i === h.i ? 'cur' : i < h.i && i > h.i - cnt ? 'ok' : '') }),
        V.chips([{ k: 'cnt', t: `cnt = ${cnt}` }, { k: 'best', t: `best = ${best}`, c: 'ok' }]),
      ]);
      R.step('init', '从左往右走，数一数连着几个 1。', { v: { cnt, best } });
      nums.forEach((x, i) => {
        if (x === 1) {
          cnt++; best = Math.max(best, cnt);
          R.step('one', `下标 ${i} 是 1，连着 **${cnt}** 个了。`, { i, k: 'new', v: { cnt, best } });
        } else {
          cnt = 0;
          R.step('zero', `下标 ${i} 是 0，断了，从头数。`, { i, k: 'cmp', v: { cnt, best } });
        }
      });
      R.step('end', `走完了，最长 **${best}** 个。`, { k: 'ok' });
      return best;
    },
  }],
});
```

## 每个字段

| 字段 | 说明 |
| --- | --- |
| `id` | 力扣题写 `lc` 加题号，知识点写英文短名 |
| `no` `slug` `diff` | 只有力扣题需要：题号、网址里的英文名、`easy` `mid` `hard` |
| `cat` | 章节，见 `js/core/ns.js` 里的 `AF.CATS`；`also` 可以让它同时出现在另一章 |
| `short` | 标题太长时，侧栏用的短标题 |
| `brief` `key` | 一句话题意；最该记住的一句话，`==这样==` 是荧光笔 |
| `idea` | 思路，支持段落、列表、表格、引用、`**粗体**` 和反引号代码 |
| `cx` | 复杂度表，每行 `[解法, 时间, 空间, 备注]` |
| `traps` `qa` `rel` | 易错点；问答，至少两条，会变成记忆卡片；相关条目的 id |
| `demos` | 一段或几段动画，每段是一个标签页 |

每段动画：

| 字段 | 说明 |
| --- | --- |
| `inputs` | 可以改的数据。`type` 有 `int` `ints` `str` `strs` `tree`（层序数组）`json`；`min` `max` 限制大小或个数，`lo` `hi` 限制每个数，`sorted` `uniq` `re` `check` 是更细的要求 |
| `presets` `gen` | 预设数据；随机数据 |
| `code` | Java 代码。行尾写 `//@标签`，一行可以有几个，用逗号隔开；标签不会显示出来 |
| `run(R, input)` | 跑一遍算法，返回答案 |
| `ref(input)` | 用另一种更直接的办法算出答案，拿来核对 |
| `unordered` | 答案不讲顺序时写 `1`；里层数组也不讲顺序时写 `2` |
| `j` | 怎样调用 Java。默认按 `inputs` 的顺序传参，调用参数个数对得上的那个公开方法。设计类的题写 `{ ops: (input) => [['push', 3], ['pop']] }`；不测试写 `false` |

## 画面

`R.draw(fn)` 只写一次，说明画面有哪几行。每次 `R.step(标签, 解说, h)` 都会调用它，把 `h` 传进去，拍下一页。

`h` 里有两个固定的字段，其余随意：

- `v`：变量面板。会累加，写成 `undefined` 就去掉。
- `k`：这一页的类型，决定书口刻度的颜色和音效。有 `cmp` `swap` `new` `key` `ok` `bad`，最后一页要用 `ok` 或 `bad`。

常用的画法都在 `V` 里：

| 画什么 | 写法 | 数据 |
| --- | --- | --- |
| 一排格子、柱子 | `V.arr(a)` `V.bars(a)` | 数组 |
| 单链表、双向链表 | `V.list(nodes)` `V.dlist(nodes)` | `{ id, v, next, prev }` |
| 栈、队列、环形队列 | `V.stack(items)` `V.queue(items)` `V.ring(slots)` | `{ k, t, c }` 或直接写值 |
| 二叉树、多叉树 | `V.tree(root)` `V.ntree(root)` | `{ id, v, l, r }`；`{ id, v, kids }` |
| 堆 | `V.heap(a)` | 数组 |
| 图 | `V.graph({ nodes, edges, dir })` | 点 `{ id, x, y }`，边 `{ a, b, w }` |
| 网格、DP 表 | `V.grid(rows)` | 二维数组 |
| 哈希表 | `V.hash(buckets)` `V.map(entries)` | 每个桶一个数组；`[键, 值]` |
| 递归调用栈、标签、二进制 | `V.calls(list)` `V.chips(list)` `V.bits(rows)` | 见 `js/views/linear.js` |

常用选项：

- `hl`：颜色。写成 `{ 下标: 'cur' }` 或函数。`cur` 红，`cmp` 黄，`ok` 绿，`vis` 蓝，`p` 紫，`o` 橙，`dim` 变淡。
- `ptr`：指针，`{ l: 0, r: [5, 'b'] }`，第二项是颜色。
- `win`：框住一段，`{ l, r, c, label }`。
- `ids`：每个元素的身份。交换元素时一起交换 `ids`，图形就会真的互换位置。
- `id`：同一页用了两次同一种画法时，给其中一个起别的名字，比如 `{ id: 'b2' }`。

`V` 不够用时，直接用 `S.cell` `S.link` `S.text` `S.path` 等图形拼，再用 `AF.block([...])` 包起来。同一个图形在前后两页用同一个 key，就会自动平滑移动。

## 检查会看什么

- 标签都存在，每一行标了标签的代码都能在默认数据或预设里演示到；
- 坐标正常，key 不重复，文字没有互相盖住；
- 动画的答案和 `ref` 一致，也和真正运行的 Java 一致。

README 里的图片由 `npm run shots` 生成，需要 Chrome 和 ffmpeg。

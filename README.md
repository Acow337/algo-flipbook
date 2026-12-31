# 算法手翻书

把数据结构、算法和力扣经典题画成一页一页的动画。每一步是一页，可以往前翻，看不懂就往回翻；翻到哪一页，右边就标出正在执行的那几行 Java 代码。

**在线打开：<https://acow337.github.io/algo-flipbook/>**

![接雨水：双指针从两端往中间走，一格一格算出能存多少水](docs/trap.gif)

<!-- count:start -->
47 个知识点，81 道力扣经典题，153 段动画，默认数据就有 3,144 页。
<!-- count:end -->

## 打开

手机和电脑都可以[在线打开](https://acow337.github.io/algo-flipbook/)。想断网用，就下载下来双击 `index.html`，不用安装任何东西。

```bash
git clone https://github.com/Acow337/algo-flipbook.git
```

## 怎么用它复习

| | |
| --- | --- |
| ![快速排序](docs/sort.gif) | ![红黑树插入](docs/tree.gif) |
| ![Dijkstra 最短路](docs/graph.gif) | ![腐烂的橘子](docs/rotten.gif) |

1. **看动画。** 空格播放，← → 翻页，拖动书口可以跳到任意一页。彩色的刻度是关键步骤。
2. **换数据。** 输入自己的例子，或者点“随机”。做题时想不通的用例，放进去走一遍。
3. **猜一步。** 打开后，先点出下一页会停在哪行代码，猜中才翻页。
4. **合上书问自己。** 每篇末尾有几个面试常问的问题，还有复杂度和容易写错的地方。
5. **标记掌握程度。** 标成“要再看”的，可以在力扣题单和记忆卡片里单独筛出来。

手机上也能看，右上角可以切换成黑板主题。

![黑板主题下的“K 个一组翻转链表”](docs/entry-dark.png)

### 排序赛跑

十种排序同时排同一组数据，可以换成几乎有序、完全倒序或者大量重复的数据，看名次怎么变，以及为什么变。

![十种排序同时运行，先排完的变成绿色](docs/race.gif)

### 记忆卡片和速查表

卡片按记得牢不牢安排下次出现的日子，忘了的很快会再来。速查表有复杂度、看题目线索猜套路、Java 集合用法和能默写的模板，考前可以打印出来。

| 记忆卡片 | 速查表 |
| --- | --- |
| ![记忆卡片：看问题，翻答案，再评记得牢不牢](docs/cards.png) | ![速查表：看题目线索，猜套路](docs/sheet.png) |

## 目录

点名字可以直接看 Java 代码。

<!-- list:start -->
### 数据结构与算法

| 章节 | 内容 |
| --- | --- |
| 线性结构 | [数组与动态扩容](java/src/basics/array)、[链表的插入与删除](java/src/basics/linkedlist)、[栈与单调栈](java/src/basics/stack)、[循环队列](java/src/basics/queue)、[哈希表与扩容](java/src/basics/hashmap) |
| 树 | [二叉树的四种遍历](java/src/basics/traversal)、[二叉搜索树](java/src/basics/bst)、[AVL 树与旋转](java/src/basics/avl)、[红黑树](java/src/basics/rbtree)、[堆与优先队列](java/src/basics/heap)、[线段树](java/src/basics/segtree)、[树状数组](java/src/basics/fenwick) |
| 进阶结构 | [并查集](java/src/basics/unionfind)、[跳表](java/src/basics/skiplist)、[B+ 树](java/src/basics/bplus)、[布隆过滤器](java/src/basics/bloom) |
| 排序 | [冒泡排序](java/src/basics/bubble)、[选择排序](java/src/basics/selection)、[插入排序](java/src/basics/insertion)、[快速排序](java/src/basics/quick)、[希尔排序](java/src/basics/shell)、[归并排序](java/src/basics/mergesort)、[堆排序](java/src/basics/heapsort)、[计数排序](java/src/basics/counting)、[桶排序](java/src/basics/bucket)、[基数排序](java/src/basics/radix) |
| 查找与字符串 | [二分查找与边界](java/src/basics/binsearch)、[KMP 字符串匹配](java/src/basics/kmp) |
| 图算法 | [图的两种存法](java/src/basics/graphrep)、[广度优先搜索](java/src/basics/bfs)、[深度优先搜索](java/src/basics/dfs)、[拓扑排序](java/src/basics/topo)、[Dijkstra 最短路](java/src/basics/dijkstra)、[Bellman-Ford 最短路](java/src/basics/bellman)、[Floyd 多源最短路](java/src/basics/floyd)、[Prim 最小生成树](java/src/basics/prim)、[Kruskal 最小生成树](java/src/basics/kruskal) |
| 算法思想 | [递归与汉诺塔](java/src/basics/recursion)、[动态规划入门](java/src/basics/dp)、[背包问题](java/src/basics/knapsack)、[贪心：活动安排](java/src/basics/greedy)、[回溯与剪枝](java/src/basics/backtrack)、[前缀和与差分](java/src/basics/prefix)、[位运算](java/src/basics/bits)、[快速幂](java/src/basics/fastpow)、[质数筛](java/src/basics/sieve)、[最大公约数](java/src/basics/gcd) |

### 力扣经典题

| 套路 | 内容 |
| --- | --- |
| 哈希 | [1 两数之和](java/src/leetcode/p0001)、[49 字母异位词分组](java/src/leetcode/p0049)、[128 最长连续序列](java/src/leetcode/p0128) |
| 双指针 | [42 接雨水](java/src/leetcode/p0042)、[283 移动零](java/src/leetcode/p0283)、[11 盛最多水的容器](java/src/leetcode/p0011)、[15 三数之和](java/src/leetcode/p0015) |
| 滑动窗口 | [3 无重复字符的最长子串](java/src/leetcode/p0003)、[438 找到字符串中所有字母异位词](java/src/leetcode/p0438)、[76 最小覆盖子串](java/src/leetcode/p0076)、[239 滑动窗口最大值](java/src/leetcode/p0239) |
| 数组与前缀和 | [560 和为 K 的子数组](java/src/leetcode/p0560)、[53 最大子数组和](java/src/leetcode/p0053)、[56 合并区间](java/src/leetcode/p0056)、[189 轮转数组](java/src/leetcode/p0189)、[238 除自身以外数组的乘积](java/src/leetcode/p0238) |
| 矩阵 | [54 螺旋矩阵](java/src/leetcode/p0054)、[48 旋转图像](java/src/leetcode/p0048)、[240 搜索二维矩阵 II](java/src/leetcode/p0240) |
| 链表 | [206 反转链表](java/src/leetcode/p0206)、[21 合并两个有序链表](java/src/leetcode/p0021)、[142 环形链表 II](java/src/leetcode/p0142)、[160 相交链表](java/src/leetcode/p0160)、[19 删除链表的倒数第 N 个结点](java/src/leetcode/p0019)、[25 K 个一组翻转链表](java/src/leetcode/p0025)、[146 LRU 缓存](java/src/leetcode/p0146)、[23 合并 K 个升序链表](java/src/leetcode/p0023)、[148 排序链表](java/src/leetcode/p0148) |
| 二叉树 | [94 二叉树的中序遍历](java/src/leetcode/p0094)、[104 二叉树的最大深度](java/src/leetcode/p0104)、[226 翻转二叉树](java/src/leetcode/p0226)、[101 对称二叉树](java/src/leetcode/p0101)、[543 二叉树的直径](java/src/leetcode/p0543)、[102 二叉树的层序遍历](java/src/leetcode/p0102)、[98 验证二叉搜索树](java/src/leetcode/p0098)、[230 二叉搜索树中第 K 小的元素](java/src/leetcode/p0230)、[105 从前序与中序遍历序列构造二叉树](java/src/leetcode/p0105)、[236 二叉树的最近公共祖先](java/src/leetcode/p0236)、[124 二叉树中的最大路径和](java/src/leetcode/p0124)、[208 实现 Trie（前缀树）](java/src/leetcode/p0208) |
| 图论 | [200 岛屿数量](java/src/leetcode/p0200)、[994 腐烂的橘子](java/src/leetcode/p0994)、[207 课程表](java/src/leetcode/p0207) |
| 回溯 | [46 全排列](java/src/leetcode/p0046)、[78 子集](java/src/leetcode/p0078)、[39 组合总和](java/src/leetcode/p0039)、[22 括号生成](java/src/leetcode/p0022)、[79 单词搜索](java/src/leetcode/p0079)、[51 N 皇后](java/src/leetcode/p0051) |
| 二分查找 | [34 在排序数组中查找元素的第一个和最后一个位置](java/src/leetcode/p0034)、[33 搜索旋转排序数组](java/src/leetcode/p0033)、[4 寻找两个正序数组的中位数](java/src/leetcode/p0004)、[875 爱吃香蕉的珂珂](java/src/leetcode/p0875) |
| 栈 | [20 有效的括号](java/src/leetcode/p0020)、[155 最小栈](java/src/leetcode/p0155)、[394 字符串解码](java/src/leetcode/p0394)、[739 每日温度](java/src/leetcode/p0739)、[84 柱状图中最大的矩形](java/src/leetcode/p0084) |
| 堆 | [215 数组中的第K个最大元素](java/src/leetcode/p0215)、[347 前 K 个高频元素](java/src/leetcode/p0347)、[295 数据流的中位数](java/src/leetcode/p0295) |
| 贪心 | [121 买卖股票的最佳时机](java/src/leetcode/p0121)、[55 跳跃游戏](java/src/leetcode/p0055)、[45 跳跃游戏 II](java/src/leetcode/p0045)、[763 划分字母区间](java/src/leetcode/p0763) |
| 动态规划 | [70 爬楼梯](java/src/leetcode/p0070)、[198 打家劫舍](java/src/leetcode/p0198)、[322 零钱兑换](java/src/leetcode/p0322)、[279 完全平方数](java/src/leetcode/p0279)、[300 最长递增子序列](java/src/leetcode/p0300)、[139 单词拆分](java/src/leetcode/p0139)、[416 分割等和子集](java/src/leetcode/p0416)、[62 不同路径](java/src/leetcode/p0062)、[5 最长回文子串](java/src/leetcode/p0005)、[1143 最长公共子序列](java/src/leetcode/p1143)、[72 编辑距离](java/src/leetcode/p0072) |
| 技巧 | [136 只出现一次的数字](java/src/leetcode/p0136)、[169 多数元素](java/src/leetcode/p0169)、[75 颜色分类](java/src/leetcode/p0075)、[31 下一个排列](java/src/leetcode/p0031)、[287 寻找重复数](java/src/leetcode/p0287) |
<!-- list:end -->

## Java 代码

网页里显示的代码和 [java/src](java/src) 里的文件是同一份内容生成的，可以直接编译。

```bash
npm test
```

这条命令会做三件事：

- 用默认数据、预设和随机数据跑完每一段动画，结果和另一种更直接的解法对比；
- 编译全部 Java 代码，用同样的数据再跑一遍，和动画的结果对答案；
- 单独测试速查表里的模板，以及依赖节点引用的几道链表题和二叉树题。

需要 Node 22 和 JDK 21，没有其他依赖。

## 文件

```text
index.html     入口，按顺序加载下面的脚本
css/           样式，包括黑板主题和打印
js/core/       动画引擎：记录每一页、过渡、播放器、代码高亮
js/views/      数组、链表、树、图、堆、网格等的画法
js/content/    全部内容，每一篇是一段 AF.add({ … })
js/pages/      首页、条目页、排序赛跑、记忆卡片、速查表
java/src/      由内容生成的 Java 代码
java/test/     Java 测试
scripts/       检查、同步和截图脚本
```

想加一篇自己的内容，看 [CONTRIBUTING.md](CONTRIBUTING.md)。

## 说明

力扣题目的描述是自己改写的，完整题面请点每篇右上角的“力扣原题”。学习进度只存在浏览器里，不会上传。

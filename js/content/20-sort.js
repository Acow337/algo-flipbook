/* 十大排序 */
(function () {
  'use strict';
  const AF = window.AF, { V, S, U } = AF, J = String.raw;
  const input = [{ key: 'nums', type: 'ints', def: [5, 2, 8, 3, 9, 1, 6, 4], min: 2, max: 12, lo: 0, hi: 99 }];
  const gen = () => ({ nums: U.ints(U.rnd(7, 10), 1, 30) });
  const presets = [['几乎有序', { nums: [1, 2, 4, 3, 5, 6, 8, 7] }], ['完全逆序', { nums: [8, 7, 6, 5, 4, 3, 2, 1] }], ['有重复', { nums: [4, 2, 4, 1, 3, 2, 4, 1] }]];
  const ref = ({ nums }) => nums.slice().sort((a, b) => a - b);
  const common = { inputs: input, gen, presets, ref };
  /* 排序画面：元素带身份 id，交换时柱子真的飞过去 */
  const board = (nums) => {
    const a = nums.slice(), ids = a.map((_, i) => i), max = Math.max(...a, 1), done = new Set();
    return {
      a, ids, max, done,
      swap(i, j) { [a[i], a[j]] = [a[j], a[i]]; [ids[i], ids[j]] = [ids[j], ids[i]]; },
      view(h = {}, o = {}) {
        const hl = (i) => (h.hl && h.hl[i]) || (done.has(i) ? 'ok' : h.dim && h.dim(i) ? 'dim' : '');
        return V.bars(a, { ids, max, hl, lift: h.lift, arc: h.arc, ptr: h.ptr, win: h.win, line: h.line, lineLabel: h.lineLabel, ...o });
      },
    };
  };
  const lift = (...i) => Object.fromEntries(i.map((x) => [x, 1]));
  const tone = (c, ...i) => Object.fromEntries(i.map((x) => [x, c]));

  AF.add({
    id: 'bubble', title: '冒泡排序', cat: 'sort', tags: ['稳定', '原地', 'O(n²)'],
    brief: '相邻两个数比一比，大的往右换。每走完一趟，最大的那个就“冒”到最右边。',
    key: '==相邻比较，大的右移==，一趟定一个最大值；整趟都没有交换，说明已经排好，可以提前收工。',
    idea: `
      把数组分成左边“还没排”和右边“已排好”两段。

      1. 从左到右比较每一对相邻元素，前面更大就交换。
      2. 走完一趟，这一段里最大的数一定停在最右边，右边界往左缩一格。
      3. 用 \`swapped\` 记录这一趟有没有交换。一次都没换，数组已经有序，直接结束。

      > 每次交换只消除一个逆序对，所以交换次数恰好等于数组里逆序对的数量。
    `,
    cxh: '情况', cx: [['最好', 'O(n)', 'O(1)', '已经有序，一趟就结束'], ['平均', 'O(n²)', 'O(1)'], ['最坏', 'O(n²)', 'O(1)', '完全逆序']],
    traps: ['内层循环的上界是 `n - 1 - i`，写成 `n - i` 会越界访问 `a[j + 1]`。', '比较要用 `>` 而不是 `>=`。写成 `>=` 会交换相等的元素，排序就不稳定了。'],
    qa: [['冒泡排序为什么是稳定的？', '只有前面的数**严格大于**后面的数才交换，相等的元素永远不会互换位置。'], ['`swapped` 优化对最坏情况有帮助吗？', '没有。完全逆序时每一趟都有交换，仍然是 O(n²)。它只让接近有序的数组变快，最好情况降到 O(n)。']],
    rel: ['selection', 'insertion', 'quick'],
    demos: [{
      name: '冒泡排序', ...common,
      code: J`
void bubbleSort(int[] a) {
    int n = a.length;                         //@init
    for (int i = 0; i < n - 1; i++) {         //@outer
        boolean swapped = false;              //@outer
        for (int j = 0; j < n - 1 - i; j++) {
            if (a[j] > a[j + 1]) {            //@cmp
                int t = a[j];                 //@swap
                a[j] = a[j + 1];              //@swap
                a[j + 1] = t;                 //@swap
                swapped = true;               //@swap
            }
        }                                     //@settle
        if (!swapped) break;                  //@early
    }
}                                             //@end`,
      run(R, { nums }) {
        const b = board(nums), { a } = b, n = a.length;
        R.draw((h) => [b.view(h)]);
        R.step('init', `一共 ${n} 个数。柱子越高，数越大。`, { v: { n } });
        for (let i = 0; i < n - 1; i++) {
          let swapped = false;
          R.step('outer', `第 ${i + 1} 趟开始，要在前 ${n - i} 个数里把最大的推到最右边。`, { v: { i, swapped, j: undefined }, win: { l: 0, r: n - 1 - i, label: '还没排' } });
          for (let j = 0; j < n - 1 - i; j++) {
            const big = a[j] > a[j + 1];
            R.step('cmp', `比较相邻的 ${a[j]} 和 ${a[j + 1]}：${big ? '**左边更大，要交换**' : '顺序没问题，不动'}。`, { v: { j }, k: 'cmp', hl: tone('cmp', j, j + 1), lift: lift(j, j + 1), ptr: { j, 'j+1': j + 1 } });
            if (big) {
              b.swap(j, j + 1); swapped = true;
              R.step('swap', `交换。较大的 ${a[j + 1]} 往右走一步。`, { v: { swapped }, k: 'swap', hl: tone('cur', j, j + 1), arc: { [j]: -30, [j + 1]: 50 }, ptr: { j, 'j+1': j + 1 } });
            }
          }
          b.done.add(n - 1 - i);
          R.step('settle', `这一趟走完，${a[n - 1 - i]} 已经在它最终的位置上。`, { k: 'key', v: { j: undefined } });
          if (!swapped) { a.forEach((_, x) => b.done.add(x)); R.step('early', '整趟没有发生交换，说明剩下的也都有序，提前结束。', { k: 'ok' }); return a; }
        }
        b.done.add(0);
        R.step('end', '全部归位，排序完成。', { k: 'ok', v: { i: undefined, swapped: undefined } });
        return a;
      },
    }],
  });

  AF.add({
    id: 'selection', title: '选择排序', cat: 'sort', tags: ['不稳定', '原地', 'O(n²)'],
    brief: '每一趟在剩下的数里挑出最小的，放到队伍最前面。',
    key: '==每趟选最小，换到最前面==。比较次数固定是 n(n-1)/2，但交换最多只有 n-1 次。',
    idea: `
      和冒泡相反，它把左边变成“已排好”的一段。

      1. 假设当前位置 \`i\` 就是最小值，记下标 \`min = i\`。
      2. 往后扫一遍，遇到更小的就更新 \`min\`。
      3. 扫完后把 \`a[min]\` 和 \`a[i]\` 交换，\`i\` 往右走一格。

      > 不管数组原来多有序，它都要老老实实扫完，所以最好情况也是 O(n²)。它的优点是交换次数少，适合“写入很贵”的场合。
    `,
    cxh: '情况', cx: [['最好、平均、最坏', 'O(n²)', 'O(1)', '比较次数和输入顺序无关']],
    traps: ['记录的是**下标** `min`，不是最小值本身，否则没法交换。', '它不稳定：`[5a, 5b, 2]` 第一趟把 `5a` 和 `2` 交换，`5a` 就跑到了 `5b` 后面。'],
    qa: [['选择排序为什么不稳定？举个例子。', '`[5a, 5b, 2]`：第一趟最小值是 2，和 `5a` 交换后变成 `[2, 5b, 5a]`，两个 5 的先后顺序反了。'], ['什么时候宁愿用选择排序？', '写入代价远高于读取的时候（比如某些闪存），因为它最多交换 n-1 次。']],
    rel: ['heapsort', 'bubble', 'lc215'],
    demos: [{
      name: '选择排序', ...common,
      code: J`
void selectionSort(int[] a) {
    int n = a.length;                       //@init
    for (int i = 0; i < n - 1; i++) {
        int min = i;                        //@outer
        for (int j = i + 1; j < n; j++) {
            if (a[j] < a[min]) {            //@cmp
                min = j;                    //@min
            }
        }
        int t = a[i];                       //@swap
        a[i] = a[min];                      //@swap
        a[min] = t;                         //@swap
    }
}                                           //@end`,
      run(R, { nums }) {
        const b = board(nums), { a } = b, n = a.length;
        R.draw((h) => [b.view(h)]);
        R.step('init', '左边是已排好的队伍，现在还是空的。', { v: { n } });
        for (let i = 0; i < n - 1; i++) {
          let min = i;
          R.step('outer', `先假设 ${a[i]} 是剩下的数里最小的，插一面旗。`, { v: { i, min, j: undefined }, hl: tone('p', i), ptr: { i: [i, 'k'], min: [min, 'p'] } });
          for (let j = i + 1; j < n; j++) {
            const less = a[j] < a[min];
            R.step('cmp', `${a[j]} 和当前最小的 ${a[min]} 比：${less ? '**更小**' : '没有更小'}。`, { v: { j }, k: 'cmp', hl: { [min]: 'p', [j]: 'cmp' }, lift: lift(j), ptr: { i: [i, 'k'], min: [min, 'p'], j } });
            if (less) { min = j; R.step('min', `旗子移到 ${a[min]}，它是目前最小的。`, { v: { min }, k: 'new', hl: tone('p', min), lift: lift(min), ptr: { i: [i, 'k'], min: [min, 'p'] } }); }
          }
          if (min !== i) { b.swap(i, min); b.done.add(i); R.step('swap', `扫完一遍，把最小的 ${a[i]} 换到位置 ${i}，它归位了。`, { k: 'swap', arc: { [i]: 60, [min]: -30 }, hl: { [min]: 'cur' }, v: { j: undefined } }); }
          else { b.done.add(i); R.step('swap', `最小的本来就在位置 ${i}，不用动，直接归位。`, { k: 'key', v: { j: undefined } }); }
        }
        b.done.add(n - 1);
        R.step('end', '只剩最后一个数，它一定是最大的。排序完成。', { k: 'ok', v: { i: undefined, min: undefined } });
        return a;
      },
    }],
  });

  AF.add({
    id: 'insertion', title: '插入排序', cat: 'sort', tags: ['稳定', '原地', 'O(n²)'],
    brief: '像理扑克牌：每次拿起一张新牌，在左边已经理好的牌里找到位置插进去。',
    key: '==左边始终有序，新牌从右往左找位置==。数据越接近有序，它跑得越快。',
    idea: `
      左边第一张牌天然有序，从第二张开始：

      1. 拿起 \`a[i]\`，记作 \`key\`，原位置空出来。
      2. 从右往左看已排好的牌，比 \`key\` 大的都往右挪一格。
      3. 遇到不比它大的牌（或者到头了），把 \`key\` 放进空位。

      > 小数组上它的常数很小。JDK 的 \`Arrays.sort\` 在子数组很短时就会改用插入排序。
    `,
    cxh: '情况', cx: [['最好', 'O(n)', 'O(1)', '已经有序，每张牌只比一次'], ['平均', 'O(n²)', 'O(1)'], ['最坏', 'O(n²)', 'O(1)', '完全逆序']],
    traps: ['循环条件里 `j >= 0` 要写在 `a[j] > key` 前面，靠短路求值避免数组越界。', '是**挪动**而不是交换：先把 `key` 存起来，最后只写一次。', '`a[j] > key` 不能写成 `>=`，否则相等元素的顺序会反，不再稳定。'],
    qa: [['为什么快排、归并在小区间会切换成插入排序？', '小数组上递归和分区的额外开销比 O(n²) 的那点比较更贵，而插入排序几乎没有额外开销，对缓存也友好。'], ['插入排序的移动次数和什么有关？', '等于逆序对的数量。所以数组接近有序时，时间接近 O(n)。']],
    rel: ['shell', 'mergesort', 'bubble'],
    demos: [{
      name: '插入排序', ...common,
      code: J`
void insertionSort(int[] a) {
    for (int i = 1; i < a.length; i++) {
        int key = a[i];                    //@pick
        int j = i - 1;                     //@pick
        while (j >= 0 && a[j] > key) {     //@cmp
            a[j + 1] = a[j];               //@move
            j--;                           //@move
        }
        a[j + 1] = key;                    //@put
    }
}                                          //@end`,
      run(R, { nums }) {
        const a = nums.slice(), n = a.length, ids = a.map((_, i) => i), max = Math.max(...a, 1);
        let up = null; // 手里拿着的牌 {v,id,pos}
        let sorted = 1;
        R.draw((h) => {
          const dy = {}; if (up) dy[up.pos] = 0;
          return [V.bars(a, { ids, max, hl: (i) => (h.hl && h.hl[i]) || (up && i === up.pos ? 'cur' : i < sorted ? 'ok' : ''), lift: up ? { [up.pos]: 1 } : null, arc: h.arc, ptr: h.ptr, win: { l: 0, r: Math.max(0, sorted - 1), c: 'g', label: '已理好' } })];
        });
        R.step(null, `第一张牌 ${a[0]} 自己就是有序的，从第二张开始。`, {});
        for (let i = 1; i < n; i++) {
          const key = a[i]; let j = i - 1;
          up = { pos: i };
          R.step('pick', `拿起 ${key}，准备往左找它的位置。`, { v: { i, key, j }, k: 'new', ptr: { i } });
          for (;;) {
            if (j < 0) { R.step('cmp', `已经到最左边了，${key} 就放在最前面。`, { k: 'cmp', v: { j } }); break; }
            const big = a[j] > key;
            R.step('cmp', `${a[j]} ${big ? '比' : '不比'} ${key} 大，${big ? '**它要往右让一格**' : '位置找到了'}。`, { k: 'cmp', v: { j }, hl: { [j]: 'cmp' }, ptr: { j } });
            if (!big) break;
            [a[j], a[j + 1]] = [a[j + 1], a[j]]; [ids[j], ids[j + 1]] = [ids[j + 1], ids[j]];
            up = { pos: j };
            j--;
            R.step('move', `${a[j + 2]} 右移一格，给 ${key} 腾地方。`, { k: 'swap', v: { j }, hl: { [j + 2]: 'ok' }, ptr: j >= 0 ? { j } : {} });
          }
          up = null; sorted = i + 1;
          R.step('put', `${key} 放进下标 ${j + 1}，左边 ${i + 1} 张牌都有序了。`, { k: 'key', hl: { [j + 1]: 'cur' } });
        }
        R.step('end', '最后一张牌也插好了，排序完成。', { k: 'ok', v: { i: undefined, key: undefined, j: undefined } });
        return a;
      },
    }],
  });

  AF.add({
    id: 'quick', title: '快速排序', cat: 'sort', tags: ['不稳定', '原地', '分治', 'O(n log n)'],
    brief: '挑一个基准数，把小的扔到左边、大的扔到右边，基准就此归位；左右两边再各自重复。',
    key: '==选基准、分两边、基准归位、递归两侧==。每次分区都至少让一个数到达最终位置。',
    idea: `
      核心只有一步：**分区**（partition）。

      1. 随机选一个基准 \`pivot\`，先换到区间最右边。
      2. 用 \`i\` 表示“小于基准”这一段的右边界，用 \`j\` 从左往右扫。
      3. \`a[j] < pivot\` 时，把它换到 \`i\` 的位置，\`i\` 右移一格。
      4. 扫完后把基准换到 \`i\`。此时左边都小于它，右边都不小于它，**基准永远不用再动**。
      5. 对左右两段递归。

      > 每一趟不变的事实：\`[lo, i)\` 都小于基准，\`[i, j)\` 都大于等于基准。记住这句话，分区代码就不会写错。
    `,
    cxh: '情况', cx: [['最好、平均', 'O(n log n)', 'O(log n)', '空间是递归栈'], ['最坏', 'O(n²)', 'O(n)', '每次基准都是最大或最小值']],
    traps: ['基准固定选第一个或最后一个，遇到有序数组会退化成 O(n²)。**随机选基准**再换到末尾就行。', '递归时要排除基准自己：`sort(lo, p - 1)` 和 `sort(p + 1, hi)`，否则可能死循环。', '重复元素很多时，用三路快排（见 LC 75 颜色分类），一次排好所有等于基准的数。'],
    qa: [['快排为什么不稳定？', '分区时会把元素隔着老远交换，相等元素的相对顺序可能被打乱。'], ['快排和归并平均都是 O(n log n)，为什么实际常用快排？', '快排原地完成，顺序访问内存，缓存命中率高，常数小。归并需要 O(n) 额外空间。但要求稳定时用归并，所以 Java 对象数组排序用的是归并类的 TimSort。'], ['怎么把最坏情况的栈深度控制在 O(log n)？', '先递归较短的一边，较长的一边用循环处理（尾递归优化）。']],
    rel: ['mergesort', 'lc215', 'lc75'],
    demos: [{
      name: '快速排序', ...common, j: { m: 'quickSort', a: ['nums', () => 0, (i) => i.nums.length - 1] },
      code: J`
void quickSort(int[] a, int lo, int hi) {
    if (lo >= hi) return;                      //@base
    int p = partition(a, lo, hi);              //@call
    quickSort(a, lo, p - 1);                   //@left
    quickSort(a, p + 1, hi);                   //@right
}

int partition(int[] a, int lo, int hi) {
    int r = lo + (int) (Math.random() * (hi - lo + 1)); //@pick
    swap(a, r, hi);                            //@pick
    int pivot = a[hi];                         //@pick
    int i = lo;                                //@pick
    for (int j = lo; j < hi; j++) {
        if (a[j] < pivot) {                    //@cmp
            swap(a, i, j);                     //@swap
            i++;                               //@swap
        }
    }
    swap(a, i, hi);                            //@place
    return i;                                  //@place
}

void swap(int[] a, int i, int j) {
    int t = a[i]; a[i] = a[j]; a[j] = t;
}`,
      run(R, { nums }) {
        const b = board(nums), { a } = b, n = a.length, stack = [];
        R.draw((h) => [[b.view({ ...h, dim: (x) => h.lo != null && (x < h.lo || x > h.hi) }), V.calls(stack, { cap: 5, w: 128 })]]);
        R.step('call', '先看整个数组。右边是递归调用栈，记录正在处理哪一段。', { v: { lo: 0, hi: n - 1 } });
        const sort = (lo, hi) => {
          stack.push(`sort(${lo}, ${hi})`);
          if (lo >= hi) {
            if (lo === hi) { b.done.add(lo); R.step('base', `区间里只剩 ${a[lo]} 一个数，它已经在正确的位置。`, { lo, hi, k: 'key', v: { lo, hi } }); }
            stack.pop(); return;
          }
          const r = lo + Math.floor((hi - lo) / 2);
          if (r !== hi) b.swap(r, hi);
          const pivot = a[hi]; let i = lo;
          R.step('pick', `在 [${lo}, ${hi}] 里选 ${pivot} 当基准，先放到最右边。虚线就是它的高度。`, { lo, hi, k: 'new', v: { lo, hi, pivot, i }, hl: { [hi]: 'p' }, arc: { [hi]: 60, [r]: -30 }, ptr: { i: [i, 'b'] }, line: pivot, lineLabel: '基准' });
          for (let j = lo; j < hi; j++) {
            const less = a[j] < pivot, base = {};
            for (let x = lo; x < i; x++) base[x] = 'vis'; for (let x = i; x < j; x++) base[x] = 'o';
            R.step('cmp', `${a[j]} ${less ? '小于' : '不小于'}基准 ${pivot}，${less ? '**要去左边**' : '留在原地'}。`, { lo, hi, k: 'cmp', v: { j }, hl: { ...base, [hi]: 'p', [j]: 'cmp' }, lift: lift(j), ptr: { i: [i, 'b'], j }, line: pivot, lineLabel: '基准' });
            if (less) {
              const moved = i !== j; if (moved) b.swap(i, j);
              i++;
              const c = {}; for (let x = lo; x < i; x++) c[x] = 'vis'; for (let x = i; x <= j; x++) c[x] = 'o';
              R.step('swap', moved ? `和位置 ${i - 1} 的 ${a[j]} 交换，i 右移一格。蓝色这段都比基准小。` : `它本来就在左边，i 直接右移一格。`, { lo, hi, k: moved ? 'swap' : 'step', v: { i }, hl: { ...c, [hi]: 'p' }, arc: moved ? { [i - 1]: 60, [j]: -30 } : null, ptr: { i: [i, 'b'], j }, line: pivot, lineLabel: '基准' });
            }
          }
          if (i !== hi) b.swap(i, hi);
          b.done.add(i);
          R.step('place', `扫完了，基准 ${pivot} 换到位置 ${i}。左边都比它小，右边都不比它小，**它归位了**。`, { lo, hi, k: 'key', v: { j: undefined }, arc: { [i]: 60, [hi]: -30 } });
          if (i - 1 >= lo) R.step('left', `先处理左边 [${lo}, ${i - 1}]。`, { lo, hi: i - 1, v: { lo, hi: i - 1, pivot: undefined, i: undefined } });
          sort(lo, i - 1);
          if (i + 1 <= hi) R.step('right', `再处理右边 [${i + 1}, ${hi}]。`, { lo: i + 1, hi, v: { lo: i + 1, hi, pivot: undefined, i: undefined } });
          sort(i + 1, hi);
          stack.pop();
        };
        sort(0, n - 1);
        R.step(null, '所有基准都归位了，排序完成。', { k: 'ok', v: { lo: undefined, hi: undefined, pivot: undefined, i: undefined, j: undefined } });
        return a;
      },
    }],
  });

  AF.add({
    id: 'shell', title: '希尔排序', cat: 'sort', tags: ['不稳定', '原地'],
    brief: '插入排序的升级版：先让隔得远的元素有序，再逐步缩小间隔，最后做一次普通插入排序。',
    key: '==按间隔 gap 分组做插入排序==，gap 不断减半。先大步搬，再小步调，最后一趟时数组已经接近有序。',
    idea: `
      插入排序有两个特点：数据接近有序时很快；但每次只能挪一格，小的数如果在最右边，要挪很多次。

      希尔排序就利用这两点：

      1. 取 \`gap = n / 2\`，相隔 gap 的元素看作一组，组内做插入排序。小的数一步就能跨过半个数组。
      2. gap 减半，再来一轮。
      3. gap = 1 时就是普通插入排序，但这时数组已经很接近有序，几乎不用挪。

      > 代码只比插入排序多一层 gap 循环，并把里面的 1 全部换成 gap。
    `,
    cxh: '间隔序列', cx: [['n/2, n/4, …, 1', 'O(n²)', 'O(1)', '最坏情况；实际远好于插入排序'], ['Hibbard：2^k - 1', 'O(n^1.5)', 'O(1)']],
    traps: ['内层比较是 `j >= gap`，因为要看的是 `a[j - gap]`。', '它不稳定：相等的元素可能分在不同组里，各挪各的。', '最后一轮的 gap 必须是 1，否则不能保证有序。'],
    qa: [['希尔排序为什么比直接插入快？', '前几轮用大步长快速消除远距离的逆序对，一次移动可以消掉很多个；等到 gap = 1 时逆序对已经很少。'], ['希尔排序的时间复杂度是多少？', '取决于间隔序列。减半序列最坏 O(n²)，Hibbard 序列最坏 O(n^1.5)，至今没有公认的最优序列。']],
    rel: ['insertion', 'quick'],
    demos: [{
      name: '希尔排序', ...common, inputs: [{ ...input[0], def: [9, 6, 8, 2, 5, 1, 7, 3], min: 4 }],
      code: J`
void shellSort(int[] a) {
    int n = a.length;
    for (int gap = n / 2; gap > 0; gap /= 2) {     //@gap
        for (int i = gap; i < n; i++) {
            int key = a[i];                        //@pick
            int j = i;                             //@pick
            while (j >= gap && a[j - gap] > key) { //@cmp
                a[j] = a[j - gap];                 //@move
                j -= gap;                          //@move
            }
            a[j] = key;                            //@put
        }
    }
}                                                  //@end`,
      run(R, { nums }) {
        const b = board(nums), { a } = b, n = a.length, col = ['vis', 'p', 'o', 'cmp', 'ok', ''];
        let gap = 0, up = -1;
        R.draw((h) => {
          const v = b.view({ ...h, hl: Object.fromEntries(a.map((_, i) => [i, (h.hl && h.hl[i]) || (i === up ? 'cur' : gap > 1 ? col[(i % gap) % 6] : gap === 1 ? '' : '')])), lift: up >= 0 ? { [up]: 1 } : null });
          if (gap && h.pair) { const X = (i) => i * 44, [p, q] = h.pair; v.shapes.push(S.link('arc', X(p), 26, X(q), 26, { bend: -34 - (q - p) * 5, c: 'cur', arrow: 0 }), S.text('arct', (X(p) + X(q)) / 2, 26 + 26 + (q - p) * 2.500, 'gap = ' + gap, { fs: 14, c: 'red big' })); }
          return [v];
        });
        R.step(null, `${n} 个数，间隔从 ${n >> 1} 开始。`, { v: { n } });
        for (gap = n >> 1; gap > 0; gap >>= 1) {
          R.step('gap', gap > 1 ? `gap = ${gap}：同一种颜色是同一组，组内各自做插入排序。` : 'gap = 1：最后一轮就是普通插入排序，这时已经接近有序了。', { k: 'key', v: { gap, i: undefined, j: undefined, key: undefined } });
          for (let i = gap; i < n; i++) {
            const key = a[i]; let j = i; up = i;
            R.step('pick', `拿起 ${key}，往前看同组里隔 ${gap} 格的数。`, { v: { i, key, j } });
            for (;;) {
              if (j < gap) break;
              const big = a[j - gap] > key;
              R.step('cmp', `${a[j - gap]} ${big ? '比' : '不比'} ${key} 大，${big ? '要让位' : '不用再往前'}。`, { k: 'cmp', hl: { [j - gap]: 'cmp' }, pair: [j - gap, j] });
              if (!big) break;
              b.swap(j, j - gap); j -= gap; up = j;
              R.step('move', `${a[j + gap]} 一步跨过 ${gap} 格往右，${key} 往左。`, { k: 'swap', v: { j }, arc: { [j]: 50, [j + gap]: -26 } });
            }
            up = -1;
            R.step('put', `${key} 落在下标 ${j}。`, { hl: { [j]: 'cur' } });
          }
        }
        a.forEach((_, i) => b.done.add(i));
        R.step('end', '间隔缩到 0，排序完成。', { k: 'ok', v: { gap: undefined, i: undefined, j: undefined, key: undefined } });
        return a;
      },
    }],
  });

  AF.add({
    id: 'mergesort', title: '归并排序', cat: 'sort', tags: ['稳定', '分治', 'O(n log n)'],
    brief: '一直对半拆，拆到每段只剩一个数；再两两合并，合并时每次取两个队头里较小的那个。',
    key: '==先拆到底，再合并有序段==。合并两个有序数组只要 O(n)，一共 log n 层。',
    idea: `
      归并的关键是一个事实：**合并两个已经有序的数组很简单**，只要不断比较两个队头，取较小的。

      1. 从中间拆成左右两半，递归排好。只剩一个数时天然有序。
      2. 两半都有序后，用两个指针 \`i\`、\`j\` 各指一个队头，较小的放进 \`tmp\`。
      3. 一边先取完，另一边剩下的整段接上。
      4. 把 \`tmp\` 复制回原数组。

      > 树高 log n，每一层合并总共处理 n 个数，所以不管输入长什么样，时间都是 O(n log n)。
    `,
    cxh: '情况', cx: [['最好、平均、最坏', 'O(n log n)', 'O(n)', '需要一个临时数组']],
    traps: ['合并时用 `a[i] <= a[j]`，相等先取左边，才能保持稳定。', '`tmp` 只在最外层申请一次，往下传。每层都 new 会很慢。', '`mid = lo + (hi - lo) / 2`，避免 `lo + hi` 溢出。'],
    qa: [['归并排序适合什么场景？', '要求稳定、数据在链表上（合并不需要额外空间）、或者数据大到放不进内存要做外部排序。'], ['怎么用归并排序求逆序对？', '合并时如果取的是右边的 `a[j]`，说明左边剩下的 `mid - i + 1` 个数都比它大，全部累加进答案。'], ['链表归并排序的空间复杂度是多少？', '自顶向下是 O(log n) 的递归栈；自底向上可以做到 O(1)。见 LC 148。']],
    rel: ['quick', 'lc21', 'lc148'],
    demos: [{
      name: '归并排序', ...common, inputs: [{ ...input[0], def: [6, 3, 8, 5, 2, 7, 4, 1], max: 9 }], gen: () => ({ nums: U.ints(U.rnd(6, 8), 1, 40) }),
      j: { m: 'mergeSort', a: ['nums', () => 0, (i) => i.nums.length - 1, (i) => i.nums.map(() => 0)] },
      code: J`
void mergeSort(int[] a, int lo, int hi, int[] tmp) {
    if (lo >= hi) return;                          //@base
    int mid = lo + (hi - lo) / 2;                  //@split
    mergeSort(a, lo, mid, tmp);                    //@split
    mergeSort(a, mid + 1, hi, tmp);                //@split
    merge(a, lo, mid, hi, tmp);                    //@merge
}

void merge(int[] a, int lo, int mid, int hi, int[] tmp) {
    int i = lo, j = mid + 1, k = lo;               //@merge
    while (i <= mid && j <= hi) {
        if (a[i] <= a[j]) tmp[k++] = a[i++];       //@take
        else              tmp[k++] = a[j++];       //@take
    }
    while (i <= mid) tmp[k++] = a[i++];            //@rest
    while (j <= hi)  tmp[k++] = a[j++];            //@rest
    for (k = lo; k <= hi; k++) a[k] = tmp[k];      //@copy
}`,
      run(R, { nums }) {
        const n = nums.length, D = Math.ceil(Math.log2(n)), el = nums.map((v, i) => ({ v, id: i, x: i, d: 0 })), a = el.slice();
        const X = (i) => i * 60, Y = (d) => d * 74; let groups = [{ lo: 0, hi: n - 1, d: 0 }]; const ok = new Set();
        R.draw((h) => {
          const out = [];
          for (let d = 0; d <= D; d++) out.push(S.text('lv' + d, -46, Y(d), d === 0 ? '原数组' : '第 ' + d + ' 层', { fs: 13, a: 'end', c: 'idx' }));
          groups.forEach((g) => out.push(S.box(`g${g.d}-${g.lo}-${g.hi}`, (X(g.lo) + X(g.hi)) / 2, Y(g.d), X(g.hi) - X(g.lo) + 58, 60, { c: 'card ' + (h.g && h.g[0] === g.d && h.g[1] === g.lo ? 'cur' : '') })));
          el.forEach((e) => out.push(S.cell('e' + e.id, X(e.x), Y(e.d), e.v, { w: 46, h: 46, c: (h.hl && h.hl[e.id]) || (ok.has(e.id) ? 'ok' : ''), lift: h.lift && h.lift.includes(e.id) ? 1 : 0 })));
          return [AF.block(out, { ext: [-100, -34, X(n - 1) + 34, Y(D) + 34] })];
        });
        R.step(null, `${n} 个数，先一直对半拆。每往下一层，段长减半。`, {});
        const sort = (lo, hi, d) => {
          if (lo >= hi) { ok.add(a[lo].id); R.step('base', `只剩 ${a[lo].v} 一个数，天然有序。`, { g: [d, lo], v: { lo, hi, mid: undefined } }); return; }
          const mid = lo + ((hi - lo) >> 1);
          for (let i = lo; i <= hi; i++) a[i].d = d + 1;
          groups = groups.concat([{ lo, hi: mid, d: d + 1 }, { lo: mid + 1, hi, d: d + 1 }]);
          R.step('split', `把 [${lo}, ${hi}] 从中间拆成 [${lo}, ${mid}] 和 [${mid + 1}, ${hi}]。`, { k: 'new', v: { lo, mid, hi } });
          sort(lo, mid, d + 1); sort(mid + 1, hi, d + 1);
          let i = lo, j = mid + 1, k = lo; const out = [], src = a.slice();
          R.step('merge', `[${lo}, ${mid}] 和 [${mid + 1}, ${hi}] 都有序了，开始合并。`, { k: 'key', v: { lo, mid, hi, i, j, k }, hl: { [src[i].id]: 'cmp', [src[j].id]: 'cmp' }, g: [d, lo] });
          while (i <= mid && j <= hi) {
            const L = src[i], Q = src[j], left = L.v <= Q.v, t = left ? L : Q;
            t.x = k; t.d = d; out.push(t); ok.add(t.id); left ? i++ : j++;
            R.step('take', `队头 ${L.v} 和 ${Q.v}，${L.v === Q.v ? '一样大，先取左边的（稳定）' : `${t.v} 更小，先上去`}。`, { k: 'cmp', v: { i, j, k: k + 1 }, hl: { [L.id]: 'cmp', [Q.id]: 'cmp', [t.id]: 'cur' }, g: [d, lo] });
            k++;
          }
          const rest = [];
          while (i <= mid) { const t = src[i++]; t.x = k++; t.d = d; out.push(t); rest.push(t); }
          while (j <= hi) { const t = src[j++]; t.x = k++; t.d = d; out.push(t); rest.push(t); }
          R.step('rest', `有一边取完了，剩下的 ${rest.map((x) => x.v).join('、')} 整段接上。`, { v: { i, j, k }, hl: Object.fromEntries(rest.map((x) => [x.id, 'cur'])), g: [d, lo] });
          out.forEach((t, q) => (a[lo + q] = t));
          groups = groups.filter((g) => !(g.d > d && g.lo >= lo && g.hi <= hi));
          R.step('copy', `tmp 复制回原数组，[${lo}, ${hi}] 整段有序。`, { k: 'key', v: { i: undefined, j: undefined, k: undefined }, g: [d, lo] });
        };
        sort(0, n - 1, 0);
        R.step(null, '最后一次合并回到了原数组，排序完成。', { k: 'ok', v: { lo: undefined, mid: undefined, hi: undefined } });
        return a.map((x) => x.v);
      },
    }],
  });

  AF.add({
    id: 'heapsort', title: '堆排序', cat: 'sort', tags: ['不稳定', '原地', 'O(n log n)'],
    brief: '把数组看成一棵完全二叉树，先整理成大顶堆；然后反复把堆顶（最大值）换到末尾，再修复剩下的堆。',
    key: '==建大顶堆 → 堆顶换到末尾 → 堆缩小一格并下沉==，重复 n-1 次。',
    idea: `
      数组下标和完全二叉树天然对应：节点 \`i\` 的左孩子是 \`2i + 1\`，右孩子是 \`2i + 2\`。

      1. **建堆**：从最后一个非叶子节点 \`n/2 - 1\` 往前，每个节点做一次下沉。
      2. **排序**：堆顶是最大值，和堆的最后一个元素交换，它就归位了；堆的大小减一，新堆顶下沉修复。

      **下沉**：和较大的孩子比，比孩子小就交换，继续往下，直到不比孩子小。

      > 升序要用**大顶堆**：每次取出的最大值正好放到数组末尾空出来的位置，不需要额外空间。
    `,
    cxh: '阶段', cx: [['建堆', 'O(n)', 'O(1)', '不是 O(n log n)，底层节点多但下沉距离短'], ['整体', 'O(n log n)', 'O(1)', '最好最坏都一样']],
    traps: ['下沉时要和**较大的**孩子交换，换成较小的那个会破坏堆。', '右孩子可能不存在，先判断 `c + 1 < n`。', '交换堆顶和末尾之后，下沉的范围要传新的堆大小，否则会把归位的数又翻出来。'],
    qa: [['为什么建堆是 O(n) 而不是 O(n log n)？', '一半的节点是叶子，不用下沉；倒数第二层最多沉 1 层，再上面 2 层……把“节点数 × 下沉层数”加起来收敛到 O(n)。'], ['堆排序也是 O(n log n) 且原地，为什么不如快排常用？', '堆的父子节点在内存里离得远，访问跳跃，缓存命中率低；而且交换次数更多，常数大。'], ['找最大的 k 个数，用大顶堆还是小顶堆？', '用大小为 k 的**小顶堆**：堆顶是第 k 大，新数比堆顶大才进堆。O(n log k)。']],
    rel: ['heap', 'lc215', 'selection'],
    demos: [{
      name: '堆排序', ...common, inputs: [{ ...input[0], def: [4, 10, 3, 5, 1, 8, 7], max: 11 }], gen: () => ({ nums: U.ints(U.rnd(6, 8), 1, 40) }),
      code: J`
void heapSort(int[] a) {
    int n = a.length;
    for (int i = n / 2 - 1; i >= 0; i--) {
        siftDown(a, i, n);                    //@build
    }
    for (int end = n - 1; end > 0; end--) {
        swap(a, 0, end);                      //@out
        siftDown(a, 0, end);                  //@fix
    }
}                                             //@end

void siftDown(int[] a, int i, int n) {
    while (2 * i + 1 < n) {                   //@leaf
        int c = 2 * i + 1;                    //@child
        if (c + 1 < n && a[c + 1] > a[c]) {   //@child
            c++;                              //@child
        }
        if (a[i] >= a[c]) break;              //@stop
        swap(a, i, c);                        //@swap
        i = c;                                //@swap
    }
}

void swap(int[] a, int i, int j) {
    int t = a[i]; a[i] = a[j]; a[j] = t;
}`,
      run(R, { nums }) {
        const a = nums.slice(), n = a.length, ids = a.map((_, i) => i); let size = n; const done = new Set();
        const swap = (i, j) => { [a[i], a[j]] = [a[j], a[i]]; [ids[i], ids[j]] = [ids[j], ids[i]]; };
        R.draw((h) => [
          V.heap(a, { ids, size, cap: n, hl: h.hl }),
          V.arr(a, { ids, id: 'ar', w: 44, h: 40, hl: (i) => (done.has(i) ? 'ok' : (h.hl && h.hl[i]) || ''), arc: h.arc, win: size > 0 ? { l: 0, r: size - 1, c: 'b', label: '堆' } : null }),
        ]);
        const sift = (i, m) => {
          for (;;) {
            let c = 2 * i + 1;
            if (c >= m) { R.step('leaf', `${a[i]} 没有孩子了，停在这里。`, { hl: { [i]: 'vis' }, v: { i } }); return; }
            const two = c + 1 < m;
            if (two && a[c + 1] > a[c]) c++;
            R.step('child', `${a[i]} 的${two ? `两个孩子里较大的是 ${a[c]}` : `孩子只有 ${a[c]}`}。`, { k: 'cmp', v: { i, c }, hl: { [i]: 'cur', [c]: 'cmp' } });
            if (a[i] >= a[c]) { R.step('stop', `${a[i]} 不比 ${a[c]} 小，已经满足大顶堆。`, { hl: { [i]: 'vis', [c]: 'vis' } }); return; }
            swap(i, c);
            R.step('swap', `${a[c]} 比 ${a[i]} 小，**下沉一层**。`, { k: 'swap', hl: { [c]: 'cur', [i]: 'cmp' }, arc: { [i]: 34, [c]: -22 }, v: { i: c } });
            i = c;
          }
        };
        R.step(null, '上面是树，下面是数组，它们是同一份数据的两种看法。', { v: { n } });
        for (let i = (n >> 1) - 1; i >= 0; i--) { R.step('build', `建堆：从后往前，让 ${a[i]} 下沉到合适的位置。`, { k: 'new', hl: { [i]: 'cur' }, v: { i } }); sift(i, n); }
        for (let end = n - 1; end > 0; end--) {
          swap(0, end); size = end; done.add(end);
          R.step('out', `堆顶 ${a[end]} 是当前最大值，换到末尾，**归位**。堆缩小到 ${end} 个。`, { k: 'key', arc: { 0: 44, [end]: -26 }, hl: { 0: 'cur' }, v: { end, i: 0, c: undefined } });
          if (end > 1) R.step('fix', `新堆顶 ${a[0]} 可能太小，让它下沉。`, { hl: { 0: 'cur' } });
          sift(0, end);
        }
        size = 0; done.add(0);
        R.step('end', '堆空了，数组从小到大排好了。', { k: 'ok', v: { i: undefined, c: undefined, end: undefined } });
        return a;
      },
    }],
  });

  AF.add({
    id: 'counting', title: '计数排序', cat: 'sort', tags: ['稳定', '非比较', 'O(n + k)'],
    brief: '不比较大小，直接数每个值出现几次，再按次数把它们摆回去。适合取值范围很小的整数。',
    key: '==数个数 → 前缀和 → 从后往前放==。前缀和告诉你“不大于 x 的有几个”，也就是 x 该放到哪。',
    idea: `
      1. \`count[v]\` 记录值 v 出现了几次。
      2. 对 \`count\` 做前缀和。这时 \`count[v]\` 的意思变成“小于等于 v 的数有几个”，所以最后一个 v 应该放在下标 \`count[v] - 1\`。
      3. **从后往前**扫原数组，每放一个就把 \`count[v]\` 减一。从后往前是为了稳定。

      > 比较排序最快只能到 O(n log n)。计数排序不做比较，所以能突破这个下限，代价是空间和取值范围 k 成正比。
    `,
    cxh: '情况', cx: [['全部', 'O(n + k)', 'O(n + k)', 'k 是取值范围']],
    traps: ['最后一步要**倒着扫**，正着扫会让相等元素的顺序反过来。', '数据有负数时，用 `v - min` 当下标。', '取值范围远大于 n 时（比如 3 个数但最大是 10 亿）不要用它。'],
    qa: [['计数排序为什么要倒序填结果？', '前缀和给出的是相等元素里**最后一个**的位置。倒着扫，原数组中靠后的先放到靠后的位置，相对顺序不变。'], ['为什么比较排序的下限是 O(n log n)？', 'n 个数有 n! 种排列，每次比较最多把可能性减半，至少要 log₂(n!) ≈ n log n 次比较才能确定是哪一种。']],
    rel: ['radix', 'bucket', 'lc75'],
    demos: [{
      name: '计数排序', inputs: [{ key: 'nums', type: 'ints', def: [4, 2, 2, 5, 3, 0, 4, 2], min: 2, max: 10, lo: 0, hi: 7 }], gen: () => ({ nums: U.ints(U.rnd(6, 9), 0, 7) }), ref,
      presets: [['全都一样', { nums: [3, 3, 3, 3] }]],
      code: J`
int[] countingSort(int[] a) {
    int max = 0;
    for (int v : a) max = Math.max(max, v);   //@max
    int[] count = new int[max + 1];           //@max
    for (int v : a) count[v]++;               //@count
    for (int i = 1; i <= max; i++) {
        count[i] += count[i - 1];             //@prefix
    }
    int[] res = new int[a.length];            //@alloc
    for (int i = a.length - 1; i >= 0; i--) {
        res[--count[a[i]]] = a[i];            //@place
    }
    return res;                               //@end
}`,
      run(R, { nums }) {
        const n = nums.length, max = Math.max(...nums), count = Array(max + 1).fill(0), res = Array(n).fill(null); let show = false;
        R.draw((h) => [
          V.arr(nums, { label: 'a', w: 44, h: 44, hl: h.hl, ptr: h.ptr, idx: false }),
          V.arr(count, { id: 'ct', label: 'count', w: 44, h: 44, hl: h.ch, ptr: h.cp, sub: h.cs }),
          show ? V.arr(res, { id: 'rs', label: 'res', w: 44, h: 44, hl: h.rh, from: h.rf }) : null,
        ]);
        R.step('max', `最大值是 ${max}，开一个长度 ${max + 1} 的计数数组。它的**下标就是数值**。`, { v: { max } });
        nums.forEach((v, i) => { count[v]++; R.step('count', `遇到 ${v}，count[${v}] 加一，变成 ${count[v]}。`, { hl: { [i]: 'cur' }, ch: { [v]: 'cmp' }, ptr: { v: i } }); });
        for (let i = 1; i <= max; i++) { count[i] += count[i - 1]; R.step('prefix', `前缀和：小于等于 ${i} 的数一共有 ${count[i]} 个。`, { k: 'new', ch: { [i]: 'cur', [i - 1]: 'vis' }, cp: { i }, v: { i } }); }
        show = true;
        R.step('alloc', '准备结果数组，从后往前扫原数组。', { v: { i: undefined } });
        for (let i = n - 1; i >= 0; i--) {
          const v = nums[i]; count[v]--; res[count[v]] = v;
          R.step('place', `${v}：小于等于它的还有 ${count[v] + 1} 个，所以放到下标 **${count[v]}**，然后计数减一。`, { k: 'swap', hl: (x) => (x === i ? 'cur' : x > i ? 'dim' : ''), ptr: { i }, ch: { [v]: 'cmp' }, rh: { [count[v]]: 'cur' }, rf: { [count[v]]: 'a:' + i }, v: { i } });
        }
        R.step('end', '每个数都一步到位，没有做过一次大小比较。', { k: 'ok', rh: () => 'ok', v: { i: undefined } });
        return res;
      },
    }],
  });

  AF.add({
    id: 'bucket', title: '桶排序', cat: 'sort', tags: ['稳定', '非比较'],
    brief: '按数值范围分成几个桶，把数扔进对应的桶，桶内各自排好，再依次倒出来。',
    key: '==按范围分桶 → 桶内排序 → 依次倒出==。数据分布越均匀，越接近 O(n)。',
    idea: `
      1. 准备 k 个桶，每个桶负责一段取值范围，桶和桶之间天然有序。
      2. 把每个数放进它所属的桶。
      3. 每个桶内部用插入排序（桶里通常只有几个数，插入排序最合适）。
      4. 按桶的顺序拼起来。

      > 如果所有数都挤进同一个桶，就退化成了那个桶内用的排序算法。
    `,
    cxh: '情况', cx: [['均匀分布', 'O(n + k)', 'O(n + k)'], ['全挤在一个桶', 'O(n²)', 'O(n + k)', '桶内用插入排序时']],
    traps: ['算桶号时先乘后除：`v * k / (max + 1)`，除以 `max + 1` 才能保证最大值不会越界。', '桶内要用稳定的排序，整体才稳定。'],
    qa: [['计数、桶、基数三种排序有什么关系？', '计数排序是每个桶只装一种值的桶排序；基数排序是按每一位做一次（稳定的）桶排序。'], ['桶排序适合什么数据？', '取值范围已知、分布比较均匀的数据，也适合外部排序：每个桶写成一个文件，逐个读进内存排。']],
    rel: ['counting', 'radix', 'lc347'],
    demos: [{
      name: '桶排序', inputs: [{ key: 'nums', type: 'ints', def: [29, 25, 3, 49, 9, 37, 21, 43, 16], min: 2, max: 12, lo: 0, hi: 99 }], gen: () => ({ nums: U.ints(U.rnd(8, 11), 0, 60) }), ref,
      presets: [['挤在一个桶', { nums: [50, 1, 3, 2, 5, 4, 0] }]],
      code: J`
int[] bucketSort(int[] a) {
    int k = 5, max = 0;
    for (int v : a) max = Math.max(max, v);           //@init
    List<List<Integer>> buckets = new ArrayList<>();  //@init
    for (int i = 0; i < k; i++) {                     //@init
        buckets.add(new ArrayList<>());               //@init
    }
    for (int v : a) {
        buckets.get(v * k / (max + 1)).add(v);        //@drop
    }
    int p = 0;
    for (List<Integer> b : buckets) {
        Collections.sort(b); // 稳定排序               //@sort
        for (int v : b) a[p++] = v;                   //@pour
    }
    return a;                                         //@end
}`,
      run(R, { nums }) {
        const n = nums.length, k = 5, max = Math.max(...nums), B = U.range(k, () => []), out = nums.map(() => null); let phase = 0;
        const range = (j) => { const lo = Math.ceil((j * (max + 1)) / k), hi = Math.ceil(((j + 1) * (max + 1)) / k) - 1; return `${lo}~${hi}`; };
        R.draw((h) => [
          V.arr(phase ? out : nums, { id: phase ? 'o' : 'a', label: phase ? '结果' : 'a', w: 42, h: 42, idx: false, hl: h.hl, from: h.from, ptr: h.ptr }),
          V.tubes(B.map((b, j) => ({ t: range(j), c: h.bk === j ? 'cur' : '', items: b.map((x) => ({ k: 'v' + x.i, t: x.v, c: (h.bh && h.bh[x.i]) || (x.ok ? 'ok' : 'vis'), fk: h.fk === x.i ? 'a:' + x.i : null })) })), { cap: Math.max(4, Math.min(8, n)), w: 62, h: 28 }),
        ]);
        R.step('init', `最大值 ${max}，分成 ${k} 个桶，每个桶管一段范围。`, { v: { max, k } });
        nums.forEach((v, i) => { const j = Math.floor((v * k) / (max + 1)); B[j].push({ v, i }); R.step('drop', `${v} 属于 ${range(j)}，扔进第 ${j} 号桶。`, { k: 'step', hl: (x) => (x === i ? 'cur' : x < i ? 'dim' : ''), bk: j, bh: { [i]: 'cur' }, fk: i }); });
        phase = 1; let p = 0;
        B.forEach((b, j) => {
          if (!b.length) { R.step('sort', `第 ${j} 号桶是空的，跳过。`, { bk: j, hl: () => 'ok' }); return; }
          b.sort((x, y) => x.v - y.v || x.i - y.i); b.forEach((x) => (x.ok = 1));
          R.step('sort', `第 ${j} 号桶内部排好：${b.map((x) => x.v).join('、')}（最小的在桶底）。`, { k: 'key', bk: j, hl: () => 'ok' });
          const from = {}; const hl = {};
          b.forEach((x) => { from[p] = 'tb:v' + x.i; hl[p] = 'cur'; out[p++] = x.v; });
          B[j] = [];
          R.step('pour', '从桶底开始，依次倒进结果数组。', { k: 'swap', bk: j, from, hl: (i) => hl[i] || 'ok' });
        });
        R.step('end', '所有桶都倒空了，排序完成。', { k: 'ok', hl: () => 'ok' });
        return out;
      },
    }],
  });

  AF.add({
    id: 'radix', title: '基数排序', cat: 'sort', tags: ['稳定', '非比较', 'O(d·n)'],
    brief: '先按个位分到 0～9 号桶里再收回来，然后按十位、百位……每一位都来一遍。',
    key: '==从低位到高位，每一位做一次稳定的分桶==。最后一轮按最高位排，低位的顺序靠“稳定”保留了下来。',
    idea: `
      从最低位开始（LSD）：

      1. 看个位，把数放进对应的 0～9 号桶，再按桶号依次收回来。
      2. 看十位，再来一遍。因为收集时**先进先出**，十位相同的数会保持个位从小到大的顺序。
      3. 最高位处理完，数组就有序了。

      > 一定要从低位开始。最后处理的那一位决定大局，所以最高位放最后。
    `,
    cxh: '情况', cx: [['全部', 'O(d·(n + 10))', 'O(n + 10)', 'd 是最大数的位数']],
    traps: ['每个桶必须先进先出，否则前几轮的成果会被打乱。', '循环条件是 `max / exp > 0`，`exp` 每轮乘 10，注意接近 int 上限时会溢出。', '有负数时，要先整体加偏移量，或者把正负分开处理。'],
    qa: [['为什么从低位开始，而不是从高位？', '每一轮都会按当前位重新排，后面的轮次影响更大，所以要把最重要的最高位放在最后。低位的结果靠稳定性保留。'], ['基数排序一定比快排快吗？', '不一定。d 较大（比如 64 位整数）或 n 较小时，额外的分桶收集开销会让它更慢。']],
    rel: ['counting', 'bucket'],
    demos: [{
      name: '基数排序', inputs: [{ key: 'nums', type: 'ints', def: [170, 45, 75, 90, 802, 24, 2, 66], min: 2, max: 9, lo: 0, hi: 999 }], gen: () => ({ nums: U.ints(8, 0, 999) }), ref,
      presets: [['两位数', { nums: [53, 3, 54, 74, 14, 21, 99, 11] }]],
      code: J`
void radixSort(int[] a) {
    int max = Arrays.stream(a).max().getAsInt();     //@init
    List<Queue<Integer>> buckets = new ArrayList<>(); //@init
    for (int i = 0; i < 10; i++) buckets.add(new ArrayDeque<>()); //@init
    for (int exp = 1; max / exp > 0; exp *= 10) {    //@digit
        for (int v : a) {
            buckets.get(v / exp % 10).offer(v);      //@drop
        }
        int p = 0;
        for (Queue<Integer> q : buckets) {
            while (!q.isEmpty()) a[p++] = q.poll();  //@collect
        }
    }
}                                                    //@end`,
      run(R, { nums }) {
        let a = nums.map((v, i) => ({ v, i })); const max = Math.max(...nums), B = U.range(10, () => []); let gone = new Set(), exp = 1, w = String(max).length;
        const nm = (e) => ({ 1: '个位', 10: '十位', 100: '百位' }[e]);
        const show = (v) => String(v).padStart(w, '0');
        R.draw((h) => {
          const cells = a.map((x, i) => S.cell('v' + x.i, i * 62, 0, show(x.v), { w: 54, h: 40, c: gone.has(x.i) ? 'dim' : h.all || (h.cur === x.i ? 'cur' : ''), tag: h.dig ? nm(exp)[0] + '=' + (Math.floor(x.v / exp) % 10) : null })).filter((_, i) => !gone.has(a[i].i));
          const slots = a.map((_, i) => S.cell('sl' + i, i * 62, 0, '', { w: 54, h: 40, c: 'empty', z: 1 }));
          const tb = V.tubes(B.map((b, j) => ({ t: j, c: h.bk === j ? 'cur' : '', items: b.map((x) => ({ k: 'q' + x.i, t: show(x.v), c: h.cur === x.i ? 'cur' : 'vis', fk: h.fly === x.i ? 'v' + x.i : null })) })), { w: 50, h: 26, gap: 14, cap: 5 });
          return [AF.block([...slots, ...cells], { ext: [-30, -40, (a.length - 1) * 62 + 30, 24] }), tb];
        });
        R.step('init', `最大的数是 ${max}，有 ${w} 位，所以要分 ${w} 轮。`, { v: { max } });
        for (exp = 1; Math.floor(max / exp) > 0; exp *= 10) {
          R.step('digit', `这一轮看**${nm(exp)}**。`, { k: 'key', dig: 1, v: { exp } });
          for (const x of a) { const d = Math.floor(x.v / exp) % 10; B[d].push(x); gone.add(x.i); R.step('drop', `${x.v} 的${nm(exp)}是 ${d}，进 ${d} 号桶。`, { dig: 1, bk: d, cur: x.i, fly: x.i }); }
          const next = []; B.forEach((b) => next.push(...b)); a = next; B.forEach((b) => (b.length = 0)); gone = new Set();
          R.step('collect', `从 0 号桶到 9 号桶依次收回，每个桶先进先出。现在按${nm(exp)}${exp > 1 ? '以及更低位' : ''}有序了。`, { k: 'swap', all: 'vis' });
        }
        exp = 1;
        R.step('end', '最高位也处理完了，排序完成。', { k: 'ok', all: 'ok', v: { exp: undefined } });
        return a.map((x) => x.v);
      },
    }],
  });
})();

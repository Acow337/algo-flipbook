/* 力扣：矩阵 */
(function () {
  'use strict';
  const AF = window.AF, { V, S, U } = AF, J = String.raw;
  const matIn = (def, o = {}) => ({ key: 'matrix', type: 'json', label: '矩阵', def, min: 1, max: o.max || 6, check: (m) => (Array.isArray(m) && m.length <= (o.max || 6) && Array.isArray(m[0]) && m[0].length && m[0].length <= (o.max || 6) && m.every((r) => Array.isArray(r) && r.length === m[0].length && r.every((x) => Number.isInteger(x) && Math.abs(x) < 1000)) && (!o.sq || m.length === m[0].length) ? (o.extra ? o.extra(m) : '') : o.sq ? `要写成 n × n 的数字矩阵，n 最大 ${o.max || 6}` : `要写成每行一样长的数字矩阵，最大 ${o.max || 6} × ${o.max || 6}`) });
  const seq = (r, c) => U.range(r, (i) => U.range(c, (j) => i * c + j + 1));

  AF.add({
    id: 'lc54', no: 54, title: '螺旋矩阵', slug: 'spiral-matrix', diff: 'mid', cat: 'lc-mat', tags: ['矩阵', '模拟'],
    brief: '从左上角出发，顺时针一圈圈往里走，按经过的顺序输出矩阵里的所有数。',
    key: '==四条边界往里收==：走完上边 top++，走完右边 right--，走完下边 bottom--，走完左边 left++。',
    idea: `
      用四个变量围住“还没走过的区域”：\`top\`、\`bottom\`、\`left\`、\`right\`。

      每一圈走四段，**走完一段就把那条边界往里收**：

      1. 沿 top 行从左到右，然后 \`top++\`。
      2. 沿 right 列从上到下，然后 \`right--\`。
      3. 如果还有行，沿 bottom 行从右到左，然后 \`bottom--\`。
      4. 如果还有列，沿 left 列从下到上，然后 \`left++\`。

      边界交叉就结束。

      > 第 3、4 步前面的判断不能省：只剩一行时，走完上边就没了，不判断会倒着再走一遍。
    `,
    cx: [['边界收缩', 'O(m·n)', 'O(1)', '不算结果']],
    traps: ['走下边和左边之前，要检查 `top <= bottom`、`left <= right`。', '行数和列数可能不同，别默认是方阵。'],
    qa: [['为什么只有第 3、4 步需要额外判断？', '进入循环时已经保证至少有一行一列。走完上边和右边后，边界变了，剩下的可能已经是空的。'], ['还有什么写法？', '用方向数组加访问标记：一直往前走，撞墙或碰到走过的就右转。好写，但要 O(m·n) 的额外空间。']],
    rel: ['lc48', 'lc240'],
    demos: [{
      name: '一圈圈往里收', inputs: [matIn(seq(4, 5))], gen: () => ({ matrix: seq(U.rnd(2, 5), U.rnd(2, 5)) }), presets: [['只有一行', { matrix: [[1, 2, 3, 4]] }], ['竖长条', { matrix: seq(5, 2) }]],
      ref: ({ matrix: m }) => { const o = [], a = m.map((r) => r.slice()); while (a.length) { o.push(...a.shift()); a.forEach((r) => r.length && o.push(r.pop())); if (a.length) o.push(...a.pop().reverse()); for (let i = a.length - 1; i >= 0; i--) if (a[i].length) o.push(a[i].shift()); while (a.length && !a[0].length) a.shift(); } return o; },
      code: J`
class Solution {
    public List<Integer> spiralOrder(int[][] matrix) {
        List<Integer> res = new ArrayList<>();
        int top = 0, bottom = matrix.length - 1;                   //@init
        int left = 0, right = matrix[0].length - 1;                //@init
        while (top <= bottom && left <= right) {
            for (int c = left; c <= right; c++) res.add(matrix[top][c]);     //@top
            top++;                                                 //@topIn
            for (int r = top; r <= bottom; r++) res.add(matrix[r][right]);   //@right
            right--;                                               //@rightIn
            if (top <= bottom) {
                for (int c = right; c >= left; c--) res.add(matrix[bottom][c]); //@bottom
                bottom--;                                          //@bottomIn
            }
            if (left <= right) {
                for (int r = bottom; r >= top; r--) res.add(matrix[r][left]);   //@left
                left++;                                            //@leftIn
            }
        }
        return res;                                                //@end
    }
}`,
      run(R, { matrix: m }) {
        const path = [], res = []; let t = 0, b = m.length - 1, l = 0, r = m[0].length - 1; const seen = {};
        R.draw((h) => [V.grid(m, { w: 50, h: 44, gap: 6, hl: (i, j) => (h.at && h.at[0] === i && h.at[1] === j ? 'cur' : seen[i + ',' + j] ? 'vis' : ''), path: path.slice(), boxes: t <= b && l <= r ? [{ id: 'bd', r1: t, c1: l, r2: b, c2: r, c: 'line' }] : [] }), V.chips(res, { id: 'rs', label: '输出', c: 'vis', w: 32, h: 30, fs: 14, gap: 5, maxW: 420, round: 6 })]);
        const B = () => ({ top: t, bottom: b, left: l, right: r });
        R.step('init', '虚线框住的是还没走过的区域。', { v: B() });
        const seg = (list, tag, name) => list.forEach(([i, j], k) => { path.push([i, j]); res.push(m[i][j]); seen[i + ',' + j] = 1; R.step(tag, k ? `${name}走到 ${m[i][j]}。` : `**${name}**走，先到 ${m[i][j]}。`, { at: [i, j] }); });
        while (t <= b && l <= r) {
          seg(U.range(r - l + 1, (k) => [t, l + k]), 'top', '沿上边往右'); t++; R.step('topIn', '上边走完了，top 往下收一行。', { k: 'swap', v: B() });
          if (t <= b) seg(U.range(b - t + 1, (k) => [t + k, r]), 'right', '沿右边往下'); r--; R.step('rightIn', '右边走完了，right 往左收一列。', { k: 'swap', v: B() });
          if (t <= b) { if (l <= r) seg(U.range(r - l + 1, (k) => [b, r - k]), 'bottom', '沿下边往左'); b--; R.step('bottomIn', '下边走完了，bottom 往上收一行。', { k: 'swap', v: B() }); }
          if (l <= r) { if (t <= b) seg(U.range(b - t + 1, (k) => [b - k, l]), 'left', '沿左边往上'); l++; R.step('leftIn', '左边走完了，left 往右收一列。', { k: 'swap', v: B() }); }
        }
        R.step('end', `边界交叉，全部走完，一共 ${res.length} 个数。`, { k: 'ok' });
        return res;
      },
    }],
  });

  AF.add({
    id: 'lc48', no: 48, title: '旋转图像', slug: 'rotate-image', diff: 'mid', cat: 'lc-mat', tags: ['矩阵', '数学'],
    brief: '把一个 n × n 的矩阵顺时针旋转 90 度，要求直接在原矩阵上改。',
    key: '==先沿对角线翻，再每行左右翻==。两次翻转等于一次旋转。',
    idea: `
      直接推公式：(i, j) 旋转后到 (j, n-1-i)。一个个绕着换容易写错。

      拆成两步就简单了：

      1. **沿主对角线翻转**（转置）：(i, j) → (j, i)，行变成列。
      2. **每一行左右翻转**：(j, i) → (j, n-1-i)。

      两步合起来正好是 (i, j) → (j, n-1-i)。

      > 逆时针 90 度：先转置，再**上下**翻。180 度：左右翻一次，上下翻一次。
    `,
    cx: [['两次翻转', 'O(n²)', 'O(1)']],
    traps: ['转置时内层循环从 `j = i + 1` 开始，只处理一半。全部交换两遍就又换回去了。'],
    qa: [['怎么推出“转置 + 左右翻”？', '目标是 (i, j) → (j, n-1-i)。转置得到 (j, i)，再把第二个坐标 i 变成 n-1-i，就是左右翻。'], ['逆时针旋转 90 度怎么做？', '目标是 (i, j) → (n-1-j, i)。转置得到 (j, i)，再把第一个坐标翻转，就是上下翻。']],
    rel: ['lc54', 'lc189'],
    demos: [{
      name: '转置再左右翻', inputs: [matIn(seq(4, 4), { sq: 1, max: 5 })], gen: () => { const n = U.rnd(2, 4); return { matrix: seq(n, n) }; }, presets: [['3 × 3', { matrix: seq(3, 3) }]],
      ref: ({ matrix: m }) => m[0].map((_, j) => m.map((r) => r[j]).reverse()),
      code: J`
class Solution {
    public void rotate(int[][] matrix) {
        int n = matrix.length;
        for (int i = 0; i < n; i++)                  //@t
            for (int j = i + 1; j < n; j++) {
                int t = matrix[i][j];                //@swap
                matrix[i][j] = matrix[j][i];         //@swap
                matrix[j][i] = t;                    //@swap
            }
        for (int[] row : matrix)                     //@f
            for (int l = 0, r = n - 1; l < r; l++, r--) {
                int t = row[l];                      //@flip
                row[l] = row[r];                     //@flip
                row[r] = t;                          //@flip
            }
    }                                                //@end
}`,
      run(R, { matrix: m }) {
        const n = m.length, ids = U.range(n, (i) => U.range(n, (j) => i * n + j)), C = ['disk0', 'disk1', 'disk2', 'disk3', 'disk4'];
        R.draw((h) => { const b = V.grid(m, { w: 54, gap: 7, ids, hl: (i, j) => C[Math.floor(ids[i][j] / n)] + (h.hl && h.hl[i + ',' + j] ? ' hot' : ''), arc: 1 }); if (h.diag) b.shapes.push(S.link('dg', -32, -32, (n - 1) * 61 + 32, (n - 1) * 61 + 32, { c: 'guide', z: 3 })); if (h.mid) b.shapes.push(S.link('dg', ((n - 1) / 2) * 61, -34, ((n - 1) / 2) * 61, (n - 1) * 61 + 34, { c: 'guide', z: 3 })); b.ext = [-40, -40, (n - 1) * 61 + 40, (n - 1) * 61 + 40]; return [b]; });
        R.step(null, '同一种颜色原来是同一行。顺时针转 90 度后，它们应该变成同一列。', { v: { n } });
        R.step('t', '**第一步：沿对角线翻**。对角线上的不动，两侧的互换。', { k: 'key', diag: 1 });
        for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { [m[i][j], m[j][i]] = [m[j][i], m[i][j]]; [ids[i][j], ids[j][i]] = [ids[j][i], ids[i][j]]; R.step('swap', `(${i}, ${j}) 和 (${j}, ${i}) 互换。`, { k: 'swap', diag: 1, hl: { [i + ',' + j]: 1, [j + ',' + i]: 1 }, v: { i, j } }); }
        R.step('f', '行已经变成了列，但左右是反的。**第二步：每行左右翻**。', { k: 'key', mid: 1, v: { i: undefined, j: undefined } });
        for (let i = 0; i < n; i++) for (let l = 0, r = n - 1; l < r; l++, r--) { [m[i][l], m[i][r]] = [m[i][r], m[i][l]]; [ids[i][l], ids[i][r]] = [ids[i][r], ids[i][l]]; R.step('flip', `第 ${i} 行，${m[i][r]} 和 ${m[i][l]} 互换。`, { k: 'swap', mid: 1, hl: { [i + ',' + l]: 1, [i + ',' + r]: 1 }, v: { l, r } }); }
        R.step('end', '每种颜色都从横的变成了竖的，旋转完成。', { k: 'ok', v: { l: undefined, r: undefined } });
        return m;
      },
    }],
  });

  AF.add({
    id: 'lc240', no: 240, title: '搜索二维矩阵 II', short: '搜索二维矩阵', slug: 'search-a-2d-matrix-ii', diff: 'mid', cat: 'lc-mat', tags: ['矩阵', '二分'],
    brief: '矩阵每行从左到右变大，每列从上到下变大。判断 target 在不在里面。',
    key: '==站在右上角==：比它大的在下面，比它小的在左边。每走一步排除一整行或一整列。',
    idea: `
      从左上角开始不行：往右往下都变大，不知道该走哪边。

      站在**右上角**就不一样：往左变小，往下变大，像一棵二叉搜索树的根。

      - 当前数比 target 大：它下面的更大，这一列都不可能，**左移一列**。
      - 当前数比 target 小：它左边的更小，这一行都不可能，**下移一行**。

      每一步排除一行或一列，最多走 m + n 步。从左下角出发也可以。
    `,
    cx: [['右上角出发', 'O(m + n)', 'O(1)'], ['每行二分', 'O(m log n)', 'O(1)']],
    traps: ['和 LC 74 不同：这题上一行的末尾不一定小于下一行的开头，不能当成一维数组二分。'],
    qa: [['为什么从右上角或左下角开始，不能从左上角？', '左上角往两个方向都变大，没法排除任何一边。右上角两个方向一大一小，每次比较都能确定往哪走。'], ['怎么理解“排除一整列”？', '当前是这一列还没排除的部分里最小的（最上面），它都比 target 大，下面的就更大。']],
    rel: ['binsearch', 'lc54', 'bst'],
    demos: [{
      name: '走楼梯', inputs: [matIn([[1, 4, 7, 11, 15], [2, 5, 8, 12, 19], [3, 6, 9, 16, 22], [10, 13, 14, 17, 24], [18, 21, 23, 26, 30]], { extra: (m) => (m.every((r, i) => r.every((x, j) => (!j || r[j - 1] <= x) && (!i || m[i - 1][j] <= x))) ? '' : '每行每列都要从小到大') }), { key: 'target', type: 'int', def: 14, min: -999, max: 999 }], gen: () => { const m = U.range(5, () => Array(5).fill(0)); for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) m[i][j] = Math.max(i ? m[i - 1][j] : 0, j ? m[i][j - 1] : 0) + U.rnd(1, 4); return { matrix: m, target: Math.random() < 0.7 ? m[U.rnd(0, 4)][U.rnd(0, 4)] : U.rnd(1, 30) }; }, presets: [['找不到', { target: 20 }]],
      ref: ({ matrix, target }) => matrix.some((r) => r.includes(target)),
      code: J`
class Solution {
    public boolean searchMatrix(int[][] matrix, int target) {
        int r = 0, c = matrix[0].length - 1;          // 右上角 //@init
        while (r < matrix.length && c >= 0) {
            if (matrix[r][c] == target) return true;  //@hit
            if (matrix[r][c] > target) c--;           //@left
            else r++;                                 //@down
        }
        return false;                                 //@miss
    }
}`,
      run(R, { matrix: m, target }) {
        let r = 0, c = m[0].length - 1; const path = [];
        R.draw((h) => [V.grid(m, { w: 50, h: 46, gap: 6, hl: (i, j) => (h.at && h.at[0] === i && h.at[1] === j ? h.c || 'cur' : h.kill && h.kill(i, j) ? 'cmp' : i < r || j > c ? 'dim' : ''), path: path.slice(), title: `找 ${target}` })]);
        path.push([r, c]); R.step('init', `从右上角 ${m[r][c]} 出发，目标是 ${target}。`, { at: [r, c], v: { target, r, c } });
        while (r < m.length && c >= 0) {
          const x = m[r][c]; if (x === target) { R.step('hit', `找到了，在第 ${r} 行第 ${c} 列，一共走了 ${path.length} 步。`, { k: 'ok', at: [r, c], c: 'ok' }); return true; }
          const R0 = r, C0 = c;
          if (x > target) { R.step('left', `${x} > ${target}，它下面的更大，**这一列都不可能**，往左走。`, { k: 'cmp', at: [r, c], kill: (i, j) => j === C0 && i >= R0 }); c--; }
          else { R.step('down', `${x} < ${target}，它左边的更小，**这一行都不可能**，往下走。`, { k: 'cmp', at: [r, c], kill: (i, j) => i === R0 && j <= C0 }); r++; }
          if (r < m.length && c >= 0) { path.push([r, c]); R.step(null, `来到 ${m[r][c]}。`, { at: [r, c], v: { r, c } }); }
        }
        R.step('miss', `走出了边界，${target} 不在矩阵里。`, { k: 'bad', v: { r, c } });
        return false;
      },
    }],
  });
})();

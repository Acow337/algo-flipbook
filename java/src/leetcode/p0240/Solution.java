package leetcode.p0240;

import java.util.*;

// 240. 搜索二维矩阵 II：走楼梯
// https://leetcode.cn/problems/search-a-2d-matrix-ii/
// 站在右上角：比它大的在下面，比它小的在左边。每走一步排除一整行或一整列。
class Solution {
    public boolean searchMatrix(int[][] matrix, int target) {
        int r = 0, c = matrix[0].length - 1;  // 右上角
        while (r < matrix.length && c >= 0) {
            if (matrix[r][c] == target) return true;
            if (matrix[r][c] > target) c--;
            else r++;
        }
        return false;
    }
}

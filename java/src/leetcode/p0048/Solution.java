package leetcode.p0048;

import java.util.*;

// 48. 旋转图像：转置再左右翻
// https://leetcode.cn/problems/rotate-image/
// 先沿对角线翻，再每行左右翻。两次翻转等于一次旋转。
class Solution {
    public void rotate(int[][] matrix) {
        int n = matrix.length;
        for (int i = 0; i < n; i++)
            for (int j = i + 1; j < n; j++) {
                int t = matrix[i][j];
                matrix[i][j] = matrix[j][i];
                matrix[j][i] = t;
            }
        for (int[] row : matrix)
            for (int l = 0, r = n - 1; l < r; l++, r--) {
                int t = row[l];
                row[l] = row[r];
                row[r] = t;
            }
    }
}

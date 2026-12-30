package basics.prefix;

import java.util.*;

// 前缀和与差分：前缀和：查一段的和
// 前缀和：sum(l..r) = s[r+1] - s[l]。差分：d[l] += x，d[r+1] -= x，最后求一遍前缀和还原。
class Demo {
    int rangeSum(int[] nums, int l, int r) {
        int[] s = new int[nums.length + 1];
        for (int i = 0; i < nums.length; i++)
            s[i + 1] = s[i] + nums[i];
        return s[r + 1] - s[l];
    }
}

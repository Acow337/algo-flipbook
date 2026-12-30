package templates;

import java.util.*;

// 前缀和 + 哈希表。两个前缀和相减，就是中间那一段。先查再放。
class PrefixSum {
    int countSum(int[] a, int k) {
        Map<Integer, Integer> seen = new HashMap<>();
        seen.put(0, 1);                     // 一个都不取
        int sum = 0, ans = 0;
        for (int x : a) {
            sum += x;
            ans += seen.getOrDefault(sum - k, 0);
            seen.merge(sum, 1, Integer::sum);
        }
        return ans;
    }
}

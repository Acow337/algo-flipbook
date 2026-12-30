package templates;

import java.util.*;

// 滑动窗口。右边进一个，不合法就从左边出，合法时更新答案。
class SlidingWindow {
    int longestUnique(String s) {
        int[] cnt = new int[128];
        int best = 0;
        for (int l = 0, r = 0; r < s.length(); r++) {
            cnt[s.charAt(r)]++;             // 右边进
            while (cnt[s.charAt(r)] > 1)    // 不合法
                cnt[s.charAt(l++)]--;       // 左边出
            best = Math.max(best, r - l + 1);
        }
        return best;
    }
}

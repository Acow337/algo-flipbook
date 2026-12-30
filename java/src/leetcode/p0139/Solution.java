package leetcode.p0139;

import java.util.*;

// 139. 单词拆分：在缝隙里插旗
// https://leetcode.cn/problems/word-break/
// dp[i]：前 i 个字符能不能拼出来。找一个断点 j：前 j 个能拼，而且 j 到 i 正好是个单词。
class Solution {
    public boolean wordBreak(String s, List<String> wordDict) {
        Set<String> dict = new HashSet<>(wordDict);
        boolean[] dp = new boolean[s.length() + 1];  // 前 i 个能不能拼
        dp[0] = true;
        for (int i = 1; i <= s.length(); i++)
            for (int j = 0; j < i; j++)
                if (dp[j] && dict.contains(s.substring(j, i))) {
                    dp[i] = true;
                    break;
                }
        return dp[s.length()];
    }
}

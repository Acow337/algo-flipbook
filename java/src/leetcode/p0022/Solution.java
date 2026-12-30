package leetcode.p0022;

import java.util.*;

// 22. 括号生成：两条规则
// https://leetcode.cn/problems/generate-parentheses/
// 左括号没用完就能放；右括号比左括号少才能放。守住这两条，走到底的都合法。
class Solution {
    private final List<String> res = new ArrayList<>();
    private final StringBuilder sb = new StringBuilder();

    public List<String> generateParenthesis(int n) {
        dfs(0, 0, n);
        return res;
    }

    private void dfs(int open, int close, int n) {  // 已放的左、右括号数
        if (sb.length() == 2 * n) {
            res.add(sb.toString());
            return;
        }
        if (open < n) {
            sb.append('(');
            dfs(open + 1, close, n);
            sb.deleteCharAt(sb.length() - 1);
        }
        if (close < open) {
            sb.append(')');
            dfs(open, close + 1, n);
            sb.deleteCharAt(sb.length() - 1);
        }
    }
}

package leetcode.p0394;

import java.util.*;

// 394. 字符串解码：一层一层展开
// https://leetcode.cn/problems/decode-string/
// 碰到 [，把外面的半成品和重复次数存进栈，进去重新开始；碰到 ]，取出来拼上。
class Solution {
    public String decodeString(String s) {
        Deque<Integer> nums = new ArrayDeque<>();
        Deque<StringBuilder> strs = new ArrayDeque<>();
        StringBuilder cur = new StringBuilder();
        int k = 0;
        for (char c : s.toCharArray()) {
            if (Character.isDigit(c)) {
                k = k * 10 + (c - '0');
            } else if (c == '[') {
                nums.push(k);
                strs.push(cur);
                k = 0;
                cur = new StringBuilder();
            } else if (c == ']') {
                int times = nums.pop();
                StringBuilder prev = strs.pop();
                for (int i = 0; i < times; i++) prev.append(cur);
                cur = prev;
            } else {
                cur.append(c);
            }
        }
        return cur.toString();
    }
}

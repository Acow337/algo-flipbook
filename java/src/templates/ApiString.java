package templates;

import java.util.*;

// 字符串
class ApiString {
    void demo(String s, int l, int r, List<String> words) {
        char ch = s.charAt(l);
        int k = ch - 'a';                   // 字母变下标 0 到 25
        char[] cs = s.toCharArray();
        String sub = s.substring(l, r);     // 左闭右开，O(r - l)

        StringBuilder sb = new StringBuilder();
        sb.append(ch).append(k);
        sb.deleteCharAt(sb.length() - 1);   // 回溯时删掉最后一个
        sb.reverse();
        String t = sb.toString();
        String joined = String.join(",", words);
    }
}

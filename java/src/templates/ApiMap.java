package templates;

import java.util.*;

// 哈希表
class ApiMap {
    void demo(String s, String key) {
        Map<String, Integer> cnt = new HashMap<>();
        cnt.merge(s, 1, Integer::sum);      // 次数加 1
        int c = cnt.getOrDefault(s, 0);     // 没有就当 0

        Map<String, List<String>> groups = new HashMap<>();
        groups.computeIfAbsent(key, k -> new ArrayList<>()).add(s);

        for (Map.Entry<String, Integer> e : cnt.entrySet())
            System.out.println(e.getKey() + " " + e.getValue());
    }
}

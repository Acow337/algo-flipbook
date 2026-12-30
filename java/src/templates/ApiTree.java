package templates;

import java.util.*;

// 有序表
class ApiTree {
    void demo(int x, String s) {
        TreeMap<Integer, String> map = new TreeMap<>();
        map.put(x, s);
        Integer lo = map.floorKey(x);       // 不超过 x 的最大键
        Integer hi = map.ceilingKey(x);     // 不小于 x 的最小键
        int first = map.firstKey(), last = map.lastKey();
        map.pollFirstEntry();               // 取出最小的

        TreeSet<Integer> set = new TreeSet<>();
        set.add(x);
        Integer less = set.lower(x);        // 严格小于 x
    }
}

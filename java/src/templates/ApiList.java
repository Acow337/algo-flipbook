package templates;

import java.util.*;

// 动态数组
class ApiList {
    void demo(int x) {
        List<Integer> list = new ArrayList<>();
        list.add(x);                        // 加到末尾，均摊 O(1)
        list.add(0, x);                     // 插到最前，O(n)
        int v = list.get(0);                // O(1)
        list.set(0, x);                     // 改
        list.remove(list.size() - 1);       // 删末尾 O(1)
        Collections.sort(list);
        Collections.reverse(list);
        int[] arr = list.stream().mapToInt(i -> i).toArray();
    }
}

package templates;

import java.util.*;

// 集合
class ApiSet {
    void demo(int x) {
        Set<Integer> seen = new HashSet<>();
        if (!seen.add(x))                   // add 返回 false：早就有了
            System.out.println("重复");
        boolean has = seen.contains(x);
        seen.remove(x);
    }
}

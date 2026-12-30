package basics.recursion;

import java.util.*;

// 递归与汉诺塔：搬盘子
// 写递归只想三件事：这个函数做什么、什么时候停、怎么用更小的自己拼出答案。不要在脑子里一层层展开。
class Demo {
    List<String> hanoi(int n) {
        List<String> steps = new ArrayList<>();
        move(n, 'A', 'B', 'C', steps);
        return steps;
    }

    /** 把 a 上面的 n 个盘子，借助 b，搬到 c */
    void move(int n, char a, char b, char c, List<String> steps) {
        if (n == 1) {
            steps.add(a + "->" + c);
            return;
        }
        move(n - 1, a, c, b, steps);
        steps.add(a + "->" + c);
        move(n - 1, b, a, c, steps);
    }
}

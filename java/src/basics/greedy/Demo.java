package basics.greedy;

import java.util.*;

// 贪心：活动安排：会议室
// 按结束时间排序，能接上就选。贪心的难点不是写代码，是证明“局部最优能得到全局最优”。
class Demo {
    int maxMeetings(int[][] meetings) {
        int[][] a = meetings.clone();
        Arrays.sort(a, (x, y) -> Integer.compare(x[1], y[1]));
        int count = 0, end = Integer.MIN_VALUE;
        for (int[] m : a) {
            if (m[0] >= end) {
                count++;
                end = m[1];
            }
        }
        return count;
    }
}

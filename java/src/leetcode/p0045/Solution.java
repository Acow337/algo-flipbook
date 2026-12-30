package leetcode.p0045;

import java.util.*;

// 45. 跳跃游戏 II：一段一段扩
// https://leetcode.cn/problems/jump-game-ii/
// 像 BFS 一样一段一段往外扩：这一跳能落在一段范围里，走完这段，下一跳的范围也就知道了。
class Solution {
    public int jump(int[] nums) {
        int steps = 0, end = 0, far = 0;
        for (int i = 0; i < nums.length - 1; i++) {  // 不含最后一格
            far = Math.max(far, i + nums[i]);
            if (i == end) {  // 这一段看完了
                steps++;
                end = far;
            }
        }
        return steps;
    }
}

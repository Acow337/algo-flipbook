package leetcode.p0055;

import java.util.*;

// 55. 跳跃游戏：青蛙过河
// https://leetcode.cn/problems/jump-game/
// 不关心怎么跳，只维护目前最远能到哪里。走到的每一格都在范围内，就继续刷新。
class Solution {
    public boolean canJump(int[] nums) {
        int far = 0;  // 目前最远能到
        for (int i = 0; i < nums.length; i++) {
            if (i > far) return false;  // 这格到不了
            far = Math.max(far, i + nums[i]);
            if (far >= nums.length - 1) return true;
        }
        return true;
    }
}

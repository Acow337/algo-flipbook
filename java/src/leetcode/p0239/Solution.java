package leetcode.p0239;

import java.util.*;

// 239. 滑动窗口最大值：单调队列
// https://leetcode.cn/problems/sliding-window-maximum/
// 单调队列：新来的比队尾大，队尾就永远没机会了，直接踢掉。队头始终是当前最大。
class Solution {
    public int[] maxSlidingWindow(int[] nums, int k) {
        int n = nums.length;
        int[] res = new int[n - k + 1];
        Deque<Integer> q = new ArrayDeque<>(); // 存下标，数值从大到小
        for (int i = 0; i < n; i++) {
            if (!q.isEmpty() && q.peekFirst() <= i - k)
                q.pollFirst();  // 队头过期
            while (!q.isEmpty() && nums[q.peekLast()] <= nums[i])
                q.pollLast();  // 没机会了
            q.offerLast(i);
            if (i >= k - 1) res[i - k + 1] = nums[q.peekFirst()];
        }
        return res;
    }
}

package leetcode.p0121;

import java.util.*;

// 121. 买卖股票的最佳时机：记住最低点
// https://leetcode.cn/problems/best-time-to-buy-and-sell-stock/
// 一边走一边记住到目前为止的最低价。假设今天卖出，能赚多少？取最大。
class Solution {
    public int maxProfit(int[] prices) {
        int low = Integer.MAX_VALUE, best = 0;
        for (int p : prices) {
            best = Math.max(best, p - low);
            low = Math.min(low, p);
        }
        return best;
    }
}

package basics.bloom;

import java.util.*;

// 布隆过滤器：添加与查询
// 多个哈希把位置 1；查询时有一个 0 就一定不存在，全是 1 只能说可能存在。
class BloomFilter {
    private static final int M = 16;
    private static final int[] SEEDS = {7, 31, 131};  // 3 个哈希函数
    private final boolean[] bits = new boolean[M];

    private int hash(String s, int i) {
        int h = s.hashCode() * SEEDS[i];
        h ^= h >>> 15;
        return (h & 0x7fffffff) % M;
    }

    void add(String s) {
        for (int i = 0; i < SEEDS.length; i++)
            bits[hash(s, i)] = true;
    }

    boolean mightContain(String s) {
        for (int i = 0; i < SEEDS.length; i++)
            if (!bits[hash(s, i)]) return false;
        return true;  // 可能存在
    }
}

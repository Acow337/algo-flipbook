package basics.unionfind;

import java.util.*;

// 并查集：合并与路径压缩
// find 找老大，union 让一个老大认另一个当老大。路径压缩加按大小合并，单次操作几乎是 O(1)。
class UnionFind {
    private final int[] parent, size;
    private int count;  // 还有几伙

    UnionFind(int n) {
        parent = new int[n];
        size = new int[n];
        count = n;
        for (int i = 0; i < n; i++) {
            parent[i] = i;  // 自己当老大
            size[i] = 1;
        }
    }

    int find(int x) {
        if (parent[x] != x)
            parent[x] = find(parent[x]);  // 路径压缩
        return parent[x];
    }

    boolean union(int a, int b) {
        int ra = find(a), rb = find(b);
        if (ra == rb) return false;
        if (size[ra] < size[rb]) {
            int t = ra; ra = rb; rb = t;
        }
        parent[rb] = ra;
        size[ra] += size[rb];
        count--;
        return true;
    }

    int count() { return count; }
}

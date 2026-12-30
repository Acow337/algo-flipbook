package templates;

import java.util.*;

// 并查集。找老大时顺手把路压平。
class Dsu {
    int[] p;

    void init(int n) {
        p = new int[n];
        for (int i = 0; i < n; i++) p[i] = i;
    }

    int find(int x) {
        return p[x] == x ? x : (p[x] = find(p[x]));
    }

    boolean union(int a, int b) {
        int x = find(a), y = find(b);
        if (x == y) return false;           // 本来就在一起
        p[x] = y;
        return true;
    }
}

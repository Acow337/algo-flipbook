package leetcode.p0208;

import java.util.*;

// 208. 实现 Trie（前缀树）：插入与查找
// https://leetcode.cn/problems/implement-trie-prefix-tree/
// 每条边是一个字母，从根走到某个点就是一个前缀。相同的前缀共用一条路，单词结尾要做标记。
class Trie {
    static class Node {
        Node[] next = new Node[26];
        boolean end;  // 有单词在这里结束
    }

    private final Node root = new Node();

    public void insert(String word) {
        Node p = root;
        for (char c : word.toCharArray()) {
            if (p.next[c - 'a'] == null)
                p.next[c - 'a'] = new Node();
            p = p.next[c - 'a'];
        }
        p.end = true;
    }

    public boolean search(String word) {
        Node p = walk(word);
        return p != null && p.end;
    }

    public boolean startsWith(String prefix) {
        return walk(prefix) != null;
    }

    private Node walk(String s) {
        Node p = root;
        for (char c : s.toCharArray()) {
            p = p.next[c - 'a'];
            if (p == null) return null;
        }
        return p;
    }
}

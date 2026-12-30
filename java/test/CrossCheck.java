import java.io.*;
import java.lang.reflect.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.*;
import java.util.stream.*;
import common.*;

/**
 * 对答案：读取动画脚本导出的“输入 + 结果”，用反射调用 java/src 里的同一题解法，
 * 比较两边的结果。这样能保证网站上展示的 Java 代码真的能跑，而且和动画演示的结果一致。
 */
public class CrossCheck {
    public static void main(String[] args) throws Exception {
        List<?> cases = (List<?>) new Json(Files.readString(Path.of(args[0]), StandardCharsets.UTF_8)).value();
        Path src = Path.of(args[1]);
        int ok = 0, bad = 0;
        Set<String> units = new TreeSet<>();
        Map<String, Integer> shown = new HashMap<>();
        Map<String, List<String>> classes = new HashMap<>();
        for (Object o : cases) {
            Map<?, ?> c = (Map<?, ?>) o;
            String id = (String) c.get("id");
            int no = num(c.get("no")), k = num(c.get("k"));
            String pkg = no > 0 ? "leetcode.p" + String.format("%04d", no) : "basics." + id.replace('-', '_');
            String cls = c.get("cls") != null ? (String) c.get("cls") : pick(src, pkg, k, classes);
            String where = pkg + "." + cls;
            try {
                Class<?> type = Class.forName(where);
                if (c.get("ops") != null) { // 设计类：按顺序调用一串方法，收集返回值
                    String x = show(plain(ops(type, (List<?>) c.get("ctor"), (List<?>) c.get("ops"))), 0), y = show(c.get("want"), 0);
                    if (x.equals(y)) ok++;
                    else { bad++; if (shown.merge(where, 1, Integer::sum) <= 2) System.out.println("  ✗ " + where + " 操作 " + c.get("ops") + "\n      Java " + x + "\n      动画 " + y); }
                    units.add(where);
                    continue;
                }
                List<?> in = (List<?>) c.get("a");
                Method m = find(type, (String) c.get("m"), in.size());
                m.setAccessible(true);
                Object[] a = new Object[in.size()];
                for (int i = 0; i < a.length; i++) a[i] = to(in.get(i), m.getParameterTypes()[i], m.getGenericParameterTypes()[i]);
                Object self = null;
                if (!Modifier.isStatic(m.getModifiers())) { Constructor<?> ctor = type.getDeclaredConstructor(); ctor.setAccessible(true); self = ctor.newInstance(); }
                Object got = m.invoke(self, a);
                String r = (String) c.get("r");
                if (r.isEmpty() && m.getReturnType() == void.class) got = a[0]; // 原地修改的题，看第一个参数
                else if (r.startsWith("arg")) got = a[Integer.parseInt(r.substring(3))];
                else if (r.equals("first")) got = ((List<?>) got).isEmpty() ? got : ((List<?>) got).get(0); // 动画只演示到第一个答案
                else if (r.startsWith("prefix")) { int[] arr = (int[]) a[0]; got = Arrays.copyOf(arr, (Integer) got); }
                String x = show(plain(got), num(c.get("un"))), y = show(c.get("want"), num(c.get("un")));
                if (x.equals(y)) ok++;
                else { bad++; if (shown.merge(where, 1, Integer::sum) <= 2) System.out.println("  ✗ " + where + "." + m.getName() + " 输入 " + in + "\n      Java " + x + "\n      动画 " + y); }
                units.add(where);
            } catch (Throwable t) {
                Throwable r = t instanceof InvocationTargetException ? t.getCause() : t;
                bad++;
                if (shown.merge(where, 1, Integer::sum) <= 2) System.out.println("  ✗ " + where + " 出错：" + r + " 输入 " + c.get("a"));
            }
        }
        System.out.println("对答案：" + units.size() + " 份 Java 代码，" + (ok + bad) + " 组数据，一致 " + ok + "，不一致 " + bad);
        if (bad > 0) System.exit(1);
    }

    static List<Object> ops(Class<?> type, List<?> ctor, List<?> ops) throws Exception {
        Object self = null;
        for (Constructor<?> k : type.getDeclaredConstructors()) {
            if (k.getParameterCount() != ctor.size()) continue;
            k.setAccessible(true);
            Object[] a = new Object[ctor.size()];
            for (int i = 0; i < a.length; i++) a[i] = to(ctor.get(i), k.getParameterTypes()[i], k.getGenericParameterTypes()[i]);
            self = k.newInstance(a);
        }
        List<Object> out = new ArrayList<>();
        for (Object o : ops) {
            List<?> op = (List<?>) o;
            Method m = find(type, (String) op.get(0), op.size() - 1);
            m.setAccessible(true);
            Object[] a = new Object[op.size() - 1];
            for (int i = 0; i < a.length; i++) a[i] = to(op.get(i + 1), m.getParameterTypes()[i], m.getGenericParameterTypes()[i]);
            out.add(m.invoke(self, a));
        }
        return out;
    }

    static String pick(Path src, String pkg, int k, Map<String, List<String>> cache) throws IOException {
        List<String> l = cache.computeIfAbsent(pkg, p -> {
            try (Stream<Path> s = Files.list(src.resolve(p.replace('.', '/')))) {
                return s.map(x -> x.getFileName().toString().replace(".java", "")).sorted().collect(Collectors.toList());
            } catch (IOException e) { return List.of(); }
        });
        for (String base : new String[]{"Solution", "Demo"}) {
            String name = k == 1 ? base : base + k;
            if (l.contains(name)) return name;
        }
        return l.isEmpty() ? "?" : l.get(Math.min(k, l.size()) - 1);
    }

    static Method find(Class<?> t, String name, int n) {
        Method any = null;
        for (Method m : t.getDeclaredMethods()) {
            if (m.isSynthetic() || m.getParameterCount() != n) continue;
            if (name != null ? m.getName().equals(name) : Modifier.isPublic(m.getModifiers())) return m;
            any = any == null ? m : any;
        }
        if (name != null || any == null) throw new IllegalArgumentException("找不到方法 " + name + "，参数个数 " + n);
        return any;
    }

    static int num(Object o) { return o == null ? 0 : ((Number) o).intValue(); }

    static Object to(Object v, Class<?> t, Type g) {
        if (t == int.class || t == Integer.class) return num(v);
        if (t == long.class) return ((Number) v).longValue();
        if (t == double.class) return ((Number) v).doubleValue();
        if (t == String.class) return v;
        if (t == char.class) return ((String) v).charAt(0);
        if (t == boolean.class) return v;
        if (t == TreeNode.class) return tree((List<?>) v);
        if (t == ListNode.class) return list((List<?>) v);
        if (t.isArray()) {
            Class<?> e = t.getComponentType();
            if (e == char.class && v instanceof String) return ((String) v).toCharArray();
            List<?> l = (List<?>) v;
            Object a = Array.newInstance(e, l.size());
            for (int i = 0; i < l.size(); i++) Array.set(a, i, to(l.get(i), e, e));
            return a;
        }
        if (List.class.isAssignableFrom(t)) {
            Type in = g instanceof ParameterizedType ? ((ParameterizedType) g).getActualTypeArguments()[0] : Object.class;
            Class<?> ic = in instanceof Class ? (Class<?>) in : (Class<?>) ((ParameterizedType) in).getRawType();
            List<Object> r = new ArrayList<>();
            for (Object x : (List<?>) v) r.add(to(x, ic, in));
            return r;
        }
        throw new IllegalArgumentException("不认识的参数类型 " + t);
    }

    static ListNode list(List<?> v) {
        ListNode d = new ListNode(), p = d;
        for (Object x : v) p = p.next = new ListNode(num(x));
        return d.next;
    }

    static TreeNode tree(List<?> v) {
        if (v.isEmpty() || v.get(0) == null) return null;
        TreeNode root = new TreeNode(num(v.get(0)));
        Deque<TreeNode> q = new ArrayDeque<>(List.of(root));
        for (int i = 1; i < v.size() && !q.isEmpty(); ) {
            TreeNode n = q.poll();
            if (i < v.size()) { Object x = v.get(i++); if (x != null) q.add(n.left = new TreeNode(num(x))); }
            if (i < v.size()) { Object x = v.get(i++); if (x != null) q.add(n.right = new TreeNode(num(x))); }
        }
        return root;
    }

    /* 把 Java 对象变回只有 List / 数字 / 字符串 / 布尔 的样子 */
    static Object plain(Object o) {
        if (o == null || o instanceof String || o instanceof Boolean || o instanceof Number) return o;
        if (o instanceof Character) return o.toString();
        if (o instanceof ListNode) { List<Object> r = new ArrayList<>(); for (ListNode p = (ListNode) o; p != null && r.size() < 1000; p = p.next) r.add(p.val); return r; }
        if (o instanceof TreeNode) {
            List<Object> r = new ArrayList<>(); Deque<Optional<TreeNode>> q = new ArrayDeque<>(); q.add(Optional.of((TreeNode) o));
            while (!q.isEmpty()) { Optional<TreeNode> n = q.poll(); if (n.isEmpty()) { r.add(null); continue; } r.add(n.get().val); q.add(Optional.ofNullable(n.get().left)); q.add(Optional.ofNullable(n.get().right)); }
            while (!r.isEmpty() && r.get(r.size() - 1) == null) r.remove(r.size() - 1);
            return r;
        }
        if (o.getClass().isArray()) { List<Object> r = new ArrayList<>(); for (int i = 0; i < Array.getLength(o); i++) r.add(plain(Array.get(o, i))); return r; }
        if (o instanceof Collection) { List<Object> r = new ArrayList<>(); for (Object x : (Collection<?>) o) r.add(plain(x)); return r; }
        return o.toString();
    }

    static String show(Object o, int un) {
        if (o == null) return "[]"; // 空链表、空树和空数组视为同一种结果
        if (o instanceof List) {
            Stream<String> s = ((List<?>) o).stream().map(x -> x == null ? "null" : show(x, un == 2 ? 1 : 0));
            return (un > 0 ? s.sorted() : s).collect(Collectors.joining(",", "[", "]"));
        }
        if (o instanceof Number) { double d = ((Number) o).doubleValue(); return d == Math.rint(d) && Math.abs(d) < 1e15 ? String.valueOf((long) d) : String.format("%.5f", d); }
        return o.toString();
    }

    /* 够用的 JSON 解析 */
    static class Json {
        final String s; int i;
        Json(String s) { this.s = s; }
        char ws() { while (i < s.length() && Character.isWhitespace(s.charAt(i))) i++; return i < s.length() ? s.charAt(i) : 0; }
        Object value() {
            char c = ws();
            if (c == '{') { Map<String, Object> m = new LinkedHashMap<>(); i++; if (ws() == '}') { i++; return m; } do { ws(); String k = str(); ws(); i++; m.put(k, value()); } while (ws() == ',' && i++ >= 0); i++; return m; }
            if (c == '[') { List<Object> l = new ArrayList<>(); i++; if (ws() == ']') { i++; return l; } do l.add(value()); while (ws() == ',' && i++ >= 0); i++; return l; }
            if (c == '"') return str();
            if (s.startsWith("true", i)) { i += 4; return true; }
            if (s.startsWith("false", i)) { i += 5; return false; }
            if (s.startsWith("null", i)) { i += 4; return null; }
            int b = i; while (i < s.length() && "+-0123456789.eE".indexOf(s.charAt(i)) >= 0) i++;
            String n = s.substring(b, i);
            return n.matches("-?\\d+") ? (Object) Long.valueOf(n) : (Object) Double.valueOf(n);
        }
        String str() {
            StringBuilder b = new StringBuilder(); i++;
            while (s.charAt(i) != '"') {
                char c = s.charAt(i++);
                if (c == '\\') { c = s.charAt(i++); if (c == 'n') c = '\n'; else if (c == 't') c = '\t'; else if (c == 'u') { c = (char) Integer.parseInt(s.substring(i, i + 4), 16); i += 4; } }
                b.append(c);
            }
            i++; return b.toString();
        }
    }
}

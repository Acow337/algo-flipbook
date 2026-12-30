/* Java 语法着色（够用就好的小分词器） */
(function () {
  'use strict';
  const AF = window.AF, esc = AF.U.esc;
  const KW = new Set('abstract assert boolean break byte case catch char class const continue default do double else enum extends final finally float for goto if implements import instanceof int interface long native new package private protected public return short static strictfp super switch synchronized this throw throws transient try var void volatile while true false null record yield'.split(' '));
  const RE = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|(@\w+)|\b(\d[\w.]*)\b|([A-Za-z_$][\w$]*)(\s*\()?/g;
  function html(src) {
    let out = '', last = 0, m;
    RE.lastIndex = 0;
    while ((m = RE.exec(src))) {
      out += esc(src.slice(last, m.index)); last = RE.lastIndex;
      const [all, com, str, ann, num, id, call] = m;
      if (com) out += com.split('\n').map((x) => '<i class="c">' + esc(x) + '</i>').join('\n');
      else if (str) out += '<i class="s">' + esc(str) + '</i>';
      else if (ann) out += '<i class="a">' + esc(ann) + '</i>';
      else if (num) out += '<i class="n">' + esc(num) + '</i>';
      else if (KW.has(id)) out += '<i class="k">' + id + '</i>' + esc(call || '');
      else if (/^[A-Z]/.test(id)) out += '<i class="t">' + esc(id) + '</i>' + esc(call || '');
      else if (call) out += '<i class="f">' + esc(id) + '</i>' + esc(call);
      else out += esc(all);
    }
    return out + esc(src.slice(last));
  }
  AF.java = { html };
})();

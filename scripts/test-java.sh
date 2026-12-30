#!/usr/bin/env bash
# 编译 java/src 里的全部代码，再和动画结果对答案
set -euo pipefail
cd "$(dirname "$0")/.."
out=build/java
rm -rf "$out" && mkdir -p "$out"
# 导出动画结果和编译 Java 互不依赖，同时进行
node scripts/check.mjs --cases build/cases.json > build/check.log & check=$!
find java/src java/test -name '*.java' > build/sources.txt
javac -encoding UTF-8 -Xlint:-options -nowarn -d "$out" @build/sources.txt
wait "$check" || { cat build/check.log; exit 1; }
run() { java -Dfile.encoding=UTF-8 -Dstdout.encoding=UTF-8 -cp "$out" "$@"; }
run CrossCheck build/cases.json java/src
run ClassTests

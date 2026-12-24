#!/bin/sh
# Four lots of random tapping for a minute, two of them in one party. Fails if anything on the page throws.
PORT=8145 node server/relay.mjs > /dev/null 2>&1 & relay=$!; trap 'kill $relay' EXIT; sleep 1; n=$(( $(date +%s) % 90000 )); bad=0
PAIR=2 node tools/monkey.mjs 60 $n test/saves/v1.json & a=$!
CLS=tidecaller node tools/monkey.mjs 60 $((n + 1)) test/saves/v1.json & b=$!
ZONE=throne node tools/monkey.mjs 60 $((n + 2)) test/saves/v1.json & c=$!
for p in $a $b $c; do wait $p || bad=1; done; exit $bad

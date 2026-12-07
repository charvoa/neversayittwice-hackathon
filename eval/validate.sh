#!/bin/sh
# Full validation on the current code (session 22, step 6), unattended, in two waves of runs side by side.
#   wave 1: the 27 scenarios x3 on the default model, Sonnet and Haiku (eval/run.mjs);
#   wave 2: the 27 scenarios x3 STRICT (default permission mode, no Bash pre-approval: closest to how the organisers
#           run plugins) on Haiku and Sonnet, and holdout3 x3 on the default model and on Haiku.
# Runs start 5 s apart: two runs started in the same second once shared sandbox folders (session 21).
# Afterwards, by hand (no model call except the proxy): node eval/strict-plugin-checks.mjs <strict folders>,
# node eval/errata-holdout3.mjs, node eval/grader-proxy.mjs <stamp>, node eval/evidence.mjs.
# Usage: sh eval/validate.sh [log folder]   (logs: one file per run, and validate.log with the start/end times)
cd "$(dirname "$0")/.." || exit 2
logs=${1:-eval/results/validate-$(date -u +%Y%m%dT%H%M%SZ)}
mkdir -p "$logs"
say() { echo "$(date -u +%Y-%m-%dT%H:%M:%SZ) $*" | tee -a "$logs/validate.log"; }
start() { name=$1; shift; say "start $name: node $*"; node "$@" > "$logs/$name.log" 2>&1 & sleep 5; }

say "HEAD $(git rev-parse --short HEAD), tree $(git status --porcelain | wc -l | tr -d ' ') changed files"
start default eval/run.mjs --runs 3
start sonnet eval/run.mjs --runs 3 --model sonnet
start haiku eval/run.mjs --runs 3 --model haiku
wait
say "wave 1 done"
start strict-haiku eval/run.mjs --runs 3 --strict --model haiku
start strict-sonnet eval/run.mjs --runs 3 --strict --model sonnet
start holdout3-default eval/holdout3/run.mjs --runs 3
start holdout3-haiku eval/holdout3/run.mjs --runs 3 --model haiku
wait
say "wave 2 done"
grep -h "^logs:\|^| " "$logs"/*.log | tee -a "$logs/validate.log"

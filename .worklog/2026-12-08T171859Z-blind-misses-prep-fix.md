# Blind-scenario misses: one fixable, a fix being validated

**Their words:** Any way we can improve these ?  Blind scenarios: the default model scored 36/36. Sonnet scored 34/36 frozen and 35/36 with the errata; Haiku scored 33 and 34. The misses are written in STATUS as named limits.

**What I did:** I re-read the failing holdout3 runs. With errata the misses are all H3-07: Haiku #1 and #3 never got the tests green in session 1 (before any rule exists, so the plugin cannot help), and Sonnet #1, where the plugin missed the lesson. I replayed that Sonnet run's commands: the successful command that ran `.tools/sqlc generate -f $d.yaml` was dropped as a prep step because of the shell variable, while the same step in a failing command was already kept without its `$` arguments. I wrote a test from those exact commands (it failed), made the one-function fix in solution/lib/failures.js, and ran `node --test solution/test` (808/808) and `node eval/unseen.mjs` (5/5). I committed locally (`c1b77c3`, not pushed) and started re-runs on it: J4a, OneOff, Py, Long, Real x3 and H3-07 x3 on default, Sonnet and Haiku.

**Files changed:** solution/lib/failures.js, solution/test/prereq-var-p22.test.js.

**Where it stands:** not finished: waiting for the re-runs; pushing, the version bump and the STATUS update wait on their results and on the person's go-ahead before the 20:00 CET freeze.

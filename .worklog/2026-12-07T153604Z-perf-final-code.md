**Their words:** simulators stopped, run perf again

**What I did:** I checked the load (5) and ran `node eval/perf.mjs --n 50` on `0cf6b7b`. The load rose to 16 during it and Node start-up alone had a p95 of 135 ms, so I did not use that run. Its in-process times for UserPromptSubmit and PreToolUse Bash looked ten times slower than this morning, so I timed the morning's code (`26cb6ec`, in a temporary worktree I then removed) and HEAD back to back: they match, and the spike was load. At load 8 → 6 I ran the full check again: 14 of 15 cases pass, Node start-up p95 53 ms. The one failing case, UserPromptSubmit with 200 rules right after main moved, had p95 169 ms; three more alternating runs gave 141–149 ms on HEAD and 143–161 ms on the old code, so it sits at the 150 ms bar on this laptop, with no regression. I put the new table and that note in docs/STATUS.md and the README cost paragraph, ran `./check` (all PASS), committed `a027f6c` and pushed.

**Files changed:** docs/STATUS.md, README.md

**Where it stands:** done. Malwarebytes was still using about 250% CPU during the runs.

# Fixing the J4a duplicate gap

**Their words:** Ok let's fix this gap

**What I did:** The re-runs on `c1b77c3` were still reading solution/, so I worked in a separate git worktree (branch j4a-dup-block, in the scratchpad). The `nsit` CLI cannot read the plugin's state, so the fix is in the post-command hook: while a lesson is pending and not yet caught by any kept line, an `nsit similar` that lists a duplicate or contradiction is followed by the exact `nsit edit <ref> ... --blocks '<failing form>'` that keeps the lesson there. I wrote the test first (it failed), made the change in solution/lib/failures.js and solution/lib/events/postToolUse.js, then ran `node --test solution/test` (811/811) and `node eval/unseen.mjs` (5/5), and committed (`972bdf7`). When the earlier re-runs finished I read them: H3-07 3/3 on default and Sonnet, 1/3 on Haiku (session 1 never green, as before); J4a, OneOff, Py, Long, Real 15/15 on default and Sonnet, 13/15 on Haiku (the two J4a misses this fix targets). I fast-forwarded main to `972bdf7` and started J4a, Py, OneOff x3 on three models plus Long and J4b x3 on Haiku (`eval/results/dup-20261208T172608Z`).

**Files changed:** solution/lib/failures.js, solution/lib/events/postToolUse.js, solution/test/lessondup-p22.test.js (local commits `c1b77c3`, `972bdf7`, not pushed).

**Where it stands:** not finished: waiting for the re-runs; then version 1.0.3, push, install check and STATUS, before the 20:00 CET freeze.

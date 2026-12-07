**Their words:** none since my last entry (a background run finished).

**What I did:** I read the full default-mode run x1 on e7a0b92 (20261207T104603). It scored 6/27, down from 16/27. The new chain refusal fired in 68 session logs. I saw no denial of a plugin step (count 0), but most keep checks failed. My likely cause, not yet confirmed in the logs: the standing text tells Claude that a never-say-it-twice refusal "stands" and must not be worked around, so Claude gave up instead of running `nsit` alone. I reverted e7a0b92 with `git revert`, which adds a new commit, and re-ran the suite.

**Files changed:** solution/lib/text.js, solution/lib/shell.js, solution/lib/events/preToolUse.js, solution/test/chain-p20.test.js, README.md (all through the revert)

**Where it stands:** blocked by the usage limit. Next: confirm the cause in the 104603 logs, then retry the change in a form Claude will follow (for example a refusal Claude is told it may retry as a single `nsit` call, or guidance only), and run strict again.

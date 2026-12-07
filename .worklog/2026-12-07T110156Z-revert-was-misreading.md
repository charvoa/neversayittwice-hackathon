**Their words:** none since my last entry.

**What I did:**
- I read the strict run 20261207T104603 again. 21 of its 27 sessions ended on the account usage limit ("You've hit your 5-hour limit"), so its 6/27 says nothing about the plugin. In the earlier entry I said the change caused a regression and reverted it. That was a misreading.
- The chain refusal never fired. The 68 matches I counted were the new guidance text in the session context, not refusals. In the 6 clean sessions, no plugin step hit a permission prompt.
- I restored the change with a second `git revert` (cc89113) and added an empty commit that records the misreading (af38362). Suite 694/694.
- To fix this at its source, the eval runner now marks a run cut off by the usage limit as VOID, not a fail, and the report says such a run is not evidence (3905567). ./check all good.
- I started the strict run x1 again.

**Files changed:** solution/lib/text.js, solution/lib/shell.js, solution/lib/events/preToolUse.js, solution/test/chain-p20.test.js, README.md (restored), eval/run.mjs

**Where it stands:** not finished. Waiting for the strict re-run.

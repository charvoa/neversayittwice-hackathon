**Their words:** "Ok while waiting for Constantin, let's make sure our tool gets to 100% testsing success"

**What I did:**
- Split "100%" by test set. Unit tests: 688/688. Holdout3: stays reported as is (25/36), since a re-run after fixing against it is not blind. Py misses: Claude declines because the prompt says "don't change any file"; I don't recommend overriding the person's request.
- Listed the permission denials of the strict run `20261207T065735` from its logs. Most misses are denials of the task's own edits and test commands (orders.ts, pnpm test, dates.ts), which no plugin can approve in `claude -p`. So strict 16/27 measures the harness, not the plugin.
- A docs helper agent reported that a plugin cannot ship permission rules, and that a PreToolUse hook can return "allow" while deny and ask rules still win. It did not test `-p`. I checked: the plugin already pre-approves a single `nsit` call and its own checked edits. Widening that to compound read commands would gain no strict scenario and widen an auto-approval surface. Recommended no change.

**Files changed:** none

**Where it stands:** waiting for the final 27x3 on 98b2765 to see what is left to fix.

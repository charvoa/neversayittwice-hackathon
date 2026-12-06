# Holdout2 run (12/18, missed), causes, two approved fixes

**Their words:**
(answers to my questions) "Fix it (Recommended)" for H2-03; for H2-06: "What does the guidelines, slack conversation and challenge rules say baout it ? "; after I quoted them: "Refuse exact commands (Recommended)".

**What I did:**
- I watched holdout2 finish (run `20261206T172517-holdout2`, HEAD 69c4a58): 12/18, target missed (H2-01 3/3, H2-02 1/3, H2-03 0/3, H2-04 3/3, H2-05 3/3, H2-06 2/3). I report it as is.
- I found the causes from the logs and in-process replays: H2-03 a plugin gap (Maven not a known test run; "same command, more arguments" never paired); H2-02 model behaviour (Claude read `.claude/rules/` itself; the plugin did not inject); H2-06 run 2 the reminder-first ladder for the person's own lines.
- I asked the person; they approved the H2-03 fix. For H2-06 they asked what the brief, guidelines and Slack say: I quoted docs/CHALLENGE.md (job 6), our Slack notes (.agent/REVIEW.md) and the Hooks Playbook (a helper agent fetched the page and told me what it says: no warn-then-block count; "If you've written it in CLAUDE.md and it matters, back it up with a hook"). They chose "refuse exact commands".
- I made both fixes test-first: `ed6ea2d` (H2-03) and `a3725ad` (H2-06, refuses more; expectation changes in guard-own.test.js, guard.test.js and eval/unseen.mjs, named in the commit). While checking the H2-06 change on the five real projects I found code names (`time.Sleep`, `print`, `typeof window`) counted as exact commands and narrowed it to program names; only the two posthog `gh ... merge` lines qualify now.
- Checks: suite 647/647, unseen 5/5, scenarios J4a Py J6a J6b Written Indirect Real Mono 8/8 (`20261206T174517`).
- STATUS `d0665b4`: holdout2 result with causes, the fixes (not checked by holdout2, which is spent), H2-02 as a known limit.
- I updated the handoff and wrote `.agent/RESTART_PROMPT_NEXT.md` for session 19 (step 10).

**Files changed:** solution/lib/failures.js, solution/lib/events/stop.js, solution/lib/guard.js, solution/test/{buildtool,exactown}-p18.test.js, solution/test/guard-own.test.js, solution/test/guard.test.js, eval/unseen.mjs, docs/STATUS.md, .agent/HANDOFF.md, .agent/RESTART_PROMPT_NEXT.md (both git-ignored).

**Where it stands:** step 9 done (target missed, reported); step 10 not started. Context is large: the person should /clear and start session 19 with the restart prompt.

# Session 22: Node check, --new duplicate guard, output cap

**Their words:**
[pasted: the session 22 restart prompt, about 20 lines: read the handoff, goal 100% before the freeze, how the organisers score, ask roles vs names first, then the "NEXT (session 22)" steps in order, decisions already made, how to work]
Answer to my question ("who said it"): "Keep roles (Recommended)".

**What I did:**
- I read the handoff and asked the roles-or-names question; the answer is roles, so nothing changed in the code. I saved that decision to memory.
- Step 1: I made the hook shim check the Node major version (18 or later); older Node now gets the same fallback as missing Node, naming the version found. Test first, README line updated. Commit 02fdb04.
- Step 2: `nsit remember --new` no longer keeps a rule that repeats a kept line; it still overrides a contradiction and still brings back an ended rule. Test first, skill and README wording updated. Commit 73027f4. I ran Long x3 on Haiku (3/3) and on Sonnet (3/3).
- Step 3: I found that 125 ended rules made a 19,496-character session-start text (Claude Code cuts texts over 10,000). I capped the ended list at 10 plus a count, fixed its plural wording, and added a 9,500-character net for every hook text in hook.js. eval/unseen.mjs now reports the longest hook text (2,328 to 2,775 characters on the five clones). Commit 0489bdf.
- The unseen time bar failed at load 10 to 16 (Malwarebytes using about 157% CPU). An interleaved timing of the committed code against my change showed the same speed, so I committed with that noted. Unseen still needs a re-time at low load.
- I wrote eval/validate.sh (step 6 in two waves of side-by-side runs, started 5 s apart). Commit ba18a4e.
- I corrected the STATUS claim of "0 own-step prompts" for the strict run 110150: it was 2. Commit 9f6c2d7.
- Step 4 is running: J1a J6a J4a Dated, strict, Sonnet, in dontAsk and in auto mode. J1a passes in both so far. J4a fails in dontAsk, which looks like the mode denying the failing command; that is not checked yet.
- Suite after each code change: 728, 731, 733 tests, all passing. ./check all good.

**Files changed:** solution/bin/nsit-hook, solution/lib/cli.js, solution/lib/expiry.js, solution/lib/hook.js, solution/skills/remember/SKILL.md, solution/test/failopen.test.js, solution/test/new-dup-p22.test.js, solution/test/outcap-p22.test.js, eval/unseen.mjs, eval/validate.sh, README.md, docs/STATUS.md, .agent/HANDOFF.md (local)

**Where it stands:** not finished. Steps 1 to 3 are done. Step 4 runs are in progress. Next: grade them (strict re-grader), re-time perf and unseen when the load is under 10, then start eval/validate.sh tonight so step 6 finishes by Tuesday morning, then STATUS and README.

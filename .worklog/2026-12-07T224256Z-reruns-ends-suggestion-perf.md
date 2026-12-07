# Re-runs, --ends suggestion, hand-in checks

**Their words:**
- none (I continued after the background re-runs finished; no new message from the person)

**What I did:**
- I read the re-runs on dd6204f. Default model: J2a, J2c, Long, Dated 12/12; holdout3 H3-03, H3-07, H3-11 9/9. Haiku: J2a, Long, Dated 9/9; J2c 2/3; H3-03 3/3; H3-07 0/3; H3-11 2/3.
- I traced the Haiku misses. In J2c #2 the new --ends refusal fired, and Haiku then dropped the rule. In two of the three H3-07 runs Haiku used the real go/sqlc that was brew-installed on the host. In H3-11 #1 the person's own "never commit to main" line was reminded on its first break, which is the design the Written scenario tests.
- I made the --ends refusal name the end the words give (3ed8d64): "until v2 ships" -> released=2; a branch only when it passes validation.
- I ran ./check (all good) and eval/perf.mjs twice at load 3-4. Every case passed except "200 rules, prompt after main moved, sweep due", which already failed before this session; "commit on main" was noise (163 ms, then 145 ms).
- I updated .agent/HANDOFF.md (local).

**Files changed:**
- solution/lib/cli.js, solution/test/untilends-p22.test.js, .agent/HANDOFF.md (local)

**Where it stands:**
Not finished. Tests 768/768, unseen 5/5. STATUS and README still need tonight's numbers. Waiting on the person's answer about removing the brew-installed go/sqlc.

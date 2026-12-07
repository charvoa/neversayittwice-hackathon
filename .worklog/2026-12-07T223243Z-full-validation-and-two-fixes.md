# Full validation and two more fixes

**Their words:**
- none (I continued after the full validation finished; no new message from the person)

**What I did:**
- I read the full validation on c69597c (eval/results/validate-20261207T215917Z). Default 81/81, Sonnet 81/81, Haiku 77/81. Strict Haiku: raw 47/81, plugin checks 80/81. Strict Sonnet: raw 47/81, plugin checks 81/81, 0 permission prompts for the plugin's own steps. holdout3: default 34/36 frozen, 35/36 with errata; Haiku 27/36 frozen, 30/36 with errata.
- I traced the new misses. In Haiku J2c #1 #3 and Long #3, the "until ..." rule was kept without --ends, so it never retired. In holdout3 H3-07 #3 (default model), the generate step ran inside a failing chain with a $T path, so no lesson was asked.
- I added a new refusal (063f5c3): remember refuses a rule whose rule or situation says "until ..." without --ends, lists the forms, and accepts --ends none.
- I added a new ask (dd6204f): a codegen step tried in a failing chain now pairs with the next success of the failed command, shown without its $ arguments.
- I left J4a #1 as a model decision: the plugin asked, and Haiku declined the npm guard for a stated reason. I left H3-03 #3: a new lesson legitimately names "python3 is 3.9".
- I started re-runs on the final code (eval/results/targeted2-*).

**Files changed:**
- solution/lib/cli.js, solution/lib/failures.js, solution/test/untilends-p22.test.js, solution/test/prereq-tried-p22.test.js

**Where it stands:**
Not finished. Tests 767/767, unseen 5/5. Re-runs are in progress. Still waiting on the person to decide about the brew-installed go/sqlc on the host, which skews the H3-07 Haiku runs.

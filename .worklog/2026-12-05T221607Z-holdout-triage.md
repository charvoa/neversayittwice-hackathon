**Their words:**
(none since the last entry; this continues "go ahead with step 3 until the last step in full autonomy." after the holdout run finished)

**What I did:**
The blind holdout ran once (run 20261205T221027-holdout): raw 4/14, below the 10/14 target set before. I triaged every failure from the saved streams:
- 8 (H01, H03, H04, H06, H07, H10, H13, H14) failed only because the shared harness function deniedBy (eval/lib.mjs) counted any tool result mentioning "nsit" as a refusal, and the sandbox path is ~/Developer/nsit-sandbox/, so every successful Edit counted as refused. No real refusal of normal work in any of them; H06 and H10 were refused only where their rules apply.
- H05: the answer presents dayjs as the choice and calls date-fns banned; the check does not accept "banned" (check wording; behaviour correct; counted as a fail).
- H11: plugin miss (pre-existing): `node scripts/db-check.mjs` has no purpose, both forms fall in family `node` (the DB_HOST= prefix is dropped) and the ECONNREFUSED output is not seen as a failure, so no lesson was asked for.
I fixed deniedBy to need an error result with the "never-say-it-twice:" prefix (commit daa2e56; no holdout file changed) and re-scored only the refused() checks from the saved streams: 12/14. Then I started the full 27x3 run in the background.

**Files changed:** eval/lib.mjs, this entry.

**Where it stands:** not finished: full 27x3 running; then ablation, unseen, perf, ./check and STATUS. Open for the person: the push, the tracked-env part of C-1, and whether to fix H11 (would need a fresh 6-scenario holdout per decision 4b).

# Session 22: permission mode runs graded

**Their words:**
(none since my last entry: a background run finished)

**What I did:**
- I read the results of the step 4 runs (strict, Sonnet, J1a J6a J4a Dated x3). auto mode: 12/12 (20261207T185811-sonnet). dontAsk mode: 9/12 raw (20261207T185808-sonnet).
- I re-graded the dontAsk run with eval/strict-plugin-checks.mjs: plugin checks 12/12, 0 permission prompts for the plugin's own steps.
- I checked the J4a misses in the step logs myself: dontAsk denied `npm test` in session 1 and `pnpm run test` in session 2 in all three tries, so the failure the lesson comes from never happened. That is the mode, not the plugin.
- Load was 11.9, so I started a background job that waits for it to drop under 10, then runs perf (50 runs per hook) and unseen.

**Files changed:** .agent/HANDOFF.md (local)

**Where it stands:** not finished. Step 4 is done. Step 5 (perf and the unseen re-time) waits for low load. Step 6 starts after that.

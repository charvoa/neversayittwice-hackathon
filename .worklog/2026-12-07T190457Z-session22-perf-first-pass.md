# Session 22: perf and unseen at lower load

**Their words:**
(none since my last entry: a background job finished)

**What I did:**
- My background job ran unseen and perf once the 1-minute load was under 10 (8.8). Unseen: 5/5 pass, 0 refused, every timing under its bar, longest hook text 2,775 characters.
- Perf: 3 p95 bars failed (UserPromptSubmit plain 188 ms, UserPromptSubmit with 200 rules and a due sweep 241 ms, Edit with 100 guards 154 ms). The 5-minute load was still 19. The plain prompt takes 0.4 ms inside the plugin, so I read that as jitter around starting processes.
- I counted git calls per hook process with a preload script in the scratchpad: the 200-rule sweep makes 3 git calls. I decided not to cut further.
- I started a background job that re-runs perf once the 1-minute load is under 8 and the 5-minute load is under 10.

**Files changed:** .agent/HANDOFF.md (local)

**Where it stands:** not finished. Perf is waiting for a settled machine. Then step 6 (eval/validate.sh) starts.

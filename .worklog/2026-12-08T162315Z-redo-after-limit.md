# Re-runs after the usage limit, push, triage started

**Their words:** (none since the last entry; the usage limit reset)

**What I did:**
- Every wave 1 miss in validate-20261208T135947Z was VOID from the usage limit, so I re-ran only the cut-off parts on
  cc1bbb9 (redo-20261208T160220Z):
  - the VOID scenarios on each model: all 3/3;
  - all of wave 2;
  - interactive Haiku: J1a and J6a pass.
- **Results on cc1bbb9:**
  - 27×3 on default, Sonnet and Haiku: 81/81 each (wave 1 plus the re-runs).
  - Strict plugin checks: 161/162 (J1b on Sonnet, 1 of 3, as on 7b48d9c), 0 prompts for the plugin's own steps.
  - holdout3, with errata: Sonnet 36/36; default 35/36; Haiku 32/36 (34/36 on 7b48d9c).
- Pushed main to GitHub (ea6f484).
- Started a helper agent to triage the holdout3 misses and the J1b strict miss: regression from the afternoon changes,
  or not?
- **Perf at load about 4.5–6:** 14 of 15 pass. "A prompt after main moved, 200 rules" is p95 171 ms (p50 120).
  - Malwarebytes was at 100% CPU; Node start alone measured p95 179 ms in that run.
  - The new prompt-time ban check costs 1.3 ms p50 in-process with 200 bans.
- README: hooks table, limits (main-branch ban, only the person lifts a ban) and the interactive check. Not committed
  yet.

**Files changed:** README.md (uncommitted)

**Where it stands:** not finished. Waiting for the triage. Then:
- STATUS;
- perf again when the machine is quiet;
- install from GitHub;
- `./check`, push.

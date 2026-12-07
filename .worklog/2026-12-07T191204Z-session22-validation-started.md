# Session 22: perf re-run, full validation started

**Their words:**
(none since my last entry: a background job finished)

**What I did:**
- I read the perf re-run (load 4.6 at the start, 9 to 11 during it). The failing cases moved again; SubagentStart failed at 0.2 ms inside the plugin. Inside the plugin every hook is at most 90 ms at p95. I decided to re-time perf after step 6, on a quiet machine.
- I started step 6: `sh eval/validate.sh` at 19:11 UTC on commit 62445bb, clean tree. Logs are in eval/results/validate-20261207T191146Z/. A background watcher will tell me when both waves are done.

**Files changed:** .agent/HANDOFF.md (local)

**Where it stands:** not finished. Step 6 runs unattended for several hours, so the machine needs to stay on. Then re-graders, proxy, evidence, perf re-time, STATUS and README.

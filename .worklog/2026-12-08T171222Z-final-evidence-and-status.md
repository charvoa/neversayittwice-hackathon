# Final evidence in, STATUS updated, pushed

**Their words:** (none since the last entry; background runs finished)

**What I did:** I read the targeted re-runs on `9c41eda`: J6a, J6b, Written, Long and Real x3 passed 15/15 on each of default, Sonnet and Haiku, and the interactive Haiku session passed J1a and J6a. I ran the timing test once (load 7, mostly an endpoint security agent): 14 of 15 cases pass; the one failing case is the known git sweep after main moved (p95 223 ms), so I wrote it in STATUS as a named limit, not a fix, because the freeze is close. I updated docs/STATUS.md with the final numbers and a section on this afternoon's work, fixed two sentences (a nested bold, and a reason that the timing run no longer supported), then ran `node eval/evidence.mjs`, `./check` (no FAIL) and `node --test solution/test` (806/806). I committed the STATUS change, the evidence summaries and the work log, and pushed.

**Files changed:** docs/STATUS.md, eval/evidence/ (new run summaries), .worklog/.

**Where it stands:** done on my side; waiting for the person to clean up, record the video, make the repo public and submit.

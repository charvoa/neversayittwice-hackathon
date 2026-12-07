# Session 22: progress update, wave 1 results, Py gap found

**Their words:**
Update ?

**What I did:**
- I read the validation logs. Wave 1 finished in 17 minutes: default 81/81, Sonnet 80/81, Haiku 79/81. All three misses are the Py scenario. Wave 2 (strict Haiku and Sonnet, holdout3 default and Haiku) is running.
- I looked at the three Py misses without changing anything. The lesson was kept correctly each time, but session 2 got no reminder before it ran the failing plain form. After the failure and the working form, the plugin asked again to keep a lesson that already existed. That is a plugin gap.

**Files changed:** .agent/HANDOFF.md (local)

**Where it stands:** not finished. Waiting for wave 2. The Py fix starts after wave 2 ends, because the runs use the live plugin folder.

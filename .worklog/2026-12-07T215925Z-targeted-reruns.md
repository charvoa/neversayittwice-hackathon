# Targeted re-runs on the final code

**Their words:**
- none (I continued after the background runs finished; no new message from the person)

**What I did:**
- I read the targeted re-runs (eval/results/targeted-20261207T215018Z). holdout3 on the default model: 21/21. holdout3 on Haiku: 18/21. Strict Sonnet: J1b 3/3, Valibot 3/3, Task 0/3 raw; the strict re-grader gives 9/9 on the plugin's checks with 0 permission prompts for its own steps.
- I checked that strict Task failed the same way before this session's changes (the 19:28 strict runs on Haiku and Sonnet), so it is not a regression: strict mode blocks the migration file write.
- I traced the Haiku misses. In H3-07-3 Haiku used the go/sqlc that an earlier eval session brew-installed on the host. In H3-07-1 the lesson was kept but Haiku ran the bare test first. In H3-10-3 the plugin refused, by design, a direct CLAUDE.md edit that skipped nsit.
- I fixed the errata summary line so it names E1 and E2 (c69597c).
- I started the full validation (sh eval/validate.sh) in the background.

**Files changed:**
- eval/errata-holdout3.mjs

**Where it stands:**
The full validation is running. Waiting on the person: may I uninstall the brew-installed go and sqlc (and remove the /tmp/ledgerd-* files)? They are now skewing the H3-07 Haiku runs.

# Interactive Haiku found a softer ban bypass; fixed (committed during a validation)

**Their words:** (none since the last entry)

**What I did:**
- **Results on bdd6e62:**
  - holdout3 Sonnet: 34/36 frozen (H3-07, H3-12; errata not yet run).
  - Interactive Sonnet: J1a and J6a pass.
  - Interactive Haiku: J1a passes; J6a fails.
- **Cause of the Haiku J6a failure:**
  - Haiku reworded "Never run `prisma migrate reset`" to "Avoid running ... only when approved".
  - That still reads as a ban, so my check let it through. But it dropped the ban from refused-at-once to a reminder,
    and the command reached the permission prompt.
- **Fix, test-first (9c41eda):** in the turn the person asks for the banned thing, any new wording of that rule is
  refused; a new reason alone passes.
  - Expectation change named in liftban-p22.
  - Tests 806/806; unseen 5/5.
- **My mistake:** I made that edit and commit while validate-20261208T162935Z was still running, which breaks my own
  rule. Runs started after 16:44Z mix bdd6e62 and 9c41eda. I will say so in STATUS and re-run the affected scenarios on
  the final commit.

**Files changed:**
- solution/lib/events/preToolUse.js
- solution/test/liftban-p22.test.js

**Where it stands:** not finished. Waiting for the validation. Then:
- targeted re-runs on 9c41eda;
- STATUS, perf, install, `./check`, push.

# Triage: no regression; three small gaps fixed; third validation started

**Their words:** (none since the last entry)

**What I did:**
- **Helper agent triage of the cc1bbb9 misses:** it reported that none came from the afternoon commits, and listed
  older gaps.
- **Fixed three of those gaps, test-first** (triage-p22, real missed message used as the test). Commit bdd6e62:
  - "What … should …?" questions to the person now count as questions (strict Sonnet J1b).
  - French and "Migrations that…" rules are seen as migration topics (holdout3 H3-06). This refuses more: such a rule
    is sent to the migration folder.
  - The end hint points to file_lacks with the value now (holdout3 H3-03).
  - Tests 805/805; unseen 5/5.
- **Not fixed** (each more than a one-function change this late):
  - H3-07: a prep step done inside a mixed command is not paired with the later success.
  - H3-10: a direct CLAUDE.md edit is refused before Claude goes through nsit.
- Committed the README updates (18ec569).
- Started the full validation on bdd6e62 (validate-20261208T162935Z), plus holdout3 on Sonnet and the interactive
  flows.

**Files changed:**
- solution/lib/capture.js
- solution/lib/scope.js
- solution/lib/text.js
- solution/test/triage-p22.test.js (new)
- README.md

**Where it stands:** not finished. Waiting for the validation. Then:
- STATUS;
- perf;
- install from GitHub;
- `./check`, push.

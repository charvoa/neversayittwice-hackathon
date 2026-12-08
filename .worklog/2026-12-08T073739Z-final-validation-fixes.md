**Their words:** yes go ahead

**What I did:**
- Removed brew go and sqlc and the /tmp/ledgerd-* files (approved). A Haiku eval run that started before my guard went in reinstalled them, and I removed them again under the same approval. I left ~/go (664 MB Go module cache, made by the first eval install) because it wasn't approved.
- Added a harness deny for host installs (brew, sudo, global npm) and checked it in a real session.
- Fixed what the re-runs and two full validations found:
  - prerequisite asks: skip tool probes; the Stop reminder gives the no-block rule; "not a one-off"
  - prompt-time reminders for kept lessons on how to run a job
  - a failed `cd` is no longer recorded as a failure
  - lesson asks name the folder the command worked in
  - a question to the person counts even when a paragraph follows it
  - a refusal whose rule names a route says to take that route
  - an until-rule's ask names the end the words give
- Added erratum E3 to the holdout3 re-grader, and made the eval's plugin-data secret scan skip files that disappear mid-walk.
- Validation on 72b6455: default 80/81 (1 harness error), Sonnet 81/81, Haiku 81/81. Strict plugin checks: Haiku 80/81, Sonnet 81/81, 0 permission prompts for the plugin's own steps. Holdout3: default 34/36 frozen (36/36 with errata), Haiku 32/36 (33/36).
- I committed ffc6805 while validation 1's wave 2 was running, so that wave mixes two commits.

**Files changed:** solution/lib/{failures,text,moment,capture,guard,cli,expiry}.js, solution/lib/events/{userPromptSubmit,postToolUse}.js, new tests in solution/test, eval/lib.mjs, eval/errata-holdout3.mjs, README.md

**Where it stands:** not finished; stopped at the usage limit. Left: re-run the final fixes (J2a strict Haiku, SecretOut, Py and H3-07 on Haiku), perf at low load, STATUS update, evidence.mjs, ./check, push and making the repo public, and a decision on ~/go.

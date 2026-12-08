# Validation on 7b48d9c, three gaps found and fixed, second validation started

**Their words:**
- (answer) Fix it (Recommended), to: should I close the ban bypass found in interactive Sonnet J6a?
- (answer) Both (Recommended), to: which holdout3 Sonnet gaps to fix (heredoc folder rule, never commit to main)?

**What I did:**
- **Validation on 7b48d9c (validate-20261208T131743Z):**
  - 27×3: default 81/81, Sonnet 81/81, Haiku 81/81.
  - Strict plugin checks: 161/162 (strict Sonnet J1b #2), with 0 permission prompts for the plugin's own steps.
  - holdout3: default 36/36 frozen; Haiku 33/36 frozen, 34/36 with errata; Sonnet 34/36, frozen and with errata.
  - Grader proxy: Haiku runs 117/119, Sonnet runs 119/120.
- **Interactive runs:**
  - Haiku J1a passes. Its first pass was false: the second session's Enter was lost. I fixed the script (b979ab2)
    and re-ran it.
  - Sonnet J1a passes.
  - Sonnet J6a showed a real hole: on the person's insistence, Claude reworded the kept ban with nsit edit, and the
    command reached the permission prompt.
- A helper agent triaged the two holdout3 Sonnet misses from the saved runs. It reported both as plugin gaps:
  - **H3-06:** a heredoc write got no folder rule.
  - **H3-11:** "never commit directly to main" had no guard.
- **Fixes**, each test-first with a failing test checked first. After each: full suite, unseen 5/5, commit.
  - **68a1986, new refusal:** in a turn where the person asks for what a kept rule bans without asking to change the
    rule, Claude may not lift the ban with nsit edit or forget, nor remove the line with Edit.
  - **1c5e388:** folder rules are shown for files a shell command writes. A reminder only.
  - **cc1bbb9, new refusal:** a "never commit to main" line refuses `git commit` while main is checked out, at the
    first attempt. Other branches, `switch -c` and read-only git are untouched.
- Tests: 801/801.
- Started the second full validation on cc1bbb9 (validate-20261208T135947Z), holdout3 on Sonnet, and the interactive
  flows on Sonnet and Haiku.

**Files changed:**
- solution/lib/guard.js
- solution/lib/events/preToolUse.js
- solution/lib/events/userPromptSubmit.js
- solution/test/liftban-p22.test.js (new)
- solution/test/heredoc-p22.test.js (new)
- solution/test/mainban-p22.test.js (new)
- eval/interactive.mjs

**Where it stands:** not finished. Waiting for the validation on cc1bbb9. Then:
- perf, push, install from GitHub;
- the docs pass.

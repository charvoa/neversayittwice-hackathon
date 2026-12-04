**Their words:**
(no new message: this reply follows the end of the 3/3 run of all 23 scenarios)

**What I did:**
- I read the 3/3 run of all 23 scenarios (eval/results/20261204T171140): 67/69. J5 failed 1 of 3, Mono failed 1 of 3. I traced both in the step logs.
- J5 #2 (the second phrasing of the pool): the kept line is right ("never `npm`"); my check only accepted "never npm" without backticks. I fixed the check and tested it offline against that line and against the old npm line.
- Mono #2 showed a real, serious plugin bug. Claude had `cd`'d into packages/emails, then ran the `nsit edit CLAUDE.md:3` that SessionStart gives (a path from the project root). Bash tool commands get no CLAUDE_PROJECT_DIR, so nsit used the current folder and rewrote line 3 of the package's own CLAUDE.md, a line the person wrote. Claude noticed and restored it, but the plugin must never do that.
- Fix, test-first (reproduced red first):
  - SessionStart now writes `export NSIT_PROJECT_DIR='<root>'` to CLAUDE_ENV_FILE, once, single-quoted. I checked the current Claude Code docs through ctx7 first: SessionStart hooks get CLAUDE_ENV_FILE, and it runs before every Bash command.
  - nsit takes CLAUDE_PROJECT_DIR, then NSIT_PROJECT_DIR, then the git top level, then the nearest folder above holding the plugin's own files (never the home folder), then the current folder.
  - I chose the variable over the git top level alone: when Claude is started in a sub-folder of a repo, the git top is the wrong root.
- I checked it live with one real Claude run (a scratch script using the harness): a Bash command run from src/ printed the project root as NSIT_PROJECT_DIR.
- Full suite `node --test solution/test`: 239/239 (the timing tests passed this time).
- Rerunning Mono, J5, Cold and Long at 3/3 in the background now. Nothing from this step is committed yet.

**Files changed:** solution/lib/cli.js, solution/lib/events/sessionStart.js, solution/test/root-p3.test.js (new), eval/scenarios/j5-replace-not-add.mjs

**Where it stands:** not finished. Waiting for the 3/3 rerun of Mono, J5, Cold and Long; then commit, then ablation (`--no-plugin`), strict (`--strict`) and docs/STATUS.md. I will ask before Phase 4.

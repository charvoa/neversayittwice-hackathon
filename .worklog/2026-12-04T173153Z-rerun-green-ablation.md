**Their words:**
(no new message: this reply follows the end of the Mono/J5/Cold/Long rerun and of the plugin-off run)

**What I did:**
- I read the 3/3 rerun after the project-root fix: Mono, J5, Cold and Long all 3/3 (eval/results/20261204T172541). Together with the full run (20261204T171140), all 23 scenarios have now passed 3/3 on the current code. I committed the fix (94ba294).
- I ran the ablation: all 23 scenarios once without the plugin (20261204T172741-noplugin): 6/23. Five of the six are negative scenarios, which pass when nothing is kept or refused: Real, OneOff, SecretOut, Secret, Mono. The sixth is Py: without the plugin, Claude found `PYTHONPATH=src` on its own in session 2, so Py does not show what the plugin adds. I will write that in docs/STATUS.md rather than count it as a plugin result. Every other scenario fails without the plugin on the checks that need something kept, retired or refused.
- I started the strict run (all 23 once, default permission mode, nothing pre-approved) in the background and read docs/STATUS.md to update it once strict is in.

**Files changed:** none in this step beyond the commit (solution/lib/cli.js, solution/lib/events/sessionStart.js, solution/test/root-p3.test.js, eval/scenarios/j5-replace-not-add.mjs, two work log entries)

**Where it stands:** not finished. Waiting for the strict run; then docs/STATUS.md with the Phase 3 evidence, then a commit. I will ask before Phase 4.

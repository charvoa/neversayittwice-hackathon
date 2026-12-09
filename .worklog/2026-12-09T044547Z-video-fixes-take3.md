# The video take's mistakes fixed; take 3 recorded

**Their words:** let's try to fix it before taking another shot

update ?

**What I did:** I read take 2's own session transcripts to find what caused each mistake, then fixed four, each test-first (the new test failed before the fix): `--paths` for a folder the project does not have is refused, and the usage examples no longer say `src/api/**`; a build step whose outputs a kept rule already guards no longer asks for a lesson; the prompt-time sweep runs again when git moved since the last one (a merge in the person's own shell never reached a hook); an open "what next?" question is no longer read as a question whose answer must be kept. One test expectation changed and is named in its commit. Version 1.0.4. Unit 823/823, unseen 5/5, perf 15/15; Sonnet 27x2 54/54 (`20261209T043816-sonnet`); Haiku 27x2 and holdout3 were still running, with no Haiku failure so far and the known H3-07 #3 miss on holdout3. I pushed both commits and recorded take 3, which installed 1.0.4 from GitHub.

**Files changed:** solution/lib/cli.js, solution/lib/text.js, solution/skills/remember/SKILL.md, solution/lib/generated.js, solution/lib/expiry.js, solution/lib/capture.js, solution/.claude-plugin/plugin.json, solution/test/video-fixes-p22.test.js, solution/test/cli.test.js, solution/test/expire.test.js.

**Where it stands:** not finished: take 3 still to cut and check; Haiku and holdout3 results and the STATUS update to come.

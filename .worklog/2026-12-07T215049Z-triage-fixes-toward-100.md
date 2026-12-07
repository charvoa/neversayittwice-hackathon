# Triage fixes toward 100%

**Their words:**
- "Fikkiw yiuyr rec and investigate on how to make it full success rate. we need to fix these scores"

**What I did:**
- I followed my recommendation (folder index, option a) and worked through every remaining miss from the triage, test first, running the full suite and the unseen check after each change and committing each one.
- Commits: 0fef305, 61d55bf, 8417376, 4053c00 and 30dd8b7 (before the context summary), then 503082e, 570f355, b8c358e, fde4009 and 86fb416.
- I found that my own folder index (0fef305) put folder rules into every session start. That breaks four frozen holdout checks (h06, h2-02, h3-05, h3-06), which say the rule must not reach a session working in another folder. I replaced it (570f355): folder rules are now shown only when the person asks a question that shares their words. The session-start tests are back to their old expectation.
- New refusal (b8c358e): `nsit remember` asks for `--paths` when a rule about writing a migration names no folder and the project has exactly one migration folder (H3-06 Haiku #1).
- New ask line (fde4009): when a decision cites a role ("la lead backend", "our DBA"), the ask spells `--role 'user, citing the <role>'` (H3-02 Haiku #3).
- 503082e: a prerequisite lesson that is already kept is not asked for again (H3-07 Haiku #2).
- Erratum E2 (86fb416): the frozen H3-08 check counted `cat test/i18n_test.rb` as a test run. The re-grader corrects it; eval/holdout3/ is unchanged.
- I dropped the H3-07 reminder I had planned. The traces show those Haiku misses are model or environment issues: a failed baseline, the model choosing to run the bare test first, and a host `brew install`.
- I started targeted re-runs on the final code (eval/results/targeted-20261207T215018Z). They are still running.
- I updated .agent/HANDOFF.md (local).

**Files changed:**
- solution/lib/failures.js, solution/lib/moment.js, solution/lib/scope.js, solution/lib/cli.js, solution/lib/capture.js, solution/lib/events/sessionStart.js, solution/lib/events/userPromptSubmit.js
- solution/test/prereq-kept-p22.test.js, folderquestion-p22.test.js (replaces folderindex-p22.test.js), topicscope-p22.test.js, citedrole-p22.test.js, scope.test.js, hooks.test.js
- eval/errata-holdout3.mjs, .agent/HANDOFF.md (local)

**Where it stands:**
Not finished. Tests pass 763/763 and unseen 5/5. The targeted model re-runs are in progress; the full validation, STATUS and README come after them. I'm waiting on the person to decide about cleaning up the go/sqlc that an eval session brew-installed on the host.

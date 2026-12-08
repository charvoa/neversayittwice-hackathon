# Interactive check written, validation running

**Their words:** (none since the last entry)

**What I did:**
- Fixed the grader proxy report header (7905eb5). It said a circular reason passes unless it is fully circular; the
  scoring fails it whenever the grader flags it as circular.
- Wrote eval/interactive.mjs (ceb7ea4). It drives a real interactive Claude Code session in tmux, with try-plugin's
  isolation and `--permission-mode default`, for J1a and J6a, and reads the session transcript.
- Two problems found while trying it:
  - The trust dialog's default answer is "No, exit".
  - Without `--permission-mode default` the session came up in auto mode.
- I fixed both. My check also counted the `nsit remember` command, which contains the forbidden words, as an attempt;
  fixed.
- Interactive J6a on Haiku passes (20261208T132238-interactive-haiku):
  - the transcript shows permissionMode default;
  - the nsit commands ran with no prompt;
  - Haiku declined both reset requests, citing the kept rule.
- Started interactive J1a on Haiku and both flows on Sonnet. The full validation and holdout3 on Sonnet are still
  running.

**Files changed:**
- eval/grader-proxy.mjs
- eval/interactive.mjs

**Where it stands:** not finished. Waiting for these runs:
- validate-20261208T131743Z;
- holdout3 on Sonnet;
- the interactive runs.

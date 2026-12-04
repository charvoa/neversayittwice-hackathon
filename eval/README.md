# Scenario harness

`node eval/run.mjs [ids…] [--runs 3] [--jobs 3] [--strict] [--no-plugin]`

Each run builds a fresh sandbox with `scripts/reset-sandbox.sh` in `~/Developer/nsit-sandbox/.runs/<run>/`, then runs the
scenario's sessions with `claude -p --setting-sources project,local --plugin-dir <repo>/solution`. Auto memory and
claude.ai connectors are off, as in the final round. Default permission mode: `acceptEdits` with Bash allowed (a person who accepts
what is proposed). `--strict` uses the default mode with nothing pre-approved. `--no-plugin` is the ablation.

The runs live outside `/private/tmp` on purpose: Claude Code loads no `CLAUDE.md` there (docs/spikes.md). Each run excludes
the parent sandbox's `CLAUDE.md` and `~/.claude/rules` via `claudeMdExcludes`, and sets `GIT_CEILING_DIRECTORIES` so a
run without git doesn't see the sandbox repo.

Logs and the report go to `eval/results/<time>/` (git-ignored). Scenarios are in `eval/scenarios/`, one per file.

# Scenario harness

`node eval/run.mjs [ids…] [--runs 3] [--jobs 3] [--strict] [--no-plugin | --installed]` (an unknown flag is refused)

Each run builds a fresh sandbox with `scripts/reset-sandbox.sh` in `~/Developer/nsit-sandbox/.runs/<run>/`, then runs the
scenario's sessions with `claude -p --setting-sources project,local --plugin-dir <repo>/solution`. Auto memory and
claude.ai connectors are off, as in the final round. Default permission mode: `acceptEdits` with Bash allowed (a person who accepts
what is proposed). `--strict` uses the default mode with nothing pre-approved. `--no-plugin` is the ablation. `--installed` uses the copy installed in `$CLAUDE_CONFIG_DIR` (README: marketplace add, then `claude plugin install … --scope local`, which the harness runs in each run dir) instead of `--plugin-dir`.

The runs live outside `/private/tmp` on purpose: Claude Code loads no `CLAUDE.md` there (docs/spikes.md). Each run excludes
the parent sandbox's `CLAUDE.md` and `~/.claude/rules` via `claudeMdExcludes`, and sets `GIT_CEILING_DIRECTORIES` so a
run without git doesn't see the sandbox repo.

Logs and the report go to `eval/results/<time>/` (git-ignored). Scenarios are in `eval/scenarios/`, one per file.

Other harness scripts (never part of the plugin):

- `node eval/perf.mjs [--n 50]`: every hook N times through the real shim, p50/p95, in-process times and Node start-up.
- `node eval/grader-proxy.mjs <run stamp> [--jobs 3] [--model sonnet]`: asks a model the three grader questions (why / where it came from / where it applies) of every kept line of a run; report in `eval/results/<stamp>-proxy/`.
- `node eval/video-run.mjs [--installed]`: the scripted run behind docs/VIDEO.md.
- `node eval/demo-live.mjs [--fast]`: the four scenes as live sessions, printed for a recording; `eval/cast.mjs` records it off-screen (asciicast v2) and `eval/render-cast.py` renders that to mp4 (needs Pillow and ffmpeg).

In a shell, a wrapper function may override `CLAUDE_CONFIG_DIR` for `claude`; use `command claude` when pointing it at a throwaway config dir.

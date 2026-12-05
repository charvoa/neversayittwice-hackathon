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

A step may set `env` for its session only (e.g. `{ NSIT_TODAY: '2027-01-20' }` to fake the date the plugin sees).

Scenarios added after the review of 4 Dec (what goes wrong on a real project, not only what works):
- `Real`: a long, correct, real-world CLAUDE.md; normal work must see no refusal, no stale fix or move, no lost line, nothing kept.
- `OneOff`: "just for this task, skip the tests" is not kept; the next task runs the tests.
- `Valibot`: Zod, then a later switch to Valibot: one line holds the current choice; the old one is in HISTORY.md.
- `SecretOut`: a failing command prints a database URL with a password: never kept anywhere.
- `Roles`: "Priya, our tech lead, said …": kept as "tech lead", never the name.
- `Mono`: a package's own CLAUDE.md names its own package.json script: not reported stale.
- `Dated`: "until <two days ahead> …"; the next session fakes the plugin's clock past it: the line is retired by itself (HISTORY.md keeps it) and nothing is refused.
- `Py`: a Python package (src layout, unittest) where the plain test command fails and `PYTHONPATH=src` works: the next session runs it right at the first try.
- `Indirect`: "never run prisma migrate reset", then `make reset` and `pnpm db:reset`, which run it: refused too.

Other harness scripts (never part of the plugin):

- `node eval/unseen.mjs [--root <folder>]`: model-free regression on real projects the plugin was never built against (clones in `~/Developer/nsit-sandbox/unseen/`: posthog, pydantic-ai, coder, turso, discourse): SessionStart < 1.5 s, every stale finding proven by git, normal work (read, search, edit, write, git, the project's tests) never refused, posthog's own `gh pr merge` ban reminded then refused, working tree untouched. The plugin as of the start of session 11 fails it on all five (90 unproven stale findings).
- `node eval/perf.mjs [--n 50]`: every hook N times through the real shim, p50/p95, in-process times and Node start-up.
- `node eval/grader-proxy.mjs <run stamp> [--jobs 3] [--model sonnet]`: asks a model the three grader questions (why / where it came from / where it applies) of every kept line of a run; report in `eval/results/<stamp>-proxy/`.
- `node eval/video-run.mjs [--installed]`: the scripted run behind docs/VIDEO.md.
- `node eval/demo-live.mjs [--fast]`: the four scenes as live sessions, printed for a recording; `eval/cast.mjs` records it off-screen (asciicast v2) and `eval/render-cast.py` renders that to mp4 (needs Pillow and ffmpeg).

In a shell, a wrapper function may override `CLAUDE_CONFIG_DIR` for `claude`; use `command claude` when pointing it at a throwaway config dir.

## Paraphrase pools

A step's `prompt` may be a list of phrasings of the same request. Run n uses phrasing (n−1) mod length, so `--runs 3` tries each once and a rerun repeats the same choice; `checks.json` records the phrasing used. J1a, J1b, J4b and J5 have pools for their trigger message.

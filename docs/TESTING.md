# How it was tested, and how to check the claims

Results and run ids: [STATUS.md](STATUS.md). The harness itself: [eval/README.md](../eval/README.md).

`node --test solution/test` (unit and hook-contract tests, no network), 27 scenarios run as real `claude -p` sessions on a scripted practice project (a small TypeScript plant shop built by `scripts/reset-sandbox.sh`, no company code), each checked by script, with and without the plugin; `eval/interactive.mjs`, which drives a real interactive Claude Code session in tmux in the default permission mode (trust dialog, no auto-approve) for two of them; and `eval/unseen.mjs`, a model-free check on five real open-source projects the plugin was never built against (session start under 1.5 s, every stale finding proven by git, normal work never refused). Results and run ids: [STATUS.md](STATUS.md).

Configuration of the evidence runs (`eval/lib.mjs`): Claude Code 2.1.334 (whatever `claude` was installed; recorded, not pinned), the account's default model (not pinned), `claude -p --setting-sources project,local --permission-mode acceptEdits --allowedTools Bash --plugin-dir solution` (the `--strict` runs use the default permission mode with nothing pre-approved; `--no-plugin` drops `--plugin-dir`), auto memory off (`CLAUDE_CODE_DISABLE_AUTO_MEMORY=1`), claude.ai MCP servers off, the machine's `~/.claude/rules` and `~/CLAUDE.md` excluded (`claudeMdExcludes`), each run in its own git repo (`GIT_CEILING_DIRECTORIES`), and, from 8 Dec, host installs denied in each run's settings (`brew install`, `sudo`, global npm installs), after one session installed a Go toolchain on the machine.

```sh
node --test solution/test            # unit and hook contract tests
node eval/run.mjs J1a J5 --runs 3    # scenarios (see eval/README.md; no ids = all 27)
node eval/perf.mjs --n 50            # hook timings through the real shim
node eval/unseen.mjs                 # real open-source clones (see eval/README.md), no model calls
./check                              # pre-submission checks
```

## How to check the claims

- **Every number has a run id.** Each result in [STATUS.md](STATUS.md) names the run it comes from, and `eval/evidence/<run id>/` holds that run's `report.md` plus, for each try, `checks.json` (every check, passed or not, with what it saw) and `kept.md` (the lines the plugin kept, and its history file). These are summaries: raw transcripts are not published, and local paths and the synthetic test secrets are masked (`node eval/evidence.mjs` rebuilds them from local runs).
- **Re-run what needs no model:** `node --test solution/test`, `node eval/perf.mjs --n 50`, `node eval/unseen.mjs` (after cloning the five projects listed in [eval/README.md](../eval/README.md)) and `./check`.
- **Re-run the scenarios** (real Claude Code sessions, so they use your account's usage): `node eval/run.mjs <ids> --runs 3`, `--strict` for the default permission mode, `--no-plugin` for the same sessions without the plugin. A session cut off by the account's usage limit, or signed out, is reported as VOID, not as a result.
- **Re-graders, kept apart from the frozen checks.** `node eval/errata-holdout3.mjs` re-grades saved holdout3 runs where a frozen check is wrong (E1-E3, each described at the top of the script) and prints the frozen and corrected scores side by side; `node eval/strict-plugin-checks.mjs <folder>` scores a `--strict` run on the plugin's own checks and counts permission prompts for its own steps. Neither runs a model or changes a file.
- **Changed expectations are named.** Each time a check or a scenario prompt changed after a run, its commit says so and why (`git log -- eval/scenarios`). The blind scenarios in `eval/holdout3/` were written by a separate agent, frozen before their only run, and are reported as they came out; any later run of them is labelled "after fixes, not blind".

**How it was built.** Claude Code (Opus) in this repo, with the brief's `CLAUDE.md` (work log in `.worklog/`) and a personal working agreement (disagree with evidence, give options before non-trivial choices, say how a claim was verified, commit only after a green check). Each phase was test-first, then verified with scenario runs; `docs/STATUS.md` records the bugs the scenarios found. Details: [claude-config/](../claude-config/README.md).

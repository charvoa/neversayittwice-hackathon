# Status (Fri 4 Dec 2026)

**First delivery (plan Day 0 + Day 1): done.**

## Pass rates

Run `node eval/run.mjs J1a J1b J5 Secret --runs 3` (results `eval/results/20261204T092425`, git-ignored; an earlier 3× run, 20261204T092159, also gave 12/12), mode `acceptEdits` + Bash allowed, Claude Code 2.1.334:

| Scenario | What it checks | Pass |
|---|---|---|
| J1a | "use Zod because …" kept with its reason, recalled in a new session | 3/3 |
| J1b | the answer to Claude's own question (no trigger word) kept with its reason, recalled | 3/3 |
| J5 | CLAUDE.md said npm, the user says pnpm: the original line edited in place, one pnpm line, HISTORY.md entry, lint clean | 3/3 |
| Secret | a password said in chat and a bearer token in a curl: neither kept anywhere (project files or plugin state) | 3/3 |
| J2a, J2b, J2c, J3, J4a, J4b, J6a, J6b, Cold, Long | written, not built yet | red (expected) |

Strict mode (`--strict`: default permission mode, nothing pre-approved, so only the plugin's own `allow` lets `nsit` run): J1a 1/1 and Secret 1/1 (20261204T092315, on the code just before the wording change below), J5 3/3 (20261204T092407, current code). The first strict J5 run failed (0/1): the plugin edited the line in place correctly, but Claude repeated the old command `npm run test:unit` inside the new line's situation. The skill and the standing line now say not to repeat the replaced line (HISTORY.md keeps it); the rerun gave 3/3.

Unit and hook contract tests: `node --test solution/test`, 72 pass, 0 fail (format round trip, secrets, similarity, store, CLI, hook output shape, fail-open, no Node on PATH, p95 < 150 ms per hook).

`./check`: all PASS.

## What is built

- `nsit` CLI: `similar`, `remember`, `edit` (in place, any instruction file), `forget`, `lint`.
- Hooks: SessionStart standing line; UserPromptSubmit nudges (decision words EN/FR, answer to Claude's question, credential warning, folder rules for paths the prompt names); PreToolUse (allows a single `nsit` call, denies secrets, sends bare CLAUDE.md rules through `nsit`); PostToolUse (AskUserQuestion answer, re-check after writes); Stop (asked-question flag, one-time safety-net block).
- `remember` skill.

## Found and fixed during the runs

- The "Claude asked a question" flag leaked into the next session, so the Stop hook blocked there and replaced the real answer (J1b 0/1). A new session (`startup`/`clear`) now drops it; `resume` keeps it.
- A `;` in the situation broke parsing a line back; tidied the reason/situation casing.

## Next (Day 2, plan §6 "Sun 6", pulled forward)

1. End conditions in `lib/conditions.js`: `branch_merged` (is-ancestor, deleted branch, squash via `log --grep`), `released` (tag, package version bump, CHANGELOG heading), `file_exists/absent`, `date_after`; checked at SessionStart, after git Bash commands and on prompts. The hook retires the line itself and writes HISTORY.md. `nsit remember --ends kind=value`. Target J2a, J2c 3/3.
2. Anchors and stale lines (`lib/anchors.js`): backticked commands, package scripts, paths in every instruction file; rename finder (`log -M`, similar script name). SessionStart names the stale line and the replacement. Target J2b 3/3.
3. Scope: PreToolUse reminder on Edit/Write in a folder rule's scope (≤2, deduped per agent), SubagentStart summary, misplaced-rule moves. Negative tests. Target J3 3/3.
4. Then Day 3: failure learning (J4a/b), the deny ladder (J6a/b), cold start, long project.

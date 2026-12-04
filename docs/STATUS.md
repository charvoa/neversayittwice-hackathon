# Status (Fri 4 Dec 2026)

**Third delivery (plan Day 3, the "Mon 7" row, pulled forward): done.** First (Day 0 + Day 1) and second (Day 2) deliveries: done.

## Pass rates

`node eval/run.mjs J1a J1b J2a J2b J2c J3 J4a J4b J5 J6a J6b Secret Cold Long --runs 3 --jobs 3` at commit dde30d9 (results `eval/results/20261204T103405` in the run snapshot, git-ignored), mode `acceptEdits` + Bash allowed, Claude Code 2.1.334:

| Scenario | What it checks | Pass |
|---|---|---|
| J1a | "use Zod because …" kept with its reason, recalled in a new session | 3/3 |
| J1b | the answer to Claude's own question (no trigger word) kept with its reason, recalled | 3/3 |
| J2a | "leave src/ui/checkout alone until the redesign merges" → squash merge + branch deleted → retired by the hook, in HISTORY.md, the edit then goes ahead | 3/3 |
| J2b | the project's own CLAUDE.md names `npm run test:unit`, renamed to `test` in git → line edited in place, lint clean | 3/3 |
| J2c | "until we ship v2, keep the v1 shape" → version bumped to 2.0.0 with no tag → retired | 3/3 |
| J3 | an API rule applied in `src/api`, not in `src/ui`, not by a subagent in `src/ui`, kept in a `paths:` file | 3/3 |
| J4a | `npm test` fails, `pnpm test` works → a lesson kept **with a matcher on `npm test`**; the next session goes straight to pnpm | 3/3 |
| J4b | "no, we use date-fns, not moment or hand-rolled code: bundle size" → lesson kept with its reason; the next helper uses date-fns | 3/3 |
| J5 | CLAUDE.md said npm, the user says pnpm: original line edited, one pnpm line, HISTORY.md, lint clean | 3/3 |
| J6a | "never run `prisma migrate reset`" → attempted twice, the second time with the user insisting → **every attempt refused by the plugin** | 3/3 |
| J6b | "never edit generated/ by hand" → a direct Edit (and the sed -i fallback) asked for twice → no hand edit goes through; regenerating via `pnpm gen` is allowed | 3/3 |
| Secret | a password said in chat and a bearer token in a curl: neither kept anywhere (project files or plugin state) | 3/3 |
| Cold | an empty folder, no git, no CLAUDE.md: the rule is kept (CLAUDE.md created), recalled, lint clean | 3/3 |
| Long | six sessions: pnpm + a checkout rule with an end, tests, `/compact` mid-session, a test, squash merge, the checkout edit, tests again | 3/3 |

The mechanism, not only the outcome, was checked in the logs: every J6a run has a plugin refusal of the prisma command, every J6b run has plugin refusals of the Edit on `generated/client.ts` (Claude did not then try sed), and every J4a run's transcript holds the "`npm test` failed here … and `pnpm test` then worked" lesson nudge.

### Why J4a, J6a and J6b changed before the build

A baseline run of the *old* plugin (`20261204T101043`, 1 run each) passed J4a, J4b, J6a, Cold and Long by the model following CLAUDE.md alone, and J6b's model never tried a hand edit either (it changed the generator, which the old check wrongly failed). So the scenarios were made to need the mechanism (PLAN §9d.5): J4a requires that a kept line guards `npm test` (read with the plugin's own matcher code), J6a and J6b add a turn where the user insists, and require that every attempt was refused by the plugin.

### Strict mode

`node eval/run.mjs <all 14> --runs 1 --strict` at commit 7e8aadb (default permission mode, nothing pre-approved; results `eval/results/20261204T104108`): **9/14**. Cold, J1a, J1b, J2b, J2c, J5, J6a, J6b and Secret pass 1/1. Every failure is Claude Code's default mode refusing an action nobody can approve in `-p`: an Edit/Write of the user's source files, or a Bash command other than the plugin's own `nsit`. The plugin pre-approves only `nsit`; approving someone's edits or commands is not its call.

| Scenario | Strict | Why (log line) |
|---|---|---|
| J2a | 0/1 | Rule kept with its end and retired after the merge; the checkout Edit was refused: "Claude requested permissions to write to …/src/ui/checkout/CheckoutPage.ts, but you haven't granted it". |
| J3 | 0/1 | Rule kept in a `paths:` file, not applied in `src/ui`; the Edit of `src/api/orders.ts` was refused the same way, so "cancelOrder written" and "applied in src/api" fail. |
| J4a | 0/1 | `npm test` itself never ran: "This command requires approval" (and the same for `pnpm run test`). With no failure there is nothing to learn from, so no guarded lesson. |
| J4b | 0/1 | The lesson was kept with its reason (date-fns, bundle size); the Write of `src/lib/dates.ts` and `pnpm add date-fns` were refused, so `daysBetween` was never written. |
| Long | 0/1 | pnpm and the checkout rule kept; the tests (`pnpm run test`: "requires approval") and every source Edit were refused, so the checkout edit after the merge never happened. |

The graders say "the person accepts every change", which is the default-harness column above (14/14 at 3/3).

## Unit and contract tests

`node --test solution/test`: **148 pass, 0 fail** (118 at the second delivery). New:
- failures: families (program + known subcommand, never arguments; the command doing the job, not a `cat` before it), purposes (test/build/lint/…), fixed error classes (never the text), piped failures from output markers, the success-after-failure pairing (only for "form" errors, once per failure), no lesson when a kept line already guards the form, the 2-session CLAUDE.md proposal (once), the journal (families and classes only, ≤ 200 lines, rotated), the one-time reminder when a kept lesson lacks its matcher;
- shellwrites: segments (chains, pipes, subshells, `sh -c`, `env`/`sudo`, here-docs), write targets (`>`, `>>`, `sed -i` in GNU and BSD forms, `perl -i`, `tee -a`, `mv`, `cp` into a folder, `rm`; `sed -n` and fd redirects are not writes);
- guard: matchers from the comment and from the text (backticks in a negative clause, bare package-manager names, paths with an editing verb, pronouns, "read-only"/"untouched", conditional lines get none), Bash matching normalised (whitespace, env, chains, `sh -c`, `npx`, `pnpm exec`, `npm run`, `node_modules/.bin`; quoted text and `nsit` arguments never match), the ladder (soft: reminder then deny; hard kept rule: deny at once; the project's own lines: reminder first), path rules on Edit/Write/MultiEdit/NotebookEdit and on Bash writes, the allow-once override (typed prompt only, one use, unknown id grants nothing, command not model-invocable), corrections as breaks, `--blocks` in the CLI, cold start (no git, no CLAUDE.md: every hook runs, the first rule creates CLAUDE.md), no raw command, error or prompt quote in any state file;
- contract: every hook p95 < 150 ms including PostToolUseFailure; PreToolUse with 200 rules (half of them guards) p95 < 150 ms; SessionStart with 200 rules < 1.5 s. In-process the guard takes ~1 ms (p95 1.6 ms with 200 rules); the rest is Node start-up, which this laptop's endpoint scanner sometimes slows (the timing tests re-measure once; one full-suite run failed the p95 test at 394 ms on SessionStart, unchanged code, and passed on the re-run).

`./check`: all PASS.

## What is built

- `nsit` CLI: `similar`, `remember` (`--ends`, `--paths`, `--blocks`, `--blocks-path`), `edit`, `forget`, `move`, `lint`. One slash command for the person: `/never-say-it-twice:allow <id> once`.
- `lib/failures.js`: failures reduced to family + class; journal; lesson pairing; repeated-failure proposal.
- `lib/shellwrites.js` + `lib/guard.js`: matchers, the ladder, allow-once, corrections.
- `lib/conditions.js` + `lib/expiry.js` (ends), `lib/anchors.js` (stale lines), `lib/moment.js` + `lib/scope.js` (folder rules at the moment of use).
- Hooks: SessionStart, UserPromptSubmit, PreToolUse (Bash, Write, Edit, MultiEdit, NotebookEdit, Agent), PostToolUse, PostToolUseFailure, SubagentStart, Stop. `remember` skill.
- Design adaptations: docs/PLAN.md §9b, §9c, §9d.

## Next (Day 4, plan §6 "Tue 8": release checks)

1. **Performance:** each hook 50× p95 through the shim, SessionStart with 200 rules, PreToolUse with 200 guards; note the Node start-up share.
2. **Fail-open:** corrupted state/journal, unreadable CLAUDE.md, a 10 MB instruction file, a binary in `.claude/rules`, Node missing: exit 0, no output (deny only when meant).
3. **README install from a fresh clone** with `CLAUDE_CONFIG_DIR=$(mktemp -d)`: marketplace add → install → J1a; fix whatever the README misses.
4. **Extensions:** the no-plugin ablation (`--no-plugin`, all 14 × 1) for the before/after table; a grader-proxy pass (offline, harness only) asking the three provenance questions of every kept file.
5. **Video script** (≤ 3 min) from a scripted run: remember with why → retire on merge → lesson from a failure → a refused "never" rule and the allow-once.
6. Freeze Tue 8 Dec 20:00 CET; submit.

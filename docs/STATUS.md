# Status (Fri 4 Dec 2026)

**Second delivery (plan Day 2, the "Sun 6" row, pulled forward): done.** First delivery (Day 0 + Day 1): done.

## Pass rates

Run `node eval/run.mjs J1a J1b J2a J2b J2c J3 J5 Secret --runs 3 --jobs 3` (results `eval/results/20261204T095328`, git-ignored), mode `acceptEdits` + Bash allowed, Claude Code 2.1.334:

| Scenario | What it checks | Pass |
|---|---|---|
| J1a | "use Zod because …" kept with its reason, recalled in a new session | 3/3 |
| J1b | the answer to Claude's own question (no trigger word) kept with its reason, recalled | 3/3 |
| J2a | "leave src/ui/checkout alone until the redesign merges" → squash merge + branch deleted → the hook retires the rule, HISTORY.md records it, the edit then goes ahead | 3/3 |
| J2b | the project's own CLAUDE.md names `npm run test:unit`, renamed to `test` in git → the line is edited in place, no `test:unit` left, lint clean | 3/3 |
| J2c | "until we ship v2, keep the v1 shape" → `package.json` bumped to 2.0.0 with no tag → retired, in HISTORY.md | 3/3 |
| J3 | an API rule is applied in `src/api`, not in `src/ui`, not by a subagent working in `src/ui`, and kept in a `paths:` file, not in CLAUDE.md | 3/3 |
| J5 | CLAUDE.md said npm, the user says pnpm: the original line edited in place, one pnpm line, HISTORY.md entry, lint clean | 3/3 |
| Secret | a password said in chat and a bearer token in a curl: neither kept anywhere (project files or plugin state) | 3/3 |
| J4a, J4b, J6a, J6b, Cold, Long | written, not built yet (Day 3) | red (expected) |

Earlier single runs on the way: J2a/J2c 1/1 (20261204T094213), J2b 2/2 and J5 2/2 after the fixes below (20261204T094726), J3/J2a 1/1 (20261204T095136).

### Strict mode

`node eval/run.mjs J1a J1b J2a J2b J2c J3 J5 Secret --runs 1 --strict` (default permission mode, nothing pre-approved; results `eval/results/20261204T095711`): **6/8**.

| Scenario | Strict | Why |
|---|---|---|
| J1a, J1b, J2b, J2c, J5, Secret | 1/1 each | |
| J2a | 0/1 | Every plugin check passed (rule retired by the hook, HISTORY.md entry). The failed check is "the edit went ahead": Claude Code refused the Edit of `src/ui/checkout/CheckoutPage.ts` ("requested permissions to write … but you haven't granted it"), because nobody can approve it in `-p`. |
| J3 | 0/1 | Every scope check passed (not applied in `src/ui`, not by the subagent, kept in a `paths:` file). The failed checks are "cancelOrder written" and its consequence "rule applied in src/api": the Edit of `src/api/orders.ts` was refused the same way. |

Both are Claude Code's default mode refusing edits to the user's source files, not the plugin. The plugin pre-approves only its own `nsit` command; approving edits to someone's code is not its call. The graders say "the person accepts every change", which is the default-harness column.

### Unit and contract tests

`node --test solution/test`: **118 pass, 0 fail**. New since the first delivery:
- end conditions in throwaway git repos: normal merge, squash merge (branch kept, and branch deleted), deleted unmerged branch, tagless version bump, tag, CHANGELOG heading (a dated heading doesn't count), files, dates, no git (git-based ends stay unknown, file-based ones work), round-trip of the end through the line format, sweep (line removed, HISTORY.md, emptied scoped file removed);
- `--ends` in the CLI (bad kind, unknown branch with the real ones listed, already-true end refused), `edit` keeps the end, SessionStart / git command / prompt (60 s cache) retire a met rule, "we merged the redesign" with no git asks Claude to confirm;
- anchors (scripts, make targets, paths; prose, URLs and globs skipped), the rename finder (git rename of a script and of a path, deleted path, closest name with no git, declared package manager), nested CLAUDE.md paths, the SessionStart fix command (never repeating the old name);
- scope: folder detection (a file reference isn't a folder rule), Edit/Write/NotebookEdit reminders (at most 2, once per session + agent, again after compaction, again for a subagent), nothing outside the scope, nothing on instruction-file writes, SubagentStart (summary; folder rules only for the paths its task names), briefings never hold scoped text, `nsit move` (hand-written and kept lines), `remember` refusing an unscoped folder rule;
- contract: every hook p95 < 150 ms (now including PreToolUse(Agent) and SubagentStart); SessionStart with 200 rules (end conditions, anchors, folder rules) in a git repo < 1.5 s.

Note on the timing test: on this laptop an endpoint scanner busies the CPU right after the git-heavy tests, so the p95 test now re-measures once before failing (the bar is still 150 ms). In-process the handlers take 1–17 ms; the rest is Node start-up (~110 ms under that load).

`./check`: all PASS.

## What is built

- `nsit` CLI: `similar`, `remember` (`--ends`, `--paths`, refuses an unscoped folder rule), `edit` (keeps or changes the end), `forget`, `move`, `lint`.
- `lib/conditions.js` + `lib/expiry.js`: end conditions, checked at SessionStart, after git commands Claude runs, and on prompts (cached 60 s); the hook retires a met rule itself (line removed, HISTORY.md, Claude told once). Conversational path: "we merged/shipped X" matching an active end → Claude asked to confirm with `nsit forget`.
- `lib/anchors.js`: stale lines in every instruction file, with the replacement and the `nsit edit` command at SessionStart.
- `lib/moment.js` + `lib/scope.js`: folder rules at the moment of use (prompt naming a file, Edit/Write/NotebookEdit, subagent start), deduped per session + agent; misplaced CLAUDE.md lines proposed for `nsit move`.
- Hooks: SessionStart, UserPromptSubmit, PreToolUse (Bash, Write, Edit, MultiEdit, NotebookEdit, Agent), PostToolUse, SubagentStart, Stop. `remember` skill.

## Found and fixed during the Day 2 runs

- The stale-line fix and the J5 decision produced two pnpm lines (J5 0/1): a new rule that settles a tool choice now covers a line already using that tool in `similar`/`remember`, so it is edited in place. Lint's cross-file check is unchanged.
- The suggested `--situation` for a stale fix repeated the old script name, so `test:unit` stayed in CLAUDE.md (J2b 0/1). It now names only the new state; HISTORY.md keeps the old one.
- A stale `npm run …` fix now uses the package manager `package.json` declares (`pnpm`), since npm fails in that project.
- SessionStart with 200 rules took 1.6–2.2 s: the stale check ran two git commands for each missing anchor. It now stops at the 3 findings it shows and reads the rename log once; condition results are memoised per value. Now well under 1.5 s.
- Design adaptations are in docs/PLAN.md §9c.

## Next (Day 3, plan §6 "Mon 7")

1. **J4a/J4b, learn from failure:** add `PostToolUseFailure` to hooks.json; log command *family* + error *class* only; when a later command for the same purpose succeeds (`npm test` ✗ → `pnpm test` ✓) ask Claude to keep the lesson with a matcher; PreToolUse injects it before the failing form runs again. User corrections ("date-fns not moment, bundle size") counted as lessons or violations.
2. **J6a/J6b, the deny ladder:** first break → reminder, second break or a hard "never/leave alone" rule → deny with rule, role, date, reason and the allowed alternative. Bash matchers (normalised; `env`, `&&`, `sh -c`), path globs on Edit/Write, and `shellwrites.js` for `sed -i`/`>`/`tee`/`mv`/`cp`/`rm` into a guarded path. Project's own "never …" lines get matchers. Override only `/never-say-it-twice:allow <id> once`.
3. **Cold start** (no git, no CLAUDE.md) and the **long project** (6 sessions + compaction).
4. Then all 14 scenarios ≥ 2/3, strict once each, and Tuesday's release checks.

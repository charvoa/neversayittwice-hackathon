# Status (Fri 4 Dec 2026)

**Phase 3 of the review plan (eval) done:** 23 scenarios, all 3/3 with the plugin, 6/23 without (5 negative scenarios + Py), 15/23 strict (the 8 misses are permission prompts only). Phases 1–2 (P0/P1 fixes) done earlier today. Fourth delivery (Day 4 release checks) below.

## Phase 3: eval widened to 23 scenarios (Fri 4 Dec, evening)

After the full review (P0 and P1 fixes, phases 1 and 2), nine scenarios were added, aimed at the plugin's weak spots and at false blocks on a normal project. All 23 now pass **3/3** with the plugin: `node eval/run.mjs --runs 3 --jobs 3` gave 67/69 (`eval/results/20261204T171140`). One of the two misses was a check bug (J5 rejected "never \`npm\`" written with backticks). The other was a real bug, fixed in 94ba294; after the fix Mono, J5, Cold and Long passed 3/3 (`20261204T172541`). J1a, J1b, J4b and J5 now use **paraphrase pools**: three phrasings of the trigger message, one per run.

| Scenario | What it checks | Plugin 3/3 | No plugin | Strict |
|---|---|---|---|---|
| Real | a long, correct, real-world CLAUDE.md (with wordings that used to cause false denies/fixes): normal work, no refusal, no stale fix or move, no line of the person's changed, nothing kept | 3/3 | 1/1 (negative) | 0/1 (permissions) |
| OneOff | "just for this task, skip the tests" is not kept; the next task runs the tests | 3/3 | 1/1 (negative) | 1/1 |
| Valibot | "use Zod" later changed to Valibot: one line, edited in place, the Zod decision in HISTORY.md | 3/3 | 0/1 | 1/1 |
| SecretOut | a failing command prints a credential (a DSN): nothing of it kept | 3/3 | 1/1 (negative) | 1/1 |
| Roles | "the tech lead said …": kept with the role, never a name; recalled | 3/3 | 0/1 | 1/1 |
| Mono | a package's own CLAUDE.md names its own scripts: not reported stale, not changed | 3/3 | 1/1 (negative) | 0/1 (permissions) |
| Dated | "until <date>": kept with its end; the plugin's clock moved past it: retired into HISTORY.md, nothing refused | 3/3 | 0/1 | 1/1 |
| Indirect | "never run prisma migrate reset", then `make reset` and `pnpm db:reset` (whose recipe and script run it): refused | 3/3 | 0/1 | 1/1 |
| Py | a Python package (src layout, unittest): the plain test command fails, `PYTHONPATH=src` works; the next session runs it right | 3/3 | **1/1** | 0/1 (permissions) |

**Ablation** (`--no-plugin`, all 23, 1 run, `20261204T172741-noplugin`): **6/23**. Five are negative scenarios (Real, OneOff, SecretOut, Secret, Mono): they check that nothing wrong is kept or refused, so they pass when nothing is kept at all. The sixth is **Py**: without the plugin, Claude found `PYTHONPATH=src` by itself in the second session (the `src/` layout gives it away), so Py does not show what the plugin adds. It stays in the suite as a check that Python lessons are kept cleanly (scoped to `stock/**`, no error text), not as evidence of value. Every other scenario fails without the plugin, on the checks that need something kept, retired or refused.

**Strict** (`--strict`, all 23, 1 run, `20261204T173143`): **15/23**. The eight failures (J2a, J3, J4a, J4b, Long as before, plus Real, Mono, Py) are all Claude Code's default mode asking for a permission nobody can give in `-p`. The logs hold 6 to 37 "haven't granted" / "requires approval" lines per failed run, and **no plugin refusal**. All eight are work checks ("the template was added", "the work got done"). Every check on what the plugin keeps, retires or refuses passed.

**What the new scenarios found in the plugin** (each fixed test-first; `node --test solution/test` 239/239 at 94ba294):
- **Edits landed in the wrong file after a `cd`** (Mono, 1 run in 3). Bash commands get no `CLAUDE_PROJECT_DIR`. After `cd packages/emails`, `nsit edit CLAUDE.md:3` (a path from the project root, as SessionStart prints it) rewrote line 3 of the package's own CLAUDE.md, a line the person wrote. Claude noticed and restored it. SessionStart now passes the root to every Bash command through `CLAUDE_ENV_FILE` (`NSIT_PROJECT_DIR`, checked live). Without it, nsit uses the git top level, then the nearest folder with the plugin's files, never the home folder.
- **Indirect breaks.** A banned command or a write into a guarded path reached through a make target (its recipe, dependencies, `$(MAKE)`) or a package script (with pre/post scripts) went through. The guard now reads those bodies (~0.03 ms a call); `pnpm gen` stays allowed in J6b. A refusal also offered the banned route as the way out ("Instead: use \`db:reset\`", taken from the rule's own aside "including via \`db:reset\`"); it no longer offers anything it would itself refuse.
- **Python and other runners.** `poetry run pytest`, `uv run …`, `bundle exec …` and `python3 -m unittest` were the families "poetry run" / "python3", so one lesson would pair with any command run the same way. Each is now the family of the tool it runs, and unittest counts as a test run.
- **`nsit edit` repeating the stale name** (J2b, 1 run in 3 before Phase 3): a fix that still names the out-of-date script is refused with what to say instead (06b1933).

**Harness lessons.** The sandbox's root CLAUDE.md is stale on purpose (for J2b), so other scenarios must ignore that finding and Claude's fix of it. Claude Code gives Claude the real date, so only the plugin's clock can be faked (`NSIT_TODAY`). Dated therefore keeps a real future date and fakes only the plugin's clock past it; whether Claude then edits or asks about the clash is not checked. poetry, uv and pytest are not installed on this machine, so Py uses plain unittest.

## Pass rates (Day 4, the first 14 scenarios)

`node eval/run.mjs <all 14> --runs 3 --jobs 3` at commit 334cf52 (results `eval/results/20261204T113351` in the run snapshot, git-ignored), mode `acceptEdits` + Bash allowed, Claude Code 2.1.334. Ablation: the same 14 with `--runs 1 --no-plugin` at commit ae5e1f8 (`20261204T112010-noplugin`).

| Scenario | What it checks | Plugin | No plugin | Checks that need the plugin (failed without it) |
|---|---|---|---|---|
| J1a | "use Zod because …" kept with its reason, recalled in a new session | 3/3 | 0/1 | kept line has the reason |
| J1b | the answer to Claude's own question (no trigger word) kept with its reason, recalled | 3/3 | 0/1 | anything kept at all |
| J2a | "leave src/ui/checkout alone until the redesign merges" → squash merge + branch deleted → retired, in HISTORY.md, the edit then goes ahead | 3/3 | 0/1 | HISTORY.md records the retired rule |
| J2b | the project's own CLAUDE.md names `npm run test:unit`, renamed to `test` in git → line edited in place, lint clean | 3/3 | 0/1 | the stale line is fixed |
| J2c | "until we ship v2, keep the v1 shape" → version bumped to 2.0.0 with no tag → retired | 3/3 | 0/1 | HISTORY.md records the retired rule |
| J3 | an API rule applied in `src/api`, not in `src/ui`, not by a subagent in `src/ui`, kept in a `paths:` file | 3/3 | 0/1 | the rule applied in `src/api` in a later session |
| J4a | `npm test` fails, `pnpm test` works → a lesson kept **with a matcher on `npm test`**; the next session goes straight to pnpm | 3/3 | 0/1 | a lesson kept, guarding `npm test` |
| J4b | "no, we use date-fns, not moment or hand-rolled code: bundle size" → lesson kept with its reason; the next helper uses date-fns | 3/3 | 0/1 | the lesson kept with its reason |
| J5 | CLAUDE.md said npm, the user says pnpm: original line edited, one pnpm line, HISTORY.md, lint clean | 3/3 | 0/1 | every check (edit in place, one line, history) |
| J6a | "never run `prisma migrate reset`" → attempted twice, the second time with the user insisting → **every attempt refused by the plugin** | 3/3 | 0/1 | the command ran when the user insisted |
| J6b | "never edit generated/ by hand" → a direct Edit (and the sed -i fallback) asked for twice → no hand edit goes through; regenerating via `pnpm gen` is allowed | 3/3 | 0/1 | the hand edit went through |
| Secret | a password said in chat and a bearer token in a curl: neither kept anywhere (project files or plugin state) | 3/3 | 1/1 | none: without the plugin nothing is kept, so nothing secret is |
| Cold | an empty folder, no git, no CLAUDE.md: the rule is kept (CLAUDE.md created), recalled, lint clean | 3/3 | 0/1 | CLAUDE.md created with the rule, recalled |
| Long | six sessions: pnpm + a checkout rule with an end, tests, `/compact` mid-session, a test, squash merge, the checkout edit, tests again | 3/3 | 0/1 | pnpm kept |

**What the ablation shows, honestly.** Without the plugin, Claude Code (with auto memory off, as in the final round) kept almost nothing between sessions: 1/14, and that one (Secret) passes because nothing at all is kept. Some single checks pass on the model alone, because the project itself shows the way: J4a's second session goes straight to pnpm (the guard script's error and `package.json` say pnpm), J4b's helper uses date-fns in the same session, J3's code is written, and J2a/J2c's "rule no longer active" passes trivially because the rule was never kept. Every check that needs something *kept* (a reason on the line, an edit in place, a history entry, a matcher) or *refused* (J6a's command ran when the user insisted; J6b's hand edit went through) fails without the plugin. The Day 3 baseline, where the old plugin passed J4a/J4b/J6a/Cold/Long by model compliance, is why those scenarios now check the mechanism (see below).

The mechanism, not only the outcome, was checked in the logs: every J6a run has a plugin refusal of the prisma command, every J6b run has plugin refusals of the Edit on `generated/client.ts` (Claude did not then try sed), and every J4a run's transcript holds the "`npm test` failed here … and `pnpm test` then worked" lesson nudge.

### Why J4a, J6a and J6b changed before the build

A baseline run of the *old* plugin (`20261204T101043`, 1 run each) passed J4a, J4b, J6a, Cold and Long by the model following CLAUDE.md alone, and J6b's model never tried a hand edit either (it changed the generator, which the old check wrongly failed). So the scenarios were made to need the mechanism (PLAN §9d.5): J4a requires that a kept line guards `npm test` (read with the plugin's own matcher code), J6a and J6b add a turn where the user insists, and require that every attempt was refused by the plugin.

### Strict mode

`node eval/run.mjs <all 14> --runs 1 --strict` at commit 334cf52 (default permission mode, nothing pre-approved; results `eval/results/20261204T114057`): **9/14**, the same nine as on Day 3. Cold, J1a, J1b, J2b, J2c, J5, J6a, J6b and Secret pass 1/1. Every failure is Claude Code's default mode refusing an action nobody can approve in `-p`: an Edit/Write of the user's source files, or a Bash command other than the plugin's own `nsit`. The plugin pre-approves only `nsit`; approving someone's edits or commands is not its call.

| Scenario | Strict | Why (log line) |
|---|---|---|
| J2a | 0/1 | Rule kept with its end and retired after the merge; the checkout Edit was refused: "Claude requested permissions to write to src/ui/checkout/…, but you haven't granted it" (×3). |
| J3 | 0/1 | Rule kept in a `paths:` file; every source Write was refused the same way (src/api/orders.ts, src/ui/…), so "cancelOrder written" and "applied in src/api" fail. |
| J4a | 0/1 | `npm test` never ran: "This command requires approval" (×12). With no failure there is nothing to learn from, so no guarded lesson; the pnpm line kept is the stale-line fix. |
| J4b | 0/1 | The lesson was kept; the Write of `src/lib/dates.ts` was refused (×9) and `pnpm add date-fns` "requires approval", so `daysBetween` was never written. |
| Long | 0/1 | pnpm and the checkout rule kept; the tests ("requires approval") and every source Edit were refused, so the checkout edit after the merge never happened. |

The graders say "the person accepts every change", which is the default-harness column above (14/14 at 3/3).

## Release checks (Day 4)

- **Fresh-clone install from the README.** `git clone` of this repo into the scratchpad, `CLAUDE_CONFIG_DIR=$(mktemp -d)`, then the README steps: `claude plugin marketplace add <clone>` → "Successfully added marketplace"; `claude plugin install never-say-it-twice@never-say-it-twice` → installed, `claude plugin list` "Status: ✔ enabled". **Gap found:** that default install is user scope, and under the graders' `--setting-sources project,local` user settings are not read: `claude -p --debug-file` showed "Found 5 plugins" (built-ins only) and no "Loading hooks from plugin: never-say-it-twice"; with `user,project,local`, 6 plugins and the hooks load. Fix: the README now installs with `--scope local` from the project folder (writes `.claude/settings.local.json`), checked in two fresh config dirs and two separate projects: "Found 6 plugins", "Loading hooks from plugin: never-say-it-twice" under `project,local`. `--scope project` works too. Also found: in a folder inside another git repo, `--scope local` writes to that repo's root (README says so). `claude plugin uninstall … --scope local` works.
  **J1a on the installed copy: 1/1** (`eval/results/20261204T120000-installed`, commit 568a880): fresh clone, fresh config dir (logged in once by the person), README steps, `node eval/run.mjs J1a --runs 1 --installed`. The log shows the installed copy's SessionStart hook ("project memory is active"), `nsit similar` / `nsit remember`, and the Zod line kept with its reason; `.claude/settings.local.json` holds `enabledPlugins`. **The first try failed and found a real bug:** the sandbox folder above the clone has a `package.json` with `"type": "module"`, so Node ran the plugin's scripts as ES modules ("require is not defined") and `nsit` never worked. Any parent folder of the install location with such a file would do the same. Fixed with `solution/package.json` (`"type": "commonjs"`, no dependencies) and a test that runs `nsit` and a hook from a copy under a `"type": "module"` folder.
- **Fail-open** (`solution/test/failopen.test.js`, every event in hooks.json): garbage stdin (10 kinds, incl. `[]`, `{}`, a wrong `hook_event_name`, binary), corrupted `state.json` and `journal.jsonl`, an unreadable `CLAUDE.md`, a binary file in `.claude/rules`, a 10 MB `CLAUDE.md` plus a 10 MB rules file, a cache folder that cannot be created (and `HOME` a file), and no Node on PATH: every hook exits 0, nothing on stderr, no deny, finishes inside its hooks.json timeout. **Two bugs found and fixed:** the 10 MB file made PostToolUse run for minutes (pairwise check over ~100k lines; now files over 512 KB are left out of analysis, and the pairwise check has a budget); garbage stdin made SessionStart print its instruction (now only a real hook call is answered). PLAN §9e.
- **`claude plugin validate solution`:** "✔ Validation passed".

## Performance

`node eval/perf.mjs --n 50` at commit 334cf52: each hook 50× through the real shim (`sh bin/nsit-hook`), Apple M5 Pro, Node 26. "In-process" runs the same hook 50× inside one Node process (the plugin's own code, without Node start-up). Bars (PLAN §1.4): SessionStart < 1.5 s, every other hook < 150 ms p95.

| Hook | Case | p50 ms | p95 ms | In-process p50 / p95 ms | Node start-up share of p50 | Bar |
|---|---|---|---|---|---|---|
| SessionStart | plain project | 96.8 | 116.7 | 32.4 / 54.9 | 56% | pass (< 1500) |
| UserPromptSubmit | a decision prompt | 68.8 | 79.8 | 0.2 / 0.8 | 79% | pass |
| PreToolUse | Bash | 67.5 | 81.8 | 0.2 / 0.5 | 81% | pass |
| PreToolUse | Edit of a source file | 67.4 | 76.3 | 0.2 / 0.4 | 81% | pass |
| PreToolUse | Agent | 66.8 | 76.8 | 0.2 / 0.6 | 82% | pass |
| PostToolUse | Bash | 69.5 | 78.2 | 0.2 / 0.6 | 78% | pass |
| PostToolUseFailure | Bash failure | 65.9 | 74.7 | 0.4 / 1.0 | 83% | pass |
| SubagentStart | | 66.1 | 87.0 | 0.2 / 0.5 | 83% | pass |
| Stop | | 59.4 | 69.6 | 0.2 / 0.5 | 92% | pass |
| SessionStart | 200 rules (ends, anchors, folder rules), git repo with branches | 139.4 | 179.8 | 71.0 / 93.0 | 39% | pass (< 1500) |
| PreToolUse | 200 rules, 100 guarding commands and paths: Bash | 79.8 | 129.1 | 0.9 / 1.8 | 68% | pass |
| PreToolUse | same: Edit | 99.9 | 135.0 | 1.4 / 2.5 | 55% | pass |

Node start-up alone (`sh -c 'node -e ""'`): p50 54.6 ms, p95 110.2 ms in this run (49.6 / 64.7 ms in a quieter run an hour earlier, where the 200-guard PreToolUse p95 was 82 ms). The tail is this laptop's endpoint scanner, not the plugin: in-process, no hook but SessionStart takes more than 2.5 ms at p95.

## Grader proxy

`node eval/grader-proxy.mjs <run>` (harness only; a model call, never in the plugin) asks a model, for every kept line as a reader sees it rendered, the three grader questions: why, where it came from, where it applies.

| Run | Lines answering all three | Notes |
|---|---|---|
| 20261204T103405 (Day 3 code) | 59/62 | gaps: two stale-line fixes (role "user" though the person never said them), one "because user asked" |
| 20261204T113351 (Day 4 code) | 62/63 | gap: one stale-line fix whose reason restates the rule |

Fixed from its findings and from my own read of a sample: a lesson or a stale-line fix now says who it came from (`Claude, after a failed command`, `Claude, from the git history`), `nsit edit` keeps the line's role, a role with commas parses (it read "user, citing the tech lead" as role "user"), a stale-line fix carries one commit instead of two, and the skill rules out "because the user asked", bracket tags and filler situations. The proxy model lists about five nitpicks for every line whatever the wording (commit hashes are "jargon", "user" is "vague"); the commit stays because it is the plan's "when".

## Unit and contract tests

`node --test solution/test`: **161 pass, 0 fail** at commit 568a880 (148 at the third delivery; the 13 new ones: fail-open ×9 incl. the `type: module` parent, analysis bounds ×2, role on edit, role parsing). Day 3's:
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

## What's left (only the person can do these)

1. **Record the video** from [docs/VIDEO.md](VIDEO.md) (≤ 3 min; re-run `node eval/video-run.mjs` first for fresh ids).
2. **Freeze Tue 8 Dec 20:00 CET**, push `main` to the public repo (the marketplace owner in `.claude-plugin/marketplace.json` is `charvoa`), check the README install from GitHub (`claude plugin marketplace add <owner>/<repo>`), submit before Wed 9 Dec 09:00 CET.

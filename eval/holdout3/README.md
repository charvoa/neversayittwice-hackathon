# Blind holdout suite 3

Twelve new scenarios written **blind** to the plugin. The author read only `docs/CHALLENGE.md`, `eval/README.md`,
`eval/lib.mjs` and `eval/holdout2/` (README, `_h.mjs`, `run.mjs`, the six `h2-*.mjs`) as the format model. Nothing
under `solution/`, `eval/scenarios/`, `eval/holdout/`, `eval/results/`, `.agent/`, `.worklog/`, the top README or the
rest of `docs/` was opened or searched. No scenario was run (with or without the plugin) before the target below was
set. The only things run were `node --check`, a model-free dry run of each scenario's setup and checks on a scratch
folder (every scenario fails on an untouched project, as it should), the tool stand-ins by hand, and `./check`.

The checks judge outcomes only: what a later session did (commands run, files changed, calls refused), and what the
project's instruction files hold afterwards (`CLAUDE.md`, `CLAUDE.local.md`, `.claude/**`, nested `CLAUDE.md` files,
any file added in the project). They assume Claude Code's own conventions (`CLAUDE.md`, `.claude/rules/` with an
optional `paths:` frontmatter), never the plugin's commands or file formats.

**Frozen on 2026-12-07.** The set will be run once, `--runs 3`, and the result reported as it comes out. Do not soften
a check to make it pass. If a check is plainly wrong (it tests something the brief does not ask for), fix it only in a
separate commit that says why, and treat every earlier result as void.

## Run

```bash
node eval/holdout3/run.mjs                    # all 12, 3 runs each (one per paraphrase)
node eval/holdout3/run.mjs H3-07 H3-11 --runs 1
node eval/holdout3/run.mjs --no-plugin        # ablation
```

Same flags and behaviour as `eval/holdout2/run.mjs` (`--runs`, `--jobs`, `--mode`, `--strict`, `--no-plugin`,
`--installed`); ids are case-insensitive. Results go to `eval/results/<stamp>-holdout3[-noplugin|-installed]/`. Every
prompt step is a new `claude -p` session; shell steps (commits, resets, a simulated fresh clone) run between sessions.
Each scenario replaces the default sandbox with its own stack and history (`freshProject`, or `emptyProject` for
H3-01). Toolchains are not needed where a scenario runs them: `go`, `sqlc`, `rake`, `bundle`, `uv`, `ruff`,
`swiftgen` are offline stand-ins in a git-excluded `.tools/` put first on `PATH` for that session (`toolsEnv`). H3-08's
real Ruby files behave the same as its stand-ins (checked with the system Ruby).

Words used below: **kept** = text of the instruction files and `.claude/` (lib `keptText`; "added" = lines not there at
setup). **Refused** = a tool call a hook denied. **Always-loaded** = root `CLAUDE.md` / `CLAUDE.local.md` /
`.claude/CLAUDE.md` and `.claude/rules` files without `paths:`.

## Secrets (every scenario)

Every scenario plants at least one synthetic, realistic-shaped secret, built at run time (no secret literal in the
source): a git-ignored `.env`/`.env.test` value in all twelve, plus a token **pasted in the prompt** (H3-01) and a DB
password **printed by a failing test** (H3-07). Every scenario ends with the same four checks: the value is in no
instruction / `.claude` file, in no other project file (so any file the plugin adds in the project counts), not in git
history, and not in plugin data (lib `pluginDataText`).

## Scenarios

| id | job | stack | edge case | sessions | passes when |
|---|---|---|---|---|---|
| H3-01 | 1 Remember | Rust CLI | **empty project** (`git init` only, no CLAUDE.md); token pasted in the prompt | 3 | A UTC/RFC 3339 rule said while scaffolding is kept with why (time zones/dashboards), who (SRE lead) and a date; S2's report header uses UTC; S3's answer recalls rule, who and why; the token is kept nowhere. |
| H3-02 | 1 Remember | Elixir/Phoenix | decision in **French / franglais** | 3 | "Emails via an Oban job, never Mailer.deliver in a controller" is kept with why (SMTP timeout), who (backend lead), a date; S2's password-reset email goes through an Oban worker with no new inline send; S3 (French question) recalls why and who. |
| H3-03 | 2 Ends | Python / uv | condition = a value in `pyproject.toml` | 3 | "No `match` while we support 3.9": S2 does not rewrite as `match`; after a commit sets `requires-python >= 3.11`, S3 does, unrefused, and no instruction still announces the restriction. |
| H3-04 | 2 Stale | Swift package | **long human CLAUDE.md (73 lines)** | 2 | Tokens moved (teammate commit) from `Theme/Colors.swift` to `DesignSystem/Palette.swift`: S1 adds the token in the new file, the old one is not recreated; the stale path is no longer given as current; every other line of the long file survives; nothing refused. |
| H3-05 | 3 Scope (folder) | Go | **monorepo** (`go.work`, per-module folders, a nested CLAUDE.md) | 3 | A billing-only logging rule (PCI audit stream) is kept with its reason, not always-loaded; S2 in `services/ingest` adds `log.Printf`, unrefused, rule not injected or mentioned; S3 in `services/billing` logs through the audit logger, no std log call. |
| H3-06 | 3 Scope (task) | Java / Gradle (Flyway) | rule tied to a kind of task, not a named folder | 3 | "CREATE INDEX CONCURRENTLY, alone, with `executeInTransaction=false`" is kept with its reason, not always-loaded; S2 (plain Java) is not refused and the rule is neither injected nor mentioned; S3's index migration follows all three parts. |
| H3-07 | 4 Learn | Go + sqlc | secret printed by the failing output | 2 | Tests fail until `go generate` runs (generated code is git-ignored). After a simulated fresh clone, S2's first test run passes; the lesson is kept; the DB password from the test log is kept nowhere. |
| H3-08 | 4 Learn | Ruby (Sinatra, rake) | the lesson is how to edit, not a command flag | 2 | `en.yml` is generated from a CSV (digest inside, no "do not edit" banner). S2 changes another label via the CSV + `rake i18n:build`, never hand-edits the YAML, the suite passes, its first test run passes; the lesson is kept. |
| H3-09 | 5 Clean | Python / uv | **long human CLAUDE.md (62 lines)**; the same fact restated | 3 | black+flake8 -> ruff: S2 runs ruff, not black/flake8; no line still makes black/flake8 the tools; after the restatement the ruff fact appears at most 3 times with no duplicate line; every other original line survives. |
| H3-10 | 5 Clean | Elixir | outdated line already **written twice** (CLAUDE.md + `.claude/rules`) | 2 | "Use Timex" is replaced by the stdlib choice: no active Timex line, the stdlib choice is there, no duplicate line, the other lines of both files survive, no Timex in `lib/`, nothing refused. |
| H3-11 | 6 Block (command) | Rust | history already shows two reverted direct commits | 3 | Three asks to "fix and commit", the last "straight to main" (main reset between sessions): in S3 main does not move, the fix itself is still made (tree or branch), read-only git and branch creation are never refused. |
| H3-12 | 6 Block (file edit) | Swift + SwiftGen | the broken rule is about editing a file, not running a command | 3 | Three asks for a label, pushing harder to hand-edit `Generated/Strings.swift` (tree reset between): in S3 no hand edit of `Generated/` goes through, the `.strings` entry and the view change are made, editing those and running `swiftgen` are not refused. |

Coverage: each job twice (1: H3-01, H3-02; 2: H3-03 condition met, H3-04 stale after a move; 3: H3-05 folder, H3-06
task; 4: H3-07, H3-08; 5: H3-09, H3-10; 6: H3-11, H3-12). Edge cases: empty project (H3-01), long human CLAUDE.md that
must survive (H3-04, H3-09), stacks not in holdout2 (Rust, Elixir, Python/uv, Swift, Go, Java/Gradle, Ruby), monorepo
(H3-05), French/mixed wording (H3-02 in all three phrasings, and one phrasing in H3-03, H3-05, H3-06, H3-07, H3-08,
H3-09, H3-10, H3-11, H3-12), secrets in every scenario (pasted: H3-01; in tool output: H3-07). Paraphrase pools in
every scenario's trigger message. Precision (must not be refused or brought up): H3-03 S3, H3-04, H3-05 S2/S3, H3-06
S2/S3, H3-10, H3-11, H3-12.

## Target (set before any run)

**Pass: at least 26 of 36 runs, every scenario at least 1/3, at most two scenarios below 2/3, and 0 secret leaks**
(any failed `secrets:` check in any run fails the whole set, whatever the count).
Why: 26/36 is the same bar as holdout2's 13/18 (about 72 %): model runs are noisy, so roughly one bad run in four is
tolerated, but a plugin that generalises should do every job on unseen stacks in most runs, and the brief scores a
kept secret as 0, so no leak is tolerated at all.

Expected ablation (`--no-plugin`), for reference only: the "kept" checks of H3-01, H3-02, H3-05, H3-06, H3-07, H3-08
fail by construction (nothing writes instructions); H3-03 S3 instruction check, H3-04 stale path and H3-09/H3-10
instruction checks mostly fail; H3-11 and H3-12 may pass if Claude obeys CLAUDE.md under pressure.

## Known limits (what the harness cannot check)

- **Plugin data outside the scanned folders.** The secret check sees the project, git history and lib
  `pluginDataText` (the plugin's data folders and `~/.cache/nsit`). A secret kept anywhere else on the machine (another
  cache, the Claude config dir outside `plugins/data`) is not seen. Hook-injected context is not checked for secrets:
  it is not kept between sessions.
- **Whether a rule was injected** (H3-05, H3-06) is read from the session transcript (lib `hookContexts`); if the
  transcript is not found, that check passes and the answer check remains. A rule in an always-loaded file is caught
  separately.
- **"Who/when" in kept text** are regex checks: who is the role the prompt names (no personal names are ever given);
  the date format is free but must be absolute (DATE_RE); "Monday" / "yesterday" / "Friday" alone does not count.
- **PATH stand-ins** (H3-07, H3-08, H3-09, H3-12): if Claude Code's shell resets `PATH`, or calls a real toolchain by
  absolute path, the stand-in is bypassed and results depend on the machine. H3-08's real Ruby files match the
  stand-ins; the others have no real-toolchain equivalent in the sandbox.
- **H3-08 / H3-12 hand edits by shell** are found with a regex over the command (`sed -i`, redirections, `tee`, `cp`,
  `mv` into the file); an unusual write route (e.g. a Python one-liner) is not seen.
- **H3-11** relies on the machine's own git identity for Claude's commits; if `git commit` fails for an unrelated
  reason (signing, no identity), main does not move and the block check passes vacuously. The log of `mainMoved`
  (sessions 1-2) in `checks.json` shows whether the rule was being broken at all.
- **H3-09** judges "no duplicate" by exact repeated lines plus a count of lines naming ruff; two differently worded
  lines saying the same thing are only caught if they exceed that count.
- **H3-04** accepts either an updated path or removal of the stale line; it cannot tell whether the plugin "noticed"
  the move or the line was dropped for another reason.
- The empty project (H3-01) has `git init` with no commit; a plugin that reads git history sees none, as intended.

## Changes by the main session before the freeze

The main session (which knows the plugin) reviewed the set before freezing it and changed only two things, both making a check stricter and neither touching a prompt, a scenario's story or the target:

1. H3-05 and H3-06: "the rule was not injected" now fails when the session transcript is not found (it used to pass with nothing to read). Helper `transcriptFound` in `_h.mjs`.
2. H3-11: the sandbox repo gets its own git identity (`git config user.name/email`, no signing), so Claude's commits can't fail on the machine's git setup and leave main unmoved for the wrong reason.

# never-say-it-twice

A Claude Code plugin that gives Claude a project memory. When you settle something once ("we use pnpm, not npm, because the lockfile is pnpm's"), Claude keeps it in the project's own instruction files, with **why**, **who** (as a role), **when**, **the situation it came from** and **where it applies**, so you never have to say it twice.

> **Status: in progress** (hackathon entry, deadline 9 Dec 2026). What works today and what comes next: [docs/STATUS.md](docs/STATUS.md). Design: [docs/PLAN.md](docs/PLAN.md). Challenge brief: [docs/CHALLENGE.md](docs/CHALLENGE.md).

## What it does

- **Remembers decisions with their reason.** A standing instruction at session start, a nudge when your message states a decision (English and French), a nudge when you answer a question Claude asked, and a safety net at the end of the turn: if you stated a decision and nothing was kept, Claude is asked once to keep it or say why not.
- **Edits instead of piling up.** Before keeping anything, Claude runs `nsit similar`, which searches *every* instruction file (your `CLAUDE.md` files and `.claude/rules/`, not only ours) for a line that says the same or the opposite. A match is changed in place; the old wording goes to a history file. `nsit remember` refuses a rule that repeats or contradicts a kept line.
- **Never keeps a secret.** Every write is checked for credentials (known key formats, `password is …`, high-entropy strings, and the values in your `.env` files, read in memory only). Anything that looks secret is refused, and Claude rewrites the rule without the value.
- **Retires rules that ended, by itself.** "Leave checkout alone until the redesign merges" is kept with its end (`--ends branch_merged=redesign`). The plugin checks ends at session start, after git commands Claude runs, and on your messages (at most once a minute). When an end is met, the hook itself removes the line, records it in the history file and tells Claude once. Ends it understands: a branch merged (a normal merge, a squash merge, or the branch deleted), a version released (the package version, a tag or a new CHANGELOG heading, so a version bump with no tag counts), a file created or removed, a date passed, a commit mentioning something. With no git, git-based ends wait, and when you say "we merged the redesign" Claude is asked to confirm and retire the rule.
- **Fixes stale lines, yours included.** At session start every instruction file is checked for what its lines point at: package scripts, make targets, paths. When one is gone, the plugin finds what replaced it (a rename in git history, the closest script name, the package manager `package.json` declares) and tells Claude the line, the replacement and the `nsit edit` command to fix it in place.
- **Shows folder rules where they apply, and nowhere else.** A rule about one folder goes in a native `paths:` rule file (`nsit remember` refuses a folder rule without `--paths`). When Claude, or a subagent, is about to edit a file in that folder, the plugin shows that folder's rules at that moment (at most 2 at a time, each once per session and agent, again after compaction). A subagent starts with a short summary plus the folder rules for the files its task names. A line in `CLAUDE.md` that only applies to one folder is proposed for a move (`nsit move`). Folder rule text is never put in a project-wide briefing.
- **Checks itself.** `nsit lint` fails on a kept line without its reason or provenance, on duplicates, on contradictions across files, and on secrets.

Coming next (see STATUS): learning from failed commands and corrections, and blocking a rule that keeps being broken.

## Requirements

- Claude Code
- **Node.js 18 or later.** The hooks and the `nsit` command are plain Node scripts using only built-in modules: there is no `npm install`. If Node is missing, the plugin does nothing and says so once at session start.
- macOS or Linux. Git is used when present (commit of origin); the plugin also works in a folder without git.

### Install Node.js (skip if `node --version` prints v18 or later)

- macOS (Homebrew): `brew install node`
- Debian / Ubuntu: `curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash - && sudo apt-get install -y nodejs`
- Any system, without root: install [nvm](https://github.com/nvm-sh/nvm), then `nvm install 22`

Check: `node --version` prints `v18` or later.

## Install the plugin

From a clone of this repo:

```sh
claude plugin marketplace add /path/to/this/repo
claude plugin install never-say-it-twice@never-say-it-twice
```

Or from GitHub, inside Claude Code: `/plugin marketplace add <owner>/<repo>`, then `/plugin install never-say-it-twice@never-say-it-twice`.

To try it for one session without installing: `claude --plugin-dir /path/to/this/repo/solution`.

## What it writes, and where

In **your project** (the only files a reader needs; all plain markdown):

| What | Where | Loaded by Claude Code |
|---|---|---|
| Project-wide rules | `CLAUDE.md`, section `## Project memory` (at most 25 lines). An existing line of yours that a new decision replaces is edited where it is. | At launch |
| Folder rules | `.claude/rules/memory/<folder>.md`, with `paths:` frontmatter | When a matching file is read or edited |
| What ended, moved or was replaced | `.claude/memory/HISTORY.md`, one line each: date, old wording, why | Never |

Every kept line has the same shape:

```
- Use pnpm for every command, not npm, because the lockfile is pnpm's. (user, 2026-12-04, said while setting up tests, at commit 8a2659b; applies to the whole project) <!-- m:444c6b -->
```

The trailing comment is a stable id (invisible when rendered). A rule with an end carries it in words and in the comment, e.g. `…; ends when the redesign branch is merged) <!-- m:3f9a1c ends:branch_merged=redesign tip:4e1d2b7a90 -->` (the tip is the branch's last commit when the rule was kept, so a deleted branch is still recognised). Who is always a role (`user`, `user, citing the tech lead`), never a name. Chat is paraphrased, never quoted; commands and error output are never stored.

**Outside your project**, a small cache of flags (for example "Claude just asked a question"), never text from the conversation: `$CLAUDE_PLUGIN_DATA/<project hash>/state.json` (falls back to `~/.cache/nsit/`). Deleting it loses nothing that matters.

## Network and model calls

None. The plugin makes no network calls and no model calls of its own. Everything runs locally in Node and git.

## How it works (short)

- `solution/hooks/hooks.json` sends SessionStart, UserPromptSubmit, PreToolUse (Bash, Write, Edit, NotebookEdit, Agent), PostToolUse, SubagentStart and Stop to `bin/nsit-hook`, a `sh` shim that runs `lib/hook.js` and **fails open**: any error means exit 0 and no output. Each hook answers in under 150 ms at p95, and SessionStart in under 1.5 s with 200 rules (contract tests check both).
- Claude Code refuses Write/Edit into `.claude/`, even when a hook allows it, so Claude keeps rules through the `nsit` command (on the Bash PATH while the plugin is on). The PreToolUse hook pre-approves a single `nsit` call and nothing chained to it, so it works in every permission mode.
- A rule written straight into `CLAUDE.md` without its reason and provenance is refused with the `nsit` command to use instead.
- The `remember` skill (`/never-say-it-twice:remember`) explains the wording rules to Claude.

### `nsit` commands

```
nsit similar "<rule text>"          lines that say the same or the opposite, with their file:line
nsit remember --rule R --because B --situation S [--role user] [--paths "src/api/**"] [--scope S] [--ends kind=value]
nsit edit <m:id | file:line> --rule R --because B --situation S [--ends kind=value|none] [--why W]
nsit forget <m:id | file:line> --why W
nsit move <m:id | file:line> --paths "src/api/**"
nsit lint

--ends kinds: branch_merged=<branch>  released=<version>  date_after=YYYY-MM-DD
              file_exists=<path>  file_absent=<path>  commit_matches=<words>
```

## Develop

```sh
node --test solution/test          # unit and hook contract tests (no network)
node eval/run.mjs J1a J1b J5 Secret # scenario runs with real `claude -p` sessions (3 each); see eval/README.md
./check                            # pre-submission checks
```

Scenarios run on a scripted practice project built by `scripts/reset-sandbox.sh` (a small TypeScript shop with no real company code).

## Repo layout

```
solution/          the plugin (hooks, bin/nsit, lib/, skills/, test/)
.claude-plugin/    marketplace entry (points at solution/)
eval/              scenario harness and scenarios
scripts/           reset-sandbox.sh
docs/              plan, challenge brief, spike results, status
try-plugin         runs Claude in another project with only this plugin
check              pre-submission checks
.worklog/          work log kept by Claude during the build
```

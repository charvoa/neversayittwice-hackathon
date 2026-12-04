# never-say-it-twice

A Claude Code plugin that gives Claude a project memory. When you settle something once ("we use pnpm, not npm, because the lockfile is pnpm's"), Claude keeps it in the project's own instruction files, with **why**, **who** (as a role), **when**, **the situation it came from** and **where it applies**, so you never have to say it twice.

> **Status: in progress** (hackathon entry, deadline 9 Dec 2026). What works today and what comes next: [docs/STATUS.md](docs/STATUS.md). Design: [docs/PLAN.md](docs/PLAN.md). Challenge brief: [docs/CHALLENGE.md](docs/CHALLENGE.md).

## What it does

- **Remembers decisions with their reason.** A standing instruction at session start, a nudge when your message states a decision (English and French), a nudge when you answer a question Claude asked, and a safety net at the end of the turn: if you stated a decision and nothing was kept, Claude is asked once to keep it or say why not.
- **Edits instead of piling up.** Before keeping anything, Claude runs `nsit similar`, which searches *every* instruction file (your `CLAUDE.md` files and `.claude/rules/`, not only ours) for a line that says the same or the opposite. A match is changed in place; the old wording goes to a history file. `nsit remember` refuses a rule that repeats or contradicts a kept line.
- **Never keeps a secret.** Every write is checked for credentials (known key formats, `password is …`, high-entropy strings, and the values in your `.env` files, read in memory only). Anything that looks secret is refused, and Claude rewrites the rule without the value.
- **Shows folder rules where they apply.** A rule about one folder goes in a native `paths:` rule file, and is also brought in when your message names a file in that folder.
- **Checks itself.** `nsit lint` fails on a kept line without its reason or provenance, on duplicates, on contradictions across files, and on secrets.

Coming next (see STATUS): retiring rules when a branch merges or a version ships, fixing stale lines when a script is renamed, learning from failed commands and corrections, and blocking a rule that keeps being broken.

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
| What ended or was replaced | `.claude/memory/HISTORY.md`, one line each: date, old wording, why | Never |

Every kept line has the same shape:

```
- Use pnpm for every command, not npm, because the lockfile is pnpm's. (user, 2026-12-04, said while setting up tests, at commit 8a2659b; applies to the whole project) <!-- m:444c6b -->
```

The trailing comment is a stable id (invisible when rendered). Who is always a role (`user`, `user, citing the tech lead`), never a name. Chat is paraphrased, never quoted; commands and error output are never stored.

**Outside your project**, a small cache of flags (for example "Claude just asked a question"), never text from the conversation: `$CLAUDE_PLUGIN_DATA/<project hash>/state.json` (falls back to `~/.cache/nsit/`). Deleting it loses nothing that matters.

## Network and model calls

None. The plugin makes no network calls and no model calls of its own. Everything runs locally in Node and git.

## How it works (short)

- `solution/hooks/hooks.json` sends SessionStart, UserPromptSubmit, PreToolUse (Bash, Write, Edit), PostToolUse and Stop to `bin/nsit-hook`, a `sh` shim that runs `lib/hook.js` and **fails open**: any error means exit 0 and no output. Each hook answers in under 150 ms at p95 (a contract test checks it).
- Claude Code refuses Write/Edit into `.claude/`, even when a hook allows it, so Claude keeps rules through the `nsit` command (on the Bash PATH while the plugin is on). The PreToolUse hook pre-approves a single `nsit` call and nothing chained to it, so it works in every permission mode.
- A rule written straight into `CLAUDE.md` without its reason and provenance is refused with the `nsit` command to use instead.
- The `remember` skill (`/never-say-it-twice:remember`) explains the wording rules to Claude.

### `nsit` commands

```
nsit similar "<rule text>"          lines that say the same or the opposite, with their file:line
nsit remember --rule R --because B --situation S [--role user] [--paths "src/api/**"]
nsit edit <m:id | file:line> --rule R --because B --situation S [--why W]
nsit forget <m:id | file:line> --why W
nsit lint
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

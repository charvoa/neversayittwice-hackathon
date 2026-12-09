# never-say-it-twice

Project memory for Claude Code. Say something once, such as "we use pnpm, not npm, because the lockfile is pnpm's". Claude keeps it in the project's own instruction files with **why**, **who** (as a role), **when**, **the situation it came from** and **where it applies**. It edits an old line in place instead of piling up a new one, retires a rule when its end comes, stops a kept rule being broken twice, and never keeps a secret.

```
/plugin install never-say-it-twice --marketplace charvoa/neversayittwice-hackathon
```

> Hackathon entry ("Never say it twice", Dec 2026). Results with run ids: [docs/STATUS.md](docs/STATUS.md). **Demo video (2.5 min): https://youtu.be/m9wWl4TRlCQ** ([what it shows](docs/VIDEO.md)). Full reference: [docs/REFERENCE.md](docs/REFERENCE.md).

## What it does

- **Remembers decisions with their reason.** When you settle something, answer Claude's question or correct it, Claude keeps one line with the reason, who (a role, never a name), when and the situation. If you stated a decision and nothing was kept, Claude is asked once at the end of the turn. A reason that says nothing is refused. A one-off ("just for this task") is not kept.
- **Edits instead of piling up.** Before keeping anything, Claude searches every instruction file, yours included, for a line that says the same or the opposite. The match is changed in place, and the old wording goes to a history file.
- **Retires rules that ended, by itself.** "Leave checkout alone until the redesign merges" is kept with its end. The end can be a branch merged, a version released, a file created, removed or changed, or a date. When git or the files show it has come, the plugin removes the line and records why.
- **Stops a kept rule being broken twice.** A rule that bans a command, files or code gets a matcher. A plugin-kept rule is reminded at the first break and refused after that; a "never" rule is refused at once. The refusal says what to do instead, and only you can lift it, once: `/never-say-it-twice:allow <id> once`.
- **Learns from what went wrong.** When a command fails and another form then works (`npm test`, then `pnpm test`), or it works once a missing step has run (`sqlc generate`, then `go test`), Claude is asked to keep the lesson. Only the command family and an error class are recorded, never the command or its output.
- **Never keeps a secret.** Every write is checked for credentials: key formats, high-entropy strings, and the values in your untracked `.env` files.
- **Keeps the files useful.** It reports stale lines (a script or path git shows was removed), shows folder rules only when a file there is touched, and asks to shorten an instruction file past about 200 lines.

Everything it keeps is plain markdown in your repo. A teammate gets it through git, and Claude Code loads it even without the plugin.

## Install

Requirements:

- Claude Code (tested on v2.1.334).
- **Node.js 18 or later.** The plugin uses only built-in modules, so there is no `npm install`. Without Node, it says so once and falls back to an instruction-only mode.
- macOS or Linux. Git is optional; without it, the git-based ends wait.

From a terminal, in your project's folder (it adds the marketplace if needed):

```sh
claude plugin install never-say-it-twice --marketplace charvoa/neversayittwice-hackathon --scope local
```

Or inside Claude Code: `/plugin install never-say-it-twice --marketplace charvoa/neversayittwice-hackathon`. To check it is on: `claude plugin list` shows `never-say-it-twice@never-say-it-twice`, enabled. You need no account, no API key, and no network beyond your Claude Code login.

To try it for one session without installing: `claude --plugin-dir /path/to/clone/solution`. Scopes, uninstall and the cache: [docs/REFERENCE.md](docs/REFERENCE.md#install-details).

## What it writes, and where

| What | Where |
|---|---|
| Project-wide rules | `CLAUDE.md`, section `## Project memory` |
| Rules for one folder | `.claude/rules/memory/<folder>.md`, with `paths:` frontmatter, so it loads only there |
| Edits in place | whichever instruction file holds the line, yours included |
| What ended, moved or was replaced | `.claude/memory/HISTORY.md`: date, old wording, why |

Every kept line has the same shape:

```
- Use pnpm for every command, not npm, because the lockfile is pnpm's. (user, 2026-12-04, said while setting up tests, at commit 8a2659b; applies to the whole project) <!-- m:444c6b -->
```

The trailing comment holds a stable id and the machine fields (its end, what it bans). So a fresh clone enforces the rule with no other state. Outside the project, the plugin keeps only a small cache of counts, never conversation text.

## Network and model calls

None. The plugin makes no network calls and no model calls. The only process it starts is local `git`.

## Does it work?

All results below name their run in [docs/STATUS.md](docs/STATUS.md). The evidence for each run is in `eval/evidence/<run id>/`.

| Claim | Result (final version 1.0.5 and the runs just before it) |
|---|---|
| The jobs work end to end | 27 scenarios as real Claude Code sessions: Haiku 54/54, Sonnet 54/54 (×2 each); the last full ×3 run: 81/81, 81/81 and 80/81 on the default model, Sonnet and Haiku |
| It works on scenarios written blind | 36 scenarios written by an agent that never read the plugin: 36/36 with the published errata (35/36 frozen) on the default model; the Haiku misses are model limits, named in STATUS |
| It holds without pre-approved permissions | strict mode: 162/162 plugin checks, 0 permission prompts for its own steps; also checked in real interactive sessions |
| It works on projects it was never built against | 5 real open-source projects: 5/5, no false refusals, every stale finding proven by git |
| It is fast and fails open | every hook within its time budget (15/15 cases); any error means no output, never a blocked session |
| The plugin is what makes them pass | without the plugin, the same scenarios score 6/27 (6 Dec, 1 run each) |
| Tests | 826/826 unit and hook-contract tests |

How the tests work and how to re-run them: [docs/TESTING.md](docs/TESTING.md).

## Limits

- **No model of its own.** It recognises decisions by patterns (English, some French). A decision phrased in a way it misses gets only the standing instruction to keep it.
- **It guards what Claude does, not what you do.** It doesn't see your own terminal or editor. It is a working agreement with Claude, not a security boundary.
- **It keeps secrets out of what it writes, not out of what Claude reads.** Use a `permissions.deny` rule to keep Claude away from a `.env` file.
- **Git ends see local git only.** A merge on the remote counts after your next `git fetch` or `git pull`.

The full list is in [docs/REFERENCE.md](docs/REFERENCE.md#limits-what-it-does-not-do).

## Repo layout

```
solution/          the plugin (hooks, bin/nsit, lib/, skills/, commands/, test/)
.claude-plugin/    marketplace entry (points at solution/)
docs/              STATUS (results), REFERENCE, TESTING, PLAN (design), VIDEO, the challenge brief
eval/              scenario harness, scenarios, blind sets, evidence per run
scripts/           the practice project for the scenarios
claude-config/     the Claude Code setup used to build it
.worklog/          the work log Claude kept during the build
try-plugin, check  try the plugin on another project; pre-submission checks
```

**How it was built.** It was built with Claude Code in this repo, from a written plan ([docs/PLAN.md](docs/PLAN.md)). Every change was test-first and checked with real sessions. The work log is in `.worklog/`, and the review codes in commit messages are listed in [docs/HISTORY.md](docs/HISTORY.md).

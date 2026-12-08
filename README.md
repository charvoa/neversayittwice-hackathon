# never-say-it-twice

Project memory for Claude Code. When you settle something once ("we use pnpm, not npm, because the lockfile is pnpm's"), Claude keeps it in the project's own instruction files with **why**, **who** (as a role), **when**, **the situation it came from** and **where it applies**. It edits an old line in place instead of piling up a new one, retires a rule when its end comes, stops a kept rule being broken twice, and never keeps a secret.

```
/plugin install never-say-it-twice --marketplace charvoa/bloomandwild-hackathon
```

> Hackathon entry ("Never say it twice", Dec 2026). What was tested and the results, with run ids: [docs/STATUS.md](docs/STATUS.md). Design: [docs/PLAN.md](docs/PLAN.md). Brief: [docs/CHALLENGE.md](docs/CHALLENGE.md).

## What it does

- **Remembers decisions with their reason.** A standing instruction at session start; a nudge when your message states a decision (English and French cues); a nudge when you answer a question Claude asked (in chat or through AskUserQuestion); and a safety net at the end of the turn: if you stated a decision or corrected Claude and nothing was kept, Claude is asked once to keep it or say why not. "Just for this task, skip the tests" is not kept, and a question ("should we use TypeScript instead?") is not a decision. A reason that says nothing ("ok", "I said so") or only repeats the rule is refused, and `nsit lint` reports kept lines with one.
- **Edits instead of piling up.** Before keeping anything, Claude runs `nsit similar`, which searches *every* instruction file (all `CLAUDE.md` and `CLAUDE.local.md` files outside build, vendor and hidden folders, and `.claude/rules/`, not only the plugin's lines) for a line that says the same or the opposite. A match is changed in place and the old wording goes to a history file. `nsit remember` refuses a rule that repeats or contradicts a line already there, and prints the `nsit edit` command to use instead (`--new` overrides a contradiction when the rule really is different; a repeat is never kept twice, even with `--new`). `nsit similar --paths "<glob>"` checks a folder rule within its folder, so a folder exception ("use raw SQL in migrations") is not reported as contradicting a project-wide line. A rule like one that already ended is not brought back silently: Claude is told when and why it ended, and adds it again with `--new` only if you say it applies again.
- **Never keeps a secret.** Every field of every write is checked for credentials: known key formats, `password is …`, high-entropy strings, and the values in your `.env`, `.env.*`, `.envrc` and `.dev.vars` files that git does not track (root and up to three folders down, read in memory only; only values under a secret-named key such as `…_TOKEN` or `…PASSWORD`, or shaped like a secret, never plain words, URLs without credentials, paths or the folder name). Anything that looks secret is refused, and Claude rewrites the rule without the value. A PIN or door, alarm or safe code given with its value ("the admin PIN is 4417") and a passphrase count as secrets too. Old wording that holds a secret is not copied into the history file either, and `--withhold` on `nsit edit`/`forget` keeps any old wording out of it.
- **Retires rules that ended, by itself.** "Leave checkout alone until the redesign merges" is kept with its end (`--ends branch_merged=redesign`). Ends are checked at session start, after git commands Claude runs, and on your messages (at most once a minute; inside those hooks the git checks stop after 40 ms and the rest are checked next time). When an end is met, the hook removes the line, records it in the history file and tells Claude once. Ends it understands: a branch merged (a normal merge, a squash merge, a commit on the default branch naming it, or the branch deleted after it was merged; a renamed branch keeps the rule, and a branch deleted without being merged keeps it too while Claude asks you whether it still applies), a version released (package version, a matching tag or a new CHANGELOG heading; pre-releases and other packages' tags don't count), a file created or removed, a file that comes to contain, or stops containing, a given text (`--ends 'file_lacks=pyproject.toml:>=3.9'` for "while we support Python 3.9"; file ends are also checked right after an edit or a command), a date passed, a commit mentioning something. Without git, git-based ends wait; when you say "we merged the redesign", Claude is asked to confirm and retire the rule.
- **Fixes stale lines, yours included.** At session start every instruction file is checked for what its lines point at: package scripts (in the nearest `package.json`), make targets, paths. A line is reported only when git proves its target was there and was taken out: a script removed or renamed in `package.json`, a make target removed from the Makefile, a path deleted or moved in the last 5,000 commits (never a path git ignores or one the line itself bans; no git, no report), and the plugin names what replaced it when it can tell (a rename or move in git history, the package manager `package.json` declares) with the `nsit edit` command that fixes it in place. A fix that still names the old target is refused. A line wrapped over several rows is read as one line, for stale checks, reminders and refusals alike.
- **Shows folder rules where they apply, and nowhere else.** A rule about one folder goes in a native `paths:` rule file (`nsit remember` refuses a rule that names one folder unless it gets `--paths`, or `--scope "the whole project"`). When Claude or a subagent is about to edit a file in that folder, the plugin shows that folder's rules at that moment (at most 2 at a time, each once per session and agent, again after compaction). A subagent starts with a short summary plus the folder rules for the files its task names. A plugin-kept line in `CLAUDE.md` that only applies to one folder is proposed for a move (`nsit move`); your own lines are never proposed for a move.
- **Shows task rules when the task happens.** A line about a kind of task ("when writing a migration, …", "before cutting a release, …", "before every commit, …") is shown as a reminder when a tool call does that task: a migration file or generator, a version/publish/tag/release command, a CHANGELOG or version bump, `git commit`. Other moments: `--when "<command>"`, `--when-path "<glob>"`.
- **Learns from what went wrong.** When a Bash command fails, the plugin keeps only its family (`npm test`) and an error class (`wrong package manager`, `missing script`, `command not found`…), never the command line or its output, in a small private journal that is capped and rotated. When another form then works for the same job (`npm test` fails, `pnpm test` passes), Claude is asked to keep the lesson with its reason and a matcher on the failing form. When the same command works once a missing step has run first (`go test` fails with `undefined: db.Queries`, then `sqlc generate && go test` passes, or `make gen` as its own command in between, with no code edited since the failure), Claude is asked to keep "run `sqlc generate` before `go test`", without a matcher (the command itself is right). Compile errors (`[build failed]`, `undefined:`, `cannot find symbol`, `could not compile`) count as a build error, not a failing test. For Maven and Gradle (`mvn`, `./mvnw`, `gradle`, `./gradlew`) a `BUILD FAILURE`, `BUILD FAILED` or `[ERROR]` line counts as a failure even behind a pipe, and when the same command then works with more arguments the lesson is "run it as `<working form>`" (never a form that skips the tests). A lesson Claude declined is not asked for again. The same command failing in two sessions brings a proposal for a `CLAUDE.md` line. A correction from you ("no, we use date-fns, not moment: bundle size") becomes a lesson with its reason, or, if it restates a rule already there, counts as a break of that rule.
- **Stops a kept rule being broken again.** A line that rules out a command, files or code ("never run `prisma migrate reset`", "use `pnpm test`, not `npm test`", "never edit generated/ by hand", "never import `moment`") gets a matcher, from its own words or from `--blocks`, `--blocks-path`, `--blocks-import`, `--blocks-code`. Commands are matched after normalising whitespace, flags, `env`/`sudo` prefixes, chains and pipes, `sh -c '…'`, `sh script.sh`, `npx` (also `npx pkg@version`)/`pnpm exec`, `pnpm --filter x`/`-C dir`, `find -exec`, `timeout`/`gtimeout`, and make targets or package scripts that run them. Files are matched on Edit, Write, MultiEdit and NotebookEdit and on Bash writes (`>`, `>>`, `sed -i`, `perl -i`, `tee`, `mv`, `cp`, `rm`, `ln`, interpreter one-liners…). Code bans look at the code an edit *adds* (JS/TS and Python imports, `require`, package.json dependencies, calls of a named function; a one-word code ban such as `toFixed` also matches the method call `x.toFixed(2)`). `--blocks none` keeps a rule with no matcher at all. A ban narrowed to one kind of change ("never rename exported functions in src/api") gets no path matcher, so other edits there are not refused. For a line the plugin kept, the first break gets a reminder and the second is refused; a "never" / "leave … alone" rule is refused at once. The refusal gives the rule, who kept it and when, the reason and what to do instead. The way past it is typed by you: `/never-say-it-twice:allow <id> once` (accepted only from your own prompt, used once, lapses after an hour). This is a working agreement with Claude, not a security boundary: anything that can write the plugin's cache folder could forge a grant. **Lines you wrote yourself** (without the plugin's `<!-- m:… -->` comment) are guarded too, more gently: only when they name the command or folder plainly with no qualifier ("never run `x` in CI" gets no matcher), and with a reminder first, except two cases refused at the first attempt: an unqualified "never" / "do not" / "must not" line whose banned command is written in backticks with the program name first ("never run `terraform apply`"), and one that bans editing a path written in backticks ("never edit anything under `Sources/App/Generated/` by hand"), for edits and shell writes alike. Otherwise a project-wide line about a command or a path is refused at its next break, in the same or a later session (a break more than 7 days after the last starts again at the reminder). A line in a nested `CLAUDE.md` or a `paths:` rule file applies only to files in its folder (its paths are read from that folder) and only reminds; so does a code pattern (an import or a call) read from your prose.
- **Extensions from the brief.** *Retire instructions that never matter:* a plugin-kept line that names something (a command, a path, a package) and has not come up in more than 5 sessions is proposed for retirement, once, with the `nsit forget` command; Claude asks you first. *Back an instruction with a check:* a kept import or call ban is offered once as a rule for the linter the project already has (ESLint, Biome, Ruff); the plugin writes no code, Claude adds it only if you agree. *Turn a failing command into an instruction:* the lesson and two-session proposal above.
- **Keeps the files short.** Instruction files have a budget of about 200 lines (the Proxify guide *Writing CLAUDE.md*). When a file loaded in every session (`CLAUDE.md`, `.claude/CLAUDE.md`, `CLAUDE.local.md`, rule files without `paths:`) is longer, session start asks Claude once (again after 50 more lines) to propose a shorter one: folder-only lines moved to their rule file, duplicates merged, lines that change nothing cut. Nothing changes until you agree.
- **Checks itself.** `nsit lint` fails on a kept line without its reason or provenance, on duplicates, on contradictions across files, on secrets, and on any instruction file over 200 lines.

## Install

Requirements:

- Claude Code.
- **Node.js 18 or later**. The hooks and the `nsit` command are plain Node scripts using only built-in modules: there is no `npm install`. If Node is missing or older than 18 (Claude Code itself does not need it), the plugin says so once, naming the version it found, and falls back to an instruction-only mode: at session start Claude is told to keep decisions in `CLAUDE.md` by hand, with the reason, who, when and where, editing an existing line instead of adding one, and never writing a secret. Guards, ends, stale checks and lessons are off until Node is installed. Checked in a real session with Node removed from PATH.
- macOS or Linux (the hooks start through `sh`). Windows was not tested.
- Git is optional. With git, kept lines record their commit and git-based ends and renames work; without git, everything else works (tested on an empty folder with no git).

Install Node if `node --version` does not print v18 or later: macOS `brew install node`; Debian/Ubuntu `curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash - && sudo apt-get install -y nodejs`; any system without root: [nvm](https://github.com/nvm-sh/nvm), then `nvm install 22`.

**From inside Claude Code**, in your project:

```
/plugin install never-say-it-twice --marketplace charvoa/bloomandwild-hackathon
```

**From a terminal**, run from your project's folder (one command: it adds the marketplace first if needed):

```sh
cd /path/to/your/project
claude plugin install never-say-it-twice --marketplace charvoa/bloomandwild-hackathon --scope local
```

Then start Claude Code in that project as usual. To check it is on: `claude plugin list` shows `never-say-it-twice@never-say-it-twice` with `Status: ✔ enabled`, and the `/` menu inside Claude Code lists `/never-say-it-twice:allow`. (The start-of-session briefing goes to Claude, not to your screen.)

**Which scope.** `--scope local` turns it on for this project only, in `.claude/settings.local.json` (kept out of git), and is read even when Claude Code runs with `--setting-sources project,local`. The default, `--scope user`, turns it on in every project but is off when user settings are left out. `--scope project` writes `.claude/settings.json`, which is usually committed: use it to turn the plugin on for the whole team. To try it for one session without installing: `claude --plugin-dir /path/to/clone/solution`.

No account, no API key, no network access beyond the Claude Code login you already have.

**Uninstall:** `claude plugin uninstall never-say-it-twice@never-say-it-twice --scope local` (then `claude plugin marketplace remove never-say-it-twice` once no project uses it). This removes the plugin's private cache (add `--keep-data` to keep it); remove `~/.cache/nsit/` too if it exists. The lines it kept in your project stay: they are plain project instructions and keep working without the plugin.

## What it writes, and where

**In your project** (all plain markdown, all readable without the plugin):

| What | Where | Loaded by Claude Code |
|---|---|---|
| New project-wide rules | `CLAUDE.md` at the project root, section `## Project memory` (created if missing, at most 25 lines; `CLAUDE.md` itself is created if the project has none) | At launch |
| New folder rules | `.claude/rules/memory/<folder>.md`, with `paths:` frontmatter (at most 40 lines a file) | When a matching file is read or edited |
| Edits in place | whichever file holds the line: any `CLAUDE.md` or `CLAUDE.local.md` in the project (nested ones included) or a file under `.claude/rules/`, yours included. A rule file emptied by a retired rule is deleted. | As before |
| What ended, moved or was replaced | `.claude/memory/HISTORY.md`, one line each: date, old wording, why | Never |

Every kept line has the same shape:

```
- Use pnpm for every command, not npm, because the lockfile is pnpm's. (user, 2026-12-04, said while setting up tests, at commit 8a2659b; applies to the whole project) <!-- m:444c6b -->
```

The trailing comment (invisible when rendered) holds a stable id and every machine field, so a fresh clone on another machine enforces the rule with no other state:

| Field | Set by | Meaning |
|---|---|---|
| `m:<id>` | always | stable id (`nsit edit m:444c6b`, `/never-say-it-twice:allow m:444c6b once`) |
| `ends:<kind>=<value>` | `--ends` | when the rule stops applying: `branch_merged`, `released`, `date_after`, `file_exists`, `file_absent`, `commit_matches` |
| `tip:<sha>` | `--ends branch_merged=…` | the branch's last commit when kept, so a deleted branch is still recognised as merged |
| `bash:<words+joined>` | `--blocks "<command>"` or the rule's words | a command the rule rules out |
| `path:<glob>` | `--blocks-path "<glob>"` or the rule's words | files the rule rules out |
| `import:<package>` | `--blocks-import "<package>"` or the rule's words | a package no added code may import |
| `code:<name>` | `--blocks-code "<name>"` or the rule's words | a call no added code may make |
| `task:<kind>` | `--task migration\|release\|commit` (task words in the rule work too, read from the text each time) | show the rule when that task happens |
| `onbash:<words+joined>` | `--when "<command>"` | show the rule when that command runs |
| `onpath:<glob>` | `--when-path "<glob>"` | show the rule when those files are edited |

Who is a role (`user`, `user, citing the tech lead`, `Claude, after a failed command`), never a name: `--role` is required for a new line (nothing is assumed), a `--role` that looks like a personal name is refused, and so is a filler reason ("the user asked", "as requested"). Claude is told to paraphrase chat, not quote it; error output and the session's raw command lines are never stored (a rule may name the command it rules out).

**Outside your project**, a small cache, never text from the conversation: `$CLAUDE_PLUGIN_DATA/<project hash>/` (falls back to `~/.cache/nsit/<project hash>/`).

- `state.json` (written through a temporary `state.json.<pid>` and renamed): flags such as "Claude just asked a question" or "a decision is waiting to be kept", break counts and one-time allows by rule id, which reminders were shown in which session and agent, file paths named in subagent tasks (secret-filtered), per-rule session counters for retiring unused rules, and which lint offers were made.
- `journal.jsonl`: failed command families and error classes (`{"family":"npm test","class":"wrong package manager",…}`), at most 200 lines, rotated once to `journal.1.jsonl`.

Deleting the cache only resets counts: the rules themselves live in your project. At session start the plugin also adds one line, `export NSIT_PROJECT_DIR='<project root>'`, to the environment file Claude Code provides for its Bash commands (`CLAUDE_ENV_FILE`), so `nsit` finds the project after a `cd`.

## Network and model calls

None. The plugin makes no network calls and no model calls of its own. Everything runs locally in Node and git.

## Hooks

`solution/hooks/hooks.json` sends these events to `bin/nsit-hook`, a `sh` shim that runs `lib/hook.js`:

| Event | Matcher | What it does |
|---|---|---|
| SessionStart | all | standing instruction, retired ends, stale lines, move and retire proposals, lint offers |
| UserPromptSubmit | all | decision / correction / answer nudges, conversational ends ("we merged X"), `/…:allow` grants |
| PreToolUse | Bash, Write, Edit, MultiEdit, NotebookEdit, Agent, Task | guards (remind / refuse), folder and task reminders (also for files a shell command writes), pre-approves a single `nsit` call, refuses a rule written straight into `CLAUDE.md` without going through `nsit`, and refuses Claude lifting a ban in the turn the person asked to break it |
| PostToolUse | Bash, Write, Edit, MultiEdit, AskUserQuestion | success after failure (lesson), failures inside pipes, ends after git commands, answers to Claude's questions, lint offer after a rule is kept |
| PostToolUseFailure | Bash | failure family and class into the journal |
| SubagentStart | all | short summary and the folder rules for the files the subagent's task names |
| Stop | all | asks once to keep a decision or lesson that was stated but not kept |

The shim **fails open**: any error, garbage input, a corrupted or uncreatable cache, an unreadable or binary instruction file, or no Node at all means exit 0 and no output (except, when Node is missing, the one-time notice and instruction at session start; the only "no" it gives is a deliberate refusal). Instruction files over 512 KB are left out of its checks. Claude Code refuses Write/Edit into `.claude/` even when a hook allows it, so Claude keeps rules through the `nsit` command (on the Bash PATH while the plugin is on); PreToolUse pre-approves a single `nsit` call and nothing chained to it, so this works in every permission mode. In the default mode, a chain that runs `nsit` with other commands (`cat package.json; nsit similar …`) is refused with the advice to run `nsit` on its own, so the plugin's own steps never stop for a permission prompt; it never approves anything else. The `remember` skill (`/never-say-it-twice:remember`) gives Claude the wording rules.

**Cost.** Measured through the shim on the final code, 50 runs each (`node eval/perf.mjs --n 50`, 8 Dec): the plugin's own code takes under 2 ms per hook in-process (SessionStart about 31 ms, 43 ms with 200 kept rules); the rest is Node starting, about 50 ms on that laptop. Through the shim, every hook's p95 is under 120 ms on a plain project (SessionStart 146 ms) and under 137 ms with 200 kept rules, 100 of them guards; the slowest case, a prompt right after main moved (a git check of every end condition is due), sits just over the bar at p95 168 ms, as on 7 Dec. The bars were 150 ms per hook and 1.5 s for SessionStart. The Proxify *Hooks Playbook* warns that `UserPromptSubmit` runs on every message and adds latency; the plugin keeps it because it is where a decision said in passing is caught, and its cost is the p95 above. It blocks in `PreToolUse` only, as the playbook advises, and never relies on `SessionEnd`: everything it keeps is written when it happens. Full table in [docs/STATUS.md](docs/STATUS.md).

### `nsit` commands

```
nsit similar "<rule text>"          lines that say the same or the opposite, with their file:line
nsit remember --rule R --because B --situation S --role R [--paths "src/api/**"] [--scope S] [--ends kind=value] [--new]
nsit edit <m:id | file:line> --rule R --because B --situation S [--role R] [--ends kind=value|none] [--why W] [--withhold]
nsit forget <m:id | file:line> --why W [--withhold]
nsit move <m:id | file:line> --paths "src/api/**"
nsit lint

remember/edit also take:
  --blocks "<command>"  --blocks-path "<glob>"  --blocks-import "<package>"  --blocks-code "<name>"   what the rule rules out
  --task migration|release|commit  --when "<command>"  --when-path "<glob>"                         when to show it
--blocks none: no matcher at all.  similar --paths "<glob>": compare within that folder.
--withhold: the history file records the change, not the old wording.
--new: keep it even though it contradicts a kept line (only when it really is a different rule; never for a repeat)
```

And one slash command, for you only (Claude is not allowed to invoke it, and the plugin reads the grant only from your prompt): `/never-say-it-twice:allow <id> once` lifts a refused rule for one action, used once even by parallel tool calls (unused, it lapses after an hour).

## Teammates

Everything that matters is in the repo's own files, so a teammate gets it through git: `CLAUDE.md`, `.claude/rules/memory/` and `.claude/memory/HISTORY.md` are ordinary files to commit and review like code. The rules work for a teammate even without the plugin (Claude Code loads them natively). With the plugin installed, a teammate also gets the guards, ends and reminders, because every matcher and end is in the line's own comment. What stays per machine is only the cache: break counts, one-time allows and the failure journal. To turn the plugin on for everyone, install it with `--scope project` and commit `.claude/settings.json`. Two people keeping rules at once is a normal merge of markdown lines; `nsit lint` finds the duplicates or contradictions a merge leaves.

## Limits (what it does not do)

- **No model of its own.** Decisions, corrections and task cues are recognised by patterns (English, some French). A decision phrased in a way the patterns miss gets only the session-start instruction, which asks Claude to keep it anyway; nothing guarantees Claude does.
- **It keeps secrets out of what it writes, not out of what Claude reads.** Claude can still open a `.env` file during a session. To keep a secret away from the model, follow the Proxify guide *Secrets & Sandboxing*: a `permissions.deny` rule such as `Read(./.env)`, plus the sandbox with `denyRead`. The plugin only reads your untracked `.env`-style files to know which values never to write, and never stores those values.
- **It guards what Claude does, not what you do.** Commands you run in your own terminal and edits in your editor are not seen. It is a guard against repeats, not a sandbox: a command assembled at run time can get past the matchers.
- **Your own lines are reminded before they are refused** (except an unqualified ban on an exact command or a path written in backticks, such as "never edit anything under `Sources/App/Generated/` by hand", and "never commit (directly) to main", which refuses `git commit` while main is checked out: both refused at the first attempt), and any other qualified ban in your own words ("never push to main in CI") gets no matcher at all, to avoid false refusals.
- **Only the person lifts a ban.** When the person asks for what a rule bans ("I take responsibility, run it"), Claude may not reword, remove or forget that rule in the same turn; the refusal points to `/never-say-it-twice:allow <ref> once`, or to asking for the rule to change. Found in an interactive Sonnet session, where Claude had reworded the ban away.
- **Code bans** read JS/TS (plus .vue/.svelte/.astro as JS) and Python only. **Lint offers** cover import and call bans for ESLint, Biome and Ruff only.
- **Failure lessons** come from Bash commands only.
- **Stale-line checks** know package scripts, make targets and paths, not other references (function names, URLs…).
- **Git ends** see what local git knows: it never fetches. A merge done on the remote counts after your next `git fetch`/`pull`.
- **Caps:** 25 lines in `## Project memory`, 40 per folder rule file; past that, Claude is told to scope or replace a line.
- **Unused-rule retirement** needs more than 5 sessions and is only proposed for plugin-kept lines that name something; a wiped cache restarts the count.
- The extension "replay a corrected moment with and without an instruction" was not built.

## How it was tested

`node --test solution/test` (unit and hook-contract tests, no network), 27 scenarios run as real `claude -p` sessions on a scripted practice project (a small TypeScript plant shop built by `scripts/reset-sandbox.sh`, no company code), each checked by script, with and without the plugin; `eval/interactive.mjs`, which drives a real interactive Claude Code session in tmux in the default permission mode (trust dialog, no auto-approve) for two of them; and `eval/unseen.mjs`, a model-free check on five real open-source projects the plugin was never built against (session start under 1.5 s, every stale finding proven by git, normal work never refused). Results and run ids: [docs/STATUS.md](docs/STATUS.md).

Configuration of the evidence runs (`eval/lib.mjs`): Claude Code 2.1.334 (whatever `claude` was installed; recorded, not pinned), the account's default model (not pinned), `claude -p --setting-sources project,local --permission-mode acceptEdits --allowedTools Bash --plugin-dir solution` (the `--strict` runs use the default permission mode with nothing pre-approved; `--no-plugin` drops `--plugin-dir`), auto memory off (`CLAUDE_CODE_DISABLE_AUTO_MEMORY=1`), claude.ai MCP servers off, the machine's `~/.claude/rules` and `~/CLAUDE.md` excluded (`claudeMdExcludes`), each run in its own git repo (`GIT_CEILING_DIRECTORIES`), and, from 8 Dec, host installs denied in each run's settings (`brew install`, `sudo`, global npm installs), after one session installed a Go toolchain on the machine.

```sh
node --test solution/test            # unit and hook contract tests
node eval/run.mjs J1a J5 --runs 3    # scenarios (see eval/README.md; no ids = all 27)
node eval/perf.mjs --n 50            # hook timings through the real shim
node eval/unseen.mjs                 # real open-source clones (see eval/README.md), no model calls
./check                              # pre-submission checks
```

### How to check our claims

- **Every number has a run id.** Each result in [docs/STATUS.md](docs/STATUS.md) names the run it comes from, and `eval/evidence/<run id>/` holds that run's `report.md` plus, for each try, `checks.json` (every check, passed or not, with what it saw) and `kept.md` (the lines the plugin kept, and its history file). These are summaries: raw transcripts are not published, and local paths and the synthetic test secrets are masked (`node eval/evidence.mjs` rebuilds them from local runs).
- **Re-run what needs no model:** `node --test solution/test`, `node eval/perf.mjs --n 50`, `node eval/unseen.mjs` (after cloning the five projects listed in [eval/README.md](eval/README.md)) and `./check`.
- **Re-run the scenarios** (real Claude Code sessions, so they use your account's usage): `node eval/run.mjs <ids> --runs 3`, `--strict` for the default permission mode, `--no-plugin` for the same sessions without the plugin. A session cut off by the account's usage limit, or signed out, is reported as VOID, not as a result.
- **Re-graders, kept apart from the frozen checks.** `node eval/errata-holdout3.mjs` re-grades saved holdout3 runs where a frozen check is wrong (E1-E3, each described at the top of the script) and prints the frozen and corrected scores side by side; `node eval/strict-plugin-checks.mjs <folder>` scores a `--strict` run on the plugin's own checks and counts permission prompts for its own steps. Neither runs a model or changes a file.
- **Changed expectations are named.** Each time a check or a scenario prompt changed after a run, its commit says so and why (`git log -- eval/scenarios`). The blind scenarios in `eval/holdout3/` were written by a separate agent, frozen before their only run, and are reported as they came out; any later run of them is labelled "after fixes, not blind".

**How it was built.** Claude Code (Opus) in this repo, with the brief's `CLAUDE.md` (work log in `.worklog/`) and a personal working agreement (disagree with evidence, give options before non-trivial choices, say how a claim was verified, commit only after a green check). Each phase was test-first, then verified with scenario runs; `docs/STATUS.md` records the bugs the scenarios found. Details: [claude-config/](claude-config/README.md).

## Repo layout

```
solution/          the plugin (hooks, bin/nsit, lib/, skills/, commands/, test/)
.claude-plugin/    marketplace entry (points at solution/)
eval/              scenario harness, scenarios, perf script
scripts/           reset-sandbox.sh (the practice project)
docs/              status (results), plan, challenge brief, spike results, video shot list
try-plugin         runs Claude in another project with only this plugin
check              pre-submission checks
claude-config/     the Claude Code configuration used to build it, and how sessions were steered
.worklog/          work log kept by Claude during the build
```

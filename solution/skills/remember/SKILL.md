---
name: remember
description: Keep a project decision, convention, correction or answer to your question in the project's instruction files, with why, who, when and where it applies. Use when the user settles a choice ("we use X", "from now on", "because…"), corrects you, or answers a question you asked, and when a never-say-it-twice hook asks you to keep something.
---

# Keep a decision so nobody has to say it twice

`nsit` is on the PATH while this plugin is on, and the plugin pre-approves it. Run each `nsit` call as a single command (no `&&`, `;`, pipes or redirects), without asking for permission.

## 1. Word the rule

- **Rule**: one imperative sentence a newcomer can follow: "Use pnpm for every command (tests: `pnpm test`), not npm".
- **Because**: the user's reason, in your words (what goes wrong without the rule: "npm ignores pnpm's lockfile and installs versions the tests never ran against", not "the lockfile is pnpm's", which only restates the rule). If they gave none, use the reason the situation makes plain, or ask. The reason itself, not who gave it: never "because the user asked", and no tags such as "[stated by the user]" (the role says who). Don't restate the rule as its reason.
- **Situation**: what was going on, concretely: the task or topic ("agreed while adding the euro price formatter", "while setting up the test run"). Not filler such as "no task in progress" or "no code change was made". Never quote the chat, and never repeat the old line or an old command: when you edit a line, its old wording goes to HISTORY.md by itself.
- **Role**: who the line comes from, as a role. `user` when the person said or decided it (`user, citing the tech lead` when they pass on someone's call); `Claude, after a failed command` for a lesson you learned from a failure; `Claude, from the git history` for a line you fixed after a rename. Never a personal name, in any field: not in the rule, the reason or the situation either ("the tech lead set this", not their name).
- **Where**: the whole project by default. Add `--paths '<folder>/**'` when the rule is about one folder: it then loads only when files there are touched, and the plugin reminds whoever edits a file there (subagents too). `nsit remember` refuses a rule that names one folder without `--paths`; pass `--scope "the whole project"` only if it really applies everywhere.
- **Not tracked**: if the user said not to change tracked (committed) files, add `--local`: the line goes to `CLAUDE.local.md`, which Claude Code loads in every session on this checkout, git does not track (nsit keeps it out through `.git/info/exclude`) and nobody else sees. Not with `--paths`.
- **When it ends**: if the rule holds only until something happens ("until the redesign branch merges", "until we ship v2", "until 31 January"), add the end so the plugin retires the rule by itself when it happens (it removes the line and records it in HISTORY.md):
  - `--ends branch_merged=<exact branch name>` (a normal merge, a squash merge or deleting the branch all count)
  - `--ends released=<version>` (e.g. `released=v2`: the package version, a tag or a CHANGELOG heading reaching it)
  - `--ends date_after=<the date said, YYYY-MM-DD>` ("until 31 January" gives that date: the rule holds through that day and ends the day after), `--ends file_exists=<path>`, `--ends file_absent=<path>`, `--ends commit_matches=<words>`
  `nsit` refuses an end that is already true or a branch that does not exist, and lists the real branches.
- **What it rules out**: when the rule forbids a command or editing some files ("never run `prisma migrate reset`", "use `pnpm test`, not `npm test`", "never edit generated/ by hand"), the plugin enforces it: a reminder at the first break, a refusal after that (at once for "never" / "leave … alone"). Put the ruled-out command in backticks in the rule, or add `--blocks 'npm test'` (a command) / `--blocks-path 'generated/**'` (files). A lesson from a failure ("`npm test` fails here, `pnpm test` works") is kept the same way, with `--blocks` on the failing form. A package or a call no code may add ("never import `moment`; use `date-fns`", "never call `console.log` in src") is checked in the code an edit adds (imports and calls only, never comments, strings or docs): put it in backticks, or add `--blocks-import 'moment'` / `--blocks-code 'console.log'`.
- **A kind of task**: when the rule is for a task rather than a folder (writing a migration, cutting a release, committing), say so in its words ("when writing a migration, …", "before every release, …") or add `--task migration|release|commit`; for another moment add `--when '<command>'` (e.g. `--when 'make deploy'`) or `--when-path '<glob>'`. The plugin shows the rule when that task happens.
- **Never** put a password, token, key or other credential in any field. Describe it instead ("the staging password, kept outside the repo"). `nsit` refuses a value that looks secret.

## 2. Look for a line that already covers it

```
nsit similar 'Use pnpm for every command, not npm'
```

It searches every instruction file (CLAUDE.md files, `.claude/rules/`, kept memory), not only ours.

- **contradiction** or **duplicate** listed: change that line in place. Do not add a second one.
  ```
  nsit edit CLAUDE.md:3 --rule '…' --because '…' --situation '…' --role user --why 'the user switched to pnpm'
  ```
  The reference is the `file:line` (or `m:<id>`) that `nsit similar` printed. The old wording goes to `.claude/memory/HISTORY.md`.
- **related** only, or nothing listed: add it.
  ```
  nsit remember --rule '…' --because '…' --situation '…' --role user [--paths '<folder>/**'] [--local]
  ```

Put every value in single quotes (`'…'`, write `’` for an apostrophe): inside double quotes a backtick or `$(` runs as a command, so `moment` would drop out of the rule, and the plugin refuses the call.

`nsit remember` refuses a rule that repeats or contradicts a kept line and prints the `nsit edit` command to run instead. Run that edit. `--new` keeps a rule next to a line it contradicts (only if the rule really is different); it never keeps a repeat.

## 3. Tell the user

Say in one line what you kept and where ("Kept in CLAUDE.md: use pnpm, not npm, because …"). If the decision was not a lasting rule (a one-off for this task), keep nothing and say so.

## Other commands

- `nsit forget <ref> --why '…'`: a rule no longer applies. It moves to HISTORY.md with the reason.
- `nsit move <ref> --paths '<folder>/**'`: a project-wide line that only applies to one folder moves to that folder's rule file (no copy left behind). SessionStart proposes these moves; do them.
- `nsit lint`: checks every instruction file for missing reasons or provenance, duplicates, contradictions and secrets.

Do not Write or Edit `.claude/rules/memory/` or `.claude/memory/` yourself: Claude Code refuses writes into `.claude/`, and `nsit` writes the full line format for you. A rule added straight to CLAUDE.md without that format is refused for the same reason.

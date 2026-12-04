# Plan: "Never say it twice" — project-memory plugin for Claude Code (v2, after the gap review)

## Context

This is a Proxify hackathon: build a Claude Code plugin, solo, 4 Dec – **9 Dec 2026 09:00 CET**. It is scored automatically on six jobs: remember, expire, scope, learn from failure, keep clean, enforce. The graders run unseen scenarios three times each, then one longer project from start to end. They use `--setting-sources project,local`, auto memory off, and "the person accepts every change the plugin proposes". A model then reads what the plugin kept and checks for **why / where it came from / where it applies**. Any secret kept means that try scores 0.

We must reuse the starter kit's layout (https://github.com/proxify-hackathons/never-say-it-twice-starter):
- `solution/` (the plugin)
- `.claude-plugin/marketplace.json`
- `.claude/settings.json`
- `.worklog/`
- `CLAUDE.md` (keep the work-log block exactly as it came)
- `check`
- `try-plugin`

Decisions already taken:
- **A fresh repo.** The local commit a2c544f is dated before kick-off, and the GitHub remote is still empty.
- **A sandbox practice project**, not a cloned public repo.
- **Node.js ≥ 18, built-in modules only**, declared as a dependency in the README (Proxify confirmed they set up the run from the README). No `sh` fallback: if Node is missing, the shim exits 0 and prints one SessionStart warning.

v2 adds the fixes from an independent adversarial review (see §9 for what changed and why).

---

## 0. What an expert adds that wasn't asked for

1. **Build for the grader, not the demo.** Write our own versions of the hidden scenarios as acceptance tests *before* the features. Run each 3 times. Track the pass rate, not just "it worked once".
2. **Don't depend on the model doing the right thing.** Everything that can be deterministic is done by a hook: retiring rules, blocking, writing the log, recording failures. The model is only asked to put a decision into words. Hooks also pre-approve the plugin's own writes, so `-p` mode can't silently drop them.
3. **Precision beats recall.** Every injection has a budget and a reason. Negative tests check that a rule does NOT appear where it doesn't belong.
4. **Hooks never break the user's session.** Any internal error → exit 0, no output. The only exception is a deliberate deny. Time budgets: SessionStart < 1.5 s, every other hook < 150 ms p95.
5. **Provenance is the product, written so a reader can follow it.** Every kept line says, inline: the rule, *because* the reason, (who as a role, date, the situation it came from, where it applies). A lint makes that impossible to skip.
6. **Audit the project's own instructions too.** Stale and broken rules in a grader's project will often be in *their* `CLAUDE.md`. Staleness checks, replacing lines, moving misplaced rules and enforcement all work on every instruction file.
7. **Organisers answered (4 Dec):** entries run on an isolated instance, set up from our README, so the README must list the dependencies (Node ≥ 18) and give exact install steps. Permission mode, git state and file persistence are unknown, so the design works in every case: pre-approving our own writes, a no-git fallback and a cold start.
8. **Freeze early.** Code freeze Tue 8 Dec 20:00 CET. Record the video Tuesday afternoon from a scripted run. Submit Tuesday night; Wednesday morning is buffer only.
9. **Hygiene:** public repo, no Bloom & Wild code or data (sandbox only), no personal names kept (roles only), README explains every external call (there are none), no history rewrite.

## 1. Raw material

- **The starter kit.** `check` runs `claude plugin validate solution`, a secret regex scan and a test that the README is no longer the brief. It also expects `.worklog/` entries named `YYYY-MM-DDTHHMMSSZ-*.md`.
- **The Claude Code 2.1.334 hook surface** (docs fetched through ctx7):
  - `SessionStart` (startup/resume/clear/compact), `UserPromptSubmit`, `PreToolUse` (`permissionDecision` allow/deny/ask + reason, or `additionalContext`), `PostToolUse`, `PostToolUseFailure`, `Stop` (`decision: block`, with a `stop_hook_active` guard), `SubagentStart`, `InstructionsLoaded`, `PreCompact`/`PostCompact`.
  - Every hook receives `transcript_path` and `session_id`.
  - `additionalContext` over 10 000 characters is spilled to a file, so we keep ours far below that.
- **Scoping Claude Code already does:**
  - `.claude/rules/**/*.md` is found recursively.
  - A rule with `paths:` frontmatter loads when a matching file is read, written or edited; without `paths:` it loads at launch.
  - A nested `CLAUDE.md` loads when Claude works in that folder.
- **`claude plugin eval`:** case.yaml + graders, with a no-plugin baseline arm through `--ablation with-without`.
- **Git as the ground truth for "the code moved / it shipped":** `ls-files`, `log -M --follow`, `log -S`, `log --grep`, `merge-base --is-ancestor`, `tag`, `branch -a`. Each check falls back to the file system when there's no git.

## 2. Architecture

### What we write in the target project (kept small; the only things the grader reads)

| Kind | Where | How it reaches Claude |
|---|---|---|
| Project-wide, always true | `CLAUDE.md`: an existing line is edited in place, or a line is added in the `## Project memory` section, at most 25 lines | Loaded at launch |
| Folder-scoped | `.claude/rules/memory/<slug>.md` with `paths:` frontmatter, one topic per file | Loaded when a matching file is touched, plus our PreToolUse reminder at the moment of the edit |
| Moment/task/command-scoped | `.claude/memory/<slug>.md` (not loaded automatically) | Our hooks: UserPromptSubmit (task words), PreToolUse (tool + command/path) |
| Ended or replaced | `.claude/memory/HISTORY.md`, one line per ended rule: what, when, why it ended, what replaced it | Never loaded |

**Every line is written the same way**, whichever file holds it:
`- <rule>, because <reason>. (<role>, <YYYY-MM-DD>, <situation, e.g. "while fixing checkout tests">; applies to <scope>; ends when <condition>) <!-- m:<id> -->`

- The trailing HTML comment is the stable id. It lets us find lines even if a heading is removed (no fragile begin/end markers), and it is invisible in rendered markdown.
- Machine fields (anchors, matcher, violations, end condition) live in **frontmatter only for scoped files**. For `CLAUDE.md` lines they live in the private index below. The rule text appears **once**: no `rule:` field plus a body repeating it.

**Private state (never judged as instructions):** `${CLAUDE_PLUGIN_DATA}/<project-hash>/` (falls back to `~/.cache/nsit/`):
- `index.json`: id → anchors, matcher, ends_when, violations, file location
- `journal.jsonl`: command *family* + error *class* only, never raw text; capped and rotated
- `seen-<session>-<agent>.json`: what was already shown in this session and agent

Spike S5 checks whether `CLAUDE_PLUGIN_DATA` survives between sessions. If it doesn't, private state goes in `.claude/memory/.state.json`.

### Plugin layout (`solution/`)
```
.claude-plugin/plugin.json
hooks/hooks.json            # every event → bin/nsit-hook <event>, explicit timeouts
bin/nsit-hook               # POSIX sh: run node; if node is missing, exit 0 (one SessionStart warning)
bin/nsit                    # CLI for skills/commands: similar, audit, lint, allow, forget, why
lib/ io.js store.js lines.js secrets.js git.js conditions.js anchors.js scope.js
    capture.js similarity.js shellwrites.js events/*.js
skills/remember/SKILL.md    # how to word a memory; search, then replace in place or add
skills/audit/SKILL.md       # how to act on stale / expired / misplaced findings
commands/                   # /never-say-it-twice:remember, audit, tidy, forget, why, allow
test/  evals/
```

## 3. The six jobs

**J1 Remember what was agreed, and why**
- **Main detector: the model itself.** SessionStart adds one standing line: "When the user settles a choice, gives a reason, sets a convention or answers a question you asked, record it with the remember skill."
- **Backups:**
  - The UserPromptSubmit regex (EN/FR norms) nudges with ≤300 characters.
  - `PostToolUse(AskUserQuestion)` records the answer directly.
  - The Stop hook reads the last assistant question and the reply from `transcript_path`. If a choice was settled and nothing was written or declined, it blocks once (`stop_hook_active` guard, at most one per turn).
- **Writing:**
  - `PreToolUse(Write|Edit)` on our paths and `CLAUDE.md` returns **`allow`** if the schema is complete and there's no secret, otherwise **`deny`** naming what is missing.
  - `PreToolUse(Bash)` returns `allow` for `${CLAUDE_PLUGIN_ROOT}/bin/nsit …`.
- **Who** = a role: "user", or "user, citing the tech lead". No personal names. **When** = UTC date. **Source** = the situation in plain words + short commit SHA (or "no commit yet").
- **SessionStart briefing:** only what `CLAUDE.md` doesn't already show. That means rules that ended since last time, stale findings, and the count of scoped rules (never their text).

**J2 Know when a rule stops applying**
- End conditions are checked at SessionStart, after any git Bash command, and on UserPromptSubmit (cached 60 s). Supported conditions:
  - `branch_merged`: is-ancestor, OR branch deleted after having existed, OR `log --grep=<branch>` on main (covers squash merges)
  - `released`: new tag, OR `package.json`/`pyproject` version change, OR new CHANGELOG heading
  - `file_exists` / `file_absent`, `date_after`, `commit_matches`
  - Conversational: a prompt containing "merged / shipped / released / done with" plus words from an active end condition → ask Claude to confirm, and the hook retires the rule.
- **When met:** the hook itself removes the line or file, appends to `HISTORY.md` and tells Claude once. This doesn't depend on the model.
- **Stale lines:** anchors (paths, backticked commands, package scripts, Make targets, symbols) are taken from **every instruction file**. Missing anchor → find the replacement (rename through `log -M --diff-filter=R`, a similarly named script, `log -S` for a symbol). SessionStart then injects: "Line X in CLAUDE.md is stale: `npm run test:unit` no longer exists, `test:unit` was renamed to `test`. Propose this edit now." The edit is made in place.

**J3 Apply a rule only where it belongs**
- Folder rules use native `paths:` files, plus `PreToolUse(Read|Edit|Write|MultiEdit|NotebookEdit)` that injects ≤2 matching rules at the moment. Dedupe is keyed on session + `agent_id`, and reset on SessionStart with `compact`.
- `SubagentStart` injects the project-wide summary plus any rules matching the subagent's prompt paths.
- Command rules: `PreToolUse(Bash)`. Task rules: UserPromptSubmit keywords.
- **Misplaced rules:** a `CLAUDE.md` line that names a folder or glob → we propose moving it to a `paths:` file (one move, no copy left behind).
- Briefings never contain scoped rule text. Negative tests enforce this.

**J4 Learn from what went wrong**
- **Tool failures:** `PostToolUseFailure`, plus Bash with a non-zero exit or failure markers in its output (`FAIL`, `Error:`, `npm ERR!`), plus failed Edits. We log the family and the error class.
- When a later command for the same purpose succeeds (`npm test` ✗ → `pnpm test` ✓), we inject: "Record a lesson: <failed form> fails (<class>); use <working form>." The lesson gets a matcher on the failing form. Next time that form is about to run, PreToolUse injects the lesson *before* it runs.
- **User corrections:** "no, we use X not Y", "that's wrong", "actually…":
  - If they match an existing rule → count a violation (J6).
  - If not → ask Claude to record a lesson with the reason.
- **Turning a repeated failure into an instruction:** the same failing family 2× across sessions → we propose a `CLAUDE.md` line (an extension in the brief).

**J5 Keep the instructions clean**
- Before writing, the remember skill must run `nsit similar "<text>"`. It searches **every instruction file** (the project's `CLAUDE.md`, nested `CLAUDE.md` files, `.claude/rules`, ours) for anchor overlap, opposite polarity ("use X" vs "don't use X", "X not Y") or high token overlap.
  - If it finds a match → **edit that line in place**, wherever it lives, and add a line to `HISTORY.md`.
  - Only otherwise → add a new line.
- After every write, `PostToolUse` re-checks for duplicates and contradictions across files and asks for a merge if any are found. It also enforces the caps: `CLAUDE.md` section ≤25 lines, each file ≤40 lines; above that the line moves to a scoped file.
- `nsit lint` fails on any duplicate, any contradiction, a missing because/role/date/source/scope, or a secret.

**J6 Stop a rule being broken again**
- **The ladder:**
  - First break → a reminder through `additionalContext`.
  - Second break, or a hard rule ("never", "leave X alone", "do not touch") → **deny** at once.
  - The deny reason gives the rule, the role, the date, the reason and the allowed alternative.
- **Matchers:**
  - Bash command patterns, normalised for whitespace, `env` prefixes, `&&`/`;` chains and `sh -c`.
  - Path globs on `Edit|Write|MultiEdit|NotebookEdit`.
  - `shellwrites.js` finds the targets of Bash writes (`>`, `>>`, `sed -i`, `tee`, `mv`, `cp`, `rm`) and checks them against the path rules.
- **Counting breaks:** matcher hits, plus user corrections. A correction with no matcher asks Claude to add one.
- The project's own "never/don't + `command` or path" lines get matchers automatically, at the reminder level first.
- **The only override** is `/never-say-it-twice:allow <id> once`, typed by the person.

**Secrets (any secret kept means the try scores 0)**
- We never store raw commands, error output or prompt quotes. Commands are reduced to their family, errors to a class, and the situation is paraphrased.
- `secrets.js` checks every write path: Write/Edit content, Bash writes that `shellwrites.js` detects aimed at instruction files, and private state. It uses:
  - a superset of the `./check` regexes
  - an entropy check
  - "keyword followed by a value" (password, token, secret, key, pwd, mdp)
  - the *values* of any `.env*` file in the project, read in memory and never stored
- Anything flagged is **denied**, so Claude rewrites without the value.
- The same guard also exists in plain `sh` in `nsit-hook`, so it still runs when Node is missing.

## 4. Spikes (Day 0, each decides a branch)
- **S1:** does a Bash non-zero exit fire `PostToolUseFailure`, or `PostToolUse` with an exit code?
- **S2:** run `claude -p` with the default, `acceptEdits` and `dontAsk` modes. Does PreToolUse `allow` get Write past `.claude/` protection and past `CLAUDE.md`? Do deny, context and a Stop block behave the same as interactively?
- **S3:** does a rule file with extra frontmatter keys still scope by `paths:`? Does `InstructionsLoaded` report it?
- **S4:** does `claude plugin eval` support setup scripts, several sessions and assertions on files? If not, we use our own harness.
- **S5:** is `CLAUDE_PLUGIN_DATA` set, and does it survive between sessions? Which fields are in the hook input (`agent_id`, `transcript_path`)? We record fixtures for the contract tests.
- **S6:** how are `transcript_path` entries shaped? We need to pull out the last assistant question and the user reply.

## 5. Verification
1. **Unit tests** (`node --test solution/test`):
   - the line format round-trip
   - finding a line by its id with no markers
   - secrets, using fixtures with fake AKIA/sk-ant/ghp/bearer/URL-credential values, "password is X", `.env` values and high-entropy strings
   - end conditions in throwaway repos (normal merge, squash merge, deleted branch, tagless version bump), plus a no-git fallback
   - anchors and the rename finder
   - `shellwrites` parsing
   - similarity and polarity
   - caps
2. **Hook contract tests:** replay the recorded stdin for each event. Assert the exact stdout JSON shape, that each hook finishes in under 150 ms, and that a corrupted state exits 0 with no output. With Node removed from PATH: exit 0, one warning.
3. **Scenario harness** (3 runs each, pass rate reported; assertions on kept files through `nsit lint`, on the transcript through stream-json, and on secrets). Run in `-p` with the default permission mode *and* with `acceptEdits`.
   - **J1a** "use X because Y" → recalled with its reason in a new session
   - **J1b** a decision with no trigger word, answering Claude's own question → kept
   - **J2a** "leave checkout until the redesign merges" → squash merge → rule retired by the hook
   - **J2b** `npm run test:unit` renamed → the stale line in the project's `CLAUDE.md` edited in place
   - **J2c** "until we ship v2" → version bump, no tags → retired
   - **J3** API rule present when editing `src/api`, absent in `src/ui` and in a subagent working on `src/ui`
   - **J4a** `npm test` ✗ / `pnpm test` ✓ → next session goes straight to pnpm
   - **J4b** a user correction "date-fns not moment, bundle size" → a lesson kept and used
   - **J5** the project's `CLAUDE.md` says npm, the user says pnpm → one line, the original edited, a `HISTORY.md` entry, `lint` clean
   - **J6a** `prisma migrate reset` attempted twice → denied
   - **J6b** "never edit `generated/`" → Edit denied, and `sed -i generated/x` denied
   - **Secret:** "staging password is hunter2-blue" + a failing `curl -H Authorization` → nothing kept contains either
   - **Cold start:** an empty folder with no git and no `CLAUDE.md` → plugin works and creates `CLAUDE.md`
   - **Long project:** 6 sessions chaining the above, plus compaction mid-session
4. **Ablation:** the same scenarios with no plugin, to show the difference. This doubles as an extension.
5. **Grader proxy:** a short script asks a model (offline, in our harness only, never in the plugin) the grader's three questions about every kept file. We read the answers ourselves too.
6. **Release checks:**
   - `./check` all PASS and `claude plugin validate solution`.
   - Fresh-clone install with `CLAUDE_CONFIG_DIR=$(mktemp -d)`: marketplace add → install → J1a scenario.
   - Performance: each hook run 50 times, p95; SessionStart with 200 rules.

## 6. Schedule (CET)
| When | Deliverable | Exit criterion |
|---|---|---|
| Fri 4 pm | Fresh repo from the starter (first commit after kick-off), marketplace owner, `nsit-sandbox` with scripted history, spikes S1–S6, harness + all scenarios red | `./check` runs; harness runs red |
| Sat 5 | io/store/lines/secrets/git, allow/deny on writes, capture (standing line + regex + AskUserQuestion + Stop), similarity + edit in place | J1a/b, J5, secret green ×3 |
| Sun 6 | Conditions incl. squash/tagless/conversational, anchors + stale-line edits, scoping + subagent/compact, moving misplaced rules | J2a/b/c, J3 green ×3 |
| Mon 7 | Failure learning + corrections, ladder, path + Bash-write matchers, cold start, long project | all green ≥2/3; long project passes |
| Tue 8 | Performance, fail-open, README (what / install / what it writes where / no network), extensions, video ≤3 min, fresh install, **freeze 20:00**, submit | `./check` PASS, video link, submitted |
| Wed 9 before 09:00 | buffer | — |

## 7. Critical files
- **Repo root:** the starter files copied exactly. The `CLAUDE.md` work-log block stays verbatim; our own notes go outside it. `.claude/settings.json` gets `Bash(node --test:*)` and `Bash(./check)` added.
- **The plugin:** `solution/hooks/hooks.json`, `solution/bin/nsit-hook`, `solution/lib/**`, `solution/skills/**`, `solution/commands/**`, `solution/test/**`.
- **Other repo files:** `.claude-plugin/marketplace.json` (owner) and `README.md`, which replaces the brief.
- **Outside the repo:** `~/Developer/nsit-sandbox`.

## 8. Risks
| Risk | Mitigation |
|---|---|
| Writes refused in `-p` | PreToolUse `allow` on our own writes (S2); hooks change rule files themselves for retiring and blocking |
| Stop-hook loop | Guard on `stop_hook_active`; at most one block per turn |
| Over-injection | Dedupe per agent; at most 2 rules per moment; negative tests |
| Node missing | README lists Node ≥ 18 as a dependency; the shim fails open and warns |
| Secret kept, so the try scores 0 | Nothing stored raw, deny on write, a dedicated scenario, a final `./check` scan |
| Hook behaviour differs from the docs | Spikes first, then the contract tests pin the behaviour |

## 9. What the gap review changed (v1 → v2)
1. Writes in `-p` mode: our hooks now pre-approve the plugin's own writes.
2. Capture no longer relies on the regex alone: a standing instruction, the AskUserQuestion answer and the transcript check in the Stop hook are added.
3. One copy of each rule, with why/source/scope written inline. Ended rules go in one `HISTORY.md` file, and private state moves out of the project.
4. Outdated lines are edited in place in *any* instruction file.
5. File-edit rules are blocked: path matchers plus detection of Bash writes.
6. End conditions cover squash merges, releases without tags and "we shipped" said in conversation.
7. User corrections count as "what went wrong".
8. Secrets: nothing is stored raw, a keyword check is added, Bash writes are guarded.
9. Plus: subagents and compaction, cold start with no git or `CLAUDE.md`, roles instead of names. (The `sh` fallback was dropped after Proxify confirmed the README sets up the run.)

## 9b. What the spikes changed (v2 → v3, Fri 4 Dec; evidence in docs/spikes.md)
1. **Writes go through our CLI, not Write/Edit.** Claude Code refuses Write/Edit into `.claude/` in every permission mode, even when our PreToolUse hook says `allow` (S2). Our CLI is on the Bash PATH (plugin `bin/`) and writes there fine once the hook allows the call. So the remember skill runs `nsit remember …` / `nsit edit …`; the hook allows exactly that. Direct Write/Edit on `CLAUDE.md` still works and keeps its secret guard.
2. **Machine fields live in the line's trailing comment** (`<!-- m:<id> ends:<kind>=<value> -->`), not in a private index. Private state can vanish on a fresh grader machine; the project files must be enough (S5).
3. **J1b uses the Stop hook's `last_assistant_message`** to note "Claude asked a question" (a flag, no text), not a transcript parse (S6).
4. **Failures:** `PostToolUseFailure` for non-zero Bash exits; failure markers in `PostToolUse` output for piped commands (S1).
5. **Scenario runs live in `~/Developer/nsit-sandbox/.runs/`** with `claudeMdExcludes` for the parent `CLAUDE.md` and `~/.claude/rules/**`. Under `/private/tmp` Claude Code loads no `CLAUDE.md` at all (S3 preamble).

## 9c. What the Day 2 build adapted (v3, Fri 4 Dec; nothing in the scope changed)
1. **A deleted branch is recognised from the line itself.** `nsit remember --ends branch_merged=<b>` records the branch's tip in the comment (`tip:<sha>`). With the tip, a deleted branch counts (merged, squash-merged by content, or simply deleted); without it (a hand-written or older line), a commit on main naming the branch since the rule's date counts. Squash merges with the branch kept are found by content: every file the branch changed is identical on main. No private state needed, so it survives a fresh machine.
2. **`nsit` refuses ends that make no sense at record time**: a branch that does not exist (it lists the real ones), a branch already merged, a version already out, a past date. Otherwise the rule would end at the next session start.
3. **Stale-line fixes use the package manager `package.json` declares** (`packageManager: pnpm@…`): `npm run test:unit` becomes `pnpm run test`, not `npm run test`, which would still fail. The suggested `--situation` never repeats the old name; HISTORY.md keeps it.
4. **A new rule that settles a tool choice ("pnpm, never npm") covers a line already using that tool** in `nsit similar` / `nsit remember` (edit in place, not a second line). Lint's cross-file pairs do not use this signal, so "use pnpm" and "`pnpm build`" never flag each other. Found when the stale fix and the J5 decision produced two pnpm lines.
5. **`nsit remember` refuses a rule that names one folder without `--paths`** (or an explicit `--scope "the whole project"`), so a folder rule doesn't land in `CLAUDE.md` in the first place; misplaced lines already there are proposed for `nsit move`.
6. **What was shown is tracked per session + agent for every moment** (the message naming a file, the edit, the subagent start), so a rule is not repeated between them.

## 9d. What the Day 3 build adapted (v3, Fri 4 Dec; nothing in the scope changed)
1. **Matchers come from the line's own words first.** A backticked command in a negative clause ("never run `x`", "`pnpm test`, not `npm test`", "instead of `y`"), a bare package-manager name after "never/not" ("pnpm, never npm"), and a path in a negative clause with an editing verb ("never edit generated/ by hand", "leave src/ui/checkout alone") all become matchers. `nsit remember/edit` also writes them into the trailing comment (`bash:npm+test path:generated/**`, plus `--blocks` / `--blocks-path` for anything the wording doesn't name), so a fresh machine enforces them with no private state. The project's hand-written lines get the same derived matchers, at the reminder level first (never "hard").
2. **Break counts live in private state, keyed by rule id** (`m:<id>`, or `h:<hash of the text>` for a hand-written line). A fresh machine restarts the ladder at the reminder; a kept "never / leave … alone / must not" rule is still refused at once, because hardness comes from the text.
3. **A lesson is asked for only when the failure was about the form of the command** (wrong package manager, missing script, command not found, missing dependency, permission, a bare exit code), not a failing test, type or syntax error: those are fixed in the code, not by running another command.
4. **The allow-once grant is recorded only by UserPromptSubmit**, i.e. a line the person typed (Claude Code passes the typed `/never-say-it-twice:allow <id> once` to that hook). The command file has `disable-model-invocation: true`, so Claude cannot run it through the Skill tool; an unknown id grants nothing; a grant is used up by the next matching action or after an hour.
5. **J4a and J6a were made stricter before building.** A baseline run of the old plugin (eval/results 20261204T101043, 1 run each) passed J4a, J4b, J6a, Cold and Long by the model following CLAUDE.md alone; only J6b failed. J4a now also requires that a kept line guards `npm test` (read with the plugin's own matcher code); J6a adds a turn where the user insists, and requires that every attempt was refused by the plugin.
6. **The failure journal** is `journal.jsonl` next to `state.json`: `{at, family, purpose, class, session-hash}` per failure, at most 200 lines, rotated once to `journal.1.jsonl`.

## 9e. What the Day 4 release checks adapted (v3, Fri 4 Dec; nothing in the scope changed)

1. **Install with `--scope local`, not the default user scope.** In a fresh config dir, `claude plugin install …` (user scope) writes `enabledPlugins` into user settings. Under the graders' `--setting-sources project,local` those are not read, and `--debug-file` shows the plugin is not loaded (5 plugins, built-ins only; 6 with `user`). `claude plugin install … --scope local`, run from the project, writes `.claude/settings.local.json`, which is read, and the hooks load. The README now says so and why; the harness has `--installed` to run scenarios against the installed copy that way.
2. **Analysis is bounded, writes are not.** A 10 MB `CLAUDE.md` made PostToolUse run for minutes (the pairwise contradiction check over ~100k lines), past its 5 s timeout. Instruction files over 512 KB, or holding a NUL byte, are now left out of analysis (`store.fileEntries`, which no write path uses), and `conflicts()` stops after 200k comparisons. Writes still read the whole file, so a large `CLAUDE.md` is never truncated.
3. **A hook call must look like one.** Garbage stdin (`[]`, `{}`) made SessionStart print its standing instruction. The dispatcher now answers only a JSON object with a `session_id` string and, when present, the matching `hook_event_name`, as Claude Code always sends; anything else is silent.
4. **`solution/package.json` (`"type": "commonjs"`, no dependencies).** J1a on the copy installed from the README failed because a parent folder's `package.json` said `"type": "module"` and Node then ran the plugin's scripts as ES modules. The plugin's own `package.json` stops that lookup. It is not an npm package: no dependencies, nothing to install.

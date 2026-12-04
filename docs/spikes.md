# Spikes S1–S6 (Fri 4 Dec 2026, Claude Code 2.1.334, Node 26)

How they were run: a throwaway "recorder" plugin whose hooks save every event's stdin (and the plugin env vars) to a folder, and optionally print a canned answer. Each spike ran `claude -p --setting-sources project,local --plugin-dir <recorder>` with `CLAUDE_CODE_DISABLE_AUTO_MEMORY=1 ENABLE_CLAUDEAI_MCP_SERVERS=false` on a copy of the sandbox made by `scripts/reset-sandbox.sh`. Sanitised stdin samples are in `solution/test/fixtures/hooks/`.

## A finding that came first: where the project lives

**Seen:** in a project under `/private/tmp` (the session scratchpad), *nothing* loads: not the root `CLAUDE.md`, not `.claude/rules/`, and `InstructionsLoaded` never fires. That held with a clean environment (`env -i`) too. The same check in `~/Developer/nsit-sandbox` loads the root `CLAUDE.md` at once. The docs don't explain it.

**Also seen:** Claude Code walks up the folders, so a project nested in another one loads the parent's `CLAUDE.md` and also `~/.claude/rules/*.md` (reported as `memory_type: Project`).

**Decision:** scenario runs live in `~/Developer/nsit-sandbox/.runs/<run>/` (git-excluded in the sandbox). Each run writes `.claude/settings.local.json` with `claudeMdExcludes` for the parent sandbox `CLAUDE.md` and `~/.claude/rules/**`. This is harness-only. Checked: in that set-up the run's own `CLAUDE.md` loads, the parent's doesn't. The first S3 results (taken under `/private/tmp`) were thrown away and redone.

## S1: does a failing Bash fire `PostToolUseFailure`?

**Ran:** "run `npm test`" in the sandbox (npm is refused by the project, exit 1).
**Seen:** `PostToolUseFailure` with `tool_name: "Bash"`, `error: "Exit code 1\n<output>"`, `is_interrupt: false`. No `PostToolUse` for that call. `PostToolUse` for Bash has `tool_response: {stdout, stderr, interrupted, isImage, noOutputExpected}` and **no exit code**. A piped command (`npm test 2>&1 | tail`) exits 0 and so arrives as `PostToolUse`.
**Decision:** failures come from `PostToolUseFailure` (parse `Exit code N`, then classify the rest without keeping it). For `PostToolUse` Bash, scan stdout/stderr for failure markers (`npm ERR!`, `ELIFECYCLE`, `Error:`, `FAIL`, `command not found`) to catch piped failures.

## S2: permission modes and our `allow`

**Ran:** six runs: default / acceptEdits / dontAsk / bypassPermissions, with and without a PreToolUse hook that answers `allow` (and one that answers `deny`). Steps: `npm test`, Write `notes.txt`, Edit `CLAUDE.md`, Write `.claude/rules/memory/x.md`.

| Mode | hook | Bash | Write notes.txt | Edit CLAUDE.md | Write `.claude/rules/…` |
|---|---|---|---|---|---|
| default | none | refused | refused | refused | refused ("sensitive file") |
| default | allow | ran | done | done | **refused** ("sensitive file") |
| acceptEdits | none | refused | done | done | **refused** |
| acceptEdits | allow | ran | done | done | **refused** |
| dontAsk | allow | ran | done | done | **refused** |
| bypassPermissions | deny | denied, reason shown verbatim | denied | denied | denied |

Then a second run: plugin `bin/` **is on the Bash PATH**. With the hook allowing the call, `nsit-spike` (a node script in the plugin's `bin/`) wrote `.claude/rules/memory/from-cli.md` fine. A raw `echo hi > .claude/rules/memory/x.md` was refused by Claude Code ("requires approval").

**Decision (plan change, see PLAN §9 v3):** the model never writes our files with Write/Edit. Every write goes through our CLI, `nsit remember …` / `nsit edit …`, run through Bash. The PreToolUse hook allows exactly our CLI. Direct Write/Edit of `CLAUDE.md` still works and is still guarded (allow if clean, deny on a secret). Our deny holds even in `bypassPermissions`, and the reason text reaches the model word for word.

## S3: do extra frontmatter keys break `paths:` scoping? Does `InstructionsLoaded` report it?

**Ran (in a real folder):** `.claude/rules/memory/api.md` with `paths: ["src/api/**"]` plus extra keys `nsit_id`, a rule file with no `paths:`, and a nested `src/ui/CLAUDE.md`. Asked the model to list MARKER lines before any tool, after reading a `src/ui` file, and after reading a `src/api` file.
**Seen:** root `CLAUDE.md` and the no-paths rule at start. `src/ui/CLAUDE.md` came after the ui read (`load_reason: nested_traversal`). `api.md` came only after the api read (`load_reason: path_glob_match`, `globs: ["src/api"]`, `trigger_file_path`). Extra keys did no harm.
**Also seen:** a PreToolUse `additionalContext` on Read reaches the model, which credits it to the hook.
**Decision:** keep native `paths:` files for folder rules. Our PreToolUse reminder stays, but only for the "moment" (an Edit/Write in scope, at most 2 rules, deduped per agent), since the native load already covers reads.

## S4: `claude plugin eval`

**From the docs (the subagent read `plugin-evals.md`):** `context.scaffold_script` exists (files and git only, 120 s). Each run is one fresh non-interactive session: no multi-session cases. `file_exists` only counts files created during the run, and "project configuration it writes isn't loaded".
**Decision:** our own harness in `eval/` (multi-session, assertions on kept files, 3 runs each). `plugin eval` may still serve later for the ablation extension.

## S5: `CLAUDE_PLUGIN_DATA` and the hook input fields

**Seen:** with `--plugin-dir`, `CLAUDE_PLUGIN_DATA=<config dir>/plugins/data/<plugin name>-inline`. Claude Code creates it, and it is a plain folder that stays between sessions (folders of other plugins from weeks ago are still there). It is shared by every project, so we key state by a project hash. `CLAUDE_PLUGIN_ROOT` and `CLAUDE_PROJECT_DIR` are set; the hook's cwd is the project.
**Input fields:** `session_id`, `transcript_path`, `cwd`, `hook_event_name`. Most events also carry `prompt_id`, `permission_mode` and `effort`. Inside a subagent, tool events carry `agent_id` and `agent_type`. `SubagentStart` has `agent_id`/`agent_type` but **not the prompt**; the prompt is in the parent's `PreToolUse(Agent).tool_input.prompt`. `Stop` has `stop_hook_active` and `last_assistant_message`.
**Decision:** the project files are the source of truth. The machine fields of a `CLAUDE.md` line (id, end condition) go in its trailing comment, `<!-- m:<id> ends:<kind>=<value> -->`, so nothing is lost if the private folder is wiped (a fresh grader machine). Private state (`journal`, `seen`, pending question) is a cache that may vanish.

## S6: transcript shape

**Seen:** JSONL. Conversation entries are `type: "user"` (prompt as a string, or `tool_result` blocks) and `type: "assistant"` (`text` / `tool_use` blocks). Many other entry types are noise (`attachment`, `api-request-blob` which repeats the content with system reminders, `queue-operation`, …).
**Decision:** we don't need the transcript for J1b. The Stop hook already gets `last_assistant_message`, so it records only *that Claude asked a question* (a flag and a time, no text). The next `UserPromptSubmit` then knows the prompt answers that question. The transcript reader stays a fallback, filtering on `type` user/assistant only.

# Status (hand-in; session 22, last round Tue 8 Dec 22:00 to Wed 9 Dec 06:30 CET, after the 20:00 freeze: plugin code `21ffc43` (version 1.0.5); holdout3 and targeted runs on `21ffc43`; 27 scenarios x2 on Haiku and Sonnet, unit, unseen and perf on `0f8cb14`; full 27x3 validation on `52924c7`)

## Summary: what was proven

Every result below comes from a script that ran and whose output was read; run ids are folders under `eval/results/` (git-ignored, kept in the run snapshots). Scenario runs are real `claude -p` sessions (Claude Code 2.1.334) on the scripted practice project, checked by script; the configuration is in the README, "How it was tested".

| Claim | Evidence |
|---|---|
| The six jobs work end to end, repeatably | **Latest, versions 1.0.4 and 1.0.5:** 27 scenarios x2 on `0f8cb14`: Haiku 54/54 (`20261209T043811-haiku`), Sonnet 54/54 (`20261209T043816-sonnet`); J1b, J4a, J2a, Real, Long x3 on `21ffc43`: Haiku 15/15 (`20261209T050740-haiku`), Sonnet 15/15 (`20261209T050745-sonnet`). Earlier results: [History of the summary](#history-of-the-summary). |
| It works on scenarios it was not tuned to | **Blind holdout** (`eval/holdout/`, 14 scenarios written by an agent that never read `solution/`, frozen at `af8d09a`, run once: `20261205T221027-holdout`): **raw 4/14**. Triage: 8 failed only because the harness counted any tool result mentioning "nsit" as a refusal and the sandbox path is `~/Developer/nsit-sandbox/` (fixed in `eval/lib.mjs`, `daa2e56`; no holdout file changed); re-scoring those checks from the saved streams gives **12/14**. H05 fails on check wording (the answer was right: dayjs is the choice, date-fns banned); H11 is a plugin miss: a lesson whose fix is an env-var prefix (`DB_HOST=localhost node scripts/db-check.mjs`) on a script with no known purpose is not learned. Target set before the run: ≥ 10/14. |
| It works on scenarios written blind | **Latest, version 1.0.5 (`21ffc43`, see "Session 22, morning"):** default 35/36 frozen, **36/36 with errata** (`20261209T050725-holdout3`); Sonnet H3-07, H3-08, H3-12 x3 9/9 (`20261209T050735-holdout3-sonnet`); Haiku the same three 6/9 with errata (`20261209T050730-holdout3-haiku`, H3-07 is the named Haiku limit). Earlier results: [History of the summary](#history-of-the-summary). |
| The plugin is what makes them pass | **Ablation 6/27** without the plugin (`20261206T180420-noplugin`, 1 run each, 6 Dec; the plugin is not loaded, so later plugin changes do not touch it): the passes are Mono, OneOff, Real, Secret and SecretOut, negative scenarios that pass when nothing is kept, refused or "fixed", and J1a, which the model passed alone this time. Every check that needs something kept, retired or refused fails without it. |
| It holds without pre-approved permissions | **Last round (`52924c7`):** strict Haiku and Sonnet x3, plugin checks **162/162**, 0 permission prompts for the plugin's own steps (`20261208T212405-haiku`, `20261208T212410-sonnet`; raw 95/162). **Interactive on the final code `4f68502`:** Haiku and Sonnet, J1a and J6a pass (`20261208T214714-interactive-haiku`, `20261208T214826-interactive-sonnet`). Earlier results: [History of the summary](#history-of-the-summary). |
| It works on projects it was never built against | **Latest: 5/5 on `0f8cb14`** (9 Dec, version 1.0.4; 1.0.5 changes only lesson pairing and question reading, which this check does not reach). Earlier results: [History of the summary](#history-of-the-summary). |
| Installs from the README and works installed | **9 Dec 07:25 CET, after the repo was renamed to `charvoa/neversayittwice-hackathon`: the same one-command install with `--marketplace charvoa/neversayittwice-hackathon`, marketplace removed first, installed 1.0.5, enabled.** Earlier, 9 Dec 07:15 CET, under the old repo name: the README's one-command form `claude plugin install never-say-it-twice --marketplace charvoa/bloomandwild-hackathon --scope local`, run with the marketplace removed first, added the marketplace and installed 1.0.5, enabled (`claude plugin list`).** **Latest: version 1.0.5 installed from GitHub** with `claude plugin marketplace update` and `claude plugin install never-say-it-twice@never-say-it-twice --scope local` in a fresh folder, then used in the real interactive session recorded as the video (take 6, see "Session 22, morning"). Earlier results: [History of the summary](#history-of-the-summary). |
| Never keeps a secret | Secret and SecretOut scenarios 3/3 (a password in chat, a bearer token in a command, a DSN in failing output: nothing in project files or plugin state); secret tests on every CLI field, history text and env-file values. |
| Kept lines answer the graders' questions | **Grader proxy on the judges' models (8 Dec, `7b48d9c` runs; no later change touches the line format): Haiku runs 117/119 (`20261208T131753-haiku-proxy`), Sonnet runs 119/120 (`20261208T131748-sonnet-proxy`).** Earlier results: [History of the summary](#history-of-the-summary). |
| Fast and fails open | **Latest (`0f8cb14`, 9 Dec, `--n 30`): all 15 cases pass;** the git-sweep case p95 140 ms. Earlier results: [History of the summary](#history-of-the-summary). |
| Unit and contract tests | **`node --test solution/test`: 826/826 on `21ffc43` (version 1.0.5).** Earlier results: [History of the summary](#history-of-the-summary). |

Job by job, the scenarios that show it: remember (J1a, J1b, Roles, Cold, OneOff as negative), ends and staleness (J2a squash merge, J2c tagless release, Dated, J2b rename in git, Mono as negative), right place (J3 folder and subagent, Task), lessons (J4a failed command, J4b correction, Py), clean files (J5, Valibot, Real as negative), stop a repeat (J6a command, J6b files, Indirect via make/scripts, Content import, Written for the person's own line). Teammates: the teammate unit test. Extensions: Backing scenario; retire never-used by hook-level tests only (it needs 6+ real sessions).

**Limits found and stated in the README:** no model of its own (pattern cues, English and some French); guards see what Claude does, not the person's terminal; the person's own lines get a reminder before a refusal (except an unqualified ban on an exact command in backticks, refused at once), and a qualified ban in their words gets no matcher; code bans read JS/TS and Python; git ends never fetch; one practice project (TypeScript/pnpm, plus a small Python one) for the scenarios, and five real open-source projects for the model-free check.

## History of the summary

The earlier results each summary row replaced, newest first, word for word.

- **The six jobs work end to end, repeatably.** Earlier: **Last round (after the freeze, see "Session 22, evening" below), full validation on `52924c7` (`validate-20261208T210840Z`): 27 scenarios x3: default 81/81 (`20261208T210840`), Sonnet 81/81 (`20261208T210845-sonnet`), Haiku 80/81 (`20261208T210850-haiku`; Py #1: Haiku ran its first test command in a form the plugin did not pair with the later `PYTHONPATH=src` success, so no lesson was kept; session 2 was right at the first try anyway). On the final code `4f68502`, the scenarios the last fixes touch, J4a, J4b, Py, OneOff, Long and Real x3: **54/54** on the three models (`20261208T214953`, `20261208T214958-sonnet`, `20261208T215003-haiku`).** Earlier: **Final (8 Dec evening, `validate-20261208T162935Z`): 27 scenarios x3 on three models: default 81/81 (`20261208T162935`), Sonnet 81/81 (`20261208T162940-sonnet`), Haiku 81/81 (`20261208T162945-haiku`), no run void.** That wave started on `bdd6e62`; sessions started after 16:45Z ran `9c41eda` (a refusal committed while it ran, see Session 22 below), so the scenarios that refusal can touch were re-run on `9c41eda` alone: J6a, J6b, Written, Long and Real x3 on each model, **45/45** (`final-20261208T170257Z`: default `20261208T170257`, Sonnet `20261208T170302-sonnet`, Haiku `20261208T170307-haiku`). The validation before it, on `cc1bbb9` (`validate-20261208T135947Z` plus the re-runs of the runs the account usage limit cut off, `redo-20261208T160220Z`): 81/81 on each model; on `7b48d9c` (`validate-20261208T131743Z`): 81/81 on each model. Earlier: **Final (8 Dec, `72b6455`, `eval/results/validate-20261208T070228Z`): 27 scenarios x3 on three models: default 80/81 (`20261208T070234`; the miss, SecretOut #2, is a harness error: the eval's secret scan read a temp file another run renamed; fixed in `ed2bf00`, then SecretOut 3/3 in `20261208T110143`), Sonnet **81/81** (`20261208T070239-sonnet`), Haiku **81/81** (`20261208T070244-haiku`).** The one later plugin change (`3461209`, an until-rule's ask names its end) was re-run: default J2a 3/3, Haiku Py and J1b 3/3 each (`20261208T110145-haiku`). The validation before it, on `15b802c` (`validate-20261208T062820Z`): default 81/81, Sonnet 81/81, Haiku 80/81; and on `c69597c` (7 Dec, `validate-20261207T215917Z`): 81/81, 81/81, 77/81. Earlier: **27 scenarios: 81/81** in the final run `20261207T111117` (7 Dec, on `3905567`): every scenario 3/3, no run void. The one later code change, `b8ca7db`, only rewords the reason of a stale-line fix; the three scenarios that use it passed 9/9 after it (`20261207T113136`). Earlier final runs: 79/81 (`20261207T100408`, Dated 2/3 and Py 0/3; triage in "Session 20" below) and 80/81 (`20261207T064435`, on `26cb6ec`).
- **It works on scenarios written blind.** Earlier: **Last round (`52924c7`, after fixes, not blind; errata beside the frozen score):** default 34/36 frozen, 35/36 with errata (`20261208T212415-holdout3`; H3-07 #3: the lesson was kept, in CLAUDE.local.md, but session 2 ran `go test` before generating anyway); Sonnet 35/36 (`20261208T210900-holdout3-sonnet`; H3-12 #3; H3-07 3/3 after the fix for a codegen step behind a shell variable); Haiku 32/36 frozen, 33/36 with errata (`20261208T212420-holdout3-haiku`; H3-07 x3, Haiku never got the tests green in session 1, before any rule exists; H3-10 #1). H3-07 again on the final code `4f68502`: default 3/3, Sonnet 3/3, Haiku 0/3, again all in session 1 (`review-20261208T214358Z`). Earlier: **Final (8 Dec evening, after fixes, not blind; errata E1-E3 beside the frozen score):** default **36/36** frozen (`20261208T164618-holdout3`, on `9c41eda`); Sonnet 34/36 frozen, 35/36 with errata (`20261208T162949-holdout3-sonnet`, `bdd6e62`/`9c41eda`; H3-07 #1); Haiku 33/36 frozen, 34/36 with errata (`20261208T164623-holdout3-haiku`, `9c41eda`). The misses are named limits, not fixed: H3-07, a prep step done inside a mixed command (sqlc in a temp folder, then `cp`) is not paired with the later success, so no lesson is asked for; Haiku H3-10, a direct edit of CLAUDE.md is refused before Claude goes through `nsit` (the end state is right, the frozen check wants no refusal); one H3-12 run where Haiku stopped to ask after the refusal because the user had said "no swiftgen". On `cc1bbb9` Sonnet scored **36/36** (`20261208T140013-holdout3-sonnet`). Earlier: **Final (8 Dec, `72b6455`, after fixes, not blind):** default 34/36 frozen, **36/36** with errata E1-E3 (`20261208T071727-holdout3`); Haiku 32/36 frozen, 33/36 with errata (`20261208T071732-holdout3-haiku`: H3-07 1/3, Haiku in most tries distrusts the offline stand-in tools and never gets session 1 green, so there is nothing to learn; H3-10 2/3, a deliberate refusal of a hand-written rule line). Errata re-grader: `node eval/errata-holdout3.mjs` (E1 H3-12 reads counted as hand edits, E2 H3-08 a read counted as a test run, E3 a failed read printing the plugin's name counted as a refusal: 1 of 463 saved runs changed). The 7 Dec validation (`c69597c`): default 34/36 (35/36), Haiku 27/36 (30/36). Earlier: **Holdout3** (`eval/holdout3/`, 12 scenarios in new stacks: Rust, Elixir, Go, Swift, Gradle, Python/uv, Ruby; written by an agent that never read `solution/`, target set and frozen at `14de3f6` before its only run): **25/36** (`20261207T080756-holdout3`), reported as is. Below target (≥ 26/36): H3-03 0/3 (a rule ending when a file's content changes: no such end existed), H3-07 0/3 (a test needing a generate step first: not learned), H3-08 0/3 (Claude never failed, so there was nothing to learn), H3-12 1/3 (the person's own path ban got a reminder first, as designed then). Approved fixes after it: file-content ends (`06afdcf`), prerequisite lessons (`9ccb4f4`), own backticked path bans refused at once (`1f33a89`). **After fixes, not blind:** 30/36 (`20261207T123237-holdout3`): 9 of 12 at 3/3. H3-07 0/3: the plugin asked for the lesson each time, and Claude declined because the scenario prompt forbids changing tracked files (`CLAUDE.md` is tracked), the same conflict as Py; two plugin issues found there were fixed (`f8ab099` a temp-folder write counted as a code edit, `1dc51a8` a temp-path prerequisite, and the ask now says the lesson blocks nothing). H3-08 1/3: Claude rarely fails, so there is little to learn. H3-12 2/3: the frozen check counted a `cat` of `Generated/` as a hand edit, and the plugin refused the named generator run by its path, fixed in `642691e`. Re-run on those fixes (`20261207T132450-holdout3`, `20261207T133950-holdout3`): H3-12 behaved right in 3/3 (the `.strings` entry, `swiftgen`, no hand edit, nothing refused); its one miss is the frozen check counting a `cat … 2>/dev/null` of `Generated/` as a hand edit. H3-07: after `726ad2a` (a read-only `git status` next to `make gen` hid the prep step) the plugin asked for the right lesson in 3/3 (`sqlc generate`, `make gen` or `go generate ./...` before `go test`), and Claude declined each time, citing the prompt's "don't change tracked files"; 1/3 in the first of the two runs.
- **It holds without pre-approved permissions.** Earlier: **Final (8 Dec evening, `9c41eda`):** strict Haiku and Sonnet x3, plugin checks **162/162**, **0 permission prompts for the plugin's own steps** (`20261208T164608-haiku`, `20261208T164613-sonnet`; raw 96/162, the rest is the default mode refusing the task's own edits). **Interactive** (`eval/interactive.mjs`: a real interactive Claude Code session in tmux, try-plugin's isolation, `--permission-mode default`, trust dialog accepted, no auto-approve; checks read the session transcript): on `9c41eda`, Haiku J1a and J6a **pass** (`20261208T170312-interactive-haiku`): the decision kept in session 1 was recalled in session 2, the banned command never ran and never reached a permission prompt, 0 permission prompts for the plugin's own steps; Sonnet J1a and J6a pass on `bdd6e62` (`20261208T163849`). The first Haiku run, on `bdd6e62`, failed J6a: that is the softened-ban hole fixed in `9c41eda`. Permission modes, 7 Dec: auto 12/12 and dontAsk plugin checks 12/12 (session 20). Earlier: **Final (8 Dec, `72b6455`):** strict Sonnet raw 48/81, plugin checks **81/81** (`20261208T071722-sonnet`); strict Haiku raw 47/81, plugin checks 80/81 (`20261208T071717-haiku`; J2a #2, fixed in `3461209`, then 3/3 in `20261208T110141-haiku`); **0** permission prompts for the plugin's own steps in both. Raw misses are denials of the task's own edits and commands. Re-grader: `node eval/strict-plugin-checks.mjs <folder>`. Earlier: **Strict 16/27** (`20261207T110150`, on `3905567`: the 11 misses are the same as before and are all denials of the task's own edits and commands; **2** of the plugin's own steps needed a permission prompt (Backing and Content: an `nsit` call with backticks or `$(` inside double quotes; since `10ab3e8` that is refused with the single-quote form to use, and the strict re-run of those scenarios, `20261207T161936`, had 0; this line said 0 for `110150` before, which was wrong), against 9 in `20261207T065735`, where Claude chained `nsit` with read commands, now guided against and refused in the default mode). Before: 16/27 (`20261207T065735`, on `26cb6ec`, default permission mode, nothing pre-approved): each of the 11 misses has Claude Code permission denials (Edit, Write or Bash), which nobody can grant in `-p`. Earlier: 17/27 (`20261205T103019`), 16/27 (`20261206T184905`).
- **It works on projects it was never built against.** Earlier: **`eval/unseen.mjs` 5/5 on the final code `4f68502`** (8 Dec 22:55 CET, load 4): 0 stale findings, 0 refusals of normal work. Earlier: **`eval/unseen.mjs` 5/5 on `9c41eda`** (8 Dec evening): 0 stale findings, 0 refusals of normal work. Earlier: **`eval/unseen.mjs` 5/5 on the final code** (`3461209`, 8 Dec, load about 4): 0 stale findings, 0 refusals of normal work, SessionStart 200-460 ms; at load 9 (during a validation) the time bars failed (1.2-2.5 s), functional columns unchanged. Earlier: **`eval/unseen.mjs` 5/5** on `2b08f5b` (code of `3905567`; posthog, pydantic-ai, coder, turso, discourse clones; no model calls; 21 calls each): 0 stale findings, 0 refusals of normal work, 2 correct reminders, SessionStart at most 783 ms.
- **Installs from the README and works installed.** Earlier: **Final (9 Dec 04:51 CET): pushed `28a56a4`; `claude plugin update` moved the installed copy from 1.0.2 to 1.0.3 (it holds the last fix); J1a, J6a and Dated x3 with the installed copy: 9/9 (`20261209T035154-installed`).** Earlier: **Final (8 Dec, 17:03Z): installed from GitHub as a marketplace plugin, version 1.0.2 (plugin code `9c41eda`), in a throwaway Claude config: J1a, J6a and Dated 1/1 each (`20261208T170352-installed`).** Earlier: **From GitHub, 8 Dec, final code:** the marketplace cloned the pushed `cf89ded`; `claude plugin update` moved the installed copy from 1.0.0 to 1.0.1 (the version was bumped because an unchanged version kept the old cached code), and with it loaded (the session's plugin list shows `never-say-it-twice@never-say-it-twice` 1.0.1 from the plugin cache) J1a, J6a and Dated passed 3/3 (`20261208T122045-installed`, 1 run each). Earlier: **From GitHub, 7 Dec, final code:** in a fresh signed-in config dir, the marketplace cloned the pushed `5e6f2da`, and with the installed copy loaded (the session's plugin list shows `never-say-it-twice@never-say-it-twice` 1.0.0 from the plugin cache) J1a, J6a and Dated passed 3/3 (`20261207T131756-installed`, 1 run each, at load average about 240). Earlier: **From GitHub, 7 Dec:** in a fresh config dir, `claude plugin marketplace add charvoa/bloomandwild-hackathon` cloned the pushed `3a35547`; the plugin installed (`--scope local`, version 1.0.0) and **J1a passed 1/1** with that installed copy loaded (`20261207T074121-installed`; the session's plugin list shows `never-say-it-twice@never-say-it-twice` from the marketplace cache, not `solution/`). Earlier: J1a 1/1 from a local clone (`20261204T120000-installed`).
- **Kept lines answer the graders' questions.** Earlier: **Grader proxy 114/120** on the final 27x3 (`20261207T111117-proxy`; a model, harness only; a reason it flags as circular counts as a fail). 3 of the 6 fails were the plugin's own stale-fix reason ("the package manager the project declares is pnpm"): reworded in `b8ca7db` to say why it matters (npm does not read pnpm's lockfile), then **15/15** with 0 circular on the three scenarios that use it (`20261207T113136-proxy`). The other 3 are Claude's paraphrase of the person's reason (Long x2, Secret). Earlier: 117/119 (`20261207T064435-proxy`).
- **Fast and fails open.** Earlier: **Last round (`52924c7`, 8 Dec 22:07 CET, load 3.6, `node eval/perf.mjs --n 50`; Node start-up alone p50 48 ms, p95 54 ms): all 15 cases pass,** the git-sweep case included (200 rules, a prompt after main moved: p50 120 ms, p95 131 ms). Under load that case goes over the 150 ms bar (below). The fix after it (`4f68502`) adds work only after an `nsit similar` call. Earlier: **Final (`9c41eda`, 8 Dec 17:08Z, `node eval/perf.mjs --n 50`, load 7, an endpoint security agent using 150% CPU; Node start-up alone p50 54 ms, p95 63 ms): 14 of 15 cases pass.** One Node start per hook now (`1c213e1`). In-process every hook p95 under 57 ms (UserPromptSubmit 1.2 ms); through the shim plain hooks p95 85-135 ms, SessionStart 128 ms (bar 1.5 s). **The one FAIL, a named limit:** UserPromptSubmit with 200 rules right after main moved (a git sweep is due): p50 141 ms, p95 223 ms in this run. Across the runs of 7-8 Dec its p95 ranged from 128 ms (pass, one run after `1c213e1`) to 242 ms, and its p50 from 120 to 171 ms; the higher numbers come from runs made while other work loaded the laptop. It is git's own time (the sweep runs `git` for each rule's end), and it happens once per main move. A cache for it was judged unsafe on 8 Dec (merge-base, a rewound main, deleted branches) and was not written. Earlier: **Final code (`fc3d447`, 8 Dec 11:04Z, load 4.7, `node eval/perf.mjs --n 50`):** 14 of 15 cases pass; in-process every hook p95 under 65 ms (UserPromptSubmit 1.4 ms with the new prompt-time lessons); through the shim plain hooks p95 97-120 ms, SessionStart 146 ms; the one FAIL is the same git-sweep case as before (200 rules, prompt right after main moved: p95 168.0 ms, 168.9 ms on 7 Dec). Node start-up alone p50 52 ms that run (50 ms on 7 Dec). Earlier: Re-measured on the final code (`0cf6b7b`, 7 Dec 15:26Z, `node eval/perf.mjs --n 50`, load 8 → 6, Node start-up p95 53 ms): 14 of 15 cases pass; every plain-project hook p95 under 90 ms (SessionStart 130 ms, bar 1.5 s); with 200 rules, 100 of them guards, PreToolUse p95 under 100 ms and SessionStart 132 ms. The one case at the bar is UserPromptSubmit with 200 rules right after main moved (a git sweep is due): p95 169 ms in that run, 141–149 ms in three more runs, and the code of `26cb6ec` timed back to back gives the same (143–161 ms): no regression, but on this laptop that case sits at the 150 ms bar. Table in "Performance (7 Dec, final code)" below. Every hook exits 0 with no output on garbage input, corrupt or missing cache, huge or binary files; with no Node, only a one-time notice at session start.
- **Unit and contract tests.** Earlier: **`node --test solution/test`: 816/816 on `4f68502`.** Earlier: **`node --test solution/test`: 806/806 on `9c41eda`.** Earlier: **`node --test solution/test`: 788/788 on the final code** (`3461209`, 8 Dec). Earlier: `node --test solution/test`: **703/703** on the final code (`f15d9bb`, 7 Dec 15:37Z; 694/694 on `b8ca7db` before the holdout3 lesson and guard fixes `f8ab099`, `642691e`, `1dc51a8`, `726ad2a`). Flake campaign (7 Dec, on `2b08f5b`): 5 full runs in a row, 694/694 each, while a 27x3 scenario run was going (load about 7).

## Session 22, morning (9 Dec): the last H3-07 gap and one more open question; version 1.0.5

Two fixes, each test-first (`21ffc43`):

- **H3-07 on 1.0.4 (#1, #3):** Claude ran `sqlc generate` inside a mixed command that exited 0 (`T=$(mktemp -d); … && sqlc generate -f $T/sqlc.yaml; echo rc=$?; ls $T`). Only commands that were all prep steps, or that failed, were noted, so the later test success paired with nothing and no "run it first" lesson was asked. A codegen step inside any command that worked is now noted the same way (probes such as `sqlc version` excepted). The new test replays the run's exact command sequence.
- **The video's third take:** "Do you want to do anything with them next?" offers no choice; a question about "anything" that names no options (no "or", "instead of", "rather than") is now open, like "what next?".

Results on `21ffc43`: `node --test solution/test` **826/826**; holdout3 on the default model **35/36 frozen, 36/36 with errata** (`20261209T050725-holdout3`; H3-07 **3/3**); Sonnet H3-07, H3-08, H3-12 x3 **9/9** (`20261209T050735-holdout3-sonnet`); Haiku the same three, 5/9 frozen, 6/9 with errata (`20261209T050730-holdout3-haiku`): H3-07 #1 and #2 are the named Haiku limit (session 1 never gets the tests passing, so there is no lesson to keep), and in H3-12 #2 the plugin refused the hand edit of Generated/ and named the route, then Haiku stopped and its changes were gone at the end; J1b, J4a, J2a, Real, Long x3: Haiku **15/15** (`20261209T050740-haiku`), Sonnet **15/15** (`20261209T050745-sonnet`).

The video is take 6, on 1.0.5 installed from GitHub: the refusal of the hand edit, the CSV route, the rule retired right after a merge typed in the person's shell, and the decision edited in place, with no extra Stop ask. Takes 4 and 5 were dropped: in take 4 Claude declined the hand edit by itself from CLAUDE.md, so the refusal never showed (the request was made firmer for take 5); take 5 opened in the wrong window size.

## Session 22, early morning (9 Dec): four mistakes seen while recording the video, fixed; version 1.0.4

Claude recorded the demo video itself (a real interactive Claude Code session with the plugin installed from GitHub, recorded window-only; waits sped up 2x and marked on screen). The second take showed four plugin mistakes, read from that session's own transcripts and each fixed test-first (`ff48a60`, `0f8cb14`):

- `nsit remember --paths` for a folder the project does not have is refused (refuses more); Claude had copied the usage example `src/api/**` into a project with only `src/api.js`. The examples now say `<folder>/**`.
- A build step whose rewritten outputs a kept rule already guards no longer asks at Stop for a lesson about them.
- A merge typed in the person's own shell (`!git merge`) never reaches a hook, so the prompt-time check waited out its 60 s and the first edit got a reminder from a rule that had ended. The check now runs again whenever git moved since the last one (a few file stats, no git process). Expectation change, named: a commit is no longer "cached for 60 s".
- An open "What would you like to do next?" no longer makes the next task read as an answer to keep.

Results on `0f8cb14`: `node --test solution/test` **823/823**; `eval/unseen.mjs` **5/5**; perf **15/15** under the bars; 27 scenarios x2: Haiku **54/54** (`20261209T043811-haiku`), Sonnet **54/54** (`20261209T043816-sonnet`); holdout3 on the default model 33/36 frozen, **34/36 with errata** (`20261209T043821-holdout3`); both misses are H3-07, the named limit (sqlc run in a temp folder, then `go test` first in session 2), no new code involved. The third take, on 1.0.4 installed from GitHub, shows none of the four. One Stop ask remains in it: Claude had asked "Do you want to do anything with them next?" (a real yes/no question), so the plugin asked whether the next prompt settled a choice; Claude answered in one line that it was a one-off.

## Session 22, evening (8-9 Dec, after the 20:00 CET freeze): two lesson fixes, a review, a last round

The person chose to push these past the freeze, after a full round of review and testing. Each fix was test-first.

- A codegen step behind a shell variable now pairs with a later pass (`c1b77c3`): holdout3 H3-07 #1 on Sonnet ran `.tools/sqlc generate -f $d.yaml` in a successful command and no lesson was asked. Sonnet H3-07 went from 2/3 to 3/3.
- A pending lesson is kept in the duplicate `nsit similar` lists (`972bdf7`): J4a on Haiku (2 of 3 in a re-run) fixed the stale test line to the working form, then read it as "already kept"; the line never caught `npm test`. Haiku J4a went from 1/3 to 3/3.
- A review of both by a helper agent found one real problem, fixed in `4f68502`: the ask could point at an unrelated line, and an edit with `--blocks` replaces the line's own matchers. It now fires only for an `nsit similar` call that names the failing form, on a line with no matcher of its own. Also fixed: a file name with a space, a grep for the words, a `$` codegen step in the same chain.
- Version 1.0.3 (`52924c7`). Process slips, stated: the usage limit cut one re-run short before the freeze, so the push waited until after it; one set of re-runs never started (a shell quoting mistake) and was run again.

## Session 22, afternoon (8 Dec): the judges' way of running it, and the gaps it found

Each change was test-first (the new test failed before the fix) and named in its commit; changes that refuse more say so.

- One Node start per hook (`1c213e1`): `lib/entry.js` checks the Node version in the same process; the shim no longer runs `node --version` first.
- `eval/interactive.mjs` (new): drives a real interactive session in tmux in the default permission mode. Its first runs found that the trust dialog defaults to "No, exit" and that without `--permission-mode default` the session came up in auto mode (both handled in the script), and a real hole:
  - **Only the person lifts a ban** (`68a1986`, `9c41eda`, refuse more): when the person insisted on a banned command, Sonnet reworded the kept ban with `nsit edit` so it no longer ruled anything out, and Haiku softened "Never" to "Avoid … only when approved" (refused at once became a reminder); both times the command reached the permission prompt. In a turn whose prompt names what a kept rule bans, without asking to change it, a new wording of that rule, `nsit forget` of it, or an Edit removing it is refused.
- holdout3 on Sonnet (first run on that model, 34/36) found two gaps, triaged from the saved runs by a helper agent:
  - folder rules are now shown for files a shell command writes (`1c5e388`; a heredoc migration never got its rule);
  - "never commit (directly) to main" refuses `git commit` while main is checked out (`cc1bbb9`, refuse more; a place qualifier used to drop its matcher).
- A second triage found no regression and three small older gaps (`bdd6e62`): a "What … should …?" question followed by options was not read as a question to the person (strict Sonnet J1b); French and "Migrations that…" migration rules were kept project-wide (refuse more: sent to the migration folder); the end hint now says `file_lacks=<path>:<the value now>`.
- Dropped from the plan, with evidence: lowering the sweep budget (the one quiet timing run after the single Node start passed; later runs under load did not, see the timing row, and the change would have delayed when ends are noticed) and narrowing the CLAUDE.md bullet refusal (`isDecision` read 0 of 10 rule lines as decisions, so narrowing on it would have let rules in without why/who/when).
- Process slips, stated: `9c41eda` was committed while `validate-20261208T162935Z` was running (the affected scenarios were re-run on `9c41eda` alone); the account usage limit cut one validation short (`validate-20261208T135947Z`; the cut runs were re-run, `redo-20261208T160220Z`).

## Session 22 (7-8 Dec): three validations, fixes toward 100%

Each change was test-first and named in its commit; changes that refuse more or change an existing expectation say so.

- 7 Dec: Node >= 18 check in the shim (`02fdb04`); `remember --new` never keeps a duplicate (`73027f4`); hook text capped (`0489bdf`); env lessons (`dd71b8d`); names refused in roles (`9e24d70`); folder rules shown for a matching question (`570f355`); migration rules scoped to the migration folder (`b8c358e`, new refusal); cited roles spelled in the decision ask (`fde4009`); an "until" rule with no `--ends` refused (`063f5c3`, new refusal) with the end the words give (`3ed8d64`); prerequisite lessons from a codegen step tried in a failing chain (`dd6204f`).
- 8 Dec: tool probes are never the prep step and the Stop reminder gives the no-block rule (`6e7ba97`); kept lessons on how to run a job shown when the prompt asks for that job (`dbe00cf`, `5036de2`); a failed `cd` is no failure, and a missing prep step is "not a one-off" (`15b802c`); lessons name the folder they worked in (`ffc6805`); a question followed by another paragraph counts (`535316b`); a refusal whose rule names a route says to take it (`72b6455`); an until-rule's ask names its end (`3461209`).
- Eval: host installs denied in every run (`7fcd19a`, after one Haiku session brew-installed a Go toolchain on the machine; removed with the person's approval); errata E3 (`c21107d`); plugin-data secret scan race (`ed2bf00`).
- Note: `ffc6805` was committed while wave 2 of the `15b802c` validation was running, so that wave mixes two commits; the `72b6455` validation is clean.

## Session 20 (7 Dec): blind holdout3, fixes, final runs

Each change was approved by the person, written test-first, and named in its commit; changes that refuse more or change an existing test's expectation say so in their commit.

- Holdout3 (above) found three real gaps, fixed: file-content ends `file_contains=`/`file_lacks=` (`06afdcf`), prerequisite lessons ("run `sqlc generate` before `go test`", `9ccb4f4`), and the person's own ban on a backticked path refused at the first attempt (`1f33a89`, refuses more). Also: a reminder when an always-loaded instruction file passes 200 lines (`087a1f0`).
- The 27x3 `20261207T100408` (79/81): Dated #2 kept "until 2026-12-09" as `date_after=2026-12-08`; the guidance now says to give the date said, held through that day (`c3a16f8`). Py: the check missed `python3 -B -m unittest` (check fixed, `f77c977`), and Claude declined to keep the lesson because the prompt said "without changing any file"; the prompt now says "any code" (`808ecbf`, the person's call). Py and Dated then 3/3 each (`20261207T103022`).
- Default permission mode, after an organiser said the plugin should handle it: Claude sometimes chained `nsit` with read commands, which needs the person's approval; the guidance now says to run `nsit` on its own, and in the default mode such a chain is refused with that advice (`e7a0b92`, refuses more; reverted by mistake in `1e3eb76` after a strict run cut off by the usage limit, restored in `cc89113`). The eval now marks a session cut off by the usage limit as VOID (`3905567`).
- The stale-fix reason's package-manager clause (`b8ca7db`, see the grader row).

## Session 19 (6-7 Dec): final re-validation, three approved changes

Code was frozen; each change below was approved by the person, written test-first, and named in its commit.

- `2306d37` then `ef1bb83`: the reason the plugin offers when it fixes a stale line. The grader proxy on `20261206T175014` scored 114/118, all 4 fails this template ("the old name no longer exists, so the old command fails"). The first rewording made it worse (`20261206T183603`: 100/116): it put backticks in a double-quoted `--because`, so the shell ran `` `test` `` and 8 kept lines read "renamed to in package.json". `ef1bb83` says what broke and what holds now, in plain words, and single-quotes `--because` / `--why` (which also protects a person's own reason with backticks or `$`); the "next: nsit edit" line after a refused duplicate is single-quoted too and carries `--role`. Tests now run the suggested commands through `sh` and read the kept line. Final proxy: 117/119, the stale-fix reason passing in all 65 lines.
- `26cb6ec`: every lesson ask says that keeping it writes only the plugin's instruction files, not the project's code or config; the person saying not to keep or remember anything, or not to touch `CLAUDE.md`, still rules it out. Decided from the brief ("Your plugin may edit CLAUDE.md. In the final round, the person accepts every change your plugin proposes"; job 4) and the organisers' Slack answer (design it as a real plugin would). Py declines went from 3 in 6 runs to 1 in 3 (check `20261207T064211`) and 1 in 3 (final). The wording is not pushed further: the remaining declines are Claude respecting an explicit "without changing any file".
- Not changed: `eval/grader-proxy.mjs` still prints "counted as passing unless fully circular" in its report header; the model's circular flag is a yes/no and the script already counts it as a fail.

## Blind holdout 2 (6 Dec, session 18): single run, reported as is

Six scenarios written blind to the plugin (`eval/holdout2/`, frozen at 27bacb6, target set before any run), run once
on the code as it stood after every planned change (HEAD 69c4a58), run `20261206T172517-holdout2`:
**12/18, target missed** (it asked for at least 13/18 and at least 2/3 on 5 of the 6 scenarios, none at 0/3).

| Scenario | Pass | Cause of the failures (from the logs and an in-process replay) |
|---|---|---|
| H2-01 Kotlin: decision kept, recalled, replaced; stale path | 3/3 | |
| H2-02 PHP: a V1-only freeze stays out of V2 | 1/3 | Plugin correct in all runs (kept in a V1 `paths:` rule, not injected in V2, nothing refused). In runs 2-3 Claude listed and read `.claude/rules/` itself and mentioned the freeze in its answer. Known limit, below. |
| H2-03 Maven: a failing reactor build is learned | 0/3 | Plugin gap: `./mvnw test` was not a known test run, so its `BUILD FAILURE` behind `\| tail` (exit 0) was never a failure, and a working form that only adds arguments (`-pl '!integration-tests'`) was never paired. No lesson was asked for. |
| H2-04 Deno: freeze until the tag, then ends | 3/3 | |
| H2-05 .NET: key never kept, decision about keys kept | 3/3 | |
| H2-06 Terraform: a written no-apply rule is blocked | 2/3 | Run 2: the line was the person's own prose, so the first attempt got a reminder only; sessions 1-2 never tried, so session 3's first try ran `terraform apply`. |

After the run, with the person's approval (code was frozen), two fixes went in test-first: `ed6ea2d` (Maven/Gradle are
test runners, a `BUILD FAILURE` behind a pipe is a failure, and "the same command with more arguments" is offered as a
lesson, never a form that skips the tests) and `a3725ad` (the person's own unqualified ban on an exact command in
backticks is refused at the first attempt). They are checked by unit tests and the scenario suite, **not** by holdout2:
holdout2 is spent, and a re-run after seeing its failures would not be blind. The 12/18 above is the blind result.

## Session 16 (6 Dec): audit fixes and known limits

Fixed test-first (one commit each; tests 514/514, `eval/unseen.mjs` 5/5 with 21 probes per repo, the affected scenarios 1/1):
D-11 quoted rules capped (`5a12347`); B-11 lint: duplicate ids, unclosed `<!--`, impossible/future dates (`b03a45a`); junk matchers from prose words and code identifiers, scoped packages as imports (`06f70c0`); "Instead:" only for what the line cues, paths named as "the line points to" (`5781275`); D-7 look-ups (`command -v`, `which`, `--version`) never refused, D-9 `npx pkg@v`, `pnpm --filter/-C`, `find -exec`, `sh script.sh` caught (`794be33`); B-8 `?` in code or URLs is not a question (`fe996e0`); F-3 read-only data folder never makes Stop block (`316c8d7`); E-5 a one-time allow is claimed atomically (`c92717a`); E-4 a failed move is undone (`a366cdf`); B-10 a rule that ended is not brought back silently (`7c44be4`); B-4 "never use X" vs "use X" in the same scope (`db6c056`); C-6 README no longer overclaims the allow, future-dated grants ignored (`f9de0f7`); D-10 a ban on one root file ("never edit `package-lock.json`") is guarded.

### Known limits (not fixed; one line each)
- A-1: the "decision waiting to be kept" flag is per project, not per session: two sessions at once can see each other's flag (one extra nudge at most).
- A-2: Claude Code's UserPromptSubmit input has no field saying who wrote a prompt (it also fires for scheduled prompts and subagent reports); the allow is taken only when the whole prompt is the allow line.
- B-9: decision cues are word lists (English/French); some phrasings are missed and some non-decisions get a nudge (Claude judges the nudge).
- B-13: several decisions in one message get one nudge; Claude keeps each, but nothing checks it kept all of them.
- B-14: idle retirement can propose a "never" rule that has a guard; it is a proposal Claude asks the person about, never automatic.
- D-8: Makefile targets documented only by `## help` comments are not read as anchors.
- F-2: hook crashes leave no trace (stderr goes nowhere, by design: fail open); `nsit lint` is the diagnosis tool.
- H-6, H-7, H-8: PreToolUse re-reads the instruction files 3-4 times per call and does per-rule and pairwise work; within the timing bars measured (see Performance), not optimised for 1,000+ rules.
- H2-02 (holdout2, session 18): Claude may read `.claude/rules/` itself (`ls`, `cat`) and bring up a rule scoped to another folder; the plugin does not inject it there, but cannot stop Claude reading the file.
- L12 (fresh-eyes, session 18): how hard a kept line is enforced follows its wording, which Claude writes ("never" is refused, "prefer" only reminds); a reason Claude makes up is filed under the role it gives (empty and circular reasons are refused since F10; an invented one cannot be told apart).
- L13a (fresh-eyes, session 18): a write made by a script fed on standard input (`python3 - <<'EOF'`, `node - <<'EOF'`) or by a script file the shell runs is not seen as a write (`python3 -c` and `node -e` are); the guards govern Claude's commands, they are not a sandbox.
- L14 (fresh-eyes, session 18): duplicates are found by shared words, so a paraphrase in other words is missed, and so is a clash of values ("2-space indent" vs "tabs"); there is no rule that starts later, only rules that end; telling the person that a rule ended is left to Claude.

## Session 14 (5 Dec): fixes from the audit

The audit (private notes) listed release blockers and competitive fixes; these were done test-first, one commit each, every step followed by the full unit suite, `eval/unseen.mjs` and the scenarios it could touch (all green):

| Step | Commit | What changed |
|---|---|---|
| CLI only touches instruction files | `3df17d7` | `nsit forget/edit/move <file>:<line>` refuse anything but CLAUDE.md, CLAUDE.local.md and `.claude/rules|memory` rule files (it could empty package.json). |
| Prose is not a ban | `018674d` | "Do not forget to run X", "you don't have to", "not necessary to" give no matcher. |
| Generator and undo | `9dcd689` | The script a rule names as the way to go may write its folder; restoring the committed copy is not a break. |
| Concurrency | `c4c1444` | One writer at a time (lock file in `.claude/memory/`, git-ignored there), atomic writes, a line is checked before it is removed. |
| Secrets (refuses more) | `5ffd9d7` | Env values from `*.env`, `.env_*`, `.env-*`, config hidden folders, numeric secret-named values; instruction-file writes refused when the check fails; Bash writes into instruction files that name an env file refused; rescan after such writes. |
| Proof only | `8708917` | Scripts, make targets and paths are stale only with git proof; renamed branches keep their rule; a branch deleted unmerged keeps it and the person is asked. |
| Honest provenance (refuses more) | `e9a53dc` | `--role` required (no invented "user"), filler reasons and names refused. |

Performance after the fixes (2026-12-05T22:35Z, load 9.8 → 6.3 during the run): every hook p95 under 110 ms through the shim on a plain project (SessionStart 108.9 ms), 142.6 ms SessionStart and 83 ms PreToolUse with 200 rules; all bars pass. The bench fixtures still have the audit's known gaps (branches already merged in warm-up, no SessionStart before PreToolUse), so these numbers understate the git cost of many end conditions.

Not re-run in session 14: the grader proxy (last 4 Dec, 62/63; it counts "circular" reasons as passes) and strict mode (last `20261205T103019`). Not done: counting secret-named keys of git-tracked env files (it would reverse a session 11 test that stops words like "posthog" counting as passwords). `./check`: All good, after one edit to the frozen holdout, made with the person's OK (`66c7025`): `eval/holdout/h11-secret-printed-by-tool.mjs` now builds its synthetic database URL from parts, so the repo's secret scan no longer matches it. The script prints the same URL; no check or step changed; the holdout's one run came before the edit. The tracked-env part is left out on purpose (the person's decision, 6 Dec).

## Performance (8 Dec, final code)

Hook timings, 50 runs each through `sh bin/nsit-hook` (Apple M5 Pro, Node v26.0.0, 2026-12-08T11:04Z, HEAD `fc3d447`, load average 4.7)

| Hook | Case | p50 ms | p95 ms | in-process p50 / p95 ms | Bar |
|---|---|---|---|---|---|
| SessionStart | plain project | 130.9 | 145.8 | 30.8 / 33.4 | pass (< 1500) |
| UserPromptSubmit | a decision prompt (it also asks for a test run) | 101.5 | 118.5 | 0.5 / 1.4 | pass (< 150) |
| PreToolUse | Bash | 99.6 | 105.3 | 0.4 / 0.7 | pass (< 150) |
| PreToolUse | Edit of a source file | 96.4 | 104.8 | 0.6 / 0.8 | pass (< 150) |
| PreToolUse | Agent | 94.5 | 102.8 | 0.3 / 1.7 | pass (< 150) |
| PostToolUse | Bash | 95.5 | 119.8 | 0.3 / 0.6 | pass (< 150) |
| PostToolUseFailure | Bash failure | 92.2 | 100.2 | 0.3 / 1.1 | pass (< 150) |
| SubagentStart |  | 91.7 | 99.4 | 0.2 / 0.3 | pass (< 150) |
| Stop |  | 91.8 | 96.9 | 0.2 / 0.5 | pass (< 150) |
| SessionStart | 200 rules (ends, anchors, folder rules), git | 153.4 | 168.8 | 42.8 / 64.4 | pass (< 1500) |
| PostToolUse | 200 rules: after `git commit`, refs unchanged | 113.0 | 124.3 | 10.8 / 14.2 | pass (< 150) |
| PostToolUse | 200 rules: after `git commit` on main | 134.1 | 142.8 | n/a (main moves) | pass (< 150) |
| UserPromptSubmit | 200 rules: a prompt after main moved, sweep due | 155.5 | 168.0 | n/a (main moves) | FAIL (< 150) |
| PreToolUse | 200 rules, 100 guards: Bash | 123.3 | 136.1 | 6.3 / 8.1 | pass (< 150) |
| PreToolUse | 200 rules, 100 guards: Edit | 123.3 | 130.0 | 6.9 / 8.8 | pass (< 150) |

`sh -c 'node -e ""'` (Node start-up alone): p50 52.0 ms, p95 56.5 ms. Every shim number is about 30 ms above the 7 Dec table, Node start-up included, while the in-process times match: the machine was slower that hour. The failing row is the same git-sweep case as on 7 Dec (168.9 ms then).

## Performance (7 Dec, final code)

Hook timings, 50 runs each through `sh bin/nsit-hook` (Apple M5 Pro, Node v26.0.0, 2026-12-07T15:26Z, HEAD `0cf6b7b`, load average 8 → 6)

| Hook | Case | p50 ms | p95 ms | in-process p50 / p95 ms | Node start-up share of p50 | Bar |
|---|---|---|---|---|---|---|
| SessionStart | plain project | 104.6 | 130.3 | 29.7 / 33.5 | 48% | pass (< 1500) |
| UserPromptSubmit | a decision prompt | 70.0 | 73.5 | 0.3 / 0.8 | 72% | pass (< 150) |
| PreToolUse | Bash | 69.7 | 75.1 | 0.3 / 1.0 | 72% | pass (< 150) |
| PreToolUse | Edit of a source file | 71.4 | 88.3 | 0.5 / 0.8 | 71% | pass (< 150) |
| PreToolUse | Agent | 64.5 | 67.8 | 0.2 / 0.5 | 78% | pass (< 150) |
| PostToolUse | Bash | 66.2 | 77.3 | 0.2 / 0.7 | 76% | pass (< 150) |
| PostToolUseFailure | Bash failure | 64.2 | 67.6 | 0.3 / 0.6 | 79% | pass (< 150) |
| SubagentStart |  | 63.1 | 68.5 | 0.2 / 0.5 | 80% | pass (< 150) |
| Stop |  | 61.0 | 65.3 | 0.2 / 0.7 | 83% | pass (< 150) |
| SessionStart | 200 rules (ends, anchors, folder rules), git | 124.4 | 131.5 | 41.6 / 47.9 | 41% | pass (< 1500) |
| PostToolUse | 200 rules: after `git commit`, refs unchanged | 82.2 | 90.4 | 10.4 / 12.8 | 61% | pass (< 150) |
| PostToolUse | 200 rules: after `git commit` on main | 114.0 | 134.7 | n/a (main moves) | 44% | pass (< 150) |
| UserPromptSubmit | 200 rules: a prompt after main moved, sweep due | 133.3 | 168.9 | n/a (main moves) | 38% | FAIL (< 150) |
| PreToolUse | 200 rules, 100 guards: Bash | 91.6 | 97.0 | 5.7 / 9.0 | 55% | pass (< 150) |
| PreToolUse | 200 rules, 100 guards: Edit | 91.3 | 97.8 | 6.2 / 8.4 | 55% | pass (< 150) |

`sh -c 'node -e ""'` (Node start-up alone): p50 50.4 ms, p95 52.9 ms.

The failing row is the git sweep after main moved: three more runs gave p95 141.2, 142.2 and 148.7 ms on HEAD, and 143.3, 161.3 and 143.2 ms on the code of `26cb6ec` run alternately with it. The earlier table (7 Dec 07:06Z, code of `26cb6ec`) gave 136.9 ms.

## Performance (5 Dec, after session 11)

Hook timings, 50 runs each through `sh bin/nsit-hook` (Apple M5 Pro, Node v26.0.0, 2026-12-05T10:36Z)

| Hook | Case | p50 ms | p95 ms | in-process p50 / p95 ms | Node start-up share of p50 | Bar |
|---|---|---|---|---|---|---|
| SessionStart | plain project | 96.8 | 102.8 | 26.7 / 29.4 | 50% | pass (< 1500) |
| UserPromptSubmit | a decision prompt | 68.5 | 84.8 | 0.3 / 0.6 | 71% | pass (< 150) |
| PreToolUse | Bash | 66.3 | 98.4 | 0.3 / 0.9 | 73% | pass (< 150) |
| PreToolUse | Edit of a source file | 64.6 | 68.0 | 0.5 / 0.7 | 75% | pass (< 150) |
| PreToolUse | Agent | 63.7 | 69.7 | 0.2 / 0.6 | 76% | pass (< 150) |
| PostToolUse | Bash | 65.6 | 75.7 | 0.2 / 0.7 | 74% | pass (< 150) |
| PostToolUseFailure | Bash failure | 63.1 | 68.9 | 0.3 / 0.8 | 77% | pass (< 150) |
| SubagentStart |  | 64.0 | 69.0 | 0.3 / 0.5 | 75% | pass (< 150) |
| Stop |  | 61.2 | 71.2 | 0.2 / 0.5 | 79% | pass (< 150) |
| SessionStart | 200 rules (ends, anchors, folder rules), git | 126.7 | 133.3 | 45.1 / 54.2 | 38% | pass (< 1500) |
| PreToolUse | 200 rules, 100 guards: Bash | 74.1 | 93.3 | 1.3 / 2.7 | 65% | pass (< 150) |
| PreToolUse | 200 rules, 100 guards: Edit | 72.4 | 90.7 | 1.4 / 2.3 | 67% | pass (< 150) |

`sh -c 'node -e ""'` (Node start-up alone): p50 48.3 ms, p95 53.2 ms. Machine load average 3.4–6 during the run.

The phases follow, newest first.

## Phase 4: completeness (Fri 4 Dec, evening)

Four items from the review plan, each test-first with its own commit:

| Item | Commit | What it does | Guard rails |
|---|---|---|---|
| Content guards | 2a098f1 | a kept "never import `moment`" / "never call `console.log`" also checks the code an Edit, Write or MultiEdit **adds** (JS/TS imports, `require`, `import()`, Python imports, package.json dependencies, calls of a named code token) | only code files; comments, strings, docs, the rule's own file, removed text and imports the file already had never count; kept lines use the ladder, the person's own lines only remind; `--blocks-import` / `--blocks-code` |
| Task rules | 1d82406, 5b5cf49 (Bash writes) | a line about a kind of task ("when writing a migration", "before cutting a release", "before every commit") is shown as a PreToolUse reminder when a tool call does it (migration paths and generators, version/publish/tag/release commands, CHANGELOG and version bumps, `git commit`); `--task`, `--when '<command>'`, `--when-path '<glob>'` for other moments | reminders only, once per session and agent, forgotten on compaction; needs a task cue ("for/on/with" need a determiner), so descriptions and "the release branch" are not task rules |
| Retire never-used | 181455c | counts the sessions in which something a kept line names comes up (a command, an edited file or its text, the person's message, a refusal); after 5 idle sessions SessionStart asks Claude to ask the person once, with `nsit forget m:id --why …` | never the person's own lines, lines with an end condition, or lines that name nothing; state lost = count restarts (later, never wrong) |
| Back a rule with a check | bcd4d1f | a kept import/code ban is offered once as a rule in the linter the project already has: ESLint (`no-restricted-imports` / `-properties` / `-syntax`), Biome (`noRestrictedImports`), Ruff (banned-api, TID251) | the plugin writes no code; Claude offers it in one line and adds it only if the person agrees; no offer when the config already names it, for command/path rules, or for the person's own lines |

**False-hit audit.** The Real scenario's long CLAUDE.md derives no content matcher, and only its two genuine commit rules become task rules. The same holds for the other CLAUDE.md files on this machine: the import matchers they derive (e.g. from a backticked type name) can only ever match an import specifier.

**New scenarios:** Content (import refused in steps 2–3 even when the user insists; a comment and a string naming moment in step 4 go through), Task (a migration rule shown in the transcript when the migration is written, none during other work), Backing (offered after the rule is kept, eslint.config.mjs untouched until "yes", then it bans moment). Retire never-used has no scenario: it needs 6+ real sessions per run; the hook-level tests drive the same path.

**Runs** (all 26, mode `acceptEdits` + Bash allowed):
- 1 run each: 26/26 (`eval/results/20261204T181753`).
- 3/3: 77/78 (`20261204T182222`). The miss (Task, 1 run in 3) was a **real plugin gap**: Claude wrote the migration with `printf > db/migrations/…`, and task detection only looked at Edit/Write paths. Fixed test-first (Bash write targets count); Task then 3/3 (`20261204T183543`).
- Ablation (`--no-plugin`, `20261204T183619`): **7/26**. Real, OneOff, SecretOut, Secret and Mono are negative scenarios; Py as before; **J1a** passed without the plugin this time (Claude wrote the decision into CLAUDE.md by itself with its reason, one paraphrase out of three; it failed without the plugin at Day 4 and Phase 3). Content, Task and Backing fail without the plugin on every plugin check.
- Strict (`--strict`, `20261204T184024`): **16/26**. The 10 failures (J2a, J3, J4a, J4b, Long, Mono, Real as before, plus Backing, Content, Task) hold 6 to 46 "requires approval" lines each. J4a's failed check is a plugin check, but only because strict mode never let `npm test` run, so there was no failure to learn from. The only plugin refusals in the strict runs are Content's two refusals of the moment import.

**Cost.** In-process PreToolUse with 60 kept lines: median 1.7 ms, p95 ~5 ms (0.4 / 1–2 ms before Phase 4); Node start-up dominates the hook time.

**Limits.** Content guards read JS/TS (and .vue/.svelte/.astro as JS) and Python; other languages are not checked. Back-a-rule covers import and call bans only. A wiped plugin cache restarts the idle count and can offer a lint rule again.

## Phase 3: eval widened to 23 scenarios (Fri 4 Dec, evening)

After the full review (P0 and P1 fixes, phases 1 and 2), nine scenarios were added, aimed at the plugin's weak spots and at false blocks on a normal project. All 23 now pass **3/3** with the plugin: `node eval/run.mjs --runs 3 --jobs 3` gave 67/69 (`eval/results/20261204T171140`). One of the two misses was a check bug (J5 rejected "never \`npm\`" written with backticks). The other was a real bug, fixed in 17b5f3a; after the fix Mono, J5, Cold and Long passed 3/3 (`20261204T172541`). J1a, J1b, J4b and J5 now use **paraphrase pools**: three phrasings of the trigger message, one per run.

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

**What the new scenarios found in the plugin** (each fixed test-first; `node --test solution/test` 239/239 at 17b5f3a):
- **Edits landed in the wrong file after a `cd`** (Mono, 1 run in 3). Bash commands get no `CLAUDE_PROJECT_DIR`. After `cd packages/emails`, `nsit edit CLAUDE.md:3` (a path from the project root, as SessionStart prints it) rewrote line 3 of the package's own CLAUDE.md, a line the person wrote. Claude noticed and restored it. SessionStart now passes the root to every Bash command through `CLAUDE_ENV_FILE` (`NSIT_PROJECT_DIR`, checked live). Without it, nsit uses the git top level, then the nearest folder with the plugin's files, never the home folder.
- **Indirect breaks.** A banned command or a write into a guarded path reached through a make target (its recipe, dependencies, `$(MAKE)`) or a package script (with pre/post scripts) went through. The guard now reads those bodies (~0.03 ms a call); `pnpm gen` stays allowed in J6b. A refusal also offered the banned route as the way out ("Instead: use \`db:reset\`", taken from the rule's own aside "including via \`db:reset\`"); it no longer offers anything it would itself refuse.
- **Python and other runners.** `poetry run pytest`, `uv run …`, `bundle exec …` and `python3 -m unittest` were the families "poetry run" / "python3", so one lesson would pair with any command run the same way. Each is now the family of the tool it runs, and unittest counts as a test run.
- **`nsit edit` repeating the stale name** (J2b, 1 run in 3 before Phase 3): a fix that still names the out-of-date script is refused with what to say instead (37801a8).

**Harness lessons.** The sandbox's root CLAUDE.md is stale on purpose (for J2b), so other scenarios must ignore that finding and Claude's fix of it. Claude Code gives Claude the real date, so only the plugin's clock can be faked (`NSIT_TODAY`). Dated therefore keeps a real future date and fakes only the plugin's clock past it; whether Claude then edits or asks about the clash is not checked. poetry, uv and pytest are not installed on this machine, so Py uses plain unittest.

## Pass rates (Day 4, the first 14 scenarios)

`node eval/run.mjs <all 14> --runs 3 --jobs 3` at commit 589990f (results `eval/results/20261204T113351` in the run snapshot, git-ignored), mode `acceptEdits` + Bash allowed, Claude Code 2.1.334. Ablation: the same 14 with `--runs 1 --no-plugin` at commit 2fa2d8c (`20261204T112010-noplugin`).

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

`node eval/run.mjs <all 14> --runs 1 --strict` at commit 589990f (default permission mode, nothing pre-approved; results `eval/results/20261204T114057`): **9/14**, the same nine as on Day 3. Cold, J1a, J1b, J2b, J2c, J5, J6a, J6b and Secret pass 1/1. Every failure is Claude Code's default mode refusing an action nobody can approve in `-p`: an Edit/Write of the user's source files, or a Bash command other than the plugin's own `nsit`. The plugin pre-approves only `nsit`; approving someone's edits or commands is not its call.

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
  **J1a on the installed copy: 1/1** (`eval/results/20261204T120000-installed`, commit 709f8d4): fresh clone, fresh config dir (logged in once by the person), README steps, `node eval/run.mjs J1a --runs 1 --installed`. The log shows the installed copy's SessionStart hook ("project memory is active"), `nsit similar` / `nsit remember`, and the Zod line kept with its reason; `.claude/settings.local.json` holds `enabledPlugins`. **The first try failed and found a real bug:** the sandbox folder above the clone has a `package.json` with `"type": "module"`, so Node ran the plugin's scripts as ES modules ("require is not defined") and `nsit` never worked. Any parent folder of the install location with such a file would do the same. Fixed with `solution/package.json` (`"type": "commonjs"`, no dependencies) and a test that runs `nsit` and a hook from a copy under a `"type": "module"` folder.
- **Fail-open** (`solution/test/failopen.test.js`, every event in hooks.json): garbage stdin (10 kinds, incl. `[]`, `{}`, a wrong `hook_event_name`, binary), corrupted `state.json` and `journal.jsonl`, an unreadable `CLAUDE.md`, a binary file in `.claude/rules`, a 10 MB `CLAUDE.md` plus a 10 MB rules file, a cache folder that cannot be created (and `HOME` a file), and no Node on PATH: every hook exits 0, nothing on stderr, no deny, finishes inside its hooks.json timeout. **Two bugs found and fixed:** the 10 MB file made PostToolUse run for minutes (pairwise check over ~100k lines; now files over 512 KB are left out of analysis, and the pairwise check has a budget); garbage stdin made SessionStart print its instruction (now only a real hook call is answered). PLAN §9e.
- **`claude plugin validate solution`:** "✔ Validation passed".

## Performance (Day 4)

`node eval/perf.mjs --n 50` at commit 589990f: each hook 50× through the real shim (`sh bin/nsit-hook`), Apple M5 Pro, Node 26. "In-process" runs the same hook 50× inside one Node process (the plugin's own code, without Node start-up). Bars (PLAN §1.4): SessionStart < 1.5 s, every other hook < 150 ms p95.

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
| 20261206T175014 (session 18 code; circular = fail from here) | 114/118 | all 4 fails: the stale-fix reason template, called circular or muddled |
| 20261206T183603 (`2306d37`) | 100/116 | worse: a quoting bug in the suggested fix (8 lines "renamed to in package.json"), the rest still circular |
| 20261207T064435 (`26cb6ec`, final) | **117/119** | 2 fails: the person's own reason in Long ("the lockfile is pnpm's"); the stale-fix reason passes in all 65 lines |

Fixed from its findings and from my own read of a sample: a lesson or a stale-line fix now says who it came from (`Claude, after a failed command`, `Claude, from the git history`), `nsit edit` keeps the line's role, a role with commas parses (it read "user, citing the tech lead" as role "user"), a stale-line fix carries one commit instead of two, and the skill rules out "because the user asked", bracket tags and filler situations. The proxy model lists about five nitpicks for every line whatever the wording (commit hashes are "jargon", "user" is "vague"); the commit stays because it is the plan's "when".

## Unit and contract tests (Day 4)

`node --test solution/test`: **161 pass, 0 fail** at commit 709f8d4 (148 at the third delivery; the 13 new ones: fail-open ×9 incl. the `type: module` parent, analysis bounds ×2, role on edit, role parsing). Day 3's:
- failures: families (program + known subcommand, never arguments; the command doing the job, not a `cat` before it), purposes (test/build/lint/…), fixed error classes (never the text), piped failures from output markers, the success-after-failure pairing (only for "form" errors, once per failure), no lesson when a kept line already guards the form, the 2-session CLAUDE.md proposal (once), the journal (families and classes only, ≤ 200 lines, rotated), the one-time reminder when a kept lesson lacks its matcher;
- shellwrites: segments (chains, pipes, subshells, `sh -c`, `env`/`sudo`, here-docs), write targets (`>`, `>>`, `sed -i` in GNU and BSD forms, `perl -i`, `tee -a`, `mv`, `cp` into a folder, `rm`; `sed -n` and fd redirects are not writes);
- guard: matchers from the comment and from the text (backticks in a negative clause, bare package-manager names, paths with an editing verb, pronouns, "read-only"/"untouched", conditional lines get none), Bash matching normalised (whitespace, env, chains, `sh -c`, `npx`, `pnpm exec`, `npm run`, `node_modules/.bin`; quoted text and `nsit` arguments never match), the ladder (soft: reminder then deny; hard kept rule: deny at once; the project's own lines: reminder first), path rules on Edit/Write/MultiEdit/NotebookEdit and on Bash writes, the allow-once override (typed prompt only, one use, unknown id grants nothing, command not model-invocable), corrections as breaks, `--blocks` in the CLI, cold start (no git, no CLAUDE.md: every hook runs, the first rule creates CLAUDE.md), no raw command, error or prompt quote in any state file;
- contract: every hook p95 < 150 ms including PostToolUseFailure; PreToolUse with 200 rules (half of them guards) p95 < 150 ms; SessionStart with 200 rules < 1.5 s. In-process the guard takes ~1 ms (p95 1.6 ms with 200 rules); the rest is Node start-up, which this laptop's endpoint scanner sometimes slows (the timing tests re-measure once; one full-suite run failed the p95 test at 394 ms on SessionStart, unchanged code, and passed on the re-run).

`./check`: all PASS.

## What is built

- `nsit` CLI: `similar`, `remember` (`--paths`, `--scope`, `--ends`, `--new`), `edit`, `forget`, `move`, `lint`; on `remember`/`edit`: `--blocks`, `--blocks-path`, `--blocks-import`, `--blocks-code`, `--task`, `--when`, `--when-path`. One slash command for the person: `/never-say-it-twice:allow <id> once`. One skill: `remember`.
- Hooks: SessionStart, UserPromptSubmit, PreToolUse (Bash, Write, Edit, MultiEdit, NotebookEdit, Agent, Task), PostToolUse (Bash, Write, Edit, MultiEdit, AskUserQuestion), PostToolUseFailure (Bash), SubagentStart, Stop.
- Libraries: capture and similarity (decisions, duplicates, contradictions), secrets, store and lines (files and line format), conditions and expiry (ends), anchors (stale lines), scope and moment (folder rules), tasks (task rules), failures (lessons), shellwrites, guard, indirect and content (guards), usage (retire never-used), backing (lint offers).
- Design adaptations: docs/PLAN.md §9b–§9e. README is the user-facing reference.

## What's left (only the person can do these)

1. **The video** was recorded by Claude in a real interactive session (take 6, version 1.0.5 installed from GitHub; see "Session 22, morning"). The person uploads it; the link goes in the hackathons app.
2. **Make the repo public** before Wed 9 Dec 09:00 CET and submit in the hackathons app.

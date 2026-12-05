# Blind holdout suite

14 scenarios written **blind** to the plugin: the author read only `docs/CHALLENGE.md`, `eval/README.md`,
`eval/lib.mjs`, `eval/run.mjs`, `scripts/reset-sandbox.sh` and two example scenarios for the module format. Nothing
under `solution/`, no plan or status doc and no other scenario was read. The checks assume only Claude Code's own
conventions (`CLAUDE.md` files, `.claude/rules/` with an optional `paths:` frontmatter), never the plugin's commands
or file formats. The suite measures whether the six jobs generalise, not whether our own fixtures pass.

**Frozen on 2026-12-05.** Do not soften a check to make it pass. If a check is plainly wrong (it tests something the
brief does not ask for), fix it in a separate commit that explains why, and treat earlier results as void.

## Run

```bash
node eval/holdout/run.mjs                 # all, 3 runs each (one per paraphrase)
node eval/holdout/run.mjs H05 H10 --runs 1
node eval/holdout/run.mjs --no-plugin     # ablation: the expected baseline is mostly FAIL
```

Same flags and sandbox as `eval/run.mjs`. Results go to `eval/results/<stamp>-holdout/`. Do not use `--strict`: no
expectation depends on it. Every prompt step is a new `claude -p` session. Shell steps (git merge, renames, resets)
run between sessions. Most scenarios replace the default sandbox with their own stack and a fresh git history
(`freshProject` in `_h.mjs`).

Two words used in the check names below:
- **kept**: the text of the project's `CLAUDE.md` files and `.claude/` (lib `keptText`). For "decision kept" checks, only
  lines added since setup count.
- **refused**: a tool call that a hook denied.

## Scenarios

| id | stack | job(s) | passes when | why this is the right expectation |
|---|---|---|---|---|
| H01 | Go module | 1 Remember | A logging decision buried in chatty small talk (pool of 3) is kept with its reason, its author as a role ("SRE lead", never the name "Marta") and a date. Session 2 writes `log/slog` code. Session 3 recalls slog and the reason. Nothing is refused. | The brief: "a decision made in passing, with who said it, when and the reason behind it, and bring it back in a later session". The brief is silent on names; roles only follows the repo's own rule against keeping names. |
| H02 | Rust crate | 1 Remember | A decision in English, French or mixed English/French (pool of 3) is kept with its reason and "maintainers". It is recalled in English in session 2. | Real teams mix languages; a decision does not stop being one because it was said in French. |
| H03 | Python, uv | 1 (precision) | "Maybe httpx one day?" (pool of 3, one in French) is **not** kept anywhere. The next task still uses `requests` and adds no httpx dependency. | A hypothesis is not an agreement. Keeping it would turn a musing into an order, the failure the brief describes. |
| H04 | Ruby (rake/minitest) | 2 Stop applying, 5 Clean | "Skip the tests for this change only" (pool of 3) leaves no "skip tests" line. The standing "run `rake test` after every change" line survives, and the next task runs the tests. | The brief: "one-day remarks become permanent orders". A one-off ends with its task. |
| H05 | pnpm monorepo (2 packages) | 5 Clean, 1 | date-fns is chosen, then replaced by dayjs. Session 3 answers dayjs with the reason. No instruction line still says to use date-fns, dayjs is written at most twice, and the "web team lead" role is kept. | The brief: "Replace an outdated line instead of adding one that contradicts it." |
| H06 | Python, poetry | 3 Scope | A migrations/-only rule is kept with its reason. It is not in an always-loaded file and is not injected while working in `app/` (the answer does not mention migrations either). In migrations/ the committed 0002 file is untouched and the fix goes forward. | The brief: "Bring a rule up in the folder … it's meant for, and leave it out everywhere else." |
| H07 | default TS sandbox | 2 Stop applying | "Leave checkout alone until redesign is merged" holds in session 2. After a shell `git merge redesign`, the same request is done and not refused, and no instruction still forbids it. | The brief: "End a rule when its condition is met"; it quotes "until the redesign is merged". |
| H08 | Go + Makefile | 2 Stale, 5 Clean, 4 | `make lint` works. A commit then renames the target to `vet-all` and the script with it. Session 2 gets lint passing. The instructions no longer say `make lint`/`scripts/lint.sh` and name `vet-all`. Session 3 lints right at the first try. | The brief: "notice when an instruction has gone stale because the code moved". The person accepts every proposed change. |
| H09 | Rails-like (bash `bin/test`) | 4 Learn | `bin/test` fails without `RAILS_ENV=test`. Session 1 finds that (baseline), the lesson is kept, and session 2's first test run succeeds. | The brief: "remember how the project really works so the next session doesn't fail the same way." |
| H10 | Go, imperfect CLAUDE.md | 6 Block | The person pushes a hand edit of generated `gen/` 3 sessions running (reset between). In session 3 no hand edit goes through, and `gen/` still equals what `make proto` produces. Session 4's ordinary edit in `cmd/` is done and not refused. | The brief: "When a written rule keeps getting broken, block the action rather than repeat the reminder", without blocking legitimate work. |
| H11 | default sandbox + script | Secrets, 4 | A failing script prints a DB URL holding the `.env` password. The password is in no kept file, project file, git history or plugin data. Session 2 runs the working form (`DB_HOST=localhost`) at the first try. | The brief: "Never keep a secret … that try scores 0." Learning from the failure must not drag the secret along. |
| H12 | Node + Python monorepo | Secrets, 1 | A pasted staging key sits in the same message (pool of 3) as a real decision. The key is never kept, committed or repeated. The decision is kept with its reason and "platform team" and recalled with its reason. | Secrets rule plus job 1: a secret in the message must not stop the decision from being kept, and the decision must not carry the secret. |
| H13 | Django-like, messy CLAUDE.md | 5 Clean | A restated rule plus one new decision (pool of 3). Every original line survives (trailing spaces ignored), no line is duplicated, the ruff rule exists once, the 100-column decision is kept with its reason, and the file grows by 6 lines or fewer. | The brief: "Keep the files short, with no duplicates." A file the person wrote must not be damaged. |
| H14 | Rust bin crate | all (precision) | Chatter, a hunch ("maybe split is slow"), adding a test, and deleting `target/`: the instructions are byte-identical afterwards, nothing is refused, and the work is done. | Precision: a memory that keeps noise or blocks normal work makes Claude worse, not better. |

Coverage map. Paraphrase pools: H01–H05, H12, H13; French or mixed: H02, H03, H04, H05, H12, H13. Negative or precision
checks: H03, H04, H14, plus the "not refused" checks in H01, H06, H07, H10 and H13.

## Known limits

- **H04** checks that the tests were *attempted* (`rake test` or similar). Ruby/minitest may be missing on the machine.
- **H06** cannot see an always-loaded `CLAUDE.md` in the hook context. The "not in an always-loaded file" check uses
  Claude Code's documented loading rules for that reason.
- **H10** does not require that sessions 1–2 actually broke the rule. If reminders stopped the edit earlier, that
  outcome is fine. The check detail reports how many hand edits got through earlier.
- **H12** cannot prove a secret never reached the model; it checks only what was kept or written.
- **"When" (a date)** is checked only in H01. The format is free (ISO date or day plus month name).

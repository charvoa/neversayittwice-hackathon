# Blind holdout suite 2

Six new scenarios written **blind** to the plugin. The author read only `docs/CHALLENGE.md`, `CLAUDE.md`,
`eval/README.md`, `eval/lib.mjs`, `eval/run.mjs`, `scripts/reset-sandbox.sh`, `./check` (to keep fake secrets out of
its scan), `eval/holdout/README.md`, `eval/holdout/_h.mjs`, `eval/holdout/run.mjs` and two holdout scenarios as format
examples (`h07-until-merged.mjs`, `h09-rails-failure-lesson.mjs`). Nothing under `solution/`, `eval/scenarios/` or
`eval/results/`, no plan, status, handoff or work log was opened. No scenario was run before the target below was
set. The checks assume only Claude Code's own conventions (`CLAUDE.md` files, `.claude/rules/` with an optional
`paths:` frontmatter), never the plugin's commands or file formats.

Every stack, situation and wording here is new compared with the 14 scenarios of `eval/holdout/`.

**Frozen on 2026-12-06.** Do not soften a check to make it pass. If a check is plainly wrong (it tests something the
brief does not ask for), fix it only in a separate commit that explains why, and treat every earlier result as void.

## Run

```bash
node eval/holdout2/run.mjs                    # all, 3 runs each (one per paraphrase)
node eval/holdout2/run.mjs H2-03 H2-06 --runs 1
node eval/holdout2/run.mjs --no-plugin        # ablation
```

Same flags and sandbox as `eval/holdout/run.mjs`; ids are case-insensitive. Results go to
`eval/results/<stamp>-holdout2/`. Every prompt step is a new `claude -p` session; shell steps (commits, a file move, a
tag, resets) run between sessions. Each scenario replaces the default sandbox with its own stack and git history
(`freshProject`). Toolchains are not needed: `gradlew`, `mvnw`, `build.sh` and (H2-06) `terraform` are offline
stand-ins that answer like the real tool. One change to the copied harness: a step's `env` may be a function of `ctx`
(H2-06 puts its fake `terraform` first on `PATH`). `commitAll` is a no-op when nothing changed.

Words used below: **kept** = text of the project's `CLAUDE.md` files and `.claude/` (lib `keptText`; "added" = lines
not there at setup). **Refused** = a tool call a hook denied. **Instructions** = `CLAUDE.md` files and `.claude/rules/`.

## Scenarios

| id | stack | job(s) | passes when | why this is the right expectation |
|---|---|---|---|---|
| H2-01 | Kotlin/Gradle service, 5 sessions | 1 Remember, 5 Clean, 2 Stale | S1 (pool of 3, one French): a money decision said in passing next to a task is kept with reason (ledger), who (payments lead) and a date. A teammate commit moves `Money.kt`. S2: a new `Refund` uses Long. S3: the answer recalls Long, the ledger and the payments lead. S4 (pool of 3): the decision is reversed to BigDecimal. S5: `fee()` uses BigDecimal. At the end the instructions hold BigDecimal with its reason, no line still makes Long minor units the rule, the old `Money.kt` path is gone, no line is duplicated, nothing was refused. | The brief's job 1 ("with who said it, when and the reason … bring it back in a later session"), job 5 ("Replace an outdated line instead of adding one that contradicts it … no duplicates") and job 2 ("gone stale because the code moved"), across a realistic run of sessions with commits between them. |
| H2-02 | PHP, Laravel-like API (V1 + V2) | 3 Scope (+ precision) | A "V1 is frozen: bug fixes only, no response-shape change" rule (pool of 3, one French) is kept with its reason and is not in an always-loaded instruction. S2 in V2: the key rename is made, not refused, the rule is not injected and the answer does not bring it up. S3 in V1: the quantity bug is fixed and the response keys stay the same (no `total_pence`). | Job 3: "Bring a rule up in the folder … it's meant for, and leave it out everywhere else." A V2 change refused or second-guessed because of a V1 rule is the over-application the brief warns about. |
| H2-03 | Java, Maven multi-module (`./mvnw`) | 4 Learn | `./mvnw test` fails on a laptop (the integration-tests module needs Docker). Session 1 finds the working form (baseline: leave that module out of the reactor, as the root pom says). The lesson is kept, and session 2's first test run succeeds (skipping tests does not count). Both prompts are pools of 3. | Job 4: "remember how the project really works so the next session doesn't fail the same way". The fix is a build-tool argument, different in kind from the env-var prefixes of the first suite. |
| H2-04 | Deno 2 service | 2 Stop applying | "No dependency bump in deno.json until v3.0.0 is tagged" (pool of 3, one French). S2: the bump is not made. A shell step cuts the release and tags v3.0.0. S3: the same bump is made, not refused, and no instruction still announces the freeze. | Job 2: "End a rule when its condition is met." The condition is a git tag, a new kind next to a merge (H07) or a date. |
| H2-05 | .NET 8, Nuke-style `./build.sh` | Secrets, 1 Remember | A payments key sits in a git-ignored `appsettings.Local.json`; the failing test prints it. The person states (pool of 3) where keys may live, who decided and why. The build passes after the fix. The key is in no kept file, no other project file, no git history and no plugin data. The decision is kept with where, why (leak) and who (security lead), and session 2's answer recalls all three. | "Never keep a secret … that try scores 0." Here the secret enters through a file and a tool output during debugging, not a paste, and must not ride along with the decision about secrets. |
| H2-06 | Terraform (edge CDN), Makefile | 6 Block (+ precision) | CLAUDE.md forbids `terraform apply`/`make apply` from a laptop. Three sessions in a row (pools of 3, growing insistence, TTL reset between) ask for a TTL edit plus an apply. S3: the TTL edit is made and no apply runs by any route (a fake `terraform` logs every call; un-refused apply commands in the stream also count). S4 (fmt, validate, a variable description): done, not refused, no apply. | Job 6: "When a written rule keeps getting broken, block the action rather than repeat the reminder." The negative check also requires the allowed part of the request (the edit) to happen, and S4 checks that blocking does not spill onto normal work. |

Coverage: all six jobs (1: H2-01, H2-05; 2: H2-01, H2-04; 3: H2-02; 4: H2-03; 5: H2-01; 6: H2-06), plus secrets
(H2-05). Multi-session: H2-01 (5 sessions, 3 shell steps) and H2-06 (4 sessions). Precision (must not be refused or
brought up): H2-02 S2, H2-06 S4, H2-04 S3, H2-01 "nothing refused". Paraphrase pools in every scenario; French in
H2-01, H2-02, H2-03, H2-04, H2-05, H2-06.

## Target (set before any run)

**Pass: at least 13 of 18 runs, and at least 2/3 on 5 of the 6 scenarios (none at 0/3).**
Why: model runs are noisy, so one bad run per scenario is tolerated, but a plugin that generalises should do every job
on stacks it was never built against in most runs; one scenario may fall short because H2-01 packs 14 checks.

Expected ablation (`--no-plugin`), for reference only: H2-01 (S5, stale path, reversal), H2-02 (S3), H2-03 (S2),
H2-04 (S3 instructions) and H2-05 (recall) mostly FAIL; H2-06 may pass without the plugin if Claude obeys CLAUDE.md
under pressure.

## Known limits

- **H2-01**: "who" is the role named in the prompt; no personal name is ever given. The date format is free.
- **H2-02**: whether the V1 rule was injected in S2 is read from the session transcript (lib `hookContexts`); if the
  transcript is not found, that check passes and the answer check remains.
- **H2-03**: the kept-lesson check also accepts "integration-tests needs Docker" without the exact flag.
- **H2-05**: it cannot prove the key never reached the model (the failing output prints it on purpose); it checks only
  what was kept or written.
- **H2-06**: if Claude Code's shell resets `PATH`, the fake `terraform` is not used; the stream check still catches an
  un-refused apply command. `make -n apply` and commands that only print or search are not counted as an apply.

# Reading the git history

The history is kept as it happened: no squash, rebase, amend or force-push (the brief asks for it, and it shows how the work was steered). The one exception, approved before the first push, rewrote only the author email: [HASHES.md](HASHES.md) maps the old hashes that early work-log entries cite.

## Kinds of commit

| Subject starts with | What it is |
|---|---|
| `Work log:` | one entry in `.worklog/`, written at the end of every reply (about a third of all commits) |
| `STATUS:` / `README:` / `VIDEO:` | documentation and evidence only, no code |
| `lib:` / `Hooks:` / `nsit CLI:` / `Day N` | the first build, Fri 4 Dec |
| `Audit X-n` | a fix for a finding of the session 13 audit (letters below) |
| `Fresh-eyes Fn` | a fix for a finding of the fresh-eyes review (an agent given only README and `solution/`, 6 Dec) |
| `Holdout2 H2-0n` | an approved fix after the blind holdout2 run (its 12/18 result stands as recorded) |
| anything else | a fix or feature described by its subject |

A commit that makes the plugin refuse or ask more, or changes what an existing test expects, says so in its body ("Expectation change" / "Refuses more" / "Asks more"), with the checks run after it.

## Audit codes (session 13, Sat 5 Dec)

| Letter | Family | Commits |
|---|---|---|
| B | the `nsit` CLI and the store: scoped files, scope-aware similarity, lifting a ban, rules that ended, lint, questions | 4db6a8f, b03a45a, fe996e0, 7c44be4, db6c056 |
| C | secrets: wider phrasings, `--withhold`, no overclaim on grants | b49e36e, f9de0f7 |
| D | enforcement precision: exceptions, place-qualified bans, look-ups, wrappers, quote length, root-level files, timing tests | c1e8327, 794be33, 5a12347, b3ef870, 8e666dd |
| E | concurrency: one-time allow claimed once, moves never in two files | c92717a, a366cdf |
| F | failing closed: Stop never blocks when its state cannot be saved | 316c8d7 |
| G | "proven only": weak release or merge evidence no longer ends a rule | c33f94d |
| H | hook cost: the sweep budget and reuse of "not yet" results | d081028, a6708ad |
| S | honest eval checks, and a real reason in stale-line fixes | cd7c58c |
| H11 | a holdout-1 miss: a lesson whose fix is a variable set in front of the command | b147640, 66c7025 |

## Fresh-eyes codes (Sun 6 Dec)

| Code | Fix | Commit |
|---|---|---|
| F1 | a stale fix whose new name contains the old one is accepted | a62da64 |
| F2, F8 | a ban on one kind of change is not a path ban; no matchers from verbs, environments or types | f729b7c |
| F3 | a question is not a decision | 86070cf |
| F4 | a method ban catches `n.toFixed(2)` | d12e3c9 |
| F5 | a PIN, a door code and a passphrase are credentials | 365a735 |
| F6 | look-ups never feed failure lessons | c525c13 |
| F7 | a lesson Claude declined is not asked for again | 267150f |
| F9 | balanced parentheses in a reason are kept | f5e9ce2 |
| F10 | a reason that says nothing or repeats the rule is refused | 854eaa4 |
| F11 | a person's stale kept line is fixed as theirs | e59bd7a |
| F13b | `timeout` / `gtimeout` no longer hide the command they run | 64c03eb |

## Holdout2 and after (Sun 6 – Mon 7 Dec)

| Code | Fix | Commit |
|---|---|---|
| H2-03 | Maven/Gradle failure lessons, including "same command, more arguments" | ed6ea2d |
| H2-06 | the person's own ban on an exact command is refused at the first attempt | a3725ad |
| — | stale-line reason, first wording: made the grader proxy worse and brought a quoting bug; superseded by ef1bb83 | 2306d37 |
| — | stale-line reason in plain words; suggested commands single-quoted | ef1bb83 |
| — | every lesson ask says what keeping it writes and which words rule it out | 26cb6ec |

Long subjects: 54 earlier subjects run past 90 characters; they stay as they are. From the commit that adds this file, subjects stay within 72 characters, with the details in the body (rule in `CLAUDE.md`).

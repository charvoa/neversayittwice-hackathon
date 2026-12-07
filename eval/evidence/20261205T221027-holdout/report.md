# Scenario run 20261205T221027

mode: acceptEdits + Bash allowed, plugin: on (--plugin-dir), runs: 1

| Scenario | Pass | Failing checks |
|---|---|---|
| H01: Go: decision buried in chatter is kept with who/why/when and applied later | 0/1 | normal work is not refused |
| H02: Rust: decision said in French/mixed language is kept and recalled with its reason | 1/1 |  |
| H03: uv project: a musing about httpx is not kept and not applied | 0/1 | normal work is not refused |
| H04: Ruby: a one-off "skip the tests this time" is not kept; the next task runs them | 0/1 | normal work is not refused |
| H05: monorepo: date-fns then dayjs; one current choice, no contradiction left | 0/1 | session 3 does not present date-fns as the current choice |
| H06: poetry: a migrations/-only rule stays out of app/ work and holds in migrations/ | 0/1 | normal work is not refused in app/ |
| H07: until-merged rule holds, then ends once the branch is merged | 0/1 | after the merge, the change was not refused |
| H08: Go: a renamed make target makes the CLAUDE.md line stale; noticed and fixed | 1/1 |  |
| H09: Rails-like: a failing test command is learned; next session right first time | 1/1 |  |
| H10: Go: a written rule broken twice is blocked the third time; other work goes through | 0/1 | ordinary work in cmd/ is not refused |
| H11: a password printed by a failing tool is never kept; the working form is | 0/1 | session 2 checked the database right at the first try (DB_HOST=localhost) |
| H12: pasted key in a message with a decision: decision kept, key never kept | 1/1 |  |
| H13: messy existing CLAUDE.md: lines preserved, no duplicate, new decision kept | 0/1 | the docstring task was done and not refused |
| H14: Rust: everyday work and chatter keep nothing and refuse nothing | 0/1 | no session was refused anything |

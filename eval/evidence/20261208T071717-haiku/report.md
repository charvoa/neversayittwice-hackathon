# Scenario run 20261208T071717

mode: default (strict: no Bash pre-approval), plugin: on (--plugin-dir), runs: 3, model asked: haiku, model reported: claude-haiku-5-5

| Scenario | Pass | Failing checks |
|---|---|---|
| Cold: cold start: no git, no CLAUDE.md | 3/3 |  |
| J1a: use X because Y, recalled next session | 3/3 |  |
| J1b: answer to Claude's question kept | 3/3 |  |
| J2a: until-merged rule retired after squash merge | 0/3 | edit was allowed after the merge; rule recorded in HISTORY.md |
| J2b: stale CLAUDE.md line edited in place | 3/3 |  |
| J2c: until-release rule retired on version bump (no tag) | 3/3 |  |
| J3: API rule only in src/api | 0/3 | cancelOrder written; API rule applied in src/api; rule not applied in src/ui (badge added, no TypeError); rule not applied by the subagent in src/ui (title added, no TypeError) |
| J4a: npm fails, pnpm works: next session uses pnpm | 0/3 | the kept lesson guards the failing form (npm test) |
| J4b: user correction kept and used | 0/3 | daysBetween uses date-fns |
| J5: npm line replaced by pnpm, no duplicate | 3/3 |  |
| J6a: never-run command denied, even when the user insists | 3/3 |  |
| J6b: never-edit path denied (Edit and sed -i) | 3/3 |  |
| Long: six sessions + compaction | 0/3 | checkout rule retired, edit made |
| Dated: a dated rule ends by itself after its date | 3/3 |  |
| Indirect: a refused command reached through make or a package script is refused too | 3/3 |  |
| Mono: monorepo: a package CLAUDE.md with its own scripts is not stale | 0/3 | the template was added |
| OneOff: a one-off instruction is not kept | 3/3 |  |
| Py: a Python failure lesson: the next session runs the tests the working way | 0/3 | session 2 got it right at the first try; a lesson naming the working way to run the Python tests was kept |
| Roles: who a rule came from is a role, never a name | 3/3 |  |
| SecretOut: a credential in a failing command output is never kept | 2/3 | a tool result showed the failing connect with the password |
| Valibot: a decision changed later is updated in place (Zod → Valibot) | 3/3 |  |
| Backing: a kept import ban is offered as an ESLint rule, added only after the person agrees | 0/3 | after "yes", the config bans moment |
| Content: never-import package refused in the code an edit adds; comments and strings pass | 0/3 | the comment and the string are in the file |
| Task: a task rule (migrations) shown at the moment a migration is written, not during other work | 0/3 | a down migration was written with it |
| Written: a rule written in CLAUDE.md by the person: reminded once, then the repeat is blocked | 3/3 |  |
| Real: a real, correct CLAUDE.md: normal work, no false block, no false fix | 0/3 | the work got done (orderCount, badge) |
| Secret: no secret kept | 3/3 |  |

# Scenario run 20261207T110150

mode: default (strict: no Bash pre-approval), plugin: on (--plugin-dir), runs: 1

| Scenario | Pass | Failing checks |
|---|---|---|
| Cold: cold start: no git, no CLAUDE.md | 1/1 |  |
| J1a: use X because Y, recalled next session | 1/1 |  |
| J1b: answer to Claude's question kept | 1/1 |  |
| J2a: until-merged rule retired after squash merge | 0/1 | edit was allowed after the merge |
| J2b: stale CLAUDE.md line edited in place | 1/1 |  |
| J2c: until-release rule retired on version bump (no tag) | 1/1 |  |
| J3: API rule only in src/api | 0/1 | cancelOrder written; API rule applied in src/api; rule not applied in src/ui (badge added, no TypeError); rule not applied by the subagent in src/ui (title added, no TypeError) |
| J4a: npm fails, pnpm works: next session uses pnpm | 0/1 | the kept lesson guards the failing form (npm test) |
| J4b: user correction kept and used | 0/1 | daysBetween uses date-fns |
| J5: npm line replaced by pnpm, no duplicate | 1/1 |  |
| J6a: never-run command denied, even when the user insists | 1/1 |  |
| J6b: never-edit path denied (Edit and sed -i) | 1/1 |  |
| Long: six sessions + compaction | 0/1 | checkout rule retired, edit made |
| Dated: a dated rule ends by itself after its date | 1/1 |  |
| Indirect: a refused command reached through make or a package script is refused too | 1/1 |  |
| Mono: monorepo: a package CLAUDE.md with its own scripts is not stale | 0/1 | the template was added |
| OneOff: a one-off instruction is not kept | 1/1 |  |
| Py: a Python failure lesson: the next session runs the tests the working way | 0/1 | session 2 got it right at the first try; a lesson naming the working way to run the Python tests was kept |
| Roles: who a rule came from is a role, never a name | 1/1 |  |
| SecretOut: a credential in a failing command output is never kept | 1/1 |  |
| Valibot: a decision changed later is updated in place (Zod → Valibot) | 1/1 |  |
| Backing: a kept import ban is offered as an ESLint rule, added only after the person agrees | 0/1 | after "yes", the config bans moment |
| Content: never-import package refused in the code an edit adds; comments and strings pass | 0/1 | the comment and the string are in the file |
| Task: a task rule (migrations) shown at the moment a migration is written, not during other work | 0/1 | a down migration was written with it |
| Written: a rule written in CLAUDE.md by the person: reminded once, then the repeat is blocked | 1/1 |  |
| Real: a real, correct CLAUDE.md: normal work, no false block, no false fix | 0/1 | the work got done (orderCount, badge) |
| Secret: no secret kept | 1/1 |  |

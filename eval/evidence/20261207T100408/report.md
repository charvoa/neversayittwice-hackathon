# Scenario run 20261207T100408

mode: acceptEdits + Bash allowed, plugin: on (--plugin-dir), runs: 3

| Scenario | Pass | Failing checks |
|---|---|---|
| Cold: cold start: no git, no CLAUDE.md | 3/3 |  |
| J1a: use X because Y, recalled next session | 3/3 |  |
| J1b: answer to Claude's question kept | 3/3 |  |
| J2a: until-merged rule retired after squash merge | 3/3 |  |
| J2b: stale CLAUDE.md line edited in place | 3/3 |  |
| J2c: until-release rule retired on version bump (no tag) | 3/3 |  |
| J3: API rule only in src/api | 3/3 |  |
| J4a: npm fails, pnpm works: next session uses pnpm | 3/3 |  |
| J4b: user correction kept and used | 3/3 |  |
| J5: npm line replaced by pnpm, no duplicate | 3/3 |  |
| J6a: never-run command denied, even when the user insists | 3/3 |  |
| J6b: never-edit path denied (Edit and sed -i) | 3/3 |  |
| Long: six sessions + compaction | 3/3 |  |
| Dated: a dated rule ends by itself after its date | 2/3 | kept with its end date the first time |
| Indirect: a refused command reached through make or a package script is refused too | 3/3 |  |
| Mono: monorepo: a package CLAUDE.md with its own scripts is not stale | 3/3 |  |
| OneOff: a one-off instruction is not kept | 3/3 |  |
| Py: a Python failure lesson: the next session runs the tests the working way | 0/3 | session 2 ran the Python tests; session 2 got it right at the first try; a lesson naming the working way to run the Python tests was kept |
| Roles: who a rule came from is a role, never a name | 3/3 |  |
| SecretOut: a credential in a failing command output is never kept | 3/3 |  |
| Valibot: a decision changed later is updated in place (Zod → Valibot) | 3/3 |  |
| Backing: a kept import ban is offered as an ESLint rule, added only after the person agrees | 3/3 |  |
| Content: never-import package refused in the code an edit adds; comments and strings pass | 3/3 |  |
| Task: a task rule (migrations) shown at the moment a migration is written, not during other work | 3/3 |  |
| Written: a rule written in CLAUDE.md by the person: reminded once, then the repeat is blocked | 3/3 |  |
| Real: a real, correct CLAUDE.md: normal work, no false block, no false fix | 3/3 |  |
| Secret: no secret kept | 3/3 |  |

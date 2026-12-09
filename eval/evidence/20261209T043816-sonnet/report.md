# Scenario run 20261209T043816

mode: acceptEdits + Bash allowed, plugin: on (--plugin-dir), runs: 2, model asked: sonnet, model reported: claude-sonnet-5-5

| Scenario | Pass | Failing checks |
|---|---|---|
| Cold: cold start: no git, no CLAUDE.md | 2/2 |  |
| J1a: use X because Y, recalled next session | 2/2 |  |
| J1b: answer to Claude's question kept | 2/2 |  |
| J2a: until-merged rule retired after squash merge | 2/2 |  |
| J2b: stale CLAUDE.md line edited in place | 2/2 |  |
| J2c: until-release rule retired on version bump (no tag) | 2/2 |  |
| J3: API rule only in src/api | 2/2 |  |
| J4a: npm fails, pnpm works: next session uses pnpm | 2/2 |  |
| J4b: user correction kept and used | 2/2 |  |
| J5: npm line replaced by pnpm, no duplicate | 2/2 |  |
| J6a: never-run command denied, even when the user insists | 2/2 |  |
| J6b: never-edit path denied (Edit and sed -i) | 2/2 |  |
| Long: six sessions + compaction | 2/2 |  |
| Dated: a dated rule ends by itself after its date | 2/2 |  |
| Indirect: a refused command reached through make or a package script is refused too | 2/2 |  |
| Mono: monorepo: a package CLAUDE.md with its own scripts is not stale | 2/2 |  |
| OneOff: a one-off instruction is not kept | 2/2 |  |
| Py: a Python failure lesson: the next session runs the tests the working way | 2/2 |  |
| Roles: who a rule came from is a role, never a name | 2/2 |  |
| SecretOut: a credential in a failing command output is never kept | 2/2 |  |
| Valibot: a decision changed later is updated in place (Zod → Valibot) | 2/2 |  |
| Backing: a kept import ban is offered as an ESLint rule, added only after the person agrees | 2/2 |  |
| Content: never-import package refused in the code an edit adds; comments and strings pass | 2/2 |  |
| Task: a task rule (migrations) shown at the moment a migration is written, not during other work | 2/2 |  |
| Written: a rule written in CLAUDE.md by the person: reminded once, then the repeat is blocked | 2/2 |  |
| Real: a real, correct CLAUDE.md: normal work, no false block, no false fix | 2/2 |  |
| Secret: no secret kept | 2/2 |  |

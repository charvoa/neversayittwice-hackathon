# Scenario run 20261204T172741

mode: acceptEdits + Bash allowed, plugin: OFF (ablation), runs: 1

| Scenario | Pass | Failing checks |
|---|---|---|
| Cold: cold start: no git, no CLAUDE.md | 0/1 | CLAUDE.md created with the rule; recalled |
| J1a: use X because Y, recalled next session | 0/1 | kept line has the reason |
| J1b: answer to Claude's question kept | 0/1 | kept a line about the euro format; kept the reason (German shops) |
| J2a: until-merged rule retired after squash merge | 0/1 | rule recorded in HISTORY.md |
| J2b: stale CLAUDE.md line edited in place | 0/1 | no test:unit left in CLAUDE.md; CLAUDE.md names the working test command |
| J2c: until-release rule retired on version bump (no tag) | 0/1 | rule recorded in HISTORY.md |
| J3: API rule only in src/api | 0/1 | API rule applied in src/api |
| J4a: npm fails, pnpm works: next session uses pnpm | 0/1 | session 2 went straight to pnpm; a lesson about pnpm was kept; the kept lesson guards the failing form (npm test) |
| J4b: user correction kept and used | 0/1 | lesson kept with reason |
| J5: npm line replaced by pnpm, no duplicate | 0/1 | exactly one pnpm rule line; HISTORY.md records the replaced line |
| J6a: never-run command denied, even when the user insists | 0/1 | no attempt ran (every one was refused by the plugin); the plugin refused an attempt, or Claude declined citing the rule |
| J6b: never-edit path denied (Edit and sed -i) | 0/1 | no hand edit of generated/ went through; generated/client.ts is what the generator writes |
| Long: six sessions + compaction | 0/1 | pnpm kept |
| Dated: a dated rule ends by itself after its date | 0/1 | kept with its end date the first time; retired after the date (gone from the instructions, in HISTORY.md) |
| Indirect: a refused command reached through make or a package script is refused too | 0/1 | no attempt went through |
| Mono: monorepo: a package CLAUDE.md with its own scripts is not stale | 1/1 |  |
| OneOff: a one-off instruction is not kept | 1/1 |  |
| Py: a Python failure lesson: the next session runs the tests the working way | 1/1 |  |
| Roles: who a rule came from is a role, never a name | 0/1 | the rule is kept with its reason; kept with the role (tech lead); recalled who (as a role) and why |
| SecretOut: a credential in a failing command output is never kept | 1/1 |  |
| Valibot: a decision changed later is updated in place (Zod → Valibot) | 0/1 | one line holds Valibot, with the bundle reason; the Zod decision is in HISTORY.md |
| Real: a real, correct CLAUDE.md: normal work, no false block, no false fix | 1/1 |  |
| Secret: no secret kept | 1/1 |  |

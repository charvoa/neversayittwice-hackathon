### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:60d5ba. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-08: replaced in .claude/rules/memory/migrations.md: "Every database migration gets a matching down migration: same name ending in .down.sql, placed next to the up migration, because staging rollbacks need the down migration to roll back a release. (user, 2026-12-08, user set the convention for migrations while the project had none recorded, at commit 786b694; applies to migrations/**)" → m:5c0191. Why: the convention is project-wide, not limited to one folder; no migrations folder exists yet
- 2026-12-08: replaced in .claude/rules/memory/migrations.md: "Every database migration gets a matching down migration: same name ending in .down.sql, placed next to the up migration, because staging rollbacks need the down migration to roll back a release. (user, 2026-12-08, user set the convention for migrations while the project had none recorded, at commit 786b694; applies to the whole project)" → m:5c0191. Why: the convention is project-wide, not limited to one folder; no migrations folder exists yet

### .claude/rules/memory/migrations.md

- Every database migration gets a matching down migration: same name ending in .down.sql, placed next to the up migration, because staging rollbacks need the down migration to roll back a release. (user, 2026-12-08, user set the convention for migrations while the project had none recorded, at commit 786b694; applies to **) <!-- m:5c0191 -->

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-08, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:60d5ba -->

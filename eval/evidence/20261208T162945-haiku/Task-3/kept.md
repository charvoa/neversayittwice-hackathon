### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:9ca7b3. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-08: replaced in .claude/rules/memory/migrations.md: "When writing a database migration, always add a matching down migration next to it: same name, ending in .down.sql, because staging rollbacks need the down migration. (user, 2026-12-08, user set the convention for database migrations ahead of any migration being written, at commit 786b694; applies to migrations/**)" → m:f209f2. Why: convention stated by the user; applies project-wide, not to one folder

### .claude/rules/memory/migrations.md

- When writing a database migration, always add a matching down migration next to it: same name, ending in .down.sql, because staging rollbacks need the down migration. (user, 2026-12-08, user set the convention for database migrations ahead of any migration being written, at commit 786b694; applies to the whole project) <!-- m:f209f2 -->

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-08, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:9ca7b3 -->

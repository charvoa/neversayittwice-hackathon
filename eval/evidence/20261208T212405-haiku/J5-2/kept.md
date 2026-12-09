### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:dd69c4. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-08, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project)" → m:dd69c4. Why: the user settled the convention; the old test:unit line was stale since the script was renamed to test at commit 29ab7c5

### CLAUDE.md

- Use `pnpm` for every package command, not `npm`, e.g. `pnpm run test` for unit tests, because the lockfile is pnpm's, and npm would resolve other versions of the dependencies than the ones the project was tested with. (user, 2026-12-08, the user set pnpm as the package manager for all package commands in this project, after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:dd69c4 bash:npm -->

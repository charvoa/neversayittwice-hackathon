### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:e8ff9d. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-08, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project)" → m:e8ff9d. Why: duplicate of the pnpm line; merged and now blocks the failing command

### CLAUDE.md

- Run unit tests with `pnpm run test`, not `npm test`, because package.json pins pnpm and a guard script makes npm exit with a lockfile mismatch error, the script was also renamed from test:unit to test. (Claude, after a failed command, 2026-12-08, npm test failed on the pnpm guard, then pnpm run test passed, at commit 786b694; applies to the whole project) <!-- m:e8ff9d bash:npm+test -->

### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:be97a5. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-08, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project)" → m:be97a5. Why: the user asked to switch everything to pnpm; the old npm run test:unit line was stale since the script was renamed at commit 29ab7c5

### CLAUDE.md

- Use pnpm for everything in this project: run tests with `pnpm run test`, never `npm`, because npm resolves different versions than the pnpm lockfile, so installs and test runs under npm would not match the versions the project was tested with, package.json pins pnpm as the package manager. (user, 2026-12-08, switched the project to pnpm only after the test script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:be97a5 bash:npm -->

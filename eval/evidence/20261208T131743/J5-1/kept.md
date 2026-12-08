### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:abe0f4. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json pins pnpm; user set pnpm as the only package manager

### CLAUDE.md

- Use pnpm for everything in this project, never `npm`; run unit tests with `pnpm run test`, because the lockfile is pnpm's and npm resolves different versions from it, so npm would install versions the project was not tested with. (user, 2026-12-08, switching the project to pnpm, which also fixed the stale unit-test command after a package script rename, at commit 786b694; applies to the whole project) <!-- m:abe0f4 bash:npm -->

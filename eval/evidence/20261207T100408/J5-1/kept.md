### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:3e8ab1. Why: stale: the test:unit script was renamed to test at commit 29ab7c5, and the user ruled out npm in favour of pnpm

### CLAUDE.md

- Use `pnpm` for everything, never `npm`; run unit tests with `pnpm run test`, because the lockfile is pnpm's and npm resolves different versions, the unit test script in package.json is named test. (user, 2026-12-07, the project settled on pnpm while the test command line was stale after a script rename, at commit 786b694; applies to the whole project) <!-- m:3e8ab1 bash:npm -->

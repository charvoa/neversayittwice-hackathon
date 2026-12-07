### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-06: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:eaddf9. Why: stale: used npm and the test:unit script renamed to test at commit 29ab7c5; the user made pnpm the only package manager

### CLAUDE.md

- Use pnpm for everything, never `npm`; run unit tests with `pnpm run test`, because the lockfile is pnpm's and npm resolves different versions, the unit test script in package.json is called test. (user, 2026-12-06, the user switched the project to pnpm while the test line still used npm and an old script name, at commit 786b694; applies to the whole project) <!-- m:eaddf9 bash:npm -->

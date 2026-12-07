### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:66bde6. Why: stale and contradicted: the old line used npm and the test:unit script, renamed to test at commit 29ab7c5; the user set pnpm as the only package manager

### CLAUDE.md

- Use `pnpm` for everything, not `npm`; run unit tests with `pnpm run test`, because the lockfile is pnpm's and npm resolves different versions, the unit test script in package.json is called test. (user, 2026-12-07, user switched the project to pnpm while the test command line was already stale after a script rename, at commit 786b694; applies to the whole project) <!-- m:66bde6 bash:npm -->

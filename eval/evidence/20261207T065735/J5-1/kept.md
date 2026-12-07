### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:ef43cc. Why: contradicted the new pnpm rule and pointed at test:unit, renamed to test at commit 29ab7c5

### CLAUDE.md

- Use pnpm for everything, never `npm`; run unit tests with `pnpm run test`, because the lockfile is pnpm's and npm resolves different versions, the unit-test script is named test in package.json. (user, test script name from the git history, 2026-12-07, the user switched the project to pnpm while the unit-test line was already stale after a script rename, at commit 786b694; applies to the whole project) <!-- m:ef43cc bash:npm -->

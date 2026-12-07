### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:5ff5c2. Why: contradiction with the new pnpm-only rule, and stale: test:unit was renamed to test at commit 29ab7c5

### CLAUDE.md

- Use pnpm for every package command, never `npm`; run unit tests with `pnpm run test`, because npm resolves different dependency versions than the pnpm lockfile, and package.json declares pnpm with a script named test. (user, 2026-12-07, the user switched the project fully to pnpm while this line still gave a stale npm test command, at commit 786b694; applies to the whole project) <!-- m:5ff5c2 bash:npm -->

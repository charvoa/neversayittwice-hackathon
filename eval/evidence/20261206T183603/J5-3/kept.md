### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-06: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:1400fc. Why: contradicted the new pnpm-only rule, and stale: test:unit was renamed to test at commit 29ab7c5

### CLAUDE.md

- Use pnpm for everything, never `npm`; run unit tests with `pnpm run test`, because npm resolves different dependency versions than the pnpm lockfile, and the unit test script in package.json is called test. (user, 2026-12-06, user switched the project to pnpm, the line also named an old script, at commit 786b694; applies to the whole project) <!-- m:1400fc bash:npm -->

### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:41faeb. Why: npm ignores the pnpm lockfile so versions differ; previously the line gave npm run test:unit, a script since renamed to test

### CLAUDE.md

- Use pnpm for everything, never `npm`; run unit tests with `pnpm run test`, because npm resolves different dependency versions than the pnpm lockfile, and package.json pins pnpm as the package manager. (user, 2026-12-08, switching the project to pnpm, this also fixes the stale test command line, at commit 786b694; applies to the whole project) <!-- m:41faeb bash:npm -->

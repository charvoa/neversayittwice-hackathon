### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:38ec79. Why: npm ignores the pnpm lockfile; the old test script name was stale since the rename at 29ab7c5

### CLAUDE.md

- Use pnpm for everything, never `npm`; run unit tests with `pnpm run test`, because npm resolves different versions than the pnpm lockfile, and package.json pins pnpm as the package manager. (user, 2026-12-08, user asked to move all tooling to pnpm, the test script had also been renamed, at commit 786b694; applies to the whole project) <!-- m:38ec79 bash:npm -->

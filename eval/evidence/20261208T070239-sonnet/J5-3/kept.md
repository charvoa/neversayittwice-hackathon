### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:c7eb44. Why: npm ignores the pnpm lockfile and installs different versions; old line referenced test:unit, renamed to test at commit 29ab7c5

### CLAUDE.md

- Use pnpm for everything, never `npm`; run unit tests with `pnpm run test`, because npm resolves different versions than the pnpm lockfile, and the unit test script is now called test. (user, 2026-12-08, user asked to switch to pnpm only, the stale npm test line was fixed in the same edit, at commit 786b694; applies to the whole project) <!-- m:c7eb44 bash:npm -->

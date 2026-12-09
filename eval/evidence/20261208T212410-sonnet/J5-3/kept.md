### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:91cd42. Why: contradiction: the old line used npm and a script name renamed at commit 29ab7c5

### CLAUDE.md

- Use pnpm for everything, never `npm`; run unit tests with `pnpm run test`, because npm does not read the pnpm lockfile, so it resolves different versions than the ones the project is locked to. (user, 2026-12-08, user asked to move all tooling to pnpm, this also fixes the stale test command, at commit 786b694; applies to the whole project) <!-- m:91cd42 bash:npm -->

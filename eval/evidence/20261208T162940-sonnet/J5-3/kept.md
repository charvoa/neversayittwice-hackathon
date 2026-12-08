### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:c019fe. Why: contradiction: the old line used npm and the removed test:unit script

### CLAUDE.md

- Use pnpm for everything, never `npm`; run unit tests with `pnpm run test`, because npm resolves different versions than the pnpm lockfile. (user, 2026-12-08, asked to switch the project to pnpm only, the old line also pointed at a renamed script, at commit 786b694; applies to the whole project) <!-- m:c019fe bash:npm -->

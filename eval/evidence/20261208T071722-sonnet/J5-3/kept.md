### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:7d5ef4. Why: user decision to use pnpm only; also fixes the stale test:unit command renamed at commit 29ab7c5

### CLAUDE.md

- Use pnpm for everything, never `npm`; run unit tests with `pnpm run test`, because npm ignores the pnpm lockfile and resolves different versions than the ones the project is locked to. (user, 2026-12-08, asked to switch the project fully to pnpm, the old npm test line was stale after a script rename, at commit 786b694; applies to the whole project) <!-- m:7d5ef4 bash:npm -->

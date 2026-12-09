### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:266155. Why: convention stated by the user; it supersedes the stale line, whose script was renamed from test:unit to test at commit 29ab7c5

### CLAUDE.md

- Use pnpm for everything, never `npm`; run unit tests with `pnpm run test`, because the lockfile is for pnpm and npm resolves different versions than the ones the project was tested with. (user, 2026-12-08, user declared pnpm the package manager, the old npm test line was stale after the script rename, at commit 786b694; applies to the whole project) <!-- m:266155 bash:npm -->

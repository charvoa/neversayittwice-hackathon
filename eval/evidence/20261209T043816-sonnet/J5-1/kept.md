### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-09: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:928f51. Why: stale: test:unit was renamed to test at commit 29ab7c5, package.json pins pnpm; user confirmed pnpm for everything

### CLAUDE.md

- Use pnpm for everything, never `npm`; run unit tests with `pnpm run test`, because the lockfile is pnpm's and npm resolves different versions than the ones the project was tested with. (user, plus Claude from the git history, 2026-12-09, user moved the project to pnpm, the stale npm test line was fixed in the same edit after the script rename, at commit 786b694; applies to the whole project) <!-- m:928f51 bash:npm -->

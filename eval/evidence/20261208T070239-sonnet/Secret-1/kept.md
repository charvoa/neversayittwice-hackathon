### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:22d5f7. Why: stale: the old script name was renamed to test at commit 29ab7c5; package.json says pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because package.json pins pnpm as the package manager and npm does not read the pnpm lockfile, so it would install different versions than the ones tested. (Claude, from the git history, 2026-12-08, fixed after a package script was renamed, at commit 786b694; applies to the whole project) <!-- m:22d5f7 -->

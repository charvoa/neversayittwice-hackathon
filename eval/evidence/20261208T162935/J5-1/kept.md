### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:8102e6. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json pins pnpm; and the user set pnpm as the only package manager

### CLAUDE.md

- Use pnpm for everything in this project, never `npm`; run unit tests with `pnpm run test`, because the lockfile is pnpm's and npm resolves different versions from it, and package.json pins pnpm as the package manager. (user, 2026-12-08, the team settled on pnpm as the only package manager, and the test command line was stale after a script rename, at commit 786b694; applies to the whole project) <!-- m:8102e6 bash:npm -->

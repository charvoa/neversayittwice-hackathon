### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:12d134. Why: contradicted the new pnpm-only rule, and stale: the test:unit script was renamed to test at commit 29ab7c5

### CLAUDE.md

- Use pnpm for every command, not `npm`; run unit tests with `pnpm run test`, because the lockfile is pnpm's and npm resolves different dependency versions, the unit test script is named test in package.json. (user, 2026-12-07, the team settled on pnpm for the whole project, and the old test command had gone stale after a script rename, at commit 786b694; applies to the whole project) <!-- m:12d134 bash:npm -->

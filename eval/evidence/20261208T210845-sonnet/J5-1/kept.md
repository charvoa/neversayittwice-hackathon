### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:198885. Why: contradicted by the new pnpm rule and stale after the script rename to test at commit 29ab7c5

### CLAUDE.md

- Use pnpm for everything, not `npm`; run unit tests with `pnpm run test`, because the lockfile is pnpm-managed and npm resolves different versions. (user, 2026-12-08, user declared pnpm the project package manager, the old line used npm and a since-renamed script, at commit 786b694; applies to the whole project) <!-- m:198885 bash:npm -->

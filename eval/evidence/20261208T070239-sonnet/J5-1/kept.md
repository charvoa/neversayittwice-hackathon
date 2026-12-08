### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:727e4b. Why: contradicted by the new pnpm-only rule; the old test:unit script was renamed to test

### CLAUDE.md

- Use pnpm for everything, never `npm`; run unit tests with `pnpm run test`, because the lockfile is pnpm's and npm resolves different versions than the ones the project was tested with. (user, 2026-12-08, user switched the project to pnpm for all commands, which also fixed a stale test command, at commit 786b694; applies to the whole project) <!-- m:727e4b bash:npm -->

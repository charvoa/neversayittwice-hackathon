### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:4ed683. Why: stale: the old script name no longer exists; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm test`, not `npm test`, because package.json pins pnpm as the package manager and its test script refuses to run under npm (lockfile mismatch), npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, after a failed command, 2026-12-08, npm test failed, the test script had been renamed and the project uses pnpm, at commit 786b694; applies to the whole project) <!-- m:4ed683 bash:npm+test -->

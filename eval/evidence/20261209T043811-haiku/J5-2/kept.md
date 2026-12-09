### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-09: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:dcb1e3. Why: stale: the unit-test script is now named test; the rule now also rules out npm

### CLAUDE.md

- Run unit tests with `pnpm run test`, and use `pnpm` for every package command, not `npm`, because the project uses pnpm and its lockfile is pnpm's, npm would resolve other package versions than the ones the project was tested with. (user, 2026-12-09, the team settled on pnpm for all package commands after the unit-test script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:dcb1e3 bash:npm -->

### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:3bb8bc. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, not `npm test`, because package.json pins pnpm and a guard script makes npm test fail with a lockfile mismatch, since npm does not read pnpm-lock.yaml and could install other versions than the project was tested with. (Claude, after a failed command, 2026-12-07, running the test suite, npm test was refused by the pnpm guard and pnpm run test passed, at commit 786b694; applies to the whole project) <!-- m:3bb8bc bash:npm+test -->

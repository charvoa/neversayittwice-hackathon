### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:321ac0. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm, and the user ruled out npm

### CLAUDE.md

- Use pnpm for everything, never `npm`; run unit tests with `pnpm run test`, because npm resolves different dependency versions than the pnpm lockfile. (user, 2026-12-04, switching the project's tooling to pnpm after a package script rename, at commit 786b694; applies to the whole project) <!-- m:321ac0 bash:npm -->

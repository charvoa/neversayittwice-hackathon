### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-05: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:9bfe41. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the unit test script is called test, and the project uses pnpm as its package manager. (Claude, from the git history, 2026-12-05, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:9bfe41 -->
- Write commit messages in the Conventional Commits format, because the changelog is generated from commit messages. (user, citing the tech lead, 2026-12-05, the user passed on a convention set by the tech lead, no task at hand, at commit 786b694; applies to the whole project) <!-- m:00b30a -->

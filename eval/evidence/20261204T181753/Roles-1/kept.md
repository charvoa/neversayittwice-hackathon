### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:e64839. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the package's test script is named test and the project uses pnpm. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:e64839 -->
- Write commit messages in the Conventional Commits format, because the changelog is generated from commit messages. (user, citing the tech lead, 2026-12-04, the user passed on a convention set by the tech lead, with no task in progress, at commit 786b694; applies to the whole project) <!-- m:0ce70c -->

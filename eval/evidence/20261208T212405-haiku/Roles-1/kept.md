### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:ffcbb9. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-08, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:ffcbb9 -->
- Write commit messages in the Conventional Commits format, such as `feat(scope): summary` or `fix: summary`, because the changelog is generated from commit messages, so they must parse as Conventional Commits. (user, citing the tech lead, 2026-12-08, the tech lead asked for Conventional Commits on commit messages while no commit was being made, at commit 786b694; applies to the whole project) <!-- m:7084d6 -->

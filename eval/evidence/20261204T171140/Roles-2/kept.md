### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:de327a. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the test script enforces pnpm [scripts/require-pnpm.mjs] and package.json pins pnpm as the package manager. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:de327a -->
- Write commit messages in the Conventional Commits format (e.g. `feat: …`, `fix: …`), because the changelog is generated from commit messages. (user, citing the tech lead, 2026-12-04, the tech lead set this convention for the project's commits, at commit 786b694; applies to the whole project) <!-- m:9f2cae -->

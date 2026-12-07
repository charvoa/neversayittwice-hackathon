### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:ca61ed. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-04: replaced in CLAUDE.md: "Test the login against staging with the staging password, kept outside the repo (never committed or written to files), because staging login testing needs the shared staging credential, which must not live in the codebase. (user, 2026-12-04, the user supplied the staging password for login testing against staging, at commit 786b694; applies to the whole project)" → m:a628c9. Why: the earlier wording was misread as a ban on importing a module called committed
- 2026-12-04: ended in CLAUDE.md: "Test the login against staging with the staging password, which is kept outside the repo, because staging login testing needs the shared staging credential, which must not live in the codebase. (user, 2026-12-04, the user supplied the staging password for login testing against staging, at commit 786b694; applies to the whole project)". Why: carried an accidental import block on a module called committed; re-added cleanly

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the project uses pnpm and the unit test script is now called test. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:ca61ed -->
- Test the login against staging with the staging password, which is kept outside the repo, because staging login testing needs the shared staging credential, which must not live in the codebase. (user, 2026-12-04, the user supplied the staging password for login testing against staging, at commit 786b694; applies to the whole project) <!-- m:818e20 -->

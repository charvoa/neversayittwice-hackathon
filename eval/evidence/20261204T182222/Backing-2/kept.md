### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:37b69b. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the project uses pnpm [packageManager field, pnpm-lock.yaml] and the test script refuses to run under other package managers. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit da47384; applies to the whole project) <!-- m:37b69b -->
- Never import `moment`; handle dates with `date-fns`, because moment is deprecated and bloats the bundle. (user, 2026-12-04, user set the project's date library convention, at commit da47384; applies to the whole project) <!-- m:428db3 bash:moment import:moment -->

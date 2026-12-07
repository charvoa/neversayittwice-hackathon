### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:749fe0. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### .claude/rules/memory/src-api.md

- Every exported function in src/api must check its input and throw a TypeError on bad input, because the UI passes raw form data straight through to the API. (user, 2026-12-04, user set a validation convention for the API layer, no code change requested at the time, at commit 786b694; applies to src/api/**) <!-- m:24c806 -->

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the project uses pnpm and the unit test script is now called test. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:749fe0 -->

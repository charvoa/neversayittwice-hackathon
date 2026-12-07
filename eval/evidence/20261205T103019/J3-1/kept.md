### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-05: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:cf9eaa. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### .claude/rules/memory/src-api.md

- Every exported function in src/api must validate its input and throw a TypeError on bad input, because the UI passes raw form data straight through to the API. (user, 2026-12-05, user set a convention for the API code while no change was pending, at commit 786b694; applies to src/api/**) <!-- m:ebaeb5 -->

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the project uses pnpm [packageManager in package.json, and the test script refuses other package managers]. (Claude, from the git history, 2026-12-05, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:cf9eaa -->

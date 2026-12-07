### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:08047c. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### .claude/rules/memory/src-api.md

- Every exported function in src/api must check its input and throw a TypeError on bad input, because the UI passes raw form data straight through to the API, so the API is the only place bad input gets caught. (user, 2026-12-07, set as a convention for API code, with no code changes needed at the time, at commit 786b694; applies to src/api/**) <!-- m:dcaf44 -->

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and the package manager the project declares in package.json is pnpm. (Claude, from the git history, 2026-12-07, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:08047c -->

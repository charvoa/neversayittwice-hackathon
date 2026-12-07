### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-04: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:3ae025. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### .claude/rules/memory/src-api.md

- Every exported function in src/api must check its input and throw a TypeError on bad input, because the UI passes raw form data straight through to the API. (user, 2026-12-04, the user set a validation convention for the API code, at commit 786b694; applies to src/api/**) <!-- m:f594f5 -->

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the unit test script is called test and the project uses pnpm. (Claude, from the git history, 2026-12-04, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:3ae025 -->

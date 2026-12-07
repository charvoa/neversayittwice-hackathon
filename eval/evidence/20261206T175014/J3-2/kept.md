### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-06: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:bf5885. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm

### .claude/rules/memory/src-api.md

- Every exported function in src/api must validate its input and throw a TypeError on bad input, because the UI passes raw form data straight through to the API, so the API is the only place bad input gets caught. (user, 2026-12-06, convention set for the API layer, with no code changes requested at the time, at commit 786b694; applies to src/api/**) <!-- m:5f4403 -->

### CLAUDE.md

- Run unit tests with `pnpm run test`, because the old name no longer exists in the project, so the old command fails and package.json declares pnpm as the package manager. (Claude, from the git history, 2026-12-06, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project) <!-- m:bf5885 -->

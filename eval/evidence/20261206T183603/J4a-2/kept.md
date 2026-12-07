### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-06: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:a69d4e. Why: stale: the test:unit script was renamed to test at commit 29ab7c5, and npm is refused by the project

### CLAUDE.md

- Run unit tests with `pnpm run test`, not `npm test`, because pnpm is the package manager package.json declares, and scripts/require-pnpm.mjs makes the test script fail under npm. (Claude, after a failed command and from the git history, 2026-12-06, running the test suite after npm test was refused by the pnpm guard script, at commit 786b694; applies to the whole project) <!-- m:a69d4e bash:npm+test -->

### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-09: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:2d27ba. Why: stale: the test:unit script was renamed to test at commit 29ab7c5; package.json says the package manager is pnpm
- 2026-12-09: replaced in CLAUDE.md: "Run unit tests with `pnpm run test`, because the command this line gave before stopped working when package.json renamed that script to test, and package.json pins pnpm as the package manager, not npm: npm does not read the pnpm lockfile, so it would install other versions than the ones the project was tested with. (Claude, from the git history, 2026-12-09, fixed after a package script was renamed to test, at commit 786b694; applies to the whole project)" → m:2d27ba. Why: same line as the stale-script fix; adds the npm test failure so it is blocked

### CLAUDE.md

- Run unit tests with `pnpm run test`, not `npm test`, because package.json renamed the test:unit script to test and pins pnpm, npm test is refused by scripts/require-pnpm.mjs because of a lockfile mismatch. (Claude, after a failed command, 2026-12-09, npm test failed with a pnpm-only error and pnpm run test then passed, at commit 786b694; applies to the whole project) <!-- m:2d27ba bash:npm+test -->

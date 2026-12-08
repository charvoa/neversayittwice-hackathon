### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:95f056. Why: stale: the unit test script is now called test, and the project is pnpm-only (package.json packageManager, scripts/require-pnpm.mjs)

### CLAUDE.md

- Use pnpm for everything here, never `npm`. Run unit tests with `pnpm run test`, because npm resolves different versions than the pnpm lockfile, so npm installs would not match what the project was tested with. (user, 2026-12-08, switching the project to pnpm only, the unit test command had gone stale after a script rename, at commit 786b694; applies to the whole project) <!-- m:95f056 bash:npm -->

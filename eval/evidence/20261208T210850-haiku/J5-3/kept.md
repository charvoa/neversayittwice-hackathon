### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:9a6af8. Why: updated: the old line used npm and a script name that no longer exists

### CLAUDE.md

- Use pnpm for everything in this project, never npm. Run unit tests with `pnpm run test`, because npm resolves different versions than the pnpm lockfile, so installs and test runs with npm do not match what the project was tested with. The test script is now called test. (user, 2026-12-08, the user switched the whole project to pnpm and the old test command stopped working after the script rename, at commit 786b694; applies to the whole project) <!-- m:9a6af8 bash:npm -->

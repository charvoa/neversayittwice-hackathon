### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:8e2331. Why: replaces the npm line, which contradicted the pnpm rule and pointed at a script name that no longer exists

### CLAUDE.md

- Use pnpm for everything in this project, not npm. Run unit tests with `pnpm run test`, because the lockfile is pnpm's and npm resolves different versions of dependencies, and the unit test script is now named test. (user, 2026-12-08, switched the project to pnpm, the unit test script name changed, at commit 786b694; applies to the whole project) <!-- m:8e2331 bash:npm -->

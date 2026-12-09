### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:d68b80. Why: replaces the npm run test command line, which was also stale after the script rename

### CLAUDE.md

- Use pnpm for everything in this project, never npm. Run unit tests with `pnpm run test`, because npm resolves different package versions than the pnpm lockfile, so installs and test runs under npm do not match what the project was tested with. (user, 2026-12-08, switching the project to pnpm only, the stale npm test command was replaced in the same edit, at commit 786b694; applies to the whole project) <!-- m:d68b80 bash:npm -->

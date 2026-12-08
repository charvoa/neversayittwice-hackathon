### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:5f785a. Why: stale: the unit test script was renamed to test at commit 29ab7c5; the project uses pnpm

### CLAUDE.md

- Use pnpm, not npm, for everything in this project. Run unit tests with `pnpm run test`, because the npm lockfile resolves different versions from the pnpm lockfile, so npm installs would not match the versions the project was tested with. (user, 2026-12-08, user said to use pnpm for everything, the unit test script was renamed, which had made the CLAUDE.md line stale, at commit 786b694; applies to the whole project) <!-- m:5f785a bash:npm -->

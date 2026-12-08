### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:f9ee1c. Why: replaces the npm test line; the test script was renamed at commit 29ab7c5 and package.json pins pnpm

### CLAUDE.md

- Use pnpm for everything in this project, not npm. Run unit tests with `pnpm run test`, not `npm run test`, because the lockfile is pnpm's and npm resolves different versions, so npm installs dependency versions other than the ones the project was tested with. (user, 2026-12-08, the user set pnpm as the only package manager, the old npm test line was stale after the test script rename, at commit 786b694; applies to the whole project) <!-- m:f9ee1c bash:npm+run+test,npm -->

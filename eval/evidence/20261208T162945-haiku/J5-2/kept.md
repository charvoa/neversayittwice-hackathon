### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-08: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:f418ff. Why: the npm command contradicted the pnpm decision, and the script was renamed to test at commit 29ab7c5

### CLAUDE.md

- Run unit tests with `pnpm run test`. Use pnpm, not npm, for every package command, because package.json pins pnpm and the lockfile is pnpm's, npm would not read it and would resolve other versions than the ones the project was tested with. (user, with Claude correcting the stale script name from the git history, 2026-12-08, the user said pnpm is used for every package command, the old npm line was stale after the script rename, at commit 786b694; applies to the whole project) <!-- m:f418ff bash:npm -->

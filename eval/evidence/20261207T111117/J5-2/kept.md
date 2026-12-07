### .claude/memory/HISTORY.md

# Rules that ended or were replaced
Kept for the record; Claude Code does not load this file. One line per change.
- 2026-12-07: replaced in CLAUDE.md: "Run unit tests with `npm run test:unit`." → m:b92cf3. Why: stale and contradicting: it used npm and the old test:unit script name, renamed at commit 29ab7c5

### CLAUDE.md

- Use pnpm for every package command, never `npm`; run unit tests with `pnpm run test`, because the lockfile is pnpm's and npm would resolve other versions, the unit test script is called test. (user, 2026-12-07, the user set pnpm as the package manager while this line still pointed at a renamed script, at commit 786b694; applies to the whole project) <!-- m:b92cf3 bash:npm -->
